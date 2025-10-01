# Discord OAuth Setup - Fix Redirect URI

## Current Issue
The Discord OAuth is configured for port 3001, but your server is now running on port 3000.

## Fix Steps

### 1. Update Supabase Redirect URI

1. **Go to your Supabase project dashboard**
2. **Navigate to Authentication → URL Configuration**
3. **Update the Site URL to:** `http://localhost:3000`
4. **Add redirect URL:** `http://localhost:3000/auth/callback`
5. **Save the changes**

### 2. Update Discord Application (if needed)

1. **Go to [Discord Developer Portal](https://discord.com/developers/applications)**
2. **Select your application**
3. **Go to OAuth2 → General**
4. **Update redirect URI to:** `http://localhost:3000/auth/callback`
5. **Save changes**

### 3. Test the Flow

1. **Go to:** `http://localhost:3000`
2. **You should be redirected to:** `http://localhost:3000/dashboard`
3. **Dashboard should redirect to:** `http://localhost:3000/login`
4. **Click "Continue with Discord"**
5. **Complete OAuth flow**

## Expected Behavior

- ✅ **Port 3000** - Server running correctly
- ✅ **Redirect flow** - Root → Dashboard → Login → Discord OAuth → Dashboard
- ✅ **User data** - Stored in Supabase profiles table

## Troubleshooting

- **Still getting port 3001?** Check if there are multiple Node processes running
- **OAuth not working?** Verify redirect URIs match exactly
- **Database errors?** Run the SQL migration in Supabase first

## Next Steps

1. Update the redirect URIs as shown above
2. Test the complete OAuth flow
3. Set up the database schema using the SQL migration
4. Verify user data is stored correctly

