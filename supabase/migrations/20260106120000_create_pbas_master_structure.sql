-- =========================================================
-- Migration: PBAS Master Structure (Simplified)
-- Rule:
-- If a student request is approved for a PARAMETER,
-- the student's MENTOR gets the FIXED MARKS of that parameter.
-- No conditions, no slabs.
-- Date: 2026-01-06
-- =========================================================

-- =========================
-- TABLES
-- =========================

CREATE TABLE IF NOT EXISTS public.credit_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  max_marks integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.credit_subsets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL,
  name text NOT NULL,
  marks integer NOT NULL,
  max_marks integer,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT credit_subsets_category_fkey
    FOREIGN KEY (category_id)
    REFERENCES public.credit_categories(id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_credit_subsets_category_id
ON public.credit_subsets(category_id);

-- =========================
-- SEED PBAS PARTS
-- =========================

INSERT INTO public.credit_categories (name, max_marks)
VALUES
  ('Part A - Academics', 30),
  ('Part B - Student Development', 30),
  ('Part C - Research & Development', 30),
  ('Part D - Institutional Contribution', 10)
ON CONFLICT (name) DO NOTHING;

-- =========================
-- PART A - ACADEMICS
-- =========================

INSERT INTO public.credit_subsets (category_id, name, marks, max_marks)
SELECT c.id, v.name, v.marks, v.max_marks
FROM public.credit_categories c
JOIN (VALUES
  ('A1 Academic Results', 10, 10),
  ('A2 Project Guidance', 2, NULL),
  ('A3 Student Feedback', 5, 5),
  ('A4 Teaching Innovations', 2, 2),
  ('A5 Online Certifications', 4, 4),
  ('A6 HoD Feedback', 5, 5),
  ('A7 Online Lecture / MOOC', 7, 7)
) v(name, marks, max_marks)
ON c.name = 'Part A - Academics'
ON CONFLICT DO NOTHING;

-- =========================
-- PART B - STUDENT DEVELOPMENT
-- =========================

INSERT INTO public.credit_subsets (category_id, name, marks, max_marks)
SELECT c.id, v.name, v.marks, v.max_marks
FROM public.credit_categories c
JOIN (VALUES
  ('S1 Student Product Development', 2, NULL),
  ('S2 Co/Extra Curricular Participation', 1, NULL),
  ('S3 Hackathons / Competitions', 2, NULL),
  ('S4 Language Certification', 3, NULL),
  ('S5 Online Certifications', 2, 6),
  ('S6 Internship / Inplant Training', 1, NULL),
  ('S7 Special Awards', 2, NULL),
  ('S8 Startups / Entrepreneurship', 2, NULL),
  ('S9 Competitive Exams', 3, NULL),
  ('S10 Placement', 3, NULL),
  ('S11 End Semester Results', 2, NULL),
  ('S12 Professional Membership', 1, 3),
  ('S13 Coding Platform Performance', 5, NULL),
  ('S14 On-Campus Recruitment', 4, 12),
  ('S15 Alumni Networking', 3, 3)
) v(name, marks, max_marks)
ON c.name = 'Part B - Student Development'
ON CONFLICT DO NOTHING;

-- =========================
-- PART C - RESEARCH & DEVELOPMENT
-- =========================

INSERT INTO public.credit_subsets (category_id, name, marks, max_marks)
SELECT c.id, v.name, v.marks, v.max_marks
FROM public.credit_categories c
JOIN (VALUES
  ('R1 Publications', 20, 20),
  ('R2 Patents', 10, 10),
  ('R3 Grants / Consultancy', 5, NULL),
  ('R4 Citation Impact', 5, 5),
  ('R5 PhD Guidance', 5, NULL),
  ('R6 Book Publication', 15, 15)
) v(name, marks, max_marks)
ON c.name = 'Part C - Research & Development'
ON CONFLICT DO NOTHING;

-- =========================
-- PART D - INSTITUTIONAL CONTRIBUTION
-- =========================

INSERT INTO public.credit_subsets (category_id, name, marks, max_marks)
SELECT c.id, v.name, v.marks, v.max_marks
FROM public.credit_categories c
JOIN (VALUES
  ('I1 Guest Lecture', 3, 3),
  ('I2 Newsletter / Magazine', 4, 4),
  ('I3 FDP / Workshop Participation', 4, 4),
  ('I4 Special Awards', 4, 4),
  ('I5 Professional Membership', 2, 2),
  ('I6 Faculty Exchange', 5, 5),
  ('I7 Event Organized', 10, 10),
  ('I8 Institutional Responsibility', 2, 2),
  ('I9 Industry / Institute Collaboration', 5, 5)
) v(name, marks, max_marks)
ON c.name = 'Part D - Institutional Contribution'
ON CONFLICT DO NOTHING;
