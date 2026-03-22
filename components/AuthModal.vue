<template>
  <UModal :model-value="isOpen" @update:model-value="$emit('close')">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">
            {{ isLogin ? '登录' : '注册' }}
          </h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            @click="$emit('close')"
          />
        </div>
      </template>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <UFormField label="用户名">
          <UInput
            v-model="form.username"
            placeholder="请输入用户名"
            :disabled="loading"
          />
        </UFormField>

        <UFormField label="密码">
          <UInput
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            :disabled="loading"
          />
        </UFormField>

        <UFormField v-if="!isLogin" label="昵称">
          <UInput
            v-model="form.nickname"
            placeholder="请输入昵称"
            :disabled="loading"
          />
        </UFormField>

        <UAlert
          v-if="error"
          color="red"
          variant="soft"
          :title="error"
        />

        <div class="flex gap-3 pt-2">
          <UButton
            type="submit"
            color="primary"
            block
            :loading="loading"
          >
            {{ isLogin ? '登录' : '注册' }}
          </UButton>
        </div>

        <div class="text-center">
          <button
            type="button"
            class="text-sm text-blue-600 hover:underline"
            @click="isLogin = !isLogin"
          >
            {{ isLogin ? '还没有账号？去注册' : '已有账号？去登录' }}
          </button>
        </div>
      </form>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  close: []
  success: []
}>()

const { login, register } = useAuth()

const isLogin = ref(true)
const loading = ref(false)
const error = ref('')

const form = reactive({
  username: '',
  password: '',
  nickname: ''
})

const handleSubmit = async () => {
  error.value = ''
  loading.value = true

  try {
    if (isLogin.value) {
      await login(form.username, form.password)
    } else {
      await register(form.username, form.password, form.nickname)
    }
    emit('success')
    emit('close')
    form.username = ''
    form.password = ''
    form.nickname = ''
  } catch (e: any) {
    error.value = e.statusMessage || '操作失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
