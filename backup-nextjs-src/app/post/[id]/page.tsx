"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import PostCard from "@/components/PostCard";
import CommentList from "@/components/CommentList";
import AuthModal from "@/components/AuthModal";
import type { Post, User } from "@/types";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;
  
  const [post, setPost] = useState<Post | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        setUser(data.success ? data.data : null);
      } catch {
        setUser(null);
      }
    };

    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${postId}`);
        const data = await res.json();

        if (data.success) {
          setPost(data.data);
        } else {
          router.push("/");
        }
      } catch {
        router.push("/");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
    fetchPost();
  }, [postId, router]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center py-8 text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 text-gray-600 hover:text-gray-800"
      >
        ← 返回
      </button>

      <PostCard
        {...post}
        showActions={false}
        isLoggedIn={!!user}
        onRequireLogin={() => setShowAuthModal(true)}
      />

      <div className="mt-6">
        <h2 className="text-lg font-bold mb-4">评论</h2>
        <CommentList
          postId={postId}
          isLoggedIn={!!user}
          onRequireLogin={() => setShowAuthModal(true)}
        />
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false);
          fetch("/api/auth/me")
            .then((res) => res.json())
            .then((data) => {
              if (data.success) setUser(data.data);
            });
        }}
      />
    </div>
  );
}
