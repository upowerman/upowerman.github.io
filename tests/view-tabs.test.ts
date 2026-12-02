import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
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

describe('DevHub redesigned layout & interactive views', () => {
  let scrollToSpy: { mockRestore: () => void } | undefined
  let scrollToMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    window.location.hash = ''
    scrollToMock = vi.fn()
    scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(scrollToMock as unknown as typeof window.scrollTo)
  })

  afterEach(() => {
    scrollToSpy?.mockRestore()
  })

  it('renders dashboard with Hero, 10 initial tools (expandable to 14), nav sections, and header badges', async () => {
    const { host, unmount } = mountHome()
    const store = useAppStore()

    expect(host.querySelector('#view-tab-all')?.getAttribute('aria-selected')).toBe('true')
    expect(host.querySelector('#view-tab-tools')?.textContent).toContain(String(store.defaultToolsRegistry.length))
    expect(host.textContent).toContain('Hello, Developer.')
    expect(host.querySelector('#tools')).toBeTruthy()
    expect(host.querySelectorAll('#tools h4').length).toBe(10)
    expect(host.querySelector('#ai')).toBeTruthy()

    const toggleBtn = host.querySelector('#toggle-all-tools-btn') as HTMLButtonElement
    expect(toggleBtn).toBeTruthy()
    toggleBtn.click()
    await nextTick()
    expect(host.querySelectorAll('#tools h4').length).toBe(store.defaultToolsRegistry.length)
    unmount()
  })

  it('switches cleanly across all 4 tabs and resets scroll position', async () => {
    const { host, unmount } = mountHome()

    // 1. 开发工具箱
    const toolsBtn = host.querySelector('#view-tab-tools') as HTMLButtonElement
    toolsBtn.click()
    await nextTick()
    expect(toolsBtn.getAttribute('aria-selected')).toBe('true')
    expect(host.textContent).not.toContain('Hello, Developer.')
    expect(host.querySelector('#tools')).toBeTruthy()
    expect(host.querySelector('#ai')).toBeNull()
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })

    // 2. 资源导航
    const navBtn = host.querySelector('#view-tab-nav') as HTMLButtonElement
    navBtn.click()
    await nextTick()
    expect(navBtn.getAttribute('aria-selected')).toBe('true')
    expect(host.textContent).not.toContain('Hello, Developer.')
    expect(host.querySelector('#tools')).toBeNull()
    expect(host.querySelector('#ai')).toBeTruthy()

    // 3. 我的收藏
    const pinnedBtn = host.querySelector('#view-tab-pinned') as HTMLButtonElement
    pinnedBtn.click()
    await nextTick()
    expect(pinnedBtn.getAttribute('aria-selected')).toBe('true')
    expect(host.textContent).toContain('我的收藏')
    expect(host.querySelector('#tools')).toBeNull()
    expect(host.querySelector('#ai')).toBeNull()

    // 4. 切回综合看板
    const allBtn = host.querySelector('#view-tab-all') as HTMLButtonElement
    allBtn.click()
    await nextTick()
    expect(allBtn.getAttribute('aria-selected')).toBe('true')
    expect(host.textContent).toContain('Hello, Developer.')
    expect(host.querySelector('#tools')).toBeTruthy()
    expect(host.querySelector('#ai')).toBeTruthy()
    unmount()
  })

  it('supports category group filtering, search filtering, and tool pinning inside "tools" tab', async () => {
    const { host, unmount } = mountHome()
    const store = useAppStore()
    ;(host.querySelector('#view-tab-tools') as HTMLButtonElement).click()
    await nextTick()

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

  it('supports category pills and keyword filtering inside "nav" tab', async () => {
    const { host, unmount } = mountHome()
    ;(host.querySelector('#view-tab-nav') as HTMLButtonElement).click()
    await nextTick()

    // 仅筛选前端与跨端
    const feBtn = host.querySelector('[data-nav-category="frontend"]') as HTMLButtonElement
    feBtn.click()
    await nextTick()
    expect(host.querySelector('#frontend')).toBeTruthy()
    expect(host.querySelector('#ai')).toBeNull()

    // 关键词搜索过滤
    const navInput = host.querySelector('#nav-filter-input') as HTMLInputElement
    navInput.value = 'Tailwind'
    navInput.dispatchEvent(new Event('input'))
    await nextTick()
    expect(host.textContent).toContain('Tailwind CSS')
    expect(host.textContent).not.toContain('TypeScript')
    unmount()
  })

  it('supports type segmentation and empty state guidance inside "pinned" tab', async () => {
    const { host, unmount } = mountHome()
    const store = useAppStore()
    ;(host.querySelector('#view-tab-pinned') as HTMLButtonElement).click()
    await nextTick()

    // 默认包含 tool-json, tool-timestamp 等 2 个工具与 4 个网站
    const onlyToolsBtn = host.querySelector('[data-pinned-filter="tool"]') as HTMLButtonElement
    onlyToolsBtn.click()
    await nextTick()
    expect(host.textContent).toContain('JSON 实验室')
    expect(host.textContent).not.toContain('DeepSeek')

    const onlyNavBtn = host.querySelector('[data-pinned-filter="nav"]') as HTMLButtonElement
    onlyNavBtn.click()
    await nextTick()
    expect(host.textContent).toContain('DeepSeek')
    expect(host.textContent).not.toContain('JSON 实验室')

    // 清空收藏后展示空态与快捷引导按钮
    store.pinnedIds = []
    await nextTick()
    expect(host.textContent).toContain('暂无置顶收藏项')
    expect(host.textContent).toContain('浏览开发工具箱')
    unmount()
  })

  it('opens Command Palette via header trigger or Cmd+K on any tab, filters items, and closes on Escape', async () => {
    const { host, unmount } = mountHome()
    ;(host.querySelector('#view-tab-nav') as HTMLButtonElement).click()
    await nextTick()

    // 点击顶部搜索触发器打开命令面板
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

    // Escape 关闭
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await nextTick()
    expect(host.querySelector('[aria-label="全局快速搜索命令面板"]')).toBeNull()

    // Cmd+K 再次唤起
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
    expect(host.querySelector('#ai')).toBeTruthy()
    unmount()
  })
})
