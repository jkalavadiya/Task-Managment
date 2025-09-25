// Zustand store for state management
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { auth } from "./firebase";
import { nowISO, randomId } from "./utils";

export interface User {
    uid: string;
    email: string;
    displayName?: string;
}

export interface Task {
    id: string;
    title: string;
    status: "todo" | "in-progress" | "done";
    dueDate?: string;
    projectId: string;
    createdAt: string;
    updatedAt: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    tasks?: Task[];
}

interface AppState {
    // Auth state
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Projects state
    projects: Project[];
    selectedProject: Project | null;

    // Tasks state
    tasks: Task[];

    // Auth actions
    setUser: (user: User | null) => void;
    setLoading: (loading: boolean) => void;
    login: (email: string, password: string) => Promise<boolean>;
    register: (email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;

    // Project actions
    setProjects: (projects: Project[]) => void;
    setSelectedProject: (project: Project | null) => void;
    addProject: (
        project: Omit<Project, "id" | "createdAt" | "updatedAt">
    ) => Promise<boolean>;
    updateProject: (id: string, updates: Partial<Project>) => Promise<boolean>;
    deleteProject: (id: string) => Promise<boolean>;

    // Task actions
    setTasks: (tasks: Task[]) => void;
    addTask: (
        task: Omit<Task, "id" | "createdAt" | "updatedAt">
    ) => Promise<boolean>;
    updateTask: (id: string, updates: Partial<Task>) => Promise<boolean>;
    deleteTask: (id: string) => Promise<boolean>;

    // Data loading
    loadProjects: () => Promise<void>;
    loadTasks: (projectId?: string) => Promise<void>;
}

async function firebaseRegister(email: string, password: string) {
    const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );
    return userCredential.user;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            isAuthenticated: false,
            isLoading: false,
            projects: [],
            selectedProject: null,
            tasks: [],

            // Auth actions
            setUser: (user) => set({ user, isAuthenticated: !!user }),
            setLoading: (isLoading) => set({ isLoading }),

