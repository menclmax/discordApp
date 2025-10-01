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

    // Validate webhook URL format
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      return NextResponse.json({ 
        error: 'Invalid webhook URL format. Must start with https://discord.com/api/webhooks/' 
      }, { status: 400 })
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

    // Fetch webhook information from Discord API with guild data
    const webhookResponse = await fetch(`https://discord.com/api/webhooks/${webhookId}/${webhookToken}?with_guild=true`, {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!webhookResponse.ok) {
      console.error('Discord webhook API error:', webhookResponse.status, webhookResponse.statusText)
      return NextResponse.json({ 
        error: 'Failed to fetch webhook information. Make sure the webhook URL is valid and you have access to it.' 
      }, { status: 400 })
    }

    const webhookData = await webhookResponse.json()
    console.log('Discord webhook data:', webhookData)
    
    // Try to get guild information from user's guilds list
    let guildInfo = webhookData.guild;
    if (!guildInfo && webhookData.guild_id) {
      try {
        console.log('Looking for guild ID:', webhookData.guild_id);
        
        // Get user's guilds
        const guildsResponse = await fetch('https://discord.com/api/users/@me/guilds', {
          headers: {
            'Authorization': `Bearer ${session.provider_token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Guilds response status:', guildsResponse.status);
        
        if (guildsResponse.ok) {
          const guilds = await guildsResponse.json();
          console.log('User guilds count:', guilds.length);
          console.log('User guilds:', guilds);
          
          // Find the matching guild
          guildInfo = guilds.find((guild: { id: string }) => guild.id === webhookData.guild_id);
          console.log('Found guild info:', guildInfo);
          
          if (!guildInfo) {
            console.log('Guild not found in user guilds list. Guild IDs in list:', guilds.map((g: { id: string }) => g.id));
          }
        } else {
          const errorText = await guildsResponse.text();
          console.log('Guilds response error:', errorText);
        }
      } catch (error) {
        console.log('Could not fetch user guilds:', error);
      }
    }
    
    // Try to get channel information from guild channels
    let channelInfo = webhookData.channel;
    if (!channelInfo && webhookData.channel_id && webhookData.guild_id) {
      try {
        // Get guild channels
        const channelsResponse = await fetch(`https://discord.com/api/guilds/${webhookData.guild_id}/channels`, {
          headers: {
            'Authorization': `Bearer ${session.provider_token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Channels response status:', channelsResponse.status);
        
        if (channelsResponse.ok) {
          const channels = await channelsResponse.json();
          console.log('Guild channels:', channels);
          
          // Find the matching channel
          channelInfo = channels.find((channel: { id: string }) => channel.id === webhookData.channel_id);
          console.log('Found channel info:', channelInfo);
        } else {
          const errorText = await channelsResponse.text();
          console.log('Channels response error:', errorText);
        }
      } catch (error) {
        console.log('Could not fetch guild channels:', error);
      }
    }
    
    // If still no channel info, try direct channel access
    if (!channelInfo && webhookData.channel_id) {
      try {
        console.log('Trying direct channel access for:', webhookData.channel_id);
        const directChannelResponse = await fetch(`https://discord.com/api/channels/${webhookData.channel_id}`, {
          headers: {
            'Authorization': `Bearer ${session.provider_token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Direct channel response status:', directChannelResponse.status);
        
        if (directChannelResponse.ok) {
          channelInfo = await directChannelResponse.json();
          console.log('Direct channel info:', channelInfo);
        } else {
          const errorText = await directChannelResponse.text();
          console.log('Direct channel response error:', errorText);
        }
      } catch (error) {
        console.log('Could not fetch channel directly:', error);
      }
    }
    
    // Extract server and channel information
    const serverInfo = {
      id: webhookData.guild_id,
      name: guildInfo?.name || 'Unknown Server',
      icon: guildInfo?.icon ? `https://cdn.discordapp.com/icons/${webhookData.guild_id}/${guildInfo.icon}.png` : null
    }

    console.log('Final server info:', serverInfo);
    console.log('Final channel info:', channelInfo);
    console.log('Channel name will be:', channelInfo?.name || 'Unknown Channel');

    // If we can't get the channel name from Discord API, create a fallback
    let channelName = 'Unknown Channel';
    if (channelInfo?.name) {
      channelName = channelInfo.name;
    } else if (webhookData.name) {
      // Use the webhook name as a fallback (this is often descriptive)
      channelName = webhookData.name;
    } else if (webhookData.channel_id) {
      // Create a more descriptive fallback using the channel ID
      channelName = `Channel ${webhookData.channel_id.slice(-4)}`;
    }

    const channelInfoResult = {
      id: webhookData.channel_id,
      name: channelName,
      type: channelInfo?.type || 'text'
    }

    return NextResponse.json({
      success: true,
      webhook: {
        id: webhookId,
        name: webhookData.name || 'Unnamed Webhook',
        avatar: webhookData.avatar ? `https://cdn.discordapp.com/avatars/${webhookId}/${webhookData.avatar}.png` : null
      },
      server: serverInfo,
      channel: channelInfoResult
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
