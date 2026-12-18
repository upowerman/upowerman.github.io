import {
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
  Wrench
} from 'lucide-vue-next'
import type { Component } from 'vue'
import { getToolGroupId, type ToolGroupId } from './tool-categories'

export const TOOL_ICONS: Record<string, Component> = {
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

export function getToolIconComponent(iconName: string): Component {
  return TOOL_ICONS[iconName] || Wrench
}

export interface ToolAccentStyle {
  iconBg: string
  iconText: string
  badgeBg: string
  badgeText: string
  ringHover: string
}

const GROUP_ACCENTS: Record<Exclude<ToolGroupId, 'all'> | 'design', ToolAccentStyle> = {
  format: {
    iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/10',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    ringHover: 'hover:border-emerald-500/40'
  },
  crypto: {
    iconBg: 'bg-amber-500/10 dark:bg-amber-500/15',
    iconText: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-500/10',
    badgeText: 'text-amber-700 dark:text-amber-300',
    ringHover: 'hover:border-amber-500/40'
  },
  code: {
    iconBg: 'bg-indigo-500/10 dark:bg-indigo-500/15',
    iconText: 'text-indigo-600 dark:text-indigo-400',
    badgeBg: 'bg-indigo-500/10',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    ringHover: 'hover:border-indigo-500/40'
  },
  efficiency: {
    iconBg: 'bg-violet-500/10 dark:bg-violet-500/15',
    iconText: 'text-violet-600 dark:text-violet-400',
    badgeBg: 'bg-violet-500/10',
    badgeText: 'text-violet-700 dark:text-violet-300',
    ringHover: 'hover:border-violet-500/40'
  },
  design: {
    iconBg: 'bg-rose-500/10 dark:bg-rose-500/15',
    iconText: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-500/10',
    badgeText: 'text-rose-700 dark:text-rose-300',
    ringHover: 'hover:border-rose-500/40'
  }
}

export function getToolAccent(category: string): ToolAccentStyle {
  if (category === 'design') return GROUP_ACCENTS.design
  const group = getToolGroupId(category)
  return GROUP_ACCENTS[group]
}
