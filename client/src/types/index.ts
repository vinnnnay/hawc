export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Teacher {
  id: number;
  userId: number;
  universityName: string;
  gender: string;
  yearJoined: number;
  department?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeacherWithUser extends Teacher {
  user: User;
}

export interface UserWithTeacher extends User {
  teacher?: Teacher;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
  teacher?: Teacher;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  universityName: string;
  gender: string;
  yearJoined: number;
  department?: string;
}

export interface Stats {
  totalTeachers: number;
  activeUsers: number;
  universities: number;
  thisMonth: number;
}
