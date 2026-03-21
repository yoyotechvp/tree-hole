import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    const post = await prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        content: true,
        createdAt: true,
        authorId: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: user ? {
          where: { userId: user.id },
          select: { id: true },
        } : false,
        favorites: user ? {
          where: { userId: user.id },
          select: { id: true },
        } : false,
      },
    });

    if (!post) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "树洞不存在",
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: post.id,
        content: post.content,
        createdAt: post.createdAt,
        authorId: post.authorId,
        likeCount: post._count.likes,
        commentCount: post._count.comments,
        isLiked: user ? (post.likes as { id: string }[]).length > 0 : false,
        isFavorited: user ? (post.favorites as { id: string }[]).length > 0 : false,
      },
    });
  } catch (error) {
    console.error("Get post error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取失败",
    }, { status: 500 });
  }
}
