import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { ApiResponse, Comment } from "@/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const comments = await prisma.comment.findMany({
      where: { postId: id },
      take: limit + 1,
      orderBy: { createdAt: "asc" },
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    });

    const hasMore = comments.length > limit;
    const items = comments.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: {
        items,
        nextCursor: hasMore ? items[items.length - 1].id : null,
        hasMore,
      },
    });
  } catch (error) {
    console.error("Get comments error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取评论失败",
    }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const authCheck = await fetch(new URL("/api/auth/me", request.url), {
      headers: request.headers,
    });
    const authData = await authCheck.json();
    
    if (!authData.success || !authData.data) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "请先登录",
      }, { status: 401 });
    }

    const user = authData.data;
    const { content } = await request.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "评论内容不能为空",
      }, { status: 400 });
    }

    if (content.length > 500) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "评论不能超过500个字符",
      }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "树洞不存在",
      }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        postId: id,
        authorId: user.id,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            nickname: true,
          },
        },
      },
    });

    return NextResponse.json<ApiResponse<Comment>>({
      success: true,
      data: comment,
    });
  } catch (error) {
    console.error("Create comment error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "评论失败，请稍后重试",
    }, { status: 500 });
  }
}
