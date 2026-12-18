'use strict'
// Normal slab-rate income of resident individuals in India.
// Both supported periods have the same slabs, standard deductions and rebates.
const Tax = (() => {
  const newSlabs = [[400000,0],[800000,5],[1200000,10],[1600000,15],[2000000,20],[2400000,25],[Infinity,30]]
  const oldSlabs = age => [[age==='80'?500000:age==='60'?300000:250000,0],[500000,5],[1000000,20],[Infinity,30]]
  const roundTen = n => Math.floor((n+5+1e-7)/10)*10
  function slabTax(income, slabs) {
    let sum = 0, start = 0
    for (const [end,percent] of slabs) {
      sum += (Math.min(income,end)-start)*percent
      if (income<=end) break
      start = end
    }
    return sum/100
  }
  function incomeTax({salary=0, other=0, deductions=0, age='under60'}, regime) {
    const modern = regime==='new'
    const standard = Math.min(salary,modern?75000:50000)
    const extra = modern?0:deductions
    const taxable = roundTen(Math.max(0,salary+other-standard-extra))
    const slabs = modern?newSlabs:oldSlabs(age)
    const tax = slabTax(taxable,slabs)
    let rebate=0, marginal=0
    if (modern && taxable<=1200000) rebate=Math.min(60000,tax)
    else if (modern) marginal=Math.max(0,tax-(taxable-1200000))
    else if (taxable<=500000) rebate=Math.min(12500,tax)
    const thresholds = [[5000000,10],[10000000,15],[20000000,25]]
    if (!modern) thresholds.push([50000000,37])
    let surcharge=0, priorRate=0
    for (const [limit, rate] of thresholds) {
      if (taxable<=limit) break
      surcharge=tax*rate/100
      // Cap tax and surcharge at the liability on the threshold plus the excess income.
      const cap=slabTax(limit,slabs)*(100+priorRate)/100+taxable-limit
      marginal=Math.max(0,tax+surcharge-cap)
      priorRate=rate
    }
    const beforeCess=tax-rebate+surcharge-marginal
    const cess=beforeCess*4/100
    return {standard, extra, taxable, tax, rebate, surcharge, marginal, cess, total:roundTen(beforeCess+cess)}
  }
  function gst(amount,rate,inclusive=false) {
    // Work in paise so split components always sum to the displayed invoice.
    const price=Math.round(amount*100)
    const basisPoints=Math.round(rate*100)
    const base=inclusive ? Math.round(price*10000/(10000+basisPoints)) : price
    const total=inclusive ? price : base+Math.round(base*basisPoints/10000)
    const tax=total-base
    return {base:base/100, tax:tax/100, cgst:Math.floor(tax/2)/100, local:Math.ceil(tax/2)/100, total:total/100}
  }
  return {incomeTax,gst}
})()
if(typeof module !== 'undefined') module.exports=Tax
