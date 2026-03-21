"use client";

import { useState } from "react";
import Link from "next/link";

interface PostCardProps {
  id: string;
  content: string;
  createdAt: string | Date;
  likeCount: number;
  commentCount: number;
  isLiked?: boolean;
  isFavorited?: boolean;
  showActions?: boolean;
  onLike?: () => void;
  onUnlike?: () => void;
  onFavorite?: () => void;
  onUnfavorite?: () => void;
  isLoggedIn?: boolean;
  onRequireLogin?: () => void;
}

function formatTime(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  
  return d.toLocaleDateString("zh-CN");
}

export default function PostCard({
  id,
  content,
  createdAt,
  likeCount,
  commentCount,
  isLiked = false,
  isFavorited = false,
  showActions = true,
  onLike,
  onUnlike,
  onFavorite,
  onUnfavorite,
  isLoggedIn = false,
  onRequireLogin,
}: PostCardProps) {
  const [liked, setLiked] = useState(isLiked);
  const [favorited, setFavorited] = useState(isFavorited);
  const [likes, setLikes] = useState(likeCount);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    if (!isLoggedIn) {
      onRequireLogin?.();
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      if (liked) {
        const res = await fetch(`/api/posts/${id}/like`, { method: "DELETE" });
        if (res.ok) {
          setLiked(false);
          setLikes((l) => l - 1);
          onUnlike?.();
        }
      } else {
        const res = await fetch(`/api/posts/${id}/like`, { method: "POST" });
        if (res.ok) {
          setLiked(true);
          setLikes((l) => l + 1);
          onLike?.();
        }
      }
    } catch {
      console.error("Like action failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async () => {
    if (!isLoggedIn) {
      onRequireLogin?.();
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      if (favorited) {
        const res = await fetch(`/api/posts/${id}/favorite`, { method: "DELETE" });
        if (res.ok) {
          setFavorited(false);
          onUnfavorite?.();
        }
      } else {
        const res = await fetch(`/api/posts/${id}/favorite`, { method: "POST" });
        if (res.ok) {
          setFavorited(true);
          onFavorite?.();
        }
      }
    } catch {
      console.error("Favorite action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow">
      <p className="text-gray-800 whitespace-pre-wrap break-words mb-3">
        {content}
      </p>
      
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{formatTime(createdAt)}</span>
        
        {showActions && (
          <div className="flex items-center gap-4">
            <Link
              href={`/post/${id}`}
              className="flex items-center gap-1 hover:text-blue-600"
            >
              💬 {commentCount}
            </Link>
            
            <button
              onClick={handleLike}
              disabled={loading}
              className={`flex items-center gap-1 hover:text-red-500 ${
                liked ? "text-red-500" : ""
              }`}
            >
              {liked ? "❤️" : "🤍"} {likes}
            </button>
            
            <button
              onClick={handleFavorite}
              disabled={loading}
              className={`flex items-center gap-1 hover:text-yellow-500 ${
                favorited ? "text-yellow-500" : ""
              }`}
            >
              {favorited ? "⭐" : "☆"} 收藏
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
