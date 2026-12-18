<template>
  <Teleport to="body">
    <div
      v-if="toolId"
      id="tool-workbench-drawer"
      class="fixed inset-0 z-50 flex justify-end bg-black/45 dark:bg-black/65 backdrop-blur-[2px] animate-fadeIn"
      @click.self="emit('close')"
    >
      <div
        role="dialog"
        aria-modal="true"
        :aria-label="tool ? `${tool.name} 工作台` : '工具工作台'"
        :class="[
          'h-full bg-[#f8f7f3] dark:bg-[#111318] border-l border-black/[0.08] dark:border-white/[0.08] shadow-2xl flex flex-col animate-slideInRight transition-all duration-200',
          isFullscreen ? 'w-full' : 'w-full sm:w-[92vw] lg:w-[82vw] max-w-5xl'
        ]"
      >
        <!-- 顶部工具操作栏 -->
        <header class="shrink-0 px-4 sm:px-6 py-3 bg-white/90 dark:bg-[#16181d]/95 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div
              v-if="tool"
              class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              :class="[accent.iconBg, accent.iconText]"
            >
              <component :is="activeIcon" class="w-[18px] h-[18px]" />
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h2 class="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 truncate">
                  {{ tool?.name }}
                </h2>
                <button
                  v-if="tool"
                  type="button"
                  @click="toggleCurrentPin"
                  class="p-1 rounded-md text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
                  :title="isCurrentPinned ? '取消置顶收藏' : '置顶收藏'"
                  :aria-label="isCurrentPinned ? `取消置顶 ${tool.name}` : `置顶收藏 ${tool.name}`"
                >
                  <Star class="w-4 h-4" :class="isCurrentPinned ? 'fill-amber-400 text-amber-500' : ''" />
                </button>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate hidden sm:block">
                {{ tool?.desc }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <!-- 速查表开关（仅当该工具有速查数据时显示） -->
            <button
              v-if="hasCheatsheet"
              type="button"
              @click="showCheatsheet = !showCheatsheet"
              :class="[
                'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors',
                showCheatsheet
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent'
                  : 'bg-white dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 border-black/[0.08] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/20'
              ]"
            >
              <BookOpen class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">速查表</span>
            </button>

            <!-- 在独立页打开 -->
            <a
              v-if="tool"
              :href="toolPath(tool.id) || '/'"
              target="_blank"
              rel="noopener noreferrer"
              class="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
              title="在新标签页以独立页面打开"
              aria-label="在新标签页以独立页面打开"
            >
              <ExternalLink class="w-4 h-4" />
            </a>

            <!-- 全屏 / 抽屉切换 -->
            <button
              type="button"
              @click="isFullscreen = !isFullscreen"
              class="hidden sm:inline-flex p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
              :title="isFullscreen ? '退出全屏' : '全屏工作台'"
              :aria-label="isFullscreen ? '退出全屏' : '全屏工作台'"
            >
              <Minimize2 v-if="isFullscreen" class="w-4 h-4" />
              <Maximize2 v-else class="w-4 h-4" />
            </button>

            <!-- 关闭抽屉 -->
            <button
              type="button"
              @click="emit('close')"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-zinc-700 dark:text-zinc-200 text-xs font-medium transition-colors"
              aria-label="关闭工具抽屉"
            >
              <X class="w-3.5 h-3.5" />
              <span class="hidden sm:inline font-mono text-[10px]">ESC</span>
            </button>
          </div>
        </header>

        <!-- 顶部横向快切条（无需关闭抽屉即可切换其他工具，且 KeepAlive 保持状态） -->
        <div class="shrink-0 px-4 sm:px-6 py-2 bg-[#f4f3ee]/70 dark:bg-[#0e0f12]/70 border-b border-black/[0.05] dark:border-white/[0.05] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            v-for="item in store.defaultToolsRegistry"
            :key="item.id"
            type="button"
            @click="emit('switch-tool', item.id)"
            :class="[
              'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap',
              item.id === toolId
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-white/[0.07] hover:text-zinc-900 dark:hover:text-zinc-100'
            ]"
          >
            <component :is="getToolIconComponent(item.icon)" class="w-3.5 h-3.5" />
            <span>{{ item.name }}</span>
          </button>
        </div>

        <!-- 主体内容区（含可选速查面板） -->
        <div class="flex-1 min-h-0 flex overflow-hidden">
          <div class="flex-1 overflow-y-auto p-4 sm:p-6">
            <div class="bento-card rounded-2xl p-4 sm:p-6">
              <KeepAlive :max="14">
                <component :is="activeToolComponent" :key="toolId" />
              </KeepAlive>
            </div>
          </div>

          <!-- 可选右侧速查侧栏 -->
          <aside
            v-if="showCheatsheet && hasCheatsheet"
            class="w-full sm:w-80 lg:w-96 shrink-0 border-l border-black/[0.06] dark:border-white/[0.07] bg-white/95 dark:bg-[#16181d] overflow-y-auto p-4 sm:p-5 space-y-5"
          >
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                开发速查参考
              </h3>
              <button
                type="button"
                @click="showCheatsheet = false"
                class="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                aria-label="收起速查表"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <div v-if="pageContent?.extra" class="space-y-2.5">
              <h4 class="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {{ pageContent.extra.title }}
              </h4>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr class="border-b border-black/[0.08] dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400">
                      <th v-for="h in pageContent.extra.head" :key="h" class="py-1.5 pr-3 font-semibold whitespace-nowrap">
                        {{ h }}
                      </th>
                    </tr>
                  </thead>
                  <tbody class="text-zinc-700 dark:text-zinc-300">
                    <tr v-for="(row, ri) in pageContent.extra.rows" :key="ri" class="border-b border-black/[0.04] dark:border-white/[0.05] last:border-0">
                      <td
                        v-for="(cell, ci) in row"
                        :key="ci"
                        class="py-2 pr-3 align-top"
                        :class="pageContent.extra.monoCols?.includes(ci) ? 'font-mono text-emerald-700 dark:text-emerald-400 break-all' : ''"
                      >
                        {{ cell }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <template v-if="pageContent?.extraSections">
              <div v-for="(sec, si) in pageContent.extraSections" :key="si" class="space-y-2.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                <h4 class="text-sm font-bold text-zinc-900 dark:text-zinc-100">{{ sec.title }}</h4>
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr class="border-b border-black/[0.08] dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400">
                        <th v-for="h in sec.head" :key="h" class="py-1.5 pr-3 font-semibold whitespace-nowrap">{{ h }}</th>
                      </tr>
                    </thead>
                    <tbody class="text-zinc-700 dark:text-zinc-300">
                      <tr v-for="(row, ri) in sec.rows" :key="ri" class="border-b border-black/[0.04] dark:border-white/[0.05] last:border-0">
                        <td
                          v-for="(cell, ci) in row"
                          :key="ci"
                          class="py-2 pr-3 align-top"
                          :class="sec.monoCols?.includes(ci) ? 'font-mono text-emerald-700 dark:text-emerald-400 break-all' : ''"
                        >
                          {{ cell }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </template>
          </aside>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { X, Maximize2, Minimize2, BookOpen, ExternalLink, Star } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import { useToast } from '../../composables/useToast'
import { toolComponents } from '../../data/tool-components'
import { toolPageContent } from '../../data/tool-pages'
import { toolPath } from '../../utils/tool-routes'
import { getToolIconComponent, getToolAccent } from '../../utils/tool-theme'

const props = defineProps<{
  toolId: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'switch-tool', toolId: string): void
}>()

const store = useAppStore()
const { show } = useToast()

const isFullscreen = ref(false)
const showCheatsheet = ref(false)

const tool = computed(() =>
  props.toolId ? store.defaultToolsRegistry.find(t => t.id === props.toolId) || null : null
)
const activeToolComponent = computed(() => (props.toolId ? toolComponents[props.toolId] || null : null))
const activeIcon = computed(() => (tool.value ? getToolIconComponent(tool.value.icon) : getToolIconComponent('Wrench')))
const accent = computed(() => getToolAccent(tool.value?.category || 'format'))
const pageContent = computed(() => (props.toolId ? toolPageContent[props.toolId] : null))
const hasCheatsheet = computed(() => Boolean(pageContent.value?.extra || pageContent.value?.extraSections?.length))
const isCurrentPinned = computed(() => Boolean(props.toolId && store.isPinned(props.toolId)))

function toggleCurrentPin() {
  if (!tool.value) return
  const wasPinned = isCurrentPinned.value
  store.togglePin(tool.value.id)
  show(wasPinned ? `已取消置顶：${tool.value.name}` : `已置顶收藏：${tool.value.name}`, wasPinned ? 'info' : 'success')
}

watch(
  () => props.toolId,
  newId => {
    if (!newId) {
      showCheatsheet.value = false
    } else if (!hasCheatsheet.value) {
      showCheatsheet.value = false
    }
    if (typeof document !== 'undefined') {
      document.body.style.overflow = newId ? 'hidden' : ''
    }
  }
)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.toolId) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>
