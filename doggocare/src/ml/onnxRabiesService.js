/* ------------------ SESSION ------------------ */
let detSession = null;
let _ort = null;

/* ------------------ INIT ------------------ */
export async function initModels() {
  if (detSession) return;

  if (!_ort) {
    _ort = await import('onnxruntime-web');

    if (_ort.env?.wasm) {
      try { _ort.env.wasm.numThreads = 1 } catch {}
      try { _ort.env.wasm.simd = true } catch {}
      try {
        _ort.env.wasm.wasmPaths =
          'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.1/dist/';
      } catch {}
    }
  }

  const baseUrl =
    import.meta.env?.BASE_URL && import.meta.env.BASE_URL !== '/'
      ? import.meta.env.BASE_URL
      : '';

  const modelUrl = `${baseUrl}/models/rabies_risk_model.onnx`;

  try {
    detSession = await _ort.InferenceSession.create(modelUrl, {
      executionProviders: ['wasm'],
    });
    console.log('✅ Rabies model loaded');
  } catch (err) {
    console.error('❌ Failed to load rabies model', err);
    throw err;
  }
}

/* ------------------ IMAGE → TENSOR ------------------ */
async function imageToTensor(imageEl, size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(imageEl, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);

  // NHWC: [1, height, width, channels]
  const float32 = new Float32Array(size * size * 3);

  let j = 0;
  for (let i = 0; i < data.length; i += 4) {
    float32[j++] = data[i] / 255;     // R
    float32[j++] = data[i + 1] / 255; // G
    float32[j++] = data[i + 2] / 255; // B
  }

  return new _ort.Tensor("float32", float32, [1, size, size, 3]);
}


/* ------------------ OUTPUT PARSER ------------------ */
function parseOutput(output) {
  const val = Object.values(output)[0].data[0];

  return {
    probability: val,
    label: val > 0.6 ? 'High' : val > 0.4 ? 'Moderate' : 'Low',
  };
}



/* ------------------ MAIN API ------------------ */
export async function runRabiesRiskModel(file) {
  try {
    await initModels();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = URL.createObjectURL(file);
    await new Promise(res => (img.onload = res));

    const tensor = await imageToTensor(img, 224);

    const inputName = detSession.inputNames[0];
    const output = await detSession.run({ [inputName]: tensor });

    const parsed = parseOutput(output);

    return {
      probability: parsed.probability,
      final: parsed.label,
    };
  } catch (err) {
    console.error('⚠️ Rabies inference failed', err);
    return {
      probability: 0,
      final: 'Unknown',
    };
  }
}
