import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/initFirebase";

export async function updateInferenceImage(id, url) {
  await updateDoc(doc(db, "inferences", id), {
    imageUrl: url
  });
}
