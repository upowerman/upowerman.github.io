<template>
  <footer class="mt-10 border-t border-black/[0.06] dark:border-white/[0.06] py-5">
    <div class="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500 dark:text-zinc-500">
      <div class="flex items-center gap-1.5">
        <Lock class="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        <span>100% 本地浏览器离线计算 · 数据绝不上报</span>
      </div>
      <div class="flex items-center gap-4">
        <a href="https://github.com/upowerman/upowerman.github.io" target="_blank" rel="noopener noreferrer" class="hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
          GitHub
        </a>
        <a href="/privacy/" class="hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
          隐私条款
        </a>
        <span>© {{ currentYear }} yunitytech.top</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Lock } from 'lucide-vue-next'

const currentYear = computed(() => new Date().getFullYear())
</script>
