# Webhook Settings Feature

## Overview

This feature allows users to save their Discord webhook settings in the database and displays which server and channel the webhook is configured for. Each user can have one webhook setting that persists across sessions.

## Features

### 1. Database Storage
- **Table**: `webhook_settings`
- **Fields**: 
  - `user_id` (UUID, references auth.users)
  - `webhook_url` (TEXT, the Discord webhook URL)
  - `server_name` (TEXT, Discord server name)
  - `channel_name` (TEXT, Discord channel name)
  - `server_id` (TEXT, Discord server ID)
  - `channel_id` (TEXT, Discord channel ID)
  - `created_at` and `updated_at` timestamps

### 2. API Endpoints

#### GET `/api/webhook-settings`
- Loads the current user's webhook settings
- Returns the saved webhook configuration

#### POST `/api/webhook-settings`
- Saves webhook settings to the database
- Accepts: `webhookUrl`, `serverName`, `channelName`, `serverId`, `channelId`
- Returns the saved settings

#### DELETE `/api/webhook-settings`
- Clears the user's webhook settings
- Removes the webhook configuration from the database

#### POST `/api/discord/webhook-info`
- Fetches Discord server and channel information from a webhook URL
- Uses Discord API to get server name, channel name, and webhook details
- Requires valid Discord OAuth token

### 3. UI Components

#### Enhanced Webhook Settings Component
- **Auto-save**: Automatically saves webhook settings when a valid URL is entered
- **Server/Channel Display**: Shows which Discord server and channel the webhook is configured for
- **Loading States**: Displays loading indicator while fetching webhook information
- **Error Handling**: Shows error messages for invalid webhooks or API failures
- **Visual Indicators**: Uses icons and colors to show webhook status

#### Information Display
- **Server Info**: Shows server name with server icon
- **Channel Info**: Shows channel name with hash icon
- **Webhook Info**: Shows webhook name if available
- **Status Indicators**: Green checkmark for configured webhooks, blue for saved settings

## How It Works

1. **User enters webhook URL**: The component validates the URL format
2. **Fetch webhook info**: Calls Discord API to get server/channel details
3. **Save to database**: Stores the webhook URL and server/channel information
4. **Display information**: Shows the configured server and channel to the user
5. **Persist across sessions**: Settings are loaded from database on page refresh

## Database Migration

To set up the webhook settings table, run the migration:

```sql
-- Run the contents of supabase/migrations/002_webhook_settings.sql
```

## Security

- **Row Level Security (RLS)**: Users can only access their own webhook settings
- **Authentication Required**: All API endpoints require valid user authentication
- **Input Validation**: Webhook URLs are validated before processing
- **Error Handling**: Sensitive information is not exposed in error messages

## Benefits

1. **User Experience**: Users can see exactly which server and channel their webhook is configured for
2. **Persistence**: Settings are saved in the database and persist across sessions
3. **Visual Feedback**: Clear indication of webhook status and configuration
4. **Error Prevention**: Validates webhook URLs and provides helpful error messages
5. **Organization**: Each user can have their own webhook configuration

## Usage

1. Go to the dashboard
2. Enter a Discord webhook URL in the webhook settings panel
3. The system will automatically fetch and display server/channel information
4. Settings are automatically saved to the database
5. On future visits, the settings will be loaded and displayed automatically
