<template>
  <div class="min-h-screen flex flex-col bg-[#f4f3ee] dark:bg-[#0e0f12] text-zinc-800 dark:text-zinc-100 transition-colors selection:bg-emerald-500 selection:text-white">
    <!-- 极简悬浮顶栏 -->
    <AppHeader
      @open-add-link="isAddLinkOpen = true"
      @open-command-palette="isCommandPaletteOpen = true"
      @open-bookmarks="isBookmarksOpen = true"
      @reset-home="resetHomeState"
    />

    <!-- 智能剪贴板嗅探提示条 -->
    <div v-if="smartPaste" class="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3 animate-slideDown">
      <div class="bento-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-emerald-500/30 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/30">
        <div class="flex items-center gap-2.5 min-w-0 text-xs">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white font-semibold shrink-0">
            <Sparkles class="w-3 h-3" />
            <span>智能识别</span>
          </span>
          <span class="font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">{{ smartPaste.reason }}</span>
          <code class="hidden md:inline font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-md">
            {{ smartPaste.preview }}
          </code>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="openToolFromSmartPaste"
            class="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors"
          >
            <span>打开 {{ smartPaste.toolName }}</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            @click="smartPaste = null"
            class="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            aria-label="关闭智能识别提示"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- 主 Bento 仪表盘 -->
    <main id="main-view" class="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-4 sm:space-y-5">
      <!-- ==================== 第一行：实时微组件 Bento 行 ==================== -->
      <section aria-label="高频微组件" class="grid grid-cols-1 md:grid-cols-12 gap-4">
        <BentoTimestampWidget class="md:col-span-5" @open-tool="openToolDrawer" />
        <BentoUuidWidget class="md:col-span-4" @open-tool="openToolDrawer" />
        <BentoColorWidget class="md:col-span-3" @open-tool="openToolDrawer" />
      </section>

      <!-- ==================== 第二行：主工作区（左 8 列工具矩阵 + 右 4 列置顶与书签） ==================== -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- 左侧 8 列：全量离线工具 Bento 盒 -->
        <div id="tools" class="lg:col-span-8 bento-card rounded-2xl p-4 sm:p-5 space-y-4">
          <!-- 头部：标题 + 实时搜索 -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center">
                <Wrench class="w-4 h-4" />
              </div>
              <div>
                <h1 class="text-sm sm:text-[15px] font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
                  离线开发工具箱
                </h1>
                <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  点击任意卡片滑出工作台 · 自动保留编辑状态
                </p>
              </div>
            </div>

            <div class="relative w-full sm:w-56">
              <Search class="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="tools-filter-input"
                ref="toolFilterInputRef"
                v-model="toolSearchQuery"
                type="text"
                placeholder="筛选工具 (/ 聚焦)..."
                aria-label="筛选开发工具"
                class="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[#f8f7f3] dark:bg-white/[0.04] border border-black/[0.07] dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-emerald-500 outline-none transition-colors"
              />
              <button
                v-if="toolSearchQuery"
                type="button"
                @click="toolSearchQuery = ''"
                class="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                aria-label="清空工具筛选"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- 分组胶囊条 -->
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5" role="group" aria-label="工具分类筛选">
            <button
              v-for="group in toolGroupTabs"
              :key="group.id"
              type="button"
              :data-tool-group="group.id"
              @click="selectedToolGroup = group.id"
              :class="[
                'shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap',
                selectedToolGroup === group.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs'
                  : 'bg-[#f8f7f3] dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border border-black/[0.05] dark:border-white/[0.06]'
              ]"
            >
              <span>{{ group.label }}</span>
              <span
                :class="[
                  'text-[10px] font-mono',
                  selectedToolGroup === group.id ? 'opacity-75' : 'text-zinc-400 dark:text-zinc-500'
                ]"
              >
                {{ group.count }}
              </span>
            </button>
          </div>

          <!-- 工具紧凑网格 -->
          <div v-if="filteredTools.length > 0" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            <ToolCard
              v-for="tool in filteredTools"
              :key="tool.id"
              :tool="tool"
              :icon-component="getToolIconComponent(tool.icon)"
              @open="openToolDrawer"
            />
          </div>

          <!-- 空状态 -->
          <div v-else class="py-12 text-center space-y-2.5">
            <p class="text-xs text-zinc-500 dark:text-zinc-400">
              没有找到匹配「{{ toolSearchQuery }}」的工具
            </p>
            <button
              type="button"
              @click="resetToolFilters"
              class="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
            >
              重置筛选
            </button>
          </div>
        </div>

        <!-- 右侧 4 列：我的置顶 + 常用书签 Bento 盒 -->
        <div class="lg:col-span-4 space-y-4">
          <!-- 置顶快捷直达 -->
          <div id="pinned-bento" class="bento-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <Star class="w-4 h-4 text-amber-500 fill-amber-400" />
                <h2 class="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                  置顶直达
                </h2>
                <span class="text-[11px] font-mono text-zinc-400">{{ pinnedItems.length }}</span>
              </div>
              <span class="text-[11px] text-zinc-400 dark:text-zinc-500">点击卡片星标管理</span>
            </div>

            <div v-if="pinnedItems.length > 0" class="grid grid-cols-2 gap-2">
              <template v-for="item in pinnedItems" :key="item.id">
                <!-- 置顶的离线工具 -->
                <button
                  v-if="'keywords' in item"
                  type="button"
                  @click="openToolDrawer(item.id)"
                  class="group flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#f8f7f3] dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.06] text-left transition-all min-w-0"
                >
                  <div
                    class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                    :class="[getToolAccent(item.category).iconBg, getToolAccent(item.category).iconText]"
                  >
                    <component :is="getToolIconComponent(item.icon)" class="w-3.5 h-3.5" />
                  </div>
                  <span class="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                    {{ item.name }}
                  </span>
                </button>

                <!-- 置顶的外部网址 -->
                <a
                  v-else
                  :href="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#f8f7f3] dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.06] transition-all min-w-0"
                >
                  <SiteIcon :name="item.name" :url="item.url" :icon="item.icon" />
                  <span class="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate flex-1">
                    {{ item.name }}
                  </span>
                  <ExternalLink class="w-3 h-3 text-zinc-400 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                </a>
              </template>
            </div>

            <div v-else class="py-5 text-center rounded-xl border border-dashed border-black/[0.08] dark:border-white/[0.08] text-xs text-zinc-400">
              悬停任意工具或书签点亮星标即可置顶
            </div>
          </div>

          <!-- 精选书签速览 Bento 盒 -->
          <div id="bookmarks-bento" class="bento-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Compass class="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <h2 class="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                  技术书签
                </h2>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="isAddLinkOpen = true"
                  class="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors"
                  title="添加自定义书签"
                  aria-label="添加自定义书签"
                >
                  <Plus class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="isBookmarksOpen = true"
                  class="inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>全部</span>
                  <ArrowUpRight class="w-3 h-3" />
                </button>
              </div>
            </div>

            <!-- 迷你分类切换 -->
            <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <button
                v-for="cat in allNavCategories"
                :key="cat.id"
                type="button"
                @click="activeBookmarkCatId = cat.id"
                :class="[
                  'shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap',
                  activeBookmarkCatId === cat.id
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                    : 'bg-[#f8f7f3] dark:bg-white/[0.04] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                ]"
              >
                {{ cat.name }}
              </button>
            </div>

            <!-- 紧凑书签列表 -->
            <div class="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
              <a
                v-for="site in activeBookmarkItems"
                :key="site.id"
                :href="site.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-[#f8f7f3] dark:hover:bg-white/[0.05] transition-colors"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <SiteIcon :name="site.name" :url="site.url" :icon="site.icon" />
                  <div class="min-w-0">
                    <div class="text-xs font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                      {{ site.name }}
                    </div>
                    <div class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {{ site.desc }}
                    </div>
                  </div>
                </div>
                <ExternalLink class="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- 极简底栏 -->
    <AppFooter />

    <!-- 右侧滑出式工具工作台抽屉 -->
    <ToolDrawer
      :tool-id="activeDrawerToolId"
      @close="closeToolDrawer"
      @switch-tool="openToolDrawer"
    />

    <!-- 右侧滑出式完整书签库抽屉 -->
    <BookmarksDrawer
      :is-open="isBookmarksOpen"
      @close="isBookmarksOpen = false"
      @open-add-link="isAddLinkOpen = true"
    />

    <!-- 模态框与全局反馈 -->
    <AddLinkModal :is-open="isAddLinkOpen" @close="isAddLinkOpen = false" />
    <CommandPaletteModal
      :is-open="isCommandPaletteOpen"
      @close="isCommandPaletteOpen = false"
      @open-tool="openToolDrawer"
    />
    <GlobalToast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Wrench,
  Star,
  Compass,
  Search,
  X,
  Plus,
  ExternalLink,
  ArrowUpRight,
  ArrowRight,
  Sparkles
} from 'lucide-vue-next'
import { useAppStore } from './stores/useAppStore'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import GlobalToast from './components/common/GlobalToast.vue'
import SiteIcon from './components/common/SiteIcon.vue'
import ToolCard from './components/tools/ToolCard.vue'
import BentoTimestampWidget from './components/bento/BentoTimestampWidget.vue'
import BentoUuidWidget from './components/bento/BentoUuidWidget.vue'
import BentoColorWidget from './components/bento/BentoColorWidget.vue'
import ToolDrawer from './components/bento/ToolDrawer.vue'
import BookmarksDrawer from './components/bento/BookmarksDrawer.vue'
import AddLinkModal from './components/modal/AddLinkModal.vue'
import CommandPaletteModal from './components/modal/CommandPaletteModal.vue'
import { TOOL_CATEGORY_GROUPS, getToolGroupId, type ToolGroupId } from './utils/tool-categories'
import { getToolIconComponent, getToolAccent } from './utils/tool-theme'
import { detectClipboardTool, type SmartPasteMatch } from './utils/smart-paste'
import type { NavCategory, NavItem, ToolItem } from './types'

