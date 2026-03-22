import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, createSession, setAuthCookie } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

export async function POST(request: Request) {
  try {
    const { username, password, nickname } = await request.json();

    if (!username || !password || !nickname) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "所有字段都是必填的",
      }, { status: 400 });
    }

    if (username.length < 3 || username.length > 20) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "用户名长度需要在3-20个字符之间",
      }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "密码长度至少6个字符",
      }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "用户名已存在",
      }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        nickname,
      },
      select: { id: true, username: true, nickname: true, createdAt: true },
    });

    const token = await createSession(user.id);
    await setAuthCookie(token);

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "注册失败，请稍后重试",
    }, { status: 500 });
  }
}
