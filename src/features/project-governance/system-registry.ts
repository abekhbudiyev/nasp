import { parentOptions, validateHierarchy, type ProjectKind } from './hierarchy'
import { blankSystemPassport, validateSystemPassport, type SystemPassport } from './system-passport'
import { publicSystemCatalog, systemStatuses } from './public-system-registry'

export { systemStatuses }
export { systemAncestors } from './hierarchy'

export interface SystemRecord {
  id: string
  kind: Exclude<ProjectKind, 'other'>
  parentId: string
  title: string
  abbreviation: string
  purpose: string
  services: string
  audience: string
  coverage: string
  status: keyof typeof systemStatuses
  unitId: string
  unitLabel?: string
  businessOwner: string
  technicalOwner: string
  provider: string
  accessUrl: string
  accessInstructions: string
  support: string
  launchedOn: string
  reviewedOn: string
  integrations: string
  dataOwner: string
  legalBasis: string
  documents: { title: string; url: string }[]
  passport: SystemPassport
  updatedOn?: string
  demo?: boolean
}

export function blankSystemRecord(): SystemRecord {
  return {
    id: '', kind: 'system', parentId: '', title: '', abbreviation: '', purpose: '', services: '',
    audience: '', coverage: '', status: 'unknown', unitId: '', businessOwner: '', technicalOwner: '',
    provider: '', accessUrl: '', accessInstructions: '', support: '', launchedOn: '', reviewedOn: '',
    integrations: '', dataOwner: '', legalBasis: '', documents: [], passport: blankSystemPassport(),
  }
}

export const systemParentOptions = parentOptions<SystemRecord>

export function validateSystemRecord(records: SystemRecord[], input: SystemRecord) {
  const title = input.title.trim()
  if (!title || !input.purpose.trim()) throw new Error('Rasmiy nom va vazifani kiriting.')
  if (!['system', 'module', 'submodule'].includes(input.kind)) throw new Error('Reyestr yozuvi turini tanlang.')
  if (!Object.prototype.hasOwnProperty.call(systemStatuses, input.status)) throw new Error('Tizim holatini tanlang.')
  validateHierarchy(records, input.id, input)
  const passport = validateSystemPassport(input.passport)
  const accessUrl = input.accessUrl.trim()
  const documents = input.documents.map(document => ({ title: document.title.trim(), url: document.url.trim() }))
  if (documents.some(document => !document.title || !document.url)) throw new Error('Hujjatning nomi va manzilini kiriting.')
  const basisUrl = passport.basisUrl.trim()
  for (const url of [accessUrl, basisUrl, ...documents.map(document => document.url)].filter(Boolean)) {
    if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) throw new Error('Havola http:// yoki https:// bilan boshlanishi kerak.')
  }
  return { ...input, title, purpose: input.purpose.trim(), abbreviation: input.abbreviation.trim(), accessUrl, documents, passport: { ...passport, basisUrl } }
}

export function systemBranchIds(records: SystemRecord[], id: string) {
  const byParent = new Map<string, string[]>()
  for (const record of records) {
    const siblings = byParent.get(record.parentId) ?? []
    siblings.push(record.id)
    byParent.set(record.parentId, siblings)
  }
  const pending = [id]
  const branch = new Set<string>()
  for (const recordId of pending) {
    if (branch.has(recordId)) continue
    branch.add(recordId)
    pending.push(...(byParent.get(recordId) ?? []))
  }
  return branch
}

interface RegistrySnapshot {
  records: SystemRecord[]
  projectLinks: Record<string, string>
  sampleRevision?: number
}

const registryStorageKey = 'nasp.system-registry.v1'
const sampleRevision = 3

export function systemRegistryStorage() {
  let storage: Storage | undefined
  try { storage = typeof window === 'undefined' ? undefined : window.localStorage } catch { /* Storage can be disabled. */ }
  return {
    available: Boolean(storage),
    read(): RegistrySnapshot | undefined {
      try {
        const raw = storage?.getItem(registryStorageKey)
        if (!raw) return
        const snapshot = JSON.parse(raw) as RegistrySnapshot
        const { records, projectLinks } = snapshot
        if (!Array.isArray(records) || !projectLinks || typeof projectLinks !== 'object') return
        const ids = new Set(records.map(record => record.id))
        if (ids.size !== records.length || ids.has('')) return
        const migrated = snapshot.sampleRevision === sampleRevision ? records : mergeRegistrySamples(records)
        const normalized = migrated.map(record => validateSystemRecord(migrated, record))
        if (Object.values(projectLinks).some(id => typeof id !== 'string' || (id && !ids.has(id)))) return
        return { records: normalized, projectLinks }
      } catch {
        return undefined
      }
    },
    write(snapshot: RegistrySnapshot) {
      try { storage?.setItem(registryStorageKey, JSON.stringify({ ...snapshot, sampleRevision })) } catch {
        throw new Error('Brauzer xotirasiga saqlab bo‘lmadi. Brauzer sozlamalari yoki bo‘sh joyni tekshiring.')
      }
    },
  }
}

