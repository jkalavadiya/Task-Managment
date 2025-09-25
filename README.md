# Task Manager Dashboard

A full-stack task management application built with Next.js, React, Firebase, and Material-UI. This app provides secure authentication, project management, and task tracking with a modern, responsive design.

## Features

- 🔐 **Secure Authentication** - Firebase Authentication with Email/Password
- 📝 **Project Management** - Create, edit, and delete projects
- ✅ **Task Management** - Full CRUD operations for tasks with status tracking
- 🛡️ **Security First** - All Firebase operations handled via secure API routes
- 📱 **Responsive Design** - Mobile-first design with Tailwind CSS and Material-UI
- ⚡ **State Management** - Zustand for lightweight, efficient state management
- 🔒 **Protected Routes** - Automatic redirection for authenticated/unauthenticated users

## Tech Stack

- **Frontend**: React 18, Next.js 14, TypeScript
- **Styling**: Tailwind CSS, Material-UI (MUI)
- **Backend**: Next.js API Routes, Firebase Admin SDK
- **Database**: Firebase Firestore
- **Authentication**: Firebase Authentication
- **State Management**: Zustand
- **Form Handling**: React Hook Form with Yup validation

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Firebase project set up

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd task-manager-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Firebase:
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication with Email/Password
   - Create a Firestore database
   - Generate a service account key for Firebase Admin SDK

4. Configure environment variables:
   - Copy `.env.local.example` to `.env.local`
   - Fill in your Firebase configuration values

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── dashboard/          # Dashboard page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   └── layout.tsx         # Root layout with theme
├── components/            # Reusable components
│   ├── dashboard/         # Dashboard-specific components
│   ├── forms/            # Form components
│   └── ProtectedRoute.tsx # Route protection component
├── lib/                  # Utilities and configuration
│   ├── firebase.ts       # Firebase client config
│   ├── firebase-admin.ts # Firebase admin config
│   └── store.ts          # Zustand store
├── pages/api/            # API routes
│   ├── auth/             # Authentication endpoints
│   ├── projects.ts       # Project CRUD operations
│   └── tasks.ts          # Task CRUD operations
└── middleware.ts         # Route protection middleware
```

## API Routes

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login  
- `POST /api/auth/logout` - User logout

### Projects
- `GET /api/projects` - Get user's projects
- `POST /api/projects` - Create new project
- `PUT /api/projects?id=<id>` - Update project
- `DELETE /api/projects?id=<id>` - Delete project

### Tasks
- `GET /api/tasks` - Get all user's tasks
- `GET /api/tasks?projectId=<id>` - Get project's tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks?id=<id>` - Update task
- `DELETE /api/tasks?id=<id>` - Delete task


## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please create an issue in the repository.