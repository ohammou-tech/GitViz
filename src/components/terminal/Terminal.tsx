import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useGitStore } from '../../store/gitStore';

export default function Terminal() {
  const [input, setInput] = useState('');
  const [histIdx, setHistIdx] = useState(-1);
  const outputLines = useGitStore(s => s.outputLines);
  const commandHistory = useGitStore(s => s.commandHistory);
  const executeCommand = useGitStore(s => s.executeCommand);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [outputLines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    executeCommand(input);
    setInput('');
    setHistIdx(-1);
  }, [input, executeCommand]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIdx = Math.min(histIdx + 1, commandHistory.length - 1);
      setHistIdx(newIdx);
      if (newIdx >= 0) setInput(commandHistory[commandHistory.length - 1 - newIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIdx = Math.max(histIdx - 1, -1);
      setHistIdx(newIdx);
      setInput(newIdx >= 0 ? commandHistory[commandHistory.length - 1 - newIdx] || '' : '');
    }
  }, [histIdx, commandHistory]);

  const getLineClass = (type: string) => {
    switch (type) {
      case 'input': return 'term-line term-input';
      case 'error': return 'term-line term-error';
      case 'success': return 'term-line term-success';
      case 'info': return 'term-line term-info';
      default: return 'term-line term-output';
    }
  };

  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-header">
        <div className="terminal-dots">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
        </div>
        <span className="terminal-title">GitViz Terminal</span>
      </div>
      <div className="terminal-output" ref={outputRef}>
        {outputLines.map(line => (
          <div key={line.id} className={getLineClass(line.type)}>
            {line.text.split('\n').map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        ))}
      </div>
      <form className="terminal-input-row" onSubmit={handleSubmit}>
        <span className="terminal-prompt">$</span>
        <input
          ref={inputRef}
          type="text"
          className="terminal-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoComplete="off"
          placeholder="Type a git command..."
        />
      </form>
    </div>
  );
}
