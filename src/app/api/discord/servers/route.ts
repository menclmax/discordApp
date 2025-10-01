import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Get the Discord access token from the user's session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session?.provider_token) {
      return NextResponse.json({ error: 'No Discord token available' }, { status: 401 })
    }

    // Fetch user's Discord servers
    const discordResponse = await fetch('https://discord.com/api/users/@me/guilds', {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!discordResponse.ok) {
      console.error('Discord API error:', discordResponse.status, discordResponse.statusText)
      return NextResponse.json({ error: 'Failed to fetch Discord servers' }, { status: 500 })
    }

    const discordServers = await discordResponse.json()
    
    // Filter servers where user has admin permissions
    const adminServers = discordServers.filter((server: { permissions: number }) => 
      (server.permissions & 0x8) === 0x8 // Administrator permission
    )

    // Transform Discord server data to our format
    const servers = adminServers.map((server: { id: string; name: string; icon: string | null }) => ({
      discord_id: server.id,
      name: server.name,
      icon_url: server.icon ? `https://cdn.discordapp.com/icons/${server.id}/${server.icon}.png` : null,
      member_count: 0, // We'll need to fetch this separately
      online_count: 0, // We'll need to fetch this separately
      is_admin: true,
    }))

    // Upsert servers to our database
    if (servers.length > 0) {
      const { error: upsertError } = await supabase
        .from('servers')
        .upsert(
          servers.map((server: { discord_id: string; name: string; icon_url: string | null; member_count: number; online_count: number; is_admin: boolean }) => ({
            ...server,
            owner_id: user.id,
          })),
          { onConflict: 'discord_id' }
        )

      if (upsertError) {
        console.error('Error upserting servers:', upsertError)
        // Don't fail the request, just log the error
      }
    }

    return NextResponse.json({ servers })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

