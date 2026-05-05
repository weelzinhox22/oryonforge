-- ==========================================
-- ORYON FORGE — SUPABASE SCHEMA
-- ==========================================

-- 1. Create custom types
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'group_role') THEN
    CREATE TYPE group_role AS ENUM ('admin', 'manager', 'member');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'activity_status') THEN
    CREATE TYPE activity_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;
END $$;

-- 2. Create tables

-- PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- GROUPS
CREATE TABLE IF NOT EXISTS public.groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  admin_id UUID REFERENCES public.profiles(id) NOT NULL,
  period_days INTEGER DEFAULT 30 NOT NULL,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- GROUP MEMBERS
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role group_role DEFAULT 'member'::group_role NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(group_id, user_id)
);

-- ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL,
  duration_minutes INTEGER,
  distance_km NUMERIC,
  points INTEGER NOT NULL,
  proof_url TEXT NOT NULL,
  status activity_status DEFAULT 'pending'::activity_status NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone."
  ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
CREATE POLICY "Users can insert their own profile."
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile."
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Groups Policies
DROP POLICY IF EXISTS "Groups are viewable by members." ON public.groups;
CREATE POLICY "Groups are viewable by members."
  ON public.groups FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.group_members
      WHERE group_id = public.groups.id AND user_id = auth.uid()
    )
  );

-- Admins can create groups
DROP POLICY IF EXISTS "Users can create groups." ON public.groups;
CREATE POLICY "Users can create groups."
  ON public.groups FOR INSERT WITH CHECK (auth.uid() = admin_id);

DROP POLICY IF EXISTS "Admins can update groups." ON public.groups;
CREATE POLICY "Admins can update groups."
  ON public.groups FOR UPDATE USING (auth.uid() = admin_id);

-- Group Members Policies
DROP POLICY IF EXISTS "Group members are viewable by other members." ON public.group_members;
CREATE POLICY "Group members are viewable by other members."
  ON public.group_members FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.group_members gm
      WHERE gm.group_id = public.group_members.group_id AND gm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert themselves into group_members via invite code." ON public.group_members;
CREATE POLICY "Users can insert themselves into group_members via invite code."
  ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update group_members." ON public.group_members;
CREATE POLICY "Admins can update group_members."
  ON public.group_members FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.group_members gm
      WHERE gm.group_id = public.group_members.group_id AND gm.user_id = auth.uid() AND gm.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can delete group_members." ON public.group_members;
CREATE POLICY "Admins can delete group_members."
  ON public.group_members FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.group_members gm
      WHERE gm.group_id = public.group_members.group_id AND gm.user_id = auth.uid() AND gm.role = 'admin'
    )
  );

-- Activity Logs Policies
DROP POLICY IF EXISTS "Activity logs are viewable by group members." ON public.activity_logs;
CREATE POLICY "Activity logs are viewable by group members."
  ON public.activity_logs FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.group_members
      WHERE group_id = public.activity_logs.group_id AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own activity logs." ON public.activity_logs;
CREATE POLICY "Users can insert their own activity logs."
  ON public.activity_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- TRIGGERS
-- ==========================================

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', 'Atleta'),
    COALESCE(new.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    full_name = EXCLUDED.full_name;
  RETURN new;
END;
$$;

/*
-- Trigger to call the function when a user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
*/

-- ==========================================
-- STORAGE BUCKET (Required for proofs)
-- ==========================================
INSERT INTO storage.buckets (id, name, public) VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can view proofs" ON storage.objects;
CREATE POLICY "Anyone can view proofs"
  ON storage.objects FOR SELECT USING (bucket_id = 'proofs');

DROP POLICY IF EXISTS "Authenticated users can upload proofs" ON storage.objects;
CREATE POLICY "Authenticated users can upload proofs"
  ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'proofs' AND auth.role() = 'authenticated'
  );

-- ==========================================
-- RPC FUNCTIONS FOR GROUPS
-- ==========================================

-- Join a group using an invite code
CREATE OR REPLACE FUNCTION public.join_group_by_code(invite_code_param TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_group_id UUID;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id INTO v_group_id FROM public.groups WHERE invite_code = invite_code_param;

  IF v_group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (v_group_id, v_user_id, 'member')
  ON CONFLICT (group_id, user_id) DO NOTHING;

  RETURN v_group_id;
END;
$$;

-- Create a new group/challenge
CREATE OR REPLACE FUNCTION public.create_group(
  group_name TEXT,
  group_description TEXT,
  group_period_days INTEGER
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_group_id UUID;
  v_user_id UUID;
  v_invite_code TEXT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Generate a random 6-character alphanumeric code
  v_invite_code := upper(substring(md5(random()::text) from 1 for 6));

  INSERT INTO public.groups (name, description, admin_id, period_days, invite_code)
  VALUES (group_name, group_description, v_user_id, group_period_days, v_invite_code)
  RETURNING id INTO v_group_id;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (v_group_id, v_user_id, 'admin');

  RETURN v_group_id;
END;
$$;

-- ALTER GROUPS TABLE FOR MORE SETTINGS
ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS activity_config JSONB DEFAULT '{"gym": 1, "run": 1, "cycle": 1, "swim": 1, "other": 1}'::jsonb,
ADD COLUMN IF NOT EXISTS rules_text TEXT,
ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT false;

-- Update create_group function to handle more settings
CREATE OR REPLACE FUNCTION public.create_group(
 group_name TEXT,
 group_description TEXT,
 group_period_days INTEGER,
 group_rules TEXT DEFAULT NULL,
 group_is_private BOOLEAN DEFAULT false,
 group_activity_config JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
 v_group_id UUID;
 v_user_id UUID;
 v_invite_code TEXT;
BEGIN
 v_user_id := auth.uid();
 IF v_user_id IS NULL THEN
 RAISE EXCEPTION 'Not authenticated';
 END IF;

 -- Generate a random 6-character alphanumeric code
 v_invite_code := upper(substring(md5(random()::text) from 1 for 6));

 INSERT INTO public.groups (
 name, 
 description, 
 admin_id, 
 period_days, 
 invite_code, 
 rules_text, 
 is_private, 
 activity_config
 )
 VALUES (
 group_name, 
 group_description, 
 v_user_id, 
 group_period_days, 
 v_invite_code,
 group_rules,
 group_is_private,
  COALESCE(group_activity_config, '{"gym": 1, "run": 1, "cycle": 1, "swim": 1, "other": 1}'::jsonb)
 )
 RETURNING id INTO v_group_id;

 INSERT INTO public.group_members (group_id, user_id, role)
 VALUES (v_group_id, v_user_id, 'admin');

 RETURN v_group_id;
END;
$$;

