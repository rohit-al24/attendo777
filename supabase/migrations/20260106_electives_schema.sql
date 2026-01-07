-- Electives Management Schema Migration

-- 1. Electives Table
CREATE TABLE IF NOT EXISTS electives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Sub-Electives Table
CREATE TABLE IF NOT EXISTS sub_electives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    elective_id UUID NOT NULL REFERENCES electives(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    seat_count INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);


-- 5. Polls Table
CREATE TABLE IF NOT EXISTS polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    elective_id UUID NOT NULL REFERENCES electives(id) ON DELETE CASCADE,
    active BOOLEAN DEFAULT TRUE,
    target_type VARCHAR(10) NOT NULL, -- 'section', 'dept', 'all'
    target_value VARCHAR(20), -- section name, dept name, or NULL for all
    created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Votes Table
CREATE TABLE IF NOT EXISTS votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    sub_elective_id UUID NOT NULL REFERENCES sub_electives(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (poll_id, student_id)
);

-- 7. Student-Elective Assignment Table
CREATE TABLE IF NOT EXISTS student_electives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    elective_id UUID NOT NULL REFERENCES electives(id) ON DELETE CASCADE,
    sub_elective_id UUID REFERENCES sub_electives(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP DEFAULT NOW()
);

-- 8. Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message TEXT NOT NULL,
    image_url TEXT,
    target VARCHAR(10) NOT NULL, -- 'students', 'faculty', 'both'
    classes TEXT[],
    show_in_start BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 9. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_electives_name ON electives(name);
CREATE INDEX IF NOT EXISTS idx_polls_active ON polls(active);
CREATE INDEX IF NOT EXISTS idx_votes_poll_id ON votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_votes_student_id ON votes(student_id);
CREATE INDEX IF NOT EXISTS idx_student_electives_student_id ON student_electives(student_id);
CREATE INDEX IF NOT EXISTS idx_student_electives_elective_id ON student_electives(elective_id);
