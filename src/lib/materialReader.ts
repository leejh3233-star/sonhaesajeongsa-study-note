import type { PDFPageProxy } from "pdfjs-dist";
import { engine, regions } from "./paperReader";

const MB = 1024 * 1024;
const longEdge = 1800;
const maxPixels = 60_000_000;

// 원본 Blob은 그대로 두고, 사용자가 선택한 쪽이나 사진만 별도로 변환한다.
async function jpeg(width: number, height: number, paint: (canvas: HTMLCanvasElement) => void | Promise<void>) {
  const canvas = document.createElement("canvas");
  try {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    await paint(canvas);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(result => {
        if (result?.type === "image/jpeg" && result.size) resolve(result);
        else reject(Error("이미지를 만들지 못했어요. 다른 앱을 닫고 다시 시도해 주세요."));
      }, "image/jpeg", 0.9);
    });
  } finally {
    canvas.width = canvas.height = 1;
  }
}

// 등록 시험지의 크기 상한은 paperReader와 동일하다. 큰 스캔의 해시용 사본 생성을 피한다.
async function matchingSheet(data: ArrayBuffer) {
  if (data.byteLength > MB || !globalThis.crypto?.subtle) return;
  try {
    const hash = await crypto.subtle.digest("SHA-256", data);
    const sha = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    return Object.keys(regions).find(id => regions[id].sha === sha);
  } catch {
    // 해시 검증이 불가능한 기기에서는 등록 기출로 표시하지 않는다.
    return;
  }
}

async function pageText(page: PDFPageProxy) {
  // 원문의 줄바꿈과 ①, ② 같은 기호를 보존한다. 이미지로만 된 스캔은 빈 문자열이다.
  const { items } = await page.getTextContent({ disableNormalization: true });
  const parts: string[] = [];
  for (const item of items) {
    if (!("str" in item)) continue;
    parts.push(item.str);
    if (item.hasEOL) parts.push("\n");
  }
  return parts.join("").trim();
}

async function pageImage(page: PDFPageProxy) {
  const original = page.getViewport({ scale: 1 });
  const size = Math.max(original.width, original.height);
  if (!Number.isFinite(size) || size <= 0) throw Error("PDF의 페이지 크기를 확인할 수 없어요.");
  const viewport = page.getViewport({ scale: longEdge / size });
  return jpeg(viewport.width, viewport.height, canvas =>
    page.render({ canvas, viewport, background: "#fff" }).promise
  );
}

export async function openMaterialPdf(blob: Blob) {
  if (!blob.size || blob.size > 50 * MB) throw Error("빈 파일이 아닌 50MB 이하의 PDF를 선택해 주세요.");
  const pdf = await engine();
  // PDF.js가 버퍼를 워커로 넘기기 전에 대조한다. openSheet나 시험지 캐시는 쓰지 않는다.
  const data = await blob.arrayBuffer();
  const sheetId = await matchingSheet(data);
  const task = pdf.getDocument({
    data, isEvalSupported: false, useWorkerFetch: false,
    maxImageSize: maxPixels, canvasMaxAreaInBytes: 16 * MB, stopAtErrors: true,
  });
  const book = await task.promise.catch(async error => {
    await task.destroy().catch(() => {});
    if (error?.name === "PasswordException") throw Error("암호를 해제한 PDF를 선택해 주세요.");
    throw Error("PDF를 열지 못했어요. 파일이 손상되지 않았는지 확인해 주세요.");
  });
  if (book.numPages < 1 || book.numPages > 500) {
    await book.destroy();
    throw Error("1~500쪽의 PDF를 선택해 주세요. 긴 자료는 파일을 나눠 주세요.");
  }

  // 텍스트 추출과 렌더링이 겹쳐도 한 번에 한 쪽만 사용하고, 마지막 작업 후 워커를 닫는다.
  let pending = Promise.resolve();
  let closing: Promise<void> | undefined;
  async function read<T>(number: number, action: (page: PDFPageProxy) => Promise<T>): Promise<T> {
    if (closing) throw Error("이미 닫힌 PDF입니다. 자료를 다시 열어 주세요.");
    if (!Number.isInteger(number) || number < 1 || number > book.numPages) {
      throw Error("PDF에 없는 쪽 번호입니다.");
    }
    const result = pending.then(async () => {
      const page = await book.getPage(number);
      try {
        return await action(page);
      } finally {
        page.cleanup();
      }
    });
    pending = result.then(() => {}, () => {});
    return result.catch(() => {
      throw Error(number + "쪽을 읽지 못했어요. 원본을 확인하거나 이 쪽만 사진으로 저장해 주세요.");
    });
  }
  return {
    pages: book.numPages,
    ...(sheetId && regions[sheetId].pages === book.numPages ? {sheetId} : {}),
    text: (page: number) => read(page, pageText),
    image: (page: number) => read(page, pageImage),
    close: () => closing ??= pending.then(() => book.destroy()),
  };
}

// 공통 자료를 놓치거나 보기·계산 순서를 별개 문제로 만드는 것보다 원문 보존을 우선한다.
const shared = /공통\s*(?:지문|자료|문항|문제|조건)|(?:위|앞의|다음)\s*(?:글|자료|사례|지문|표|조건)[^\n]{0,50}(?:물음|각\s*문)|(?:위|앞)\s*(?:문제|문항)|\d{1,3}\s*번?\s*[~∼～–—-]\s*\d{1,3}\s*(?:번|문|[)\]】])/;
const marker = /^[ \t　]*(?:(문제|문항|문|Q)\s*(\d{1,3})(?!\d)[.:)．]?[ \t]*|제\s*(\d{1,3})\s*문(?![가-힣])|(\d{1,3})(번|[.)．])(?!\d))/gim;
const question = /[?？]|(?:하시오|하세요|구하라|고르라|쓰시오|적으시오|밝히시오)|①[^①]*②/;

export function splitMaterialText(text: string): string[] {
  const source = text.trim();
  if (!source) return [];
  if (shared.test(source)) return [source];
  const starts = Array.from(source.matchAll(marker));
  if (starts.length < 2 || starts[0].index !== 0) return [source];
  const parts: string[] = [];
  let previous = 0;
  const style = (match: RegExpMatchArray) => match[1]?.toUpperCase() ?? match[5] ?? "제문";
  for (const [i, match] of starts.entries()) {
    const number = Number(match[2] ?? match[3] ?? match[4]);
    if (!number || (i && number !== previous + 1) || style(match) !== style(starts[0])) return [source];
    const part = source.slice(match.index, starts[i + 1]?.index).trim();
    const body = part.slice(match[0].length).trim();
    if (!body || (match[4] && !question.test(body))) return [source];
    parts.push(part);
    previous = number;
  }
  return parts;
}
