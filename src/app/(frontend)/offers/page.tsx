import { CatalogView } from '@/components/store-client'
import { getCatalog } from '@/lib/catalog'

export const metadata = { title: 'العروض والتخفيضات | نوفا تك' }
export default async function OffersPage() { return <CatalogView products={await getCatalog()} offers/> }
