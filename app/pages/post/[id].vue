<template>
  <div class="space-y-6">
    <NuxtLink to="/" class="inline-flex items-center text-blue-500 hover:text-blue-600 mb-4">
      ← 返回列表
    </NuxtLink>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>

    <div v-else-if="post" class="space-y-6">
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center space-x-3">
            <UAvatar :name="post.author.nickname" />
            <div>
              <p class="font-medium text-gray-900">{{ post.author.nickname }}</p>
              <p class="text-sm text-gray-500">{{ formatDate(post.createdAt) }}</p>
            </div>
          </div>
        </div>

        <p class="text-gray-800 whitespace-pre-wrap text-lg">{{ post.content }}</p>

        <div class="flex items-center justify-between pt-4 border-t border-gray-100 mt-6">
          <button
            class="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors"
            :class="{ 'text-red-500': post.isLiked }"
            @click="handleLike"
          >
            <HeartIcon v-if="!post.isLiked" class="w-6 h-6" />
            <HeartFilledIcon v-else class="w-6 h-6" />
            <span>{{ post._count.likes }}</span>
          </button>

          <div class="flex items-center space-x-2 text-gray-500">
            <ChatBubbleLeftIcon class="w-6 h-6" />
            <span>{{ post._count.comments }}</span>
          </div>

          <button
            class="flex items-center space-x-2 text-gray-500 hover:text-yellow-500 transition-colors"
            :class="{ 'text-yellow-500': post.isFavorited }"
            @click="handleFavorite"
          >
            <StarIcon v-if="!post.isFavorited" class="w-6 h-6" />
            <StarFilledIcon v-else class="w-6 h-6" />
            <span>{{ post._count.favorites }}</span>
          </button>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="font-medium text-gray-900 mb-4">评论 ({{ comments.length }})</h3>
        
        <div v-if="isAuthenticated" class="mb-6">
          <div class="flex space-x-3">
            <UAvatar :name="auth.user?.nickname" size="sm" />
            <div class="flex-1">
              <textarea
                v-model="newComment"
                class="w-full p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="写下你的评论..."
                rows="3"
              />
              <div class="flex justify-end mt-2">
                <UButton
                  @click="handleSubmitComment"
                  :disabled="!newComment.trim()"
                >
                  发表评论
                </UButton>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="mb-6 text-center py-4 bg-gray-50 rounded-lg">
          <p class="text-gray-500">登录后即可发表评论</p>
        </div>

        <div class="space-y-4">
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="flex space-x-3 pb-4 border-b border-gray-100"
          >
            <UAvatar :name="comment.author.nickname" size="sm" />
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="font-medium text-gray-900">{{ comment.author.nickname }}</span>
                <span class="text-sm text-gray-500">{{ formatDate(comment.createdAt) }}</span>
              </div>
              <p class="text-gray-700 mt-1">{{ comment.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-500">帖子不存在或已被删除</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { HeartIcon, ChatBubbleLeftIcon, StarIcon } from '@heroicons/vue/24/outline';
import { HeartIcon as HeartFilledIcon, StarIcon as StarFilledIcon } from '@heroicons/vue/24/solid';
import { useAuth } from '../../../composables/auth';
import { usePosts } from '../../../composables/posts';

const route = useRoute();
const postId = computed(() => route.params.id as string);

const { isAuthenticated, user } = useAuth();
const { getPost, toggleLike, toggleFavorite, getComments, createComment } = usePosts();

const post = ref<any>(null);
const comments = ref<any[]>([]);
const loading = ref(false);
const newComment = ref('');

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const loadPost = async () => {
  loading.value = true;
  try {
    post.value = await getPost(postId.value);
    const result = await getComments(postId.value);
    comments.value = result?.comments || [];
  } catch (e: any) {
    toast(e.message || '加载失败', { type: 'error' });
  } finally {
    loading.value = false;
  }
};

const handleLike = async () => {
  if (!isAuthenticated.value) {
    toast('请先登录', { type: 'warning' });
    return;
  }

  try {
    const result = await toggleLike(postId.value);
    if (post.value) {
      post.value.isLiked = result.liked;
      post.value._count.likes += result.liked ? 1 : -1;
    }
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
    const result = await toggleFavorite(postId.value);
    if (post.value) {
      post.value.isFavorited = result.favorited;
      post.value._count.favorites += result.favorited ? 1 : -1;
    }
  } catch (e: any) {
      toast(e.message || '操作失败', { type: 'error' });
  }
};

const handleSubmitComment = async () => {
  if (!newComment.value.trim()) return;

  try {
    const comment = await createComment(postId.value, newComment.value);
    if (comment) {
      comments.value.unshift(comment);
      newComment.value = '';
      if (post.value) {
        post.value._count.comments += 1;
      }
    }
    toast('评论成功', { type: 'success' });
  } catch (e: any) {
    toast(e.message || '评论失败', { type: 'error' });
  }
};

onMounted(() => {
  loadPost();
});
</script>
