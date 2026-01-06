-- Migration: create credit_categories, credit_subsets, credit_subsubsets and seed dropdown values
-- Date: 2026-01-06

-- Create categories table
CREATE TABLE IF NOT EXISTS public.credit_categories (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT credit_categories_pkey PRIMARY KEY (id)
);

-- Create parameters table (subsets renamed to parameters). Each parameter may include conditions and scoring info.
CREATE TABLE IF NOT EXISTS public.credit_subsets (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL,
  name text NOT NULL,
  conditions text,                 -- optional condition/notes for this parameter
  marks integer DEFAULT 0,         -- default marks for this parameter
  max_marks integer DEFAULT 0,     -- maximum allowable marks for this parameter
  created_at timestamptz DEFAULT now(),
  CONSTRAINT credit_subsets_pkey PRIMARY KEY (id),
  CONSTRAINT credit_subsets_category_fkey FOREIGN KEY (category_id) REFERENCES public.credit_categories(id) ON DELETE CASCADE
);

-- Create sub-subset table (optional third level)
CREATE TABLE IF NOT EXISTS public.credit_subsubsets (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subset_id uuid NOT NULL,
  name text NOT NULL,
  conditions text,
  marks integer DEFAULT 0,
  max_marks integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT credit_subsubsets_pkey PRIMARY KEY (id),
  CONSTRAINT credit_subsubsets_subset_fkey FOREIGN KEY (subset_id) REFERENCES public.credit_subsets(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_credit_subsets_category_id ON public.credit_subsets USING btree (category_id);
CREATE INDEX IF NOT EXISTS idx_credit_subsubsets_subset_id ON public.credit_subsubsets USING btree (subset_id);

-- Seed categories and subsets/sub-subsets (idempotent)
-- Replace seeding with full PBAS schema seeding for user's dataset
do $$
declare
  cat_id uuid;
  subset_id uuid;
begin
  -- Main categories (PART A..D)
  insert into public.credit_categories (name) values ('Academics') on conflict (name) do nothing;
  insert into public.credit_categories (name) values ('Student Development') on conflict (name) do nothing;
  insert into public.credit_categories (name) values ('Research & Development') on conflict (name) do nothing;
  insert into public.credit_categories (name) values ('Institutional Contribution') on conflict (name) do nothing;

  -- A1 Academic Results (Theory Subjects)
  select id into cat_id from public.credit_categories where name = 'Academics' limit 1;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Academic Results (Theory Subjects)') then
    insert into public.credit_subsets (category_id, name, conditions, max_marks)
    values (cat_id, 'Academic Results (Theory Subjects)', 'If any subject < 75% → Score = 0; ranges: 100%=10,95-99.9=8,90-94.9=6,80-89.9=4,75-79.9=2,below75=0', 10);
  end if;

  -- A2 Project Guidance
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Project Guidance (UG/PG)') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Project Guidance (UG/PG)', 'Marks per project; see sub-items');
  end if;
  select id into subset_id from public.credit_subsets where category_id = cat_id and name = 'Project Guidance (UG/PG)';
  if not exists (select 1 from public.credit_subsubsets where subset_id = subset_id and name = 'Regular Project') then
    insert into public.credit_subsubsets (subset_id, name, marks) values (subset_id, 'Regular Project', 1);
  end if;
  if not exists (select 1 from public.credit_subsubsets where subset_id = subset_id and name = 'Industry / MoU Linked') then
    insert into public.credit_subsubsets (subset_id, name, marks) values (subset_id, 'Industry / MoU Linked', 1);
  end if;
  if not exists (select 1 from public.credit_subsubsets where subset_id = subset_id and name = 'Converted to Publication / Patent') then
    insert into public.credit_subsubsets (subset_id, name, marks) values (subset_id, 'Converted to Publication / Patent', 2);
  end if;
  if not exists (select 1 from public.credit_subsubsets where subset_id = subset_id and name = 'Converted to Publication (Additional)') then
    insert into public.credit_subsubsets (subset_id, name, marks) values (subset_id, 'Converted to Publication (Additional)', 0);
  end if;

  -- A3 Student Feedback
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Student Feedback') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Student Feedback', 5, 'Feedback % to marks mapping: >=95->5,90-94.9->4,80-89.9->3,75-79.9->2,below75->0');
  end if;

  -- A4 Innovations / Best Practices in Teaching
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Innovations / Best Practices') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Innovations / Best Practices', 2, 'Each approved innovation=1; max 2');
  end if;

  -- A5 Online Certification (Min 8 Weeks)
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Online Certification (Min 8 Weeks)') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Online Certification (Min 8 Weeks)', 4, 'NPTEL/SWAYAM/MNC (Computing)=4; Non-Computing=2; Other evaluated=1; min 2');
  end if;

  -- A6 HoD Feedback
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'HoD Feedback') then
    insert into public.credit_subsets (category_id, name, max_marks) values (cat_id, 'HoD Feedback', 5);
  end if;

  -- A7 Online Lecture Series / MOOC Content
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Online Lecture Series / MOOC Content') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Online Lecture Series / MOOC Content', 7, 'MOOC course (5 credits)=5; studio recorded video per video=1; max video credits=2');
  end if;

  -- PART B – Student Development
  select id into cat_id from public.credit_categories where name = 'Student Development' limit 1;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Student Product Development') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Student Product Development', 'Product/Grant/Approval mapping');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Co-Curricular & Extra-Curricular Participation') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Co-Curricular & Extra-Curricular Participation', 'Level-based participation/prize mapping');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Project Competitions / Hackathons') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Project Competitions / Hackathons', 'National/International participation and prize mapping');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Language Certification (Japanese)') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Language Certification (Japanese)', 'N5=1,N4=2,N3=3');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Online Certification (Min 1 Week)') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Online Certification (Min 1 Week)', 6, 'Global=3; NPTEL/MNC=2; Others=1');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Internship / In-Plant Training') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Internship / In-Plant Training', 'With stipend=1; Without stipend=0.25');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Special Awards') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Special Awards', 'Per award=2');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Startups / Entrepreneurship') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Startups / Entrepreneurship', 'Per registered student=2');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Competitive Exams') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Competitive Exams', 'Registration=0.2; Qualification=3');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Placement') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Placement', 'Salary to marks mapping as per PBAS');
  end if;

  -- PART C – Research & Development
  select id into cat_id from public.credit_categories where name = 'Research & Development' limit 1;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Publications') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Publications', 20, 'Q1=7,Q2=6,Q3=4,Q4=3; co-author reduced credits');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Patents') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Patents', 10, 'Published=2,Granted=5,Revenue per 10000=1');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Grants / Consultancy') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Grants / Consultancy', 'Proposal submitted=0.5; Grant amount/50000; Consultancy amount/10000');
  end if;

  -- PART D – Institutional Contribution
  select id into cat_id from public.credit_categories where name = 'Institutional Contribution' limit 1;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Guest Lecture') then
    insert into public.credit_subsets (category_id, name, conditions) values (cat_id, 'Guest Lecture', 'NIRF/Professional Body=1.5; Other=1; Inter-Department=0.5');
  end if;
  if not exists (select 1 from public.credit_subsets s where s.category_id = cat_id and s.name = 'Newsletter / Magazine') then
    insert into public.credit_subsets (category_id, name, max_marks, conditions) values (cat_id, 'Newsletter / Magazine', 4, 'Per publication up to max 4');
  end if;

end$$;
