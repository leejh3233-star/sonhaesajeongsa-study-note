// A fresh, local-only worker is used for one image. All bytes arrive in the message.
// No model URL, upload endpoint, HTTP cache, IndexedDB, or third-party service.
async function inflate(encoded) {
  const raw = atob(encoded);
  const buffer = new Uint8Array(raw.length);
  for (let i=0;i<raw.length;i++) buffer[i]=raw.charCodeAt(i);
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
self.onmessage = async ({data:{image, wasm, language}}) => {
  try {
    const core = await TesseractCore({wasmBinary:await inflate(wasm),printErr:()=>{}});
    core.FS.writeFile("/kor.traineddata",await inflate(language));
    core.FS.writeFile("/input",new Uint8Array(image));
    core.FS.writeFile("/ocr.conf","tessedit_pageseg_mode 6\nuser_defined_dpi 300\n");
    const api = new core.TessBaseAPI();
    if (api.Init("/", "kor", 1, "/ocr.conf") !== 0) throw Error();
    if (api.SetImageFile(1,0) === 1) throw Error();
    api.Recognize(null);
    const text = api.GetUTF8Text().normalize("NFC").trim();
    api.End();
    self.postMessage({text});
  } catch {
    self.postMessage({failed:true});
  }
};
