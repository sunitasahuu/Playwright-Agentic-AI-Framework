import { chromium } from '@playwright/test';
import { Buffer } from 'buffer';
import fs from 'fs';
import path from 'path';

const markdownPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.md');
const htmlPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.html');
const pdfPath = path.resolve('artifacts/docs/playwright-agentic-framework-guide.pdf');
const systemChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const markdown = fs.readFileSync(markdownPath, 'utf8');
const html = renderHtml(markdown);

fs.writeFileSync(htmlPath, html);

try {
  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: {
      top: '18mm',
      right: '15mm',
      bottom: '18mm',
      left: '15mm'
    }
  });
  await browser.close();
} catch (error) {
  console.warn(`Browser PDF rendering failed, using built-in PDF fallback: ${error.message}`);
  generateBasicPdf(markdown, pdfPath);
}

console.log(`Generated ${pdfPath}`);

async function launchBrowser() {
  if (fs.existsSync(systemChromePath)) {
    try {
      return await chromium.launch({
        headless: true,
        executablePath: systemChromePath
      });
    } catch (error) {
      console.warn(`System Chrome launch failed, falling back to bundled Chromium: ${error.message}`);
    }
  }

  return chromium.launch({ headless: true });
}

function renderHtml(source) {
  const body = markdownToHtml(source);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Playwright Agentic AI Framework Guide</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #17202a;
      --muted: #566573;
      --rule: #d5d8dc;
      --panel: #f7f9fa;
      --code: #f1f4f8;
      --accent: #1f6feb;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      font-size: 11.2pt;
      line-height: 1.48;
      background: #fff;
    }

    h1 {
      margin: 0 0 18px;
      padding-bottom: 12px;
      border-bottom: 2px solid var(--accent);
      color: #0b1f33;
      font-size: 28pt;
      line-height: 1.1;
    }

    h2 {
      break-after: avoid;
      margin: 26px 0 10px;
      color: #102a43;
      font-size: 17pt;
      line-height: 1.2;
    }

    h3 {
      break-after: avoid;
      margin: 18px 0 8px;
      font-size: 13pt;
    }

    p {
      margin: 8px 0;
    }

    ul {
      margin: 8px 0 12px 22px;
      padding: 0;
    }

    li {
      margin: 3px 0;
    }

    hr {
      border: 0;
      border-top: 1px solid var(--rule);
      margin: 18px 0;
    }

    code {
      border-radius: 4px;
      background: var(--code);
      padding: 1px 4px;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 9.6pt;
    }

    pre {
      break-inside: avoid;
      margin: 10px 0 14px;
      border: 1px solid #d8dee9;
      border-radius: 7px;
      background: var(--panel);
      padding: 12px;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 8.9pt;
      line-height: 1.38;
    }

    pre code {
      background: transparent;
      padding: 0;
      font-size: inherit;
    }

    strong {
      color: #0b1f33;
    }

    @page {
      size: A4;
    }
  </style>
</head>
<body>
${body}
</body>
</html>`;
}

function markdownToHtml(source) {
  const lines = source.split('\n');
  const html = [];
  let inCode = false;
  let codeLines = [];
  let inList = false;

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (line.startsWith('# ')) {
      closeList();
      html.push(`<h1>${inline(line.slice(2))}</h1>`);
      continue;
    }

    if (line.startsWith('## ')) {
      closeList();
      html.push(`<h2>${inline(line.slice(3))}</h2>`);
      continue;
    }

    if (line.startsWith('### ')) {
      closeList();
      html.push(`<h3>${inline(line.slice(4))}</h3>`);
      continue;
    }

    if (line.trim() === '---') {
      closeList();
      html.push('<hr />');
      continue;
    }

    if (line.startsWith('- ')) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${inline(line.slice(2))}</li>`);
      continue;
    }

    if (line.trim() === '') {
      closeList();
      continue;
    }

    closeList();
    html.push(`<p>${inline(line)}</p>`);
  }

  closeList();
  return html.join('\n');

  function closeList() {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  }
}

