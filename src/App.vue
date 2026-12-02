<template>
  <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors selection:bg-primary-500 selection:text-white">
    <!-- 顶部导航栏 -->
    <AppHeader
      @open-add-link="isAddLinkOpen = true"
      @open-command-palette="isCommandPaletteOpen = true"
    />

    <!-- 页面核心区域 -->
    <main id="main-view" role="tabpanel" aria-label="主内容区" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10">
      <!-- ==================== 视图 1：综合看板 ==================== -->
      <template v-if="store.activeTab === 'all'">
        <!-- 紧凑 Command Hero 与快捷直达 -->
        <section class="text-center pt-1 pb-2">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/70 dark:border-emerald-800/70 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
            <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ store.defaultToolsRegistry.length }} 款离线工具 · 纯浏览器本地计算</span>
          </div>

          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-1.5">
            Hello, Developer.
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5">
            高频开发者离线工具箱与精选技术资源工作台
          </p>

          <SearchBar :disable-cmd-k="true" />

          <!-- 快捷直达置顶条 -->
          <div v-if="pinnedItems.length > 0" class="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
            <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mr-1">快捷直达</span>
            <template v-for="item in pinnedItems.slice(0, 8)" :key="item.id">
              <a
                v-if="'url' in item"
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500 shadow-sm hover:shadow transition-all group"
              >
                <SiteIcon :name="item.name" :url="item.url" :icon="'icon' in item ? item.icon : undefined" />
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {{ item.name }}
                </span>
              </a>
              <a
                v-else
                :href="toolPath(item.id) || '/'"
                class="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500 shadow-sm hover:shadow transition-all group"
              >
                <SiteIcon :name="item.name" />
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {{ item.name }}
                </span>
              </a>
            </template>
            <button
              type="button"
              @click="goToTab('pinned')"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 bg-slate-100/80 dark:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-colors"
            >
              <span>管理收藏</span>
              <ArrowRight class="w-3 h-3" />
            </button>
          </div>
        </section>

        <!-- 广告展示位（仅综合看板展示，未配置 adSlot 时在生产环境零高度收起） -->
        <AdBanner />

        <!-- 常用开发者小工具精选（默认 5×2 齐平两行，可展开全部或跳转工具箱） -->
        <section id="tools" class="scroll-mt-20">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="flex items-center space-x-2">
              <Wrench class="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <h3 class="text-base md:text-lg font-bold text-slate-900 dark:text-white">
                纯前端离线小工具
              </h3>
              <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-semibold">
                数据 100% 本地
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                v-if="store.defaultToolsRegistry.length > 10"
                id="toggle-all-tools-btn"
                type="button"
                @click="showAllToolsOnHome = !showAllToolsOnHome"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <span>{{ showAllToolsOnHome ? '收起部分工具' : `展开全部 ${store.defaultToolsRegistry.length} 款` }}</span>
                <ChevronDown
                  class="w-3.5 h-3.5 transition-transform"
                  :class="showAllToolsOnHome ? 'rotate-180' : ''"
                />
              </button>

              <button
                type="button"
                @click="goToTab('tools')"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 hover:bg-primary-100 dark:hover:bg-primary-950 transition-colors"
              >
                <span>进入工具箱</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <ToolCard
              v-for="tool in dashboardTools"
              :key="tool.id"
              :tool="tool"
              :icon-component="getToolIcon(tool.icon)"
            />
          </div>
        </section>

        <!-- 精选资源导航总览（含分类快切胶囊） -->
        <section class="space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800/80">
            <div class="flex items-center space-x-2">
              <Compass class="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <h3 class="text-base md:text-lg font-bold text-slate-900 dark:text-white">
                精选技术导航
              </h3>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="pill in navCategoryPills"
                :key="pill.id"
                type="button"
                @click="allNavFilterId = pill.id"
                :class="[
                  'px-2.5 py-1 rounded-full text-xs font-semibold transition-colors',
                  allNavFilterId === pill.id
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500/60'
                ]"
              >
                {{ pill.name }}
              </button>

              <button
                type="button"
                @click="goToTab('nav')"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/60 transition-colors ml-1"
              >
                <span>进入导航页</span>
                <ArrowRight class="w-3 h-3" />
              </button>
            </div>
          </div>

          <div v-if="dashboardNavCategories.length > 0">
            <NavSection
              v-for="cat in dashboardNavCategories"
              :key="cat.id"
              :category="cat"
            />
          </div>
        </section>
      </template>

      <!-- ==================== 视图 2：开发工具箱 ==================== -->
      <section v-else-if="store.activeTab === 'tools'" id="tools" class="space-y-6 scroll-mt-20">
        <!-- 专属视图头部与实时筛选 -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                <Wrench class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  开发工具箱
                </h2>
                <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {{ store.defaultToolsRegistry.length }} 款纯前端离线小工具，所有数据 100% 在本地浏览器运算
                </p>
              </div>
            </div>
          </div>

          <div class="relative w-full md:w-72">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="tools-filter-input"
              v-model="toolSearchQuery"
              type="text"
              placeholder="筛选工具名称或关键词..."
              aria-label="筛选开发工具"
              class="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
            />
            <button
              v-if="toolSearchQuery"
              type="button"
              @click="toolSearchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="清空工具筛选"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- 工具分组筛选胶囊 -->
        <div class="flex flex-wrap items-center gap-2" role="group" aria-label="工具分类筛选">
          <button
            v-for="group in toolGroupTabs"
            :key="group.id"
            type="button"
            :data-tool-group="group.id"
            @click="selectedToolGroup = group.id"
            :class="[
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all',
              selectedToolGroup === group.id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500/60'
            ]"
          >
            <span>{{ group.label }}</span>
            <span
              :class="[
                'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                selectedToolGroup === group.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              ]"
            >
              {{ group.count }}
            </span>
          </button>
        </div>

        <!-- 工具卡片网格 -->
        <div v-if="filteredTools.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <ToolCard
            v-for="tool in filteredTools"
            :key="tool.id"
            :tool="tool"
            :icon-component="getToolIcon(tool.icon)"
          />
        </div>

        <!-- 工具空筛选状态 -->
        <div v-else class="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <p class="text-sm text-slate-500 dark:text-slate-400">
            没有找到符合「{{ toolSearchQuery }}」的离线工具
          </p>
          <button
            type="button"
            @click="resetToolFilters"
            class="px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white transition-colors"
          >
            重置筛选条件
          </button>
        </div>
      </section>

      <!-- ==================== 视图 3：资源导航 ==================== -->
      <section v-else-if="store.activeTab === 'nav'" class="space-y-6">
        <!-- 专属视图头部与筛选 -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Compass class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                资源导航
              </h2>
              <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                精选高质量技术生态与个人自定义书签
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <div class="relative flex-1 sm:w-64">
              <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="nav-filter-input"
                v-model="navSearchQuery"
                type="text"
                placeholder="筛选网站名称、简介或标签..."
                aria-label="筛选资源导航"
                class="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
              />
              <button
                v-if="navSearchQuery"
                type="button"
                @click="navSearchQuery = ''"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="清空导航筛选"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              @click="isAddLinkOpen = true"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white shadow-sm transition-colors shrink-0"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>添加书签</span>
            </button>
          </div>
        </div>

        <!-- 分类快速筛选胶囊条 -->
        <div class="flex flex-wrap items-center gap-2" role="group" aria-label="导航分类筛选">
          <button
            v-for="pill in navCategoryPills"
            :key="pill.id"
            type="button"
            :data-nav-category="pill.id"
            @click="selectedNavCategory = pill.id"
            :class="[
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all',
              selectedNavCategory === pill.id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-primary-500/60'
            ]"
          >
            <span>{{ pill.name }}</span>
            <span
              :class="[
                'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                selectedNavCategory === pill.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              ]"
            >
              {{ pill.count }}
            </span>
          </button>
        </div>

        <!-- 分类导航列表 -->
        <div v-if="filteredNavCategories.length > 0">
          <NavSection
            v-for="cat in filteredNavCategories"
            :key="cat.id"
            :category="cat"
          />
        </div>

        <!-- 导航空筛选状态 -->
        <div v-else class="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <p class="text-sm text-slate-500 dark:text-slate-400">
            没有找到符合条件的网站书签
          </p>
          <div class="flex items-center justify-center gap-2.5">
            <button
              type="button"
              @click="resetNavFilters"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              清空筛选
            </button>
            <button
              type="button"
              @click="isAddLinkOpen = true"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white transition-colors"
            >
              添加自定义书签
            </button>
          </div>
        </div>
      </section>

      <!-- ==================== 视图 4：我的收藏 ==================== -->
      <section v-else-if="store.activeTab === 'pinned'" class="space-y-6">
        <!-- 专属视图头部与类型分段 -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
              <Star class="w-5 h-5 fill-amber-400" />
            </div>
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                我的收藏
              </h2>
              <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                共 {{ pinnedItems.length }} 项：{{ pinnedToolsCount }} 款离线工具 · {{ pinnedNavCount }} 个技术站点
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <div class="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs font-semibold" role="group" aria-label="收藏类型筛选">
              <button
                v-for="seg in pinnedTypeTabs"
                :key="seg.id"
                type="button"
                :data-pinned-filter="seg.id"
                @click="pinnedFilter = seg.id"
                :class="[
                  'px-3 py-1.5 rounded-lg transition-all',
                  pinnedFilter === seg.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                ]"
              >
                {{ seg.label }} ({{ seg.count }})
              </button>
            </div>

            <button
              type="button"
              @click="isAddLinkOpen = true"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white shadow-sm transition-colors"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>添加书签</span>
            </button>
          </div>
        </div>

        <!-- 收藏项网格 -->
        <div v-if="filteredPinnedItems.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <template v-for="item in filteredPinnedItems" :key="item.id">
            <ToolCard
              v-if="'keywords' in item"
              :tool="item"
              :icon-component="getToolIcon(item.icon)"
            />
            <NavCard
              v-else
              :item="item"
            />
          </template>
        </div>

        <!-- 全部无收藏空状态 -->
        <div v-else-if="pinnedItems.length === 0" class="py-16 px-4 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-4">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center mx-auto">
            <Star class="w-6 h-6" />
          </div>
          <div class="space-y-1">
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-100">
              暂无置顶收藏项
            </p>
            <p class="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              在任意工具或网站卡片点击右上角的星标按钮，即可将其置顶固定到此处与首页快捷直达条。
            </p>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              @click="goToTab('tools')"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white transition-colors"
            >
              浏览开发工具箱
            </button>
            <button
              type="button"
              @click="goToTab('nav')"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              探索资源导航
            </button>
          </div>
        </div>

        <!-- 子类型筛选为空 -->
        <div v-else class="py-14 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <p class="text-sm text-slate-500 dark:text-slate-400">
            当前分类下暂无收藏项
          </p>
          <button
            type="button"
            @click="pinnedFilter = 'all'"
            class="px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white transition-colors"
          >
            查看全部收藏
          </button>
        </div>
      </section>
    </main>

    <!-- 页脚与隐私声明 -->
    <AppFooter />

    <!-- 模态框容器与全局反馈 -->
    <AddLinkModal :is-open="isAddLinkOpen" @close="isAddLinkOpen = false" />
    <CommandPaletteModal :is-open="isCommandPaletteOpen" @close="isCommandPaletteOpen = false" />
    <GlobalToast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Wrench,
  ArrowRight,
  Star,
  FileJson,
  Clock,
  KeyRound,
  Binary,
  Regex,
  CalendarClock,
  Fingerprint,
  Palette,
  ShieldCheck,
  CaseUpper,
  Database,
  Terminal,
  GitCompare,
  Code2,
  Compass,
  Search,
  X,
  Plus,
  ChevronDown
} from 'lucide-vue-next'
import { useAppStore } from './stores/useAppStore'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import AdBanner from './components/common/AdBanner.vue'
import GlobalToast from './components/common/GlobalToast.vue'
import SearchBar from './components/search/SearchBar.vue'
import NavCard from './components/navigation/NavCard.vue'
import NavSection from './components/navigation/NavSection.vue'
import ToolCard from './components/tools/ToolCard.vue'
import SiteIcon from './components/common/SiteIcon.vue'
import AddLinkModal from './components/modal/AddLinkModal.vue'
import CommandPaletteModal from './components/modal/CommandPaletteModal.vue'
import { toolPath } from './utils/tool-routes'
import { TOOL_CATEGORY_GROUPS, getToolGroupId, type ToolGroupId } from './utils/tool-categories'
import type { NavCategory, NavItem, ToolItem, ViewTabType } from './types'

