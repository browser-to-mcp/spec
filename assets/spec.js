const root = document.documentElement
const main = document.querySelector('main')
const menu = document.querySelector('.menu-toggle')
const nav = document.querySelector('nav')
const bar = document.querySelector('.bar')
const theme = document.querySelector('.theme')
const find = document.querySelector('.find')
const dialog = document.querySelector('dialog')
const query = document.querySelector('#query')
const results = document.querySelector('#results')

root.classList.add('interactive')
menu.hidden = theme.hidden = find.hidden = false
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')
  try { localStorage.setItem('spec-theme', root.dataset.theme) } catch {}
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
  main.inert = open
  if (open) current?.scrollIntoView({ block: 'nearest' })
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true')
matchMedia('(max-width: 900px)').onchange = () => setMenu(false)
document.querySelectorAll('nav a, .brand').forEach(a => {
  a.addEventListener('click', () => setMenu(false))
})

// A subsection belongs to the closest preceding sidebar entry.
const links = [...nav.querySelectorAll('a')]
const targets = links.map(a => document.querySelector(a.hash))
let current
function markActive() {
  const y = bar.offsetHeight + 50
  const last = document.documentElement.scrollHeight - innerHeight - scrollY < 2
  const index = last ? links.length - 1 : targets.findLastIndex(el => el.getBoundingClientRect().top <= y)
  const active = links[Math.max(0, index)]
  if (active === current) return
  current?.removeAttribute('aria-current')
  active.setAttribute('aria-current', 'location')
  current = active
  if (menu.offsetWidth) return
  const top = active.getBoundingClientRect().top - nav.getBoundingClientRect().top
  if (top < 16 || top + active.offsetHeight > nav.clientHeight - 16) {
    nav.scrollTop += top - nav.clientHeight / 2
  } else if (active === links[0]) nav.scrollTop = 0
}
addEventListener('scroll', markActive, { passive: true })
addEventListener('resize', markActive)
addEventListener('load', markActive)
markActive()

// Index the unmodified document so hidden examples remain discoverable.
const topics = [...main.querySelectorAll('.hero, h2, h3, details')].map(heading => {
  const title = heading.id === 'overview' ? 'Overview' :
    heading.querySelector('summary')?.textContent ?? heading.textContent
  const chunks = []
  if (heading.matches('details, .hero')) chunks.push(heading.textContent)
  for (let node = heading.nextElementSibling; node && !node.matches('h2, h3, footer, details'); node = node.nextElementSibling) {
    chunks.push(node.innerText || node.textContent)
  }
  return { id: heading.id, title, text: chunks.join(' ').replace(/\s+/g, ' ').trim() }
})

