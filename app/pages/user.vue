<template>
  <div class="space-y-6">
    <div v-if="!isAuthenticated" class="text-center py-12">
      <p class="text-gray-500 mb-4">请先登录</p>
    </div>

    <div v-else class="space-y-6">
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center space-x-4">
          <UAvatar :name="user?.nickname" size="lg" />
          <div>
            <h2 class="text-xl font-bold text-gray-900">{{ user?.nickname }}</h2>
            <p class="text-gray-500">@{{ user?.username }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow">
        <div class="flex border-b">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="flex-1 py-3 text-center font-medium transition-colors"
            :class="[
              activeTab === tab.key
                ? 'border-b-2 border-primary text-primary'
                : 'text-gray-500 hover:text-gray-700',
            ]"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="p-6">
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>

          <div v-else-if="posts.length === 0" class="text-center py-8">
            <p class="text-gray-500">{{ emptyText }}</p>
          </div>

          <div v-else class="space-y-4">
            <PostCard
              v-for="post in posts"
              :key="post.id"
              :post="post"
              @update="loadPosts"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '../../composables/auth';

const { isAuthenticated, user } = useAuth();

const activeTab = ref<'posts' | 'favorites'>('posts');
const posts = ref<any[]>([]);
const loading = ref(false);

const tabs = [
  { key: 'posts', label: '我的帖子' },
  { key: 'favorites', label: '我的收藏' },
];

const emptyText = computed(() => {
  return activeTab.value === 'posts' ? '暂无帖子' : '暂无收藏';
});

const loadPosts = async () => {
  loading.value = true;
  try {
    const endpoint = activeTab.value === 'posts' ? '/api/user/posts' : '/api/user/favorites';
    const { data, error } = await useFetch(endpoint);
    
    if (error.value) {
      throw new Error(error.value.data?.message || '加载失败');
    }
    
    posts.value = data.value?.posts || [];
  } catch (e: any) {
    toast(e.message || '加载失败', { type: 'error' });
  } finally {
    loading.value = false;
  }
};

watch(activeTab, () => {
  loadPosts();
});

onMounted(() => {
  if (isAuthenticated.value) {
    loadPosts();
  }
});
</script>
