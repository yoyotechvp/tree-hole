import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "请先登录",
      }, { status: 401 });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        post: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
            likes: {
              where: { userId: user.id },
              select: { id: true },
            },
            favorites: {
              where: { userId: user.id },
              select: { id: true },
            },
          },
        },
      },
    });

    const items = favorites.map((fav) => ({
      id: fav.post.id,
      content: fav.post.content,
      createdAt: fav.post.createdAt,
      likeCount: fav.post._count.likes,
      commentCount: fav.post._count.comments,
      isLiked: fav.post.likes.length > 0,
      isFavorited: fav.post.favorites.length > 0,
    }));

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Get favorite posts error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取失败",
    }, { status: 500 });
  }
}
