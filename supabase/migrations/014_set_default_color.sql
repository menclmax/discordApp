-- Set default color for existing webhooks that don't have a color
UPDATE public.webhook_settings 
SET color = '#023020' 
WHERE color IS NULL OR color = '';

-- Ensure the default value is set for the column
ALTER TABLE public.webhook_settings 
ALTER COLUMN color SET DEFAULT '#023020';
