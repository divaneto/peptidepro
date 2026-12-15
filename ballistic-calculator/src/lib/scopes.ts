import type { OutputUnit } from '@/types/ballistics'

export type ReticleFamily = 'vpr' | 'tor' | 'dm2' | 'p4fl' | 'h2cmr' | 'plex' | 'four-a'

export interface ScopeOption {
  id: string
  brand: 'Arken' | 'Bushnell' | 'Schmidt & Bender' | 'Swarovski'
  model: string
  reticle: string
  unit: OutputUnit
  family: ReticleFamily
  focalPlane: 'FFP' | 'SFP'
  calibratedGrid: boolean
  maxDown: number
  maxSide: number
  maxUp: number
  treeStep: number
  dotStep: number
  labelStep: number
  reference: string
}

export const DEFAULT_SCOPE_ID = 'arken-ep5-vpr-mil'

export const SCOPE_OPTIONS: ScopeOption[] = [
  {
    id: 'arken-ep5-vpr-mil', brand: 'Arken', model: 'EP-5 Gen II 5-25×56', reticle: 'VPR MIL', unit: 'MIL', family: 'vpr', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 12, maxSide: 8, maxUp: 5, treeStep: 1, dotStep: 0.25, labelStep: 2,
    reference: 'https://www.arkenopticsusa.com/products/ep5-gii-5-25x56-ffp-illuminated-vpr-tor-zero-stop-34mm-tube',
  },
  {
    id: 'arken-ep5-vpr-moa', brand: 'Arken', model: 'EP-5 Gen II 5-25×56', reticle: 'VPR MOA', unit: 'MOA', family: 'vpr', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 40, maxSide: 24, maxUp: 16, treeStep: 4, dotStep: 1, labelStep: 8,
    reference: 'https://www.arkenopticsusa.com/products/ep5-gii-5-25x56-ffp-illuminated-vpr-tor-zero-stop-34mm-tube',
  },
  {
    id: 'arken-ep5-tor-mil', brand: 'Arken', model: 'EP-5 Gen II 5-25×56', reticle: 'TOR MIL', unit: 'MIL', family: 'tor', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 16, maxSide: 10, maxUp: 6, treeStep: 1, dotStep: 0.2, labelStep: 2,
    reference: 'https://www.arkenopticsusa.com/products/ep5-gii-5-25x56-ffp-illuminated-vpr-tor-zero-stop-34mm-tube',
  },
  {
    id: 'bushnell-match-pro-dm2-mil', brand: 'Bushnell', model: 'Match Pro ED 5-30×56', reticle: 'DM2 MRAD', unit: 'MIL', family: 'dm2', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 10, maxSide: 10, maxUp: 5, treeStep: 1, dotStep: 0.2, labelStep: 2,
    reference: 'https://www.bushnell.com/products/match-pro-ed-5-30x56-riflescope-dm2-mrad-reticle',
  },
  {
    id: 'bushnell-match-pro-dm2-moa', brand: 'Bushnell', model: 'Match Pro ED 5-30×56', reticle: 'DM2 MOA', unit: 'MOA', family: 'dm2', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 36, maxSide: 30, maxUp: 16, treeStep: 2, dotStep: 1, labelStep: 8,
    reference: 'https://www.bushnell.com/products/match-pro-ed-moa-5-30x56-riflescope',
  },
  {
    id: 'schmidt-pmii-p4fl', brand: 'Schmidt & Bender', model: 'PM II 5-25×56', reticle: 'P4FL', unit: 'MIL', family: 'p4fl', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 12, maxSide: 8, maxUp: 5, treeStep: 1, dotStep: 0.5, labelStep: 2,
    reference: 'https://www.schmidtundbender.de/en/5-25x56-PM-II-LP-P4FL-1cm-ccw-DT-ST',
  },
  {
    id: 'schmidt-pmii-h2cmr', brand: 'Schmidt & Bender', model: 'PM II 5-25×56', reticle: 'H2CMR', unit: 'MIL', family: 'h2cmr', focalPlane: 'FFP', calibratedGrid: true,
    maxDown: 12, maxSide: 8, maxUp: 5, treeStep: 1, dotStep: 0.5, labelStep: 2,
    reference: 'https://www.schmidtundbender.de/en/Learn-More/Reticles/',
  },
  {
    id: 'swarovski-z5i-plex', brand: 'Swarovski', model: 'Z5i+ 3.5-18×50', reticle: 'PLEX-I', unit: 'MOA', family: 'plex', focalPlane: 'SFP', calibratedGrid: false,
    maxDown: 40, maxSide: 24, maxUp: 16, treeStep: 4, dotStep: 1, labelStep: 8,
    reference: 'https://www.swarovskioptik.com/us/en/hunting/products/rifle-scopes/z5-i-plus/z5i-plus/z5i-plus-3p5-18x50',
  },
  {
    id: 'swarovski-z5i-4a', brand: 'Swarovski', model: 'Z5i+ 3.5-18×50', reticle: '4A-I', unit: 'MIL', family: 'four-a', focalPlane: 'SFP', calibratedGrid: false,
    maxDown: 12, maxSide: 8, maxUp: 5, treeStep: 1, dotStep: 0.5, labelStep: 2,
    reference: 'https://www.swarovskioptik.com/us/en/hunting/products/rifle-scopes/z5-i-plus/z5i-plus/z5i-plus-3p5-18x50-bt',
  },
]

export function getScope(id: string) {
  return SCOPE_OPTIONS.find((scope) => scope.id === id) ?? SCOPE_OPTIONS[0]!
}
