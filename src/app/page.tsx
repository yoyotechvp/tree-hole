'use client'

import { useState, useEffect, useCallback } from 'react'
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

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showNewContent, setShowNewContent] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [cursor, setCursor] = useState<number | null>(null)
  const [latestPostTime, setLatestPostTime] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/user/posts')
      setIsLoggedIn(response.ok)
    } catch {
      setIsLoggedIn(false)
    }
  }

  const checkNewContent = useCallback(async () => {
    if (!latestPostTime) return

    try {
      const response = await fetch(`/api/posts?after=${encodeURIComponent(latestPostTime)}`)
      const data = await response.json()
      if (data.posts.length > 0) {
        setShowNewContent(true)
      }
    } catch (error) {
      console.error('Error checking new content:', error)
    }
  }, [latestPostTime])

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/posts')
        const data = await response.json()
        setPosts(data.posts)
        setHasMore(data.hasMore)
        setCursor(data.nextCursor)
        if (data.posts.length > 0) {
          setLatestPostTime(data.posts[0].createdAt)
        }
      } catch (error) {
        console.error('Error fetching posts:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  useEffect(() => {
    if (!latestPostTime) return

    const interval = setInterval(() => {
      checkNewContent()
    }, 30000)

    return () => clearInterval(interval)
  }, [checkNewContent, latestPostTime])

  const loadNewContent = async () => {
    if (!latestPostTime) return

    try {
      const response = await fetch(`/api/posts?after=${encodeURIComponent(latestPostTime)}`)
      const data = await response.json()
      if (data.posts.length > 0) {
        setPosts([...data.posts, ...posts])
        setLatestPostTime(data.posts[0].createdAt)
        setShowNewContent(false)
      }
    } catch (error) {
      console.error('Error loading new content:', error)
    }
  }

  const loadMore = async () => {
    if (!hasMore || loading) return

    setLoading(true)
    try {
      const url = cursor ? `/api/posts?cursor=${cursor}` : '/api/posts'
      const response = await fetch(url)
      const data = await response.json()
      setPosts([...posts, ...data.posts])
      setHasMore(data.hasMore)
      setCursor(data.nextCursor)
    } catch (error) {
      console.error('Error loading more posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setIsLoggedIn(false)
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Error logging out:', error)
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

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">🌲 匿名树洞</h1>
          <nav className="flex gap-4">
            <Link href="/" className="text-gray-600 hover:text-gray-800">首页</Link>
            {isLoggedIn ? (
              <>
                <Link href="/user" className="text-gray-600 hover:text-gray-800">用户中心</Link>
                <button onClick={handleLogout} className="text-gray-600 hover:text-gray-800">登出</button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-600 hover:text-gray-800">登录</Link>
                <Link href="/register" className="text-gray-600 hover:text-gray-800">注册</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {isLoggedIn && (
          <div className="mb-8">
            <Link href="/create-post" className="block w-full py-3 bg-blue-500 text-white text-center rounded-lg hover:bg-blue-600 transition-colors">
              + 发布树洞
            </Link>
          </div>
        )}

        {!isLoggedIn && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <p className="text-blue-700">
              请 <Link href="/login" className="font-medium underline">登录</Link> 或 <Link href="/register" className="font-medium underline">注册</Link> 后发布树洞
            </p>
          </div>
        )}

        {showNewContent && (
          <div className="mb-4">
            <button onClick={loadNewContent} className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
              有新内容，点击加载
            </button>
          </div>
        )}

        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow-sm p-6">
              <p className="text-gray-800 mb-4">{post.content}</p>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>{formatDate(post.createdAt)}</span>
                <div className="flex gap-4">
                  <Link href={`/posts/${post.id}`} className="flex items-center gap-1 hover:text-blue-600">
                    <span>💬</span>
                    <span>{post.commentCount}</span>
                  </Link>
                  <span className="flex items-center gap-1">
                    <span>❤️</span>
                    <span>{post.likeCount}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span>⭐</span>
                    <span>{post.favoriteCount}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loading && posts.length === 0 && (
          <div className="mt-8 text-center text-gray-500">
            加载中...
          </div>
        )}

        {!loading && posts.length === 0 && (
          <div className="mt-8 text-center text-gray-500">
            暂无帖子，来发布第一条吧！
          </div>
        )}

        {hasMore && posts.length > 0 && (
          <div className="mt-8 text-center">
            <button onClick={loadMore} disabled={loading} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50">
              {loading ? '加载中...' : '加载更多'}
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
