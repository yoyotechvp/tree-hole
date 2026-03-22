import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { ApiResponse } from "@/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lastPostId = searchParams.get("lastPostId");

    if (!lastPostId) {
      return NextResponse.json({
        success: true,
        data: { hasNew: false, count: 0 },
      });
    }

    const lastPost = await prisma.post.findUnique({
      where: { id: lastPostId },
      select: { createdAt: true },
    });

    if (!lastPost) {
      return NextResponse.json({
        success: true,
        data: { hasNew: false, count: 0 },
      });
    }

    const newPostsCount = await prisma.post.count({
      where: {
        createdAt: {
          gt: lastPost.createdAt,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        hasNew: newPostsCount > 0,
        count: newPostsCount,
      },
    });
  } catch (error) {
    console.error("Check new posts error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "检查失败",
    }, { status: 500 });
  }
}
