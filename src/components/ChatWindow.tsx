"use client";

import { useRef, useEffect } from "react";
import { useChat } from "@/hooks/useChat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { ModelSelector } from "./ModelSelector";
import { AVAILABLE_MODELS } from "@/types/chat";

export function ChatWindow() {
  const {
    messages,
    isLoading,
    model,
    setModel,
    sendMessage,
    stopGeneration,
    clearMessages,
  } = useChat(AVAILABLE_MODELS[0].id);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-dvh bg-zinc-950">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <h1 className="text-lg font-semibold text-zinc-100">Hetraj AI</h1>
          </div>
          <div className="h-5 w-px bg-zinc-800" />
          <ModelSelector
            model={model}
            onModelChange={setModel}
            disabled={isLoading}
          />
        </div>
        <button
          onClick={clearMessages}
          disabled={messages.length === 0}
          className="text-xs text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors px-3 py-1.5 rounded-lg hover:bg-zinc-800/50"
        >
          Clear chat
        </button>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/20 flex items-center justify-center mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-xl">H</span>
              </div>
            </div>
            <h2 className="text-2xl font-semibold text-zinc-200 mb-2">
              Hetraj AI
            </h2>
            <p className="text-zinc-500 max-w-md text-sm leading-relaxed">
              Powered by Groq. Lightning-fast AI responses.
              <br />
              Start a conversation below.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              {[
                "Explain quantum computing",
                "Write a Python fibonacci",
                "What is machine learning?",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  className="text-xs text-zinc-400 border border-zinc-800 rounded-full px-4 py-2 hover:border-zinc-600 hover:text-zinc-300 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto py-6 px-4 space-y-4">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id}
                message={message}
                isStreaming={
                  isLoading &&
                  message.role === "assistant" &&
                  index === messages.length - 1
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        onStop={stopGeneration}
        isLoading={isLoading}
      />
    </div>
  );
}
