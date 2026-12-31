// src/services/inferenceLogger.js
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  orderBy,
  updateDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAuth } from "firebase/auth";
import { db, storage } from "../firebase/initFirebase";

/* ---------- helpers ---------- */
const safeDate = () => new Date().toISOString();

function sanitizeDetectorBoxes(detectorBoxes) {
  if (!detectorBoxes) return null;
  const out = {};
  for (const k in detectorBoxes) {
    const t = detectorBoxes[k];
    if (t?.data?.length) {
      out[k] = {
        length: t.data.length,
        sample: Array.from(t.data.slice(0, 6)),
      };
    }
  }
  return out;
}

export async function saveInferenceResult(payload, updateLast = false) {
  const {
    file,
    type,
    breedLabel,
    breedConfidence,
    rabiesLabel,
    rabiesProb,
    meta,
    symptomScore,
    feedback,
    notes,
    clientId,
  } = payload || {};

  const auth = getAuth();
  const uid = auth?.currentUser?.uid || "local-user";

  /* ---------- feedback update ---------- */
  if (updateLast && db) {
    const q = query(
      collection(db, "inferences"),
      where("userId", "==", uid),
      orderBy("timestamp", "desc")
    );
    const snap = await getDocs(q);
    if (snap.docs[0]) {
      await updateDoc(snap.docs[0].ref, {
        feedback,
        notes,
        feedbackAt: serverTimestamp(),
      });
      return snap.docs[0].id;
    }
  }

  /* ---------- new inference ---------- */
  const docPayload = {
    userId: uid,
    type: type || (meta ? "rabies" : "breed"),
    breedLabel,
    breedConfidence,
    rabiesLabel: meta?.final ?? rabiesLabel,
    rabiesProb: meta?.fullProb ?? rabiesProb,
    symptomScore,
    detectorSummary: sanitizeDetectorBoxes(meta?.detectorBoxes),
    imageUrl: null,
    createdAt: safeDate(),
    timestamp: serverTimestamp(),
  };

  /* ---------- Firestore ---------- */
  try {
    const docRef = await addDoc(collection(db, "inferences"), docPayload);

    if (file && storage) {
      const buf = await file.arrayBuffer();
      const imgRef = ref(storage, `inference_images/${docRef.id}.jpg`);
      await uploadBytes(imgRef, new Uint8Array(buf));
      const url = await getDownloadURL(imgRef);
      await updateDoc(docRef, { imageUrl: url });
    }
    // reconcile with any immediate local entry (clientId)
    try {
      const key = 'doggocare_local_inferences';
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      let updated = null;
      if (clientId) {
        const idx = arr.findIndex(x => x.id === clientId || x.clientId === clientId);
        if (idx >= 0) {
          // update existing local entry to canonical id and merge saved fields
          const existing = arr[idx];
          existing.id = docRef.id;
          // merge canonical fields from docPayload so UI shows breedConfidence etc.
          existing.breedLabel = existing.breedLabel || docPayload.breedLabel || null;
          existing.breedConfidence = existing.breedConfidence || docPayload.breedConfidence || null;
          existing.preds = existing.preds || docPayload.preds || existing.preds;
          existing.rabiesLabel = existing.rabiesLabel || docPayload.rabiesLabel || null;
          existing.rabiesProb = existing.rabiesProb || docPayload.rabiesProb || null;
          if (file && storage) {
            try {
              const buf = await file.arrayBuffer();
              const imgRef = ref(storage, `inference_images/${docRef.id}.jpg`);
              // image already uploaded above
              const url = await getDownloadURL(imgRef).catch(()=>null);
              if (url) existing.imageUrl = url;
            } catch (e) { /* ignore */ }
          }
          existing.userId = uid;
          existing.createdAt = existing.createdAt || safeDate();
          delete existing.clientId;
          arr[idx] = existing;
          updated = existing;
        }
      }

      if (!updated) {
        const entry = {
          id: docRef.id,
          ...docPayload,
          imageUrl: null,
          userId: uid,
          createdAt: safeDate(),
        };
        arr.unshift(entry);
        updated = entry;
      }

      localStorage.setItem(key, JSON.stringify(arr));
      try { window.dispatchEvent(new CustomEvent('doggocare:inferenceUpdated', { detail: updated })); } catch(e){}
    } catch(e){}
    return docRef.id;
  } catch {
    /* ---------- Local fallback ---------- */
    const key = "doggocare_local_inferences";
    const arr = JSON.parse(localStorage.getItem(key) || "[]");

    let imageUrl = null;
    if (file) {
      imageUrl = await new Promise(res => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(file);
      });
    }

    const id = clientId || ('local-' + Date.now());
    const entry = {
      id,
      clientId: clientId || id,
      ...docPayload,
      imageUrl,
      userId: uid,
      createdAt: safeDate(),
    };
    arr.unshift(entry);
    localStorage.setItem(key, JSON.stringify(arr));
    try { window.dispatchEvent(new CustomEvent('doggocare:inferenceSaved', { detail: entry })); } catch(e){}
    return entry.id;
  }
}

export async function getUserInferences(uid) {
  const local = JSON.parse(
    localStorage.getItem("doggocare_local_inferences") || "[]"
  );

  const filteredLocal = local.filter(
    i => !uid || i.userId === uid || i.userId === "local-user"
  );

  let remote = [];
  if (db && uid) {
    try {
      const q = query(
        collection(db, "inferences"),
        where("userId", "==", uid),
        orderBy("timestamp", "desc")
      );
      const snap = await getDocs(q);
      remote = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch {}
  }

  const merged = [...filteredLocal, ...remote];
  return merged.sort(
    (a, b) =>
      new Date(b.createdAt || b.timestamp?.toDate?.()) -
      new Date(a.createdAt || a.timestamp?.toDate?.())
  );
}
