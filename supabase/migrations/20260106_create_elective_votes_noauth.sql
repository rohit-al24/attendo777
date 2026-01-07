-- Create a no-auth-friendly votes table that can accept student identification without relying on auth
-- and sync into student_electives when possible.

CREATE TABLE IF NOT EXISTS public.elective_votes_noauth (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.elective_polls(id) ON DELETE CASCADE,
  student_id uuid NULL REFERENCES public.students(id) ON DELETE CASCADE,
  student_roll_number varchar(50),
  student_name text,
  sub_elective_id uuid NOT NULL REFERENCES public.sub_electives(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (poll_id, COALESCE(student_id::text, student_roll_number))
);

-- Function to resolve student (by id or roll_number) and upsert into student_electives
CREATE OR REPLACE FUNCTION public.sync_noauth_vote_to_student_elective()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_student uuid;
  v_elective uuid;
BEGIN
  IF NEW.student_id IS NOT NULL THEN
    v_student := NEW.student_id;
  ELSIF NEW.student_roll_number IS NOT NULL THEN
    SELECT id INTO v_student FROM public.students WHERE roll_number = NEW.student_roll_number LIMIT 1;
  END IF;

  -- get elective_id from poll
  SELECT elective_id INTO v_elective FROM public.elective_polls WHERE id = NEW.poll_id;
  IF v_elective IS NULL THEN
    RETURN NEW;
  END IF;

  IF v_student IS NOT NULL THEN
    INSERT INTO public.student_electives (student_id, elective_id, sub_elective_id, assigned_at)
    VALUES (v_student, v_elective, NEW.sub_elective_id, now())
    ON CONFLICT (student_id, elective_id)
    DO UPDATE SET sub_elective_id = EXCLUDED.sub_elective_id, assigned_at = EXCLUDED.assigned_at;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_noauth_vote ON public.elective_votes_noauth;
CREATE TRIGGER trg_sync_noauth_vote
AFTER INSERT ON public.elective_votes_noauth
FOR EACH ROW EXECUTE FUNCTION public.sync_noauth_vote_to_student_elective();
