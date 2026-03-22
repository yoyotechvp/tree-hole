<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <button
      class="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-1"
      @click="$router.back()"
    >
      ← 返回
    </button>

    <div v-if="loading" class="text-center py-8 text-gray-500">
      加载中...
    </div>

    <template v-else-if="post">
      <PostCard
        v-bind="post"
        :show-actions="false"
        @require-login="showAuthModal = true"
      />

      <div class="mt-6">
        <h3 class="text-lg font-semibold mb-4">
          评论 ({{ post.commentCount }})
        </h3>
        <CommentList
          :post-id="post.id"
          :is-logged-in="isLoggedIn"
        />
      </div>
    </template>

    <div v-else class="text-center py-12 text-gray-500">
      帖子不存在或已被删除
    </div>

    <AuthModal
      :is-open="showAuthModal"
      @close="showAuthModal = false"
      @success="handleAuthSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import type { Post } from '~/types'

const route = useRoute()
const { isLoggedIn, fetchUser } = useAuth()

const post = ref<Post | null>(null)
const loading = ref(true)
const showAuthModal = ref(false)

const fetchPost = async () => {
  try {
    const res = await $fetch(`/api/posts/${route.params.id}`)
    if (res.success) {
      post.value = res.data
    }
  } catch {
    post.value = null
  } finally {
    loading.value = false
  }
}

const handleAuthSuccess = () => {
  fetchUser()
  fetchPost()
}

onMounted(() => {
  fetchUser()
  fetchPost()
})
</script>
