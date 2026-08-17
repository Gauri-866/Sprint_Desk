/*
# Add sprintdesk_add_comment function

1. New Functions
- `sprintdesk_add_comment(task_id uuid, p_author text, p_text text)` appends a comment to a task's
  comments JSON array, updates updated_at, and returns the full updated row.
- SECURITY INVOKER so RLS still applies; callers can only modify rows they can update.

2. Important Notes
- Idempotent: dropped if exists before creation.
- No data is lost; only a new function is added.
*/

DROP FUNCTION IF EXISTS public.sprintdesk_add_comment(uuid, text, text);
CREATE FUNCTION public.sprintdesk_add_comment(task_id uuid, p_author text, p_text text)
RETURNS public.sprintdesk_tasks
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  updated_row public.sprintdesk_tasks;
BEGIN
  UPDATE public.sprintdesk_tasks
  SET
    comments = comments || jsonb_build_object(
      'id', gen_random_uuid()::text,
      'author', p_author,
      'text', p_text,
      'created_at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    ),
    updated_at = now()
  WHERE id = task_id
  RETURNING * INTO updated_row;

  RETURN updated_row;
END;
$$;
