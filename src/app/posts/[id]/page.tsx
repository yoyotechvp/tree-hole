'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Post {
  id: number
  content: string
  createdAt: string
  commentCount: number
  likeCount: number
  favoriteCount: number
}

interface Comment {
  id: number
  content: string
  createdAt: string
  user: {
    id: number
    username: string
  }
}

export default function PostDetail({ params }: { params: { id: string } }) {
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [liked, setLiked] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        setIsLoggedIn(data.authenticated)
      } catch {
        setIsLoggedIn(false)
      }
    }
    checkAuth()
  }, [])

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts?id=${params.id}`)
        const data = await response.json()
        if (data.posts && data.posts.length > 0) {
          setPost(data.posts[0])
        }
      } catch (error) {
        console.error('Error fetching post:', error)
      }
    }

    const fetchComments = async () => {
      try {
        const response = await fetch(`/api/posts/${params.id}/comments`)
        const data = await response.json()
        setComments(data.comments)
      } catch (error) {
        console.error('Error fetching comments:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
    fetchComments()
  }, [params.id])

  const handleLike = async () => {
    if (!isLoggedIn) {
      router.push('/login')
      return
    }

    try {
      const response = await fetch(`/api/posts/${params.id}/like`, {
        method: 'POST',
        credentials: 'include'
      })
      const data = await response.json()
      setLiked(data.liked)
      if (post) {
        setPost({
          ...post,
          likeCount: data.liked ? post.likeCount + 1 : post.likeCount - 1
        })
      }
    } catch (error) {
      console.error('Error liking post:', error)
    }
  }

  const handleFavorite = async () => {
    if (!isLoggedIn) {
      router.push('/login')
      return
    }

    try {
      const response = await fetch(`/api/posts/${params.id}/favorite`, {
        method: 'POST',
        credentials: 'include'
      })
      const data = await response.json()
      setFavorited(data.favorited)
      if (post) {
        setPost({
          ...post,
          favoriteCount: data.favorited ? post.favoriteCount + 1 : post.favoriteCount - 1
        })
      }
    } catch (error) {
      console.error('Error favoriting post:', error)
    }
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoggedIn) {
      router.push('/login')
      return
    }

    if (!newComment.trim()) {
      setError('评论内容不能为空')
      return
    }

    try {
      const response = await fetch(`/api/posts/${params.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ content: newComment })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '评论失败')
      }

      setComments([...comments, data.comment])
      setNewComment('')
      if (post) {
        setPost({
          ...post,
          commentCount: post.commentCount + 1
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '评论失败')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (<div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600">加载中...</div>
      </div>)
  }

  if (!post) {
    return (<div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600">帖子不存在</div>
      </div>)
  }

  return (<div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← 返回首页
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <p className="text-gray-800 mb-4 text-lg">{post.content}</p>
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>{formatDate(post.createdAt)}</span>
            <div className="flex gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-1 ${liked ? 'text-red-500' : 'text-gray-500'} hover:text-red-500`}
              >
                <span>❤️</span>
                <span>{post.likeCount}</span>
              </button>
              <button
                onClick={handleFavorite}
                className={`flex items-center gap-1 ${favorited ? 'text-yellow-500' : 'text-gray-500'} hover:text-yellow-500`}
              >
                <span>⭐</span>
                <span>{post.favoriteCount}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">评论 ({post.commentCount})</h3>
          
          {isLoggedIn && (<form onSubmit={handleCommentSubmit} className="mb-6">
              {error && (<div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>)}
              <div className="flex gap-4">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="写下你的评论..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  发表
                </button>
              </div>
            </form>)}

          <div className="space-y-4">
            {comments.map((comment) => (<div key={comment.id} className="border-b border-gray-200 pb-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-gray-800">{comment.user.username}</span>
                  <span className="text-sm text-gray-500">{formatDate(comment.createdAt)}</span>
                </div>
                <p className="text-gray-700">{comment.content}</p>
              </div>))}
            {comments.length === 0 && (<div className="text-center text-gray-500 py-8">
                暂无评论，来发表第一条评论吧！
              </div>)}
          </div>
        </div>
      </main>
    </div>
  )
}
