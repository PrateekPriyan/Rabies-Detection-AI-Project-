import React, { useRef, useState } from 'react'
import { loadModel, runModel } from '../../ml/onnxService'
import { savePrediction } from '../../services/firestoreService'


export default function ModelRunner(){
const fileRef = useRef(null)
const imgRef = useRef(null)
const [loading, setLoading] = useState(false)
const [result, setResult] = useState(null)


async function onFileChange(e){
const file = e.target.files[0]
if(!file) return
const url = URL.createObjectURL(file)
imgRef.current.src = url
setResult(null)
}


async function predict(){
try{
setLoading(true)
await loadModel()
const preds = await runModel(imgRef.current)
// Interpret preds (depends on model). If it's a binary rabies classifier, e.g. [prob_not_rabies, prob_rabies]
const topIdx = preds.indexOf(Math.max(...preds))
setResult({ preds, topIdx })
// Save to firestore (user ID info should come from auth; here use placeholder)
await savePrediction({ preds, topIdx, timestamp: new Date().toISOString() })
}catch(err){
console.error(err)
alert('Inference failed: '+err.message)
}finally{ setLoading(false) }
}


return (
<div className="p-4 space-y-4">
<input ref={fileRef} type="file" accept="image/*" onChange={onFileChange} />
<div className="border rounded p-2 w-64 h-64 flex items-center justify-center">
<img ref={imgRef} alt="preview" className="max-w-full max-h-full" />
</div>
<div className="flex gap-2">
<button className="btn" onClick={predict} disabled={loading}>Run Model</button>
</div>
{result && (
<div className="bg-white p-3 rounded shadow">
<pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
</div>
)}
</div>
)
}