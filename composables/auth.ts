export const useAuth = () => {
  const user = useState<any>('auth_user', () => null);
  const isAuthenticated = computed(() => !!user.value);

  const login = async (username: string, password: string) => {
    try {
      const { data, error } = await useFetch('/api/auth/login', {
        method: 'POST',
        body: { username, password },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '登录失败');
      }

      user.value = data.value?.user;
      return data.value;
    } catch (error: any) {
      throw error;
    }
  };

  const register = async (username: string, password: string, nickname?: string) => {
    try {
      const { data, error } = await useFetch('/api/auth/register', {
        method: 'POST',
        body: { username, password, nickname },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '注册失败');
      }

      return data.value;
    } catch (error: any) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await useFetch('/api/auth/logout', { method: 'POST' });
      user.value = null;
    } catch (error: any) {
      throw error;
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const { data, error } = await useFetch('/api/auth/me');
      
      if (error.value) {
        user.value = null;
        return null;
      }

      user.value = data.value?.user;
      return data.value?.user;
    } catch {
      user.value = null;
      return null;
    }
  };

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    fetchCurrentUser,
  };
};
