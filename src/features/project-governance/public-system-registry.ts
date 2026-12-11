import { navigatorQuery, type NavigatorView } from './registry-navigation'

export const systemStatuses = {
  planned: 'Rejalashtirilgan',
  development: 'Ishlab chiqilmoqda',
  testing: 'Sinovda',
  operational: 'Foydalanishda',
  archived: 'Arxivlangan',
  unknown: 'Belgilanmagan',
}

export interface PublicSystemRecord {
  id: string
  parentId: string
  kind: 'system' | 'module' | 'submodule'
  title: string
  abbreviation?: string
  purpose: string
  services?: string
  audience?: string
  status: keyof typeof systemStatuses
}

// The public page consumes this catalog directly. Internal records are loaded only by the NASP workspace.
export const publicSystemCatalog: readonly PublicSystemRecord[] = [
  {
    id: 'yami-h', parentId: '', kind: 'system', title: 'Yagona milliy ijtimoiy himoya axborot tizimi',
    abbreviation: 'YaMIH AT', status: 'operational',
    purpose: 'Ijtimoiy himoya xizmatlari va ular bilan bog‘liq jarayonlarni yagona axborot tizimi orqali yuritish.',
    services: 'Ijtimoiy xizmatlarga murojaatlar va xizmat natijalarini yuritish',
    audience: 'Agentlik xodimlari va hududiy bo‘linmalar',
  },
  {
    id: 'ijtimoiy-xizmatlar', parentId: 'yami-h', kind: 'module', title: 'Ijtimoiy xizmatlar', status: 'operational',
    purpose: 'Ijtimoiy xizmatlarga oid murojaatlar va ularni ko‘rib chiqish jarayonini yuritish.',
    services: 'Murojaatlarni ro‘yxatga olish va natijalarini kuzatish',
  },
  {
    id: 'hududiy-texnik-yordam', parentId: 'ijtimoiy-xizmatlar', kind: 'submodule', title: 'Hududiy texnik yordam reyestri', status: 'planned',
    purpose: 'Hududlardan keladigan texnik yordam murojaatlarini qayd etish va ularning holatini kuzatish.',
  },
  {
    id: 'inson-uchun', parentId: 'yami-h', kind: 'module', title: 'Inson uchun', status: 'testing',
    purpose: 'Ijtimoiy xizmatlar bo‘yicha ish jarayonini yuritish.',
  },
  {
    id: 'regional-centers', parentId: 'yami-h', kind: 'module', title: 'Hududiy ijtimoiy xizmatlar markazlari moduli', abbreviation: 'HIXM', status: 'unknown',
    purpose: 'Xizmat ko‘rsatuvchi markazlar, mavjud xizmatlar, yo‘llanmalar, navbat va xizmat natijalarini yuritish.',
  },
  {
    id: 'social-benefits', parentId: 'yami-h', kind: 'module', title: 'Yagona ijtimoiy platforma', status: 'unknown',
    purpose: 'Fuqaro va oilaning ijtimoiy yordami, xizmatlari va imtiyozlari bo‘yicha ma’lumotlarni bir joyda ko‘rsatish.',
  },
  {
    id: 'transport-benefits', parentId: 'yami-h', kind: 'module', title: 'Ijtimoiy imtiyozlar', status: 'unknown',
    purpose: 'Transport imtiyozlari, bog‘cha va to‘garak vaucherlari jarayonlarini yuritish.',
  },
  {
    id: 'transport-tickets', parentId: 'transport-benefits', kind: 'submodule', title: 'Transport imtiyozlari', status: 'unknown',
    purpose: 'Imtiyozli chiptalar, chipta amallari va oylik buyurtmanomalarni yuritish.',
  },
  {
    id: 'btv', parentId: 'transport-benefits', kind: 'submodule', title: 'Bog‘cha va to‘garak vaucherlari', abbreviation: 'BTV', status: 'unknown',
    purpose: 'Bog‘cha va to‘garak vaucherlari bo‘yicha arizalar, vaucherning amal qilishi va hisobotlarni yuritish.',
  },
  {
    id: 'iptk', parentId: 'yami-h', kind: 'module', title: 'Ijtimoiy-psixiatrik-tibbiy komissiya', abbreviation: 'IPTK', status: 'unknown',
    purpose: 'Komissiyaga kelib tushgan arizalarni ro‘yxatga olish va ko‘rib chiqish jarayonini yuritish.',
  },
  {
    id: 'ptpk', parentId: 'yami-h', kind: 'module', title: 'Psixologik-tibbiy-pedagogik komissiya', abbreviation: 'PTPK 2.0', status: 'unknown',
    purpose: 'Bolani aniqlashdan individual reja, xizmatlar va natijaviy monitoringgacha bo‘lgan jarayonni yuritish.',
  },
  {
    id: 'ei', parentId: 'yami-h', kind: 'module', title: 'Erta aralashuv moduli', status: 'unknown',
    purpose: 'Uch yoshgacha bo‘lgan bolalarni erta aniqlash, yordam xizmatlari va oilani qo‘llab-quvvatlash jarayonini yuritish.',
  },
  {
    id: 'muruvvat', parentId: 'yami-h', kind: 'module', title: 'Muruvvat', status: 'unknown',
    purpose: 'Muruvvat internat uylariga oid arizalar, muassasalar ma’lumotlari va hisobotlar bilan ishlash.',
  },
  {
    id: 'snav', parentId: 'yami-h', kind: 'module', title: 'Ijtimoiy navigator', status: 'unknown',
    purpose: 'Ijtimoiy xizmatlarni izlash, xizmat yo‘nalishlari va hududiy ma’lumotlarni ko‘rish.',
  },
  {
    id: 'palliative-care', parentId: 'yami-h', kind: 'module', title: 'Bolalar palliativ yordami', status: 'unknown',
    purpose: 'Yo‘llanmadan statsionar yoki mobil yordam hamda keyingi kuzatuvgacha bo‘lgan jarayonni yuritish.',
  },
  {
    id: 'namuna-xizmat-natijalari', parentId: 'ijtimoiy-xizmatlar', kind: 'submodule', title: 'Xizmat natijalari monitoringi', status: 'development',
    purpose: 'Xizmat ko‘rsatish natijalarini hudud va davr kesimida taqqoslash.',
  },
  {
    id: 'namuna-yagona-murojaat', parentId: '', kind: 'system', title: 'Yagona murojaatlar platformasi', abbreviation: 'YMP', status: 'operational',
    purpose: 'Telefon, veb va hududiy kanallardan kelgan murojaatlarni ro‘yxatga olish va javob muddatlarini boshqarish.',
  },
  {
    id: 'namuna-qongiroqlar', parentId: 'namuna-yagona-murojaat', kind: 'module', title: 'Qo‘ng‘iroqlar va navbat', status: 'operational',
    purpose: 'Operatorlar navbati, o‘tkazib yuborilgan qo‘ng‘iroqlar va qayta bog‘lanish vazifalarini yuritish.',
  },
  {
    id: 'namuna-javob-muddatlari', parentId: 'namuna-qongiroqlar', kind: 'submodule', title: 'Javob muddatlari nazorati', status: 'testing',
    purpose: 'Muddatga yaqinlashgan murojaatlarni ajratish va mas’ullarga eslatish.',
  },
  {
    id: 'namuna-tahlil', parentId: '', kind: 'system', title: 'Hududiy tahlil portali', abbreviation: 'HTP', status: 'development',
    purpose: 'Ijtimoiy dasturlar qamrovi va xizmatlar dinamikasini hududlar bo‘yicha kuzatish.',
  },
  {
    id: 'namuna-hududiy-korsatkichlar', parentId: 'namuna-tahlil', kind: 'module', title: 'Hududiy ko‘rsatkichlar paneli', status: 'testing',
    purpose: 'Hududlar bo‘yicha xizmatlar, murojaatlar va qamrov ko‘rsatkichlarini ko‘rsatish.',
  },
  {
    id: 'namuna-hujjat-arxivi', parentId: '', kind: 'system', title: 'Xizmat hujjatlari arxivi', abbreviation: 'XHA', status: 'planned',
    purpose: 'Yakunlangan xizmat ishlari hujjatlarini indekslash va mas’ul xodimlarga qidiruv imkonini berish.',
  },
  {
    id: 'namuna-eski-hisobotlar', parentId: 'namuna-tahlil', kind: 'module', title: 'Avvalgi hisobotlar arxivi', status: 'archived',
    purpose: 'Avvalgi davr jadvallari va tasdiqlangan hisobotlar nusxalarini ko‘rish.',
  },
]

export function publicRegistryLocation(id?: string, view: NavigatorView = 'catalog') {
  return { name: 'public-system-registry', params: { recordId: id ?? '' }, query: { view: navigatorQuery(view) } }
}
