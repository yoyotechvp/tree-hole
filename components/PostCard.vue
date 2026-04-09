<script setup lang="ts">
import type { Post } from '~/types'

const props = withDefaults(defineProps<{
  post: Post
  showActions?: boolean
  isLoggedIn?: boolean
}>(), {
  showActions: true,
  isLoggedIn: false,
})

const emit = defineEmits<{
  requireLogin: []
}>()

const loading = ref(false)

const liked = computed({
  get: () => props.post.isLiked || false,
  set: (val) => props.post.isLiked = val
})

const favorited = computed({
  get: () => props.post.isFavorited || false,
  set: (val) => props.post.isFavorited = val
})

const likes = computed(() => props.post.likeCount)

const formatTime = (date: string | Date): string => {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  
  return d.toLocaleDateString('zh-CN')
}

const handleLike = async () => {
  if (!props.isLoggedIn) {
    emit('requireLogin')
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    if (liked.value) {
      const data = await $fetch<{ success: boolean; error?: string }>(`/api/posts/${props.post.id}/like`, { method: 'DELETE' })
      if (data.success) {
        props.post.isLiked = false
        props.post.likeCount--
      }
    } else {
      const data = await $fetch<{ success: boolean; error?: string }>(`/api/posts/${props.post.id}/like`, { method: 'POST' })
      if (data.success) {
        props.post.isLiked = true
        props.post.likeCount++
      }
    }
  } catch (err) {
    console.error('Like action failed', err)
  } finally {
    loading.value = false
  }
}

const handleFavorite = async () => {
  if (!props.isLoggedIn) {
    emit('requireLogin')
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    if (favorited.value) {
      const data = await $fetch<{ success: boolean; error?: string }>(`/api/posts/${props.post.id}/favorite`, { method: 'DELETE' })
      if (data.success) {
        props.post.isFavorited = false
      }
    } else {
      const data = await $fetch<{ success: boolean; error?: string }>(`/api/posts/${props.post.id}/favorite`, { method: 'POST' })
      if (data.success) {
        props.post.isFavorited = true
      }
    }
  } catch (err) {
    console.error('Favorite action failed', err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow">
    <p class="text-gray-800 whitespace-pre-wrap break-words mb-3">
      {{ post.content }}
    </p>
    
    <div class="flex items-center justify-between text-sm text-gray-500">
      <span>{{ formatTime(post.createdAt) }}</span>
      
      <div v-if="showActions !== false" class="flex items-center gap-4">
        <NuxtLink
          :to="`/post/${post.id}`"
          class="flex items-center gap-1 hover:text-blue-600"
        >
          💬 {{ post.commentCount }}
        </NuxtLink>
        
        <button
          @click="handleLike"
          :disabled="loading"
          :class="[
            'flex items-center gap-1 hover:text-red-500',
            liked ? 'text-red-500' : ''
          ]"
        >
          {{ liked ? '❤️' : '🤍' }} {{ likes }}
        </button>
        
        <button
          @click="handleFavorite"
          :disabled="loading"
          :class="[
            'flex items-center gap-1 hover:text-yellow-500',
            favorited ? 'text-yellow-500' : ''
          ]"
        >
          {{ favorited ? '⭐' : '☆' }}
        </button>
      </div>
    </div>
  </div>
</template>
