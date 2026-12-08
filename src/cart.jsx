import React, { createContext, useContext, useEffect, useState } from 'react'
import { useStoreData } from './store-context.jsx'
import { needsCustom, variantAvailable } from './store.js'
const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)
const hasDetails = c => Boolean(c?.text || c?.file)
// Differently personalised items stay on separate lines
const key = (h, v, c) => [h, v, c?.text || '', c?.file || ''].join('|')
export function CartProvider({ children }) {
  const { byHandle } = useStoreData()
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('mugdog-cart')) || [] } catch { return [] } })
  const [open, setOpen] = useState(false)
  useEffect(() => { try { localStorage.setItem('mugdog-cart', JSON.stringify(items)) } catch {} }, [items])
  // replace = key of a cart line being edited
  const add = (h, variant = 'Default Title', qty = 1, custom = null, replace = null) => {
    const p = byHandle[h]
    if (!p || p.sold || (needsCustom(p) && !hasDetails(custom))) return false
    const k = key(h, variant, custom)
    setItems(it => {
      const rest = replace ? it.filter(i => i.k !== replace) : it
      return rest.some(i => i.k === k) ? rest.map(i => i.k === k ? { ...i, qty: i.qty + qty } : i) : [...rest, { k, h, variant, qty, custom }]
    })
    setOpen(true)
    return true
  }
  const setQty = (k, qty) => setItems(it => qty <= 0 ? it.filter(i => i.k !== k) : it.map(i => i.k === k ? { ...i, qty } : i))
  const lines = items.map(i => {
    const p = byHandle[i.h]; if (!p) return null
    const v = p.v.find(v => v.name === i.variant)
    const problem = p.sold || (v && !variantAvailable(v)) ? 'Sold out — please remove this item'
      : p.v.length && !v ? 'This option is no longer available'
      : needsCustom(p) && !hasDetails(i.custom) ? 'Add your text or design' : ''
    return { ...i, p, price: v?.price ?? p.price, image: v?.img || p.img[0], problem }
  }).filter(Boolean)
  const count = lines.reduce((a, l) => a + l.qty, 0)
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0)
  return <Ctx.Provider value={{ lines, count, total, add, setQty, open, setOpen }}>{children}</Ctx.Provider>
}
