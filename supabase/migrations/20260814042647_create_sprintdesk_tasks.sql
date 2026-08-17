/*
# Create SprintDesk shared task store

1. New Tables
- `sprintdesk_tasks` stores the shared sprint board items used by the dashboard.
- `id` is the generated task identifier.
- `external_id` keeps the originating JSONPlaceholder task id when seeded from the API.
- `title` stores the task title.
- `description` stores the editable task details.
- `status` stores one of backlog, in_progress, review, or done.
- `priority` stores low, medium, or high.
- `assignee` stores the visible assignee label.
- `due_date` stores the optional due date.
- `comments` stores a JSON array of task comments.
- `created_at` and `updated_at` track lifecycle timestamps.

2. Security
- Row level security is enabled.
- This assignment has no sign-in screen for database access, so the intentionally shared single-tenant board allows anon and authenticated clients to perform CRUD operations.

3. Important Notes
- The table is additive and idempotent.
- No existing data is removed or altered.
*/

CREATE TABLE IF NOT EXISTS public.sprintdesk_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id integer UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'in_progress', 'review', 'done')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  assignee text NOT NULL DEFAULT 'Unassigned',
  due_date date,
  comments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sprintdesk_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Shared board can read tasks" ON public.sprintdesk_tasks;
CREATE POLICY "Shared board can read tasks" ON public.sprintdesk_tasks FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared board can create tasks" ON public.sprintdesk_tasks;
CREATE POLICY "Shared board can create tasks" ON public.sprintdesk_tasks FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Shared board can update tasks" ON public.sprintdesk_tasks;
CREATE POLICY "Shared board can update tasks" ON public.sprintdesk_tasks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Shared board can delete tasks" ON public.sprintdesk_tasks;
CREATE POLICY "Shared board can delete tasks" ON public.sprintdesk_tasks FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS sprintdesk_tasks_status_idx ON public.sprintdesk_tasks(status);
CREATE INDEX IF NOT EXISTS sprintdesk_tasks_updated_at_idx ON public.sprintdesk_tasks(updated_at DESC);
