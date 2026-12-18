'use strict'
const nav = document.querySelector('#navigation')
const menu = document.querySelector('.menu')
const groups = [...nav.querySelectorAll('button[aria-expanded]')]
function expand(button, open) {
  button.setAttribute('aria-expanded', String(open))
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open
}
function collapse(except) {
  groups.filter(group => group !== except).forEach(group => expand(group, false))
}
function toggleNav(open) {
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
  if (!open) collapse()
}
groups.forEach(group => {
  group.addEventListener('click', () => {
    collapse(group)
    expand(group,group.getAttribute('aria-expanded') !== 'true')
  })
})
menu.addEventListener('click', () => toggleNav(!nav.classList.contains('open')))
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a'))) toggleNav(false)
})
document.addEventListener('focusin',e => {
  if(!nav.contains(e.target) && !menu.contains(e.target)) toggleNav(false)
  if(nav.contains(e.target)) collapse(e.target.closest('.nav-group')?.querySelector('button'))
})
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return
  const active = groups.find(g => g.getAttribute('aria-expanded') === 'true')
  if (active) { collapse(); active.focus() }
  else if (nav.classList.contains('open')) { toggleNav(false); menu.focus() }
})
matchMedia('(max-width: 1100px)').addEventListener('change',()=>toggleNav(false))

const form = document.getElementById('whatsapp-form')
if(form) {
  const {visitor, mobile, service, message} = form.elements
  const requested = new URLSearchParams(location.search).get('service')
  if ([...service.options].some(o=>o.value===requested)) service.value=requested
  for (const field of [visitor,mobile]) field.addEventListener('input',()=>field.setCustomValidity(''))
  form.addEventListener('submit', e => {
    e.preventDefault()
    const number = mobile.value.replace(/[\s()-]/g,'')
    if (!visitor.value.trim()) visitor.setCustomValidity('Please enter your name.')
    if (mobile.value.trim() && !/^(?:\+?91)?[6-9]\d{9}$/.test(number)) {
      mobile.setCustomValidity('Enter a 10-digit Indian mobile number, or leave this blank.')
    }
    if (!form.reportValidity()) return
    const text = [
      `Hello Satish, I’m ${visitor.value.trim()}.`,
      `I’d like your help with ${service.selectedOptions[0].text}.`,
      number && `You can reach me on +91 ${number.slice(-10)}.`,
      message.value.trim()
    ].filter(Boolean).join('\n')
    location.assign(`https://wa.me/${form.dataset.phone}?text=${encodeURIComponent(text)}`)
  })
}

// Keep the hero still on touchscreens and for people who prefer less motion.
const artwork=document.querySelector('.artwork')
if (artwork) {
  const allowTilt=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  const resetTilt=()=>{
    for(const name of ['--yaw','--pitch','--lift']) artwork.style.removeProperty(name)
  }
  artwork.addEventListener('pointermove',event=>{
    if(!allowTilt.matches)return
    const rect=artwork.getBoundingClientRect()
    const x=(event.clientX-rect.left)/rect.width-.5
    const y=(event.clientY-rect.top)/rect.height-.5
    artwork.style.setProperty('--yaw',x*11+'deg')
    artwork.style.setProperty('--pitch',-y*11+'deg')
    artwork.style.setProperty('--lift','-5px')
  })
  artwork.addEventListener('pointerleave',resetTilt)
  allowTilt.addEventListener('change',resetTilt)
}
