import { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const cursor = searchParams.get('cursor')
    const limit = parseInt(searchParams.get('limit') || '10')
    const after = searchParams.get('after')

    if (id) {
      const post = await prisma.post.findUnique({
        where: { id: parseInt(id) },
        include: {
          _count: {
            select: {
              comments: true,
              likes: true,
              favorites: true
            }
          }
        }
      })

      if (!post) {
        return new Response(JSON.stringify({ error: 'Post not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        })
      }

      const formattedPost = {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt,
        commentCount: post._count.comments,
        likeCount: post._count.likes,
        favoriteCount: post._count.favorites
      }

      return new Response(JSON.stringify({ posts: [formattedPost] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    let posts
    let hasMore = false

    if (after) {
      posts = await prisma.post.findMany({
        where: {
          createdAt: {
            gt: new Date(after)
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit,
        include: {
          _count: {
            select: {
              comments: true,
              likes: true,
              favorites: true
            }
          }
        }
      })
    } else if (cursor) {
      posts = await prisma.post.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        take: limit + 1,
        cursor: {
          id: parseInt(cursor)
        },
        skip: 1,
        include: {
          _count: {
            select: {
              comments: true,
              likes: true,
              favorites: true
            }
          }
        }
      })

      if (posts.length > limit) {
        hasMore = true
        posts = posts.slice(0, limit)
      }
    } else {
      posts = await prisma.post.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        take: limit + 1,
        include: {
          _count: {
            select: {
              comments: true,
              likes: true,
              favorites: true
            }
          }
        }
      })

      if (posts.length > limit) {
        hasMore = true
        posts = posts.slice(0, limit)
      }
    }

    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      commentCount: post._count.comments,
      likeCount: post._count.likes,
      favoriteCount: post._count.favorites
    }))

    return new Response(JSON.stringify({
      posts: formattedPosts,
      hasMore,
      nextCursor: hasMore ? formattedPosts[formattedPosts.length - 1].id : null
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Get posts error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export async function POST(request: NextRequest) {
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

    const { content } = await request.json()

    if (!content) {
      return new Response(JSON.stringify({ error: 'Content is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const post = await prisma.post.create({
      data: {
        content,
        userId
      }
    })

    return new Response(JSON.stringify({
      message: 'Post created successfully',
      post: {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt
      }
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Create post error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
