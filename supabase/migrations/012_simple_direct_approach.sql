-- Simple direct approach - no complex functions
-- Drop the problematic function
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN);

-- Create a very simple function that just inserts
CREATE OR REPLACE FUNCTION public.add_webhook(
    user_uuid UUID,
    webhook_url_param TEXT,
    webhook_name_param TEXT DEFAULT NULL,
    server_name_param TEXT DEFAULT NULL,
    channel_name_param TEXT DEFAULT NULL,
    server_id_param TEXT DEFAULT NULL,
    channel_id_param TEXT DEFAULT NULL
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
        channel_name, 
        server_id, 
        channel_id, 
        is_active, 
        updated_at
    )
    VALUES (
        user_uuid, 
        webhook_url_param, 
        webhook_name_param, 
        server_name_param, 
        channel_name_param, 
        server_id_param, 
        channel_id_param, 
        true, 
        NOW()
    )
    RETURNING id INTO new_id;
    
    RETURN new_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a simple function to get all webhooks
CREATE OR REPLACE FUNCTION public.get_webhooks(user_uuid UUID)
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
    WHERE ws.user_id = user_uuid
    ORDER BY ws.is_active DESC, ws.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a simple function to set active webhook
CREATE OR REPLACE FUNCTION public.set_active_webhook_simple(
    user_uuid UUID,
    webhook_id_param UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Deactivate all webhooks
    UPDATE public.webhook_settings 
    SET is_active = false, updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Activate the specified one
    UPDATE public.webhook_settings 
    SET is_active = true, updated_at = NOW()
    WHERE user_id = user_uuid AND id = webhook_id_param;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test the functions
SELECT 'Functions created successfully' as status;
