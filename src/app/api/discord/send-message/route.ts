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

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }
    
    const { embed, webhookUrl } = body;

    if (!embed) {
      return NextResponse.json({ error: 'Missing embed data' }, { status: 400 })
    }

    // Use webhook URL from request or fallback to environment variable
    const finalWebhookUrl = webhookUrl || process.env.DISCORD_WEBHOOK_URL

    if (!finalWebhookUrl) {
      return NextResponse.json({ 
        error: 'No webhook URL provided. Please configure a Discord webhook in the dashboard settings.' 
      }, { status: 400 })
    }

    // Format the embed for Discord
    const discordEmbed = {
      title: embed.title || undefined,
      description: embed.description || undefined,
      footer: embed.footer ? { text: embed.footer } : undefined,
      color: 0x5865F2, // Discord blue color
      timestamp: new Date().toISOString(),
    }

    // Send to Discord webhook
    try {
      const discordResponse = await fetch(finalWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          embeds: [discordEmbed],
        }),
      })

      if (!discordResponse.ok) {
        const errorText = await discordResponse.text()
        console.error('Discord webhook error:', discordResponse.status, errorText)
        return NextResponse.json({ 
          error: `Discord webhook failed: ${discordResponse.status} ${errorText}` 
        }, { status: 500 })
      }
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      return NextResponse.json({ 
        error: `Failed to connect to Discord webhook: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}` 
      }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Message sent successfully to Discord!' 
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
