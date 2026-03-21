'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, MessageCircle, Star, Send, Loader2, RefreshCw } from 'lucide-react'
import { PostWithCounts } from '@/types'

interface PostItemProps {
  post: PostWithCounts
  currentUser: { userId: number; username: string } | null
  onLike: (postId: number) => void
  onFavorite: (postId: number) => void
  onClick: () => void
}

function PostItem({ post, currentUser, onLike, onFavorite, onClick }: PostItemProps) {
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

  return (
    <div
      className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">匿名用户</span>
        <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
      </div>

      <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>

      <div className="flex items-center space-x-6 text-gray-500">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onLike(post.id)
          }}
          className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
            post.isLiked ? 'text-red-500' : ''
          }`}
          disabled={!currentUser}
        >
          <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-current' : ''}`} />
          <span className="text-sm">{post._count.likes}</span>
        </button>

        <div className="flex items-center space-x-1">
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm">{post._count.comments}</span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onFavorite(post.id)
          }}
          className={`flex items-center space-x-1 hover:text-yellow-500 transition-colors ${
            post.isFavorited ? 'text-yellow-500' : ''
          }`}
          disabled={!currentUser}
        >
          <Star className={`h-4 w-4 ${post.isFavorited ? 'fill-current' : ''}`} />
          <span className="text-sm">{post._count.favorites}</span>
        </button>
      </div>
    </div>
  )
}

interface HomePageProps {
  currentUser: { userId: number; username: string } | null
}

export default function HomePage({ currentUser: initialUser }: HomePageProps) {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState(initialUser)
  const [posts, setPosts] = useState<PostWithCounts[]>([])
  const [newContent, setNewContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<number | null>(null)
  const [newPostsCount, setNewPostsCount] = useState(0)
  const [latestPostTime, setLatestPostTime] = useState<string | null>(null)

  const fetchPosts = useCallback(async (cursor?: number) => {
    try {
      const url = cursor
        ? `/api/posts?cursor=${cursor}`
        : '/api/posts'
      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        if (cursor) {
          setPosts((prev) => [...prev, ...data.data.posts])
        } else {
          setPosts(data.data.posts)
          if (data.data.posts.length > 0) {
            setLatestPostTime(data.data.posts[0].createdAt)
          }
        }
        setHasMore(data.data.hasMore)
        setNextCursor(data.data.nextCursor)
      }
    } catch (error) {
      console.error('Fetch posts error:', error)
    }
  }, [])

  const checkNewPosts = useCallback(async () => {
    if (!latestPostTime) return

    try {
      const response = await fetch(`/api/posts/check-new?after=${encodeURIComponent(latestPostTime)}`)
      const data = await response.json()

      if (data.success && data.data.count > 0) {
        setNewPostsCount(data.data.count)
      }
    } catch (error) {
      console.error('Check new posts error:', error)
    }
  }, [latestPostTime])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  useEffect(() => {
    const interval = setInterval(checkNewPosts, 10000)
    return () => clearInterval(interval)
  }, [checkNewPosts])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) {
      router.push('/login')
      return
    }

    if (!newContent.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        setNewContent('')
        setPosts((prev) => [data.data, ...prev])
        setLatestPostTime(data.data.createdAt)
      }
    } catch (error) {
      console.error('Submit post error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadMore = async () => {
    if (!nextCursor || loadingMore) return

    setLoadingMore(true)
    await fetchPosts(nextCursor)
    setLoadingMore(false)
  }

  const handleLoadNew = async () => {
    await fetchPosts()
    setNewPostsCount(0)
  }

  const handleLike = async (postId: number) => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    try {
      const post = posts.find((p) => p.id === postId)
      if (!post) return

      const method = post.isLiked ? 'DELETE' : 'POST'
      const response = await fetch(`/api/posts/${postId}/like`, { method })
      const data = await response.json()

      if (data.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  isLiked: !p.isLiked,
                  _count: {
                    ...p._count,
                    likes: p.isLiked ? p._count.likes - 1 : p._count.likes + 1,
                  },
                }
              : p
          )
        )
      }
    } catch (error) {
      console.error('Like post error:', error)
    }
  }

  const handleFavorite = async (postId: number) => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    try {
      const post = posts.find((p) => p.id === postId)
      if (!post) return

      const method = post.isFavorited ? 'DELETE' : 'POST'
      const response = await fetch(`/api/posts/${postId}/favorite`, { method })
      const data = await response.json()

      if (data.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  isFavorited: !p.isFavorited,
                  _count: {
                    ...p._count,
                    favorites: p.isFavorited
                      ? p._count.favorites - 1
                      : p._count.favorites + 1,
                  },
                }
              : p
          )
        )
      }
    } catch (error) {
      console.error('Favorite post error:', error)
    }
  }

  const handlePostClick = (postId: number) => {
    router.push(`/posts/${postId}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* New Posts Notification */}
      {newPostsCount > 0 && (
        <button
          onClick={handleLoadNew}
          className="w-full mb-4 py-2 px-4 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center space-x-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>有 {newPostsCount} 条新内容，点击加载</span>
        </button>
      )}

      {/* Post Input */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <form onSubmit={handleSubmit}>
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={currentUser ? '分享你的心情...' : '请先登录后发布'}
            disabled={!currentUser || loading}
            maxLength={1000}
            className="w-full h-24 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between items-center mt-3">
            <span className="text-sm text-gray-400">{newContent.length}/1000</span>
            <button
              type="submit"
              disabled={!currentUser || loading || !newContent.trim()}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>发布</span>
            </button>
          </div>
        </form>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>还没有树洞内容，来发布第一条吧！</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostItem
              key={post.id}
              post={post}
              currentUser={currentUser}
              onLike={handleLike}
              onFavorite={handleFavorite}
              onClick={() => handlePostClick(post.id)}
            />
          ))
        )}
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="mt-6 text-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            {loadingMore ? '加载中...' : '加载更多'}
          </button>
        </div>
      )}
    </div>
  )
}
