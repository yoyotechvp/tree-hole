<template>
  <div class="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow">
    <p class="text-gray-800 whitespace-pre-wrap break-words mb-3">
      {{ content }}
    </p>

    <div class="flex items-center justify-between text-sm text-gray-500">
      <span>{{ formattedTime }}</span>

      <div v-if="showActions" class="flex items-center gap-4">
        <NuxtLink
          :to="`/post/${id}`"
          class="flex items-center gap-1 hover:text-blue-600"
        >
          💬 {{ commentCount }}
        </NuxtLink>

        <button
          :disabled="loading"
          class="flex items-center gap-1 hover:text-red-500"
          :class="{ 'text-red-500': liked }"
          @click="handleLike"
        >
          {{ liked ? '❤️' : '🤍' }} {{ likes }}
        </button>

        <button
          :disabled="loading"
          class="flex items-center gap-1 hover:text-yellow-500"
          :class="{ 'text-yellow-500': favorited }"
          @click="handleFavorite"
        >
          {{ favorited ? '⭐' : '☆' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  id: string
  content: string
  createdAt: string
  likeCount: number
  commentCount: number
  isLiked?: boolean
  isFavorited?: boolean
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLiked: false,
  isFavorited: false,
  showActions: true
})

const emit = defineEmits<{
  like: []
  unlike: []
  favorite: []
  unfavorite: []
  requireLogin: []
}>()

const { isLoggedIn } = useAuth()

const liked = ref(props.isLiked)
const favorited = ref(props.isFavorited)
const likes = ref(props.likeCount)
const loading = ref(false)

const formattedTime = computed(() => {
  const d = new Date(props.createdAt)
  const now = new Date()
  const diff = now.getTime() - d.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return d.toLocaleDateString('zh-CN')
})

const handleLike = async () => {
  if (!isLoggedIn.value) {
    emit('requireLogin')
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    if (liked.value) {
      await $fetch(`/api/posts/${props.id}/like`, { method: 'DELETE' })
      liked.value = false
      likes.value--
      emit('unlike')
    } else {
      await $fetch(`/api/posts/${props.id}/like`, { method: 'POST' })
      liked.value = true
      likes.value++
      emit('like')
    }
  } catch {
    console.error('Like action failed')
  } finally {
    loading.value = false
  }
}

const handleFavorite = async () => {
  if (!isLoggedIn.value) {
    emit('requireLogin')
    return
  }

  if (loading.value) return
  loading.value = true

  try {
    if (favorited.value) {
      await $fetch(`/api/posts/${props.id}/favorite`, { method: 'DELETE' })
      favorited.value = false
      emit('unfavorite')
    } else {
      await $fetch(`/api/posts/${props.id}/favorite`, { method: 'POST' })
      favorited.value = true
      emit('favorite')
    }
  } catch {
    console.error('Favorite action failed')
  } finally {
    loading.value = false
  }
}
</script>
