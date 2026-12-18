<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 bg-slate-900/55 backdrop-blur-sm animate-fadeIn"
    @click.self="close"
  >
    <div
      ref="panelRef"
      role="dialog"
      aria-modal="true"
      aria-label="全局快速搜索命令面板"
      tabindex="-1"
      class="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
    >
      <!-- 顶部搜索输入栏 -->
      <div class="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <Search class="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0" aria-hidden="true" />
        <input
          ref="inputRef"
          v-model="query"
          type="text"
          data-autofocus
          aria-label="全局快速搜索"
          placeholder="搜索离线工具、技术导航、自定义书签，或直接搜索网页..."
          class="search-cmd-input flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
          @keydown.down.prevent="moveSelection(1)"
          @keydown.up.prevent="moveSelection(-1)"
          @keydown.enter.prevent="executeActive"
        />
        <button
          v-if="query"
          type="button"
          @click="clearQuery"
          class="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="清空搜索词"
        >
          <X class="w-4 h-4" />
        </button>
        <button
          type="button"
          @click="close"
          class="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          ESC
        </button>
      </div>

      <!-- 结果列表 -->
      <div
        ref="listRef"
        role="listbox"
        aria-label="搜索结果"
        class="max-h-[58vh] overflow-y-auto p-2 space-y-3"
      >
        <template v-if="sections.length > 0">
          <div v-for="section in sections" :key="section.title">
            <div class="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {{ section.title }}
            </div>
            <div class="space-y-0.5">
              <button
                v-for="entry in section.entries"
                :key="entry.key"
                type="button"
                role="option"
                :aria-selected="activeIndex === entry.flatIndex"
                :data-palette-idx="entry.flatIndex"
                @mouseenter="activeIndex = entry.flatIndex"
                @click="executeEntry(entry)"
                :class="[
                  'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors',
                  activeIndex === entry.flatIndex
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-slate-900 dark:text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                ]"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div
                    v-if="entry.kind === 'tool'"
                    class="w-8 h-8 rounded-lg bg-primary-100/70 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0"
                  >
                    <Wrench class="w-4 h-4" />
                  </div>
                  <SiteIcon
                    v-else-if="entry.kind === 'nav'"
                    :name="entry.name"
                    :url="entry.url"
                    :icon="entry.icon"
                  />
                  <div
                    v-else
                    class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center shrink-0"
                  >
                    <Globe class="w-4 h-4" />
                  </div>

                  <div class="min-w-0">
                    <div class="text-sm font-semibold truncate">
                      {{ entry.name }}
                    </div>
                    <div class="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {{ entry.desc }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <span
                    class="px-2 py-0.5 rounded text-[11px] font-medium"
                    :class="[
                      entry.kind === 'tool'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                        : entry.kind === 'nav'
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          : 'bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300'
                    ]"
                  >
                    {{ entry.badge }}
                  </span>
                  <CornerDownLeft
                    v-if="activeIndex === entry.flatIndex"
                    class="w-3.5 h-3.5 text-primary-600 dark:text-primary-400"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>
          </div>
        </template>

        <div v-else class="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          暂未匹配到工具或导航站点
        </div>
      </div>

      <!-- 底部快捷键说明 -->
      <div class="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>↑↓ 切换 · Enter 打开 · Esc 关闭</span>
        <span>支持工具关键词、站点名及外搜直达</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, toRef } from 'vue'
import { Search, X, Wrench, Globe, CornerDownLeft } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import { useModal } from '../../composables/useModal'
import SiteIcon from '../common/SiteIcon.vue'
import type { SearchEngineType } from '../../types'

interface PaletteEntry {
  key: string
  kind: 'tool' | 'nav' | 'web'
  id?: string
  url?: string
  icon?: string
  name: string
  desc: string
  badge: string
  flatIndex: number
}

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open-tool', toolId: string): void
}>()

const store = useAppStore()
const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

const { panelRef } = useModal(toRef(props, 'isOpen'), () => emit('close'))

const ENGINE_META: Record<SearchEngineType, { name: string; url: string }> = {
  google: { name: 'Google', url: 'https://www.google.com/search?q=' },
  baidu: { name: '百度', url: 'https://www.baidu.com/s?wd=' },
  github: { name: 'GitHub', url: 'https://github.com/search?q=' },
  bing: { name: 'Bing', url: 'https://www.bing.com/search?q=' }
}

const allNavItems = computed(() => {
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  const defaults = store.defaultNavCategories.flatMap(c => c.items)
  return [...custom, ...defaults]
})

