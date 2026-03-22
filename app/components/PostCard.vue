<template>
  <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center space-x-3">
        <UAvatar :name="post.author.nickname" size="sm" />
        <div>
          <p class="font-medium text-gray-900">{{ post.author.nickname }}</p>
          <p class="text-sm text-gray-500">{{ formatDate(post.createdAt) }}</p>
        </div>
      </div>
    </div>

    <p class="text-gray-800 mb-4 whitespace-pre-wrap">{{ post.content }}</p>

    <div class="flex items-center justify-between pt-4 border-t border-gray-100">
      <button
        class="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors"
        :class="{ 'text-red-500': post.isLiked }"
        @click="handleLike"
      >
        <HeartIcon v-if="!post.isLiked" class="w-5 h-5" />
        <HeartFilledIcon v-else class="w-5 h-5" />
        <span>{{ post._count.likes }}</span>
      </button>

      <NuxtLink
        :to="`/post/${post.id}`"
        class="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
      >
        <ChatBubbleLeftIcon class="w-5 h-5" />
        <span>{{ post._count.comments }}</span>
      </NuxtLink>

      <button
        class="flex items-center space-x-2 text-gray-500 hover:text-yellow-500 transition-colors"
        :class="{ 'text-yellow-500': post.isFavorited }"
        @click="handleFavorite"
      >
        <StarIcon v-if="!post.isFavorited" class="w-5 h-5" />
        <StarFilledIcon v-else class="w-5 h-5" />
        <span>{{ post._count.favorites }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { HeartIcon, ChatBubbleLeftIcon, StarIcon } from '@heroicons/vue/24/outline';
import { HeartIcon as HeartFilledIcon, StarIcon as StarFilledIcon } from '@heroicons/vue/24/solid';
import { useAuth } from '../../composables/auth';
import { usePosts } from '../../composables/posts';

interface Post {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    nickname: string;
  };
  createdAt: string;
  isLiked: boolean;
  isFavorited: boolean;
  _count: {
    likes: number;
    comments: number;
    favorites: number;
  };
}

const post = defineProps<Post>();

const { isAuthenticated } = useAuth();
const { toggleLike, toggleFavorite } = usePosts();

const emit = defineEmits<{
  update: [];
}>();

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
};

const handleLike = async () => {
  if (!isAuthenticated.value) {
    toast('请先登录', { type: 'warning' });
    return;
  }

  try {
    await toggleLike(post.id);
    emit('update');
  } catch (e: any) {
    toast(e.message || '操作失败', { type: 'error' });
  }
};

const handleFavorite = async () => {
  if (!isAuthenticated.value) {
    toast('请先登录', { type: 'warning' });
    return;
  }

  try {
    await toggleFavorite(post.id);
    emit('update');
  } catch (e: any) {
    toast(e.message || '操作失败', { type: 'error' });
  }
};
</script>
