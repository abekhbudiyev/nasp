<script setup lang="ts">
import { computed } from 'vue'
import { exchangeContracts, exchangeExamples, type ExchangeStep } from './exchange-contracts'
const props = defineProps<{ step: ExchangeStep; expanded?: boolean; showJson?: boolean }>()
const contract = computed(() => exchangeContracts[props.step])
const examples = computed(() => exchangeExamples[props.step])
</script>

<template>
  <div class="contract">
    <p class="contract-actor"><strong>Bajaruvchi</strong> {{ contract.actor }}</p>
    <p class="contract-route">{{ contract.direction }}</p>
    <details :open="expanded || undefined">
      <summary>{{ showJson ? 'Ma’lumotlar tarkibi va JSON' : 'Ma’lumotlar tarkibi' }}</summary>
      <div class="contract-fields">
        <div v-if="contract.request.length">
          <h4>{{ step === 'review' ? 'Tekshiruv uchun' : 'Yuboriladi' }}</h4>
          <dl><div v-for="[field, description] in contract.request" :key="field"><dt>{{ field }}</dt><dd>{{ description }}</dd></div></dl>
          <div v-if="showJson && examples.request" class="contract-json">
            <h4>So‘rov JSON</h4>
            <pre><code>{{ JSON.stringify(examples.request, null, 2) }}</code></pre>
          </div>
        </div>
        <div v-if="contract.response.length">
          <h4>{{ step === 'citizen' ? 'Fuqaroga ko‘rinadi' : 'Natija' }}</h4>
          <dl><div v-for="[field, description] in contract.response" :key="field"><dt>{{ field }}</dt><dd>{{ description }}</dd></div></dl>
          <template v-if="showJson">
            <div v-if="examples.response" class="contract-json">
              <h4>{{ step === 'citizen' ? 'Kabinet ma’lumoti JSON' : 'Javob JSON' }}</h4>
              <pre><code>{{ JSON.stringify(examples.response, null, 2) }}</code></pre>
            </div>
            <div v-if="examples.rejected" class="contract-json">
              <h4>Rad javobi JSON</h4>
              <pre><code>{{ JSON.stringify(examples.rejected, null, 2) }}</code></pre>
            </div>
          </template>
        </div>
      </div>
    </details>
  </div>
</template>

<style scoped>
.contract { display:grid; gap:4px; padding:9px 11px; background:var(--accent); border-radius:7px; font-size:13px; overflow-wrap:anywhere; }
.contract-actor strong { margin-inline-end:5px; }
.contract-route { color:var(--muted-foreground); }
summary { cursor:pointer; width:fit-content; color:var(--primary); font-weight:600; padding-block:3px; }
.contract-fields { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:12px; margin-block:5px; }
h4 { font-size:12px; font-weight:680; margin-bottom:5px; }
dl > div { padding-block:4px; border-top:1px solid var(--border); }
dt { font:600 11px var(--font-mono, monospace); }
dd { color:var(--muted-foreground); font-size:12px; }
.contract-json { margin-top:10px; }
.contract-json pre { padding:9px 10px; border:1px solid var(--border); border-radius:6px; background:var(--card); white-space:pre-wrap; overflow-wrap:anywhere; font-size:12px; }
</style>
