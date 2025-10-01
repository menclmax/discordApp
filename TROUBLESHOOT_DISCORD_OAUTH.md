# Discord OAuth Troubleshooting Guide

## Current Error Analysis
```
error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code
```

This error means:
- ✅ Discord is sending the authorization code to Supabase
- ❌ Supabase cannot exchange the code for an access token
- ❌ Discord OAuth is not properly configured in Supabase

## Step-by-Step Fix

### 1. Verify Discord Application Settings

**Go to [Discord Developer Portal](https://discord.com/developers/applications)**

1. **Select your application** (Client ID: 1422197604208480347)
2. **Go to OAuth2 → General**
3. **Verify these settings:**
   - **Client ID:** `1422197604208480347`
   - **Client Secret:** `8TDBF7Qb9wP7Tgwv8fpftn8KfknCxZCc`
   - **Redirect URIs:** `http://localhost:3000/auth/callback`
4. **Save changes**

### 2. Configure Discord in Supabase Dashboard

**Go to your Supabase project dashboard**

1. **Navigate to Authentication → Providers**
2. **Find "Discord" in the list**
3. **Click the toggle to ENABLE Discord**
4. **Enter the credentials:**
   - **Client ID:** `1422197604208480347`
   - **Client Secret:** `8TDBF7Qb9wP7Tgwv8fpftn8KfknCxZCc`
5. **Click "Save"**

### 3. Update Supabase URL Configuration

**In Supabase Dashboard:**

1. **Go to Authentication → URL Configuration**
2. **Set these values:**
   - **Site URL:** `http://localhost:3000`
   - **Redirect URLs:** `http://localhost:3000/auth/callback`
3. **Save changes**

### 4. Test the Configuration

**Check if Discord OAuth is working:**

1. **Go to:** `http://localhost:3000`
2. **Click "Continue with Discord"**
3. **You should be redirected to Discord OAuth page**
4. **After authorization, you should be redirected back to your dashboard**

## Common Issues & Solutions

### Issue 1: Discord OAuth Not Enabled in Supabase
**Symptom:** Same error persists
**Solution:** Make sure Discord is enabled in Supabase Authentication → Providers

### Issue 2: Wrong Client Secret
**Symptom:** Still getting exchange errors
**Solution:** Double-check the Client Secret in Discord Developer Portal

### Issue 3: Redirect URI Mismatch
**Symptom:** Discord shows "Invalid redirect URI"
**Solution:** Ensure URIs match exactly in both Discord and Supabase

### Issue 4: Caching Issues
**Symptom:** Changes not taking effect
**Solution:** Clear browser cache and restart the development server

## Verification Checklist

- [ ] Discord application exists and is active
- [ ] Client ID and Secret are correct
- [ ] Redirect URI is set to `http://localhost:3000/auth/callback`
- [ ] Discord OAuth is enabled in Supabase
- [ ] Supabase has the correct Client ID and Secret
- [ ] Supabase Site URL is set to `http://localhost:3000`
- [ ] Supabase Redirect URL is set to `http://localhost:3000/auth/callback`

## Expected Success Flow

1. **Visit** `http://localhost:3000`
2. **Redirected to** `http://localhost:3000/dashboard`
3. **Redirected to** `http://localhost:3000/login`
4. **Click "Continue with Discord"**
5. **Redirected to Discord OAuth page**
6. **Authorize the application**
7. **Redirected back to** `http://localhost:3000/dashboard`
8. **See your Discord user information**

## Still Having Issues?

If the error persists after following these steps:

1. **Check Supabase logs** in the dashboard
2. **Verify the Discord application is not rate-limited**
3. **Try creating a new Discord application** with fresh credentials
4. **Check if there are any network/firewall issues**

The most common cause is that Discord OAuth is simply not enabled in Supabase, so make sure to check that first!

