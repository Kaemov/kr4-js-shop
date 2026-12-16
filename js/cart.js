let cart = read('cart', {})
let favorites = read('favorites', [])
let promo = read('promo', false)
function counters() {
  $('#cart-count').textContent = products.reduce((sum, p) => sum + (cart[p.id] || 0), 0) || ''
  $('#fav-count').textContent = favorites.length || ''
}
function change(p, delta) {
  const n = (cart[p.id] || 0) + delta
  if (n > 99) {
    notify('Не больше 99 штук одной модели')
    return
  }
  if (n > 0) cart[p.id] = n
  else delete cart[p.id]
  save('cart', cart)
  counters()
  if ($('#cart')) initCart()
  else notify(p.title + ' — в корзине ' + n + ' шт.')
}
function buy(p, short = false) {
  const btn = button(
    short ? 'В корзину — ' + p.title : 'В корзину',
    short ? 'add' : 'button',
    () => change(p, 1),
    short ? 'plus' : null,
  )
  btn.disabled = !p.isAvailable
  return btn
}
function favorite(p, css = 'icon favorite') {
  const btn = button(
    'В избранное — ' + p.title,
    css,
    () => {
      favorites = favorites.includes(p.id)
        ? favorites.filter((id) => id !== p.id)
        : [...favorites, p.id]
      save('favorites', favorites)
      counters()
      btn.setAttribute('aria-pressed', String(favorites.includes(p.id)))
      if (location.pathname.endsWith('favorites.html')) initCatalog()
    },
    'heart',
  )
  btn.setAttribute('aria-pressed', String(favorites.includes(p.id)))
  return btn
}
function line(p) {
  const box = el('article', 'line')
  const info = el('div', 'stack')
  const row = el('div', 'row')
  row.append(link(p.title, 'product.html?id=' + p.id), el('strong', '', money(p.price * cart[p.id])))
  const controls = el('div', 'row')
  const qty = el('div', 'qty')
  for (const d of [-1, 1]) {
    const btn = button(d < 0 ? '−' : '+', 'icon', () => change(p, d))
    btn.setAttribute('aria-label', (d < 0 ? 'Уменьшить ' : 'Увеличить ') + p.title)
    if (d > 0) qty.append(el('span', '', cart[p.id]))
    qty.append(btn)
  }
  controls.append(
    qty,
    button('Удалить', 'inline', () => change(p, -cart[p.id])),
  )
  info.append(row, controls)
  box.append(photo(p, 'thumb'), info)
  return box
}
function review() {
  const { items, sum, saving, total } = getTotals(products, cart, promo)
  const block = el('aside', 'summary')
  block.append(el('h2', '', 'Ваш заказ'))
  for (const p of items)
    block.append(el('p', '', p.title + ' × ' + cart[p.id] + ' — ' + money(p.price * cart[p.id])))
  if (saving) block.append(el('p', '', 'Скидка 10% — ' + money(saving)))
  block.append(
    el('strong', 'price', money(total)),
    el(
      'p',
      'small',
      'Сумма за товары. Самовывоз бесплатно. Курьер по Москве — ' +
        (total >= 10000 ? 'бесплатно.' : '390 ₽.'),
    ),
  )
  return block
}
function initCart() {
  counters()
  const root = $('#cart')
  if (!root) return
  const { items } = getTotals(products, cart, promo)
  if (!items.length) {
    root.replaceChildren(empty('Корзина пуста'))
    return
  }
  const list = el('div')
  items.forEach((p) => list.append(line(p)))
  const block = review()
  const form = el('form', 'stack')
  const input = el('input')
  input.id = 'code'
  input.placeholder = 'NORD10'
  input.value = promo ? 'NORD10' : ''
  const label = el('label', '', 'Промокод')
  label.htmlFor = 'code'
  const msg = el('p', 'error')
  msg.setAttribute('role', 'status')
  form.append(
    label,
    input,
    el('button', 'button secondary', promo ? 'Убрать скидку' : 'Применить'),
    msg,
  )
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!promo && input.value.trim().toUpperCase() !== 'NORD10') {
      msg.textContent = 'Промокод не найден.'
      return
    }
    promo = !promo
    save('promo', promo)
    initCart()
  })
  block.append(form, link('Оформить заказ', 'order.html?cart=1', 'button'))
  root.className = 'cart-layout'
  root.replaceChildren(list, block)
}
