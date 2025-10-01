-- Add server_icon and color columns to webhook_settings table
ALTER TABLE public.webhook_settings 
ADD COLUMN IF NOT EXISTS server_icon TEXT,
ADD COLUMN IF NOT EXISTS color TEXT DEFAULT '#023020';

-- Update the add_webhook function to include server_icon
DROP FUNCTION IF EXISTS public.add_webhook(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.add_webhook(
    user_uuid UUID,
    webhook_url_param TEXT,
    webhook_name_param TEXT DEFAULT NULL,
    server_name_param TEXT DEFAULT NULL,
    server_icon_param TEXT DEFAULT NULL,
    channel_name_param TEXT DEFAULT NULL,
    server_id_param TEXT DEFAULT NULL,
    channel_id_param TEXT DEFAULT NULL,
    color_param TEXT DEFAULT '#023020'
)
RETURNS UUID AS $$
DECLARE
    new_id UUID;
BEGIN
    -- Deactivate all other webhooks for this user
    UPDATE public.webhook_settings 
    SET is_active = false, updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Insert new webhook
    INSERT INTO public.webhook_settings (
        user_id, 
        webhook_url, 
        webhook_name, 
        server_name, 
        server_icon,
        channel_name, 
        server_id, 
        channel_id, 
        color,
        is_active, 
        updated_at
    )
    VALUES (
        user_uuid, 
        webhook_url_param, 
        webhook_name_param, 
        server_name_param, 
        server_icon_param,
        channel_name_param, 
        server_id_param, 
        channel_id_param, 
        color_param,
        true, 
        NOW()
    )
    RETURNING id INTO new_id;
    
    RETURN new_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the get_webhooks function to include server_icon
DROP FUNCTION IF EXISTS public.get_webhooks(UUID);

CREATE OR REPLACE FUNCTION public.get_webhooks(user_uuid UUID)
RETURNS TABLE (
    id UUID,
    webhook_url TEXT,
    webhook_name TEXT,
    server_name TEXT,
    server_icon TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    color TEXT,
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
        ws.server_icon,
        ws.channel_name,
        ws.server_id,
        ws.channel_id,
        ws.color,
        ws.is_active,
        ws.created_at,
        ws.updated_at
    FROM public.webhook_settings ws
    WHERE ws.user_id = user_uuid
    ORDER BY ws.is_active DESC, ws.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
