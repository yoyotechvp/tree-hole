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

    const likes = await prisma.like.findMany({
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

    const items = likes.map((like) => ({
      id: like.post.id,
      content: like.post.content,
      createdAt: like.post.createdAt,
      likeCount: like.post._count.likes,
      commentCount: like.post._count.comments,
      isLiked: like.post.likes.length > 0,
      isFavorited: like.post.favorites.length > 0,
    }));

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Get liked posts error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取失败",
    }, { status: 500 });
  }
}