function search() {
  const term = query.value.trim().toLowerCase()
  results.replaceChildren()
  const priority = topic => topic.id === term ? 2 : Number(topic.title.toLowerCase().includes(term))
  const ordered = term ? [...topics].sort((a, b) => priority(b) - priority(a)) : topics
  for (const topic of ordered) {
    const index = topic.text.toLowerCase().indexOf(term)
    if (term && index < 0 && !priority(topic)) continue
    if (!term && !targets.some(node => node.id === topic.id)) continue
    const link = document.createElement('a')
    link.href = '#' + topic.id
    link.textContent = topic.title
    if (term && index >= 0) {
      const excerpt = document.createElement('small')
      const from = Math.max(0, index - 45)
      const match = document.createElement('mark')
      match.textContent = topic.text.slice(index, index + term.length)
      excerpt.append((from ? '…' : '') + topic.text.slice(from, index), match,
        topic.text.slice(index + term.length, from + 135) + (topic.text.length > from + 135 ? '…' : ''))
      link.append(excerpt)
    }
    link.onclick = () => {
      dialog.close()
      const heading = document.getElementById(topic.id)
      if (heading.matches('details')) heading.open = true
      if (term && topic.id === 'quick-start') {
        const index = panels.findIndex(panel => panel.textContent.toLowerCase().includes(term))
        if (index >= 0) showPanel(index)
      }
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    results.append(link)
  }
  document.querySelector('.count').textContent = !term ? 'Sections' :
    results.childElementCount ? 'Matching sections (' + results.childElementCount + ')' : 'No matches. Try another term.'
  results.scrollTop = 0
}
find.onclick = () => {
  setMenu(false)
  query.value = ''
  search()
  dialog.showModal()
  query.focus()
}
if (!/Mac|iPhone|iPad/.test(navigator.platform)) find.querySelector('kbd').textContent = 'Ctrl K'
document.querySelector('.dismiss').onclick = () => dialog.close()
dialog.onclick = event => { if (event.target === dialog) dialog.close() }
query.oninput = search
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    dialog.open ? dialog.close() : find.click()
  } else if (dialog.open) {
    if (event.key === 'Escape') {
      event.preventDefault()
      dialog.close()
    }
    if (event.key === 'Enter' && event.target === query) {
      event.preventDefault()
      results.firstElementChild?.click()
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const items = [query, ...results.children]
      const delta = event.key === 'ArrowDown' ? 1 : -1
      items[(items.indexOf(event.target) + delta + items.length) % items.length].focus()
    }
  } else if (event.key === 'Escape' && main.inert) {
    setMenu(false)
    menu.focus()
  }
})

// Keep the raw pre elements readable and selectable without JavaScript.
function toolbar(block) {
  const bar = document.createElement('div')
  bar.className = 'toolbar'
  const copy = document.querySelector('#copy-button').content.firstElementChild.cloneNode(true)
  const label = copy.querySelector('span')
  label.setAttribute('aria-live', 'polite')
  let timer
  copy.onclick = async () => {
    const pre = block.querySelector('pre:not([hidden])')
    try {
      await navigator.clipboard.writeText(pre.textContent.trimEnd())
      label.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(pre)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      label.textContent = 'Selected'
    }
    copy.dataset.state = 'active'
    clearTimeout(timer)
    timer = setTimeout(() => {
      label.textContent = 'Copy'
      delete copy.dataset.state
    }, 1800)
  }
  block.prepend(bar)
  bar.append(copy)
  return bar
}

main.querySelectorAll('pre:not([data-label])').forEach(pre => {
  const block = document.createElement('div')
  block.className = 'snippet'
  pre.before(block)
  block.append(pre)
  toolbar(block).prepend(({ 'lang-yaml': 'YAML', 'lang-json': 'JSON', 'lang-bash': 'Terminal' })[pre.className] || 'URL')
})

const commands = document.querySelector('.commands')
const tabs = document.createElement('div')
tabs.setAttribute('role', 'tablist')
tabs.setAttribute('aria-label', 'Quick start commands')
toolbar(commands).prepend(tabs)
const panels = [...commands.querySelectorAll('pre')]
function showPanel(index) {
  panels.forEach((pre, i) => {
    pre.hidden = i !== index
    tabs.children[i].setAttribute('aria-selected', i === index)
    tabs.children[i].tabIndex = i === index ? 0 : -1
  })
}
panels.forEach((pre, i) => {
  const tab = document.createElement('button')
  tab.id = 'tab-' + i
  tab.textContent = pre.dataset.label
  tab.setAttribute('role', 'tab')
  tab.onclick = () => showPanel(i)
  pre.id = 'command-' + i
  pre.setAttribute('role', 'tabpanel')
  pre.setAttribute('aria-labelledby', tab.id)
  pre.tabIndex = 0
  tab.setAttribute('aria-controls', pre.id)
  tabs.append(tab)
})
tabs.onkeydown = event => {
  const i = [...tabs.children].indexOf(event.target)
  const n = panels.length
  const next = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  showPanel(next)
  tabs.children[next].focus()
}
showPanel(0)
