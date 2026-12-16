export const categories = [
  { id: 'laptops', name: 'حواسيب محمولة', icon: 'laptop' },
  { id: 'desktops', name: 'حواسيب مكتبية', icon: 'desktop' },
  { id: 'monitors', name: 'شاشات', icon: 'monitor' },
  { id: 'components', name: 'قطع الكمبيوتر', icon: 'cpu' },
  { id: 'accessories', name: 'ملحقات', icon: 'headphones' },
] as const

export type StoreProduct = {
  slug: string
  title: string
  category: string
  summary: string
  description: string
  price: number
  oldPrice?: number | null
  badge?: 'new' | 'popular' | null
  image?: { url: string; alt: string } | null
  specs: { label: string; value: string }[]
}

export const money = (value: number) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value)} ر.س`
export const categoryName = (id: string) => categories.find(category => category.id === id)?.name ?? 'منتجات'