const store = useAppStore()

const isAddLinkOpen = ref(false)
const isCommandPaletteOpen = ref(false)

// 综合看板状态
const showAllToolsOnHome = ref(false)
const allNavFilterId = ref<string>('all')

// 开发工具箱视图状态
const toolSearchQuery = ref('')
const selectedToolGroup = ref<ToolGroupId>('all')

// 资源导航视图状态
const navSearchQuery = ref('')
const selectedNavCategory = ref<string>('all')

// 我的收藏视图状态
const pinnedFilter = ref<'all' | 'tool' | 'nav'>('all')

const toolIcons: Record<string, any> = {
  FileJson,
  Clock,
  KeyRound,
  Binary,
  Regex,
  CalendarClock,
  Fingerprint,
  Palette,
  ShieldCheck,
  CaseUpper,
  Database,
  Terminal,
  GitCompare,
  Code2
}

function getToolIcon(iconName: string) {
  return toolIcons[iconName] || Wrench
}

function goToTab(tab: ViewTabType) {
  store.setActiveTab(tab)
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const customCategory = computed<NavCategory | null>(() => {
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  if (custom.length === 0) return null
  return {
    id: 'custom',
    name: '我的自定义书签',
    icon: 'Globe',
    items: custom
  }
})

const allNavCategories = computed<NavCategory[]>(() => {
  return customCategory.value
    ? [customCategory.value, ...store.defaultNavCategories]
    : store.defaultNavCategories
})

const navCategoryPills = computed(() => {
  const totalCount = allNavCategories.value.reduce((sum, cat) => sum + cat.items.length, 0)
  return [
    { id: 'all', name: '全部分类', count: totalCount },
    ...allNavCategories.value.map(cat => ({
      id: cat.id,
      name: cat.name,
      count: cat.items.length
    }))
  ]
})

// 综合看板：默认展示前 10 款（5×2 两行），点击可展开全部
const dashboardTools = computed(() => {
  if (showAllToolsOnHome.value) {
    return store.defaultToolsRegistry
  }
  return store.defaultToolsRegistry.slice(0, 10)
})

const dashboardNavCategories = computed(() => {
  if (allNavFilterId.value === 'all') {
    return allNavCategories.value
  }
  return allNavCategories.value.filter(cat => cat.id === allNavFilterId.value)
})

// 工具箱视图：分组统计与过滤
const toolGroupTabs = computed(() => {
  return TOOL_CATEGORY_GROUPS.map(group => {
    const count =
      group.id === 'all'
        ? store.defaultToolsRegistry.length
        : store.defaultToolsRegistry.filter(t => getToolGroupId(t.category) === group.id).length
    return {
      ...group,
      count
    }
  })
})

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

// 资源导航视图：分类与关键词过滤
const filteredNavCategories = computed(() => {
  const q = navSearchQuery.value.trim().toLowerCase()
  const base =
    selectedNavCategory.value === 'all'
      ? allNavCategories.value
      : allNavCategories.value.filter(cat => cat.id === selectedNavCategory.value)

  if (!q) return base

  return base
    .map(cat => ({
      ...cat,
      items: cat.items.filter(
        item =>
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.tags.some(t => t.toLowerCase().includes(q))
      )
    }))
    .filter(cat => cat.items.length > 0)
})

function resetNavFilters() {
  navSearchQuery.value = ''
  selectedNavCategory.value = 'all'
}

// 我的收藏视图：汇总、统计与分段过滤
const allItems = computed(() => {
  const navItems = store.defaultNavCategories.flatMap(c => c.items)
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  return [...custom, ...navItems]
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
    const nav = allItems.value.find(n => n.id === id)
    if (nav) {
      result.push(nav)
    }
  })
  return result
})

