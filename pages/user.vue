<script setup lang="ts">
import type { Post } from '~/types'

type Tab = 'posts' | 'comments' | 'likes' | 'favorites'

const { user, isLoggedIn } = useUser()

const activeTab = ref<Tab>('posts')
const posts = ref<Post[]>([])
const loading = ref(true)

const tabs: { key: Tab; label: string }[] = [
  { key: 'posts', label: '我的发布' },
  { key: 'comments', label: '我评论的' },
  { key: 'likes', label: '我点赞的' },
  { key: 'favorites', label: '我收藏的' },
]

const fetchData = async () => {
  if (!user.value) return
  
  loading.value = true
  try {
    const endpoints: Record<Tab, string> = {
      posts: '/api/user/posts',
      comments: '/api/user/comments',
      likes: '/api/user/likes',
      favorites: '/api/user/favorites',
    }

    const data = await $fetch<{ success: boolean; data: Post[] }>(endpoints[activeTab.value])

    if (data.success) {
      posts.value = data.data
    }
  } catch {
    console.error('Failed to fetch data')
  } finally {
    loading.value = false
  }
}

watch(activeTab, fetchData)

onMounted(() => {
  if (!isLoggedIn.value) {
    navigateTo('/')
  } else {
    fetchData()
  }
})
</script>

<template>
  <NuxtLayout>
    <div class="max-w-2xl mx-auto px-4 py-8">
      <div v-if="user" class="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <h1 class="text-2xl font-bold">{{ user.nickname }}</h1>
        <p class="text-gray-500 mt-1">@{{ user.username }}</p>
        <p class="text-gray-400 text-sm mt-2">
          加入于 {{ new Date(user.createdAt).toLocaleDateString('zh-CN') }}
        </p>
      </div>

      <div class="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          :class="[
            'px-4 py-2 rounded-md whitespace-nowrap',
            activeTab === tab.key
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="loading" class="text-center py-8 text-gray-500">
        加载中...
      </div>
      <div v-else-if="posts.length === 0" class="text-center py-12 text-gray-500">
        暂无内容
      </div>
      <div v-else class="space-y-4">
        <PostCard
          v-for="post in posts"
          :key="post.id"
          :post="post"
          :is-logged-in="true"
        />
      </div>
    </div>
  </NuxtLayout>
</template>
