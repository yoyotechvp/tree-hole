import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const verifiedToken = verifyToken(token)
    
    if (!verifiedToken) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    const { userId } = verifiedToken

    const comments = await prisma.comment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      distinct: ['postId'],
      include: {
        post: {
          include: {
            _count: {
              select: {
                comments: true,
                likes: true,
                favorites: true
              }
            }
          }
        }
      }
    })

    const formattedPosts = comments.map(comment => ({
      id: comment.post.id,
      content: comment.post.content,
      createdAt: comment.post.createdAt,
      commentCount: comment.post._count.comments,
      likeCount: comment.post._count.likes,
      favoriteCount: comment.post._count.favorites
    }))

    return new Response(JSON.stringify({ posts: formattedPosts }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Get user commented posts error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
