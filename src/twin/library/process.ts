import { chemicalAssets } from './processChemical'
import { logisticsAssets } from './processLogistics'
import { productionAssets } from './processProduction'
import type { AssetDefinition } from './types'

export const processAssets: AssetDefinition[] = [...productionAssets, ...logisticsAssets, ...chemicalAssets]

