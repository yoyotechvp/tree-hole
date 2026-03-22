import type { User } from '~/types'

export const useAuth = () => {
  const user = useState<User | null>('user', () => null)
  const isLoggedIn = computed(() => !!user.value)

  const fetchUser = async () => {
    try {
      const res = await $fetch('/api/auth/me')
      user.value = res.data
    } catch {
      user.value = null
    }
  }

  const login = async (username: string, password: string) => {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { username, password }
    })
    user.value = res.data
    return res
  }

  const register = async (username: string, password: string, nickname: string) => {
    const res = await $fetch('/api/auth/register', {
      method: 'POST',
      body: { username, password, nickname }
    })
    user.value = res.data
    return res
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
  }

  return {
    user: readonly(user),
    isLoggedIn,
    fetchUser,
    login,
    register,
    logout
  }
}
