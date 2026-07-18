import React, {useEffect, useState} from 'react';

const languageLabels = {
  sh: 'Shell',
  bash: 'Shell',
  swift: 'Swift',
  text: 'Text',
};

const keywordPatterns = {
  swift: /\b(import|struct|class|enum|protocol|extension|func|var|let|return|if|else|for|while|switch|case|default|private|public|internal|static|View|some|body)\b/y,
  sh: /\b(npm|swift|node|cd|run|install|build|test|npx)\b/y,
  bash: /\b(npm|swift|node|cd|run|install|build|test|npx)\b/y,
};

export function CodeBlock({children, language = 'text', className = ''}) {
  const normalizedLanguage = normalizeLanguage(language);
  const code = String(children ?? '');
  const [copyState, setCopyState] = useState('idle');

  useEffect(() => {
    if (copyState !== 'copied') {
      return undefined;
    }
    const timeout = window.setTimeout(() => setCopyState('idle'), 1600);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const copyCode = async () => {
    try {
      await copyText(code);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <pre className={`code-block ${className}`.trim()} data-language={languageLabels[normalizedLanguage] ?? normalizedLanguage.toUpperCase()}>
      <button
        type="button"
        className="code-copy-button"
        aria-label="Copy code"
        data-state={copyState}
        onClick={copyCode}
      >
        {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy'}
      </button>
      <code>{highlightCode(code, normalizedLanguage)}</code>
    </pre>
  );
}

function normalizeLanguage(language) {
  const value = String(language || 'text').trim().toLowerCase();
  if (value === 'shell' || value === 'zsh') return 'sh';
  return value || 'text';
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.top = '-1000px';
  textArea.style.left = '-1000px';
  document.body.append(textArea);
  textArea.select();

  try {
    if (!document.execCommand('copy')) {
      throw new Error('Copy command failed');
    }
  } finally {
    textArea.remove();
  }
}

function highlightCode(code, language) {
  const tokens = [];
  let index = 0;

  while (index < code.length) {
    const stringMatch = matchAt(code, index, /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y);
    if (stringMatch) {
      pushToken(tokens, 'string', stringMatch, index);
      index += stringMatch.length;
      continue;
    }

    const commentMatch = matchAt(code, index, language === 'swift' ? /\/\/[^\n]*/y : /#[^\n]*/y);
    if (commentMatch) {
      pushToken(tokens, 'comment', commentMatch, index);
      index += commentMatch.length;
      continue;
    }

    const numberMatch = matchAt(code, index, /\b\d+(?:\.\d+)?\b/y);
    if (numberMatch) {
      pushToken(tokens, 'number', numberMatch, index);
      index += numberMatch.length;
      continue;
    }

    const attributeMatch = language === 'swift' ? matchAt(code, index, /@[A-Za-z_][A-Za-z0-9_]*/y) : null;
    if (attributeMatch) {
      pushToken(tokens, 'attribute', attributeMatch, index);
      index += attributeMatch.length;
      continue;
    }

    const functionMatch = language === 'swift' ? matchAt(code, index, /\.[A-Za-z_][A-Za-z0-9_]*(?=\()/y) : null;
    if (functionMatch) {
      pushToken(tokens, 'property', functionMatch, index);
      index += functionMatch.length;
      continue;
    }

    const typeMatch = language === 'swift' ? matchAt(code, index, /\b[A-Z][A-Za-z0-9_]*(?=[(.<:]|\b)/y) : null;
    if (typeMatch) {
      pushToken(tokens, 'type', typeMatch, index);
      index += typeMatch.length;
      continue;
    }

    const keywordPattern = keywordPatterns[language];
    const keywordMatch = keywordPattern ? matchAt(code, index, keywordPattern) : null;
    if (keywordMatch) {
      pushToken(tokens, 'keyword', keywordMatch, index);
      index += keywordMatch.length;
      continue;
    }

    tokens.push(code[index]);
    index += 1;
  }

  return tokens;
}

function matchAt(code, index, pattern) {
  pattern.lastIndex = index;
  return pattern.exec(code)?.[0] ?? null;
}

function pushToken(tokens, type, value, index) {
  tokens.push(<span className={`token token-${type}`} key={`${type}-${index}`}>{value}</span>);
}
