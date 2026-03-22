"use client";

import { useState, useEffect } from "react";
import type { Comment } from "@/types";

interface CommentListProps {
  postId: string;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
}

export default function CommentList({ postId, isLoggedIn, onRequireLogin }: CommentListProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async (cursorParam?: string) => {
    try {
      const url = cursorParam 
        ? `/api/posts/${postId}/comments?cursor=${cursorParam}`
        : `/api/posts/${postId}/comments`;
      
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (cursorParam) {
          setComments((prev) => [...prev, ...data.data.items]);
        } else {
          setComments(data.data.items);
        }
        setHasMore(data.data.hasMore);
        setCursor(data.data.nextCursor);
      }
    } catch {
      console.error("Failed to fetch comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }

    if (!newComment.trim()) return;

    setSubmitting(true);

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      const data = await res.json();

      if (data.success) {
        setComments((prev) => [...prev, data.data]);
        setNewComment("");
      }
    } catch {
      console.error("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (date: string | Date) => {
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
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500">加载中...</div>;
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={isLoggedIn ? "写下你的评论..." : "登录后可以评论"}
          disabled={!isLoggedIn || submitting}
          className="flex-1 px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          maxLength={500}
        />
        <button
          type="submit"
          disabled={!isLoggedIn || submitting || !newComment.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "发送中..." : "发送"}
        </button>
      </form>

      {comments.length === 0 ? (
        <p className="text-center text-gray-500 py-4">暂无评论，来抢沙发吧！</p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-blue-600">
                  {comment.author.nickname}
                </span>
                <span className="text-xs text-gray-400">
                  {formatTime(comment.createdAt)}
                </span>
              </div>
              <p className="text-gray-700">{comment.content}</p>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <button
          onClick={() => fetchComments(cursor ?? undefined)}
          className="w-full py-2 text-blue-600 hover:underline"
        >
          加载更多评论
        </button>
      )}
    </div>
  );
}
