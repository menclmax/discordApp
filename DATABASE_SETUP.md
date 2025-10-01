# Database Setup Guide

## Setting up Supabase Database Schema

The Discord dashboard requires a database schema to store user profiles and manage authentication. Here's how to set it up:

### Option 1: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase project dashboard**
2. **Navigate to SQL Editor**
3. **Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`**
4. **Click "Run" to execute the migration**

### Option 2: Using Supabase CLI (Advanced)

1. **Install Supabase CLI:**
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase:**
   ```bash
   supabase login
   ```

3. **Link your project:**
   ```bash
   supabase link --project-ref your-project-ref
   ```

4. **Run the migration:**
   ```bash
   supabase db push
   ```

## What the Schema Creates

### 1. **Profiles Table**
- Stores additional Discord user information
- Links to Supabase auth users via UUID
- Includes Discord-specific fields like `discord_id`, `username`, `discriminator`, `avatar_url`

### 2. **Automatic User Creation**
- Trigger function that automatically creates a profile when a new user signs up
- Extracts Discord data from the OAuth response

### 3. **Row Level Security (RLS)**
- Users can only view and update their own profiles
- Secure by default

### 4. **Helper Functions**
- `get_user_profile()` - Get user profile data
- `handle_updated_at()` - Auto-update timestamps

## Environment Variables for Database

Add these to your `.env.local`:

```env
# Discord OAuth (get from Discord Developer Portal)
SUPABASE_AUTH_EXTERNAL_DISCORD_CLIENT_ID=your_discord_client_id
SUPABASE_AUTH_EXTERNAL_DISCORD_SECRET=your_discord_client_secret

# Optional: For SMS (if you want to add phone auth later)
SUPABASE_AUTH_SMS_TWILIO_AUTH_TOKEN=your_twilio_token

# Optional: For Captcha (if you want to add captcha protection)
SUPABASE_AUTH_CAPTCHA_SECRET=your_captcha_secret
```

## Testing the Setup

1. **Run the migration** using one of the methods above
2. **Test user registration** by going through the Discord OAuth flow
3. **Check the profiles table** in Supabase to see if user data was created
4. **Verify RLS policies** by trying to access other users' profiles

## Troubleshooting

- **Migration fails?** Check that you have the correct permissions in Supabase
- **User data not created?** Verify the trigger function was created correctly
- **RLS blocking access?** Check that the user is properly authenticated

## Next Steps

After setting up the database:
1. Test the complete Discord OAuth flow
2. Verify user data is stored in the profiles table
3. Customize the dashboard to show additional Discord data
4. Add more features like guild management, user roles, etc.

