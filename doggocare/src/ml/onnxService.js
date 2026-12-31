// Loads the ONNX model using onnxruntime-web and runs inference on an image tensor.
import { preprocessImageToTensor } from '../components/Model/ImagePreprocessor'

const MODEL_URL = '/models/dog_rabies.onnx' // put in public/models/


let session = null
let _ort = null

export async function loadModel(){
	if(session) return session
	if(!_ort){
		try{
			_ort = await import('onnxruntime-web')
		}catch(e){
			console.error('Failed to load onnxruntime-web for runModel', e)
			throw e
		}
	}
	// Use wasm backend by default when available
	try{
		if(_ort.env && _ort.env.wasm && typeof _ort.env.wasm.setThreads === 'function'){
			await _ort.env.wasm.setThreads(1)
		}
	}catch(e){ console.warn('Could not set wasm threads', e) }
	session = await _ort.InferenceSession.create(MODEL_URL)
	return session
}


export async function runModel(imageElement){
	if(!session) await loadModel()
	const inputTensor = preprocessImageToTensor(imageElement) // Float32Array + dims
	const feeds = { input: new _ort.Tensor('float32', inputTensor.data, inputTensor.dims) }
	const output = await session.run(feeds)
	// assume single output named 'output' - adapt to your model's output name
	const outName = Object.keys(output)[0]
	const predictions = output[outName].data
	return predictions
}