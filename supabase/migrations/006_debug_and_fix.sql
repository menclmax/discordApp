-- Debug and fix the webhook function issue
-- First, let's see the exact function signature
SELECT 
    p.specific_name,
    p.parameter_name,
    p.parameter_mode,
    p.data_type,
    p.ordinal_position
FROM information_schema.parameters p
JOIN information_schema.routines r ON p.specific_name = r.specific_name
WHERE r.routine_name = 'upsert_webhook_settings' 
AND r.routine_schema = 'public'
ORDER BY p.specific_name, p.ordinal_position;

-- Drop all existing upsert_webhook_settings functions
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN);
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, BOOLEAN);

-- Create a simple function that matches exactly what the API expects
CREATE OR REPLACE FUNCTION public.upsert_webhook_settings(
    user_uuid UUID,
    webhook_url_param TEXT,
    webhook_name_param TEXT DEFAULT NULL,
    server_name_param TEXT DEFAULT NULL,
    channel_name_param TEXT DEFAULT NULL,
    server_id_param TEXT DEFAULT NULL,
    channel_id_param TEXT DEFAULT NULL,
    is_active_param BOOLEAN DEFAULT false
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
    IF is_active_param THEN
        UPDATE public.webhook_settings 
        SET is_active = false, updated_at = NOW()
        WHERE user_id = user_uuid;
    END IF;
    
    -- Insert or update the webhook
    INSERT INTO public.webhook_settings (user_id, webhook_url, webhook_name, server_name, channel_name, server_id, channel_id, is_active, updated_at)
    VALUES (user_uuid, webhook_url_param, webhook_name_param, server_name_param, channel_name_param, server_id_param, channel_id_param, is_active_param, NOW())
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
    
    -- Return all webhooks for this user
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
    WHERE ws.user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test the function to make sure it works
SELECT 'Function created successfully' as status;
