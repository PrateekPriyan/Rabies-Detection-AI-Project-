// src/pages/History.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../services/authListener";
import { getUserInferences } from "../services/inferenceLogger";

export default function History() {
  const user = useAuth();
  const [items, setItems] = useState([]);

  /* ---------- INSTANT LOAD ---------- */
  useEffect(() => {
    const local = JSON.parse(
      localStorage.getItem("doggocare_local_inferences") || "[]"
    );
    setItems(local);
  }, []);

  /* ---------- LIVE UPDATES (storage + custom events) ---------- */
  useEffect(() => {
    function onSaved(e) {
      try {
        const entry = e?.detail;
        if (!entry) return;
        setItems(prev => {
          // avoid duplicates by clientId or id
          const exists = prev.find(x => x.id === entry.id || (entry.clientId && (x.id === entry.clientId || x.clientId === entry.clientId)));
          if (exists) return prev;
          return [entry, ...prev];
        });
      } catch (e) {
        console.warn('event handler failed', e);
      }
    }

    function onStorage(e) {
      if (e.key === 'doggocare_local_inferences') {
        try {
          const arr = JSON.parse(localStorage.getItem('doggocare_local_inferences') || '[]');
          // merge while deduping
          setItems(prev => {
            const combined = [...arr];
            for (const p of prev) {
              if (!combined.find(x => x.id === p.id || (p.clientId && (x.id === p.clientId || x.clientId === p.clientId)))) combined.push(p);
            }
            return combined;
          });
        } catch (err) { console.warn(err); }
      }
    }

    window.addEventListener('doggocare:inferenceSaved', onSaved);
    window.addEventListener('storage', onStorage);
    function onUpdated(e) {
      const entry = e?.detail; if (!entry) return;
      setItems(prev => prev.map(p => (p.id === entry.id || (entry.clientId && (p.id === entry.clientId || p.clientId === entry.clientId))) ? { ...p, ...entry } : p));
    }
    window.addEventListener('doggocare:inferenceSaved', onSaved);
    window.addEventListener('doggocare:inferenceUpdated', onUpdated);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('doggocare:inferenceSaved', onSaved); window.removeEventListener('doggocare:inferenceUpdated', onUpdated); window.removeEventListener('storage', onStorage); };
  }, []);

  /* ---------- BACKGROUND SYNC ---------- */
  useEffect(() => {
    if (!user) return;
    (async () => {
      const data = await getUserInferences(user.uid);
      setItems(data);
    })();
  }, [user]);

  const formatTime = t =>
    t
      ? new Date(t?.toDate?.() || t).toLocaleString()
      : "—";

  // create a stable signature for an entry (type, label, rounded confidence, timestamp, image key)
  const makeSignature = en => {
    if (!en) return '';
    const getStamp = () => Math.floor((en?.createdAt?.toDate?.()?.getTime?.() || new Date(en?.createdAt || Date.now()).getTime())/1000);
    const getLabel = () => (en.type === 'breed' ? (en.breed || en.breedLabel || en.breedName || '') : (en.rabiesLabel ?? en.final ?? ''));
    const getConf = () => (en.type === 'breed' ? (en.confidence ?? en.breedConfidence ?? 0) : (en.rabiesProb ?? en.fullProb ?? 0));
    const imgKey = (en.imageUrl || '').split('?')[0];
    return `${en.type}|${getLabel()}|${Math.round(getConf()*100)}|${getStamp()}|${imgKey}`;
  };

  // Deduplicate a list of entries by signature. When duplicates exist prefer entries that have a remote `id` or a non-empty imageUrl.
  const dedupeItems = list => {
    const map = new Map();
    for (const en of list || []) {
      const sig = makeSignature(en);
      const existing = map.get(sig);
      if (!existing) {
        map.set(sig, en);
        continue;
      }
      const pickPrefer = (a, b) => {
        if (a.id && !b.id) return a;
        if (b.id && !a.id) return b;
        if (a.imageUrl && !b.imageUrl) return a;
        if (b.imageUrl && !a.imageUrl) return b;
        return a;
      };
      map.set(sig, pickPrefer(existing, en));
    }
    return Array.from(map.values());
  };

  return (
    <div style={{ padding: "32px", fontFamily: "Inter, system-ui", maxWidth: 1024, margin: '0 auto' }}>
      <h1 style={{ fontSize: 34, fontWeight: 700 }}>Detection History</h1>

      {/* -------- BREED -------- */}
      <h2 style={{ marginTop: 24, fontSize: 22, fontWeight: 800, color: '#7a3e1f', fontFamily: 'Inter, system-ui' }}>Breed Detection</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
        {dedupeItems(items.filter(i => i.type === "breed"))
          .map(i => {
            const name = i.breed || i.breedLabel || i.breedName || 'Unknown';
            const conf = (i.confidence ?? i.breedConfidence ?? i.confidence ?? 0);
            return (
              <Card key={i.id || i.clientId || makeSignature(i)}>
                <Img src={i.imageUrl} />
                <b>{name}</b>
                <div>Confidence: {isFinite(conf) ? (conf * 100).toFixed(1) + '%' : '—'}</div>
                <Time>{formatTime(i.createdAt)}</Time>
              </Card>
            );
          })}
      </div>

      {/* -------- RABIES -------- */}
      <h2 style={{ marginTop: 32, fontSize: 22, fontWeight: 800, color: '#7a3e1f', fontFamily: 'Inter, system-ui' }}>Rabies Detection</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
        {dedupeItems(items.filter(i => i.type === "rabies"))
          .map(i => {
            const label = i.rabiesLabel ?? i.final ?? 'Unknown';
            const prob = i.rabiesProb ?? i.fullProb ?? 0;
            return (
              <Card key={i.id || i.clientId || makeSignature(i)}>
                <Img src={i.imageUrl} />
                <b>
                  Risk: {" "}
                  <span style={{ color: label === "High" ? "red" : "green" }}>{label}</span>
                </b>
                <div>Probability: {isFinite(prob) ? (prob * 100).toFixed(1) + '%' : '—'}</div>
                <Time>{formatTime(i.createdAt)}</Time>
              </Card>
            );
          })}
      </div>
    </div>
  );
}

/* ---------- UI ---------- */
const Card = ({ children }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: 14,
      padding: 16,
      boxShadow: "0 10px 30px rgba(0,0,0,.08)",
    }}
  >
    {children}
  </div>
);

const Img = ({ src }) =>
  src ? (
    <img
      src={src}
      alt=""
      style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 10 }}
    />
  ) : null;

const Time = ({ children }) => (
  <div style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>{children}</div>
);
