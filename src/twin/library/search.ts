import { zones } from '../catalog'
import { modelLibrary, roomCategory, type LibraryModel } from '../modelLibrary'
import { installations } from './installations'
import { modelKeywords } from './keywords'
import { isDistributionProject } from '../../projectProfile'

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()
const renewable = new Set(['光伏设备', '储能设备', '充换电设备', '风电设备'])
const names = new Map(modelLibrary.map(m => [m.id, normalize([m.name, m.id, m.device].join(' '))]))
const aliases = (id: string) => normalize(modelKeywords[isDistributionProject && id.startsWith('out') ? 'out4' : id] ?? '')
// Link to the equipment actually placed in each scene. Never instantiate its 3D
// geometry, or copy the equipment's station bindings into the scene.
const machines = new Map(installations.map(site => [
  site.id, [...new Set(site.layout.map(unit => unit.id))].map(id => [names.get(id), aliases(id)].join(' ')).join(' '),
]))
const index = modelLibrary.map(model => ({
  model,
  name: names.get(model.id)!,
  aliases: aliases(model.id),
  details: normalize([model.category, roomCategory(model), ...model.parts, model.zone && zones[model.zone],
    renewable.has(model.category) ? '新能源' : '', machines.get(model.id)].join(' ')),
}))

export function searchModels(text: string, category: string, stationName?: (model: LibraryModel) => string | undefined) {
  const query = normalize(text).trim()
  const words = query ? query.split(/\s+/) : []
  // Prefer a direct name, then its aliases, then matches by part/installation.
  const matches: LibraryModel[][] = [[], [], []]
  for (const { model, name, aliases, details } of index) {
    if (category && model.category !== category) continue
    const title = words.length && model.device ? name + ' ' + normalize(stationName?.(model) ?? '') : name
    if (words.every(word => title.includes(word))) matches[0].push(model)
    else if (words.every(word => title.includes(word) || aliases.includes(word))) matches[1].push(model)
    else if (words.every(word => title.includes(word) || aliases.includes(word) || details.includes(word))) matches[2].push(model)
  }
  return matches.flat()
}

export function matchingPart(model: LibraryModel, query: string) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  return model.parts.find(part => words.some(word => normalize(part).includes(word)))
}
