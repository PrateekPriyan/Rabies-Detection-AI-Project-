let session = null;
let ort = null;

const MODEL = "/models/yolov8n.onnx";
const DOG_CLASS = 16; // COCO
const THRESH = 0.35;

async function load() {
  if (session) return session;

  ort = await import("onnxruntime-web");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.simd = true;
  ort.env.wasm.wasmPaths =
    "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.1/dist/";

  session = await ort.InferenceSession.create(MODEL, {
    executionProviders: ["wasm"]
  });

  console.log("✅ YOLO model loaded");
  return session;
}

async function imageToTensor(img, size = 640) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);
  const input = new Float32Array(1 * 3 * size * size);

  let r = 0, g = size * size, b = size * size * 2;
  for (let i = 0; i < data.length; i += 4) {
    input[r++] = data[i] / 255;
    input[g++] = data[i + 1] / 255;
    input[b++] = data[i + 2] / 255;
  }

  return new ort.Tensor("float32", input, [1, 3, size, size]);
}

export async function yoloHasDog(file) {
  const session = await load();

  const img = new Image();
  img.src = URL.createObjectURL(file);
  await new Promise(res => (img.onload = res));

  const tensor = await imageToTensor(img);
  const inputName = session.inputNames[0];
  const output = await session.run({ [inputName]: tensor });

  const out = Object.values(output)[0];
  const data = out.data;
  const [b, d1, d2] = out.dims;

  let boxes, stride;

  // 🔥 AUTO-DETECT FORMAT
  if (d1 === 84 || d1 === 85) {
    boxes = d2;
    stride = d1;
  } else {
    boxes = d1;
    stride = d2;
  }

  for (let i = 0; i < boxes; i++) {
    const base = i * stride;

    const obj = data[base + 4];
    const dog = data[base + 5 + DOG_CLASS];
    const score = obj * dog;

    if (score >= THRESH) {
      console.log("🐶 Dog detected, score:", score);
      return true;
    }
  }

  return false;
}
