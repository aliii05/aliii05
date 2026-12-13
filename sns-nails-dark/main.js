const nav = document.getElementById('nav')
const onScroll = () => nav.classList.toggle('solid', scrollY > 40)
onScroll(); addEventListener('scroll', onScroll, { passive: true })

// reveal on scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12 })
document.querySelectorAll('section:not(.hero) h2, .cols>div, blockquote, .hours li, .card').forEach((el) => { el.classList.add('rv'); io.observe(el) })

// portfolio rail: drag to scroll, counter + progress bar
const rail = document.getElementById('rail'), bar = document.getElementById('bar'), count = document.getElementById('count')
const cards = [...rail.children], total = String(cards.length).padStart(2, '0')
const update = () => {
  const max = rail.scrollWidth - rail.clientWidth
  const p = max > 0 ? rail.scrollLeft / max : 0
  bar.style.setProperty('--p', Math.max(8, p * 100) + '%')
  const i = Math.min(cards.length - 1, Math.round(p * (cards.length - 1)))
  count.textContent = String(i + 1).padStart(2, '0') + ' / ' + total
}
rail.addEventListener('scroll', update, { passive: true }); update()
let down = false, sx = 0, sl = 0, moved = false
rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft })
addEventListener('pointerup', () => { down = false; rail.classList.remove('drag') })
addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag') } rail.scrollLeft = sl - dx })
rail.addEventListener('click', (e) => { if (moved) e.preventDefault() }, true)
rail.querySelectorAll('img').forEach((i) => i.setAttribute('draggable', 'false'))

// tap a look -> prefill booking
cards.forEach((c) => c.addEventListener('click', () => { document.getElementById('look').value = c.dataset.look }))

// booking form -> SMS to the studio
document.getElementById('bookForm').addEventListener('submit', (e) => {
  e.preventDefault()
  const d = Object.fromEntries(new FormData(e.target))
  const body = `Hi SNS Nails, I'd like to book.\nName: ${d.name}\nPhone: ${d.phone}\nService: ${d.service}\nLook: ${d.look || '-'}\nWhen: ${d.when || '-'}`
  location.href = 'sms:+61469360879?&body=' + encodeURIComponent(body)
})

// respect reduced motion for the hero video
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('.hero video').removeAttribute('autoplay')
