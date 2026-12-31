// Preprocess an HTMLImageElement or canvas to a float32 tensor expected by the model
export function preprocessImageToTensor(imageEl, targetSize = 224) {
  const canvas = document.createElement('canvas')
  canvas.width = targetSize
  canvas.height = targetSize
  const ctx = canvas.getContext('2d')
  ctx.drawImage(imageEl, 0, 0, targetSize, targetSize)
  const imageData = ctx.getImageData(0, 0, targetSize, targetSize)
  const { data } = imageData
  const float32 = new Float32Array(1 * 3 * targetSize * targetSize)
  const mean = [0.485, 0.456, 0.406]
  const std = [0.229, 0.224, 0.225]
  const size = targetSize
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      const r = data[idx] / 255
      const g = data[idx + 1] / 255
      const b = data[idx + 2] / 255
      const base = y * size + x
      float32[0 * size * size + base] = (r - mean[0]) / std[0]
      float32[1 * size * size + base] = (g - mean[1]) / std[1]
      float32[2 * size * size + base] = (b - mean[2]) / std[2]
    }
  }
  return { data: float32, dims: [1, 3, size, size] }
}
