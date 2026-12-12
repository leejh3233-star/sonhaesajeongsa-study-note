import engine from '../vendor/ocr/engine.txt?raw'
import workerBody from '../vendor/ocr/recognize.js?raw'
import c0 from '../vendor/ocr/lstm-0.txt?raw'
import c1 from '../vendor/ocr/lstm-1.txt?raw'
import c2 from '../vendor/ocr/lstm-2.txt?raw'
import k0 from '../vendor/ocr/kor-0.txt?raw'
import k1 from '../vendor/ocr/kor-1.txt?raw'
import k2 from '../vendor/ocr/kor-2.txt?raw'
import k3 from '../vendor/ocr/kor-3.txt?raw'
import k4 from '../vendor/ocr/kor-4.txt?raw'

// 원본은 바꾸지 않고 모바일 메모리에 맞춰 인식용 이미지의 크기만 조절한다.
async function prepare(img: HTMLImageElement) {
  await img.decode()
  const w = img.naturalWidth, h = img.naturalHeight
  if (!w || !h || w * h > 60_000_000) throw Error('인식할 이미지 크기를 확인해 주세요.')
  const canvas = document.createElement('canvas')
  const scale = Math.min(Math.max(w,h) < 720 ? 1.5 : 1, 2000 / Math.max(w,h), Math.sqrt(2900000 / (w*h)))
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('이미지를 열지 못했어요.')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(Error('이미지를 변환하지 못했어요.')), 'image/png'))
    return png.arrayBuffer()
  } finally {
    canvas.width = canvas.height = 1
  }
}

// 내장 한글 모델만 사용한다. 화면마다 중지 시점과 대기 시간을 따로 정한다.
export async function readMaterialPhoto(blob: Blob, signal?: AbortSignal): Promise<string> {
  if (signal?.aborted) throw signal.reason ?? new DOMException('인식을 중지했어요.', 'AbortError')
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(blob)
    let worker: Worker | undefined
    let finished = false
    function finish(result: string | Error) {
      if (finished) return
      finished = true
      signal?.removeEventListener('abort', abort)
      worker?.terminate()
      img.removeAttribute('src')
      URL.revokeObjectURL(url)
      if (typeof result === 'string') resolve(result)
      else reject(result)
    }
    const abort = () => finish(signal?.reason instanceof Error
      ? signal.reason : new DOMException('인식을 중지했어요.', 'AbortError'))
    const failure = () => finish(Error('글자를 읽지 못했어요.'))
    signal?.addEventListener('abort', abort, {once:true})
    img.src = url
    prepare(img).then(image => {
      if (finished) return
      const workerURL = URL.createObjectURL(new Blob([engine, '\n', workerBody], {type:'text/javascript'}))
      try { worker = new Worker(workerURL) } finally { URL.revokeObjectURL(workerURL) }
      worker.onerror = e => { e.preventDefault(); failure() }
      worker.onmessageerror = failure
      worker.onmessage = ({data}) => {
        const text = String(data?.text ?? '').trim()
        if (text) finish(text)
        else failure()
      }
      worker.postMessage({image, wasm:c0+c1+c2, language:k0+k1+k2+k3+k4}, [image])
    }).catch(failure)
  })
}