const rawSections = computed(() => {
  const q = query.value.trim().toLowerCase()

  if (!q) {
    const pinnedIds = Array.isArray(store.pinnedIds) ? store.pinnedIds : []
    const pinnedEntries: Omit<PaletteEntry, 'flatIndex'>[] = []
    for (const id of pinnedIds) {
      if (pinnedEntries.length >= 6) break
      const tool = store.defaultToolsRegistry.find(t => t.id === id)
      if (tool) {
        pinnedEntries.push({
          key: `pinned-tool-${tool.id}`,
          kind: 'tool',
          id: tool.id,
          name: tool.name,
          desc: tool.desc,
          badge: '离线工具'
        })
        continue
      }
      const nav = allNavItems.value.find(n => n.id === id)
      if (nav) {
        pinnedEntries.push({
          key: `pinned-nav-${nav.id}`,
          kind: 'nav',
          id: nav.id,
          url: nav.url,
          icon: nav.icon,
          name: nav.name,
          desc: nav.desc,
          badge: '置顶网址'
        })
      }
    }

    const pinnedToolIds = new Set(pinnedEntries.filter(e => e.kind === 'tool').map(e => e.id))
    const hotTools: Omit<PaletteEntry, 'flatIndex'>[] = store.defaultToolsRegistry
      .filter(t => !pinnedToolIds.has(t.id))
      .slice(0, 6)
      .map(t => ({
        key: `hot-tool-${t.id}`,
        kind: 'tool' as const,
        id: t.id,
        name: t.name,
        desc: t.desc,
        badge: '离线工具'
      }))

    const list: { title: string; entries: Omit<PaletteEntry, 'flatIndex'>[] }[] = []
    if (pinnedEntries.length > 0) {
      list.push({ title: '置顶快捷直达', entries: pinnedEntries })
    }
    if (hotTools.length > 0) {
      list.push({ title: '热门离线工具', entries: hotTools })
    }
    return list
  }

  const matchedTools: Omit<PaletteEntry, 'flatIndex'>[] = store.defaultToolsRegistry
    .filter(
      t =>
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.keywords.some(k => k.toLowerCase().includes(q))
    )
    .slice(0, 6)
    .map(t => ({
      key: `tool-${t.id}`,
      kind: 'tool' as const,
      id: t.id,
      name: t.name,
      desc: t.desc,
      badge: '离线工具'
    }))

  const matchedNav: Omit<PaletteEntry, 'flatIndex'>[] = allNavItems.value
    .filter(
      n =>
        n.name.toLowerCase().includes(q) ||
        n.desc.toLowerCase().includes(q) ||
        n.tags.some(tag => tag.toLowerCase().includes(q))
    )
    .slice(0, 6)
    .map(n => ({
      key: `nav-${n.id}`,
      kind: 'nav' as const,
      id: n.id,
      url: n.url,
      icon: n.icon,
      name: n.name,
      desc: n.desc,
      badge: n.categoryId === 'custom' ? '自定义书签' : '网址导航'
    }))

  const engine = ENGINE_META[store.searchEngine] || ENGINE_META.google
  const rawQuery = query.value.trim()
  const webEntry: Omit<PaletteEntry, 'flatIndex'> = {
    key: 'web-search',
    kind: 'web',
    url: `${engine.url}${encodeURIComponent(rawQuery)}`,
    name: `使用 ${engine.name} 搜索 "${rawQuery}"`,
    desc: '在新标签页打开外部搜索引擎结果',
    badge: '网页搜索'
  }

  const list: { title: string; entries: Omit<PaletteEntry, 'flatIndex'>[] }[] = []
  if (matchedTools.length > 0) list.push({ title: '离线工具', entries: matchedTools })
  if (matchedNav.length > 0) list.push({ title: '导航与书签', entries: matchedNav })
  list.push({ title: '网页搜索', entries: [webEntry] })
  return list
})

const sections = computed(() => {
  let index = 0
  return rawSections.value.map(sec => ({
    title: sec.title,
    entries: sec.entries.map(entry => ({
      ...entry,
      flatIndex: index++
    }))
  }))
})

const flatEntries = computed<PaletteEntry[]>(() => sections.value.flatMap(s => s.entries))

watch(
  () => props.isOpen,
  open => {
    if (!open) {
      query.value = ''
      activeIndex.value = 0
    }
  }
)

watch(query, () => {
  activeIndex.value = 0
})

function close() {
  emit('close')
}

function clearQuery() {
  query.value = ''
  activeIndex.value = 0
  inputRef.value?.focus()
}

function moveSelection(dir: 1 | -1) {
  const total = flatEntries.value.length
  if (total === 0) return
  activeIndex.value = (activeIndex.value + dir + total) % total
  nextTick(() => {
    const activeEl = listRef.value?.querySelector<HTMLElement>(`[data-palette-idx="${activeIndex.value}"]`)
    activeEl?.scrollIntoView?.({ block: 'nearest' })
  })
}

function executeEntry(entry: PaletteEntry) {
  close()
  if (entry.kind === 'tool' && entry.id) {
    emit('open-tool', entry.id)
    return
  }
  if (entry.url) {
    window.open(entry.url, '_blank', 'noopener,noreferrer')
  }
}

function executeActive() {
  const target = flatEntries.value[activeIndex.value]
  if (target) {
    executeEntry(target)
  }
}
</script>