const pinnedToolsCount = computed(() => pinnedItems.value.filter(item => 'keywords' in item).length)
const pinnedNavCount = computed(() => pinnedItems.value.filter(item => !('keywords' in item)).length)

const pinnedTypeTabs = computed<{ id: 'all' | 'tool' | 'nav'; label: string; count: number }[]>(() => [
  { id: 'all', label: '全部', count: pinnedItems.value.length },
  { id: 'tool', label: '离线工具', count: pinnedToolsCount.value },
  { id: 'nav', label: '精选网址', count: pinnedNavCount.value }
])

const filteredPinnedItems = computed(() => {
  if (pinnedFilter.value === 'tool') {
    return pinnedItems.value.filter(item => 'keywords' in item)
  }
  if (pinnedFilter.value === 'nav') {
    return pinnedItems.value.filter(item => !('keywords' in item))
  }
  return pinnedItems.value
})

// 切换主 Tab 时清理子视图临时检索词，防止切回时感到困惑
watch(
  () => store.activeTab,
  () => {
    toolSearchQuery.value = ''
    navSearchQuery.value = ''
    allNavFilterId.value = 'all'
    if (selectedNavCategory.value === 'custom' && !customCategory.value) {
      selectedNavCategory.value = 'all'
    }
  }
)

function onGlobalCommandShortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (isAddLinkOpen.value) {
      isAddLinkOpen.value = false
    }
    isCommandPaletteOpen.value = !isCommandPaletteOpen.value
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hash === '#tools' && store.activeTab !== 'all' && store.activeTab !== 'tools') {
      store.setActiveTab('tools')
    }
    window.addEventListener('keydown', onGlobalCommandShortcut)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onGlobalCommandShortcut)
  }
})
</script>
