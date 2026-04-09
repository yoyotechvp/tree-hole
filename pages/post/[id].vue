<script setup lang="ts">
import type { Post } from '~/types'

const route = useRoute()
const postId = route.params.id as string

const showAuthModal = ref(false)
const post = ref<Post | null>(null)
const loading = ref(true)

const { isLoggedIn, refreshUser } = useUser()

const fetchPost = async () => {
  try {
    const data = await $fetch<{ success: boolean; data: Post }>(`/api/posts/${postId}`)

    if (data.success) {
      post.value = data.data
    } else {
      navigateTo('/')
    }
  } catch {
    navigateTo('/')
  } finally {
    loading.value = false
  }
}

const handleAuthSuccess = async () => {
  showAuthModal.value = false
  await refreshUser()
}

onMounted(fetchPost)
</script>

<template>
  <NuxtLayout>
    <div class="max-w-2xl mx-auto px-4 py-8">
      <button
        @click="navigateTo('/')"
        class="mb-4 text-gray-600 hover:text-gray-800"
      >
        ← 返回
      </button>

      <div v-if="loading" class="text-center py-8 text-gray-500">
        加载中...
      </div>

      <template v-else-if="post">
        <PostCard
          :post="post"
          :show-actions="false"
          :is-logged-in="isLoggedIn"
          @require-login="showAuthModal = true"
        />

        <div class="mt-6">
          <h2 class="text-lg font-bold mb-4">评论</h2>
          <CommentList
            :post-id="postId"
            :is-logged-in="isLoggedIn"
            @require-login="showAuthModal = true"
          />
        </div>
      </template>

      <AuthModal
        :is-open="showAuthModal"
        @close="showAuthModal = false"
        @success="handleAuthSuccess"
      />
    </div>
  </NuxtLayout>
</template>
