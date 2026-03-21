import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "请先登录",
      }, { status: 401 });
    }

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: user.id,
        },
      },
    });

    if (existingFavorite) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "已经收藏过了",
      }, { status: 400 });
    }

    await prisma.favorite.create({
      data: {
        postId: id,
        userId: user.id,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    console.error("Favorite error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "收藏失败",
    }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "请先登录",
      }, { status: 401 });
    }

    await prisma.favorite.deleteMany({
      where: {
        postId: id,
        userId: user.id,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    console.error("Unfavorite error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "取消收藏失败",
    }, { status: 500 });
  }
}
