<script setup lang="ts">
import type { Comment } from '~/types'

const props = defineProps<{
  postId: string
  isLoggedIn: boolean
}>()

const emit = defineEmits<{
  requireLogin: []
}>()

const comments = ref<Comment[]>([])
const loading = ref(true)
const hasMore = ref(false)
const cursor = ref<string | null>(null)
const newComment = ref('')
const submitting = ref(false)

const fetchComments = async (cursorParam?: string) => {
  try {
    const url = cursorParam 
      ? `/api/posts/${props.postId}/comments?cursor=${cursorParam}`
      : `/api/posts/${props.postId}/comments`
    
    const data = await $fetch<{ success: boolean; data: { items: Comment[]; nextCursor: string | null; hasMore: boolean } }>(url)

    if (data.success) {
      if (cursorParam) {
        comments.value = [...comments.value, ...data.data.items]
      } else {
        comments.value = data.data.items
      }
      hasMore.value = data.data.hasMore
      cursor.value = data.data.nextCursor
    }
  } catch {
    console.error('Failed to fetch comments')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (e: Event) => {
  e.preventDefault()
  
  if (!props.isLoggedIn) {
    emit('requireLogin')
    return
  }

  if (!newComment.value.trim()) return

  submitting.value = true

  try {
    const data = await $fetch<{ success: boolean; data: Comment }>(
      `/api/posts/${props.postId}/comments`,
      {
        method: 'POST',
        body: { content: newComment.value }
      }
    )

    if (data.success) {
      comments.value.push(data.data)
      newComment.value = ''
    }
  } catch {
    console.error('Failed to post comment')
  } finally {
    submitting.value = false
  }
}

const formatTime = (date: string | Date) => {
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

onMounted(() => fetchComments())
</script>

<template>
  <div class="space-y-4">
    <form @submit="handleSubmit" class="flex gap-2">
      <input
        v-model="newComment"
        type="text"
        :placeholder="isLoggedIn ? '写下你的评论...' : '登录后可以评论'"
        :disabled="!isLoggedIn || submitting"
        class="flex-1 px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        maxlength="500"
      />
      <button
        type="submit"
        :disabled="!isLoggedIn || submitting || !newComment.trim()"
        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {{ submitting ? '发送中...' : '发送' }}
      </button>
    </form>

    <div v-if="loading" class="text-center py-4 text-gray-500">
      加载中...
    </div>
    <p v-else-if="comments.length === 0" class="text-center text-gray-500 py-4">
      暂无评论，来抢沙发吧！
    </p>
    <div v-else class="space-y-3">
      <div v-for="comment in comments" :key="comment.id" class="bg-gray-50 rounded-lg p-3">
        <div class="flex items-center gap-2 mb-1">
          <span class="font-medium text-blue-600">
            {{ comment.author.nickname }}
          </span>
          <span class="text-xs text-gray-400">
            {{ formatTime(comment.createdAt) }}
          </span>
        </div>
        <p class="text-gray-700">{{ comment.content }}</p>
      </div>
    </div>

    <button
      v-if="hasMore"
      @click="fetchComments(cursor ?? undefined)"
      class="w-full py-2 text-blue-600 hover:underline"
    >
      加载更多评论
    </button>
  </div>
</template>
