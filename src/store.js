// ---- Store config: edit freely ------------------------------------------
export const STORE = {
  name: 'Mugdog', phone: '+91 86191 35204', whatsapp: '918619135204', email: 'mugdogstore@gmail.com',
  address: 'Jaipur, Rajasthan, India', currency: '₹',
  announcement: 'Jaipur: same-day delivery on eligible orders · Questions? WhatsApp +91 86191 35204',
}
const text = p => (p.t + ' ' + p.tags.join(' ')).toLowerCase().replace(/’/g, "'")
const has = (p, ...words) => { const s = text(p); return words.some(w => s.includes(w)) }
const word = (p, re) => re.test(text(p))

// Made-to-order listings: the customer must give text or a design before buying.
// In Shopify, tag a product "needs-personalisation" to add it to this group.
export const needsCustom = p => /^personali[sz]ed (coffee mug|beer mug|tote bag|combo)$/i.test(p.t) || p.tags.includes('needs-personalisation')
export const CUSTOM_RULES = { maxText: 100, fileTypes: ['image/jpeg', 'image/png'], maxMB: 10 }

// Collections are derived from the CSV's Type / Tags / title / price
export const collections = {
  'all':          { title: 'Shop All', test: () => true },
  'best-sellers': { title: 'Featured', test: () => true },
  'mugs':         { title: 'Coffee Mugs', test: p => p.type === 'Mugs' },
  'beer-mugs':    { title: 'Beer Mugs', test: p => p.type === 'Beer Mugs' },
  'tote-bags':    { title: 'Tote Bags', test: p => p.type === 'Tote Bags' },
  'combos':       { title: 'Combo Sets', test: p => p.type === 'combo' },
  'bar-set':      { title: 'Bar Set', test: p => p.type === 'Bar Set' },
  'christmas':    { title: 'Christmas', test: p => has(p, 'christmas') },
  'couple':       { title: 'Couple', test: p => has(p, 'couple') },
  'rakhi':        { title: 'Rakhi', test: p => has(p, 'rakhi') },
  'fathers-day':  { title: "Father's Day", test: p => has(p, "father's day", 'fathers day') },
  'mothers-day':  { title: "Mother's Day", test: p => has(p, "mother's day", 'mothers day') },
  'eid':          { title: 'Eid', test: p => word(p, /\beid\b/) },
  'diwali':       { title: 'Diwali', test: p => has(p, 'diwali') },
  'religious':    { title: 'Religious', test: p => has(p, 'religious') },
  'personalized': { title: 'Personalise a Gift', test: needsCustom },
  'birthday':     { title: 'Birthday', test: p => has(p, 'birthday') },
  'friendship':   { title: 'Friendship', test: p => has(p, 'friend', 'bestie') },
  'corporate':    { title: 'Corporate', test: p => has(p, 'corporate', 'professional', 'executive') },
  'for-mom':      { title: 'For Mom', test: p => word(p, /\b(mom|maa|mother|mummy)/) },
  'for-dad':      { title: 'For Dad', test: p => word(p, /\b(dad|papa|father)/) },
  'for-brother':  { title: 'For Brother', test: p => word(p, /\bbrother/) },
  'for-sister':   { title: 'For Sister', test: p => word(p, /\bsister/) },
  'under-299':    { title: 'Gifts Under ₹299', test: p => p.price <= 299 },
  'under-499':    { title: 'Gifts Under ₹499', test: p => p.price <= 499 },
}
export const themes = {
  'stranger-things': ['Stranger Things', p => has(p, 'stranger things')],
  'friends': ['Friends', p => has(p, 'friends tv', 'chandler', 'joey')],
  'anime': ['Anime', p => has(p, 'anime', 'demon slayer', 'one piece', 'naruto', 'zenitsu')],
  'christmas': ['Christmas', p => has(p, 'christmas')],
  'quotes': ['Quotes', p => has(p, 'quote')],
  'faith': ['Faith & spiritual', p => has(p, 'faith', 'buddha', 'christian', 'religious')],
}

// A mixed, hand-rule selection. Not a sales ranking, so it is labelled "Featured".
const featured = products => {
  const seasonal = p => has(p, 'rakhi', "father", "mother", 'karwachauth', 'diwali')
  const seen = new Set()
  const pick = type => products.filter(p => {
    if (p.type !== type || p.sold || seasonal(p) || needsCustom(p)) return false
    const key = has(p, 'stranger things') ? 'st' : p.t.split(/[|–]/)[0].trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key); return true
  }).slice(0, 4)
  const groups = [pick('Mugs'), pick('Beer Mugs'), pick('Tote Bags')]
  return [0, 1, 2, 3].flatMap(i => groups.map(g => g[i])).filter(Boolean)
}
export const inCollection = (products, slug) => slug === 'best-sellers' ? featured(products) : products.filter((collections[slug] || collections.all).test)
export const coverOf = (products, slug) => (inCollection(products, slug).find(p => !p.sold) || inCollection(products, slug)[0])?.img[0]
export const money = n => STORE.currency + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })
export const discount = p => p.compare ? Math.round((1 - p.price / p.compare) * 100) : 0
export const thumb = (u, w = 600) => u ? u + (u.includes('?') ? '&' : '?') + 'width=' + w : u
export const variantAvailable = v => v.available ?? !(v.track && v.policy === 'deny' && v.qty <= 0)

// Search: forgiving about plurals, British/American spelling and one-letter typos
const norm = s => s.toLowerCase().replace(/['’]/g, '').replace(/personalis/g, 'personaliz').replace(/customis/g, 'customiz').replace(/[^a-z0-9]+/g, ' ').trim()
const stem = w => w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w
const oneEdit = (a, b) => {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
}
export const search = (products, q) => {
  const docs = products.map(p => [p, norm(`${p.t} ${p.tags.join(' ')} ${p.type}`).split(' ').map(stem)])
  const vocab = [...new Set(docs.flatMap(d => d[1]))]
  const terms = norm(q).split(' ').filter(Boolean).map(stem).map(w => {
    if (vocab.some(v => v.startsWith(w))) return [w]
    return w.length >= 4 ? vocab.filter(v => v.length >= 4 && oneEdit(v, w)) : []
  })
  if (!terms.length) return []
  return docs.filter(([, words]) => terms.every(alts => alts.some(a => words.some(x => x.startsWith(a))))).map(d => d[0])
}
