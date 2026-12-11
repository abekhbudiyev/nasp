<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Plus, Trash2, X } from 'lucide-vue-next'
import { useGovernanceStore } from '../store'
import { projectKindLabels } from '../hierarchy'
import { blankSystemRecord, systemParentOptions, systemStatuses, type SystemRecord } from '../system-registry'
import { passportAmounts, passportDates, passportPeople, validateSystemPassport } from '../system-passport'

const emit = defineEmits<{ saved: [record: SystemRecord] }>()
const store = useGovernanceStore()
const dialog = ref<HTMLDialogElement>()
const form = ref(blankSystemRecord())
const error = ref('')
const editGroups = { basic: 'Asosiy', development: 'Ishlab chiqish', finance: 'Mablag‘', documents: 'Xizmat va hujjatlar' } as const
const activeGroup = ref<keyof typeof editGroups>('basic')
const parents = computed(() => systemParentOptions(store.systemRegistry, form.value.id, form.value.kind))
const units = computed(() => store.directory.units.filter(unit => unit.active || unit.id === form.value.unitId))

function open(record?: SystemRecord, parent?: SystemRecord) {
  form.value = record
    ? { ...record, passport: validateSystemPassport(record.passport), documents: record.documents.map(document => ({ ...document })) }
    : {
        ...blankSystemRecord(),
        kind: parent ? (parent.kind === 'system' ? 'module' : 'submodule') : 'system',
        parentId: parent?.id ?? '',
      }
  error.value = ''
  activeGroup.value = 'basic'
  dialog.value?.showModal()
  if (dialog.value) dialog.value.scrollTop = 0
}

function changeKind() {
  if (!parents.value.some(parent => parent.id === form.value.parentId)) form.value.parentId = ''
}

function changeAmount(key: keyof typeof passportAmounts, event: Event) {
  const field = event.target as HTMLInputElement
  form.value.passport.amounts[key] = field.value === '' ? null : field.valueAsNumber
}

function selectGroup(group: keyof typeof editGroups) {
  activeGroup.value = group
  if (dialog.value) dialog.value.scrollTop = 0
}

