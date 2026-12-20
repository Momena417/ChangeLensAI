export const ACCEPTED_TYPES =
  '.txt,.md,.csv,.json,.html,.htm,.pdf,application/pdf,text/plain,text/markdown,text/csv,text/html,application/json';

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export interface ExtractResult {
  text: string;
  name: string;
}

function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.readAsText(file);
  });
}

async function readAsPdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  // Vite-compatible worker setup (works with the bundled .mjs build)
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const pages: string[] = [];
  const maxPages = Math.min(doc.numPages, 30);
  for (let p = 1; p <= maxPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    pages.push(pageText);
  }
  return pages.join('\n\n');
}

export async function extractText(file: File): Promise<ExtractResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`"${file.name}" is larger than 5 MB. Please paste the text instead.`);
  }
  const name = file.name;
  if (/\.pdf$/i.test(name) || file.type === 'application/pdf') {
    const text = await readAsPdf(file);
    if (!text.trim()) {
      throw new Error(
        `"${name}" looks like a scanned PDF (no selectable text). Please paste the text manually.`,
      );
    }
    return { text, name };
  }
  if (/\.(html?)$/i.test(name)) {
    const raw = await readAsText(file);
    const text = raw
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return { text, name };
  }
  const text = await readAsText(file);
  return { text, name };
}
