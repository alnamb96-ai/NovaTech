import { revalidateTag } from 'next/cache'

export const catalogTag = 'nova-catalog'
export const mediaTag = 'nova-media'
export const productTag = (slug: string) => `nova-product-${slug}`

export function invalidateStore(...tags: string[]) {
  for (const tag of new Set(tags)) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch (error) {
      // The content CLI has no Next.js request or incremental-cache context.
      if (!(error instanceof Error) || !error.message.includes('static generation store missing')) throw error
    }
  }
}
