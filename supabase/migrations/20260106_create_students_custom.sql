-- Create students table only if it does not already exist to avoid conflicts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'students'
  ) THEN
    CREATE TABLE public.students (
      id uuid NOT NULL DEFAULT gen_random_uuid(),
      full_name character varying(100) NOT NULL,
      email character varying(100) NOT NULL,
      roll_number character varying(20) NOT NULL,
      class_id uuid NULL,
      password character varying(100) NOT NULL,
      created_at timestamp without time zone NULL DEFAULT now(),
      profile_url text NULL,
      account_verified boolean NULL DEFAULT false,
      verified_at timestamp with time zone NULL,
      user_id uuid NULL,
      dep_number character varying NULL,
      mentor uuid NULL,
      mentor_faculty_id uuid NULL,
      department_class_id uuid NULL,
      CONSTRAINT students_pkey PRIMARY KEY (id),
      CONSTRAINT students_email_key UNIQUE (email),
      CONSTRAINT students_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes (id),
      CONSTRAINT students_mentor_faculty_id_fkey FOREIGN KEY (mentor_faculty_id) REFERENCES public.faculty (id),
      CONSTRAINT students_mentor_fkey FOREIGN KEY (mentor) REFERENCES public.faculty (id) ON DELETE SET NULL
    ) TABLESPACE pg_default;

    CREATE INDEX IF NOT EXISTS idx_students_user_id ON public.students USING btree (user_id) TABLESPACE pg_default;
    CREATE INDEX IF NOT EXISTS idx_students_department_class_id ON public.students USING btree (department_class_id) TABLESPACE pg_default;
  END IF;
END
$$;
