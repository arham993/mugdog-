const API_VERSION = '2026-10'
const PAGE_SIZE = 25

const PRODUCTS_QUERY = `query Products($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    nodes {
      handle
      title
      description
      productType
      tags
      availableForSale
      images(first: 10) {
        nodes {
          url
          altText
        }
      }
      variants(first: 20) {
        nodes {
          id
          title
          availableForSale
          image {
            url
          }
          price {
            amount
          }
          compareAtPrice {
            amount
          }
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}`

function mapProduct(product) {
  const variants = product.variants.nodes.map(variant => ({
    id: variant.id,
    name: variant.title,
    price: Number(variant.price.amount),
    compare: variant.compareAtPrice ? Number(variant.compareAtPrice.amount) : null,
    available: variant.availableForSale,
    img: variant.image?.url || '',
  }))
  const pricedVariants = variants.length ? variants : [{ price: 0, compare: null }]
  const prices = pricedVariants.map(variant => variant.price)
  const comparePrices = pricedVariants.map(variant => variant.compare).filter(price => price != null)
  const type = product.productType || ''

  return {
    h: product.handle,
    t: product.title,
    d: product.description || '',
    type,
    cat: type,
    tags: product.tags,
    img: product.images.nodes.map(image => image.url),
    price: Math.min(...prices),
    compare: comparePrices.length ? Math.min(...comparePrices) : null,
    v: variants,
    sold: !product.availableForSale,
    mat: '',
  }
}

export async function fetchShopifyProducts() {
  const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim()
  const token = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim()

  if (!domain || !token) {
    throw new Error('Shopify is not configured. Set the store domain and public Storefront API token in .env.local.')
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(domain)) {
    throw new Error('The Shopify store domain must use the format your-store.myshopify.com.')
  }

  const endpoint = `https://${domain}/api/${API_VERSION}/graphql.json`
  const allProducts = []
  let after = null

  do {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token,
      },
      body: JSON.stringify({ query: PRODUCTS_QUERY, variables: { first: PAGE_SIZE, after } }),
    })
    if (!response.ok) {
      throw new Error(`Shopify request failed (${response.status}). Check the store domain and Storefront API access.`)
    }

    const result = await response.json()
    if (result.errors?.length) {
      throw new Error(`Shopify could not load products: ${result.errors.map(error => error.message).join('; ')}`)
    }
    if (!result.data?.products) {
      throw new Error('Shopify returned an unexpected response while loading products.')
    }

    const { nodes, pageInfo } = result.data.products
    allProducts.push(...nodes.map(mapProduct))
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null
  } while (after)

  return allProducts
}
