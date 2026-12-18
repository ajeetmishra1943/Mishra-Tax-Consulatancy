'use strict'
document.querySelectorAll('.calc-layout').forEach(initCalculator)
function initCalculator(container) {
  const type=container.dataset.kind
  const inline=container.classList.contains('inline-calc')
  const calculator = container.querySelector('form')
  const inputs = calculator.elements
  const field = id => container.querySelector('#'+id)
  const output = id => field(type+'-'+id)
  const gstMode = calculator.id==='gst-form'
  function rupees(value) {
    const digits=gstMode?2:0
    return value===null?'—':'₹'+value.toLocaleString('en-IN',{minimumFractionDigits:digits,maximumFractionDigits:digits})
  }
  function readMoney(input, rate=false) {
    const raw=input.value.trim().replace(/^₹\s*/,'')
    if (!raw && !input.value && !input.required) return 0
    const value=Number(raw.replaceAll(',',''))
    const valid=/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{0,2})?$/.test(raw)
    if (!valid || value>(rate?100:9999999999.99) || rate && raw.includes(',')) {
      input.setCustomValidity(rate?'Use a rate from 0 to 100 with up to two decimal places.':'Enter a non-negative amount below ₹10,00,00,00,000 with up to two decimal places.')
    }
    return value
  }
  function setSummary(value,detail) {
    output('summary').textContent=rupees(value)
    output('result-note').textContent=detail
  }
  function renderIncome() {
    const salary=readMoney(inputs.salary)
    const other=readMoney(inputs.other)
    const deductions=readMoney(inputs.deductions)
    if (deductions>other+Math.max(0,salary-50000)) {
      inputs.deductions.setCustomValidity('Claims cannot exceed income remaining after the old regime standard deduction.')
    }
    const valid=calculator.checkValidity()
    const ready=valid&&(salary+other>0)
    const data={salary,other,deductions,age:inputs.age.value}
    const modern=Tax.incomeTax(data,'new')
    const traditional=Tax.incomeTax(data,'old')
    for (const [name,result] of [['new',modern],['old',traditional]]) {
      for(const [key,value] of Object.entries(result)) {
        field(name+'-'+key).textContent=rupees(valid?value:null)
      }
    }
    const year=inputs.period.value==='2026'?'Tax Year 2026–27':'FY 2025–26'
    const diff=traditional.total-modern.total
    const comparison=diff===0?'Both regimes give the same estimate.':`The ${diff>0?'new':'old'} regime is lower by ${rupees(Math.abs(diff))}.`
    setSummary(valid?Math.min(modern.total,traditional.total):null,
      ready?`${year} · ${comparison} Before tax credits and payments.`:
        valid?'Enter your income to compare both regimes.':'Check the amounts in your income details.')
  }
  function renderGST(){
    const inclusive=inputs.mode.value==='remove', custom=inputs.rate.value==='custom'
    const inter=inputs.supply.value==='inter'
    field('amount-label').textContent=inclusive?'Amount including GST':'Amount before GST'
    field('custom-field').hidden=!custom
    inputs.custom.disabled=!custom
    const amount=readMoney(inputs.amount)
    const rate=custom?readMoney(inputs.custom,true):Number(inputs.rate.value)
    const valid=calculator.checkValidity()
    const result=Tax.gst(amount,rate,inclusive)
    field('row-igst').hidden=!inter
    field('row-local').hidden=field('row-cgst').hidden=inter
    for(const [key,value] of Object.entries({...result,igst:result.tax})) {
      field(key).textContent=rupees(valid?value:null)
    }
    output('result-title').textContent=inclusive?'Amount before GST':'Total including GST'
    setSummary(valid?(inclusive?result.base:result.total):null,valid?
      inter?`IGST is charged at ${rate}%.`:`GST at ${rate}% splits into ${rate/2}% CGST and ${rate/2}% SGST or UTGST.`:
      'Enter the amount and GST rate to see the breakdown.')
  }
  function refresh(){
    calculator.querySelectorAll('input:not([type="radio"])').forEach(el=>el.setCustomValidity(''))
    gstMode?renderGST():renderIncome()
  }
  calculator.addEventListener('input',refresh)
  calculator.addEventListener('change',refresh)
  // Wait for the browser to restore default values before redrawing the result.
  const result = output('results')
  if (inline) {
    container.querySelector('.close-result').addEventListener('click',()=>{
      result.hidden=true
      calculator.querySelector('[type="submit"]').focus()
    })
  }
  calculator.addEventListener('reset',()=>{
    if (inline) result.hidden=true
    requestAnimationFrame(refresh)
  })
  calculator.addEventListener('submit',event=>{
    event.preventDefault()
    refresh()
    if(!gstMode && !inputs.salary.value.trim() && !inputs.other.value.trim()) {
      inputs.salary.setCustomValidity('Enter a salary or other income to calculate.')
    }
    if(calculator.reportValidity()) {
      result.hidden=false
      result.focus({preventScroll:true})
      result.scrollIntoView({block:'nearest'})
    }
  })
  refresh()
}
