const money = (value) => value.toLocaleString('ru-RU') + ' ₽'
function selectProducts(products, query, category, sort) {
  const result = products.filter(
    (p) =>
      (!category || p.category === category) &&
      p.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const compare = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    title: (a, b) => a.title.localeCompare(b.title, 'ru'),
  }
  return compare[sort] ? [...result].sort(compare[sort]) : result
}
function getTotals(products, cart, discount) {
  const items = products.filter((p) => cart[p.id] > 0)
  const sum = items.reduce((total, p) => total + p.price * cart[p.id], 0)
  const saving = discount ? Math.round(sum * 0.1) : 0
  return { items, sum, saving, total: sum - saving }
}
function validPhone(value) {
  const digits = value.replace(/\D/g, '')
  return /^[+]?[-0-9 ()]+$/.test(value.trim()) && /^(?:7|8)\d{10}$/.test(digits)
}
function validate(values) {
  const errors = {}
  if (!/^\p{L}[\p{L} '’-]*\p{L}$/u.test(values.name.trim())) errors.name = 'Введите имя, минимум 2 буквы.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(values.email.trim()))
    errors.email = 'Проверьте адрес, например name@example.ru.'
  if (!validPhone(values.tel)) errors.tel = 'Введите 11 цифр с 7 или 8.'
  if (!values.topic) errors.topic = 'Выберите вариант из списка.'
  if (!values.consent) errors.consent = 'Подтвердите согласие на обработку данных.'
  return errors
}
function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(PREFIX + key))
    if (key === 'cart')
      return Object.fromEntries(
        Object.entries(value).filter(
          ([id, n]) => /^[1-9]\d*$/.test(id) && Number.isInteger(n) && n > 0 && n <= 99,
        ),
      )
    if (key === 'favorites' && Array.isArray(value)) return [...new Set(value.filter(Number.isInteger))]
    if (key === 'promo') return value === true
    if (key === 'draft' && value && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).filter(
          ([k, v]) => ['name', 'tel', 'email', 'topic', 'comment'].includes(k) && typeof v === 'string',
        ),
      )
  } catch {}
  return fallback
}
function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* При запрете записи продолжаем работу на текущей странице. */
  }
}
const PREFIX = 'nord4:'
const $ = (selector) => document.querySelector(selector)
function el(tag, css = '', text = '') {
  const node = document.createElement(tag)
  if (css) node.classList.add(...css.split(' '))
  if (text !== '') node.textContent = text
  return node
}
function svg(key) {
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns, 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('aria-hidden', 'true')
  icon.setAttribute('stroke', 'currentColor')
  icon.setAttribute('stroke-width', '1.75')
  icon.setAttribute('fill', 'none')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', paths[key])
  icon.append(path)
  return icon
}
function link(text, href, css = 'inline') {
  const a = el('a', css, text)
  a.href = href
  return a
}
function photo(p, css = 'visual') {
  const a = link('', 'product.html?id=' + p.id, css)
  const img = el('img')
  img.src = 'images/' + (p.id === 1 && css === 'product-art' ? 'studio-960.webp' : p.image)
  img.alt = p.type + ' ' + p.title
  a.append(img)
  return a
}
function button(label, css, fn, icon) {
  const btn = el('button', css, icon ? '' : label)
  btn.type = 'button'
  if (icon) {
    btn.append(svg(icon))
    btn.setAttribute('aria-label', label)
  }
  btn.addEventListener('click', fn)
  return btn
}
function empty(text) {
  const box = el('div', 'empty wide')
  box.append(el('h2', '', text), link('Перейти в каталог', 'catalog.html', 'button'))
  return box
}
let timer
function notify(text) {
  $('.toast').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('.toast').textContent = ''), 2400)
}
