-- Fix the upsert_webhook_settings function to resolve ambiguous column reference
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN);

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
    
    -- Insert or update the webhook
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
    
    -- Return all webhooks for this user using explicit table alias
    RETURN QUERY
    SELECT 
        webhook_settings.id,
        webhook_settings.webhook_url,
        webhook_settings.webhook_name,
        webhook_settings.server_name,
        webhook_settings.channel_name,
        webhook_settings.server_id,
        webhook_settings.channel_id,
        webhook_settings.is_active,
        webhook_settings.created_at,
        webhook_settings.updated_at
    FROM public.webhook_settings
    WHERE webhook_settings.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
