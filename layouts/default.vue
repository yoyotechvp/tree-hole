<script setup lang="ts">
const showMenu = ref(false)
const showAuthModal = ref(false)

const { user, isLoggedIn, refreshUser } = useUser()

const handleLogout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  showMenu.value = false
  await refreshUser()
  navigateTo('/')
}

const handleAuthSuccess = async () => {
  showAuthModal.value = false
  await refreshUser()
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
        <NuxtLink to="/" class="text-xl font-bold text-blue-600">
          🌲 树洞
        </NuxtLink>

        <nav class="flex items-center gap-4">
          <NuxtLink 
            to="/" 
            class="text-gray-600 hover:text-blue-600"
            active-class="text-blue-600 font-medium"
          >
            广场
          </NuxtLink>
          
          <template v-if="isLoggedIn && user">
            <div class="relative">
              <button
                @click="showMenu = !showMenu"
                class="flex items-center gap-2 text-gray-700 hover:text-blue-600"
              >
                <span class="font-medium">{{ user.nickname }}</span>
                <span class="text-gray-400">▼</span>
              </button>

              <div v-if="showMenu" class="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border py-1 z-10">
                <NuxtLink
                  to="/user"
                  class="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  @click="showMenu = false"
                >
                  个人中心
                </NuxtLink>
                <button
                  @click="handleLogout"
                  class="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  登出
                </button>
              </div>
            </div>
          </template>
          <template v-else>
            <button
              @click="showAuthModal = true"
              class="px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              登录
            </button>
          </template>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <AuthModal
      :is-open="showAuthModal"
      @close="showAuthModal = false"
      @success="handleAuthSuccess"
    />
  </div>
</template>
