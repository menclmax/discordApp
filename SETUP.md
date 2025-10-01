# Discord Dashboard Setup Guide

## Quick Fix for Current Error

The error you're seeing is because the Supabase environment variables aren't configured yet. Here's how to fix it:

## Step 1: Set up Supabase Project

1. **Go to [Supabase](https://supabase.com) and create a new project**
2. **Wait for the project to be ready** (usually takes 1-2 minutes)

## Step 2: Get Your Supabase Credentials

1. **Go to Settings > API** in your Supabase dashboard
2. **Copy these values:**
   - Project URL (looks like: `https://your-project-id.supabase.co`)
   - anon public key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)
   - service_role key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Update Environment Variables

1. **Open `.env.local` file** in your project root
2. **Replace the placeholder values** with your actual Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-actual-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
```

## Step 4: Set up Discord OAuth

1. **Go to [Discord Developer Portal](https://discord.com/developers/applications)**
2. **Create a new application**
3. **Go to OAuth2 > General**
4. **Add redirect URI:** `http://localhost:3000/auth/callback`
5. **Copy Client ID and Client Secret**

## Step 5: Configure Discord in Supabase

1. **Go back to your Supabase project**
2. **Go to Authentication > Providers**
3. **Enable Discord provider**
4. **Add your Discord Client ID and Client Secret**
5. **Save the configuration**

## Step 6: Test the Application

1. **Restart your development server:**
   ```bash
   npm run dev
   ```
2. **Go to http://localhost:3000**
3. **Click "Continue with Discord"**
4. **Complete Discord OAuth flow**
5. **You should see your Discord user info on the dashboard**

## Troubleshooting

- **Still getting the error?** Make sure you've restarted the dev server after updating `.env.local`
- **Discord OAuth not working?** Check that your redirect URI matches exactly: `http://localhost:3000/auth/callback`
- **Can't see user data?** Make sure you've enabled Discord provider in Supabase and added the correct credentials

## Need Help?

If you're still having issues, check:
1. Your `.env.local` file has the correct values
2. Your Supabase project is active
3. Discord OAuth is properly configured
4. You've restarted the development server

