'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, MessageCircle, Star, Send, ArrowLeft, Loader2 } from 'lucide-react'
import { Post, Comment } from '@/types'

interface PostDetailPageProps {
  params: Promise<{ id: string }>
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  const router = useRouter()
  const [postId, setPostId] = useState<number | null>(null)
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ userId: number; username: string } | null>(null)

  useEffect(() => {
    const init = async () => {
      const { id } = await params
      setPostId(parseInt(id))
    }
    init()
  }, [params])

  useEffect(() => {
    if (postId) {
      fetchPost()
      fetchComments()
    }
  }, [postId])

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        if (data.success) {
          setCurrentUser(data.data)
        }
      } catch (error) {
        console.error('Check user error:', error)
      }
    }
    checkUser()
  }, [])

  const fetchPost = async () => {
    if (!postId) return
    try {
      const response = await fetch(`/api/posts/${postId}`)
      const data = await response.json()
      if (data.success) {
        setPost(data.data)
      }
    } catch (error) {
      console.error('Fetch post error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async () => {
    if (!postId) return
    try {
      const response = await fetch(`/api/posts/${postId}/comments`)
      const data = await response.json()
      if (data.success) {
        setComments(data.data)
      }
    } catch (error) {
      console.error('Fetch comments error:', error)
    }
  }

  const handleLike = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }
    if (!post) return

    try {
      const method = post.isLiked ? 'DELETE' : 'POST'
      const response = await fetch(`/api/posts/${post.id}/like`, { method })
      const data = await response.json()

      if (data.success) {
        setPost({
          ...post,
          isLiked: !post.isLiked,
          _count: {
            ...post._count!,
            likes: post.isLiked ? post._count!.likes - 1 : post._count!.likes + 1,
          },
        })
      }
    } catch (error) {
      console.error('Like post error:', error)
    }
  }

  const handleFavorite = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }
    if (!post) return

    try {
      const method = post.isFavorited ? 'DELETE' : 'POST'
      const response = await fetch(`/api/posts/${post.id}/favorite`, { method })
      const data = await response.json()

      if (data.success) {
        setPost({
          ...post,
          isFavorited: !post.isFavorited,
          _count: {
            ...post._count!,
            favorites: post.isFavorited
              ? post._count!.favorites - 1
              : post._count!.favorites + 1,
          },
        })
      }
    } catch (error) {
      console.error('Favorite post error:', error)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) {
      router.push('/login')
      return
    }
    if (!postId || !newComment.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        setNewComment('')
        setComments((prev) => [...prev, data.data])
        if (post) {
          setPost({
            ...post,
            _count: {
              ...post._count!,
              comments: post._count!.comments + 1,
            },
          })
        }
      }
    } catch (error) {
      console.error('Submit comment error:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const postDate = new Date(date)
    const diff = now.getTime() - postDate.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 30) return `${days}天前`
    return postDate.toLocaleDateString('zh-CN')
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-400" />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center text-gray-500">
        <p>帖子不存在或已被删除</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>返回</span>
      </button>

      {/* Post Detail */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-500">匿名用户</span>
          <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
        </div>

        <p className="text-gray-800 mb-6 whitespace-pre-wrap text-lg">{post.content}</p>

        <div className="flex items-center space-x-6 text-gray-500 border-t pt-4">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
              post.isLiked ? 'text-red-500' : ''
            }`}
            disabled={!currentUser}
          >
            <Heart className={`h-5 w-5 ${post.isLiked ? 'fill-current' : ''}`} />
            <span>{post._count?.likes || 0}</span>
          </button>

          <div className="flex items-center space-x-1">
            <MessageCircle className="h-5 w-5" />
            <span>{post._count?.comments || 0}</span>
          </div>

          <button
            onClick={handleFavorite}
            className={`flex items-center space-x-1 hover:text-yellow-500 transition-colors ${
              post.isFavorited ? 'text-yellow-500' : ''
            }`}
            disabled={!currentUser}
          >
            <Star className={`h-5 w-5 ${post.isFavorited ? 'fill-current' : ''}`} />
            <span>{post._count?.favorites || 0}</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">评论 ({comments.length})</h3>

        {/* Comment Input */}
        <form onSubmit={handleSubmitComment} className="mb-6">
          <div className="flex space-x-3">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={currentUser ? '写下你的评论...' : '请先登录后评论'}
              disabled={!currentUser || submitting}
              maxLength={500}
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={!currentUser || submitting || !newComment.trim()}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>发送</span>
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>还没有评论，来发表第一条评论吧！</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="border-b last:border-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-blue-600">{comment.author.username}</span>
                  <span className="text-xs text-gray-400">{formatTime(comment.createdAt)}</span>
                </div>
                <p className="text-gray-700">{comment.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
