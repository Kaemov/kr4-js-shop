const menu = document.querySelector('.menu')
const nav = document.querySelector('#nav')
function toggleMenu(show) {
  nav.classList.toggle('open', show)
  menu.setAttribute('aria-expanded', String(show))
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
nav.addEventListener('click', () => toggleMenu(false))
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) toggleMenu(false)
})
const hero = document.querySelector('.hero')
if (hero) {
  const slides = products.slice(0, 4)
  let index = 0
  function slide(delta) {
    index = (index + delta + slides.length) % slides.length
    const p = slides[index]
    hero.querySelector('h1').textContent = p.title
    hero.querySelector('.lead').textContent = p.type
    hero.querySelectorAll('.specs span').forEach((el, i) => (el.textContent = p.specs[i]))
    hero.querySelector('.price').textContent = p.price.toLocaleString('ru-RU') + ' ₽'
    hero.querySelector('.now').textContent = '0' + p.id
    hero.querySelector('.stamp').textContent = 'NRD — 00' + p.id
    hero.querySelectorAll('.track i').forEach((el, i) => el.classList.toggle('active', i === index))
    const img = hero.querySelector('img')
    img.srcset =
      index === 0
        ? 'images/studio-480.webp 480w, images/studio-960.webp 960w, images/studio-1200.webp 1200w'
        : ''
    img.src = 'images/' + p.image
    img.alt = p.type + ' ' + p.title
    hero.querySelector('.button').href = 'product.html?id=' + p.id
  }
  hero
    .querySelectorAll('button')
    .forEach((btn, i) => btn.addEventListener('click', () => slide(i ? 1 : -1)))
}
const params = new URLSearchParams(location.search)
const topic = document.querySelector('#topic')
if (topic && params.has('id')) topic.value = params.get('id')
if (location.hash === '#query') document.querySelector('#query')?.focus()

initCart()
initCatalog()
initForm()
