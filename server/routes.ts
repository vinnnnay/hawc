import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { registerTeacherSchema, loginSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const SALT_ROUNDS = 10;

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getAuthUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerTeacherSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getAuthUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, SALT_ROUNDS);

      // Create user and teacher in transaction
      const { user, teacher } = await storage.createTeacherWithUser(
        {
          email: validatedData.email,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          password: hashedPassword,
        },
        {
          universityName: validatedData.universityName,
          gender: validatedData.gender,
          yearJoined: validatedData.yearJoined,
          department: validatedData.department || null,
        }
      );

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });

      res.status(201).json({
        message: "Registration successful",
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        teacher,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);

      // Find user
      const user = await storage.getAuthUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Get teacher data if exists
      const teacher = await storage.getTeacherByUserId(user.id);

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        teacher,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const teacher = await storage.getTeacherByUserId(req.user.id);
      res.json({
        user: {
          id: req.user.id,
          email: req.user.email,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
        },
        teacher,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Teacher Routes
  app.post("/api/teachers", authenticateToken, async (req, res) => {
    try {
      const validatedData = registerTeacherSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getAuthUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, SALT_ROUNDS);

      // Create user and teacher
      const { user, teacher } = await storage.createTeacherWithUser(
        {
          email: validatedData.email,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          password: hashedPassword,
        },
        {
          universityName: validatedData.universityName,
          gender: validatedData.gender,
          yearJoined: validatedData.yearJoined,
          department: validatedData.department || null,
        }
      );

      res.status(201).json({
        message: "Teacher created successfully",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        teacher,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Create teacher error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/teachers", authenticateToken, async (req, res) => {
    try {
      const { search, university, gender, yearJoined } = req.query;
      
      const filters = {
        university: university as string,
        gender: gender as string,
        yearJoined: yearJoined ? parseInt(yearJoined as string) : undefined,
      };

      const teachers = await storage.searchTeachers(search as string, filters);
      res.json(teachers);
    } catch (error) {
      console.error("Get teachers error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/teachers/:id", authenticateToken, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const teacher = await storage.getTeacherById(id);
      
      if (!teacher) {
        return res.status(404).json({ message: "Teacher not found" });
      }

      const user = await storage.getAuthUserById(teacher.userId);
      res.json({ ...teacher, user });
    } catch (error) {
      console.error("Get teacher error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/teachers/:id", authenticateToken, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const teacher = await storage.getTeacherById(id);
      
      if (!teacher) {
        return res.status(404).json({ message: "Teacher not found" });
      }

      const updatedTeacher = await storage.updateTeacher(id, req.body);
      res.json(updatedTeacher);
    } catch (error) {
      console.error("Update teacher error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/teachers/:id", authenticateToken, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const teacher = await storage.getTeacherById(id);
      
      if (!teacher) {
        return res.status(404).json({ message: "Teacher not found" });
      }

      await storage.deleteTeacher(id);
      res.json({ message: "Teacher deleted successfully" });
    } catch (error) {
      console.error("Delete teacher error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // User Management Routes
  app.get("/api/users", authenticateToken, async (req, res) => {
    try {
      const users = await storage.getAllAuthUsers();
      res.json(users);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getAuthUserById(id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const teacher = await storage.getTeacherByUserId(id);
      res.json({ ...user, teacher });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Statistics endpoint
  app.get("/api/stats", authenticateToken, async (req, res) => {
    try {
      const teachers = await storage.getAllTeachers();
      const users = await storage.getAllAuthUsers();
      
      const universities = new Set(teachers.map(t => t.universityName)).size;
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const thisMonthTeachers = teachers.filter(t => {
        const createdDate = new Date(t.createdAt!);
        return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;
      }).length;

      res.json({
        totalTeachers: teachers.length,
        activeUsers: users.length,
        universities,
        thisMonth: thisMonthTeachers,
      });
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
