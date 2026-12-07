type Lookup = Readonly<{ ID: number; NAME: string }>
export type ExchangePayload = Record<string, string | number | null | Lookup>

export const exampleChildPinfl = '00000000000013'

export const exchangeVoucherTypes = {
  kindergarten: { ID: 1, NAME: 'Bog‘cha' },
  education: { ID: 2, NAME: 'To‘garak' },
} as const

export const exchangeStatuses = {
  TEKSHIRUVDA: { ID: 1, NAME: 'Tekshiruvda' },
  RAD_ETILDI: { ID: 2, NAME: 'Rad etildi' },
  TASDIQLANDI: { ID: 3, NAME: 'Tasdiqlandi' },
  QABUL_QILINDI: { ID: 4, NAME: 'Qabul qilindi' },
  SHAKLLANDI: { ID: 5, NAME: 'Shakllandi' },
  FAOL: { ID: 6, NAME: 'Faol' },
} as const

export const exchangeResults = {
  MUMKIN: { ID: 1, NAME: 'Mumkin' },
  MUMKIN_EMAS: { ID: 2, NAME: 'Mumkin emas' },
} as const

export const exchangeChannels = [
  { ID: 1, NAME: 'IMP · Individual reja' },
  { ID: 2, NAME: 'YaIDXP (my.gov.uz)' },
  { ID: 3, NAME: 'DXM' },
  { ID: 4, NAME: 'Baraka' },
] as const

const childPinflField = ['CHILD_PINFL', 'Bolaning 14 xonali JSHSHIRi. Yetakchi nollar saqlanishi uchun matn yuboriladi.'] as const
const voucherTypeField = ['VOUCHER_TYPE', 'Vaucher turi. ID — sonli identifikator, NAME — Bog‘cha yoki To‘garak.'] as const
const statusField = ['STATUS', 'Holat. ID — sonli identifikator, NAME — holat nomi.'] as const

type Field = readonly [name: string, description: string]
interface ExchangeContract {
  title: string
  actor: string
  direction: string
  request: readonly Field[]
  response: readonly Field[]
}

export const exchangeContracts = {
  intake: {
    title: 'Murojaatni qabul qilish',
    actor: 'IMPdagi individual reja tasdig‘i yoki YaIDXP, DXM va Baraka orqali yuborilgan murojaat',
    direction: 'Murojaat manbasi → Inson',
    request: [['SOURCE', 'Murojaat kanalining ID va NAME qiymatlari'], ['SOURCE_REFERENCE', 'Manbadagi murojaat yoki individual reja raqami'], ['BENEFICIARY_ID', 'Imtiyoz oluvchining tizimdagi identifikatori'], childPinflField, voucherTypeField],
    response: [['INTAKE_ID', 'Insondagi murojaat raqami'], statusField],
  },
  review: {
    title: 'Murojaatni tekshirish',
    actor: 'Insonda murojaatni ko‘rib chiquvchi mas’ul',
    direction: 'Inson ichida',
    request: [['INTAKE_ID', 'Ko‘rib chiqilayotgan murojaat']],
    response: [statusField, ['APPLICATION_ID', 'Ijobiy tekshiruvdan keyin shakllangan ariza raqami']],
  },
  issue: {
    title: 'Vaucher shakllantirish',
    actor: 'Inson tasdiqlangan arizani yuboradi, Imtiyozlar moduli vaucherni avtomatik yaratadi',
    direction: 'Inson → IHMA Imtiyozlar moduli',
    request: [['APPLICATION_ID', 'Tasdiqlangan ariza raqami'], ['BENEFICIARY_ID', 'Imtiyoz oluvchining tizimdagi identifikatori'], childPinflField, voucherTypeField],
    response: [['VOUCHER_ID', 'Tizimlararo identifikator'], ['DATE', 'Vaucher berilgan sana']],
  },
  publish: {
    title: 'Vaucher yozuvini Ta’limga yetkazish',
    actor: 'IHMA Imtiyozlar moduli',
    direction: 'IHMA → Ta’lim tizimining API si',
    request: [['VOUCHER_ID', 'Tizimlararo identifikator'], voucherTypeField, ['DATE', 'Berilgan sana']],
    response: [statusField],
  },
  notify: {
    title: 'Fuqaroni xabardor qilish',
    actor: 'IHMA, fuqaro uchun tanlangan kanallar orqali',
    direction: 'IHMA → MyGov va Baraka (tashqi) · MyIHMA va Telegram bot (ichki)',
    request: [['VOUCHER_ID', 'Vaucherga bog‘langan identifikator'], statusField],
    response: [],
  },
  citizen: {
    title: 'Vaucherni ko‘rish va kodni berish',
    actor: 'Fuqaro tanlagan muassasasiga vaucher IDsi va amaldagi kodni taqdim etadi',
    direction: 'Fuqaro kabineti yoki qog‘oz vaucher → fuqaro → muassasa',
    request: [],
    response: [['VOUCHER_ID', 'Tizimlararo identifikator'], ['DOC_NUMBER', 'Vaucher seriyasi va raqami'], childPinflField, voucherTypeField, statusField, ['DATE', 'Berilgan sana'], ['ACTIVATION_CODE', 'Amaldagi bir martalik kod'], ['INSTITUTION', 'Faol muassasaning ID va NAME qiymatlari. Muassasa biriktirilmagan bo‘lsa, null.']],
  },
  verify: {
    title: 'Faollashtirish kodini tekshirish',
    actor: 'Muassasa xodimi fuqaro bergan kodni kiritadi, IHMA uni tekshiradi',
    direction: 'Ta’lim tizimi → IHMA API si',
    request: [['VOUCHER_ID', 'Fuqaro taqdim etgan identifikator'], ['INSTITUTION_ID', 'So‘rov yuborgan muassasa identifikatori'], ['ACTIVATION_CODE', 'Fuqaro bergan kod · jurnalda niqoblanadi']],
    response: [['RESULT', 'Tekshiruv natijasining ID va NAME qiymatlari.'], ['AUTHORIZATION_ID', 'Ijobiy javobdagi bir martalik ruxsat'], ['EXPIRES_AT', 'Ruxsatning tugash vaqti'], ['REASON', 'Rad etilganida sabab']],
  },
  confirm: {
    title: 'Faollashtirish yoki ko‘chirishni tasdiqlash',
    actor: 'Muassasa xodimi tasdiqlaydi, IHMA biriktiruvni va kodni yangilaydi',
    direction: 'Ta’lim tizimi → IHMA API si',
    request: [['VOUCHER_ID', 'Vaucher identifikatori'], ['INSTITUTION_ID', 'Tanlangan muassasa identifikatori'], ['AUTHORIZATION_ID', 'IHMA bergan ruxsat'], ['ACTIVATED_ON', 'Faollashtirish sanasi']],
    response: [statusField, ['VOUCHER_ID', 'Biriktirilgan vaucher'], ['PREVIOUS_INSTITUTION_ID', 'Ko‘chirishda yopilgan biriktiruv']],
  },
  payment: {
    title: 'Oylik qoplama yozuvini yuborish',
    actor: 'Ta’lim tizimi amalda to‘langan summalarni yuboradi, IHMA qabul qiladi',
    direction: 'Ta’lim tizimi → IHMA API si',
    request: [['PAYMENT_ID', 'Oylik yozuv identifikatori'], ['VOUCHER_ID', 'Vaucher identifikatori'], ['INSTITUTION_ID', 'Xizmat ko‘rsatgan muassasa'], ['MONTH', 'Hisob-kitob oyi · YYYY-MM'], ['PAID_AMOUNT', 'Amalda to‘langan summa, so‘m'], ['TRAVEL_PAID_AMOUNT', 'To‘garak uchun amalda to‘langan yo‘lkira, so‘m']],
    response: [statusField],
  },
} satisfies Record<string, ExchangeContract>

