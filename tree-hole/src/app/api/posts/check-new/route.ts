import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { ApiResponse } from '@/types'

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const { searchParams } = new URL(request.url)
    const after = searchParams.get('after')

    if (!after) {
      return NextResponse.json(
        { success: false, error: '缺少 after 参数' },
        { status: 400 }
      )
    }

    const count = await prisma.post.count({
      where: {
        createdAt: {
          gt: new Date(after),
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: { hasNew: count > 0, count },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Check new posts error:', error)
    return NextResponse.json(
      { success: false, error: '检查新内容失败' },
      { status: 500 }
    )
  }
}
