-- Simple test to verify the function works
-- Test with a basic call
SELECT public.upsert_webhook_settings(
    '00000000-0000-0000-0000-000000000000'::UUID,
    'https://discord.com/api/webhooks/123456789/abcdefghijklmnop',
    'Test Webhook',
    'Test Server',
    'general',
    '123456789',
    '987654321',
    true
);

-- Check what was inserted
SELECT * FROM public.webhook_settings;
