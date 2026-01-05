-- =========================================================
-- Migration: Create credits_requests table
-- Date: 2026-01-06
-- =========================================================

CREATE TABLE IF NOT EXISTS public.credits_requests (
  id uuid not null default gen_random_uuid(),
  student_id uuid not null,
  category character varying(128) not null,
  subset character varying(128) null,
  subsubset character varying(128) null,
  file_path text null,
  file_name text null,
  file_mime text null,
  status character varying(32) not null default 'pending'::character varying,
  approver_id uuid null,
  approver_comments text null,
  points integer null default 0,
  approved_at timestamp with time zone null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint credits_requests_pkey primary key (id),
  constraint credits_requests_approver_fkey foreign KEY (approver_id) references public.faculty (id) on delete set null,
  constraint credits_requests_student_fkey foreign KEY (student_id) references public.students (id) on delete CASCADE
);

create index IF not exists idx_credits_requests_student_id on public.credits_requests using btree (student_id);
create index IF not exists idx_credits_requests_status on public.credits_requests using btree (status);
create index IF not exists idx_credits_requests_category on public.credits_requests using btree (category);

-- trigger to update updated_at if helper exists
DO $do$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
    EXECUTE $fn$
      DROP TRIGGER IF EXISTS trg_credits_requests_updated_at ON public.credits_requests;
      CREATE TRIGGER trg_credits_requests_updated_at BEFORE
      update ON public.credits_requests FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    $fn$;
  END IF;
END$do$;
