# Multiple Webhooks Feature

## Overview

This feature allows users to save multiple Discord webhooks and select which one to use from a dropdown with breadcrumbs showing "Server > Channel". Each user can have multiple webhooks saved and easily switch between them.

## Key Features

### 1. **Multiple Webhooks per User**
- Users can save multiple Discord webhooks
- Each webhook is associated with a specific server and channel
- One webhook can be active at a time

### 2. **Breadcrumb Navigation**
- Dropdown shows "Server > Channel" format
- Easy visual identification of webhook destinations
- Icons for server and channel identification

### 3. **Webhook Management**
- Add new webhooks with automatic server/channel detection
- Delete existing webhooks
- Set active webhook for sending messages
- Visual indicators for active webhook

## Database Schema

### Updated `webhook_settings` Table
```sql
CREATE TABLE public.webhook_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    webhook_url TEXT NOT NULL,
    webhook_name TEXT, -- User-friendly name
    server_name TEXT,
    channel_name TEXT,
    server_id TEXT,
    channel_id TEXT,
    is_active BOOLEAN DEFAULT false, -- Which webhook is currently selected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, webhook_url) -- One webhook URL per user
);
```

### Database Functions
- `upsert_webhook_settings()` - Save/update webhook settings
- `get_user_webhook_settings()` - Get all user webhooks
- `set_active_webhook()` - Set active webhook
- `get_active_webhook()` - Get currently active webhook

## API Endpoints

### 1. **GET `/api/webhook-settings`**
- Returns all webhooks for the current user
- Ordered by active status and creation date

### 2. **POST `/api/webhook-settings`**
- Save a new webhook or update existing
- Parameters: `webhookUrl`, `webhookName`, `serverName`, `channelName`, `serverId`, `channelId`, `isActive`

### 3. **DELETE `/api/webhook-settings`**
- Clear all webhooks for the current user

### 4. **GET `/api/webhook-settings/active`**
- Get the currently active webhook

### 5. **POST `/api/webhook-settings/active`**
- Set a webhook as active
- Parameters: `webhookId`

### 6. **DELETE `/api/webhook-settings/[webhookId]`**
- Delete a specific webhook

### 7. **POST `/api/discord/webhook-info`**
- Fetch Discord server/channel information from webhook URL
- Returns server name, channel name, and webhook details

## UI Components

### 1. **WebhookDropdown Component**
- Dropdown with breadcrumb navigation
- Shows "Server > Channel" format
- Add/delete webhook actions
- Visual indicators for active webhook

### 2. **Enhanced WebhookSettings Component**
- Add new webhook form
- Webhook validation and info fetching
- Error handling and loading states
- Integration with dropdown component

### 3. **Visual Indicators**
- ✅ Green checkmark for active webhook
- 🗑️ Delete button for each webhook
- ⏳ Loading spinner during operations
- ⚠️ Error messages for failed operations

## User Experience

### 1. **Adding a Webhook**
1. Click "Add New Webhook" in dropdown
2. Enter Discord webhook URL
3. System automatically fetches server/channel info
4. Optionally set a custom name
5. Click "Add Webhook" to save

### 2. **Selecting a Webhook**
1. Click dropdown to see all saved webhooks
2. Webhooks show as "Server > Channel"
3. Active webhook has checkmark
4. Click any webhook to make it active

### 3. **Managing Webhooks**
- Delete webhooks with trash icon
- Visual feedback for all operations
- Error handling with helpful messages

## Security Features

### 1. **Row Level Security (RLS)**
- Users can only access their own webhooks
- Database-level security enforcement

### 2. **Authentication Required**
- All API endpoints require valid user authentication
- User ID validation on all operations

### 3. **Input Validation**
- Webhook URL format validation
- Discord API validation before saving

## Benefits

### 1. **User Convenience**
- No need to paste webhook URLs repeatedly
- Easy switching between different servers/channels
- Visual identification of webhook destinations

### 2. **Organization**
- Multiple webhooks for different purposes
- Clear server/channel identification
- Persistent storage across sessions

### 3. **Efficiency**
- Quick webhook selection
- Automatic server/channel detection
- Streamlined workflow

## Usage Flow

1. **First Time Setup**
   - User adds their first webhook
   - System detects server and channel
   - Webhook becomes active automatically

2. **Adding More Webhooks**
   - User clicks "Add New Webhook"
   - Enters webhook URL
   - System validates and fetches info
   - Webhook is saved and available in dropdown

3. **Switching Webhooks**
   - User opens dropdown
   - Sees all webhooks with "Server > Channel" format
   - Clicks desired webhook to make it active
   - Message composer uses new active webhook

4. **Managing Webhooks**
   - Delete unwanted webhooks
   - Add new ones as needed
   - Always have the right webhook selected

## Technical Implementation

### 1. **State Management**
- Local state for UI components
- Database persistence for webhook data
- Real-time updates when switching webhooks

### 2. **Error Handling**
- Comprehensive error messages
- Graceful fallbacks for API failures
- User-friendly error display

### 3. **Performance**
- Efficient database queries
- Minimal API calls
- Optimized UI updates

This feature transforms the webhook experience from a single-use input to a comprehensive webhook management system with excellent user experience and visual clarity.
