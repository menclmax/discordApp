-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create a profiles table to store additional user information
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    discord_id TEXT UNIQUE,
    username TEXT,
    discriminator TEXT,
    avatar_url TEXT,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create a function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, discord_id, username, discriminator, avatar_url, email)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data->>'provider_id',
        NEW.raw_user_meta_data->>'full_name',
        COALESCE(NEW.raw_user_meta_data->>'discriminator', '0'),
        NEW.raw_user_meta_data->>'avatar_url',
        NEW.email
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger to automatically create a profile when a new user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update the updated_at timestamp
DROP TRIGGER IF EXISTS on_profiles_updated ON public.profiles;
CREATE TRIGGER on_profiles_updated
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Set up Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles (drop existing ones first)
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Create a function to upsert user profile (bypasses RLS)
CREATE OR REPLACE FUNCTION public.upsert_profile(
    user_id UUID,
    discord_id TEXT,
    username TEXT,
    discriminator TEXT,
    avatar_url TEXT,
    email TEXT
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.profiles (id, discord_id, username, discriminator, avatar_url, email, updated_at)
    VALUES (user_id, discord_id, username, discriminator, avatar_url, email, NOW())
    ON CONFLICT (id) 
    DO UPDATE SET
        discord_id = EXCLUDED.discord_id,
        username = EXCLUDED.username,
        discriminator = EXCLUDED.discriminator,
        avatar_url = EXCLUDED.avatar_url,
        email = EXCLUDED.email,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create servers table
CREATE TABLE IF NOT EXISTS public.servers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discord_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    icon_url TEXT,
    member_count INTEGER DEFAULT 0,
    online_count INTEGER DEFAULT 0,
    owner_id UUID REFERENCES auth.users(id),
    is_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create a function to get user profile
CREATE OR REPLACE FUNCTION public.get_user_profile(user_id UUID DEFAULT auth.uid())
RETURNS TABLE (
    id UUID,
    discord_id TEXT,
    username TEXT,
    discriminator TEXT,
    avatar_url TEXT,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.discord_id,
        p.username,
        p.discriminator,
        p.avatar_url,
        p.email,
        p.created_at,
        p.updated_at
    FROM public.profiles p
    WHERE p.id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get user's admin servers
CREATE OR REPLACE FUNCTION public.get_user_admin_servers(user_id UUID DEFAULT auth.uid())
RETURNS TABLE (
    id UUID,
    discord_id TEXT,
    name TEXT,
    icon_url TEXT,
    member_count INTEGER,
    online_count INTEGER,
    is_admin BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.discord_id,
        s.name,
        s.icon_url,
        s.member_count,
        s.online_count,
        s.is_admin
    FROM public.servers s
    WHERE s.owner_id = user_id OR s.is_admin = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create RLS policies for servers
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their admin servers" ON public.servers
    FOR SELECT USING (owner_id = auth.uid() OR is_admin = true);

CREATE POLICY "Users can insert their own servers" ON public.servers
    FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update their own servers" ON public.servers
    FOR UPDATE USING (owner_id = auth.uid());
