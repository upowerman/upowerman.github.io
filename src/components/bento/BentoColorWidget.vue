<template>
  <div class="bento-card bento-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
    <!-- 动态背景色晕 -->
    <div
      class="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-20 blur-2xl transition-colors duration-300"
      :style="{ backgroundColor: hexColor }"
    />

    <div class="flex items-center justify-between gap-2 relative">
      <div class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <Palette class="w-4 h-4" />
        </div>
        <span class="text-xs font-semibold text-zinc-700 dark:text-zinc-200">快捷取色</span>
      </div>

      <!-- 快捷预设色点 -->
      <div class="flex items-center gap-1.5">
        <button
          v-for="preset in presets"
          :key="preset"
          type="button"
          @click="hexColor = preset"
          class="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/20 transition-transform hover:scale-125"
          :class="hexColor.toLowerCase() === preset.toLowerCase() ? 'ring-2 ring-offset-1 ring-zinc-400 dark:ring-offset-zinc-900 scale-110' : ''"
          :style="{ backgroundColor: preset }"
          :aria-label="`选择预设色 ${preset}`"
        />
      </div>
    </div>

    <!-- 色块与色值 -->
    <div class="my-3.5 flex items-center gap-3 relative">
      <label
        class="relative w-12 h-12 rounded-xl border border-black/10 dark:border-white/15 shadow-inner cursor-pointer shrink-0 overflow-hidden block transition-transform hover:scale-105"
        :style="{ backgroundColor: hexColor }"
        title="点击打开系统取色器"
      >
        <input
          v-model="hexColor"
          type="color"
          aria-label="选择颜色"
          class="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
        />
      </label>

      <div class="min-w-0 flex-1">
        <button
          type="button"
          @click="copyHex"
          class="font-mono text-base font-bold uppercase text-zinc-900 dark:text-zinc-50 hover:text-rose-600 dark:hover:text-rose-400 transition-colors block"
          title="点击复制 HEX"
        >
          {{ hexColor }}
        </button>
        <div class="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
          {{ rgbText }}
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px]">
      <button
        type="button"
        @click="copyHex"
        class="inline-flex items-center gap-1 font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
      >
        <Check v-if="copied" class="w-3 h-3 text-emerald-500" />
        <Copy v-else class="w-3 h-3" />
        <span>{{ copied ? '已复制 HEX' : '复制 HEX' }}</span>
      </button>

      <button
        type="button"
        @click="$emit('open-tool', 'tool-color')"
        class="inline-flex items-center gap-0.5 font-semibold text-rose-600 dark:text-rose-400 hover:underline shrink-0"
      >
        <span>对比度</span>
        <ArrowUpRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Palette, Copy, Check, ArrowUpRight } from 'lucide-vue-next'
import { parseColor } from '../../utils/color-utils'
import { useToast } from '../../composables/useToast'

defineEmits<{
  (e: 'open-tool', toolId: string): void
}>()

const { show } = useToast()
const hexColor = ref('#10b981')
const copied = ref(false)
const presets = ['#10b981', '#6366f1', '#f59e0b', '#f43f5e', '#18181b']

const rgbText = computed(() => {
  const res = parseColor(hexColor.value)
  if (!res.valid || !res.rgb) return ''
  return `rgb(${res.rgb.r}, ${res.rgb.g}, ${res.rgb.b})`
})

async function copyHex() {
  try {
    await navigator.clipboard.writeText(hexColor.value.toUpperCase())
    copied.value = true
    show(`已复制色值：${hexColor.value.toUpperCase()}`, 'success')
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    show('复制失败', 'error')
  }
}
</script>
