/* Reads an SQU transcript (the English "Academic Transcript" PDF from SIS) inside the browser. Nothing is uploaded. */

const CODE = /^([A-Z]{4})\s?(\d{4})$/;
const GRADE = /^(A-?|B[+-]?|C[+-]?|D\+?|F|FW|FSP|NP|NPW|P|W|I|IX|TC|IP|OP|REG|AU|WP|WF)$/;

// lines: array of strings, one per printed row, in reading order
export function parseTranscript(lines) {
  const out = { courses: [], term: "", cohort: null, gpa: null, id: false, arabic: false };
  let term = "";
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/STUDENT (?:NO|ID)\s*:?\s*\d+\s*\/\s*(\d{4})/i))) { out.cohort = +m[1]; out.id = true; continue; }
    if ((m = line.match(/^SEMESTER\s+(\d{4})\s+(FALL|SPRING|SUMMER)/i))) { term = `${m[2].toUpperCase()} ${m[1]}`; out.term = term; continue; }
    if ((m = line.match(/CUM\.?\s*GPA\s+(\d\.\d\d)/i))) { out.gpa = +m[1]; continue; }
    const t = line.split(" ");
    const cm = (t[0] + (CODE.test(t[0]) ? "" : t[1] || "")).match(CODE);
    if (!cm) continue;
    const code = cm[1] + cm[2];
    const rest = t.slice(CODE.test(t[0]) ? 1 : 2);
    // credits = the last plain number; grade = the token right after it (if any)
    let ci = -1;
    for (let i = rest.length - 1; i >= 0; i--) if (/^\d+(\.\d+)?$/.test(rest[i])) { ci = i; break; }
    if (ci < 0) continue;
    const title = rest.slice(0, ci).join(" ");
    const g = rest[ci + 1] && GRADE.test(rest[ci + 1]) ? rest[ci + 1] : "";
    out.courses.push({ code, title, cr: +rest[ci], grade: g, term, ue: /\(UE\)/.test(title) });
  }
  if (!out.courses.length && lines.some(l => /[؀-ۿﭐ-﻿]/.test(l))) out.arabic = true;
  return out;
}

// text rows from a PDF with pdf.js (loaded on demand)
export async function pdfLines(file) {
  const pdfjs = await import("./vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const lines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const { items } = await (await doc.getPage(p)).getTextContent();
    const rows = [];
    for (const it of items) {
      if (!it.str.trim()) continue;
      const y = it.transform[5], x = it.transform[4];
      let r = rows.find(r => Math.abs(r.y - y) < 3);
      if (!r) rows.push(r = { y, parts: [] });
      r.parts.push([x, it.str]);
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) lines.push(r.parts.sort((a, b) => a[0] - b[0]).map(p => p[1]).join(" "));
  }
  return lines;
}
