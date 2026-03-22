import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json<ApiResponse<User>>({
        success: true,
        data: null as unknown as User,
      });
    }

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "获取用户信息失败",
    }, { status: 500 });
  }
}
