export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface User {
  id: number
  username: string
  createdAt: Date
}

export interface Post {
  id: number
  content: string
  createdAt: Date
  updatedAt: Date
  authorId: number
  _count?: {
    comments: number
    likes: number
    favorites: number
  }
  comments?: Comment[]
  likes?: Like[]
  favorites?: Favorite[]
  isLiked?: boolean
  isFavorited?: boolean
}

export interface Comment {
  id: number
  content: string
  createdAt: Date
  updatedAt: Date
  postId: number
  authorId: number
  author: User
}

export interface Like {
  id: number
  createdAt: Date
  postId: number
  userId: number
}

export interface Favorite {
  id: number
  createdAt: Date
  postId: number
  userId: number
}

export interface PostWithCounts extends Post {
  _count: {
    comments: number
    likes: number
    favorites: number
  }
}
