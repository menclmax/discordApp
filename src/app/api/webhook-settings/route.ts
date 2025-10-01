import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

// GET - Load user's webhook settings
export async function GET() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Get user's webhook settings
    const { data: webhookSettings, error: webhookError } = await supabase
      .rpc('get_webhooks', { user_uuid: user.id })

    if (webhookError) {
      console.error('Error fetching webhook settings:', webhookError)
      return NextResponse.json({ error: 'Failed to fetch webhook settings' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true,
      webhookSettings: webhookSettings || []
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Save user's webhook settings
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const {
      webhookUrl,
      webhookName,
      serverName,
      serverIcon,
      channelName,
      serverId,
      channelId,
      color = '#023020'
    } = body

    if (!webhookUrl) {
      return NextResponse.json({ error: 'No webhook URL provided' }, { status: 400 })
    }

    // Validate webhook URL format
    if (!webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      return NextResponse.json({ 
        error: 'Invalid webhook URL format. Must start with https://discord.com/api/webhooks/' 
      }, { status: 400 })
    }

    // Save webhook settings using simple approach
    console.log('Adding webhook with:', {
      user_uuid: user.id,
      webhook_url_param: webhookUrl,
      webhook_name_param: webhookName || null,
      server_name_param: serverName || null,
      channel_name_param: channelName || null,
      server_id_param: serverId || null,
      channel_id_param: channelId || null
    });

    const { data: webhookId, error: addError } = await supabase
      .rpc('add_webhook', {
        user_uuid: user.id,
        webhook_url_param: webhookUrl,
        webhook_name_param: webhookName || null,
        server_name_param: serverName || null,
        server_icon_param: serverIcon || null,
        channel_name_param: channelName || null,
        server_id_param: serverId || null,
        channel_id_param: channelId || null,
        color_param: color
      })

    console.log('Add webhook response:', { webhookId, addError });

    if (addError) {
      console.error('Error adding webhook:', addError)
      return NextResponse.json({ 
        error: 'Failed to save webhook settings', 
        details: addError.message,
        code: addError.code 
      }, { status: 500 })
    }

    // Get all webhooks for this user
    const { data: webhookSettings, error: getError } = await supabase
      .rpc('get_webhooks', { user_uuid: user.id })

    console.log('Get webhooks response:', { webhookSettings, getError });

    if (getError) {
      console.error('Error getting webhooks:', getError)
      return NextResponse.json({ 
        error: 'Failed to get webhook settings', 
        details: getError.message,
        code: getError.code 
      }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true,
      webhookSettings: webhookSettings || []
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Clear user's webhook settings
export async function DELETE() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Delete user's webhook settings
    const { error: deleteError } = await supabase
      .from('webhook_settings')
      .delete()
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('Error deleting webhook settings:', deleteError)
      return NextResponse.json({ error: 'Failed to delete webhook settings' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true,
      message: 'Webhook settings cleared successfully'
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
