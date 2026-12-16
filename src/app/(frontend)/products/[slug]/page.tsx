import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Icon } from '@/components/icons'
import { ProductButtons, ProductImage, SpecTable } from '@/components/store-client'
import { wrap } from '@/lib/store-styles'
import { getCatalog, getProduct } from '@/lib/catalog'
import { categoryName, money } from '@/lib/store'

type Props = { params: Promise<{ slug: string }> }
export const revalidate = false
export async function generateStaticParams() { return (await getCatalog()).map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: Props) {
  const product = await getProduct((await params).slug)
  return product ? { title: `${product.title} | نوفا تك`, description: product.description } : {}
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) notFound()
  return <div className={`${wrap} pt-6`}>
    <nav aria-label="مسار الصفحة" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted"><Link href="/products" className="inline-flex min-h-11 items-center font-bold hover:underline">المنتجات</Link><Icon name="chevron" size={14}/><Link href={`/products?category=${product.category}`} className="inline-flex min-h-11 items-center font-bold hover:underline">{categoryName(product.category)}</Link><Icon name="chevron" size={14}/><span aria-current="page"><bdi>{product.title}</bdi></span></nav>
    <article className="grid overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-2">
      <ProductImage product={product} className="aspect-[1.33] lg:aspect-auto lg:min-h-[410px]"/>
      <div className="grid content-center gap-4 p-6 sm:p-9">
        <p className="text-sm font-extrabold text-[#456522]">{categoryName(product.category)}</p>
        <h1 className="text-3xl leading-tight font-black md:text-[42px]"><bdi>{product.title}</bdi></h1>
        <p className="text-base leading-7 text-muted">{product.description}</p>
        <p className="flex flex-wrap items-baseline gap-x-3"><strong className="text-3xl font-black"><bdi>{money(product.price)}</bdi></strong>{(product.oldPrice ?? 0) > product.price && <del className="text-muted"><bdi>{money(product.oldPrice!)}</bdi></del>}</p>
        <ProductButtons product={product}/>
      </div>
    </article>
    {product.specs.length > 0 && <section className="mt-5 rounded-xl border border-line bg-white p-6"><h2 className="mb-2 text-xl font-black">المواصفات التقنية</h2><SpecTable product={product}/></section>}
  </div>
}
