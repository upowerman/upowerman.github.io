<template>
  <div class="bento-card bento-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
    <!-- 背景微氛围光 -->
    <div class="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-2xl" />

    <div class="flex items-center justify-between gap-2 relative">
      <div class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <Fingerprint class="w-4 h-4" />
        </div>
        <span class="text-xs font-semibold text-zinc-700 dark:text-zinc-200">极速 UUID</span>
      </div>

      <!-- v4 / v7 切换 -->
      <div class="inline-flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-[10px] font-mono font-semibold">
        <button
          type="button"
          @click="switchVersion('v4')"
          :class="[
            'px-2 py-0.5 rounded-md transition-colors',
            version === 'v4'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          ]"
        >
          v4
        </button>
        <button
          type="button"
          @click="switchVersion('v7')"
          :class="[
            'px-2 py-0.5 rounded-md transition-colors',
            version === 'v7'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          ]"
        >
          v7
        </button>
      </div>
    </div>

    <!-- UUID 展示与操作 -->
    <div class="my-3.5 relative">
      <button
        type="button"
        @click="copyUuid"
        class="w-full text-left px-3 py-2.5 rounded-xl bg-[#f8f7f3] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] hover:border-emerald-500/50 transition-colors group"
        title="点击复制 UUID"
      >
        <div class="font-mono text-xs sm:text-[13px] font-semibold text-zinc-800 dark:text-zinc-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          {{ currentUuid }}
        </div>
      </button>
    </div>

    <!-- 底部操作栏 -->
    <div class="pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          @click="regenerate"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-zinc-700 dark:text-zinc-200 font-medium transition-colors"
        >
          <RefreshCw class="w-3 h-3" />
          <span>换一个</span>
        </button>
        <button
          type="button"
          @click="copyUuid"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
        >
          <Check v-if="copied" class="w-3 h-3" />
          <Copy v-else class="w-3 h-3" />
          <span>{{ copied ? '已复制' : '复制' }}</span>
        </button>
      </div>

      <button
        type="button"
        @click="$emit('open-tool', 'tool-uuid')"
        class="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
      >
        <span>批量</span>
        <ArrowUpRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Fingerprint, RefreshCw, Copy, Check, ArrowUpRight } from 'lucide-vue-next'
import { generateUuidV4, generateUuidV7 } from '../../utils/uuid-utils'
import { useToast } from '../../composables/useToast'

defineEmits<{
  (e: 'open-tool', toolId: string): void
}>()

const { show } = useToast()
const version = ref<'v4' | 'v7'>('v4')
const currentUuid = ref(generateUuidV4())
const copied = ref(false)

function regenerate() {
  currentUuid.value = version.value === 'v4' ? generateUuidV4() : generateUuidV7()
}

function switchVersion(v: 'v4' | 'v7') {
  version.value = v
  regenerate()
}

async function copyUuid() {
  try {
    await navigator.clipboard.writeText(currentUuid.value)
    copied.value = true
    show(`已复制 UUID (${version.value})`, 'success')
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    show('复制失败', 'error')
  }
}
</script>
