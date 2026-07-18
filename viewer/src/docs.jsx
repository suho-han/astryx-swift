import React, {useEffect, useMemo, useState} from 'react';
import './landing.css';
import './styles.css';
import gettingStartedMarkdown from '../../docs/getting-started.md?raw';
import readmeMarkdown from '../../README.md?raw';
import {CodeBlock} from './code-highlight.jsx';
import {
  AttributionNotice,
  SharedHeader,
  docsPathFor,
  gettingStartedRawURL,
  gettingStartedURL,
  readmeRawURL,
  readmeURL,
} from './shared.jsx';

const documents = [
  {
    id: 'readme',
    title: 'README',
    description: 'Package overview, scope, install contract, and verification commands.',
    sourceURL: readmeURL,
    rawURL: readmeRawURL,
    bundledMarkdown: readmeMarkdown,
  },
  {
    id: 'getting-started',
    title: 'Getting started',
    description: 'SwiftPM install, theme activation, and first Astryft usage path.',
    sourceURL: gettingStartedURL,
    rawURL: gettingStartedRawURL,
    bundledMarkdown: gettingStartedMarkdown,
  },
];

function activeDocumentFromHash() {
  const hash = window.location.hash.replace(/^#/, '');
  return documents.some(document => document.id === hash) ? hash : documents[0].id;
}

export default function DocsPage({basePath = '/'} = {}) {
  const [activeDocumentID, setActiveDocumentID] = useState(activeDocumentFromHash);
  const documentStates = useMarkdownDocuments(documents);
  const activeDocument = documents.find(document => document.id === activeDocumentID) ?? documents[0];
  const activeState = documentStates[activeDocument.id] ?? {status: 'loading', markdown: ''};
  const renderedBlocks = useMemo(() => renderMarkdown(activeState.markdown), [activeState.markdown]);

  useEffect(() => {
    const updateActiveDocument = () => setActiveDocumentID(activeDocumentFromHash());
    window.addEventListener('hashchange', updateActiveDocument);
    window.addEventListener('popstate', updateActiveDocument);
    return () => {
      window.removeEventListener('hashchange', updateActiveDocument);
      window.removeEventListener('popstate', updateActiveDocument);
    };
  }, []);

  const selectDocument = documentID => {
    setActiveDocumentID(documentID);
    window.history.replaceState({}, '', docsPathFor(basePath, documentID));
  };

  return (
    <div className="landing-page docs-page">
      <a className="landing-skip-link" href="#docs-main">Skip to main content</a>
      <SharedHeader basePath={basePath} activeRoute="/docs" activeDocument={activeDocument.id} />

      <main id="docs-main" className="landing-main docs-main">
        <section className="landing-hero docs-hero" aria-labelledby="docs-title">
          <p className="landing-kicker">Package documentation</p>
          <h1 id="docs-title">Read Astryft package docs in one place.</h1>
          <p className="landing-summary">Getting started and README are rendered from markdown as tabs, so the package docs feel like part of the same landing experience.</p>
        </section>

        <section className="docs-shell" aria-label="Astryft package documents">
          <div className="docs-tabs" role="tablist" aria-label="Documentation pages">
            {documents.map(document => {
              const selected = document.id === activeDocument.id;
              return (
                <button
                  type="button"
                  id={`docs-tab-${document.id}`}
                  className="docs-tab"
                  key={document.id}
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`docs-panel-${document.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectDocument(document.id)}
                >
                  <span>{document.title}</span>
                  <small>{document.description}</small>
                </button>
              );
            })}
          </div>

          <article
            id={`docs-panel-${activeDocument.id}`}
            className="docs-panel"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={`docs-tab-${activeDocument.id}`}
          >
            <div className="docs-panel-header">
              <div>
                <p className="eyebrow">GitHub markdown source</p>
                <h2>{activeDocument.title}</h2>
              </div>
              <a href={activeDocument.sourceURL}>View source on GitHub</a>
            </div>

            {activeState.status === 'loading' ? (
              <div className="docs-message" role="status">Loading {activeDocument.title} from GitHub…</div>
            ) : null}

            {activeState.status === 'error' ? (
              <div className="docs-message docs-message-error" role="alert">
                GitHub markdown could not be loaded. Open the source link above to read {activeDocument.title}.
              </div>
            ) : null}

            {activeState.status === 'ready' ? (
              <div className="docs-markdown">{renderedBlocks}</div>
            ) : null}
          </article>
        </section>
      </main>

      <footer className="landing-footer docs-footer">
        <AttributionNotice />
      </footer>

    </div>
  );
}

function useMarkdownDocuments(markdownDocuments) {
  const [states, setStates] = useState(() => Object.fromEntries(
    markdownDocuments.map(document => [document.id, {status: 'ready', markdown: document.bundledMarkdown, error: null}])
  ));

  useEffect(() => {
    const controller = new AbortController();
    markdownDocuments.forEach(async document => {
      try {
        const response = await fetch(document.rawURL, {signal: controller.signal});
        if (!response.ok) {
          throw new Error(`GitHub returned ${response.status}`);
        }
        const markdown = await response.text();
        setStates(current => ({
          ...current,
          [document.id]: {status: 'ready', markdown, error: null},
        }));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setStates(current => ({
          ...current,
          [document.id]: {status: 'ready', markdown: document.bundledMarkdown, error},
        }));
      }
    });
    return () => controller.abort();
  }, [markdownDocuments]);

  return states;
}

function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(/^```([\w-]+)?\s*$/);
    if (fence) {
      const codeLines = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith('```')) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += index < lines.length ? 1 : 0;
      blocks.push(<CodeBlock className="docs-code" language={fence[1] ?? 'text'} key={`code-${index}`}>{codeLines.join('\n')}</CodeBlock>);
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const HeadingTag = `h${level + 1}`;
      blocks.push(<HeadingTag key={`heading-${index}`}>{parseInline(heading[2])}</HeadingTag>);
      index += 1;
      continue;
    }

    if (/^-\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^-\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^-\s+/, ''));
        index += 1;
      }
      blocks.push(<ul key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{parseInline(item)}</li>)}</ul>);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s+/, ''));
        index += 1;
      }
      blocks.push(<ol key={`ordered-list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{parseInline(item)}</li>)}</ol>);
      continue;
    }

    if (isTableStart(lines, index)) {
      const rows = [];
      rows.push(parseTableRow(lines[index]));
      index += 2;
      while (index < lines.length && /^\s*\|.+\|\s*$/.test(lines[index])) {
        rows.push(parseTableRow(lines[index]));
        index += 1;
      }
      blocks.push(renderTable(rows, `table-${index}`));
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines, index)) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(<p key={`paragraph-${index}`}>{parseInline(paragraph.join(' '))}</p>);
  }

  return blocks;
}

function isBlockStart(lines, index) {
  const line = lines[index];
  return /^```/.test(line) || /^(#{1,4})\s+/.test(line) || /^-\s+/.test(line) || /^\d+\.\s+/.test(line) || isTableStart(lines, index);
}

function isTableStart(lines, index) {
  return /^\s*\|.+\|\s*$/.test(lines[index] ?? '') && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1] ?? '');
}

function parseTableRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
}

function renderTable(rows, key) {
  const [headings, ...bodyRows] = rows;
  return (
    <div className="docs-table-wrap" key={key}>
      <table>
        <thead><tr>{headings.map((cell, index) => <th key={index}>{parseInline(cell)}</th>)}</tr></thead>
        <tbody>{bodyRows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{parseInline(cell)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function parseInline(text) {
  const parts = [];
  const pattern = /\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)|(!?)\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[7]) {
      parts.push(<code key={`code-${match.index}`}>{match[7]}</code>);
    } else if (match[8]) {
      parts.push(<strong key={`strong-${match.index}`}>{match[8]}</strong>);
    } else if (match[1] !== undefined) {
      parts.push(
        <a key={`badge-${match.index}`} href={match[3]}>
          <img className="docs-inline-image" src={match[2]} alt={match[1]} />
        </a>
      );
    } else if (match[4] === '!') {
      parts.push(<img className="docs-inline-image" key={`image-${match.index}`} src={match[6]} alt={match[5]} />);
    } else {
      parts.push(<a key={`link-${match.index}`} href={match[6]}>{match[5]}</a>);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}
