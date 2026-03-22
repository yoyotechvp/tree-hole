'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type TabType = 'posts' | 'commented' | 'liked' | 'favorites'

interface Post {
  id: number
  content: string
  createdAt: string
  commentCount: number
  likeCount: number
  favoriteCount: number
}

export default function UserCenter() {
  const [activeTab, setActiveTab] = useState<TabType>('posts')
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        setIsLoggedIn(data.authenticated)
        if (!data.authenticated) {
          router.push('/login')
        }
      } catch {
        setIsLoggedIn(false)
        router.push('/login')
      }
    }
    checkAuth()
  }, [router])

  useEffect(() => {
    if (!isLoggedIn) return

    const fetchPosts = async () => {
      setLoading(true)
      try {
        let endpoint = ''
        switch (activeTab) {
          case 'posts':
            endpoint = '/api/user/posts'
            break
          case 'commented':
            endpoint = '/api/user/commented'
            break
          case 'liked':
            endpoint = '/api/user/liked'
            break
          case 'favorites':
            endpoint = '/api/user/favorites'
            break
        }

        const response = await fetch(endpoint)
        const data = await response.json()
        setPosts(data.posts || [])
      } catch (error) {
        console.error('Error fetching posts:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [activeTab, isLoggedIn])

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

  const tabs: { key: TabType; label: string }[] = [
    { key: 'posts', label: '我的发布' },
    { key: 'commented', label: '我的评论' },
    { key: 'liked', label: '我的点赞' },
    { key: 'favorites', label: '我的收藏' }
  ]

  return (<div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">用户中心</h1>
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← 返回首页
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {tabs.map((tab) => (<button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${activeTab === tab.key
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'}
                  `}
                >
                  {tab.label}
                </button>))}
            </nav>
          </div>

          <div className="p-6">
            {loading ? (<div className="text-center text-gray-500 py-8">加载中...</div>) : posts.length > 0 ? (<div className="space-y-4">
                  {posts.map((post) => (<div key={post.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <Link href={`/posts/${post.id}`}>
                        <p className="text-gray-800 mb-3 line-clamp-3">{post.content}</p>
                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <span>{formatDate(post.createdAt)}</span>
                          <div className="flex gap-4">
                            <span className="flex items-center gap-1">
                              <span>💬</span>
                              <span>{post.commentCount}</span>
                            </span>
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
                      </Link>
                    </div>))}
                </div>) : (<div className="text-center text-gray-500 py-8">
                  暂无内容
                </div>)}
          </div>
        </div>
      </main>
    </div>
  )
}
