export default defineEventHandler(async (event) => {
  try {
    deleteCookie(event, 'auth_token');
    return { message: '已退出登录' };
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: '退出登录失败',
    });
  }
});
