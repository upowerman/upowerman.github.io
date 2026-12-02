<template>
  <header class="sticky top-0 z-40 w-full backdrop-blur-md bg-white/85 dark:bg-slate-950/85 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
      <!-- 品牌 Logo -->
      <button type="button" class="flex items-center space-x-3 shrink-0" @click="handleLogoClick" aria-label="DevHub 首页">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-primary-500/20">
          <Terminal class="w-5 h-5" />
        </div>
        <div class="text-left">
          <span class="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            DevHub
          </span>
          <span class="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-none">
            程序员复合型工作台
          </span>
        </div>
      </button>

      <!-- 视图切换 Tab(桌面) -->
      <nav v-if="!toolMode" role="tablist" aria-label="视图切换" class="hidden md:flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
        <button
          v-for="t in viewTabs"
          :key="t.id"
          :id="'view-tab-' + t.id"
          type="button"
          role="tab"
          :aria-selected="store.activeTab === t.id"
          aria-controls="main-view"
          :tabindex="store.activeTab === t.id ? 0 : -1"
          @click="selectTab(t.id)"
          @keydown="onTabKeydown($event, t.id)"
          :class="[
            'px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5',
            store.activeTab === t.id
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          ]"
        >
          <Star v-if="t.id === 'pinned'" class="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>{{ t.label }}</span>
          <span
            v-if="t.count !== undefined"
            :class="[
              'px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-4',
              store.activeTab === t.id
                ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            ]"
          >
            {{ t.count }}
          </span>
        </button>
      </nav>

      <!-- 右侧动作区 -->
      <div class="flex items-center space-x-2 shrink-0">
        <!-- 全局命令面板快速搜索入口 -->
        <button
          v-if="!toolMode"
          id="header-search-trigger"
          type="button"
          @click="$emit('open-command-palette')"
          class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium transition-colors"
          aria-label="打开全局快速搜索"
          :title="`全局快速搜索 (${shortcutLabel})`"
        >
          <Search class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span class="hidden lg:inline">快速搜索</span>
          <kbd class="hidden sm:inline-block px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-mono text-slate-400 dark:text-slate-400 leading-none">
            {{ shortcutLabel }}
          </kbd>
        </button>

        <!-- 添加自定义书签 -->
        <button
          v-if="!toolMode"
          type="button"
          @click="$emit('open-add-link')"
          class="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
          title="添加自定义书签"
        >
          <Plus class="w-3.5 h-3.5 text-primary-600" />
          <span class="hidden sm:inline">添加书签</span>
        </button>

        <!-- 深浅主题切换 -->
        <button
          type="button"
          @click="store.toggleDark()"
          class="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          :title="store.isDark ? '切换至浅色模式' : '切换至深色模式'"
          :aria-label="store.isDark ? '切换至浅色模式' : '切换至深色模式'"
        >
          <Sun v-if="store.isDark" class="w-4 h-4 text-amber-400" />
          <Moon v-else class="w-4 h-4 text-slate-600" />
        </button>
      </div>
    </div>

    <!-- 移动端视图切换（可横滑） -->
    <nav
      v-if="!toolMode"
      role="tablist"
      aria-label="视图切换"
      class="md:hidden flex items-center gap-1.5 px-4 pb-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <button
        v-for="t in viewTabs"
        :key="t.id"
        :id="'view-tab-m-' + t.id"
        type="button"
        role="tab"
        :aria-selected="store.activeTab === t.id"
        aria-controls="main-view"
        :tabindex="store.activeTab === t.id ? 0 : -1"
        @click="selectTab(t.id)"
        @keydown="onTabKeydown($event, t.id)"
        :class="[
          'shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5',
          store.activeTab === t.id
            ? 'bg-primary-600 text-white shadow-sm'
            : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
        ]"
      >
        <Star v-if="t.id === 'pinned'" class="w-3.5 h-3.5 text-amber-400 fill-amber-300" />
        <span>{{ t.label }}</span>
        <span
          v-if="t.count !== undefined"
          :class="[
            'px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-4',
            store.activeTab === t.id
              ? 'bg-white/20 text-white'
              : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          ]"
        >
          {{ t.count }}
        </span>
      </button>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { Terminal, Star, Plus, Sun, Moon, Search } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import type { ViewTabType } from '../../types'

const props = defineProps<{
  toolMode?: boolean
}>()

defineEmits<{
  (e: 'open-add-link'): void
  (e: 'open-command-palette'): void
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

const pinnedCount = computed(() => {
  const ids = Array.isArray(store.pinnedIds) ? store.pinnedIds : []
  const validToolIds = new Set(store.defaultToolsRegistry.map(t => t.id))
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  const validNavIds = new Set([
    ...custom.map(item => item.id),
    ...store.defaultNavCategories.flatMap(cat => cat.items.map(item => item.id))
  ])
  return ids.filter(id => validToolIds.has(id) || validNavIds.has(id)).length
})

const viewTabs = computed<{ id: ViewTabType; label: string; count?: number }[]>(() => [
  { id: 'all', label: '综合看板' },
  { id: 'tools', label: '开发工具箱', count: store.defaultToolsRegistry.length },
  { id: 'nav', label: '资源导航', count: totalNavCount.value },
  { id: 'pinned', label: '我的收藏', count: pinnedCount.value }
])

function selectTab(id: ViewTabType) {
  store.setActiveTab(id)
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function handleLogoClick() {
  if (props.toolMode) {
    window.location.assign('/')
    return
  }
  selectTab('all')
}

function onTabKeydown(e: KeyboardEvent, currentId: ViewTabType) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault()
  const tabs = viewTabs.value
  const idx = tabs.findIndex(t => t.id === currentId)
  const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]
  selectTab(next.id)
  const prefix = (e.currentTarget as HTMLElement).id.startsWith('view-tab-m-') ? 'view-tab-m-' : 'view-tab-'
  nextTick(() => {
    document.getElementById(prefix + next.id)?.focus()
  })
}
</script>
