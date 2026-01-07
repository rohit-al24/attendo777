-- Add published flag to electives and announcements table

ALTER TABLE IF EXISTS electives
  ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT FALSE;

-- Announcements table for student-visible messages
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS announcements_created_at_idx ON announcements (created_at DESC);
