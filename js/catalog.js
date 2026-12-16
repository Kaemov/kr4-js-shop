function card(p) {
  const node = el('article', 'product-card')
  const content = el('div', 'product-card__content')
  const meta = el('div', 'meta', p.category)
  meta.append(el('span', '', p.isAvailable ? 'В наличии' : 'Нет в наличии'))
  const title = el($('#popular') ? 'h3' : 'h2', 'product-card__title')
  title.append(link(p.title, 'product.html?id=' + p.id, ''))
  const bottom = el('div', 'row')
  bottom.append(el('strong', 'product-card__price', money(p.price)), buy(p, true))
  content.append(meta, title, el('p', '', p.type), bottom)
  node.append(photo(p), favorite(p), content)
  return node
}
function showProduct() {
  const p = products.find((item) => item.id === Number(params.get('id') ?? 1))
  if (!p) {
    $('#product').append(empty('Товар не найден'))
    return
  }
  document.title = p.title + ' — NORD'
  const info = el('div', 'stack')
  const row = el('div', 'row')
  row.append(el('strong', 'price', money(p.price)), favorite(p, 'icon action'), buy(p))
  const wrapper = el('div', 'table-wrapper')
  const table = el('table')
  const labels = [
    p.category === 'Камеры' ? 'Разрешение' : p.category === 'Акустика' ? 'Мощность' : 'Автономность',
    'Особенности',
    'Вес',
    'Гарантия',
  ]
  labels.forEach((name, i) => {
    const tr = el('tr')
    const th = el('th', '', name)
    th.scope = 'row'
    tr.append(th, el('td', '', p.specs[i] || '12 месяцев'))
    table.append(tr)
  })
  wrapper.append(table)
  info.append(
    el('div', 'kicker', p.category + (p.isAvailable ? ' / В наличии' : ' / Нет в наличии')),
    el('h1', '', p.title),
    el('p', 'lead', p.type),
    el('p', '', p.description),
    row,
    link('Оставить заявку', 'order.html?id=' + p.id),
    el('h2', '', 'Характеристики'),
    wrapper,
  )
  const root = $('#product')
  root.className = 'detail'
  root.append(photo(p, 'product-art'), info)
}
function initCatalog() {
  if ($('#product')) showProduct()
  const root = $('#cards')
  if (!root) return
  const render = (list) => root.replaceChildren(...list.map(card))
  if ($('#popular')) {
    render(products.slice(1, 5))
    return
  }
  const query = $('#query'),
    category = $('#category'),
    sort = $('#sort')
  if (!query) {
    render(products.filter((p) => favorites.includes(p.id)))
    if (!root.children.length) root.append(empty('В избранном пока нет товаров'))
    return
  }
  const refresh = () => {
    const list = selectProducts(products, query.value, category.value, sort.value)
    render(list)
    $('.counter').textContent = 'Найдено ' + list.length
    $('#nothing').hidden = list.length > 0
  }
  query.addEventListener('input', refresh)
  category.addEventListener('change', refresh)
  sort.addEventListener('change', refresh)
  $('#clear').addEventListener('click', () => {
    query.value = category.value = sort.value = ''
    refresh()
    query.focus()
  })
  refresh()
}
