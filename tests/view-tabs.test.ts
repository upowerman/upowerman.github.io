import { describe, it, expect, beforeEach } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import App from '../src/App.vue'
import { useAppStore } from '../src/stores/useAppStore'

function mountHome() {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const pinia = createPinia()
  setActivePinia(pinia)
  const app = createApp(App)
  app.use(pinia)
  app.mount(host)
  return {
    host,
    pinia,
    unmount: () => app.unmount()
  }
}

describe('DevHub Modern Bento dashboard & interactive drawers', () => {
  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    window.location.hash = ''
  })

  it('renders Bento widgets, all 14 tools, pinned section, and bookmarks section', () => {
    const { host, unmount } = mountHome()
    const store = useAppStore()

    expect(host.textContent).toContain('实时时间戳')
    expect(host.textContent).toContain('极速 UUID')
    expect(host.textContent).toContain('快捷取色')
    expect(host.querySelector('#tools')).toBeTruthy()
    expect(host.querySelectorAll('#tools h4').length).toBe(store.defaultToolsRegistry.length)
    expect(host.querySelector('#pinned-bento')).toBeTruthy()
    expect(host.querySelector('#bookmarks-bento')).toBeTruthy()
    unmount()
  })

  it('supports category group filtering, search filtering, and tool pinning', async () => {
    const { host, unmount } = mountHome()
    const store = useAppStore()

    // 分组筛选：编解码与安全（jwt, codec, aes）
    const cryptoGroupBtn = host.querySelector('[data-tool-group="crypto"]') as HTMLButtonElement
    cryptoGroupBtn.click()
    await nextTick()
    const visibleTitles = Array.from(host.querySelectorAll('#tools h4')).map(el => el.textContent?.trim())
    expect(visibleTitles).toContain('JWT 解码器')
    expect(visibleTitles).toContain('编解码与哈希')
    expect(visibleTitles).toContain('AES 加解密实验室')
    expect(visibleTitles).not.toContain('JSON 实验室')

    // 工具星标置顶
    expect(store.isPinned('tool-jwt')).toBe(false)
    const jwtPinBtn = host.querySelector('button[aria-label="置顶收藏 JWT 解码器"]') as HTMLButtonElement
    expect(jwtPinBtn).toBeTruthy()
    jwtPinBtn.click()
    await nextTick()
    expect(store.isPinned('tool-jwt')).toBe(true)

    // 关键词实时筛选
    const filterInput = host.querySelector('#tools-filter-input') as HTMLInputElement
    filterInput.value = 'aes'
    filterInput.dispatchEvent(new Event('input'))
    await nextTick()
    expect(host.querySelectorAll('#tools h4').length).toBe(1)
    expect(host.querySelector('#tools h4')?.textContent?.trim()).toBe('AES 加解密实验室')
    unmount()
  })

  it('opens ToolDrawer when clicking a tool card and closes on Escape', async () => {
    const { host, unmount } = mountHome()

    const jsonLink = host.querySelector('a[aria-label="使用 JSON 实验室"]') as HTMLAnchorElement
    expect(jsonLink).toBeTruthy()
    jsonLink.click()
    await nextTick()

    const drawer = document.body.querySelector('#tool-workbench-drawer')
    expect(drawer).toBeTruthy()
    expect(drawer?.textContent).toContain('JSON 实验室')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await nextTick()
    expect(document.body.querySelector('#tool-workbench-drawer')).toBeNull()
    unmount()
  })

  it('opens BookmarksDrawer from header trigger and closes on Escape', async () => {
    const { host, unmount } = mountHome()

    const trigger = host.querySelector('#header-bookmarks-trigger') as HTMLButtonElement
    expect(trigger).toBeTruthy()
    trigger.click()
    await nextTick()

    const drawer = document.body.querySelector('#bookmarks-drawer')
    expect(drawer).toBeTruthy()
    expect(drawer?.textContent).toContain('精选技术书签库')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await nextTick()
    expect(document.body.querySelector('#bookmarks-drawer')).toBeNull()
    unmount()
  })

  it('opens Command Palette via header trigger or Cmd+K and opens tool drawer on selection', async () => {
    const { host, unmount } = mountHome()

    const trigger = host.querySelector('#header-search-trigger') as HTMLButtonElement
    trigger.click()
    await nextTick()

    let dialog = host.querySelector('[aria-label="全局快速搜索命令面板"]')
    expect(dialog).toBeTruthy()
    const paletteInput = dialog!.querySelector('input') as HTMLInputElement
    paletteInput.value = 'cron'
    paletteInput.dispatchEvent(new Event('input'))
    await nextTick()
    expect(dialog!.textContent).toContain('Cron 表达式工具')

    // 回车直接打开对应工具抽屉
    paletteInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }))
    await nextTick()
    expect(host.querySelector('[aria-label="全局快速搜索命令面板"]')).toBeNull()
    expect(document.body.querySelector('#tool-workbench-drawer')?.textContent).toContain('Cron 表达式工具')

    // 关闭抽屉后，Cmd+K 再次唤起命令面板
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, cancelable: true }))
    await nextTick()
    dialog = host.querySelector('[aria-label="全局快速搜索命令面板"]')
    expect(dialog).toBeTruthy()
    unmount()
  })

  it('self-heals corrupted localStorage values without throwing', () => {
    localStorage.setItem('devhub_active_tab', 'broken')
    localStorage.setItem('devhub_pinned_ids', 'null')
    localStorage.setItem('devhub_custom_links', 'null')

    const { host, unmount } = mountHome()
    const store = useAppStore()

    expect(store.activeTab).toBe('all')
    expect(Array.isArray(store.pinnedIds)).toBe(true)
    expect(store.pinnedIds.length).toBeGreaterThan(0)
    expect(Array.isArray(store.customLinks)).toBe(true)
    expect(host.querySelector('#tools')).toBeTruthy()
    expect(host.querySelector('#bookmarks-bento')).toBeTruthy()
    unmount()
  })
})
