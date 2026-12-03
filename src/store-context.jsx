import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchShopifyProducts } from './shopify.js'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadId, setReloadId] = useState(0)

  useEffect(() => {
    let active = true
    const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim()
    const token = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim()

    setLoading(true)
    setError('')
    if (!domain && !token) {
      import('./data/products.json')
        .then(({ default: items }) => { if (active) setProducts(items) })
        .catch(reason => { if (active) setError(reason.message || 'Unable to load the bundled preview catalog.') })
        .finally(() => { if (active) setLoading(false) })
      return () => { active = false }
    }

    fetchShopifyProducts()
      .then(items => { if (active) setProducts(items) })
      .catch(reason => { if (active) setError(reason.message || 'Unable to load Shopify products.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadId])

  const value = useMemo(() => ({
    products,
    byHandle: Object.fromEntries(products.map(product => [product.h, product])),
    loading,
    error,
    retry: () => setReloadId(id => id + 1),
  }), [products, loading, error])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStoreData() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStoreData must be used within StoreProvider.')
  return value
}
