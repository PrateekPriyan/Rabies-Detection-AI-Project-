import { preprocessImageToTensor } from "../components/Model/ImagePreprocessor";
import { runDogValidityCheck } from "./onnxValidityService";
import * as ort from "onnxruntime-web";

let session = null;

export async function runBreedModel(file) {
  const validity = await runDogValidityCheck(file);

  if (!validity.isDogStrict) {
    throw new Error("Invalid image. Please upload a clear image of a dog.");
  }

  if (!session) {
    session = await ort.InferenceSession.create("/models/dogbreed.onnx", {
      executionProviders: ["wasm"],
    });
  }

  const img = new Image();
  img.src = URL.createObjectURL(file);
  await new Promise(res => (img.onload = res));

  const { data, dims } = preprocessImageToTensor(img, 224);
  const tensor = new ort.Tensor("float32", data, dims);

  const output = await session.run({ [session.inputNames[0]]: tensor });
  return Object.values(output)[0].data;
}
