<template>
  <div class="bg-white rounded-lg shadow-sm border p-4">
    <textarea
      v-model="content"
      placeholder="分享你的想法..."
      class="w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
      rows="3"
      :disabled="!isLoggedIn || submitting"
    />
    <div class="flex justify-between items-center mt-3">
      <span class="text-sm text-gray-500">
        {{ content.length }}/1000
      </span>
      <button
        class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!isLoggedIn || !content.trim() || content.length > 1000 || submitting"
        @click="handleSubmit"
      >
        {{ submitting ? '发布中...' : '发布' }}
      </button>
    </div>
    <p v-if="!isLoggedIn" class="text-sm text-gray-500 mt-2">
      请先登录后发布
    </p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  isLoggedIn: boolean
}>()

const emit = defineEmits<{
  success: []
  requireLogin: []
}>()

const content = ref('')
const submitting = ref(false)

const handleSubmit = async () => {
  if (!props.isLoggedIn) {
    emit('requireLogin')
    return
  }

  if (!content.value.trim() || content.value.length > 1000) return

  submitting.value = true
  try {
    await $fetch('/api/posts', {
      method: 'POST',
      body: { content: content.value }
    })
    content.value = ''
    emit('success')
  } catch {
    console.error('Failed to create post')
  } finally {
    submitting.value = false
  }
}
</script>
