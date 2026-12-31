import { db } from '../firebase/initFirebase'
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore'

const PRED_COL = 'predictions'

export async function savePrediction({ uid, type, breed, confidence, imageUrl, preds, topIdx, labels=null }) {
  const doc = {
    uid,
    type, // 'breed' or 'rabies'
    breed,
    confidence,
    imageUrl,
    preds: Array.from(preds),
    topIdx,
    labels,
    createdAt: serverTimestamp()
  }
  try {
    if (!db) throw new Error('No firestore');
    const ref = await addDoc(collection(db, PRED_COL), doc)
    console.log('savePrediction: saved', ref.id)
    return ref.id
  } catch (e) {
    // fallback to localStorage
    try {
      const key = 'doggocare_local_predictions';
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      const id = 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2,8);
      arr.push({ id, ...doc, createdAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(arr));
      console.warn('savePrediction: saved locally', id);
      return id;
    } catch (e2) {
      console.error('savePrediction failed', e, e2);
      throw e;
    }
  }
}

export async function getUserPredictions(uid) {
  const results = [];
  // read local cache first
  try {
    const raw = localStorage.getItem('doggocare_local_predictions');
    if (raw) {
      const arr = JSON.parse(raw);
      for (const a of arr) if (a.uid == uid) results.push({ id: a.id, ...a, createdAt: a.createdAt });
    }
  } catch (e) {}

  if (db) {
    try {
      const q = query(collection(db, PRED_COL), where('uid','==', uid), orderBy('createdAt','desc'))
      const snap = await getDocs(q)
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      // merge remote and local, prefer remote
      const combined = [...docs]
      for (const r of results) if (!combined.find(c => c.id === r.id)) combined.push(r)
      return combined.sort((a,b)=>{
        const ta = a.createdAt?.toDate?.() || (a.createdAt ? new Date(a.createdAt) : new Date(0))
        const tb = b.createdAt?.toDate?.() || (b.createdAt ? new Date(b.createdAt) : new Date(0))
        return tb - ta
      })
    } catch (err) {
      console.log("getUserPredictions orderBy failed, trying without ordering:", err.message)
      try {
        const q = query(collection(db, PRED_COL), where('uid','==', uid))
        const snap = await getDocs(q)
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        const combined = [...docs]
        for (const r of results) if (!combined.find(c => c.id === r.id)) combined.push(r)
        return combined.sort((a,b)=>{
          const ta = a.createdAt?.toDate?.() || (a.createdAt ? new Date(a.createdAt) : new Date(0))
          const tb = b.createdAt?.toDate?.() || (b.createdAt ? new Date(b.createdAt) : new Date(0))
          return tb - ta
        })
      } catch (err2) {
        console.error("Error loading predictions:", err2)
        return results.sort((a,b)=>{ const ta=a.createdAt?new Date(a.createdAt):new Date(0); const tb=b.createdAt?new Date(b.createdAt):new Date(0); return tb-ta })
      }
    }
  }

  return results.sort((a,b)=>{ const ta=a.createdAt?new Date(a.createdAt):new Date(0); const tb=b.createdAt?new Date(b.createdAt):new Date(0); return tb-ta })
}
