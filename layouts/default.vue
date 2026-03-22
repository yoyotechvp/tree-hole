<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow-sm sticky top-0 z-10">
      <div class="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
        <NuxtLink to="/" class="text-xl font-bold text-blue-600">
          树洞
        </NuxtLink>

        <div class="flex items-center gap-4">
          <template v-if="isLoggedIn && user">
            <NuxtLink
              to="/user"
              class="text-gray-700 hover:text-blue-600"
            >
              {{ user.nickname }}
            </NuxtLink>
            <button
              class="text-gray-500 hover:text-gray-700"
              @click="handleLogout"
            >
              退出
            </button>
          </template>
          <button
            v-else
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            @click="showAuthModal = true"
          >
            登录
          </button>
        </div>
      </div>
    </header>

    <main>
      <slot />
    </main>

    <AuthModal
      :is-open="showAuthModal"
      @close="showAuthModal = false"
      @success="handleAuthSuccess"
    />
  </div>
</template>

<script setup lang="ts">
const { user, isLoggedIn, fetchUser, logout } = useAuth()
const showAuthModal = ref(false)

onMounted(() => {
  fetchUser()
})

const handleAuthSuccess = () => {
  fetchUser()
}

const handleLogout = async () => {
  await logout()
  navigateTo('/')
}
</script>
