import { describe, it, expect } from 'vitest'
import { detectClipboardTool } from '../../src/utils/smart-paste'

describe('detectClipboardTool', () => {
  it('detects JWT tokens', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U'
    expect(detectClipboardTool(jwt)?.toolId).toBe('tool-jwt')
  })

  it('detects JSON strings', () => {
    expect(detectClipboardTool('{"hello":"world","n":1}')?.toolId).toBe('tool-json')
    expect(detectClipboardTool('[1, 2, 3]')?.toolId).toBe('tool-json')
  })

  it('detects Unix timestamps (10 or 13 digits)', () => {
    expect(detectClipboardTool('1700000000')?.toolId).toBe('tool-timestamp')
    expect(detectClipboardTool('1700000000000')?.toolId).toBe('tool-timestamp')
  })

  it('detects cURL commands', () => {
    expect(detectClipboardTool('curl -X POST https://api.example.com')?.toolId).toBe('tool-curl')
  })

  it('detects color hex and rgb strings', () => {
    expect(detectClipboardTool('#10b981')?.toolId).toBe('tool-color')
    expect(detectClipboardTool('rgb(16, 185, 129)')?.toolId).toBe('tool-color')
  })

  it('detects SQL statements', () => {
    expect(detectClipboardTool('SELECT id, name FROM users WHERE active = 1')?.toolId).toBe('tool-sql')
  })

  it('detects Cron expressions', () => {
    expect(detectClipboardTool('*/5 * * * *')?.toolId).toBe('tool-cron')
  })

  it('returns null for plain text', () => {
    expect(detectClipboardTool('hello world')).toBeNull()
  })
})
