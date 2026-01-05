-- Migration: Create faculty_feedback table for student feedback on faculty
CREATE TABLE public.faculty_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  faculty_id uuid REFERENCES public.faculty(id) ON DELETE CASCADE NOT NULL,
  subject text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz DEFAULT now(),
  UNIQUE (student_id, faculty_id)
);
