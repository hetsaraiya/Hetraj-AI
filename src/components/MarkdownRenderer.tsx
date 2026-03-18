"use client";

import { useState, useEffect, type ComponentPropsWithoutRef } from "react";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors px-2 py-1 rounded hover:bg-zinc-700/50"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  return (
    <div className="relative my-3 rounded-lg overflow-hidden border border-zinc-700/50">
      <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 border-b border-zinc-700/50">
        <span className="text-xs text-zinc-400 font-mono">{language}</span>
        <CopyButton text={code} />
      </div>
      <pre className="bg-[#18181b] p-4 overflow-x-auto">
        <code className="text-[0.8125rem] font-mono text-zinc-200 leading-relaxed">
          {code}
        </code>
      </pre>
    </div>
  );
}

type MarkdownComponents = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: React.ComponentType<any>;
};

const components: MarkdownComponents = {
  code({
    className,
    children,
    ...rest
  }: ComponentPropsWithoutRef<"code">) {
    const match = /language-(\w+)/.exec(className || "");
    const codeString = String(children).replace(/\n$/, "");

    if (match) {
      return <CodeBlock language={match[1]} code={codeString} />;
    }

    return (
      <code
        className="bg-zinc-700/60 text-zinc-200 px-1.5 py-0.5 rounded text-[0.8125rem] font-mono"
        {...rest}
      >
        {children}
      </code>
    );
  },
  p({ children }: { children?: React.ReactNode }) {
    return <p className="mb-3 last:mb-0">{children}</p>;
  },
  ul({ children }: { children?: React.ReactNode }) {
    return (
      <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>
    );
  },
  ol({ children }: { children?: React.ReactNode }) {
    return (
      <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>
    );
  },
  h1({ children }: { children?: React.ReactNode }) {
    return (
      <h1 className="text-xl font-bold mb-3 mt-4 first:mt-0">{children}</h1>
    );
  },
  h2({ children }: { children?: React.ReactNode }) {
    return (
      <h2 className="text-lg font-bold mb-2 mt-3 first:mt-0">{children}</h2>
    );
  },
  h3({ children }: { children?: React.ReactNode }) {
    return (
      <h3 className="text-base font-semibold mb-2 mt-3 first:mt-0">
        {children}
      </h3>
    );
  },
  blockquote({ children }: { children?: React.ReactNode }) {
    return (
      <blockquote className="border-l-2 border-indigo-500/50 pl-4 my-3 text-zinc-300 italic">
        {children}
      </blockquote>
    );
  },
  table({ children }: { children?: React.ReactNode }) {
    return (
      <div className="overflow-x-auto my-3">
        <table className="min-w-full border-collapse border border-zinc-700">
          {children}
        </table>
      </div>
    );
  },
  th({ children }: { children?: React.ReactNode }) {
    return (
      <th className="border border-zinc-700 px-3 py-2 bg-zinc-900 text-left text-xs font-semibold text-zinc-300">
        {children}
      </th>
    );
  },
  td({ children }: { children?: React.ReactNode }) {
    return (
      <td className="border border-zinc-700 px-3 py-2 text-xs text-zinc-300">
        {children}
      </td>
    );
  },
  a({ children, href }: { children?: React.ReactNode; href?: string }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
      >
        {children}
      </a>
    );
  },
  hr() {
    return <hr className="border-zinc-700 my-4" />;
  },
  strong({ children }: { children?: React.ReactNode }) {
    return (
      <strong className="font-semibold text-zinc-50">{children}</strong>
    );
  },
};

export function MarkdownRenderer({ content }: { content: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ReactMarkdown, setReactMarkdown] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [remarkGfm, setRemarkGfm] = useState<any>(null);

  useEffect(() => {
    Promise.all([import("react-markdown"), import("remark-gfm")]).then(
      ([md, gfm]) => {
        setReactMarkdown(() => md.default);
        setRemarkGfm(() => gfm.default);
      }
    );
  }, []);

  if (!ReactMarkdown) {
    return <p className="whitespace-pre-wrap">{content}</p>;
  }

  return (
    <ReactMarkdown
      remarkPlugins={remarkGfm ? [remarkGfm] : []}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}
