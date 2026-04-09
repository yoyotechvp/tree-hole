import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "请先登录",
      }, { status: 401 });
    }

    const { content } = await request.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "内容不能为空",
      }, { status: 400 });
    }

    if (content.length > 1000) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "内容不能超过1000个字符",
      }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        authorId: user.id,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Create post error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "发布失败，请稍后重试",
    }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const userId = searchParams.get("userId");

    const user = await getCurrentUser();

    const where = userId ? { authorId: userId } : {};

    const posts = await prisma.post.findMany({
      where,
      take: limit + 1,
      orderBy: { createdAt: "desc" },
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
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

    const hasMore = posts.length > limit;
    const items = posts.slice(0, limit).map((post) => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      authorId: post.authorId,
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      isLiked: user ? (post.likes as { id: string }[]).length > 0 : false,
      isFavorited: user ? (post.favorites as { id: string }[]).length > 0 : false,
    }));

    return NextResponse.json({
      success: true,
      data: {
        items,
        nextCursor: hasMore ? items[items.length - 1].id : null,
        hasMore,
      },
    });
  } catch (error) {
    console.error("Get posts error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取失败，请稍后重试",
    }, { status: 500 });
  }
}