function inline(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateBasicPdf(source, outputPath) {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 42;
  const lineHeight = 13;
  const pages = [];
  let currentPage = [];
  let y = pageHeight - margin;
  let inCode = false;

  for (const rawLine of source.split('\n')) {
    if (rawLine.startsWith('```')) {
      inCode = !inCode;
      continue;
    }

    const parsed = parsePdfLine(rawLine, inCode);
    if (parsed.text === '' && !inCode) {
      y -= lineHeight * 0.5;
      continue;
    }

    for (const wrapped of wrapText(parsed.text, parsed.maxChars)) {
      if (y < margin) {
        pages.push(currentPage);
        currentPage = [];
        y = pageHeight - margin;
      }

      currentPage.push({ ...parsed, text: wrapped, x: margin, y });
      y -= parsed.lineHeight;
    }
  }

  if (currentPage.length > 0) pages.push(currentPage);
  writePdf(pages, outputPath, pageWidth, pageHeight);
}

function parsePdfLine(line, inCode) {
  if (inCode) {
    return {
      text: line,
      font: 'F3',
      size: 8,
      lineHeight: 10,
      maxChars: 95
    };
  }

  if (line.startsWith('# ')) {
    return { text: line.slice(2), font: 'F2', size: 22, lineHeight: 28, maxChars: 48 };
  }

  if (line.startsWith('## ')) {
    return { text: line.slice(3), font: 'F2', size: 16, lineHeight: 21, maxChars: 64 };
  }

  if (line.startsWith('### ')) {
    return { text: line.slice(4), font: 'F2', size: 12, lineHeight: 16, maxChars: 84 };
  }

  if (line.startsWith('- ')) {
    return { text: `- ${stripInlineMarkdown(line.slice(2))}`, font: 'F1', size: 10, lineHeight: 13, maxChars: 88 };
  }

  return { text: stripInlineMarkdown(line), font: 'F1', size: 10, lineHeight: 13, maxChars: 92 };
}

function stripInlineMarkdown(value) {
  return value.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}

function wrapText(text, maxChars) {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  const lines = [];
  let line = '';

  for (const word of words) {
    if ((line ? `${line} ${word}` : word).length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  if (line) lines.push(line);
  return lines;
}

function writePdf(pages, outputPath, pageWidth, pageHeight) {
  const objects = [];
  const pageRefs = [];

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(null);
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  for (const page of pages) {
    const content = renderPdfPage(page);
    const contentObjectNumber = objects.length + 2;
    const pageObjectNumber = objects.length + 1;
    pageRefs.push(`${pageObjectNumber} 0 R`);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjectNumber} 0 R >>`
    );
    objects.push(`<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}\nendstream`);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pages.length} >>`;

  const chunks = ['%PDF-1.4\n'];
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(chunks.join(''), 'utf8'));
    chunks.push(`${index + 1} 0 obj\n${object}\nendobj\n`);
  });

  const xrefOffset = Buffer.byteLength(chunks.join(''), 'utf8');
  chunks.push(`xref\n0 ${objects.length + 1}\n`);
  chunks.push('0000000000 65535 f \n');
  for (let index = 1; index < offsets.length; index += 1) {
    chunks.push(`${String(offsets[index]).padStart(10, '0')} 00000 n \n`);
  }
  chunks.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  fs.writeFileSync(outputPath, chunks.join(''));
}

function renderPdfPage(lines) {
  const commands = ['BT'];
  for (const line of lines) {
    commands.push(`/${line.font} ${line.size} Tf`);
    commands.push(`1 0 0 1 ${line.x} ${line.y} Tm`);
    commands.push(`(${escapePdfText(line.text)}) Tj`);
  }
  commands.push('ET');
  return commands.join('\n');
}

function escapePdfText(value) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
