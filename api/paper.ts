import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { inflateRawSync } from "node:zlib";
import { paperArchives, paperSources } from "../src/paperSources.js";

const pdfLimit = 1024 * 1024;
const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

// Content-Length가 없거나 잘못된 응답도 읽는 도중에 상한을 적용한다.
async function readBounded(src: Response, limit: number) {
  if (src.status !== 200 || !src.body || Number(src.headers.get("content-length")) > limit) {
    await src.body?.cancel();
    throw Error("paper source");
  }
  const reader = src.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) return Buffer.concat(chunks, length);
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      throw Error("paper size");
    }
    chunks.push(value);
  }
}

// 시험지 사본 서버가 브라우저의 교차 출처 요청을 허용하지 않아 같은 출처로 읽는다.
// 등록된 PDF 154개와 공식 ZIP 내 2개만 허용한다. 원문이 달라지면 좌표가 어긋나므로 표시하지 않는다.
export default async function paper(req: IncomingMessage, res: ServerResponse) {
  const fail = (status: number) => {
    res.setHeader("Cache-Control", "no-store");
    res.writeHead(status).end();
  };
  if (req.method !== "GET") return fail(405);
  const params = new URL(req.url ?? "/", "https://local.invalid").searchParams;
  const id = params.get("id") ?? "";
  if (params.size !== 1 || !/^[a-f0-9]{64}$/.test(id)) return fail(404);
  const archive = Object.hasOwn(paperArchives, id) ? paperArchives[id] : undefined;
  if (!archive && !Object.hasOwn(paperSources, id)) return fail(404);
  try {
    const src = await fetch(archive?.url ?? paperSources[id], {
      redirect: "error", signal: AbortSignal.timeout(12000),
      headers: archive ? {"User-Agent":"StudyNote/1.0", "Accept-Encoding":"identity", "Connection":"close"} : undefined
    });
    const source = await readBounded(src, archive?.size ?? pdfLimit);
    let bytes: Buffer = source;
    if (archive) {
      if (source.length !== archive.size || sha256(source) !== archive.sha || archive.pdfSize > pdfLimit) return fail(502);
      // 고정된 구간만 메모리에서 해제한다. ZIP 내용에서 파일 경로나 해제 크기를 가져오지 않는다.
      bytes = inflateRawSync(source.subarray(archive.start, archive.end), {maxOutputLength:archive.pdfSize});
      if (bytes.length !== archive.pdfSize) return fail(502);
    }
    if (sha256(bytes) !== id) return fail(502);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", 'inline; filename="exam.pdf"');
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800, immutable");
    res.setHeader("Content-Length", bytes.length);
    res.end(bytes);
  } catch { fail(502); }
}
