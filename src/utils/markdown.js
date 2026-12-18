/**
 * Strictly linear O(n) Markdown-to-block parser.
 * Never uses backtracking while-loops and cleanly resolves parentheses
 * in image paths like ./Screenshots/Screenshot_(367).png across Vite BASE_URL.
 */
export function parseMarkdownBlocks(markdownText) {
  const lines = markdownText.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];

  let inFence = false;
  let fenceLang = '';
  let fenceBuffer = [];
  let listType = null;
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({
        type: listType,
        items: [...listItems],
      });
      listItems = [];
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushList();
      if (!inFence) {
        inFence = true;
        fenceLang = trimmed.slice(3).trim() || 'text';
        fenceBuffer = [];
      } else {
        blocks.push({
          type: 'code',
          lang: fenceLang,
          content: fenceBuffer.join('\n'),
        });
        inFence = false;
        fenceLang = '';
        fenceBuffer = [];
      }
      continue;
    }

    if (inFence) {
      fenceBuffer.push(line);
      continue;
    }

    if (trimmed === '') {
      flushList();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushList();
      blocks.push({ type: 'hr' });
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((.+)\)$/);
    if (imgMatch) {
      flushList();
      const rawSrc = imgMatch[2].trim();
      const normalizedSrc = rawSrc.startsWith('./')
        ? `${import.meta.env.BASE_URL}${rawSrc.slice(2)}`
        : rawSrc;
      blocks.push({
        type: 'image',
        alt: imgMatch[1] || 'Proof of concept screenshot',
        src: normalizedSrc,
        rawSrc,
      });
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushList();
      blocks.push({ type: 'h1', text: trimmed.slice(2).trim() });
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: trimmed.slice(3).trim() });
      continue;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();
    blocks.push({ type: 'p', text: trimmed });
  }

  flushList();
  if (inFence && fenceBuffer.length > 0) {
    blocks.push({
      type: 'code',
      lang: fenceLang,
      content: fenceBuffer.join('\n'),
    });
  }

  return blocks;
}

/**
 * Safely splits inline code (`...`), bold (**...**), and italic (*...*)
 * into plain tokens so React renders without dangerouslySetInnerHTML.
 */
export function tokenizeInline(text) {
  const tokens = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('`')) {
      tokens.push({ kind: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('**')) {
      tokens.push({ kind: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*')) {
      tokens.push({ kind: 'italic', value: raw.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    tokens.push({ kind: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

export function downloadMarkdownFile(filename, content) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}