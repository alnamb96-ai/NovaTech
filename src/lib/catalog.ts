import { unstable_cache } from 'next/cache'
import type { Product } from '@/payload-types'
import { findBySlug, getPayloadClient } from './payload'
import { catalogTag, mediaTag, productTag } from './invalidate-store'
import type { StoreProduct } from './store'

function toStoreProduct(product: Product): StoreProduct {
  const photo = typeof product.image === 'object' && product.image?.url
    ? { url: product.image.url, alt: product.image.alt }
    : null
  return {
    slug: product.slug, title: product.title, category: product.category, summary: product.summary,
    description: product.description, price: product.price, oldPrice: product.oldPrice, badge: product.badge,
    image: photo, specs: (product.specs ?? []).map(({ label, value }) => ({ label, value })),
  }
}

export const getCatalog = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'products', depth: 1, pagination: false, sort: ['_order', 'createdAt'], overrideAccess: false })
  return docs.map(toStoreProduct)
}, ['nova-catalog-v1'], { tags: [catalogTag, mediaTag] })

export function getProduct(slug: string) {
  return unstable_cache(async () => {
    const doc = await findBySlug('products', slug, { depth: 1 })
    return doc ? toStoreProduct(doc) : null
  }, ['nova-product-v1', slug], { tags: [productTag(slug), mediaTag] })()
}
