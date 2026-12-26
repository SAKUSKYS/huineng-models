import type { AssetDefinition } from './types'
import { airAssets } from './utilitiesAir'
import { waterAssets } from './utilitiesWater'

export const utilitiesAssets: AssetDefinition[] = [...waterAssets, ...airAssets]
