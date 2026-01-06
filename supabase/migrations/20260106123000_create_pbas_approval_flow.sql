-- =========================================================
-- Migration: PBAS Approval Flow
-- Creates faculty table, student_credit_requests, faculty_pbas_scores
-- Adds students.mentor_faculty_id and a trigger to credit mentor on approval
-- Date: 2026-01-06
-- =========================================================

-- Create faculty table
CREATE TABLE IF NOT EXISTS public.faculty (
  id uuid PRIMARY KEY,
  name text
);

-- Ensure students table has mentor_faculty_id
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS mentor_faculty_id uuid REFERENCES public.faculty(id);

-- Student credit requests
CREATE TABLE IF NOT EXISTS public.student_credit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id),
  subset_id uuid REFERENCES public.credit_subsets(id),
  status text CHECK (status IN ('pending','approved','rejected')) DEFAULT 'pending',
  approved_by uuid REFERENCES public.faculty(id),
  approved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_student_credit_requests_student_id ON public.student_credit_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_student_credit_requests_status ON public.student_credit_requests(status);

-- Mentor PBAS scores table
CREATE TABLE IF NOT EXISTS public.faculty_pbas_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id uuid REFERENCES public.faculty(id),
  subset_id uuid REFERENCES public.credit_subsets(id),
  marks integer,
  academic_year text,
  created_at timestamptz DEFAULT now()
);

-- Trigger function: on approval, insert a faculty_pbas_scores row for the student's mentor
CREATE OR REPLACE FUNCTION public.handle_pbas_approval()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_mentor uuid;
  v_marks integer;
  v_academic_year text;
BEGIN
  IF (TG_OP = 'INSERT' AND NEW.status = 'approved') OR (TG_OP = 'UPDATE' AND NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved')) THEN
    SELECT mentor_faculty_id INTO v_mentor FROM public.students WHERE id = NEW.student_id;
    IF v_mentor IS NULL THEN
      RETURN NEW;
    END IF;
    SELECT marks INTO v_marks FROM public.credit_subsets WHERE id = NEW.subset_id;
    IF v_marks IS NULL THEN
      v_marks := 0;
    END IF;
    v_academic_year := to_char(now() - interval '6 months','YYYY') || '-' || to_char(now() + interval '6 months','YY');
    INSERT INTO public.faculty_pbas_scores (faculty_id, subset_id, marks, academic_year)
    VALUES (v_mentor, NEW.subset_id, v_marks, v_academic_year);
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger
DROP TRIGGER IF EXISTS trg_handle_pbas_approval ON public.student_credit_requests;
CREATE TRIGGER trg_handle_pbas_approval
AFTER INSERT OR UPDATE ON public.student_credit_requests
FOR EACH ROW
EXECUTE FUNCTION public.handle_pbas_approval();
