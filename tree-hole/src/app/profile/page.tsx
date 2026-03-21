'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  MessageSquare,
  Heart,
  Star,
  Loader2,
  MessageCircle,
} from 'lucide-react'
import { Post, Comment } from '@/types'

type TabType = 'posts' | 'comments' | 'likes' | 'favorites'

interface Tab {
  id: TabType
  label: string
  icon: React.ElementType
}

const tabs: Tab[] = [
  { id: 'posts', label: '我的发布', icon: FileText },
  { id: 'comments', label: '我的评论', icon: MessageSquare },
  { id: 'likes', label: '我的点赞', icon: Heart },
  { id: 'favorites', label: '我的收藏', icon: Star },
]

export default function ProfilePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('posts')
  const [posts, setPosts] = useState<Post[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [likes, setLikes] = useState<Post[]>([])
  const [favorites, setFavorites] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<{ userId: number; username: string } | null>(null)

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()
        if (data.success) {
          setCurrentUser(data.data)
        } else {
          router.push('/login')
        }
      } catch (error) {
        console.error('Check user error:', error)
        router.push('/login')
      }
    }
    checkUser()
  }, [router])

  useEffect(() => {
    if (currentUser) {
      fetchData()
    }
  }, [activeTab, currentUser])

  const fetchData = async () => {
    setLoading(true)
    try {
      let url = ''
      switch (activeTab) {
        case 'posts':
          url = '/api/user/posts'
          break
        case 'comments':
          url = '/api/user/comments'
          break
        case 'likes':
          url = '/api/user/likes'
          break
        case 'favorites':
          url = '/api/user/favorites'
          break
      }

      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        switch (activeTab) {
          case 'posts':
            setPosts(data.data)
            break
          case 'comments':
            setComments(data.data)
            break
          case 'likes':
            setLikes(data.data)
            break
          case 'favorites':
            setFavorites(data.data)
            break
        }
      }
    } catch (error) {
      console.error('Fetch data error:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const itemDate = new Date(date)
    const diff = now.getTime() - itemDate.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 30) return `${days}天前`
    return itemDate.toLocaleDateString('zh-CN')
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-400" />
        </div>
      )
    }

    switch (activeTab) {
      case 'posts':
        if (posts.length === 0) {
          return (
            <div className="text-center py-12 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>还没有发布过树洞</p>
            </div>
          )
        }
        return (
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                onClick={() => router.push(`/posts/${post.id}`)}
                className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">匿名用户</span>
                  <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
                </div>
                <p className="text-gray-800 mb-3 line-clamp-2">{post.content}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Heart className="h-4 w-4" />
                    <span>{post._count?.likes || 0}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MessageCircle className="h-4 w-4" />
                    <span>{post._count?.comments || 0}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Star className="h-4 w-4" />
                    <span>{post._count?.favorites || 0}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )

      case 'comments':
        if (comments.length === 0) {
          return (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>还没有评论过</p>
            </div>
          )
        }
        return (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-blue-600">{comment.author?.username || currentUser?.username}</span>
                  <span className="text-xs text-gray-400">{formatTime(comment.createdAt)}</span>
                </div>
                <p className="text-gray-700 mb-3">{comment.content}</p>
                <div
                  onClick={() => router.push(`/posts/${comment.postId}`)}
                  className="bg-gray-50 p-3 rounded text-sm text-gray-600 cursor-pointer hover:bg-gray-100"
                >
                  <span className="text-gray-400">原树洞：</span>
                  <span className="line-clamp-1">{(comment as Comment & { post?: { content: string } }).post?.content || '查看原帖'}</span>
                </div>
              </div>
            ))}
          </div>
        )

      case 'likes':
        if (likes.length === 0) {
          return (
            <div className="text-center py-12 text-gray-500">
              <Heart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>还没有点赞过</p>
            </div>
          )
        }
        return (
          <div className="space-y-4">
            {likes.map((post) => (
              <div
                key={post.id}
                onClick={() => router.push(`/posts/${post.id}`)}
                className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">匿名用户</span>
                  <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
                </div>
                <p className="text-gray-800 line-clamp-2">{post.content}</p>
              </div>
            ))}
          </div>
        )

      case 'favorites':
        if (favorites.length === 0) {
          return (
            <div className="text-center py-12 text-gray-500">
              <Star className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>还没有收藏过</p>
            </div>
          )
        }
        return (
          <div className="space-y-4">
            {favorites.map((post) => (
              <div
                key={post.id}
                onClick={() => router.push(`/posts/${post.id}`)}
                className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">匿名用户</span>
                  <span className="text-xs text-gray-400">{formatTime(post.createdAt)}</span>
                </div>
                <p className="text-gray-800 line-clamp-2">{post.content}</p>
              </div>
            ))}
          </div>
        )
    }
  }

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-400" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* User Info */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-blue-600">
              {currentUser.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{currentUser.username}</h1>
            <p className="text-gray-500">用户中心</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border mb-6">
        <div className="flex border-b">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-4 px-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="p-6">{renderContent()}</div>
      </div>
    </div>
  )
}
