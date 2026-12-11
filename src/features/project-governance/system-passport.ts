import type { Act, Project } from './domain'

export const passportPeople = {
  initiator: 'Tashabbuskor',
  customer: 'Buyurtmachi',
  projectLead: 'Loyiha rahbari',
  developer: 'Ishlab chiquvchi',
  acceptanceOwner: 'Qabul qiluvchi tomon',
}

export const passportDates = {
  plannedStart: 'Reja bo‘yicha boshlanish',
  plannedEnd: 'Reja bo‘yicha tugash',
  actualStart: 'Haqiqiy boshlanish',
  actualEnd: 'Haqiqiy tugash',
  testingOn: 'Sinovga chiqarilgan sana',
  acceptedOn: 'Qabul qilingan sana',
}

export const passportAmounts = {
  approvedBudget: 'Tasdiqlangan budjet',
  contractedAmount: 'Shartnoma summasi',
  acceptedAmount: 'Qabul qilingan ishlar qiymati',
  paidAmount: 'Amalda to‘langan',
}

export interface SystemPassport {
  people: Record<keyof typeof passportPeople, string>
  dates: Record<keyof typeof passportDates, string>
  dateSource: string
  basisNumber: string
  basisDate: string
  basisClause: string
  basisUrl: string
  amounts: Record<keyof typeof passportAmounts, number | null>
  fundingSource: string
  financeSource: string
  financeAsOf: string
  expectedResults: string
  measuredResults: string
  milestones: string
}

export function blankSystemPassport(): SystemPassport {
  return {
    people: { initiator: '', customer: '', projectLead: '', developer: '', acceptanceOwner: '' },
    dates: { plannedStart: '', plannedEnd: '', actualStart: '', actualEnd: '', testingOn: '', acceptedOn: '' },
    dateSource: '', basisNumber: '', basisDate: '', basisClause: '', basisUrl: '',
    amounts: { approvedBudget: null, contractedAmount: null, acceptedAmount: null, paidAmount: null },
    fundingSource: '', financeSource: '', financeAsOf: '', expectedResults: '', measuredResults: '', milestones: '',
  }
}

export function validateSystemPassport(input?: SystemPassport) {
  const defaults = blankSystemPassport()
  const passport = {
    ...defaults, ...input,
    people: { ...defaults.people, ...input?.people },
    dates: { ...defaults.dates, ...input?.dates },
    amounts: { ...defaults.amounts, ...input?.amounts },
  }
  for (const date of [...Object.values(passport.dates), passport.basisDate, passport.financeAsOf]) {
    if (!date) continue
    const parsed = new Date(date)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
      throw new Error('Pasportdagi sanalardan birini to‘g‘rilang.')
    }
  }
  const { plannedStart, plannedEnd, actualStart, actualEnd, testingOn, acceptedOn } = passport.dates
  if ((plannedStart && plannedEnd && plannedStart > plannedEnd) || (actualStart && actualEnd && actualStart > actualEnd)) {
    throw new Error('Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas.')
  }
  if ([actualStart, actualEnd, testingOn, acceptedOn].some(Boolean) && !passport.dateSource.trim()) {
    throw new Error('Ishlab chiqishning haqiqiy sanalari uchun tasdiqlovchi manbani kiriting.')
  }
  const amounts = Object.values(passport.amounts).filter(value => value !== null)
  if (amounts.some(value => typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0)) {
    throw new Error('Summalarni manfiy bo‘lmagan butun so‘mda kiriting.')
  }
  if (amounts.length && (!passport.financeSource.trim() || !passport.financeAsOf)) {
    throw new Error('Moliyaviy ma’lumot manbasi va hisobot sanasini kiriting.')
  }
  return passport
}

export function linkedProjectTotals(projects: Project[], acts: Act[]) {
  const byId = new Map(projects.map(project => [project.id, project]))
  const relatedActs = acts.filter(act => byId.has(act.projectId))
  const accepted = relatedActs.filter(act => ['approved', 'sent', 'paid'].includes(act.state))
  const funded = accepted.filter(act => act.state === 'paid')
  return {
    projectCount: byId.size,
    projectBudget: Array.from(byId.values()).reduce((total, project) => total + project.budget, 0),
    accepted: accepted.reduce((total, act) => total + act.amount, 0),
    funded: funded.reduce((total, act) => total + act.amount, 0),
    fundedOn: funded.reduce((latest, act) => act.paid > latest ? act.paid : latest, ''),
  }
}
