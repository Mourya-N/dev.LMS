import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronDown, Play, Sun, Moon,
  Plus, Minus, RotateCcw, Terminal, Cpu, Clock,
  CheckCircle, XCircle, AlertTriangle, Loader2, Code2
} from 'lucide-react';
import { practiceRun } from '../../../services/coding-labs/submissions';

// ─── Language Configuration ──────────────────────────────────────────────────

const LANGUAGES = [
  {
    id: 'PYTHON',
    label: 'Python 3',
    monacoLang: 'python',
    badge: 'py',
    color: '#3572A5',
    boilerplate: `# Python 3 — Practice IDE
# Write your code below and press Run

def main():
    print("Hello, World!")

main()
`,
  },
  {
    id: 'JAVA',
    label: 'Java',
    monacoLang: 'java',
    badge: 'java',
    color: '#b07219',
    boilerplate: `// Java — Practice IDE
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
`,
  },
  {
    id: 'CPP',
    label: 'C++',
    monacoLang: 'cpp',
    badge: 'cpp',
    color: '#f34b7d',
    boilerplate: `// C++ — Practice IDE
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
`,
  },
  {
    id: 'C',
    label: 'C',
    monacoLang: 'c',
    badge: 'c',
    color: '#555555',
    boilerplate: `// C — Practice IDE
#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}
`,
  },
  {
    id: 'JAVASCRIPT',
    label: 'JavaScript',
    monacoLang: 'javascript',
    badge: 'js',
    color: '#f1e05a',
    boilerplate: `// JavaScript (Node.js) — Practice IDE
console.log("Hello, World!");
`,
  },
  {
    id: 'TYPESCRIPT',
    label: 'TypeScript',
    monacoLang: 'typescript',
    badge: 'ts',
    color: '#2b7489',
    boilerplate: `// TypeScript — Practice IDE
const message: string = "Hello, World!";
console.log(message);
`,
  },
  {
    id: 'GO',
    label: 'Go',
    monacoLang: 'go',
    badge: 'go',
    color: '#00ADD8',
    boilerplate: `// Go — Practice IDE
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
`,
  },
  {
    id: 'RUST',
    label: 'Rust',
    monacoLang: 'rust',
    badge: 'rs',
    color: '#dea584',
    boilerplate: `// Rust — Practice IDE
fn main() {
    println!("Hello, World!");
}
`,
  },
  {
    id: 'SQL',
    label: 'SQL',
    monacoLang: 'sql',
    badge: 'sql',
    color: '#e38c00',
    boilerplate: `-- SQL — Practice IDE
SELECT 'Hello, World!' AS greeting;
`,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function LanguageBadge({ lang }) {
  return (
    <span
      className="inline-flex items-center justify-center text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded leading-none"
      style={{ background: `${lang.color}22`, color: lang.color, border: `1px solid ${lang.color}44` }}
    >
      {lang.badge}
    </span>
  );
}

function StatusBadge({ result }) {
  if (!result) return null;

  const isOk = result.status === 'Accepted' || (!result.error && result.output !== undefined);
  const isErr = !!result.error;

  if (isErr) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full">
        <XCircle className="w-3.5 h-3.5" />
        {result.status || 'Error'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
      <CheckCircle className="w-3.5 h-3.5" />
      {result.status || 'Success'}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function PracticeIDE() {
  const navigate = useNavigate();

  // Editor state
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].boilerplate);
  const [stdin, setStdin] = useState('');
  const [theme, setTheme] = useState('dark');
  const [fontSize, setFontSize] = useState(14);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('stdin'); // 'stdin' | 'output'

  const textareaRef = useRef(null);
  const dropdownRef = useRef(null);

  const isDark = theme === 'dark';
  const bgMain    = isDark ? '#1e1e2e' : '#ffffff';
  const bgPanel   = isDark ? '#2a2a3e' : '#f8fafc';
  const border    = isDark ? '#374151' : '#e2e8f0';
  const textPrim  = isDark ? '#e2e8f0' : '#1e293b';
  const textMuted = isDark ? '#94a3b8' : '#64748b';

  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  const handleLanguageSelect = useCallback((lang) => {
    setSelectedLang(lang);
    setCode(lang.boilerplate);
    setResult(null);
    setShowLangDropdown(false);
  }, []);

  const handleReset = useCallback(() => {
    setCode(selectedLang.boilerplate);
    setResult(null);
    setShowResetConfirm(false);
  }, [selectedLang]);

  const handleRun = async () => {
    if (isRunning) return;

    if (!code.trim()) {
      setResult({ error: 'Please write some code before clicking Run.', status: 'Empty' });
      setActiveTab('output');
      return;
    }

    try {
      setIsRunning(true);
      setResult(null);
      setActiveTab('output');

      const res = await practiceRun({
        code,
        language: selectedLang.id,
        stdin: stdin || undefined,
      });

      setResult(res.data || { status: 'Done' });
    } catch (err) {
      console.error('Practice run failed:', err);
      let msg;
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        msg = 'Request timed out. The judge server may be busy — please try again.';
      } else if (!err.response) {
        msg = 'Could not reach the server. Check your connection and try again.';
      } else {
        msg = err.response?.data?.message || 'Execution failed.';
      }
      setResult({ error: msg, status: 'Error' });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div
      className="flex flex-col"
      style={{
        height: '100vh',
        background: bgMain,
        color: textPrim,
        fontFamily: "'Inter', -apple-system, sans-serif",
        overflow: 'hidden',
      }}
    >
      {/* ── Top Bar ─────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-4 flex-shrink-0"
        style={{
          height: 52,
          background: bgPanel,
          borderBottom: `1px solid ${border}`,
        }}
      >
        {/* Left: Back + title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/student/coding-lab/labs')}
            className="flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-70 cursor-pointer"
            style={{ color: textMuted }}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <div className="w-px h-4" style={{ background: border }} />
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4" style={{ color: '#8b5cf6' }} />
            <span className="text-sm font-semibold" style={{ color: textPrim }}>
              Practice IDE
            </span>
          </div>
        </div>

        {/* Center: Language selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowLangDropdown(v => !v)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            style={{
              background: showLangDropdown ? (isDark ? '#374151' : '#f1f5f9') : 'transparent',
              border: `1px solid ${border}`,
              color: textPrim,
            }}
          >
            <LanguageBadge lang={selectedLang} />
            <span>{selectedLang.label}</span>
            <ChevronDown className="w-3.5 h-3.5" style={{ color: textMuted }} />
          </button>

          {showLangDropdown && (
            <div
              className="absolute top-full mt-1 left-0 rounded-xl shadow-xl z-50 py-1.5 min-w-48"
              style={{
                background: isDark ? '#1e293b' : '#ffffff',
                border: `1px solid ${border}`,
              }}
            >
              {LANGUAGES.map(lang => (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageSelect(lang)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-left transition-colors cursor-pointer"
                  style={{
                    color: textPrim,
                    background: selectedLang.id === lang.id
                      ? (isDark ? '#374151' : '#f1f5f9')
                      : 'transparent',
                  }}
                  onMouseEnter={e => {
                    if (selectedLang.id !== lang.id)
                      e.currentTarget.style.background = isDark ? '#2d3748' : '#f8fafc';
                  }}
                  onMouseLeave={e => {
                    if (selectedLang.id !== lang.id)
                      e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <LanguageBadge lang={lang} />
                  <span>{lang.label}</span>
                  {selectedLang.id === lang.id && (
                    <CheckCircle className="w-3.5 h-3.5 ml-auto" style={{ color: '#8b5cf6' }} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Tools + Run */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="p-1.5 rounded-lg transition-colors cursor-pointer"
            style={{ color: textMuted }}
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Font size */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setFontSize(f => Math.max(10, f - 2))}
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: textMuted }}
              title="Decrease font size"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-xs w-7 text-center" style={{ color: textMuted }}>{fontSize}</span>
            <button
              onClick={() => setFontSize(f => Math.min(24, f + 2))}
              className="p-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: textMuted }}
              title="Increase font size"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Reset */}
          <div className="relative">
            <button
              onClick={() => setShowResetConfirm(v => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              style={{ border: `1px solid ${border}`, color: textMuted }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            {showResetConfirm && (
              <div
                className="absolute top-full mt-2 right-0 rounded-xl shadow-xl z-50 p-4 w-56"
                style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}
              >
                <p className="text-sm text-slate-700 mb-3 font-medium">Reset to default template?</p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 text-xs bg-rose-500 text-white rounded-lg hover:bg-rose-600 font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Run button */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer active:scale-95"
            style={{
              background: isRunning ? '#6b7280' : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
              color: '#ffffff',
              opacity: isRunning ? 0.8 : 1,
              boxShadow: isRunning ? 'none' : '0 2px 8px rgba(139,92,246,0.4)',
            }}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running…
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Main Split: Editor | Panel ──────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Code Editor ─────────────────────────────────────────────── */}
        <div
          className="flex flex-col flex-1 overflow-hidden"
          style={{ borderRight: `1px solid ${border}` }}
        >
          {/* Editor area */}
          <div className="flex flex-1 overflow-auto" style={{ background: bgMain }}>
            {/* Line numbers */}
            <div
              className="select-none text-right py-4 pr-3 pl-4 flex-shrink-0"
              style={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
                fontSize: `${fontSize}px`,
                lineHeight: '1.6',
                color: isDark ? '#4b5563' : '#9ca3af',
                background: isDark ? '#1a1a2e' : '#f1f5f9',
                borderRight: `1px solid ${border}`,
                minWidth: 48,
              }}
            >
              {lineNumbers.map(n => <div key={n}>{n}</div>)}
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={code}
              onChange={e => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none focus:outline-none p-4 pl-3"
              style={{
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
                fontSize: `${fontSize}px`,
                lineHeight: '1.6',
                background: bgMain,
                color: textPrim,
                tabSize: 4,
              }}
              onKeyDown={e => {
                // Tab key inserts 4 spaces instead of focusing next element
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const start = e.target.selectionStart;
                  const end = e.target.selectionEnd;
                  const spaces = '    ';
                  const newVal = code.substring(0, start) + spaces + code.substring(end);
                  setCode(newVal);
                  // Restore cursor position
                  requestAnimationFrame(() => {
                    if (textareaRef.current) {
                      textareaRef.current.selectionStart = start + spaces.length;
                      textareaRef.current.selectionEnd = start + spaces.length;
                    }
                  });
                }
              }}
            />
          </div>
        </div>

        {/* ── Right Panel: Input / Output ──────────────────────────────── */}
        <div
          className="flex flex-col w-96 flex-shrink-0"
          style={{ background: bgPanel }}
        >
          {/* Panel Tabs */}
          <div
            className="flex items-center border-b flex-shrink-0"
            style={{ borderColor: border, background: bgPanel }}
          >
            {[
              { key: 'stdin', label: 'Input', icon: Terminal },
              { key: 'output', label: 'Output', icon: Cpu },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className="flex items-center gap-1.5 px-4 py-3 text-xs font-semibold relative transition-colors cursor-pointer"
                style={{
                  color: activeTab === key ? '#8b5cf6' : textMuted,
                  borderBottom: activeTab === key ? '2px solid #8b5cf6' : '2px solid transparent',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
                {key === 'output' && result && (
                  <span
                    className="w-1.5 h-1.5 rounded-full ml-0.5"
                    style={{ background: result.error ? '#ef4444' : '#10b981' }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4">

            {/* ── INPUT TAB ── */}
            {activeTab === 'stdin' && (
              <div className="space-y-3">
                <div>
                  <label
                    className="block text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: textMuted }}
                  >
                    Standard Input (stdin)
                  </label>
                  <textarea
                    value={stdin}
                    onChange={e => setStdin(e.target.value)}
                    placeholder="Enter input for your program here…&#10;(optional — leave blank if program takes no input)"
                    className="w-full resize-none focus:outline-none rounded-xl p-3 text-sm"
                    style={{
                      height: 200,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 13,
                      background: isDark ? '#111827' : '#ffffff',
                      color: textPrim,
                      border: `1px solid ${border}`,
                    }}
                  />
                </div>
                <div
                  className="rounded-xl p-3 text-xs"
                  style={{
                    background: isDark ? '#1e293b' : '#f1f5f9',
                    border: `1px solid ${border}`,
                    color: textMuted,
                  }}
                >
                  <p className="font-semibold mb-1">ℹ️ How to use</p>
                  <ul className="space-y-0.5 list-disc pl-4">
                    <li>Write any code in the editor</li>
                    <li>Provide stdin if your program reads input</li>
                    <li>Click <strong>Run</strong> to execute</li>
                    <li>Output appears in the Output tab</li>
                  </ul>
                </div>
              </div>
            )}

            {/* ── OUTPUT TAB ── */}
            {activeTab === 'output' && (
              <div className="space-y-4">
                {isRunning ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center animate-pulse"
                      style={{ background: '#8b5cf620' }}
                    >
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#8b5cf6' }} />
                    </div>
                    <p className="text-sm font-semibold" style={{ color: textMuted }}>
                      Executing code…
                    </p>
                    <p className="text-xs" style={{ color: textMuted }}>
                      This may take a few seconds
                    </p>
                  </div>
                ) : result ? (
                  <>
                    {/* Status row */}
                    <div className="flex items-center justify-between">
                      <StatusBadge result={result} />
                      <div className="flex items-center gap-3">
                        {result.runtimeMs != null && (
                          <span className="flex items-center gap-1 text-xs" style={{ color: textMuted }}>
                            <Clock className="w-3 h-3" />
                            {result.runtimeMs}ms
                          </span>
                        )}
                        {result.memoryKb != null && (
                          <span className="flex items-center gap-1 text-xs" style={{ color: textMuted }}>
                            <Cpu className="w-3 h-3" />
                            {result.memoryKb}KB
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Error output */}
                    {result.error && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5" style={{ color: '#ef4444' }}>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Error
                        </p>
                        <pre
                          className="rounded-xl p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap"
                          style={{
                            background: isDark ? '#450a0a' : '#fef2f2',
                            border: '1px solid #ef444440',
                            color: isDark ? '#fca5a5' : '#991b1b',
                          }}
                        >
                          {result.error}
                        </pre>
                      </div>
                    )}

                    {/* Stdout */}
                    {result.output !== undefined && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: textMuted }}>
                          Output
                        </p>
                        <pre
                          className="rounded-xl p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap min-h-16"
                          style={{
                            background: isDark ? '#0f1117' : '#f8fafc',
                            border: `1px solid ${border}`,
                            color: textPrim,
                          }}
                        >
                          {result.output || '(no stdout output)'}
                        </pre>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ background: '#8b5cf610', border: '1px solid #8b5cf620' }}
                    >
                      <Play className="w-5 h-5 ml-0.5" style={{ color: '#8b5cf6' }} />
                    </div>
                    <p className="text-sm font-semibold" style={{ color: textMuted }}>
                      Run your code to see output
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
