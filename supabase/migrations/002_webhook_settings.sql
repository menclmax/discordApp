-- Create webhook_settings table to store user webhook configurations
CREATE TABLE IF NOT EXISTS public.webhook_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    webhook_url TEXT NOT NULL,
    webhook_name TEXT, -- User-friendly name for the webhook
    server_name TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    is_active BOOLEAN DEFAULT false, -- Which webhook is currently selected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, webhook_url) -- One webhook URL per user, but multiple webhooks allowed
);

-- Add missing columns if they don't exist (for existing tables)
DO $$ 
BEGIN
    -- Add webhook_name column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'webhook_settings' AND column_name = 'webhook_name') THEN
        ALTER TABLE public.webhook_settings ADD COLUMN webhook_name TEXT;
    END IF;
    
    -- Add is_active column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'webhook_settings' AND column_name = 'is_active') THEN
        ALTER TABLE public.webhook_settings ADD COLUMN is_active BOOLEAN DEFAULT false;
    END IF;
    
    -- Update unique constraint if it exists
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE table_name = 'webhook_settings' AND constraint_name = 'webhook_settings_user_id_key') THEN
        ALTER TABLE public.webhook_settings DROP CONSTRAINT webhook_settings_user_id_key;
    END IF;
    
    -- Add new unique constraint if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'webhook_settings' AND constraint_name = 'webhook_settings_user_id_webhook_url_key') THEN
        ALTER TABLE public.webhook_settings ADD CONSTRAINT webhook_settings_user_id_webhook_url_key UNIQUE (user_id, webhook_url);
    END IF;
END $$;

-- Create a function to update the updated_at timestamp for webhook_settings
CREATE OR REPLACE FUNCTION public.handle_webhook_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update the updated_at timestamp
DROP TRIGGER IF EXISTS on_webhook_settings_updated ON public.webhook_settings;
CREATE TRIGGER on_webhook_settings_updated
    BEFORE UPDATE ON public.webhook_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_webhook_settings_updated_at();

-- Set up Row Level Security (RLS)
ALTER TABLE public.webhook_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for webhook_settings (drop existing ones first)
DROP POLICY IF EXISTS "Users can view their own webhook settings" ON public.webhook_settings;
DROP POLICY IF EXISTS "Users can update their own webhook settings" ON public.webhook_settings;
DROP POLICY IF EXISTS "Users can insert their own webhook settings" ON public.webhook_settings;
DROP POLICY IF EXISTS "Users can delete their own webhook settings" ON public.webhook_settings;

CREATE POLICY "Users can view their own webhook settings" ON public.webhook_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own webhook settings" ON public.webhook_settings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own webhook settings" ON public.webhook_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own webhook settings" ON public.webhook_settings
    FOR DELETE USING (auth.uid() = user_id);

-- Drop existing functions first to avoid return type conflicts
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.get_user_webhook_settings(UUID);
DROP FUNCTION IF EXISTS public.set_active_webhook(UUID, UUID);
DROP FUNCTION IF EXISTS public.get_active_webhook(UUID);

-- Create a function to upsert webhook settings
CREATE OR REPLACE FUNCTION public.upsert_webhook_settings(
    p_user_id UUID,
    p_webhook_url TEXT,
    p_webhook_name TEXT DEFAULT NULL,
    p_server_name TEXT DEFAULT NULL,
    p_channel_name TEXT DEFAULT NULL,
    p_server_id TEXT DEFAULT NULL,
    p_channel_id TEXT DEFAULT NULL,
    p_is_active BOOLEAN DEFAULT false
)
RETURNS TABLE (
    id UUID,
    webhook_url TEXT,
    webhook_name TEXT,
    server_name TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    is_active BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    -- If setting as active, first deactivate all other webhooks for this user
    IF p_is_active THEN
        UPDATE public.webhook_settings 
        SET is_active = false, updated_at = NOW()
        WHERE user_id = p_user_id;
    END IF;
    
    INSERT INTO public.webhook_settings (user_id, webhook_url, webhook_name, server_name, channel_name, server_id, channel_id, is_active, updated_at)
    VALUES (p_user_id, p_webhook_url, p_webhook_name, p_server_name, p_channel_name, p_server_id, p_channel_id, p_is_active, NOW())
    ON CONFLICT (user_id, webhook_url) 
    DO UPDATE SET
        webhook_url = EXCLUDED.webhook_url,
        webhook_name = EXCLUDED.webhook_name,
        server_name = EXCLUDED.server_name,
        channel_name = EXCLUDED.channel_name,
        server_id = EXCLUDED.server_id,
        channel_id = EXCLUDED.channel_id,
        is_active = EXCLUDED.is_active,
        updated_at = NOW();
    
    RETURN QUERY
    SELECT 
        ws.id,
        ws.webhook_url,
        ws.webhook_name,
        ws.server_name,
        ws.channel_name,
        ws.server_id,
        ws.channel_id,
        ws.is_active,
        ws.created_at,
        ws.updated_at
    FROM public.webhook_settings ws
    WHERE ws.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get user webhook settings
CREATE OR REPLACE FUNCTION public.get_user_webhook_settings(p_user_id UUID DEFAULT auth.uid())
RETURNS TABLE (
    id UUID,
    webhook_url TEXT,
    webhook_name TEXT,
    server_name TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    is_active BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ws.id,
        ws.webhook_url,
        ws.webhook_name,
        ws.server_name,
        ws.channel_name,
        ws.server_id,
        ws.channel_id,
        ws.is_active,
        ws.created_at,
        ws.updated_at
    FROM public.webhook_settings ws
    WHERE ws.user_id = p_user_id
    ORDER BY ws.is_active DESC, ws.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to set active webhook
CREATE OR REPLACE FUNCTION public.set_active_webhook(
    p_user_id UUID,
    p_webhook_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    -- First deactivate all webhooks for this user
    UPDATE public.webhook_settings 
    SET is_active = false, updated_at = NOW()
    WHERE user_id = p_user_id;
    
    -- Then activate the specified webhook
    UPDATE public.webhook_settings 
    SET is_active = true, updated_at = NOW()
    WHERE user_id = p_user_id AND id = p_webhook_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get active webhook
CREATE OR REPLACE FUNCTION public.get_active_webhook(p_user_id UUID DEFAULT auth.uid())
RETURNS TABLE (
    id UUID,
    webhook_url TEXT,
    webhook_name TEXT,
    server_name TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    is_active BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ws.id,
        ws.webhook_url,
        ws.webhook_name,
        ws.server_name,
        ws.channel_name,
        ws.server_id,
        ws.channel_id,
        ws.is_active,
        ws.created_at,
        ws.updated_at
    FROM public.webhook_settings ws
    WHERE ws.user_id = p_user_id AND ws.is_active = true
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
