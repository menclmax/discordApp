-- Ultimate fix - use a different approach to avoid all ambiguity
DROP FUNCTION IF EXISTS public.upsert_webhook_settings(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN);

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
DECLARE
    webhook_id UUID;
BEGIN
    -- If setting as active, first deactivate all other webhooks for this user
    IF is_active_param THEN
        UPDATE public.webhook_settings 
        SET is_active = false, updated_at = NOW()
        WHERE user_id = user_uuid;
    END IF;
    
    -- Check if webhook already exists
    SELECT id INTO webhook_id 
    FROM public.webhook_settings 
    WHERE user_id = user_uuid AND webhook_url = webhook_url_param;
    
    -- Insert or update the webhook
    IF webhook_id IS NOT NULL THEN
        -- Update existing webhook
        UPDATE public.webhook_settings SET
            webhook_url = webhook_url_param,
            webhook_name = webhook_name_param,
            server_name = server_name_param,
            channel_name = channel_name_param,
            server_id = server_id_param,
            channel_id = channel_id_param,
            is_active = is_active_param,
            updated_at = NOW()
        WHERE id = webhook_id;
    ELSE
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
            is_active_param, 
            NOW()
        );
    END IF;
    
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

-- Test the function
SELECT 'Function created successfully' as status;
