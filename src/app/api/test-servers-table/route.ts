import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Test if servers table exists by trying to select from it
    const { data, error } = await supabase
      .from('servers')
      .select('*')
      .limit(1)

    if (error) {
      return NextResponse.json({ 
        error: 'Servers table does not exist or has issues',
        details: error.message,
        code: error.code
      }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Servers table exists and is accessible',
      data: data || []
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

