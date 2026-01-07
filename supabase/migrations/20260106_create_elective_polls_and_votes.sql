-- Create elective polls and votes with capacity enforcement

CREATE TABLE IF NOT EXISTS elective_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elective_id UUID NOT NULL REFERENCES electives(id) ON DELETE CASCADE,
  is_open BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS elective_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES elective_polls(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  sub_elective_id UUID NOT NULL REFERENCES sub_electives(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (poll_id, student_id)
);

-- Trigger function to prevent votes beyond seat capacity
CREATE OR REPLACE FUNCTION prevent_sub_elective_over_capacity()
RETURNS TRIGGER AS $$
DECLARE
  seat_limit INTEGER;
  current_count INTEGER;
BEGIN
  SELECT seat_count INTO seat_limit FROM sub_electives WHERE id = NEW.sub_elective_id;
  IF seat_limit IS NULL THEN
    RAISE EXCEPTION 'sub_elective not found';
  END IF;
  SELECT COUNT(*) INTO current_count FROM elective_votes WHERE poll_id = NEW.poll_id AND sub_elective_id = NEW.sub_elective_id;
  IF current_count >= seat_limit THEN
    RAISE EXCEPTION 'Sub-elective capacity reached';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_over_capacity ON elective_votes;
CREATE TRIGGER trg_prevent_over_capacity
BEFORE INSERT ON elective_votes
FOR EACH ROW EXECUTE FUNCTION prevent_sub_elective_over_capacity();

CREATE INDEX IF NOT EXISTS idx_elective_polls_elective_id ON elective_polls(elective_id);
CREATE INDEX IF NOT EXISTS idx_elective_votes_poll_sub ON elective_votes(poll_id, sub_elective_id);
