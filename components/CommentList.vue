<template>
  <div class="space-y-4">
    <div v-if="isLoggedIn" class="bg-gray-50 rounded-lg p-4">
      <textarea
        v-model="newComment"
        placeholder="写下你的评论..."
        class="w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows="2"
        :disabled="submitting"
      />
      <div class="flex justify-end mt-2">
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          :disabled="!newComment.trim() || newComment.length > 500 || submitting"
          @click="handleSubmit"
        >
          {{ submitting ? '发送中...' : '发送' }}
        </button>
      </div>
    </div>

    <div v-else class="text-center py-4 text-gray-500 bg-gray-50 rounded-lg">
      请先登录后评论
    </div>

    <div class="space-y-3">
      <div
        v-for="comment in comments"
        :key="comment.id"
        class="bg-gray-50 rounded-lg p-4"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="font-medium text-sm">{{ comment.author.nickname }}</span>
          <span class="text-xs text-gray-500">{{ formatTime(comment.createdAt) }}</span>
        </div>
        <p class="text-gray-800 whitespace-pre-wrap">{{ comment.content }}</p>
      </div>

      <div v-if="comments.length === 0" class="text-center py-8 text-gray-500">
        暂无评论，来抢沙发吧！
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Comment } from '~/types'

const props = defineProps<{
  postId: string
  isLoggedIn: boolean
}>()

const comments = ref<Comment[]>([])
const newComment = ref('')
const submitting = ref(false)

const fetchComments = async () => {
  try {
    const res = await $fetch(`/api/posts/${props.postId}/comments`)
    comments.value = res.data
  } catch {
    console.error('Failed to fetch comments')
  }
}

const handleSubmit = async () => {
  if (!newComment.value.trim() || newComment.value.length > 500) return

  submitting.value = true
  try {
    const res = await $fetch(`/api/posts/${props.postId}/comments`, {
      method: 'POST',
      body: { content: newComment.value }
    })
    comments.value.unshift(res.data)
    newComment.value = ''
  } catch {
    console.error('Failed to create comment')
  } finally {
    submitting.value = false
  }
}

const formatTime = (date: string): string => {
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

onMounted(fetchComments)
</script>
