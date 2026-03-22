<template>
  <div class="space-y-6">
    <PostForm @posted="refreshPosts" />
    
    <div class="space-y-4">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      
      <div v-else-if="posts.length === 0" class="text-center py-12">
        <p class="text-gray-500">暂无帖子，来发布第一条吧！</p>
      </div>
      
      <div v-else class="space-y-4">
        <PostCard
          v-for="post in posts"
          :key="post.id"
          :post="post"
          @update="refreshPosts"
        />
      </div>
    </div>

    <div v-if="total > posts.length" class="flex justify-center pt-4">
      <UButton @click="loadMore" :loading="loadingMore">
        加载更多
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePosts } from '../../composables/posts';

const { posts, total, loading, fetchPosts } = usePosts();

const currentPage = ref(1);
const loadingMore = ref(false);

const loadPosts = async (page = 1, append = false) => {
  if (append) {
    loadingMore.value = true;
  }
  
  try {
    const result = await fetchPosts(page, 10);
    if (append && result) {
      posts.value = [...posts.value, ...result.posts];
    }
  } catch (e: any) {
    toast(e.message || '加载失败', { type: 'error' });
  } finally {
    if (append) {
      loadingMore.value = false;
    }
  }
};

const refreshPosts = () => {
  currentPage.value = 1;
  loadPosts(1);
};

const loadMore = () => {
  currentPage.value += 1;
  loadPosts(currentPage.value, true);
};

onMounted(() => {
  loadPosts();
});
</script>
