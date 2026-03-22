<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div v-if="isAuthenticated">
      <textarea
        v-model="content"
        class="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="分享你的想法..."
        :disabled="loading"
      />
      <div class="flex justify-between items-center mt-4">
        <span class="text-sm text-gray-500">{{ content.length }}/500</span>
        <UButton
          @click="handleSubmit"
          :loading="loading"
          :disabled="!content.trim() || content.length > 500"
        >
          发布
        </UButton>
      </div>
    </div>
    <div v-else class="text-center py-8">
      <p class="text-gray-500 mb-4">登录后即可发布帖子</p>
      <UButton @click="showAuthModal = true">立即登录</UButton>
    </div>
    <AuthModal v-model:open="showAuthModal" />
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '../../composables/auth';
import { usePosts } from '../../composables/posts';

const { isAuthenticated } = useAuth();
const { createPost } = usePosts();

const content = ref('');
const loading = ref(false);
const showAuthModal = ref(false);

const emit = defineEmits<{
  posted: [];
}>();

const handleSubmit = async () => {
  if (!content.trim() || content.length > 500) return;

  loading.value = true;
  try {
    await createPost(content.value);
    toast('发布成功', { type: 'success' });
    content.value = '';
    emit('posted');
  } catch (e: any) {
    toast(e.message || '发布失败', { type: 'error' });
  } finally {
    loading.value = false;
  }
};
</script>
