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

    const likes = await prisma.like.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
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

    const formattedPosts = likes.map(like => ({
      id: like.post.id,
      content: like.post.content,
      createdAt: like.post.createdAt,
      commentCount: like.post._count.comments,
      likeCount: like.post._count.likes,
      favoriteCount: like.post._count.favorites
    }))

    return new Response(JSON.stringify({ posts: formattedPosts }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Get user liked posts error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
