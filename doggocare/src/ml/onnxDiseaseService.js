/* ======================================================
   ONNX Runtime loaded from CDN (window.ort)
   ====================================================== */

let session = null;
let _ort = null;

const DISEASE_LABELS = [
  "Rabies",
  "Parvovirus",
  "Tick Fever",
  "Gastroenteritis",
  "Skin Infection",
  "Ear Infection",
  "Anxiety / Stress",
  "Injury / Pain"
];

export async function loadDiseaseModel() {
  if (session) return session;

  if (!_ort) {
    try {
      _ort = await import('onnxruntime-web');
    } catch (e) {
      console.error('Failed to load onnxruntime-web for disease model', e);
      throw e;
    }
  }

  try {
    if (_ort.env && _ort.env.wasm) {
      _ort.env.wasm.numThreads = 1;
      try { _ort.env.wasm.simd = true; } catch (e) { /* ignore */ }
      _ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.1/dist/';
    }
  } catch (e) {
    console.warn('Unable to set wasm env options for onnxruntime-web', e);
  }

  session = await _ort.InferenceSession.create('/models/pet_disease_nlp.onnx', { executionProviders: ['wasm'] });
  return session;
}

export async function runDiseaseInference(inputIds, attentionMask, symptoms = []) {
  // If tokenizer produced no tokens, skip model and use heuristic immediately
  if (!inputIds || !inputIds.length || !attentionMask || !attentionMask.length) {
    const scores = heuristicScores(symptoms || []);
    return DISEASE_LABELS.map((disease, i) => ({ disease, probability: scores[i] }));
  }

  try {
    const sess = await loadDiseaseModel();

    const toInt64 = (arr) => {
      try {
        return { arr: BigInt64Array.from(arr.map(v => BigInt(v))), dtype: 'int64' };
      } catch (e) {
        return { arr: Int32Array.from(arr.map(v => Number(v))), dtype: 'int32' };
      }
    };

    const a = toInt64(inputIds);
    const b = toInt64(attentionMask);

    const feeds = {};
    feeds['input_ids'] = new _ort.Tensor(a.dtype === 'int64' ? 'int64' : 'int32', a.arr, [1, inputIds.length]);
    feeds['attention_mask'] = new _ort.Tensor(b.dtype === 'int64' ? 'int64' : 'int32', b.arr, [1, attentionMask.length]);

    const output = await sess.run(feeds);
    const outKey = Object.keys(output)[0];
    const probs = output[outKey] && output[outKey].data ? Array.from(output[outKey].data) : null;

    if (!probs || !probs.length || probs.every(p => p === 0)) {
      console.warn('Disease model returned no probabilities or all zeros, using heuristic fallback', output);
      const scores = heuristicScores(symptoms || []);
      return DISEASE_LABELS.map((disease, i) => ({ disease, probability: scores[i] }));
    }

    const total = probs.reduce((s, v) => s + (isFinite(v) ? v : 0), 0) || 1;
    return DISEASE_LABELS.map((disease, i) => ({ disease, probability: (probs[i] || 0) / total }));
  } catch (err) {
    console.error('runDiseaseInference failed or model load failed', err);
    const scores = heuristicScores(symptoms || []);
    return DISEASE_LABELS.map((disease, i) => ({ disease, probability: scores[i] }));
  }
}

// Simple heuristic mapping from symptoms to disease scores used when model inference isn't available
function heuristicScores(selectedSymptoms) {
  const mapping = {
    Rabies: ['drooling', 'head shaking', 'aggression', 'fever'],
    Parvovirus: ['vomiting', 'diarrhea', 'loss of appetite', 'fever'],
    'Tick Fever': ['fever', 'lethargy', 'shivering'],
    Gastroenteritis: ['vomiting', 'diarrhea', 'loss of appetite'],
    'Skin Infection': ['scratching', 'hair loss'],
    'Ear Infection': ['ear discharge', 'scratching'],
    'Anxiety / Stress': ['whining', 'hiding', 'lethargy'],
    'Injury / Pain': ['limping', 'whining']
  };

  const counts = DISEASE_LABELS.map(d => {
    const keys = mapping[d] || [];
    return selectedSymptoms.reduce((acc, s) => acc + (keys.includes(s) ? 1 : 0), 0);
  });

  const sum = counts.reduce((a, b) => a + b, 0);
  if (sum === 0) {
    // no matching symptoms — return small uniform probabilities
    return DISEASE_LABELS.map(() => 1 / DISEASE_LABELS.length);
  }

  // softmax-like normalization of counts
  const exp = counts.map(c => Math.exp(c));
  const expSum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / expSum);
}
