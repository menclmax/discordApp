import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { webhookUrl } = body

    if (!webhookUrl) {
      return NextResponse.json({ error: 'No webhook URL provided' }, { status: 400 })
    }

    // Extract webhook ID and token from URL
    const webhookMatch = webhookUrl.match(/https:\/\/discord\.com\/api\/webhooks\/(\d+)\/([^\/\?]+)/)
    if (!webhookMatch) {
      return NextResponse.json({ error: 'Invalid webhook URL format' }, { status: 400 })
    }

    const [, webhookId, webhookToken] = webhookMatch

    // Get Discord access token from the user's session
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session?.provider_token) {
      return NextResponse.json({ error: 'No Discord token available' }, { status: 401 })
    }

    console.log('Testing webhook with ID:', webhookId, 'Token:', webhookToken.substring(0, 10) + '...');

    // Test 1: Basic webhook call
    const webhookResponse = await fetch(`https://discord.com/api/webhooks/${webhookId}/${webhookToken}`, {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
        'Content-Type': 'application/json',
      },
    })

    console.log('Basic webhook response status:', webhookResponse.status);
    const webhookData = await webhookResponse.json()
    console.log('Basic webhook data:', webhookData);

    // Test 2: With guild parameter
    const webhookWithGuildResponse = await fetch(`https://discord.com/api/webhooks/${webhookId}/${webhookToken}?with_guild=true`, {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
        'Content-Type': 'application/json',
      },
    })

    console.log('Webhook with guild response status:', webhookWithGuildResponse.status);
    const webhookWithGuildData = await webhookWithGuildResponse.json()
    console.log('Webhook with guild data:', webhookWithGuildData);

    // Test 3: Try to get guild info separately
    let guildInfo = null;
    if (webhookData.guild_id) {
      try {
        const guildResponse = await fetch(`https://discord.com/api/guilds/${webhookData.guild_id}`, {
          headers: {
            'Authorization': `Bearer ${session.provider_token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Guild response status:', guildResponse.status);
        if (guildResponse.ok) {
          guildInfo = await guildResponse.json();
          console.log('Guild info:', guildInfo);
        } else {
          console.log('Guild response error:', await guildResponse.text());
        }
      } catch (error) {
        console.log('Guild fetch error:', error);
      }
    }

    // Test 4: Try to get channel info separately
    let channelInfo = null;
    if (webhookData.channel_id) {
      try {
        const channelResponse = await fetch(`https://discord.com/api/channels/${webhookData.channel_id}`, {
          headers: {
            'Authorization': `Bearer ${session.provider_token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Channel response status:', channelResponse.status);
        if (channelResponse.ok) {
          channelInfo = await channelResponse.json();
          console.log('Channel info:', channelInfo);
        } else {
          console.log('Channel response error:', await channelResponse.text());
        }
      } catch (error) {
        console.log('Channel fetch error:', error);
      }
    }

    return NextResponse.json({
      success: true,
      webhookUrl,
      webhookId,
      basicWebhookData: webhookData,
      webhookWithGuildData: webhookWithGuildData,
      guildInfo,
      channelInfo,
      summary: {
        serverName: guildInfo?.name || webhookWithGuildData.guild?.name || 'Unknown Server',
        channelName: channelInfo?.name || webhookWithGuildData.channel?.name || webhookData.name || 'Unknown Channel'
      }
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
