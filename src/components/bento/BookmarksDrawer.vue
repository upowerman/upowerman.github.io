<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      id="bookmarks-drawer"
      class="fixed inset-0 z-50 flex justify-end bg-black/45 dark:bg-black/65 backdrop-blur-[2px] animate-fadeIn"
      @click.self="emit('close')"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="完整技术书签库"
        class="h-full w-full sm:w-[88vw] max-w-4xl bg-[#f8f7f3] dark:bg-[#111318] border-l border-black/[0.08] dark:border-white/[0.08] shadow-2xl flex flex-col animate-slideInRight"
      >
        <!-- 顶部栏 -->
        <header class="shrink-0 px-5 py-3.5 bg-white/90 dark:bg-[#16181d]/95 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Compass class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50">
                精选技术书签库
              </h2>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
                共 {{ totalCount }} 个站点 · 支持星标置顶到首页 Bento
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="emit('open-add-link')"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold transition-colors"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>添加书签</span>
            </button>
            <button
              type="button"
              @click="emit('close')"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-zinc-700 dark:text-zinc-200 text-xs font-medium transition-colors"
              aria-label="关闭书签库"
            >
              <X class="w-3.5 h-3.5" />
              <span class="hidden sm:inline font-mono text-[10px]">ESC</span>
            </button>
          </div>
        </header>

        <!-- 搜索与分类胶囊 -->
        <div class="shrink-0 px-5 py-3 bg-[#f4f3ee]/80 dark:bg-[#0e0f12]/70 border-b border-black/[0.05] dark:border-white/[0.05] space-y-2.5">
          <div class="relative">
            <Search class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              v-model="query"
              type="text"
              placeholder="筛选书签名称、简介或标签..."
              aria-label="筛选书签"
              class="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-[#16181d] border border-black/[0.08] dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-indigo-500 outline-none"
            />
            <button
              v-if="query"
              type="button"
              @click="query = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              aria-label="清空搜索"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              v-for="pill in categoryPills"
              :key="pill.id"
              type="button"
              @click="selectedCategory = pill.id"
              :class="[
                'shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap',
                selectedCategory === pill.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                  : 'bg-white dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 border border-black/[0.06] dark:border-white/[0.07] hover:border-black/20 dark:hover:border-white/20'
              ]"
            >
              {{ pill.name }} ({{ pill.count }})
            </button>
          </div>
        </div>

        <!-- 书签内容区 -->
        <div class="flex-1 overflow-y-auto p-5 space-y-6">
          <template v-if="filteredCategories.length > 0">
            <section v-for="cat in filteredCategories" :key="cat.id" :id="cat.id" class="space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {{ cat.name }}
                </h3>
                <span class="text-[11px] font-mono text-zinc-400">{{ cat.items.length }}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <NavCard v-for="item in cat.items" :key="item.id" :item="item" />
              </div>
            </section>
          </template>

          <div v-else class="py-16 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-3">
            <p>没有找到匹配的书签</p>
            <button
              type="button"
              @click="resetFilters"
              class="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold"
            >
              重置筛选
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Compass, Plus, X, Search } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import NavCard from '../navigation/NavCard.vue'
import type { NavCategory } from '../../types'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open-add-link'): void
}>()

const store = useAppStore()
const query = ref('')
const selectedCategory = ref('all')

const allCategories = computed<NavCategory[]>(() => {
  const custom = Array.isArray(store.customLinks) ? store.customLinks : []
  if (custom.length === 0) return store.defaultNavCategories
  return [
    { id: 'custom', name: '我的自定义书签', icon: 'Globe', items: custom },
    ...store.defaultNavCategories
  ]
})

const totalCount = computed(() => allCategories.value.reduce((s, c) => s + c.items.length, 0))

const categoryPills = computed(() => [
  { id: 'all', name: '全部', count: totalCount.value },
  ...allCategories.value.map(c => ({ id: c.id, name: c.name, count: c.items.length }))
])

const filteredCategories = computed(() => {
  const q = query.value.trim().toLowerCase()
  const base =
    selectedCategory.value === 'all'
      ? allCategories.value
      : allCategories.value.filter(c => c.id === selectedCategory.value)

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

function resetFilters() {
  query.value = ''
  selectedCategory.value = 'all'
}

watch(
  () => props.isOpen,
  open => {
    if (!open) {
      query.value = ''
    }
  }
)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>
