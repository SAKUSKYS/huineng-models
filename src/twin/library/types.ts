import type { Parts, Point } from '../geometryParts'

/** Model geometry and named feature points share the same local coordinates. */
export interface AssetDefinition {
  id: string
  name: string
  category: string
  build: (p: Parts) => void
  parts: Record<string, Point>
}
