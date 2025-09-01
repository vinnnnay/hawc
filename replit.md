# Overview

This is a Teacher Management System built as a full-stack web application with React frontend and Express backend. The system provides authentication, teacher profile management, and user administration capabilities with a modern, responsive UI built using shadcn/ui components.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for authentication state with persistence
- **Data Fetching**: TanStack React Query for server state management and caching
- **Forms**: React Hook Form with Zod for validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: JWT tokens with bcrypt for password hashing
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling
- **Middleware**: Custom authentication middleware for protected routes

## Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless connection
- **Schema**: Normalized design with auth_users and teachers tables with proper foreign key relationships
- **Migrations**: Drizzle Kit for database schema management

## Authentication & Authorization
- **Strategy**: JWT-based authentication with bearer tokens
- **Password Security**: bcrypt with salt rounds for password hashing
- **Session Management**: Token storage in client-side localStorage with automatic logout on token expiry
- **Protected Routes**: Middleware-based route protection on backend and auth guards on frontend

## UI/UX Design System
- **Design System**: shadcn/ui with New York variant
- **Theming**: CSS custom properties with light/dark mode support
- **Typography**: Inter font family for clean, modern appearance
- **Layout**: Responsive sidebar navigation with protected route structure
- **Components**: Comprehensive component library including forms, tables, modals, and data visualization

## Development Tooling
- **Build System**: Vite for fast development and optimized production builds
- **TypeScript**: Full type safety across frontend, backend, and shared schemas
- **Code Quality**: ESLint and TypeScript compiler for code quality assurance
- **Bundling**: ESBuild for server-side code bundling in production

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database hosting with connection pooling
- **Connection**: @neondatabase/serverless for WebSocket-based database connections

## Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and verification
- **connect-pg-simple**: Session storage (configured but JWT-based auth is primary)

## Frontend Libraries
- **@tanstack/react-query**: Server state management and data synchronization
- **wouter**: Lightweight client-side routing
- **zustand**: State management for authentication and UI state
- **@hookform/resolvers**: React Hook Form integration with Zod validation
- **zod**: Runtime type validation and schema definition

## UI Framework
- **@radix-ui/***: Headless UI component primitives for accessibility
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx & tailwind-merge**: Conditional class name utilities

## Development Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **drizzle-kit**: Database migration and introspection tools
- **tsx**: TypeScript execution for development
- **esbuild**: JavaScript/TypeScript bundler for production