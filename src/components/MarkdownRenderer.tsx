import { Check, Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { parseMarkdownBlocks, tokenizeInlineMarkdown } from '../lib/markdown.ts';

function highlightLine(line: string, language: string): ReactNode[] {
  const lang = language.toLowerCase();
  if (lang === 'powershell' || lang === 'ps1' || lang === 'bash' || lang === 'sh' || lang === 'shell') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#')) {
      return [<span key="c" className="text-slate-400 italic">{line}</span>];
    }
    const parts = line.split(/(\s+)/);
    return parts.map((part, idx) => {
      if (part.startsWith('-')) {
        return <span key={idx} className="text-cyan-300">{part}</span>;
      }
      if (/^(Set-ExecutionPolicy|Install-Script|Get-WindowsAutopilotInfo|Get-Content|ipconfig|ping|nslookup|tracert|cd|ls|cat|sudo|apt|npm|git)$/.test(part)) {
        return <span key={idx} className="text-sky-300 font-medium">{part}</span>;
      }
      if (/^["'].*["']$/.test(part) || /\.(csv|log|txt|json|com)$/.test(part)) {
        return <span key={idx} className="text-emerald-300">{part}</span>;
      }
      if (/^\d+(\.\d+)*$/.test(part)) {
        return <span key={idx} className="text-amber-300">{part}</span>;
      }
      return <span key={idx}>{part}</span>;
    });
  }

  // Generic token highlighting for JS/TS/SQL/JSON
  const regex = /(".*?"|'.*?'|`.*?`|\b(?:const|let|var|function|return|import|from|export|async|await|SELECT|FROM|WHERE|INSERT|UPDATE|CREATE|TABLE|VALUES|true|false|null)\b|\b\d+\b)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<span key={key++}>{line.slice(lastIndex, match.index)}</span>);
    }
    const token = match[0];
    if (/^["'`]/.test(token)) {
      nodes.push(<span key={key++} className="text-emerald-300">{token}</span>);
    } else if (/^\d+$/.test(token)) {
      nodes.push(<span key={key++} className="text-amber-300">{token}</span>);
    } else {
      nodes.push(<span key={key++} className="text-sky-300 font-medium">{token}</span>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < line.length) {
    nodes.push(<span key={key++}>{line.slice(lastIndex)}</span>);
  }
  return nodes;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-700/70 bg-[#0B1426] text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-700/70 bg-[#101D36] px-4 py-2 text-xs text-slate-300">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code block"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700/60 hover:text-white whitespace-nowrap"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-cyan-300" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed font-mono">
        <code>
          {code.split('\n').map((line, i) => (
            <div key={i} className="min-h-[1.4em]">
              {highlightLine(line, language)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  return tokenizeInlineMarkdown(text).map((tok, idx) => {
    switch (tok.type) {
      case 'bold':
        return (
          <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
            {tok.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic">
            {tok.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={idx}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-[#142B50] dark:bg-slate-800 dark:text-cyan-300"
          >
            {tok.value}
          </code>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={tok.href}
            target={tok.href.startsWith('http') ? '_blank' : undefined}
            rel={tok.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="font-medium text-[#2457A6] underline decoration-[#2457A6]/40 underline-offset-2 transition-colors hover:text-[#142B50] dark:text-cyan-300 dark:hover:text-cyan-200"
          >
            {tok.label}
          </a>
        );
      default:
        return <span key={idx}>{tok.value}</span>;
    }
  });
}

export function MarkdownRenderer({ content }: { content: string }) {
  const blocks = parseMarkdownBlocks(content);

  if (blocks.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No content to preview yet.</p>;
  }

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h1 key={idx} className="mt-6 text-2xl font-bold tracking-tight text-[#142B50] dark:text-white">
                  {renderInline(block.text)}
                </h1>
              );
            }
            if (block.level === 2) {
              return (
                <h2 key={idx} className="mt-6 text-xl font-bold tracking-tight text-[#142B50] dark:text-white">
                  {renderInline(block.text)}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={idx} className="mt-5 text-lg font-semibold text-[#142B50] dark:text-slate-100">
                  {renderInline(block.text)}
                </h3>
              );
            }
            return (
              <h4 key={idx} className="mt-4 text-base font-semibold text-[#142B50] dark:text-slate-100">
                {renderInline(block.text)}
              </h4>
            );
          }
          case 'paragraph':
            return (
              <p key={idx} className="max-w-[70ch]">
                {renderInline(block.text)}
              </p>
            );
          case 'code':
            return <CodeBlock key={idx} language={block.language} code={block.code} />;
          case 'blockquote':
            return (
              <blockquote
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm italic text-slate-700 dark:border-slate-700/80 dark:bg-[#0D182C] dark:text-slate-300"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case 'ul':
            return (
              <ul key={idx} className="list-disc space-y-1.5 pl-6 marker:text-[#2457A6] dark:marker:text-cyan-400">
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={idx} className="list-decimal space-y-1.5 pl-6 marker:font-medium marker:text-[#2457A6] dark:marker:text-cyan-400">
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          case 'hr':
            return <hr key={idx} className="my-6 border-slate-200 dark:border-slate-800" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
