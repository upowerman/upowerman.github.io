<template>
  <div class="group relative flex flex-col justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-primary-500/70 dark:hover:border-primary-500/70 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
    <!-- 拉伸链接:铺满整卡,键盘 Tab 可达,星标按钮以 z-10 浮于其上 -->
    <a
      :href="toolPath(tool.id) || '/#tools'"
      class="absolute inset-0 rounded-xl"
      :aria-label="`使用 ${tool.name}`"
    />

    <div>
      <!-- 顶部图标、分类短标签与收藏星标 -->
      <div class="flex items-start justify-between gap-2 mb-3">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
            <component :is="iconComponent" class="w-[18px] h-[18px]" />
          </div>
          <span class="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 truncate">
            {{ groupLabel }}
          </span>
        </div>

        <button
          type="button"
          @click.stop.prevent="handleTogglePin"
          class="relative z-10 p-1 rounded-md text-slate-300 hover:text-amber-500 dark:text-slate-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          :aria-pressed="isPinned"
          :aria-label="isPinned ? `取消置顶 ${tool.name}` : `置顶收藏 ${tool.name}`"
          :title="isPinned ? '取消置顶收藏' : '置顶收藏'"
        >
          <Star
            class="w-4 h-4 transition-transform active:scale-125"
            :class="isPinned ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''"
          />
        </button>
      </div>

      <h4 class="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
        {{ tool.name }}
      </h4>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
        {{ tool.desc }}
      </p>
    </div>

    <div class="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
      <span>立即使用</span>
      <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { ArrowRight, Star } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import { useToast } from '../../composables/useToast'
import { toolPath } from '../../utils/tool-routes'
import { getToolGroupLabel } from '../../utils/tool-categories'
import type { ToolItem } from '../../types'

const props = defineProps<{
  tool: ToolItem
  iconComponent: Component
}>()

const store = useAppStore()
const { show } = useToast()

const isPinned = computed(() => store.isPinned(props.tool.id))
const groupLabel = computed(() => getToolGroupLabel(props.tool.category))

function handleTogglePin() {
  const wasPinned = isPinned.value
  store.togglePin(props.tool.id)
  show(wasPinned ? `已取消置顶：${props.tool.name}` : `已置顶收藏：${props.tool.name}`, wasPinned ? 'info' : 'success')
}
</script>
