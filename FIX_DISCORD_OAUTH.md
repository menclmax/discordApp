# Fix Discord OAuth Error

## Current Error
```
error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code
```

This means Supabase can't exchange the Discord authorization code because Discord OAuth isn't properly configured in Supabase.

## Step-by-Step Fix

### 1. Configure Discord OAuth in Supabase

1. **Go to your Supabase project dashboard**
2. **Navigate to Authentication → Providers**
3. **Find "Discord" and click the toggle to enable it**
4. **Enter your Discord credentials:**
   - **Client ID:** `1422197604208480347`
   - **Client Secret:** `8TDBF7Qb9wP7Tgwv8fpftn8KfknCxZCc`
5. **Click "Save"**

### 2. Update Redirect URIs

**In Supabase:**
1. **Go to Authentication → URL Configuration**
2. **Set Site URL:** `http://localhost:3000`
3. **Add Redirect URL:** `http://localhost:3000/auth/callback`
4. **Save changes**

**In Discord Developer Portal:**
1. **Go to [Discord Developer Portal](https://discord.com/developers/applications)**
2. **Select your application**
3. **Go to OAuth2 → General**
4. **Add Redirect URI:** `http://localhost:3000/auth/callback`
5. **Save changes**

### 3. Test the Flow

1. **Go to:** `http://localhost:3000`
2. **Should redirect to:** `http://localhost:3000/dashboard`
3. **Dashboard redirects to:** `http://localhost:3000/login`
4. **Click "Continue with Discord"**
5. **Complete OAuth flow**

## Why This Happens

- Supabase needs the Discord Client ID and Secret to be configured in its dashboard
- The redirect URIs must match exactly between Discord and Supabase
- Without proper configuration, Supabase can't exchange the authorization code

## Expected Result

After fixing the configuration:
- ✅ Discord OAuth should work without errors
- ✅ User should be redirected to dashboard after authorization
- ✅ User data should be stored in Supabase profiles table

## Troubleshooting

- **Still getting errors?** Double-check that the Client Secret is correct
- **Redirect issues?** Ensure URIs match exactly (including http vs https)
- **Database errors?** Run the SQL migration first

