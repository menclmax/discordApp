-- Test the upsert_webhook_settings function
-- First, let's test with a simple call
SELECT public.upsert_webhook_settings(
    '00000000-0000-0000-0000-000000000000'::UUID,
    'https://discord.com/api/webhooks/test/test',
    'Test Webhook',
    'Test Server',
    'test-channel',
    '123456789',
    '987654321',
    true
);

-- Check if any data was inserted
SELECT * FROM public.webhook_settings;
