import { CartView } from '@/components/forms'
import { getCatalog } from '@/lib/catalog'

export const metadata = { title: 'سلة التسوّق | نوفا تك' }
export default async function CartPage() { return <CartView catalog={await getCatalog()}/> }
