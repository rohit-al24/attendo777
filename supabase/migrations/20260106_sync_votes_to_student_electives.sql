-- Sync votes to student_electives: upsert student assignment when a vote is inserted
-- Adds unique constraint/index if necessary and creates trigger-based sync.

-- Ensure unique constraint on (student_id, elective_id)
CREATE UNIQUE INDEX IF NOT EXISTS idx_student_electives_student_elective ON public.student_electives (student_id, elective_id);

-- Function to upsert assignment from a vote
CREATE OR REPLACE FUNCTION public.sync_vote_to_student_elective()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_elective_id uuid;
BEGIN
  -- get elective_id from poll
  SELECT elective_id INTO v_elective_id FROM public.elective_polls WHERE id = NEW.poll_id;
  IF v_elective_id IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.student_electives (student_id, elective_id, sub_elective_id, assigned_at)
  VALUES (NEW.student_id, v_elective_id, NEW.sub_elective_id, now())
  ON CONFLICT (student_id, elective_id)
  DO UPDATE SET sub_elective_id = EXCLUDED.sub_elective_id, assigned_at = EXCLUDED.assigned_at;

  RETURN NEW;
END;
$$;

-- Create trigger to run after a vote is inserted
DROP TRIGGER IF EXISTS trg_sync_vote_to_student_elective ON public.elective_votes;
CREATE TRIGGER trg_sync_vote_to_student_elective
AFTER INSERT ON public.elective_votes
FOR EACH ROW EXECUTE FUNCTION public.sync_vote_to_student_elective();
