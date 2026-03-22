export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface User {
  id: string
  username: string
  nickname: string
  createdAt: string
}

export interface Post {
  id: string
  content: string
  createdAt: string
  likeCount: number
  commentCount: number
  isLiked?: boolean
  isFavorited?: boolean
}

export interface PostWithAuthor extends Post {
  authorId: string
}

export interface Comment {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    nickname: string
  }
}

export interface CommentWithPost extends Comment {
  post: {
    id: string
    content: string
  }
}

export interface PaginatedResponse<T> {
  items: T[]
  nextCursor: string | null
  hasMore: boolean
}

export interface NewPostsCheck {
  hasNew: boolean
  count: number
}
