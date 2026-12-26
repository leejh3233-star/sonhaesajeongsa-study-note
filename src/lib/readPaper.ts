import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

type Run = { x: number; y: number; width: number; h: number; text: string };
const pages = new WeakMap<PDFPageProxy, Promise<Run[]>>();

// 같은 쪽의 다음 문항을 열 때는 PDF의 글자를 다시 해석하지 않는다.
function pageRuns(page: PDFPageProxy) {
  const saved = pages.get(page);
  if (saved) return saved;
  const job = page.getTextContent({ disableNormalization: true }).then(({ items }) => {
    const runs: Run[] = [];
    const view = page.getViewport({ scale: 1 });
    for (const item of items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const [x, y] = view.convertToViewportPoint(item.transform[4], item.transform[5]);
      runs.push({ x, y, width: item.width, h: item.height, text: item.str });
    }
    return runs.sort((a, b) => a.y - b.y || a.x - b.x);
  });
  pages.set(page, job);
  job.catch(() => pages.delete(page));
  return job;
}

// 화면 두 단과 여러 쪽은 색인에 기록한 순서로 읽고, 한 단 안에서만 행을 합친다.
function linesForRect(runs: Run[], [, left, top, right, bottom]: number[]) {
  const lines: Run[][] = [];
  for (const run of runs) {
    const x = run.x + run.width / 2;
    const y = run.y - run.h * 0.35; // PDF 글자 위치는 기준선이므로 몸통 중심으로 판정
    if (x < left || x >= right || y < top || y >= bottom) continue;
    const last = lines.at(-1);
    if (last && run.y - last[0].y <= Math.max(2, 0.32 * last[0].h)) last.push(run);
    else lines.push([run]);
  }
  return lines.map(row => {
    row.sort((a, b) => a.x - b.x);
    let text = "";
    let prev: Run | undefined;
    for (const run of row) {
      if (prev) {
        // PDF.js가 합성한 공백 글자의 폭이 실제보다 큰 경우가 있어 잉크 사이 간격을 쓴다.
        const gap = run.x - prev.x - prev.width;
        const em = Math.max(run.h, prev.h);
        if (gap > em * 1.3) text += "　";
        else if (gap > em * 0.18) text += " ";
      }
      text += run.text;
      prev = run;
    }
    return { y: row[0].y, h: row[0].h, text: text.trim().replace(/[ \t]+/g, " ") };
  });
}

const paragraph = /^(?:[①-⑳ⓐ-ⓩ㉠-㉻※○◯●▶◆■□◇▪◎☞•․·【\[<〈]|[-*–]\s|(?:[가나다라마바사아자차카타파하ㄱ-ㅎ]|\d{1,2})[.)](?=[\s「『“(])|\(\s*(?:물음\s*)?[가나다라마바사아자차카타파하ㄱ-ㅎ0-9]{1,3}\s*\)|(?:물음|질문|자료|조건)\s*\d)/;
function lineSpace(end: string, start: string, source: string) {
  if (/[‘“(「『\[<]$/.test(end) || /^[,.:;!?%’”)」』\]>]/.test(start)) return "";
  if (/[0-9],$/.test(end) && /^\d{3}/.test(start)) return "";
  if (/^(?:에서|에게|으로|에는|이므로|이다|한다|하며|하여|다면|은|는|이|가|을|를|와|과|의|로|에|도|만|이나|하고|하는|한|할|된|될|된다|되지|하였을|적으로|적인)(?:\s|[.,?]|$)/.test(start)) return "";
  // 행 끝에서 잘린 단어는 같은 시험지에 붙여 쓴 용례가 있을 때 이어 읽는다.
  const left = end.match(/[가-힣]{1,2}$/)?.[0];
  const right = start.match(/^[가-힣]{1,2}/)?.[0];
  if (left && right && source.includes(left + (left.length === 1 ? right[0] : right))) return "";
  return " ";
}

/** 읽기용 보조 보기. 숫자나 수식을 온전히 얻을 수 없으면 원본 영역을 그대로 사용한다. */
export async function readPaper(
  doc: PDFDocumentProxy, rects: number[][], stage: number, number: number,
): Promise<string[]> {
  const result: string[] = [];
  let previous: ReturnType<typeof linesForRect>[number] | undefined;
  let source = "";
  for (const rect of rects) {
    const page = await doc.getPage(rect[0]);
    const runs = await pageRuns(page);
    const lines = linesForRect(runs, rect);
    if (!lines.length) return [];
    source += " " + runs.map(r => r.text).join(" ");
    for (const line of lines) {
      const text = line.text;
      if (/[\uE000-\uF8FF\uFFFD\u0000-\u0008\u000B-\u001F]/u.test(text)) return [];
      const split = !previous || paragraph.test(text) || text.includes("　") ||
        previous.text.includes("　") || (line === lines[0] ? text.startsWith(number + ".") :
          line.y - previous.y > 1.88 * Math.max(line.h, previous.h));
      if (split) result.push(text);
      else result[result.length - 1] += lineSpace(result[result.length - 1], text, source) + text;
      previous = line;
    }
  }
  if (!result.some(t => t.startsWith(number + "."))) return [];
  if (stage !== 1) return result;
  const paragraphs = result.flatMap(t => t.startsWith("④") ? [t] : t.split(/\s+(?=[②③④])/));
  const markers = paragraphs.filter(t => /^[①②③④]/.test(t)).map(t => t[0]);
  return markers.join("") === "①②③④" ? paragraphs : [];
}

// 검색 전용. 글자로 읽히지 않는 도형·기호는 경계로 남겨 서로 다른 단어가 합쳐지지 않게 한다.
// 이 텍스트를 문제 표시나 정답 판정에 사용하지 않는다.
export async function searchableLines(doc:PDFDocumentProxy,rects:number[][]){
 const out:string[]=[]
 for(const rect of rects){
  const runs=await pageRuns(await doc.getPage(rect[0]))
  for(const row of linesForRect(runs,rect)){
   const line=row.text.replace(/[\uE000-\uF8FF\uFFFD\u0000-\u001F]/gu,' … ').trim()
   if(line)out.push(line)
  }
 }
 return out.join(' ')
}
