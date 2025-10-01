import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    console.error('OAuth error:', error, errorDescription)
    return NextResponse.redirect(new URL('/login?error=' + encodeURIComponent(error), request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=no_code', request.url))
  }

  const supabase = await createClient()

  try {
    // Exchange the code for a session
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Session exchange error:', exchangeError)
      return NextResponse.redirect(new URL('/login?error=session_error', request.url))
    }

    if (data.session) {
      console.log('OAuth successful!', data.user)
      console.log('Session created:', data.session.access_token ? 'Yes' : 'No')

      // Save/update user profile data to the profiles table
      const { error: profileError } = await supabase.rpc('upsert_profile', {
        user_id: data.user.id,
        discord_id: data.user.user_metadata?.provider_id,
        username: data.user.user_metadata?.full_name,
        discriminator: data.user.user_metadata?.discriminator || '0',
        avatar_url: data.user.user_metadata?.avatar_url,
        email: data.user.email,
      })

      if (profileError) {
        console.error('Profile save error:', profileError)
      } else {
        console.log('Profile saved successfully')
      }

      // Redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.redirect(new URL('/login?error=unexpected_error', request.url))
  }

  // Fallback redirect
  return NextResponse.redirect(new URL('/login', request.url))
}

