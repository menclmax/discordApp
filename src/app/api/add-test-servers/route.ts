import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Add some test servers for the user
    const testServers = [
      {
        discord_id: '123456789012345678',
        name: 'My Gaming Server',
        icon_url: 'https://cdn.discordapp.com/icons/123456789012345678/abc123.png',
        member_count: 1250,
        online_count: 89,
        owner_id: user.id,
        is_admin: true
      },
      {
        discord_id: '987654321098765432',
        name: 'Development Community',
        icon_url: 'https://cdn.discordapp.com/icons/987654321098765432/def456.png',
        member_count: 567,
        online_count: 23,
        owner_id: user.id,
        is_admin: true
      },
      {
        discord_id: '555666777888999000',
        name: 'Study Group',
        icon_url: null,
        member_count: 45,
        online_count: 12,
        owner_id: user.id,
        is_admin: true
      }
    ]

    // Insert test servers
    const { data, error } = await supabase
      .from('servers')
      .upsert(testServers, { onConflict: 'discord_id' })
      .select()

    if (error) {
      console.error('Error adding test servers:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Test servers added successfully',
      servers: data 
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

