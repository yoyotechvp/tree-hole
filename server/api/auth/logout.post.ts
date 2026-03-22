import { removeAuthCookie } from '~/server/utils/auth';
import type { ApiResponse } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    await removeAuthCookie(event);
    return {
      success: true,
    } as ApiResponse;
  } catch (error) {
    console.error('Logout error:', error);
    return {
      success: false,
      error: '登出失败',
    } as ApiResponse;
  }
});