async function save(event: SubmitEvent) {
  const invalid = (event.currentTarget as HTMLFormElement)
    .querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input:invalid, select:invalid, textarea:invalid')
  if (invalid) {
    const group = invalid.closest<HTMLElement>('section[data-edit-group]')?.dataset.editGroup as keyof typeof editGroups | undefined
    if (group) selectGroup(group)
    await nextTick()
    invalid.reportValidity()
    return
  }
  try {
    const record = store.saveSystemRecord(form.value)
    dialog.value?.close()
    emit('saved', record)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Reyestr kartasini saqlab bo‘lmadi.'
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="gov-dialog registry-editor" aria-labelledby="registry-editor-title">
    <form novalidate @submit.prevent="save">
      <header>
        <h2 id="registry-editor-title">{{ form.id ? 'Reyestr kartasini tahrirlash' : 'Reyestrga yozuv qo‘shish' }}</h2>
        <button type="button" aria-label="Yopish" @click="dialog?.close()"><X :size="20" /></button>
      </header>
      <nav class="registry-editor-groups" aria-label="Tahrirlash bo‘limlari">
        <button v-for="(label, key) in editGroups" :key="key" type="button" :aria-pressed="activeGroup === key" @click="selectGroup(key)">{{ label }}</button>
      </nav>
      <section v-show="activeGroup === 'basic'" data-edit-group="basic">
        <div class="gov-form-grid">
          <label>Rasmiy nomi<input v-model.trim="form.title" required></label>
          <label>Qisqartmasi<input v-model.trim="form.abbreviation"></label>
          <label>Yozuv turi
            <select v-model="form.kind" @change="changeKind">
              <option v-for="kind in (['system', 'module', 'submodule'] as const)" :key="kind" :value="kind">{{ projectKindLabels[kind] }}</option>
            </select>
          </label>
          <label v-if="form.kind !== 'system'">Yuqori turuvchi tizim yoki modul
            <select v-model="form.parentId" required>
              <option value="">Tanlang</option>
              <option v-for="parent in parents" :key="parent.id" :value="parent.id">{{ parent.abbreviation || parent.title }}</option>
            </select>
            <small v-if="!parents.length">Avval mos yuqori turuvchi yozuvni yarating.</small>
          </label>
          <label class="gov-full">Vazifasi<textarea v-model.trim="form.purpose" rows="2" required /></label>
          <label>Holati
            <select v-model="form.status">
              <option v-for="(label, status) in systemStatuses" :key="status" :value="status">{{ label }}</option>
            </select>
          </label>
          <label>Ishga tushirilgan sana<input v-model="form.launchedOn" type="date"></label>
          <label>So‘nggi tekshirilgan sana<input v-model="form.reviewedOn" type="date"></label>
        </div>
      </section>
      <section v-show="activeGroup === 'development'" data-edit-group="development">
        <h3>Ishlab chiqish asosi va natijalari</h3>
        <div class="gov-form-grid">
          <label class="gov-full">Asos hujjati nomi<input v-model.trim="form.legalBasis" placeholder="Buyruq, qaror, topshiriq yoki bayonnoma"></label>
          <label>Hujjat raqami<input v-model.trim="form.passport.basisNumber"></label>
          <label>Hujjat sanasi<input v-model="form.passport.basisDate" type="date"></label>
          <label>Tegishli band<input v-model.trim="form.passport.basisClause"></label>
          <label>Asos hujjati havolasi<input v-model.trim="form.passport.basisUrl" type="url" placeholder="https://"></label>
          <label class="gov-full">Kutilgan natijalar<textarea v-model.trim="form.passport.expectedResults" rows="2" /></label>
          <label class="gov-full">O‘lchangan natijalar<textarea v-model.trim="form.passport.measuredResults" rows="2" /></label>
        </div>
      </section>
      <section v-show="activeGroup === 'development'" data-edit-group="development">
        <h3>Tashabbuskor va ijrochilar</h3>
        <div class="gov-form-grid">
          <label v-for="(label, key) in passportPeople" :key="key">{{ label }}<input v-model.trim="form.passport.people[key]"></label>
        </div>
      </section>
      <section v-show="activeGroup === 'development'" data-edit-group="development">
        <h3>Ishlab chiqish sanalari</h3>
        <div class="gov-form-grid">
          <label v-for="(label, key) in passportDates" :key="key">{{ label }}<input v-model="form.passport.dates[key]" type="date"></label>
          <label class="gov-full">Haqiqiy sanalar manbasi<input v-model.trim="form.passport.dateSource" placeholder="Hujjat raqami yoki yozuvga havola"></label>
          <label class="gov-full">Yirik yangilanishlar tarixi<textarea v-model.trim="form.passport.milestones" rows="2" placeholder="Sana va bajarilgan ish" /></label>
        </div>
      </section>
      <section v-show="activeGroup === 'finance'" data-edit-group="finance">
        <div class="gov-form-grid">
          <label v-for="(label, key) in passportAmounts" :key="key">
            {{ label }}, so‘m
            <input type="number" min="0" step="1" :value="form.passport.amounts[key]" @input="changeAmount(key, $event)">
          </label>
          <label>Moliyalashtirish manbasi<input v-model.trim="form.passport.fundingSource" placeholder="Budjet, jamg‘arma yoki boshqa manba"></label>
          <label>Hisobot sanasi<input v-model="form.passport.financeAsOf" type="date"></label>
          <label class="gov-full">Summalarni tasdiqlovchi manba<input v-model.trim="form.passport.financeSource" placeholder="Moliyaviy hisobot raqami yoki havolasi"></label>
        </div>
      </section>
      <section v-show="activeGroup === 'documents'" data-edit-group="documents">
        <h3>Xizmatlar va kirish</h3>
        <div class="gov-form-grid">
          <label class="gov-full">Xizmatlar yoki jarayonlar<textarea v-model.trim="form.services" rows="2" /></label>
          <label>Foydalanuvchilar<input v-model.trim="form.audience"></label>
          <label>Hududiy qamrov<input v-model.trim="form.coverage"></label>
          <label>Tizim manzili<input v-model.trim="form.accessUrl" type="url" placeholder="https://"></label>
          <label>Texnik yordam kanali<input v-model.trim="form.support"></label>
          <label class="gov-full">Kirish va ruxsat olish tartibi<textarea v-model.trim="form.accessInstructions" rows="2" /></label>
          <label>Mas’ul bo‘linma
            <select v-model="form.unitId">
              <option value="">Belgilanmagan</option>
              <option v-if="form.unitId && !units.some(unit => unit.id === form.unitId)" :value="form.unitId">{{ store.registryUnitName(form) }}</option>
              <option v-for="unit in units" :key="unit.id" :value="unit.id">{{ unit.name }} · {{ store.organizationName(unit.organizationId) }}</option>
            </select>
          </label>
          <label>Biznes egasi<input v-model.trim="form.businessOwner"></label>
          <label>Texnik mas’ul<input v-model.trim="form.technicalOwner"></label>
          <label>Xizmat ko‘rsatuvchi tashkilot<input v-model.trim="form.provider"></label>
        </div>
      </section>
      <section v-show="activeGroup === 'documents'" data-edit-group="documents">
        <h3>Integratsiyalar va hujjatlar</h3>
        <div class="gov-form-grid">
          <label class="gov-full">Integratsiyalar va almashinuv yo‘nalishi<textarea v-model.trim="form.integrations" rows="2" /></label>
          <label>Ma’lumotlar egasi va manbasi<input v-model.trim="form.dataOwner"></label>
        </div>
        <div v-for="(document, index) in form.documents" :key="index" class="registry-document-fields">
          <label class="gov-field">Hujjat nomi<input v-model.trim="document.title" required></label>
          <label class="gov-field">Hujjat manzili<input v-model.trim="document.url" type="url" required></label>
          <button type="button" :aria-label="`${index + 1}-hujjat havolasini olib tashlash`" @click="form.documents.splice(index, 1)"><Trash2 :size="15" /></button>
        </div>
        <button type="button" @click="form.documents.push({ title: '', url: '' })"><Plus :size="15" /> Hujjat havolasi</button>
      </section>
      <div class="registry-editor-footer">
        <p v-if="error" class="gov-warning" role="alert">{{ error }}</p>
        <footer>
          <button type="button" @click="dialog?.close()">Bekor qilish</button>
          <button type="submit" class="gov-primary">Kartani saqlash</button>
        </footer>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.registry-editor { max-width: min(760px, calc(100vw - 30px)); }
.registry-editor section { margin-top: 14px; }
.registry-editor section + section { border-top: 1px solid var(--border); padding-top: 14px; }
.registry-editor-groups { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 14px; }
.registry-editor-groups button[aria-pressed="true"] { color: var(--foreground); background: color-mix(in srgb, #16a99c 12%, var(--card)); font-weight: 650; }
.registry-editor h3 { font-size: 14px; margin: 0; }
.registry-editor .gov-form-grid { margin-top: 12px; }
.registry-editor :is(input, select, textarea) { width: 100%; min-width: 0; }
.registry-document-fields { display: grid; grid-template-columns: 1fr 1fr auto; align-items: center; gap: 10px; }
.registry-editor-footer { position: sticky; bottom: -25px; padding: 10px 0 18px; background: var(--card); }
.registry-editor-footer footer { margin: 0; }
</style>
