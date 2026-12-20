import type { HistoryEntry } from './comparison';
import { KIND_LABELS } from './types';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildReportHtml(entry: HistoryEntry): string {
  const date = new Date(entry.createdAt).toLocaleString();
  const rows = entry.changes
    .map((c, i) => {
      const impact = entry.impacts[i];
      const before = c.before ? escapeHtml(c.before) : '<em>(text added)</em>';
      const after = c.after ? escapeHtml(c.after) : '<em>(text removed)</em>';
      return `<tr>
  <td>${i + 1}</td>
  <td>${KIND_LABELS[c.kind]}</td>
  <td><span class="sev sev-${c.severity}">${c.severity}</span></td>
  <td>${before}</td>
  <td>${after}</td>
  <td>${impact ? escapeHtml(impact.whyItMatters || impact.whatChanged) : ''}</td>
  <td>${impact ? escapeHtml(impact.action) : ''}</td>
</tr>`;
    })
    .join('\n');

  const list = (items: string[]) =>
    items.length ? `<ul>${items.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ul>` : '<p>None.</p>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>ChangeLens AI Report — ${escapeHtml(entry.prevName)} vs ${escapeHtml(entry.newName)}</title>
<style>
  body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0d1b33; margin: 40px auto; max-width: 960px; padding: 0 20px; line-height: 1.55; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin-top: 32px; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; }
  .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
  .mode { display: inline-block; background: #eef6ff; color: #1455e1; border: 1px solid #bcdeff; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th { text-align: left; background: #0d1b33; color: #fff; padding: 8px 10px; }
  td { border-bottom: 1px solid #e2e8f0; padding: 8px 10px; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .sev { border-radius: 5px; padding: 2px 7px; font-size: 11px; font-weight: 700; text-transform: capitalize; }
  .sev-critical { background: #fee2e2; color: #9f1239; }
  .sev-important { background: #ffedd5; color: #9a3412; }
  .sev-moderate { background: #fef3c7; color: #92400e; }
  .sev-informational { background: #f1f5f9; color: #475569; }
  ul { padding-left: 20px; } li { margin: 4px 0; }
  .doc { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; white-space: pre-wrap; font-family: ui-monospace, Menlo, monospace; font-size: 12px; max-height: 320px; overflow: auto; }
  footer { margin-top: 36px; color: #94a3b8; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style>
</head>
<body>
<h1>ChangeLens AI — Comparison Report</h1>
<p class="meta">
  ${escapeHtml(entry.prevName)} vs ${escapeHtml(entry.newName)} &nbsp;·&nbsp; Generated ${escapeHtml(date)}
  &nbsp;·&nbsp; ${entry.changes.length} difference${entry.changes.length === 1 ? '' : 's'} detected
  &nbsp;·&nbsp; <span class="mode">${entry.usedAI ? 'Explanations generated with Gemini AI' : 'Demo mode — local analysis, no external AI used'}</span>
</p>

<h2>Summary</h2>
<p>${escapeHtml(entry.summary)}</p>

<h2>Detected Differences &amp; Impact</h2>
<table>
<thead><tr><th>#</th><th>Type</th><th>Severity</th><th>Previous</th><th>New</th><th>Why it might matter</th><th>Suggested action</th></tr></thead>
<tbody>
${rows || '<tr><td colspan="7">No differences detected.</td></tr>'}
</tbody>
</table>

<h2>Recommended Next Steps</h2>
${list(entry.actions)}

<h2>Questions to Ask the Organization</h2>
${list(entry.questions)}

<h2>Dates to Remember</h2>
${list(entry.dates.length ? entry.dates : ['No specific dates were detected.'])}

<h2>Document — ${escapeHtml(entry.prevName)}</h2>
<div class="doc">${escapeHtml(entry.prevText)}</div>

<h2>Document — ${escapeHtml(entry.newName)}</h2>
<div class="doc">${escapeHtml(entry.newText)}</div>

<footer>
ChangeLens AI — Never miss what changed, what matters, or what you need to do next.<br>
This report is an automated comparison for general information only. It is not legal, financial, or professional advice.
</footer>
</body>
</html>`;
}

export function downloadReport(entry: HistoryEntry) {
  const html = buildReportHtml(entry);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `changelens-report-${new Date(entry.createdAt).toISOString().slice(0, 10)}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
