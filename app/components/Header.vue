<template>
  <header class="bg-white shadow-sm border-b border-gray-100">
    <div class="max-w-4xl mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center space-x-2">
          <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-sm">树</span>
          </div>
          <span class="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            树洞
          </span>
        </NuxtLink>

        <div class="flex items-center space-x-4">
          <NuxtLink
            v-if="isAuthenticated"
            to="/user"
            class="text-gray-600 hover:text-gray-900 transition-colors"
          >
            我的
          </NuxtLink>

          <button
            v-if="isAuthenticated"
            class="text-gray-600 hover:text-gray-900 transition-colors"
            @click="handleLogout"
          >
            退出
          </button>

          <button
            v-else
            class="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition-opacity"
            @click="showAuthModal = true"
          >
            登录
          </button>
        </div>
      </div>
      <AuthModal v-model:open="showAuthModal" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuth } from '../../composables/auth';

const { isAuthenticated, logout, user } = useAuth();

const showAuthModal = ref(false);

const handleLogout = async () => {
  await logout();
  toast('已退出登录', { type: 'success' });
  await navigateTo('/');
};
</script>
