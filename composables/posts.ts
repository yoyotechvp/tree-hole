export const usePosts = () => {
  const posts = useState<any[]>('posts', () => []);
  const total = useState<number>('posts_total', () => 0);
  const loading = useState<boolean>('posts_loading', () => false);

  const fetchPosts = async (page = 1, limit = 10, userId?: string) => {
    loading.value = true;
    try {
      const { data, error } = await useFetch('/api/posts', {
        query: { page, limit, userId },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '获取帖子失败');
      }

      posts.value = data.value?.posts || [];
      total.value = data.value?.total || 0;
      return data.value;
    } catch (error: any) {
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const createPost = async (content: string) => {
    try {
      const { data, error } = await useFetch('/api/posts', {
        method: 'POST',
        body: { content },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '发布帖子失败');
      }

      return data.value?.post;
    } catch (error: any) {
      throw error;
    }
  };

  const getPost = async (id: string) => {
    try {
      const { data, error } = await useFetch(`/api/posts/${id}`);

      if (error.value) {
        throw new Error(error.value.data?.message || '获取帖子失败');
      }

      return data.value?.post;
    } catch (error: any) {
      throw error;
    }
  };

  const toggleLike = async (postId: string) => {
    try {
      const { data, error } = await useFetch(`/api/posts/${postId}/like`, {
        method: 'POST',
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '操作失败');
      }

      return data.value;
    } catch (error: any) {
      throw error;
    }
  };

  const toggleFavorite = async (postId: string) => {
    try {
      const { data, error } = await useFetch(`/api/posts/${postId}/favorite`, {
        method: 'POST',
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '操作失败');
      }

      return data.value;
    } catch (error: any) {
      throw error;
    }
  };

  const getComments = async (postId: string, page = 1, limit = 20) => {
    try {
      const { data, error } = await useFetch(`/api/posts/${postId}/comments`, {
        query: { page, limit },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '获取评论失败');
      }

      return data.value;
    } catch (error: any) {
      throw error;
    }
  };

  const createComment = async (postId: string, content: string) => {
    try {
      const { data, error } = await useFetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: { content },
      });

      if (error.value) {
        throw new Error(error.value.data?.message || '发布评论失败');
      }

      return data.value?.comment;
    } catch (error: any) {
      throw error;
    }
  };

  return {
    posts,
    total,
    loading,
    fetchPosts,
    createPost,
    getPost,
    toggleLike,
    toggleFavorite,
    getComments,
    createComment,
  };
};
