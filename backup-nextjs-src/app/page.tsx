"use client";

import { useState, useEffect, useCallback } from "react";
import PostCard from "@/components/PostCard";
import PostForm from "@/components/PostForm";
import AuthModal from "@/components/AuthModal";
import type { Post, User, PaginatedResponse } from "@/types";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.success ? data.data : null);
    } catch {
      setUser(null);
    }
  };

  const fetchPosts = useCallback(async (cursorParam?: string) => {
    try {
      const url = cursorParam 
        ? `/api/posts?cursor=${cursorParam}`
        : "/api/posts";
      
      const res = await fetch(url);
      const data: { success: boolean; data: PaginatedResponse<Post> } = await res.json();

      if (data.success) {
        if (cursorParam) {
          setPosts((prev) => [...prev, ...data.data.items]);
        } else {
          setPosts(data.data.items);
        }
        setHasMore(data.data.hasMore);
        setCursor(data.data.nextCursor);
      }
    } catch {
      console.error("Failed to fetch posts");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const checkNewPosts = useCallback(async () => {
    if (posts.length === 0) return;
    
    try {
      const res = await fetch(`/api/posts/new?lastPostId=${posts[0].id}`);
      const data = await res.json();
      
      if (data.success && data.data.hasNew) {
        setNewPostsCount(data.data.count);
      }
    } catch {
      console.error("Failed to check new posts");
    }
  }, [posts]);

  const loadNewPosts = async () => {
    setNewPostsCount(0);
    setLoading(true);
    await fetchPosts();
  };

  useEffect(() => {
    fetchUser();
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    const interval = setInterval(checkNewPosts, 30000);
    return () => clearInterval(interval);
  }, [checkNewPosts]);

  const handlePostSuccess = () => {
    fetchPosts();
  };

  const handleLoadMore = () => {
    if (cursor && !loadingMore) {
      setLoadingMore(true);
      fetchPosts(cursor);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center py-8 text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <PostForm
        onSuccess={handlePostSuccess}
        onRequireLogin={() => setShowAuthModal(true)}
        isLoggedIn={!!user}
      />

      {newPostsCount > 0 && (
        <button
          onClick={loadNewPosts}
          className="w-full my-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
        >
          有 {newPostsCount} 条新内容，点击加载
        </button>
      )}

      <div className="mt-6 space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            还没有树洞，来发布第一条吧！
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              {...post}
              isLoggedIn={!!user}
              onRequireLogin={() => setShowAuthModal(true)}
            />
          ))
        )}
      </div>

      {hasMore && (
        <div className="mt-6 text-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50"
          >
            {loadingMore ? "加载中..." : "加载更多"}
          </button>
        </div>
      )}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false);
          fetchUser();
        }}
      />
    </div>
  );
}
