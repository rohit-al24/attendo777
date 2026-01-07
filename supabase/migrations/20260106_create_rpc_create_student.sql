-- DEPRECATED: create_student_for_user RPC removed per UX decision.
-- Previously provided a SECURITY DEFINER RPC to auto-create student rows.
-- This file is kept as a no-op placeholder to avoid accidental execution.

DO $$ BEGIN
  -- no-op
  RAISE NOTICE 'create_student_for_user RPC deprecated and removed.';
END $$;
