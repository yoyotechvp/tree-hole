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

    const favorites = await prisma.favorite.findMany({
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

    const formattedPosts = favorites.map(favorite => ({
      id: favorite.post.id,
      content: favorite.post.content,
      createdAt: favorite.post.createdAt,
      commentCount: favorite.post._count.comments,
      likeCount: favorite.post._count.likes,
      favoriteCount: favorite.post._count.favorites
    }))

    return new Response(JSON.stringify({ posts: formattedPosts }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Get user favorite posts error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
