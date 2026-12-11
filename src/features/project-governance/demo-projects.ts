import type { Project, Stage } from './domain'
import type { ProjectHierarchy } from './hierarchy'

export interface DemoProject extends Pick<Project, 'id' | 'title' | 'purpose' | 'results' | 'solution'>, ProjectHierarchy {
  stage: Stage
  systemRecordId: string
  monthlyRate?: number
}

export const demoProjects: readonly DemoProject[] = [
  {
    id: 'LY-2026-001', title: 'Ijtimoiy xizmatlar arizalari va yo‘llanmalarini raqamlashtirish', stage: 'active',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'ijtimoiy-xizmatlar',
    purpose: 'Hududiy xizmatlarga kelgan murojaatni ro‘yxatdan o‘tkazish, xizmatga yo‘naltirish va ijro holatini bitta jarayonda yuritish.',
    results: 'Ariza va yo‘llanma bog‘lanadi. Hududiy mas’ul har bir ishning navbati va joriy holatini ko‘ra oladi.',
    solution: 'Ariza kartasi, xizmatga yo‘llanma va ruxsatga qarab ko‘rinadigan holatlar tarixi.',
  },
  {
    id: 'LY-2026-002', title: 'Ijtimoiy navigator: hududiy xizmatlar katalogini kengaytirish', stage: 'council', systemRecordId: 'snav', monthlyRate: 16000000,
    purpose: 'Fuqaro va operatorga xizmatni hudud, xizmat turi hamda murojaat qilish sharti bo‘yicha topish imkonini berish.',
    results: 'Xizmat kartasida qamrov hududi va murojaat tartibi ko‘rinadi. Hudud kesimida takrorlangan yozuvlar aniqlanadi.',
    solution: 'Hudud va xizmat turi bo‘yicha filtrlar, katalog kartasi va tahrirlarni mas’ulga yuborish.',
  },
  {
    id: 'LY-2026-003', title: 'Hududiy texnik yordam murojaatlarini ro‘yxatga olish', stage: 'draft',
    kind: 'submodule', parentId: 'LY-2026-001', systemRecordId: 'hududiy-texnik-yordam', monthlyRate: 13000000,
    purpose: 'Hududiy xodimlarning texnik yordam so‘rovlarini toifalash va javob berish muddatlarini kuzatish.',
    results: 'Murojaat mas’ulga biriktiriladi. Takroriy nosozliklar va ochiq murojaatlar bo‘yicha hisobot shakllanadi.',
    solution: 'Murojaat kartasi, ustuvorlik, mas’ulga biriktirish va yechim tarixi.',
  },
  {
    id: 'LY-2026-004', title: 'Ijtimoiy xizmat natijalarini hududlar kesimida kuzatish', stage: 'returned',
    parentId: 'LY-2026-001', systemRecordId: 'ijtimoiy-xizmatlar', monthlyRate: 14000000,
    purpose: 'Rejalashtirilgan va amalda ko‘rsatilgan xizmatlar o‘rtasidagi tafovutni hududlar bo‘yicha aniqlash.',
    results: 'Xizmat natijalari hudud, xizmat turi va davr bo‘yicha jamlanadi.',
    solution: 'Natijalarni holat va hudud bo‘yicha guruhlash, yig‘ma hisobot va eksport.',
  },
  {
    id: 'LY-2026-005', title: 'Inson uchun modulida xizmat natijalarini qayd etishni takomillashtirish', stage: 'concept',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'inson-uchun', monthlyRate: 18000000,
    purpose: 'Xizmat ko‘rsatish rejasidagi vazifalar, ijro sanasi va natijani yagona yozuvda kuzatish.',
    results: 'Har bir xizmat bo‘yicha mas’ul, bajarilish sanasi va xizmat natijasi ko‘rinadi.',
    solution: 'Xizmat rejasi shakli, ijro qaydi va yakuniy ko‘rsatkichlar.',
  },
  {
    id: 'LY-2026-006', title: 'YaMIH AT platformasini rivojlantirish', stage: 'draft', kind: 'system', systemRecordId: 'yami-h', monthlyRate: 0,
    purpose: 'YaMIH AT doirasidagi modullarni rivojlantirish ishlarini umumiy loyiha portfelida yuritish.',
    results: 'Modul ishlari, kelishuv bosqichlari va moliyalashtirish holati tizim pasportidan kuzatiladi.',
    solution: 'Tizim va modullar reyestri, loyiha bog‘lanishlari va portfel bo‘yicha jamlanma.',
  },
  {
    id: 'LY-2026-007', title: 'HIXM: yo‘llanma va xizmat navbatini raqamlashtirish', stage: 'requirements',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'regional-centers', monthlyRate: 22000000,
    purpose: 'Markazga yuborilgan yo‘llanmani xizmat turi va markaz quvvatiga qarab navbatga qo‘yish.',
    results: 'Yo‘llanma yuborilganidan xizmat yakunigacha bo‘lgan holatlar hamda mavjud o‘rinlar kuzatiladi.',
    solution: 'Markaz va xizmat katalogi, navbat, bron hamda xizmat natijasini qayd etish.',
  },
  {
    id: 'LY-2026-008', title: 'Ijtimoiy imtiyozlar: chipta va vaucher jarayonlarini rivojlantirish', stage: 'concept',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'transport-benefits', monthlyRate: 20000000,
    purpose: 'Transport chiptalari va ta’lim xizmatlari uchun vaucherlar bo‘yicha ish jarayonlarini bir modulda yuritish.',
    results: 'Har bir imtiyoz turi bo‘yicha ariza, amaldagi holat va davriy hisobot ajratib ko‘rsatiladi.',
    solution: 'Imtiyoz turlari katalogi, bog‘langan arizalar va xizmat turlari bo‘yicha hisobot.',
  },
  {
    id: 'LY-2026-009', title: 'BTV: bog‘cha va to‘garak vaucherini shakllantirish va faollashtirish', stage: 'assignment',
    kind: 'submodule', parentId: 'LY-2026-008', systemRecordId: 'btv', monthlyRate: 18000000,
    purpose: 'Bog‘cha va to‘garak uchun moslikni tekshirish, ariza ochish va vaucher faollashuvini qayd etish.',
    results: 'Vaucher yuborilishi va faollashuvi kuzatiladi. Qabul qilingan oylik to‘lov ma’lumotlari hisobotda ko‘rinadi.',
    solution: 'Ariza va vaucher reyestri, tashqi ta’lim tizimi bilan almashinuv va oylik hisobot.',
  },
  {
    id: 'LY-2026-010', title: 'Transport imtiyozlari: chipta berish va qaytarish amallarini yuritish', stage: 'ordered',
    kind: 'submodule', parentId: 'LY-2026-008', systemRecordId: 'transport-tickets', monthlyRate: 17500000,
    purpose: 'Imtiyozli chiptaning berilishi, qaytarilishi va safarda ishlatilishini bog‘langan yozuvlarda kuzatish.',
    results: 'Chipta amallari va tashuvchining oylik buyurtmanomasi holati ko‘rinadi.',
    solution: 'Chipta amallari reyestri, tashuvchilar bilan integratsiya va oy kesimidagi hisobot.',
  },
  {
    id: 'LY-2026-011', title: 'IPTK: komissiya arizalari bo‘yicha oylik hisobot', stage: 'council',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'iptk', monthlyRate: 12500000,
    purpose: 'Komissiyaga kelgan arizalar va ko‘rib chiqish natijalarini hudud va oy bo‘yicha jamlash.',
    results: 'Kelib tushgan va ko‘rib chiqilgan arizalar soni bo‘yicha oylik yig‘ma shakllanadi.',
    solution: 'Ariza sanasi, komissiya va joriy holat bo‘yicha filtrlar hamda hisobot eksporti.',
  },
  {
    id: 'LY-2026-012', title: 'PTPK 2.0: individual rejalar va natijaviy monitoring', stage: 'technical',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'ptpk', monthlyRate: 21000000,
    purpose: 'Komissiya ko‘rigidan o‘tgan bola uchun individual reja tuzish va xizmatlar natijasini qayd etish.',
    results: 'Rejadagi xizmat turlari, ijro holati va takroriy ko‘rik natijalari bog‘lanadi.',
    solution: 'Individual reja, xizmatlar tarixi va natijalar monitoringi.',
  },
  {
    id: 'LY-2026-013', title: 'Erta aralashuv: bolalar xizmatlari va davomat monitoringi', stage: 'requirements',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'ei', monthlyRate: 16500000,
    purpose: 'Erta aniqlangan bolalarga tavsiya etilgan xizmatlar va amalda qatnashgan mashg‘ulotlarni kuzatish.',
    results: 'Markazlar bo‘yicha bolasiga xizmat tavsiya qilingan oilalar va davomati qayd etilgan bolalar kesimi olinadi.',
    solution: 'Yo‘llanma, qatnovni qayd etish va hududiy monitoring ko‘rinishi.',
  },
  {
    id: 'LY-2026-014', title: 'Muruvvat: internat uylariga arizalar va qabul holatini kuzatish', stage: 'returned',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'muruvvat', monthlyRate: 15500000,
    purpose: 'Internat uyiga joylashtirish uchun kelgan arizalarni tegishli muassasa va mavjud o‘rinlar bilan bog‘lash.',
    results: 'Ariza, tavsiya etilgan muassasa va qabul holati bo‘yicha shaffof kuzatuv shakllanadi.',
    solution: 'Muassasalar katalogi, joylashtirish arizalari va hududiy hisobot.',
  },
  {
    id: 'LY-2026-015', title: 'Yagona ijtimoiy platforma: fuqaro va oila pasportini kengaytirish', stage: 'concept',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'social-benefits', monthlyRate: 20500000,
    purpose: 'Fuqaro va oila pasportida ko‘rsatilgan ijtimoiy xizmatlar, yordam va imtiyozlarni bir joyda ko‘rsatish.',
    results: 'Vakolatli xodim oila kesimida xizmatlarning turi, davri va holatini ko‘ra oladi.',
    solution: 'Fuqaro va oila kesimidagi kartalar, manba ma’lumotlarga bog‘lanish va xizmatlar tarixi.',
  },
  {
    id: 'LY-2026-016', title: 'Bolalar palliativ yordami: yo‘llanma va keyingi kuzatuv', stage: 'draft',
    kind: 'module', parentId: 'LY-2026-006', systemRecordId: 'palliative-care', monthlyRate: 15000000,
    purpose: 'Yo‘llanma berilgan bolalar uchun statsionar yoki mobil yordam hamda keyingi kuzatuvni bog‘lash.',
    results: 'Qabul, xizmat turi va keyingi tashrif holati har bir yo‘llanma bo‘yicha ko‘rinadi.',
    solution: 'Yo‘llanma kartasi, xizmat tashrifi va kuzatuv jadvali.',
  },
]
