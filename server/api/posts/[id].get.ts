import prisma from '../../utils/prisma';
import { getCurrentUser } from '../../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id');
    const currentUser = await getCurrentUser(event);

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
        likes: currentUser ? { where: { userId: currentUser.userId } } : false,
        favorites: currentUser ? { where: { userId: currentUser.userId } } : false,
        _count: { select: { likes: true, comments: true, favorites: true } },
      },
    });

    if (!post) {
      throw createError({
        statusCode: 404,
        message: '帖子不存在',
      });
    }

    const formattedPost = {
      ...post,
      isLiked: post.likes && post.likes.length > 0,
      isFavorited: post.favorites && post.favorites.length > 0,
      likes: undefined,
      favorites: undefined,
    };

    return { post: formattedPost };
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || '获取帖子失败',
    });
  }
});
