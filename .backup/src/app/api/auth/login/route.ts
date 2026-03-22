import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword, createSession, setAuthCookie } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "用户名和密码都是必填的",
      }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "用户名或密码错误",
      }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: "用户名或密码错误",
      }, { status: 401 });
    }

    const token = await createSession(user.id);
    await setAuthCookie(token);

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "登录失败，请稍后重试",
    }, { status: 500 });
  }
}
