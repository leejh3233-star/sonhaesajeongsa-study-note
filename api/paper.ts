import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { paperSources } from "../src/paperSources.js";

// 시험지 사본 서버가 브라우저의 교차 출처 요청을 허용하지 않아 같은 출처로 읽는다.
// 등록된 154개 파일만 허용한다. 원문이 변경되면 좌표가 달라질 수 있으므로 표시하지 않는다.
export default async function paper(req: IncomingMessage, res: ServerResponse) {
  const fail = (status: number) => {
    res.setHeader("Cache-Control", "no-store");
    res.writeHead(status).end();
  };
  if (req.method !== "GET") return fail(405);
  const params = new URL(req.url ?? "/", "https://local.invalid").searchParams;
  const id = params.get("id") ?? "";
  if (params.size !== 1 || !/^[a-f0-9]{64}$/.test(id) || !Object.hasOwn(paperSources, id)) return fail(404);
  try {
    const src = await fetch(paperSources[id], { redirect: "error", signal: AbortSignal.timeout(12000) });
    if (!src.ok || Number(src.headers.get("content-length")) > 1024*1024) return fail(502);
    const bytes = Buffer.from(await src.arrayBuffer());
    if (bytes.length > 1024*1024 || createHash("sha256").update(bytes).digest("hex") !== id) return fail(502);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", 'inline; filename="exam.pdf"');
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800, immutable");
    res.setHeader("Content-Length", bytes.length);
    res.end(bytes);
  } catch { fail(502); }
}
