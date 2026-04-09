import type { User } from '~/types'

export const useUser = () => {
  const { data, refresh, pending } = useFetch<{ success: boolean; data: User | null }>('/api/auth/me', {
    server: false,
  })
  
  const user = computed(() => data.value?.data || null)
  
  const isLoggedIn = computed(() => !!user.value)
  
  const refreshUser = async () => {
    await refresh()
  }
  
  return {
    user,
    isLoggedIn,
    refreshUser,
    pending
  }
}
