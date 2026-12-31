let tokenizer = null;

export async function getTokenizer() {
  if (tokenizer) return tokenizer;
  try {
    const mod = await import('@xenova/transformers');
    const { AutoTokenizer } = mod;
    tokenizer = await AutoTokenizer.from_pretrained('Xenova/distilbert-base-uncased', { quantized: false });
    return tokenizer;
  } catch (err) {
    console.warn('@xenova/transformers not available — using fallback tokenizer.', err);
    tokenizer = {
      async call(text, opts = {}) {
        const maxLen = opts.max_length || 64;
        const parts = String(text || '').trim() === '' ? [] : String(text).split(/\s+/);
        const tokens = parts.slice(0, maxLen);
        const input_ids = tokens.map(() => 1);
        while (input_ids.length < maxLen) input_ids.push(0);
        const attention_mask = input_ids.map(i => (i === 0 ? 0 : 1));
        return { input_ids, attention_mask };
      },
      async encode(text, opts = {}) { return this.call(text, opts); }
    };
    return tokenizer;
  }
}

export async function tokenizeText(text) {
  const tok = await getTokenizer();
  let encoded;
  try {
    if (typeof tok === 'function') encoded = await tok(text, { padding: 'max_length', truncation: true, max_length: 64 });
    else if (typeof tok.call === 'function') encoded = await tok.call(text, { padding: 'max_length', truncation: true, max_length: 64 });
    else encoded = await tok(text, { padding: 'max_length', truncation: true, max_length: 64 });
  } catch (err) {
    encoded = await (tok.encode ? tok.encode(text, { max_length: 64 }) : { input_ids: [], attention_mask: [] });
  }
  return {
    inputIds: encoded.input_ids || encoded.inputIds || [],
    attentionMask: encoded.attention_mask || encoded.attentionMask || []
  };
}
