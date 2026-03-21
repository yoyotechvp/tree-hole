import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { ApiResponse } from '@/types'

export async function POST(): Promise<NextResponse<ApiResponse>> {
  try {
    const session = await getSession()
    session.destroy()

    return NextResponse.json(
      { success: true },
      { status: 200 }
    )
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { success: false, error: '登出失败' },
      { status: 500 }
    )
  }
}
