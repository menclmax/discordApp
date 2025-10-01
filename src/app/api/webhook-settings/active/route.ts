import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

// GET - Get active webhook
export async function GET() {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Get active webhook
    const { data: webhooks, error: webhookError } = await supabase
      .rpc('get_webhooks', { user_uuid: user.id })

    if (webhookError) {
      console.error('Error fetching webhooks:', webhookError)
      return NextResponse.json({ error: 'Failed to fetch webhooks' }, { status: 500 })
    }

    const activeWebhook = webhooks?.find((w: { is_active: boolean }) => w.is_active) || null

    return NextResponse.json({ 
      success: true,
      activeWebhook: activeWebhook
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Set active webhook
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { webhookId } = body

    if (!webhookId) {
      return NextResponse.json({ error: 'No webhook ID provided' }, { status: 400 })
    }

    // Set active webhook
    const { data: success, error: webhookError } = await supabase
      .rpc('set_active_webhook_simple', {
        user_uuid: user.id,
        webhook_id_param: webhookId
      })

    if (webhookError) {
      console.error('Error setting active webhook:', webhookError)
      return NextResponse.json({ error: 'Failed to set active webhook' }, { status: 500 })
    }

    if (!success) {
      return NextResponse.json({ error: 'Webhook not found or not accessible' }, { status: 404 })
    }

    return NextResponse.json({ 
      success: true,
      message: 'Active webhook updated successfully'
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
