<script setup lang="ts">
const props = defineProps<{
  mode: 'login' | 'register'
}>()

const emit = defineEmits<{
  success: []
}>()

const username = ref('')
const password = ref('')
const nickname = ref('')
const error = ref('')
const loading = ref(false)

const handleSubmit = async (e: Event) => {
  e.preventDefault()
  error.value = ''
  loading.value = true

  try {
    const endpoint = props.mode === 'login' ? '/api/auth/login' : '/api/auth/register'
    const body = props.mode === 'login' 
      ? { username: username.value, password: password.value }
      : { username: username.value, password: password.value, nickname: nickname.value }

    const data = await $fetch(endpoint, {
      method: 'POST',
      body
    })

    if (!data.success) {
      error.value = data.error || '操作失败'
      return
    }

    emit('success')
  } catch {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit="handleSubmit" class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">
        用户名
      </label>
      <input
        v-model="username"
        type="text"
        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
        minlength="3"
        maxlength="20"
      />
    </div>

    <div v-if="mode === 'register'">
      <label class="block text-sm font-medium text-gray-700 mb-1">
        昵称
      </label>
      <input
        v-model="nickname"
        type="text"
        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
        maxlength="30"
      />
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">
        密码
      </label>
      <input
        v-model="password"
        type="password"
        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
        minlength="6"
      />
    </div>

    <p v-if="error" class="text-red-500 text-sm">{{ error }}</p>

    <button
      type="submit"
      :disabled="loading"
      class="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {{ loading ? '处理中...' : (mode === 'login' ? '登录' : '注册') }}
    </button>
  </form>
</template>
