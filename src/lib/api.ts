import { supabase } from "./supabase";
import type { Task, TaskInput, TaskStatus } from "../types";

const TABLE = "sprintdesk_tasks";

function toJson(data: unknown): Task {
  return data as Task;
}

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toJson);
}

export async function createTask(input: TaskInput): Promise<Task> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      title: input.title,
      description: input.description ?? "",
      status: input.status ?? "backlog",
      priority: input.priority ?? "medium",
      assignee: input.assignee ?? "Unassigned",
      due_date: input.due_date ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return toJson(data);
}

export async function updateTask(id: string, patch: Partial<TaskInput>): Promise<Task> {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return toJson(data);
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  return updateTask(id, { status });
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function addComment(
  id: string,
  comment: { author: string; text: string },
): Promise<Task> {
  const { data, error } = await supabase.rpc("sprintdesk_add_comment", {
    task_id: id,
    p_author: comment.author,
    p_text: comment.text,
  });
  if (error) throw error;
  return toJson(data);
}

export async function seedFromPlaceholder(): Promise<{ seeded: number }> {
  const res = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=30");
  if (!res.ok) throw new Error(`Seed fetch failed (${res.status})`);
  const todos = (await res.json()) as Array<{ id: number; title: string }>;

  const rows = todos.map((t, i) => ({
    external_id: t.id,
    title: t.title.replace(/^\w+\s/, (m) => m.charAt(0).toUpperCase() + m.slice(1)),
    description: `Imported from JSONPlaceholder todo #${t.id}.`,
    status: (["backlog", "in_progress", "review", "done"] as const)[i % 4],
    priority: (["high", "medium", "low"] as const)[i % 3],
    assignee: ["Avery", "Jordan", "Priya", "Marcus"][i % 4],
    due_date: null,
  }));

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(rows, { onConflict: "external_id", ignoreDuplicates: true })
    .select("id");
  if (error) throw error;
  return { seeded: data?.length ?? 0 };
}
