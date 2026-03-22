import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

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

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_postId: {
          userId,
          postId: numericPostId
        }
      }
    })

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: {
          userId_postId: {
            userId,
            postId: numericPostId
          }
        }
      })

      return new Response(JSON.stringify({
        message: 'Favorite removed successfully',
        favorited: false
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    await prisma.favorite.create({
      data: {
        userId,
        postId: numericPostId
      }
    })

    return new Response(JSON.stringify({
      message: 'Favorite added successfully',
      favorited: true
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Favorite error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
