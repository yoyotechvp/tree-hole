import prisma from '../utils/prisma';
import { getCurrentUser } from '../utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;
    const userId = query.userId as string;
    const skip = (page - 1) * limit;

    const currentUser = await getCurrentUser(event);

    const whereClause = userId ? { authorId: userId } : {};

    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        author: {
          select: { id: true, username: true, nickname: true },
        },
        likes: currentUser ? { where: { userId: currentUser.userId } } : false,
        favorites: currentUser ? { where: { userId: currentUser.userId } } : false,
        _count: { select: { likes: true, comments: true, favorites: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.post.count({ where: whereClause });

    const formattedPosts = posts.map(post => ({
      ...post,
      isLiked: post.likes && post.likes.length > 0,
      isFavorited: post.favorites && post.favorites.length > 0,
      likes: undefined,
      favorites: undefined,
    }));

    return {
      posts: formattedPosts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error: any) {
    console.error('Error fetching posts:', error);
    throw createError({
      statusCode: 500,
      message: error.message || '获取帖子列表失败',
    });
  }
});
