"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PostCard from "@/components/PostCard";
import type { Post, User } from "@/types";

type Tab = "posts" | "comments" | "likes" | "favorites";

export default function UserPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        
        if (!data.success || !data.data) {
          router.push("/");
          return;
        }
        
        setUser(data.data);
      } catch {
        router.push("/");
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUser();
  }, [router]);

  useEffect(() => {
    if (loadingUser || !user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const endpoints: Record<Tab, string> = {
          posts: "/api/user/posts",
          comments: "/api/user/comments",
          likes: "/api/user/likes",
          favorites: "/api/user/favorites",
        };

        const res = await fetch(endpoints[activeTab]);
        const data = await res.json();

        if (data.success) {
          setPosts(data.data);
        }
      } catch {
        console.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, user, loadingUser]);

  if (loadingUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center py-8 text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "posts", label: "我的发布" },
    { key: "comments", label: "我评论的" },
    { key: "likes", label: "我点赞的" },
    { key: "favorites", label: "我收藏的" },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <h1 className="text-2xl font-bold">{user.nickname}</h1>
        <p className="text-gray-500 mt-1">@{user.username}</p>
        <p className="text-gray-400 text-sm mt-2">
          加入于 {new Date(user.createdAt).toLocaleDateString("zh-CN")}
        </p>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md whitespace-nowrap ${
              activeTab === tab.key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          暂无内容
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              {...post}
              isLoggedIn={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
