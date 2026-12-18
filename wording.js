'use strict'
// A few local edits for common formal phrases. Keep the original for one-click undo.
function plainMessage(text,service) {
  const examples={
    'income-tax':'Could you tell me which documents I’ll need to file my return?',
    gst:'Could we go over what I need to do for GST and when it’s due?',
    tds:'Could you help me check the tax credits in my records?',
    accounting:'What records should I have ready so we can go through my accounts?',
    planning:'Could we compare my options and work out how much tax to set aside?',
    notices:'I’ve received a tax notice. Could you help me understand what to do next?'
  }
  const original=text.trim()
  if (!original) return examples[service] || 'When would be a good time to talk through my tax question?'
  const draft=original
    .replace(/^(dear|respected)\s+(sir|madam|satish(?: ji)?)\b[,.!\s]*/i,'')
    .replace(/^i (?:am writing to|would like to) (?:enquire|inquire) (?:about|regarding)\s+/i,'I have a question about ')
    .replace(/^i (?:am writing to )?(?:kindly )?request (?:you to|that you)\s+/i,'Could you please ')
    .replace(/^please kindly\s+|^kindly\s+/i,'Could you please ')
    .replace(/^i (?:am in need of|require) (?:your )?assistance (?:regarding|with|in)\s+/i,'I need help with ')
    .replace(/^i would like to know\s+/i,'I’d like to know ')
    .replace(/\bat your earliest convenience\b/gi,'when you have a moment')
    .replace(/\bwith (?:regard|reference) to\b/gi,'about')
    .replace(/\bprovide me with\b/gi,'send me')
    .replace(/\bplease advise (?:me )?on\b/gi,'could you help me with')
    .replace(/[ \t]+/g,' ').trim()
  if (!draft) return original
  let clean=draft[0].toUpperCase()+draft.slice(1)
  if (/^(could|would|can|will|when|what|where|why|how|is|do|does|which)\b/i.test(clean)) {
    clean=clean.replace(/^([^.!?\n]+)\.(?=\s|$)/,'$1?')
    if(!/[.!?]/.test(clean)) clean+='?'
  } else if (!/[.!?…]$/.test(clean)) clean+='.'
  return clean.length<=600 ? clean : original
}
function setupWording(enquiry) {
  const {message,service}=enquiry.elements
  const edit=enquiry.querySelector('#humanize')
  const undo=enquiry.querySelector('#undo-wording')
  const status=enquiry.querySelector('#word-status')
  let previous=''
  function label(){
    edit.querySelector('span').textContent=message.value.trim()?'Make it friendlier':'Help me write'
  }
  message.addEventListener('input',()=>{
    label()
    status.textContent=''
    undo.hidden=true
  })
  edit.addEventListener('click',()=>{
    const draft=plainMessage(message.value,service.value)
    if(message.value===draft){
      status.textContent='No wording changes suggested.'
      return
    }
    previous=message.value
    message.value=draft
    label()
    undo.hidden=false
    status.textContent='Review or edit the wording above.'
    message.focus()
  })
  undo.addEventListener('click',()=>{
    message.value=previous
    label()
    undo.hidden=true
    status.textContent='Original wording restored.'
    message.focus()
  })
  label()
}
if (typeof document!=='undefined') setupWording(document.getElementById('whatsapp-form'))
if (typeof module!=='undefined') module.exports=plainMessage
