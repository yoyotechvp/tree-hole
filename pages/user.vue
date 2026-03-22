<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <div v-if="!isLoggedIn" class="text-center py-12">
      <p class="text-gray-500 mb-4">请先登录</p>
      <button
        class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        @click="showAuthModal = true"
      >
        登录
      </button>
    </div>

    <template v-else-if="user">
      <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <h1 class="text-2xl font-bold mb-2">{{ user.nickname }}</h1>
        <p class="text-gray-500">@{{ user.username }}</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div class="flex border-b">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="flex-1 py-3 text-center font-medium transition-colors"
            :class="activeTab === tab.key ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-800'"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="p-4">
          <div v-if="loading" class="text-center py-8 text-gray-500">
            加载中...
          </div>

          <div v-else-if="activeTab === 'posts'" class="space-y-4">
            <PostCard
              v-for="post in userPosts"
              :key="post.id"
              v-bind="post"
            />
            <div v-if="userPosts.length === 0" class="text-center py-8 text-gray-500">
              还没有发布过内容
            </div>
          </div>

          <div v-else-if="activeTab === 'likes'" class="space-y-4">
            <PostCard
              v-for="post in likedPosts"
              :key="post.id"
              v-bind="post"
            />
            <div v-if="likedPosts.length === 0" class="text-center py-8 text-gray-500">
              还没有点赞过内容
            </div>
          </div>

          <div v-else-if="activeTab === 'favorites'" class="space-y-4">
            <PostCard
              v-for="post in favoritePosts"
              :key="post.id"
              v-bind="post"
            />
            <div v-if="favoritePosts.length === 0" class="text-center py-8 text-gray-500">
              还没有收藏过内容
            </div>
          </div>

          <div v-else-if="activeTab === 'comments'" class="space-y-3">
            <div
              v-for="comment in userComments"
              :key="comment.id"
              class="bg-gray-50 rounded-lg p-4"
            >
              <p class="text-gray-800 mb-2">{{ comment.content }}</p>
              <NuxtLink
                :to="`/post/${comment.post.id}`"
                class="text-sm text-blue-600 hover:underline"
              >
                原帖: {{ comment.post.content.slice(0, 50) }}...
              </NuxtLink>
            </div>
            <div v-if="userComments.length === 0" class="text-center py-8 text-gray-500">
              还没有评论过
            </div>
          </div>
        </div>
      </div>
    </template>

    <AuthModal
      :is-open="showAuthModal"
      @close="showAuthModal = false"
      @success="handleAuthSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import type { Post, CommentWithPost } from '~/types'

const { user, isLoggedIn, fetchUser } = useAuth()

const activeTab = ref('posts')
const showAuthModal = ref(false)
const loading = ref(false)

const userPosts = ref<Post[]>([])
const likedPosts = ref<Post[]>([])
const favoritePosts = ref<Post[]>([])
const userComments = ref<CommentWithPost[]>([])

const tabs = [
  { key: 'posts', label: '我的发布' },
  { key: 'likes', label: '我的点赞' },
  { key: 'favorites', label: '我的收藏' },
  { key: 'comments', label: '我的评论' }
]

const fetchData = async () => {
  if (!isLoggedIn.value) return

  loading.value = true
  try {
    if (activeTab.value === 'posts') {
      const res = await $fetch('/api/user/posts')
      userPosts.value = res.data
    } else if (activeTab.value === 'likes') {
      const res = await $fetch('/api/user/likes')
      likedPosts.value = res.data
    } else if (activeTab.value === 'favorites') {
      const res = await $fetch('/api/user/favorites')
      favoritePosts.value = res.data
    } else if (activeTab.value === 'comments') {
      const res = await $fetch('/api/user/comments')
      userComments.value = res.data
    }
  } catch {
    console.error('Failed to fetch data')
  } finally {
    loading.value = false
  }
}

const handleAuthSuccess = () => {
  fetchUser()
  fetchData()
}

watch(activeTab, fetchData)

onMounted(() => {
  fetchUser()
  fetchData()
})
</script>