function originalRegistrySamples(): [SystemRecord, SystemRecord, SystemRecord, SystemRecord] {
  return [
    {
      ...blankSystemRecord(), id: 'yami-h', title: 'Yagona milliy ijtimoiy himoya axborot tizimi', abbreviation: 'YaMIH AT',
      purpose: 'Ijtimoiy himoya xizmatlari va ular bilan bog‘liq jarayonlarni yagona axborot tizimi orqali yuritish.',
      services: 'Ijtimoiy xizmatlarga murojaatlar va xizmat natijalarini yuritish',
      audience: 'Agentlik xodimlari va hududiy bo‘linmalar', demo: true,
    },
    {
      ...blankSystemRecord(), id: 'ijtimoiy-xizmatlar', parentId: 'yami-h', kind: 'module', title: 'Ijtimoiy xizmatlar',
      purpose: 'Ijtimoiy xizmatlarga oid murojaatlar va ularni ko‘rib chiqish jarayonini yuritish.',
      services: 'Murojaatlarni ro‘yxatga olish va natijalarini kuzatish', status: 'operational', unitId: 'unit-services', demo: true,
    },
    {
      ...blankSystemRecord(), id: 'hududiy-texnik-yordam', parentId: 'ijtimoiy-xizmatlar', kind: 'submodule', title: 'Hududiy texnik yordam reyestri',
      purpose: 'Hududlardan keladigan texnik yordam murojaatlarini qayd etish va ularning holatini kuzatish.',
      status: 'planned', unitId: 'unit-services', demo: true,
    },
    {
      ...blankSystemRecord(), id: 'inson-uchun', parentId: 'yami-h', kind: 'module', title: 'Inson uchun',
      purpose: 'Ijtimoiy xizmatlar bo‘yicha ish jarayonini yuritish.',
      demo: true,
    },
  ]
}

function demoPassport(input: {
  number: string
  initiator: string
  developer: string
  start: string
  end?: string
  planned?: boolean
  budget: number
  paid?: number
}): SystemPassport {
  const passport = blankSystemPassport()
  return {
    ...passport,
    people: { ...passport.people, initiator: input.initiator, developer: input.developer },
    dates: {
      ...passport.dates,
      plannedStart: input.planned ? input.start : '',
      plannedEnd: input.planned ? input.end ?? '' : '',
      actualStart: input.planned ? '' : input.start,
      actualEnd: input.planned ? '' : input.end ?? '',
    },
    basisNumber: `NAM-${input.number}`,
    basisClause: '1-band',
    dateSource: 'Namuna loyiha jadvali',
    amounts: { ...passport.amounts, approvedBudget: input.budget, paidAmount: input.paid ?? null },
    fundingSource: 'Namuna dastur budjeti',
    financeSource: 'Namuna moliyaviy hisoboti',
    financeAsOf: '2026-11-30',
  }
}

