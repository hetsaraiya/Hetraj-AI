# Groq Chat Interface (Next.js) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a beautiful Next.js chat web app that proxies all Groq API requests through SSR API routes — no API key ever touches the client.

**Architecture:** Next.js App Router with a `/api/chat` route that calls Groq's OpenAI-compatible endpoint server-side using the `groq-sdk`. The frontend streams responses via `fetch` to the SSR route. Deployed to Vercel with the API key stored as an environment variable.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, groq-sdk, Vercel

---

## Prerequisites / Notes

- Model to use: `meta-llama/llama-4-scout-17b-16e-instruct` (or configurable via env `GROQ_MODEL`, defaulting to this)
- Groq API key stored in `.env.local` as `GROQ_API_KEY` — never exposed to client
- Streaming responses from Groq forwarded to client via SSE/ReadableStream
- No auth needed — this is a personal wrapper
- Deploy target: Vercel (no special config needed beyond env vars)

---

### Task 1: Scaffold Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- Create: `.env.local` (gitignored, contains GROQ_API_KEY placeholder)
- Create: `.gitignore`

**Step 1: Bootstrap project**

Run inside `/home/het/Desktop/Hetraj-AI`:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

**Step 2: Install groq SDK**

```bash
npm install groq-sdk
```

**Step 3: Create `.env.local`**

```
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=meta-llama/llama-4-scout-17b-16e-instruct
```

**Step 4: Verify dev server starts**

```bash
npm run dev
```
Expected: Next.js dev server running on `http://localhost:3000`

**Step 5: Commit**

```bash
git init && git add . && git commit -m "feat: scaffold Next.js groq chat app"
```

---

### Task 2: SSR API route `/api/chat`

**Files:**
- Create: `src/app/api/chat/route.ts`

**Step 1: Write the streaming API route**

The route accepts POST with `{ messages: [{role, content}] }`, calls Groq via `groq-sdk` with streaming enabled, and pipes the stream back to the client as a `ReadableStream` with `text/event-stream` content type.

Key points:
- Import `Groq` from `groq-sdk`
- Read `GROQ_API_KEY` and `GROQ_MODEL` from `process.env` (server-only)
- Use `groq.chat.completions.create({ stream: true, ... })`
- Return a `new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } })`
- Handle errors with appropriate HTTP status codes (401 for missing key, 500 for Groq errors)

**Step 2: Test with curl**

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```
Expected: streaming text chunks arriving

**Step 3: Commit**

```bash
git add src/app/api/chat/route.ts && git commit -m "feat: add SSR streaming Groq API route"
```

---

### Task 3: Chat UI — types and state hook

**Files:**
- Create: `src/types/chat.ts`
- Create: `src/hooks/useChat.ts`

**Step 1: Define types**

`src/types/chat.ts` — export `Message` type with `id: string`, `role: 'user' | 'assistant'`, `content: string`, `createdAt: Date`

**Step 2: Write `useChat` hook**

`src/hooks/useChat.ts` — manages:
- `messages: Message[]` state
- `isLoading: boolean` state
- `sendMessage(content: string): Promise<void>` — POSTs to `/api/chat`, reads the streaming response chunk by chunk, appends to an assistant message in real-time
- `clearMessages()` — resets to empty

The streaming read loop: read from `response.body` reader, decode UTF-8, split on `\n`, parse SSE `data:` lines, accumulate content into the last assistant message.

**Step 3: Commit**

```bash
git add src/types/chat.ts src/hooks/useChat.ts && git commit -m "feat: add chat types and useChat streaming hook"
```

---

### Task 4: Chat UI components

**Files:**
- Create: `src/components/ChatMessage.tsx`
- Create: `src/components/ChatInput.tsx`
- Create: `src/components/ChatWindow.tsx`

**Step 1: `ChatMessage.tsx`**

Renders a single message bubble. User messages right-aligned with a blue/indigo background. Assistant messages left-aligned with a dark gray background. Show a blinking cursor while streaming (detect via a `isStreaming` prop). Support markdown-like code blocks styled with `font-mono`.

**Step 2: `ChatInput.tsx`**

Textarea that auto-grows, sends on Enter (Shift+Enter for newline), has a send button. Disabled while `isLoading`. Shows character count optionally.

**Step 3: `ChatWindow.tsx`**

Combines the message list (auto-scrolls to bottom on new messages with `useEffect` + ref) and the input. Shows an empty state with a centered Groq logo/text when no messages. Has a "Clear" button in the header.

**Step 4: Commit**

```bash
git add src/components/ && git commit -m "feat: add chat UI components"
```

---

### Task 5: Main page and layout

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

**Step 1: Update `layout.tsx`**

Set `metadata` title to "Hetraj AI" and description. Use Inter font. Dark background (`bg-gray-950`) globally.

**Step 2: Update `globals.css`**

Add custom scrollbar styles, smooth scrolling, and any base Tailwind overrides. Dark theme as default.

**Step 3: Update `page.tsx`**

Renders `<ChatWindow />` full-screen. The page is a client boundary (`'use client'`). Wire up `useChat` hook here and pass props down.

**Step 4: Check in browser**

Visit `http://localhost:3000` — should see a dark chat interface with empty state. Type a message, send it, see streaming response appear.

**Step 5: Commit**

```bash
git add src/app/ && git commit -m "feat: complete chat UI and main page"
```

---

### Task 6: Model selector + settings panel (optional but nice)

**Files:**
- Create: `src/components/ModelSelector.tsx`
- Modify: `src/app/api/chat/route.ts` (accept `model` in body)
- Modify: `src/hooks/useChat.ts` (pass `model` in POST body)

**Step 1: Model selector component**

Dropdown with popular Groq models:
- `meta-llama/llama-4-scout-17b-16e-instruct`
- `llama-3.3-70b-versatile`
- `mixtral-8x7b-32768`
- `gemma2-9b-it`

**Step 2: Wire up**

API route reads `model` from request body (falls back to `GROQ_MODEL` env var). Hook sends selected model in POST.

**Step 3: Commit**

```bash
git add src/components/ModelSelector.tsx src/app/api/ src/hooks/ && git commit -m "feat: add model selector"
```

---

### Task 7: Vercel deployment setup

**Files:**
- Create: `vercel.json` (optional, only if needed for route config)
- Review: `.gitignore` ensures `.env.local` is excluded

**Step 1: Initialize git and push to GitHub**

```bash
git remote add origin <your-github-repo>
git push -u origin main
```

**Step 2: Deploy to Vercel**

- Go to vercel.com → Import project from GitHub
- Add environment variable: `GROQ_API_KEY=<real key>`
- Add `GROQ_MODEL=meta-llama/llama-4-scout-17b-16e-instruct`
- Deploy

**Step 3: Verify**

Visit the Vercel URL and send a message — confirm streaming works, no API key in browser network tab.

---

## Summary of File Tree

```
src/
  app/
    api/
      chat/
        route.ts          ← SSR Groq proxy (streaming)
    globals.css
    layout.tsx
    page.tsx              ← 'use client', renders ChatWindow
  components/
    ChatMessage.tsx
    ChatInput.tsx
    ChatWindow.tsx
    ModelSelector.tsx
  hooks/
    useChat.ts            ← streaming fetch + state management
  types/
    chat.ts
.env.local                ← GROQ_API_KEY (gitignored)
```
