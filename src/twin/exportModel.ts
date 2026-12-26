import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { makeScene } from './scene'
import { modelView, type LibraryModel } from './modelLibrary'

// Build a clean subject, independent of the live viewer, its controls, labels,
// and measurement state. Switching or leaving the page cannot invalidate it.
export async function exportModel(model: LibraryModel): Promise<Blob> {
  const frame = makeScene(modelView(model))
  try {
    const bytes = await new GLTFExporter().parseAsync(frame.subject, { binary: true })
    if (!(bytes instanceof ArrayBuffer)) throw new Error('无效的 GLB 数据')
    return new Blob([bytes], { type: 'model/gltf-binary' })
  } finally {
    frame.dispose()
  }
}