export function seedSystemRegistry(): SystemRecord[] {
  const [system, services, helpdesk, inson] = originalRegistrySamples()
  const launchExamples: SystemRecord[] = [
    {
      ...system, status: 'operational', launchedOn: '2025-03-17', legalBasis: 'Namunaviy tizim konsepsiyasi',
      passport: demoPassport({ number: '01', initiator: 'Ijtimoiy xizmatlar dasturi', developer: 'Platforma jamoasi', start: '2024-06-03', end: '2025-02-28', budget: 2400000000, paid: 1980000000 }),
    },
    {
      ...services, launchedOn: '2025-09-08', legalBasis: 'Namunaviy loyiha topshirig‘i',
      passport: demoPassport({ number: '02', initiator: 'Ijtimoiy xizmatlar yo‘nalishi', developer: 'Xizmatlar jamoasi', start: '2025-04-07', end: '2025-08-29', budget: 380000000, paid: 345000000 }),
    },
    {
      ...helpdesk, legalBasis: 'Namunaviy rivojlantirish rejasi',
      passport: demoPassport({ number: '03', initiator: 'Hududiy xizmatlar yo‘nalishi', developer: 'Texnik yordam jamoasi', start: '2027-01-11', end: '2027-04-30', planned: true, budget: 95000000, paid: 0 }),
    },
    {
      ...inson, status: 'testing', legalBasis: 'Namunaviy loyiha topshirig‘i',
      passport: demoPassport({ number: '04', initiator: 'Xizmatlar sifati yo‘nalishi', developer: 'Mahsulot jamoasi', start: '2026-04-06', budget: 310000000, paid: 185000000 }),
    },
  ]
  const sampleDetails: Record<string, Partial<SystemRecord>> = {
    'regional-centers': {
      integrations: 'Taklif etilgan API. YaMIH/CRM’dan ariza, yo‘llanma, navbat va bron tarixi; xizmat modullaridan tayinlov, tashrif va davomat ma’lumotlari.',
    },
    btv: {
      integrations: 'Funksional talab. Ta’lim vazirligi tizimiga bog‘cha va to‘garak vaucherlari yuboriladi, oylik hisobot uchun to‘lov ma’lumotlari qabul qilinadi.',
    },
    'namuna-xizmat-natijalari': {
      unitId: 'unit-services',
      passport: demoPassport({ number: '05', initiator: 'Monitoring guruhi', developer: 'Tahlil va hisobot jamoasi', start: '2026-08-17', budget: 140000000, paid: 52000000 }),
    },
    'namuna-yagona-murojaat': {
      launchedOn: '2026-05-18',
      passport: demoPassport({ number: '06', initiator: 'Murojaatlar bilan ishlash guruhi', developer: 'Raqamli kanallar jamoasi', start: '2025-09-15', end: '2026-04-24', budget: 720000000, paid: 680000000 }),
    },
    'namuna-qongiroqlar': {
      launchedOn: '2026-06-01',
      passport: demoPassport({ number: '07', initiator: 'Aloqa markazi', developer: 'Telefon integratsiyasi jamoasi', start: '2026-01-12', end: '2026-05-15', budget: 160000000, paid: 150000000 }),
    },
    'namuna-javob-muddatlari': {
      passport: demoPassport({ number: '08', initiator: 'Aloqa markazi', developer: 'Jarayonlarni avtomatlashtirish jamoasi', start: '2026-09-07', end: '2026-11-13', budget: 68000000, paid: 42000000 }),
    },
    'namuna-tahlil': {
      passport: demoPassport({ number: '09', initiator: 'Tahlil va rejalashtirish guruhi', developer: 'Ma’lumotlar platformasi jamoasi', start: '2026-05-04', budget: 520000000, paid: 212000000 }),
    },
    'namuna-hududiy-korsatkichlar': {
      passport: demoPassport({ number: '10', initiator: 'Tahlil va rejalashtirish guruhi', developer: 'Hisobotlar jamoasi', start: '2026-06-08', end: '2026-10-23', budget: 175000000, paid: 115000000 }),
    },
    'namuna-hujjat-arxivi': {
      passport: demoPassport({ number: '11', initiator: 'Hujjatlar bilan ishlash guruhi', developer: 'Hujjat platformasi jamoasi', start: '2027-01-18', end: '2027-07-30', planned: true, budget: 460000000 }),
    },
    'namuna-eski-hisobotlar': {
      launchedOn: '2023-11-06',
      passport: demoPassport({ number: '12', initiator: 'Hisobotlar guruhi', developer: 'Arxiv jamoasi', start: '2023-04-03', end: '2023-10-20', budget: 84000000, paid: 84000000 }),
    },
  }
  return publicSystemCatalog.map(record => {
    const original = launchExamples.find(example => example.id === record.id)
    return {
      ...blankSystemRecord(), ...original, ...sampleDetails[record.id],
      legalBasis: original?.legalBasis ?? (sampleDetails[record.id]?.passport ? 'Namunaviy loyiha topshirig‘i' : ''),
      ...record, demo: true,
    }
  })
}

function mergeRegistrySamples(records: SystemRecord[]) {
  const originals = new Map(originalRegistrySamples().map(record => [record.id, record]))
  const samples = new Map(seedSystemRegistry().map(record => [record.id, record]))
  const present = new Set(records.map(record => record.id))
  return [
    ...records.map(record => {
      const original = originals.get(record.id)
      const sample = samples.get(record.id)
      if (!sample || !record.demo || record.updatedOn) return record
      if (!original) return !record.integrations && sample.integrations ? { ...record, integrations: sample.integrations } : record
      // Older snapshots may omit fields that had no value when the original samples were saved.
      if (JSON.stringify({ ...original, ...record }) !== JSON.stringify(original)) return record
      return sample
    }),
    ...Array.from(samples.values()).filter(record => !present.has(record.id)),
  ]
}
