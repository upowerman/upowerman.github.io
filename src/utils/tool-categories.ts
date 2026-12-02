export type ToolGroupId = 'all' | 'format' | 'crypto' | 'code' | 'efficiency'

export interface ToolCategoryGroup {
  id: ToolGroupId
  label: string
  categories?: string[]
}

export const TOOL_CATEGORY_GROUPS: ToolCategoryGroup[] = [
  { id: 'all', label: '全部工具' },
  { id: 'format', label: '格式化与转换', categories: ['format', 'design'] },
  { id: 'crypto', label: '编解码与安全', categories: ['crypto', 'codec'] },
  { id: 'code', label: '代码与调试', categories: ['code', 'regex'] },
  { id: 'efficiency', label: '时间与效率', categories: ['time', 'schedule', 'id'] }
]

const GROUP_SHORT_LABELS: Record<Exclude<ToolGroupId, 'all'>, string> = {
  format: '格式化',
  crypto: '安全编解码',
  code: '代码调试',
  efficiency: '效率工具'
}

export function getToolGroupId(category: string): Exclude<ToolGroupId, 'all'> {
  for (const group of TOOL_CATEGORY_GROUPS) {
    if (group.id !== 'all' && group.categories?.includes(category)) {
      return group.id
    }
  }
  return 'efficiency'
}

export function getToolGroupLabel(category: string): string {
  const groupId = getToolGroupId(category)
  return GROUP_SHORT_LABELS[groupId]
}
