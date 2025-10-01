import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params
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

    // Fetch server member count from Discord API
    const discordResponse = await fetch(`https://discord.com/api/guilds/${serverId}?with_counts=true`, {
      headers: {
        'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`, // You'll need a bot token for this
        'Content-Type': 'application/json',
      },
    })

    if (!discordResponse.ok) {
      console.error('Discord API error:', discordResponse.status, discordResponse.statusText)
      return NextResponse.json({ error: 'Failed to fetch server data' }, { status: 500 })
    }

    const serverData = await discordResponse.json()
    
    // Update the server in our database with real member counts
    const { error: updateError } = await supabase
      .from('servers')
      .update({
        member_count: serverData.approximate_member_count || 0,
        online_count: serverData.approximate_presence_count || 0,
      })
      .eq('discord_id', serverId)

    if (updateError) {
      console.error('Error updating server:', updateError)
    }

    return NextResponse.json({
      member_count: serverData.approximate_member_count || 0,
      online_count: serverData.approximate_presence_count || 0,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

