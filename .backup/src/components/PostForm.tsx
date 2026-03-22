"use client";

import { useState } from "react";

interface PostFormProps {
  onSuccess: () => void;
  onRequireLogin: () => void;
  isLoggedIn: boolean;
}

export default function PostForm({ onSuccess, onRequireLogin, isLoggedIn }: PostFormProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }

    if (!content.trim()) {
      setError("内容不能为空");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || "发布失败");
        return;
      }

      setContent("");
      onSuccess();
    } catch {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={isLoggedIn ? "分享你的心声..." : "登录后可以发布树洞"}
        disabled={!isLoggedIn || loading}
        className="w-full h-24 p-3 border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        maxLength={1000}
      />
      
      <div className="flex justify-between items-center mt-3">
        <span className="text-sm text-gray-400">
          {content.length}/1000
        </span>
        
        {error && <span className="text-sm text-red-500">{error}</span>}
        
        <button
          type="submit"
          disabled={!isLoggedIn || loading || !content.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "发布中..." : "发布"}
        </button>
      </div>
    </form>
  );
}
