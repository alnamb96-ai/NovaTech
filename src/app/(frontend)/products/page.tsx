import { CatalogView } from '@/components/store-client'
import { getCatalog } from '@/lib/catalog'

export const metadata = { title: 'جميع المنتجات | نوفا تك' }
export default async function ProductsPage() { return <CatalogView products={await getCatalog()}/> }
