import { isDogImage } from "./onnxDogGateService";

export async function runDogValidityCheck(file) {
  if (!(file instanceof File || file instanceof Blob)) {
    return { isDogStrict: false, isValid: false };
  }

  const hasDog = await isDogImage(file);

  return {
    isDogStrict: hasDog, // HARD gate
    isValid: hasDog      // allow dogs only
  };
}
