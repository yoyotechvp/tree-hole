<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  close: []
  success: []
}>()

const mode = ref<'login' | 'register'>('login')

watch(() => props.isOpen, (val) => {
  if (val) {
    mode.value = 'login'
  }
})
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">
          {{ mode === 'login' ? '登录' : '注册' }}
        </h2>
        <button
          @click="emit('close')"
          class="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      <AuthForm
        :mode="mode"
        @success="emit('success')"
      />

      <div class="mt-4 text-center text-sm text-gray-600">
        <template v-if="mode === 'login'">
          还没有账号？
          <button
            @click="mode = 'register'"
            class="text-blue-600 hover:underline ml-1"
          >
            立即注册
          </button>
        </template>
        <template v-else>
          已有账号？
          <button
            @click="mode = 'login'"
            class="text-blue-600 hover:underline ml-1"
          >
            立即登录
          </button>
        </template>
      </div>
    </div>
  </div>
</template>
