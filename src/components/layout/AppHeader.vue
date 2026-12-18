<template>
  <header class="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#f4f3ee]/80 dark:bg-[#0e0f12]/80 border-b border-black/[0.06] dark:border-white/[0.06] transition-colors">
    <div class="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
      <!-- 品牌标识 -->
      <button
        type="button"
        class="flex items-center gap-2.5 shrink-0 group"
        @click="handleLogoClick"
        aria-label="DevHub 首页"
      >
        <div class="w-8 h-8 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <Terminal class="w-4 h-4" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            DevHub
          </span>
          <span
            class="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
            title="100% 本地离线运算"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>LOCAL</span>
          </span>
        </div>
      </button>

      <!-- 中间一体化命令搜索触发胶囊 -->
      <button
        v-if="!toolMode"
        id="header-search-trigger"
        type="button"
        @click="$emit('open-command-palette')"
        class="flex-1 max-w-md mx-2 flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.08] border border-black/[0.08] dark:border-white/[0.09] text-zinc-500 dark:text-zinc-400 text-xs transition-all shadow-xs"
        aria-label="打开全局快速搜索"
        :title="`全局快速搜索 (${shortcutLabel})`"
      >
        <span class="flex items-center gap-2 min-w-0">
          <Search class="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span class="truncate">搜索工具、书签，或直接按 ⌘V 粘贴内容识别…</span>
        </span>
        <kbd class="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-zinc-50 dark:bg-zinc-900 text-[10px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
          {{ shortcutLabel }}
        </kbd>
      </button>

      <!-- 右侧精简操作组 -->
      <div class="flex items-center gap-1.5 shrink-0">
        <!-- 完整书签库抽屉按钮 -->
        <button
          v-if="!toolMode"
          id="header-bookmarks-trigger"
          type="button"
          @click="$emit('open-bookmarks')"
          class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.09] border border-black/[0.07] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 text-xs font-medium transition-colors"
          title="查看完整书签库"
        >
          <Compass class="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
          <span class="hidden md:inline">书签库</span>
          <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold bg-zinc-100 dark:bg-white/[0.08] text-zinc-500 dark:text-zinc-400">
            {{ totalNavCount }}
          </span>
        </button>

        <!-- 添加自定义书签 -->
        <button
          v-if="!toolMode"
          type="button"
          @click="$emit('open-add-link')"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors shadow-xs"
          title="添加自定义书签"
        >
          <Plus class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">加书签</span>
        </button>

        <!-- 深浅主题切换 -->
        <button
          type="button"
          @click="store.toggleDark()"
          class="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors"
          :title="store.isDark ? '切换至浅色模式' : '切换至深色模式'"
          :aria-label="store.isDark ? '切换至浅色模式' : '切换至深色模式'"
        >
          <Sun v-if="store.isDark" class="w-4 h-4 text-amber-400" />
          <Moon v-else class="w-4 h-4 text-zinc-600" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Terminal, Plus, Sun, Moon, Search, Compass } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'

const props = defineProps<{
  toolMode?: boolean
}>()

const emit = defineEmits<{
  (e: 'open-add-link'): void
  (e: 'open-command-palette'): void
  (e: 'open-bookmarks'): void
  (e: 'reset-home'): void
}>()

const store = useAppStore()

const isMac = computed(() => {
  if (typeof navigator === 'undefined') return true
  return /Mac|iPhone|iPod|iPad/.test(navigator.platform || navigator.userAgent)
})
const shortcutLabel = computed(() => (isMac.value ? '⌘K' : 'Ctrl+K'))

const totalNavCount = computed(() => {
  const customCount = Array.isArray(store.customLinks) ? store.customLinks.length : 0
  const defaultCount = store.defaultNavCategories.reduce((sum, cat) => sum + cat.items.length, 0)
  return customCount + defaultCount
})

function handleLogoClick() {
  if (props.toolMode) {
    window.location.assign('/')
    return
  }
  emit('reset-home')
}
</script>