export type ExchangeStep = keyof typeof exchangeContracts

type ContractExample = { request?: ExchangePayload; response?: ExchangePayload; rejected?: ExchangePayload }

export const exchangeExamples: Record<ExchangeStep, ContractExample> = {
  intake: {
    request: { SOURCE: exchangeChannels[0], SOURCE_REFERENCE: 'REJA-001', BENEFICIARY_ID: 501, CHILD_PINFL: exampleChildPinfl, VOUCHER_TYPE: exchangeVoucherTypes.education },
    response: { INTAKE_ID: 1, STATUS: exchangeStatuses.TEKSHIRUVDA },
  },
  review: {
    request: { INTAKE_ID: 1 },
    response: { STATUS: exchangeStatuses.TASDIQLANDI, APPLICATION_ID: 1 },
    rejected: { STATUS: exchangeStatuses.RAD_ETILDI },
  },
  issue: {
    request: { APPLICATION_ID: 1, BENEFICIARY_ID: 501, CHILD_PINFL: exampleChildPinfl, VOUCHER_TYPE: exchangeVoucherTypes.education },
    response: { VOUCHER_ID: 1022, DATE: '2026-12-01' },
  },
  publish: {
    request: { VOUCHER_ID: 1022, VOUCHER_TYPE: exchangeVoucherTypes.education, DATE: '2026-12-01' },
    response: { STATUS: exchangeStatuses.QABUL_QILINDI },
  },
  notify: {
    request: { VOUCHER_ID: 1022, STATUS: exchangeStatuses.SHAKLLANDI },
  },
  citizen: {
    response: {
      VOUCHER_ID: 1022, DOC_NUMBER: 'TG-0001022', CHILD_PINFL: exampleChildPinfl,
      VOUCHER_TYPE: exchangeVoucherTypes.education, STATUS: exchangeStatuses.FAOL, DATE: '2026-12-01',
      ACTIVATION_CODE: '123456', INSTITUTION: { ID: 201, NAME: '1-son bolalar markazi' },
    },
  },
  verify: {
    request: { VOUCHER_ID: 1022, INSTITUTION_ID: 202, ACTIVATION_CODE: '123456' },
    response: { RESULT: exchangeResults.MUMKIN, AUTHORIZATION_ID: 1, EXPIRES_AT: '2026-12-01T09:05:00+05:00' },
    rejected: { RESULT: exchangeResults.MUMKIN_EMAS, REASON: 'Kod noto‘g‘ri yoki avval ishlatilgan.' },
  },
  confirm: {
    request: {
      VOUCHER_ID: 1022, INSTITUTION_ID: 202, AUTHORIZATION_ID: 1, ACTIVATED_ON: '2026-12-01',
    },
    response: { STATUS: exchangeStatuses.FAOL, VOUCHER_ID: 1022, PREVIOUS_INSTITUTION_ID: 201 },
  },
  payment: {
    request: {
      PAYMENT_ID: 1, VOUCHER_ID: 1022, INSTITUTION_ID: 202, MONTH: '2026-12',
      PAID_AMOUNT: 240000, TRAVEL_PAID_AMOUNT: 40000,
    },
    response: { STATUS: exchangeStatuses.QABUL_QILINDI },
  },
}
