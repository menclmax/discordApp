import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    console.log('Discord webhook API called');
    
    const body = await request.json();
    console.log('Request body:', body);
    
    const { webhookUrl, embed } = body;

    if (!webhookUrl) {
      return NextResponse.json({ error: 'No webhook URL provided' }, { status: 400 })
    }

    if (!embed) {
      return NextResponse.json({ error: 'No embed data provided' }, { status: 400 })
    }

    // Validate webhook URL format
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      return NextResponse.json({ 
        error: 'Invalid webhook URL format. Must start with https://discord.com/api/webhooks/' 
      }, { status: 400 })
    }

    // Format the embed for Discord
    const discordEmbed = {
      title: embed.title || undefined,
      description: embed.description || undefined,
      footer: embed.footer ? { text: embed.footer } : undefined,
      color: embed.color && embed.color.startsWith('#') ? parseInt(embed.color.replace('#', ''), 16) : 0x5865F2, // Convert hex to decimal
      timestamp: new Date().toISOString(),
    }

    console.log('Sending to Discord webhook:', webhookUrl);
    console.log('Discord embed:', discordEmbed);

    // Send to Discord webhook
    const discordResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        embeds: [discordEmbed],
      }),
    })

    console.log('Discord response status:', discordResponse.status);

    if (!discordResponse.ok) {
      const errorText = await discordResponse.text()
      console.error('Discord webhook error:', discordResponse.status, errorText)
      return NextResponse.json({ 
        error: `Discord webhook failed: ${discordResponse.status} ${errorText}` 
      }, { status: 500 })
    }

    const responseText = await discordResponse.text()
    console.log('Discord response:', responseText)

    return NextResponse.json({ 
      success: true, 
      message: 'Message sent successfully to Discord!',
      response: responseText
    })

  } catch (error) {
    console.error('Discord webhook error:', error);
    return NextResponse.json({ 
      error: `Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}` 
    }, { status: 500 });
  }
}
