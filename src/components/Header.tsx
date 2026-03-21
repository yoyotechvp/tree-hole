"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import AuthModal from "./AuthModal";
import type { User } from "@/types";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.success ? data.data : null);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/");
    } catch {
      console.error("Logout failed");
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    fetchUser();
    router.refresh();
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-blue-600">
            🌲 树洞
          </Link>

          <nav className="flex items-center gap-4">
            <Link 
              href="/" 
              className={`text-gray-600 hover:text-blue-600 ${pathname === "/" ? "text-blue-600 font-medium" : ""}`}
            >
              广场
            </Link>
            
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                >
                  <span className="font-medium">{user.nickname}</span>
                  <span className="text-gray-400">▼</span>
                </button>

                {showMenu && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border py-1 z-10">
                    <Link
                      href="/user"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowMenu(false)}
                    >
                      个人中心
                    </Link>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        handleLogout();
                      }}
                      className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                    >
                      登出
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                登录
              </button>
            )}
          </nav>
        </div>
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}
