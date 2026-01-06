-- Migration: create credits_requests table and add mentor to students
-- Date: 2026-01-06

-- 1) Add mentor column to students (faculty uuid)
alter table if exists public.students
  add column if not exists mentor uuid;

-- Add foreign key constraint to mentor (points to faculty table if present)
do $$
begin
  if (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'faculty') > 0 then
    begin
      alter table public.students
        add constraint students_mentor_fkey foreign key (mentor) references public.faculty(id) on delete set null;
    exception when duplicate_object then
      -- constraint already exists, ignore
      null;
    end;
  end if;
end$$;

-- 2) Create credits_requests table
CREATE TABLE IF NOT EXISTS public.credits_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  category varchar(128) NOT NULL,
  subset varchar(128),
  subsubset varchar(128),
  file_path text,
  file_name text,
  file_mime text,
  status varchar(32) NOT NULL DEFAULT 'pending', -- pending, approved, rejected
  approver_id uuid, -- faculty/admin who approved/rejected
  approver_comments text,
  points integer DEFAULT 0,
  approved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT credits_requests_pkey PRIMARY KEY (id),
  CONSTRAINT credits_requests_student_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE
);

-- 3) Add foreign key to approver if faculty table exists
do $$
begin
  if (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'faculty') > 0 then
    begin
      alter table public.credits_requests
        add constraint credits_requests_approver_fkey foreign key (approver_id) references public.faculty(id) on delete set null;
    exception when duplicate_object then
      null;
    end;
  end if;
end$$;

-- 4) Indexes
CREATE INDEX IF NOT EXISTS idx_credits_requests_student_id ON public.credits_requests USING btree (student_id);
CREATE INDEX IF NOT EXISTS idx_credits_requests_status ON public.credits_requests USING btree (status);
CREATE INDEX IF NOT EXISTS idx_credits_requests_category ON public.credits_requests USING btree (category);

-- 5) Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_credits_requests_updated_at') THEN
    CREATE TRIGGER trg_credits_requests_updated_at
    BEFORE UPDATE ON public.credits_requests
    FOR EACH ROW
    EXECUTE PROCEDURE public.update_updated_at_column();
  END IF;
END$$;
