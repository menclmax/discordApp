import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

// DELETE - Delete a specific webhook
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ webhookId: string }> }
) {
  try {
    const supabase = await createClient()
    const { webhookId } = await params
    
    // Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Delete the webhook (RLS will ensure user can only delete their own webhooks)
    const { error: deleteError } = await supabase
      .from('webhook_settings')
      .delete()
      .eq('id', webhookId)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('Error deleting webhook:', deleteError)
      return NextResponse.json({ error: 'Failed to delete webhook' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true,
      message: 'Webhook deleted successfully'
    })

  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