            login: async (email, password) => {
                set({ isLoading: true });
                try {
                    const userCredential = await signInWithEmailAndPassword(
                        auth,
                        email,
                        password
                    );
                    const user = userCredential.user;

                    set({
                        user: {
                            uid: user.uid,
                            email: user.email ?? "", // convert null → ""
                            displayName: user.displayName ?? "",
                        },
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    return true;
                } catch (error) {
                    console.error("Login error:", error);
                    set({ isLoading: false });
                    return false;
                }
            },

            register: async (email: string, password: string) => {
                set({ isLoading: true });
                try {
                    const firebaseUser = await firebaseRegister(
                        email,
                        password
                    );
                    if (!firebaseUser.email) {
                        set({
                            user: null,
                            isAuthenticated: false,
                            isLoading: false,
                        });
                        return false;
                    }
                    const user: User = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName || undefined,
                    };

                    set({ user, isAuthenticated: true, isLoading: false });
                    return true;
                } catch (error) {
                    console.error("Register error:", error);
                    set({ isLoading: false });
                    return false;
                }
            },

            logout: async () => {
                try {
                    await fetch("/api/auth/logout", { method: "POST" });
                    set({
                        user: null,
                        isAuthenticated: false,
                        projects: [],
                        tasks: [],
                        selectedProject: null,
                    });
                } catch (error) {
                    console.error("Logout error:", error);
                }
            },

			

            // Project actions
            setProjects: (projects) => set({ projects }),
            setSelectedProject: (selectedProject) => set({ selectedProject }),

           addProject: async (projectData) => {
  try {
    const newProject: Project = {
      id: randomId('proj-'),
      name: projectData.name,
      description: projectData.description || '',
      userId: projectData.userId || '',
      createdAt: nowISO(),
      updatedAt: nowISO(),
      tasks: projectData.tasks || [],
    };

    set(state => ({ projects: [...state.projects, newProject] }));
    return true;
  } catch (error) {
    console.error('addProject error', error);
    return false;
  }
},


         updateProject: async (id, updates) => {
  try {
    set(state => {
      const updated = state.projects.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: nowISO() } : p
      );
      return {
        projects: updated,
        selectedProject:
          state.selectedProject?.id === id
            ? { ...state.selectedProject, ...updates, updatedAt: nowISO() }
            : state.selectedProject,
      };
    });
    return true;
  } catch (error) {
    console.error('updateProject error', error);
    return false;
  }
},

            deleteProject: async (id) => {
  try {
    set(state => {
      const remainingProjects = state.projects.filter(p => p.id !== id);
      const remainingTasks = state.tasks.filter(t => t.projectId !== id);
      return {
        projects: remainingProjects,
        tasks: remainingTasks,
        selectedProject:
          state.selectedProject?.id === id ? null : state.selectedProject,
      };
    });
    return true;
  } catch (error) {
    console.error('deleteProject error', error);
    return false;
  }
},


            // Task actions
            setTasks: (tasks) => set({ tasks }),

          addTask: async (taskData) => {
  try {
    const newTask: Task = {
      id: randomId('task-'),
      title: taskData.title,
      status: taskData.status || 'todo',
      dueDate: taskData.dueDate || undefined,
      projectId: taskData.projectId,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };

    set(state => {
      // add to global tasks array
      const tasks = [...state.tasks, newTask];

      // also add into the project's tasks array (if you keep nested tasks)
      const projects = state.projects.map(p =>
        p.id === newTask.projectId
          ? { ...p, tasks: [...(p.tasks || []), newTask], updatedAt: nowISO() }
          : p
      );

      return { tasks, projects };
    });

    return true;
  } catch (error) {
    console.error('addTask error', error);
    return false;
  }
},

           
updateTask: async (id, updates) => {
  try {
    set(state => {
      const tasks = state.tasks.map(t => (t.id === id ? { ...t, ...updates, updatedAt: nowISO() } : t));
      const projects = state.projects.map(p => ({
        ...p,
        tasks: (p.tasks || []).map(t => (t.id === id ? { ...t, ...updates, updatedAt: nowISO() } : t)),
      }));
      return { tasks, projects };
    });
    return true;
  } catch (error) {
    console.error('updateTask error', error);
    return false;
  }
},

            deleteTask: async (id) => {
  try {
    set(state => {
      const tasks = state.tasks.filter(t => t.id !== id);
      const projects = state.projects.map(p => ({ ...p, tasks: (p.tasks || []).filter(t => t.id !== id) }));
      return { tasks, projects };
    });
    return true;
  } catch (error) {
    console.error('deleteTask error', error);
    return false;
  }
},

            // Data loading
           loadProjects: async () => {
			console.log('loadProjects called');
  try {
    const current = get().projects;
    if (current && current.length > 0) return;

    const res = await fetch('/data/projects.json');
    if (!res.ok) throw new Error('Failed to load seed projects');
    const projects: Project[] = await res.json();

    const normalized = projects.map(p => ({
      ...p,
      id: p.id || randomId('proj-'),
      createdAt: p.createdAt || nowISO(),
      updatedAt: p.updatedAt || nowISO(),
      tasks: (p.tasks || []).map(t => ({
        ...t,
        id: t.id || randomId('task-'),
        projectId: t.projectId || p.id,
        createdAt: t.createdAt || nowISO(),
        updatedAt: t.updatedAt || nowISO(),
      })),
    }));

    set({
      projects: normalized,
      tasks: normalized.flatMap(p => p.tasks || []),
    });
  } catch (err) {
    console.error('Error loading local projects:', err);
  }
},


            loadTasks: async (projectId) => {
                try {
                    const url = projectId
                        ? `/api/tasks?projectId=${projectId}`
                        : "/api/tasks";
                    const response = await fetch(url);
                    if (response.ok) {
                        const tasks = await response.json();
                        set({ tasks });
                    }
                } catch (error) {
                    console.error("Failed to load tasks:", error);
                }
            },
        }),
         {
      name: "task-manager-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        projects: state.projects,
        tasks: state.tasks,
        selectedProject: state.selectedProject,
      }),
    }
    )
);


