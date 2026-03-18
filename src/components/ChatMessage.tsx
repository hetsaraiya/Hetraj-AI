"use client";

import { Message } from "@/types/chat";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-indigo-600 text-white"
            : "bg-zinc-800 text-zinc-100 border border-zinc-700/50"
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs font-medium ${
              isUser ? "text-indigo-200" : "text-zinc-400"
            }`}
          >
            {isUser ? "You" : "AI"}
          </span>
        </div>
        <div className="text-sm leading-relaxed break-words">
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="markdown-body">
              <MarkdownRenderer content={message.content} />
            </div>
          )}
          {isStreaming && !message.content && (
            <span className="inline-flex gap-1 ml-1">
              <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
            </span>
          )}
          {isStreaming && message.content && (
            <span className="inline-block w-2 h-4 ml-0.5 bg-zinc-400 animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}
