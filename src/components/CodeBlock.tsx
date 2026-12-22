import React, { useState, useEffect } from 'react';
import { Check, Copy } from 'lucide-react';
import Prism from 'prismjs';

// Load common language grammars safely
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-yaml';

interface CodeBlockProps {
  language?: string;
  code: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language = 'text', code }) => {
  const [copied, setCopied] = useState(false);
  const [highlightedCode, setHighlightedCode] = useState('');

  const cleanLang = (language || '').toLowerCase().trim();
  const displayLang = cleanLang || 'code';

  useEffect(() => {
    try {
      const grammar = Prism.languages[cleanLang] || Prism.languages.javascript || Prism.languages.markup;
      if (grammar) {
        setHighlightedCode(Prism.highlight(code, grammar, cleanLang));
      } else {
        setHighlightedCode(code);
      }
    } catch {
      setHighlightedCode(code);
    }
  }, [code, cleanLang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code: ', err);
    }
  };

  const lineCount = code.split('\n').length;

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-[#ded8cf] dark:border-[#383630] bg-[#22211f] text-[#ece8e1] shadow-sm">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#34322d] bg-[#1a1917] text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[#a8a398] font-medium tracking-wide lowercase">
            {displayLang}
          </span>
          <span className="text-[#5f5b53]">·</span>
          <span className="text-[#78746b] font-mono text-[11px]">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>
        <button
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors bg-[#292824] hover:bg-[#36342f] text-[#d6d2c7] active:scale-95"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#59ba73]" />
              <span className="text-[#59ba73]">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#a8a398]" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body */}
      <div className="relative overflow-x-auto p-4 text-[13px] font-mono leading-relaxed selection:bg-[#4d3a2b]">
        {highlightedCode ? (
          <pre className="m-0 p-0 font-mono bg-transparent">
            <code
              className={`language-${cleanLang} font-mono`}
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </pre>
        ) : (
          <pre className="m-0 p-0 font-mono bg-transparent">
            <code className="font-mono">{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
};
