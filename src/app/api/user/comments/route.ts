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

    const comments = await prisma.comment.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        content: true,
        createdAt: true,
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

    const postMap = new Map<string, {
      id: string;
      content: string;
      createdAt: Date;
      likeCount: number;
      commentCount: number;
      isLiked: boolean;
      isFavorited: boolean;
    }>();

    for (const comment of comments) {
      if (!postMap.has(comment.post.id)) {
        postMap.set(comment.post.id, {
          id: comment.post.id,
          content: comment.post.content,
          createdAt: comment.post.createdAt,
          likeCount: comment.post._count.likes,
          commentCount: comment.post._count.comments,
          isLiked: comment.post.likes.length > 0,
          isFavorited: comment.post.favorites.length > 0,
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: Array.from(postMap.values()),
    });
  } catch (error) {
    console.error("Get commented posts error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取失败",
    }, { status: 500 });
  }
}
