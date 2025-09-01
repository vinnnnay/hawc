import {
  authUsers,
  teachers,
  type AuthUser,
  type InsertAuthUser,
  type Teacher,
  type InsertTeacher,
  type TeacherWithUser,
  type UserWithTeacher,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, like, and, or } from "drizzle-orm";

export interface IStorage {
  // Auth Users
  createAuthUser(user: InsertAuthUser): Promise<AuthUser>;
  getAuthUserById(id: number): Promise<AuthUser | undefined>;
  getAuthUserByEmail(email: string): Promise<AuthUser | undefined>;
  getAllAuthUsers(): Promise<UserWithTeacher[]>;
  updateAuthUser(id: number, user: Partial<InsertAuthUser>): Promise<AuthUser>;
  deleteAuthUser(id: number): Promise<void>;

  // Teachers
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;
  getTeacherById(id: number): Promise<Teacher | undefined>;
  getTeacherByUserId(userId: number): Promise<Teacher | undefined>;
  getAllTeachers(): Promise<TeacherWithUser[]>;
  updateTeacher(id: number, teacher: Partial<InsertTeacher>): Promise<Teacher>;
  deleteTeacher(id: number): Promise<void>;

  // Combined operations
  createTeacherWithUser(userData: InsertAuthUser, teacherData: Omit<InsertTeacher, 'userId'>): Promise<{ user: AuthUser; teacher: Teacher }>;
  searchTeachers(searchTerm?: string, filters?: {
    university?: string;
    gender?: string;
    yearJoined?: number;
  }): Promise<TeacherWithUser[]>;
}

export class DatabaseStorage implements IStorage {
  // Auth Users
  async createAuthUser(user: InsertAuthUser): Promise<AuthUser> {
    const [createdUser] = await db
      .insert(authUsers)
      .values({
        ...user,
        updatedAt: new Date(),
      })
      .returning();
    return createdUser;
  }

  async getAuthUserById(id: number): Promise<AuthUser | undefined> {
    const [user] = await db
      .select()
      .from(authUsers)
      .where(eq(authUsers.id, id));
    return user;
  }

  async getAuthUserByEmail(email: string): Promise<AuthUser | undefined> {
    const [user] = await db
      .select()
      .from(authUsers)
      .where(eq(authUsers.email, email));
    return user;
  }

  async getAllAuthUsers(): Promise<UserWithTeacher[]> {
    const users = await db
      .select()
      .from(authUsers)
      .leftJoin(teachers, eq(authUsers.id, teachers.userId))
      .orderBy(desc(authUsers.createdAt));

    return users.map(({ auth_user, teachers: teacher }) => ({
      ...auth_user,
      teacher: teacher || undefined,
    } as UserWithTeacher));
  }

  async updateAuthUser(id: number, user: Partial<InsertAuthUser>): Promise<AuthUser> {
    const [updatedUser] = await db
      .update(authUsers)
      .set({
        ...user,
        updatedAt: new Date(),
      })
      .where(eq(authUsers.id, id))
      .returning();
    return updatedUser;
  }

  async deleteAuthUser(id: number): Promise<void> {
    await db.delete(authUsers).where(eq(authUsers.id, id));
  }

  // Teachers
  async createTeacher(teacher: InsertTeacher): Promise<Teacher> {
    const [createdTeacher] = await db
      .insert(teachers)
      .values({
        ...teacher,
        updatedAt: new Date(),
      })
      .returning();
    return createdTeacher;
  }

  async getTeacherById(id: number): Promise<Teacher | undefined> {
    const [teacher] = await db
      .select()
      .from(teachers)
      .where(eq(teachers.id, id));
    return teacher;
  }

  async getTeacherByUserId(userId: number): Promise<Teacher | undefined> {
    const [teacher] = await db
      .select()
      .from(teachers)
      .where(eq(teachers.userId, userId));
    return teacher;
  }

  async getAllTeachers(): Promise<TeacherWithUser[]> {
    const teachersWithUsers = await db
      .select()
      .from(teachers)
      .innerJoin(authUsers, eq(teachers.userId, authUsers.id))
      .orderBy(desc(teachers.createdAt));

    return teachersWithUsers.map(({ teachers: teacher, auth_user: user }) => ({
      ...teacher,
      user,
    }));
  }

  async updateTeacher(id: number, teacher: Partial<InsertTeacher>): Promise<Teacher> {
    const [updatedTeacher] = await db
      .update(teachers)
      .set({
        ...teacher,
        updatedAt: new Date(),
      })
      .where(eq(teachers.id, id))
      .returning();
    return updatedTeacher;
  }

  async deleteTeacher(id: number): Promise<void> {
    await db.delete(teachers).where(eq(teachers.id, id));
  }

  // Combined operations
  async createTeacherWithUser(
    userData: InsertAuthUser,
    teacherData: Omit<InsertTeacher, 'userId'>
  ): Promise<{ user: AuthUser; teacher: Teacher }> {
    return await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(authUsers)
        .values({
          ...userData,
          updatedAt: new Date(),
        })
        .returning();

      const [teacher] = await tx
        .insert(teachers)
        .values({
          ...teacherData,
          userId: user.id,
          updatedAt: new Date(),
        })
        .returning();

      return { user, teacher };
    });
  }

  async searchTeachers(
    searchTerm?: string,
    filters?: {
      university?: string;
      gender?: string;
      yearJoined?: number;
    }
  ): Promise<TeacherWithUser[]> {
    let query = db
      .select()
      .from(teachers)
      .innerJoin(authUsers, eq(teachers.userId, authUsers.id));

    const conditions = [];

    if (searchTerm) {
      conditions.push(
        or(
          like(authUsers.firstName, `%${searchTerm}%`),
          like(authUsers.lastName, `%${searchTerm}%`),
          like(authUsers.email, `%${searchTerm}%`),
          like(teachers.universityName, `%${searchTerm}%`),
          like(teachers.department, `%${searchTerm}%`)
        )
      );
    }

    if (filters?.university) {
      conditions.push(like(teachers.universityName, `%${filters.university}%`));
    }

    if (filters?.gender) {
      conditions.push(eq(teachers.gender, filters.gender));
    }

    if (filters?.yearJoined) {
      conditions.push(eq(teachers.yearJoined, filters.yearJoined));
    }

    let finalQuery = query;
    if (conditions.length > 0) {
      finalQuery = query.where(and(...conditions));
    }

    const results = await finalQuery.orderBy(desc(teachers.createdAt));

    return results.map(({ teachers: teacher, auth_user: user }) => ({
      ...teacher,
      user,
    }));
  }
}

export const storage = new DatabaseStorage();
