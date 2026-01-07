-- RPC to allow voting by roll number without auth
-- Inserts into elective_votes by resolving students.id from students.roll_number

CREATE OR REPLACE FUNCTION public.vote_with_roll_number(
  p_poll_id uuid,
  p_roll_number text,
  p_sub_elective_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_student uuid;
BEGIN
  SELECT id INTO v_student FROM public.students WHERE roll_number = p_roll_number LIMIT 1;
  IF v_student IS NULL THEN
    RAISE EXCEPTION 'Student with roll_number % not found', p_roll_number;
  END IF;

  INSERT INTO public.elective_votes (poll_id, student_id, sub_elective_id)
  VALUES (p_poll_id, v_student, p_sub_elective_id);

  RETURN;
END;
$$;

-- Allow anonymous and authenticated roles to execute (adjust per your security posture)
GRANT EXECUTE ON FUNCTION public.vote_with_roll_number(uuid, text, uuid) TO anon, authenticated;
