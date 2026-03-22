import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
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

    const { postId } = await params
    const postIdNum = parseInt(postId)

    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId: postIdNum
        }
      }
    })

    if (existingLike) {
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId: postIdNum
          }
        }
      })

      return new Response(JSON.stringify({
        message: 'Like removed successfully',
        liked: false
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    await prisma.like.create({
      data: {
        userId,
        postId: postIdNum
      }
    })

    return new Response(JSON.stringify({
      message: 'Like added successfully',
      liked: true
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Like error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