const store = useAppStore()

// 抽屉与弹窗状态
const activeDrawerToolId = ref<string | null>(null)
const isBookmarksOpen = ref(false)
const isAddLinkOpen = ref(false)
const isCommandPaletteOpen = ref(false)

// 工具矩阵筛选状态
const toolSearchQuery = ref('')
const selectedToolGroup = ref<ToolGroupId>('all')
const toolFilterInputRef = ref<HTMLInputElement | null>(null)

// 智能剪贴板识别提示
const smartPaste = ref<SmartPasteMatch | null>(null)

function openToolDrawer(toolId: string) {
  isBookmarksOpen.value = false
  isCommandPaletteOpen.value = false
  activeDrawerToolId.value = toolId
}

function closeToolDrawer() {
  activeDrawerToolId.value = null
}

function openToolFromSmartPaste() {
  if (!smartPaste.value) return
  const targetId = smartPaste.value.toolId
  smartPaste.value = null
  openToolDrawer(targetId)
}

function resetHomeState() {
  activeDrawerToolId.value = null
  isBookmarksOpen.value = false
  resetToolFilters()
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// 工具分组统计与过滤
const toolGroupTabs = computed(() =>
  TOOL_CATEGORY_GROUPS.map(group => {
    const count =
      group.id === 'all'
        ? store.defaultToolsRegistry.length
        : store.defaultToolsRegistry.filter(t => getToolGroupId(t.category) === group.id).length
    return { ...group, count }
  })
)

const filteredTools = computed(() => {
  const q = toolSearchQuery.value.trim().toLowerCase()
  return store.defaultToolsRegistry.filter(tool => {
    if (selectedToolGroup.value !== 'all' && getToolGroupId(tool.category) !== selectedToolGroup.value) {
      return false
    }
    if (!q) return true
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.desc.toLowerCase().includes(q) ||
      tool.keywords.some(k => k.toLowerCase().includes(q))
    )
  })
})

