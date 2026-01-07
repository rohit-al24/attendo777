-- Create elective_votes table with constraints, index and triggers

CREATE TABLE IF NOT EXISTS public.elective_votes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL,
  student_id uuid NOT NULL,
  sub_elective_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT elective_votes_pkey PRIMARY KEY (id),
  CONSTRAINT elective_votes_poll_id_student_id_key UNIQUE (poll_id, student_id),
  CONSTRAINT elective_votes_poll_id_fkey FOREIGN KEY (poll_id) REFERENCES public.elective_polls (id) ON DELETE CASCADE,
  CONSTRAINT elective_votes_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students (id) ON DELETE CASCADE,
  CONSTRAINT elective_votes_sub_elective_id_fkey FOREIGN KEY (sub_elective_id) REFERENCES public.sub_electives (id) ON DELETE CASCADE
) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_elective_votes_poll_sub ON public.elective_votes USING btree (poll_id, sub_elective_id) TABLESPACE pg_default;

-- Attach existing trigger functions if present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'prevent_sub_elective_over_capacity') THEN
    -- create trigger to prevent over-capacity if not exists
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_prevent_over_capacity') THEN
      CREATE TRIGGER trg_prevent_over_capacity
      BEFORE INSERT ON public.elective_votes
      FOR EACH ROW EXECUTE FUNCTION prevent_sub_elective_over_capacity();
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'sync_vote_to_student_elective') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sync_vote_to_student_elective') THEN
      CREATE TRIGGER trg_sync_vote_to_student_elective
      AFTER INSERT ON public.elective_votes
      FOR EACH ROW EXECUTE FUNCTION sync_vote_to_student_elective();
    END IF;
  END IF;
END$$;
