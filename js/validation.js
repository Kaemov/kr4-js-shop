function initForm() {
  const form = $('#order-form')
  if (!form) return
  form.noValidate = true
  const contact = !$('#review')
  const message = $('#form-message')
  const fromCart =
    !contact && params.get('cart') === '1' && getTotals(products, cart, promo).items.length > 0
  if (fromCart) {
    $('#review').replaceChildren(review())
    topic.replaceChildren(new Option('Все товары из корзины', 'cart', true, true))
  }
  const fields = ['name', 'tel', 'email', 'topic', 'comment', 'consent']
  const draft = contact ? {} : read('draft', {})
  for (const key of fields) {
    const input = form.elements[key]
    if (draft[key] && key !== 'consent' && !(key === 'topic' && (fromCart || params.has('id'))))
      input.value = draft[key]
    const msg = el('p', 'error')
    msg.id = key + '-error'
    input.setAttribute('aria-describedby', msg.id)
    input.closest('div').append(msg)
  }
  form.addEventListener('input', (event) => {
    message.hidden = true
    const field = event.target
    field.removeAttribute('aria-invalid')
    document.getElementById(field.name + '-error').textContent = ''
    if (!contact) {
      const values = Object.fromEntries(new FormData(form))
      delete values.consent
      if (fromCart) delete values.topic
      save('draft', values)
    }
  })
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    const errors = validate(values)
    if (contact && !values.comment.trim()) errors.comment = 'Напишите вопрос.'
    for (const key of fields) {
      form.elements[key].setAttribute('aria-invalid', String(Boolean(errors[key])))
      document.getElementById(key + '-error').textContent = errors[key] || ''
    }
    if (Object.keys(errors).length) {
      form.elements[Object.keys(errors)[0]].focus()
      return
    }
    form.reset()
    if (!contact) save('draft', null)
    message.textContent = contact ? 'Обращение подготовлено.' : 'Заявка подготовлена.'
    message.hidden = false
    message.scrollIntoView({ block: 'nearest' })
  })
}
