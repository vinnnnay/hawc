import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Auth Users table
export const authUsers = pgTable("auth_user", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Teachers table
export const teachers = pgTable("teachers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => authUsers.id, { onDelete: "cascade" }).notNull().unique(),
  universityName: varchar("university_name", { length: 255 }).notNull(),
  gender: varchar("gender", { length: 50 }).notNull(),
  yearJoined: integer("year_joined").notNull(),
  department: varchar("department", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const authUsersRelations = relations(authUsers, ({ one }) => ({
  teacher: one(teachers),
}));

export const teachersRelations = relations(teachers, ({ one }) => ({
  user: one(authUsers, {
    fields: [teachers.userId],
    references: [authUsers.id],
  }),
}));

// Insert schemas
export const insertAuthUserSchema = createInsertSchema(authUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Combined schema for registration
export const registerTeacherSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  password: z.string().min(6),
  universityName: z.string().min(1),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]),
  yearJoined: z.number().min(1950).max(new Date().getFullYear()),
  department: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Types
export type AuthUser = typeof authUsers.$inferSelect;
export type InsertAuthUser = z.infer<typeof insertAuthUserSchema>;
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type RegisterTeacher = z.infer<typeof registerTeacherSchema>;
export type Login = z.infer<typeof loginSchema>;

// Combined types for API responses
export type TeacherWithUser = Teacher & {
  user: AuthUser;
};

export type UserWithTeacher = AuthUser & {
  teacher?: Teacher;
};
