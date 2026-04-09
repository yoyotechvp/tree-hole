<script setup lang="ts">
import type { Post, PaginatedResponse } from '~/types'

const showAuthModal = ref(false)
const posts = ref<Post[]>([])
const loading = ref(true)
const hasMore = ref(false)
const cursor = ref<string | null>(null)
const newPostsCount = ref(0)
const loadingMore = ref(false)

const { isLoggedIn, refreshUser } = useUser()

const fetchPosts = async (cursorParam?: string) => {
  try {
    const url = cursorParam 
      ? `/api/posts?cursor=${cursorParam}`
      : '/api/posts'
    
    const data = await $fetch<{ success: boolean; data: PaginatedResponse<Post> }>(url)

    if (data.success) {
      if (cursorParam) {
        posts.value = [...posts.value, ...data.data.items]
      } else {
        posts.value = data.data.items
      }
      hasMore.value = data.data.hasMore
      cursor.value = data.data.nextCursor
    }
  } catch {
    console.error('Failed to fetch posts')
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const checkNewPosts = async () => {
  if (posts.value.length === 0) return
  
  try {
    const data = await $fetch<{ success: boolean; data: { hasNew: boolean; count: number } }>(
      `/api/posts/new?lastPostId=${posts.value[0].id}`
    )
    
    if (data.success && data.data.hasNew) {
      newPostsCount.value = data.data.count
    }
  } catch {
    console.error('Failed to check new posts')
  }
}

const loadNewPosts = async () => {
  newPostsCount.value = 0
  loading.value = true
  await fetchPosts()
}

const handlePostSuccess = () => {
  fetchPosts()
}

const handleLoadMore = () => {
  if (cursor.value && !loadingMore.value) {
    loadingMore.value = true
    fetchPosts(cursor.value)
  }
}

const handleAuthSuccess = async () => {
  showAuthModal.value = false
  await refreshUser()
  await fetchPosts()
}

onMounted(() => {
  fetchPosts()
  const interval = setInterval(checkNewPosts, 30000)
  onUnmounted(() => clearInterval(interval))
})
</script>

<template>
  <NuxtLayout>
    <div class="max-w-2xl mx-auto px-4 py-8">
      <PostForm
        :is-logged-in="isLoggedIn"
        @success="handlePostSuccess"
        @require-login="showAuthModal = true"
      />

      <button
        v-if="newPostsCount > 0"
        @click="loadNewPosts"
        class="w-full my-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
      >
        有 {{ newPostsCount }} 条新内容，点击加载
      </button>

      <div v-if="loading" class="text-center py-8 text-gray-500">
        加载中...
      </div>

      <div v-else class="mt-6 space-y-4">
        <div v-if="posts.length === 0" class="text-center py-12 text-gray-500">
          还没有树洞，来发布第一条吧！
        </div>
        <PostCard
          v-for="post in posts"
          :key="post.id"
          :post="post"
          :is-logged-in="isLoggedIn"
          @require-login="showAuthModal = true"
        />
      </div>

      <div v-if="hasMore" class="mt-6 text-center">
        <button
          @click="handleLoadMore"
          :disabled="loadingMore"
          class="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50"
        >
          {{ loadingMore ? '加载中...' : '加载更多' }}
        </button>
      </div>

      <AuthModal
        :is-open="showAuthModal"
        @close="showAuthModal = false"
        @success="handleAuthSuccess"
      />
    </div>
  </NuxtLayout>
</template>
