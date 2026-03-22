import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest, context: { params: Promise<{ postId: string }> }) {
  try {
    const { postId } = await context.params
    const numericPostId = parseInt(postId)

    const comments = await prisma.comment.findMany({
      where: { postId: numericPostId },
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    })

    return new Response(JSON.stringify({ comments }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Get comments error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export async function POST(request: NextRequest, context: { params: Promise<{ postId: string }> }) {
  try {
    const token = request.cookies.get('token')?.value
    const verifiedToken = token ? verifyToken(token) : null
    
    if (!verifiedToken) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const { userId } = verifiedToken

    const { postId } = await context.params
    const numericPostId = parseInt(postId)
    const { content } = await request.json()

    if (!content) {
      return new Response(JSON.stringify({ error: 'Content is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId,
        postId: numericPostId
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    })

    return new Response(JSON.stringify({
      message: 'Comment created successfully',
      comment
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Create comment error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
