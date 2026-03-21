"use client";

import { useState, useEffect } from "react";
import AuthForm from "./AuthForm";
import type { User } from "@/types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    if (isOpen) {
      setMode("login");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {mode === "login" ? "登录" : "注册"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <AuthForm
          mode={mode}
          onSuccess={onSuccess}
        />

        <div className="mt-4 text-center text-sm text-gray-600">
          {mode === "login" ? (
            <>
              还没有账号？
              <button
                onClick={() => setMode("register")}
                className="text-blue-600 hover:underline ml-1"
              >
                立即注册
              </button>
            </>
          ) : (
            <>
              已有账号？
              <button
                onClick={() => setMode("login")}
                className="text-blue-600 hover:underline ml-1"
              >
                立即登录
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
