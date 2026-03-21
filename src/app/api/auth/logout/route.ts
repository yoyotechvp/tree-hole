import { NextResponse } from "next/server";
import { removeAuthCookie } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function POST() {
  try {
    await removeAuthCookie();
    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      error: "登出失败",
    }, { status: 500 });
  }
}
