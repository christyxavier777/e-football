-- 1. Create the table
CREATE TABLE public.teams (
  id integer primary key,
  name text not null,
  played integer default 0,
  wins integer default 0,
  draws integer default 0,
  losses integer default 0,
  gd integer default 0,
  points integer default 0
);

-- 2. Turn off Row Level Security so the frontend can read/write without login
ALTER TABLE public.teams DISABLE ROW LEVEL SECURITY;

-- 3. Enable Realtime explicitly for this table
ALTER PUBLICATION supabase_realtime ADD TABLE public.teams;

-- 4. Force the schema to update
NOTIFY pgrst, 'reload schema';
