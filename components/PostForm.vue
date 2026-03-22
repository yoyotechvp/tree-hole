<script setup lang="ts">
const props = defineProps<{
  isLoggedIn: boolean
}>()

const emit = defineEmits<{
  success: []
  requireLogin: []
}>()

const content = ref('')
const loading = ref(false)
const error = ref('')

const handleSubmit = async (e: Event) => {
  e.preventDefault()
  
  if (!props.isLoggedIn) {
    emit('requireLogin')
    return
  }

  if (!content.value.trim()) {
    error.value = '内容不能为空'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const data = await $fetch('/api/posts', {
      method: 'POST',
      body: { content: content.value }
    })

    if (!data.success) {
      error.value = data.error || '发布失败'
      return
    }

    content.value = ''
    emit('success')
  } catch {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit="handleSubmit" class="bg-white rounded-lg shadow-sm border p-4">
    <textarea
      v-model="content"
      :placeholder="isLoggedIn ? '分享你的心声...' : '登录后可以发布树洞'"
      :disabled="!isLoggedIn || loading"
      class="w-full h-24 p-3 border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
      maxlength="1000"
    />
    
    <div class="flex justify-between items-center mt-3">
      <span class="text-sm text-gray-400">
        {{ content.length }}/1000
      </span>
      
      <span v-if="error" class="text-sm text-red-500">{{ error }}</span>
      
      <button
        type="submit"
        :disabled="!isLoggedIn || loading || !content.trim()"
        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ loading ? '发布中...' : '发布' }}
      </button>
    </div>
  </form>
</template>