function resetToolFilters() {
  toolSearchQuery.value = ''
  selectedToolGroup.value = 'all'
}

// 书签分类与右侧速览
const allNavCategories = computed<NavCategory[]>(() => {
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  if (custom.length === 0) return store.defaultNavCategories
  return [{ id: 'custom', name: '自定义', icon: 'Globe', items: custom }, ...store.defaultNavCategories]
})

const activeBookmarkCatId = ref<string>(allNavCategories.value[0]?.id || 'ai')

watch(allNavCategories, cats => {
  if (!cats.some(c => c.id === activeBookmarkCatId.value)) {
    activeBookmarkCatId.value = cats[0]?.id || 'ai'
  }
})

const activeBookmarkItems = computed(() => {
  const cat = allNavCategories.value.find(c => c.id === activeBookmarkCatId.value)
  return cat ? cat.items : []
})

// 置顶收藏汇总
const allNavItems = computed(() => {
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  const defaults = store.defaultNavCategories.flatMap(c => c.items)
  return [...custom, ...defaults]
})

const pinnedItems = computed(() => {
  const result: (NavItem | ToolItem)[] = []
  const ids = Array.isArray(store.pinnedIds) ? store.pinnedIds : []
  ids.forEach(id => {
    const tool = store.defaultToolsRegistry.find(t => t.id === id)
    if (tool) {
      result.push(tool)
      return
    }
    const nav = allNavItems.value.find(n => n.id === id)
    if (nav) {
      result.push(nav)
    }
  })
  return result
})

// 全局快捷键与智能粘贴
function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function onGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    isAddLinkOpen.value = false
    isCommandPaletteOpen.value = !isCommandPaletteOpen.value
    return
  }

  // 在首页空白处按 `/` 快速聚焦工具筛选框
  if (
    e.key === '/' &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !activeDrawerToolId.value &&
    !isBookmarksOpen.value &&
    !isCommandPaletteOpen.value &&
    !isAddLinkOpen.value &&
    !isTypingElement(e.target)
  ) {
    e.preventDefault()
    toolFilterInputRef.value?.focus()
  }
}

function onGlobalPaste(e: ClipboardEvent) {
  if (activeDrawerToolId.value || isCommandPaletteOpen.value || isAddLinkOpen.value) return
  if (isTypingElement(e.target)) return
  const text = e.clipboardData?.getData('text') || ''
  const match = detectClipboardTool(text)
  if (match) {
    smartPaste.value = match
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGlobalKeydown)
    window.addEventListener('paste', onGlobalPaste)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onGlobalKeydown)
    window.removeEventListener('paste', onGlobalPaste)
  }
})
</script>
