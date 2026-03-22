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

    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: user.id,
        },
      },
    });

    if (existingLike) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "已经点赞过了",
      }, { status: 400 });
    }

    await prisma.like.create({
      data: {
        postId: id,
        userId: user.id,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    console.error("Like error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "点赞失败",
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

    await prisma.like.deleteMany({
      where: {
        postId: id,
        userId: user.id,
      },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    console.error("Unlike error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "取消点赞失败",
    }, { status: 500 });
  }
}
