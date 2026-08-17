import { create } from "zustand";
import type { Task, TaskInput, TaskStatus } from "../types";
import * as api from "../lib/api";

interface BoardState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  load: () => Promise<void>;
  addTask: (input: TaskInput) => Promise<void>;
  editTask: (id: string, patch: Partial<TaskInput>) => Promise<void>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  comment: (id: string, author: string, text: string) => Promise<void>;
  seed: () => Promise<void>;
}

export const useBoard = create<BoardState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,
  loaded: false,

  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const tasks = await api.fetchTasks();
      set({ tasks, loading: false, loaded: true });
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : "Failed to load tasks" });
    }
  },

  addTask: async (input) => {
    const task = await api.createTask(input);
    set({ tasks: [task, ...get().tasks] });
  },

  editTask: async (id, patch) => {
    const updated = await api.updateTask(id, patch);
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
  },

  moveTask: async (id, status) => {
    const updated = await api.updateTaskStatus(id, status);
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
  },

  removeTask: async (id) => {
    await api.deleteTask(id);
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
  },

  comment: async (id, author, text) => {
    const updated = await api.addComment(id, { author, text });
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
  },

  seed: async () => {
    await api.seedFromPlaceholder();
    await get().load();
  },
}));
