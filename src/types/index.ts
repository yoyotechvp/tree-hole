export interface Post {
  id: number
  content: string
  createdAt: string
  commentCount: number
  likeCount: number
  favoriteCount: number
}

export interface Comment {
  id: number
  content: string
  createdAt: string
  user: {
    id: number
    username: string
  }
}

export interface User {
  id: number
  username: string
  email: string
  createdAt: string
}
