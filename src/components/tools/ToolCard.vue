<template>
  <div
    :class="[
      'group relative flex items-start gap-3 p-3.5 rounded-xl bg-[#f8f7f3]/75 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.06] hover:shadow-sm transition-all duration-150',
      accent.ringHover
    ]"
  >
    <!-- 拉伸链接：左键在首页打开侧滑工作台，中键/Cmd+点击可新开独立页 -->
    <a
      :href="toolPath(tool.id) || '/#tools'"
      @click="handleCardClick"
      class="absolute inset-0 rounded-xl"
      :aria-label="`使用 ${tool.name}`"
    />

    <!-- 分组色标图标 -->
    <div
      class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105"
      :class="[accent.iconBg, accent.iconText]"
    >
      <component :is="iconComponent" class="w-[18px] h-[18px]" />
    </div>

    <!-- 文本区 -->
    <div class="min-w-0 flex-1 pr-6">
      <div class="flex items-center gap-1.5">
        <h4 class="text-[13px] font-bold text-zinc-900 dark:text-zinc-100 truncate">
          {{ tool.name }}
        </h4>
      </div>
      <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
        {{ tool.desc }}
      </p>
    </div>

    <!-- 右上角星标置顶（悬停显现或已置顶常驻） -->
    <button
      type="button"
      @click.stop.prevent="handleTogglePin"
      :class="[
        'absolute top-2.5 right-2.5 z-10 p-1 rounded-lg transition-all hover:bg-black/[0.05] dark:hover:bg-white/[0.08]',
        isPinned
          ? 'opacity-100 text-amber-500'
          : 'opacity-0 group-hover:opacity-100 focus:opacity-100 text-zinc-400 hover:text-amber-500'
      ]"
      :aria-pressed="isPinned"
      :aria-label="isPinned ? `取消置顶 ${tool.name}` : `置顶收藏 ${tool.name}`"
      :title="isPinned ? '取消置顶收藏' : '置顶收藏'"
    >
      <Star
        class="w-3.5 h-3.5 transition-transform active:scale-125"
        :class="isPinned ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''"
      />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { Star } from 'lucide-vue-next'
import { useAppStore } from '../../stores/useAppStore'
import { useToast } from '../../composables/useToast'
import { toolPath } from '../../utils/tool-routes'
import { getToolAccent } from '../../utils/tool-theme'
import type { ToolItem } from '../../types'

const props = defineProps<{
  tool: ToolItem
  iconComponent: Component
}>()

const emit = defineEmits<{
  (e: 'open', toolId: string): void
}>()

const store = useAppStore()
const { show } = useToast()

const isPinned = computed(() => store.isPinned(props.tool.id))
const accent = computed(() => getToolAccent(props.tool.category))

function handleCardClick(e: MouseEvent) {
  // 允许用户按住 Cmd/Ctrl/Shift 或中键在新标签页打开独立工具页
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) {
    return
  }
  e.preventDefault()
  emit('open', props.tool.id)
}

function handleTogglePin() {
  const wasPinned = isPinned.value
  store.togglePin(props.tool.id)
  show(wasPinned ? `已取消置顶：${props.tool.name}` : `已置顶收藏：${props.tool.name}`, wasPinned ? 'info' : 'success')
}
</script>
