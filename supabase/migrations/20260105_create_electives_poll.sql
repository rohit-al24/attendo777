-- Electives Poll Table
create table if not exists electives_poll (
  id bigserial primary key,
  subject_code text not null,
  subject_name text not null,
  limit integer not null,
  options text[] not null,
  active boolean default true,
  created_at timestamptz default now()
);

-- Elective Votes Table
create table if not exists elective_votes (
  id bigserial primary key,
  poll_id bigint references electives_poll(id) on delete cascade,
  student_id uuid not null,
  option integer not null, -- index of the option in options array
  voted_at timestamptz default now(),
  unique (poll_id, student_id)
);