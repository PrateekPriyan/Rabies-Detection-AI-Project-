import * as ort from "onnxruntime-web";

let session = null;

const MODEL_PATH = "/models/dog_gate.onnx";
const THRESHOLD = 0.6;

/* ---------- LOAD MODEL ---------- */
async function loadDogGate() {
  if (session) return session;

  ort.env.wasm.numThreads = 1;
  ort.env.wasm.simd = true;
  ort.env.wasm.wasmPaths =
    "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.1/dist/";

  session = await ort.InferenceSession.create(MODEL_PATH, {
    executionProviders: ["wasm"]
  });

  console.log("✅ dog_gate model loaded");
  return session;
}

/* ---------- IMAGE → TENSOR ---------- */
async function imageToTensor(img, size = 224) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);
  const arr = new Float32Array(size * size * 3);

  let j = 0;
  for (let i = 0; i < data.length; i += 4) {
    arr[j++] = data[i] / 255;
    arr[j++] = data[i + 1] / 255;
    arr[j++] = data[i + 2] / 255;
  }

  return new ort.Tensor("float32", arr, [1, size, size, 3]);
}

/* ---------- MAIN API ---------- */
export async function isDogImage(file) {
  const session = await loadDogGate();

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = URL.createObjectURL(file);
  await new Promise(r => (img.onload = r));

  const tensor = await imageToTensor(img);
  const inputName = session.inputNames[0];
  const output = await session.run({ [inputName]: tensor });

  const probs = Object.values(output)[0].data;
  const dogProb = probs[1]; // index 1 = DOG

  console.log("🐶 Dog probability:", dogProb.toFixed(3));
  return dogProb > THRESHOLD;
}
