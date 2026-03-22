import { getCurrentUser } from '~/server/utils/auth';
import type { ApiResponse, User } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const user = await getCurrentUser(event);

    return {
      success: true,
      data: user,
    } as ApiResponse<User | null>;
  } catch (error) {
    console.error('Get current user error:', error);
    return {
      success: false,
      error: '获取用户信息失败',
    } as ApiResponse;
  }
});
