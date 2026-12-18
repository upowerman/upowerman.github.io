<template>
  <div class="bento-card bento-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
    <!-- 背景微氛围光 -->
    <div class="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-2xl" />

    <div class="flex items-center justify-between gap-2 relative">
      <div class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg bg-violet-500/10 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
          <Clock class="w-4 h-4" />
        </div>
        <span class="text-xs font-semibold text-zinc-700 dark:text-zinc-200">实时时间戳</span>
        <span
          class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold"
          :class="isPaused ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'"
        >
          <span class="w-1.5 h-1.5 rounded-full" :class="isPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'" />
          {{ isPaused ? 'PAUSED' : 'LIVE' }}
        </span>
      </div>

      <div class="flex items-center gap-1">
        <button
          type="button"
          @click="unit = unit === 's' ? 'ms' : 's'"
          class="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12] transition-colors"
          title="切换秒 / 毫秒"
        >
          {{ unit === 's' ? '秒 (10位)' : '毫秒 (13位)' }}
        </button>
        <button
          type="button"
          @click="isPaused = !isPaused"
          class="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
          :title="isPaused ? '继续走时' : '暂停走时'"
          :aria-label="isPaused ? '继续走时' : '暂停走时'"
        >
          <Play v-if="isPaused" class="w-3.5 h-3.5" />
          <Pause v-else class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- 主数字区 -->
    <div class="my-3.5 flex items-baseline justify-between gap-2 relative">
      <button
        type="button"
        @click="copyCurrent"
        class="group text-left min-w-0"
        title="点击复制当前时间戳"
      >
        <div class="font-mono text-2xl sm:text-[26px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors tabular-nums">
          {{ displayTs }}
        </div>
        <div class="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
          {{ formattedLocal }}
        </div>
      </button>

      <button
        type="button"
        @click="copyCurrent"
        class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white/10 dark:hover:bg-white/15 text-white text-xs font-medium transition-colors"
      >
        <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-400" />
        <Copy v-else class="w-3.5 h-3.5" />
        <span>{{ copied ? '已复制' : '复制' }}</span>
      </button>
    </div>

    <!-- 底部操作栏 -->
    <div class="pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px]">
      <span class="font-mono text-zinc-400 dark:text-zinc-500 truncate">{{ formattedIso }}</span>
      <button
        type="button"
        @click="$emit('open-tool', 'tool-timestamp')"
        class="shrink-0 ml-2 inline-flex items-center gap-1 font-semibold text-violet-600 dark:text-violet-400 hover:underline"
      >
        <span>完整转换</span>
        <ArrowUpRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Clock, Copy, Check, Pause, Play, ArrowUpRight } from 'lucide-vue-next'
import { useToast } from '../../composables/useToast'

defineEmits<{
  (e: 'open-tool', toolId: string): void
}>()

const { show } = useToast()
const nowMs = ref(Date.now())
const unit = ref<'s' | 'ms'>('s')
const isPaused = ref(false)
const copied = ref(false)

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    if (!isPaused.value) {
      nowMs.value = Date.now()
    }
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const displayTs = computed(() =>
  unit.value === 's' ? String(Math.floor(nowMs.value / 1000)) : String(nowMs.value)
)

const formattedLocal = computed(() => {
  const d = new Date(nowMs.value)
  return d.toLocaleString('zh-CN', { hour12: false })
})

const formattedIso = computed(() => {
  return new Date(nowMs.value).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
})

async function copyCurrent() {
  try {
    await navigator.clipboard.writeText(displayTs.value)
    copied.value = true
    show(`已复制时间戳：${displayTs.value}`, 'success')
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    show('复制失败，请手动复制', 'error')
  }
}
</script>
