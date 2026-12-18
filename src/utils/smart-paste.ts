export interface SmartPasteMatch {
  toolId: string
  toolName: string
  reason: string
  preview: string
}

/**
 * 识别剪贴板文本类型并推荐最合适的离线工具
 */
export function detectClipboardTool(raw: string): SmartPasteMatch | null {
  const text = raw.trim()
  if (!text || text.length < 2) return null

  // 1. JWT Token (三段 Base64URL)
  if (/^eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*$/.test(text)) {
    return {
      toolId: 'tool-jwt',
      toolName: 'JWT 解码器',
      reason: '识别到 JWT Token',
      preview: text.slice(0, 36) + '…'
    }
  }

  // 2. cURL 命令
  if (/^curl\s+/i.test(text)) {
    return {
      toolId: 'tool-curl',
      toolName: 'cURL 转多语言代码',
      reason: '识别到 cURL 命令',
      preview: text.slice(0, 42) + (text.length > 42 ? '…' : '')
    }
  }

  // 3. JSON 对象或数组
  if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
    try {
      JSON.parse(text)
      return {
        toolId: 'tool-json',
        toolName: 'JSON 实验室',
        reason: '识别到 JSON 数据',
        preview: text.replace(/\s+/g, ' ').slice(0, 42) + (text.length > 42 ? '…' : '')
      }
    } catch {
      // ignore invalid json
    }
  }

  // 4. Unix 时间戳（10 位秒或 13 位毫秒）
  if (/^1\d{9}$/.test(text) || /^1\d{12}$/.test(text)) {
    const ms = text.length === 10 ? Number(text) * 1000 : Number(text)
    const dateStr = new Date(ms).toLocaleString('zh-CN', { hour12: false })
    return {
      toolId: 'tool-timestamp',
      toolName: '时间戳转换器',
      reason: `识别到时间戳 (${dateStr})`,
      preview: text
    }
  }

  // 5. HEX / RGB 颜色值
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(text) || /^rgba?\(\s*\d{1,3}\s*,/i.test(text)) {
    return {
      toolId: 'tool-color',
      toolName: '颜色转换器',
      reason: '识别到颜色色值',
      preview: text
    }
  }

  // 6. SQL 语句
  if (/^(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i.test(text)) {
    return {
      toolId: 'tool-sql',
      toolName: 'SQL 格式化与美化',
      reason: '识别到 SQL 语句',
      preview: text.replace(/\s+/g, ' ').slice(0, 42) + (text.length > 42 ? '…' : '')
    }
  }

  // 7. Cron 表达式（5 或 6 段）
  if (/^([*\d/,?-]+\s+){4,5}[*\d/,?A-Za-z-]+$/.test(text) && text.length <= 45) {
    return {
      toolId: 'tool-cron',
      toolName: 'Cron 表达式工具',
      reason: '识别到 Cron 表达式',
      preview: text
    }
  }

  return null
}
