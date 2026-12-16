import Link from 'next/link'
import Hero from '@/components/hero'
import { Icon } from '@/components/icons'
import { ProductGrid } from '@/components/store-client'
import { wrap } from '@/lib/store-styles'
import { getCatalog } from '@/lib/catalog'
import { categories } from '@/lib/store'

const benefits = [
  { icon: 'box', title: 'خيارات لكل استخدام', text: 'للعمل والدراسة والألعاب' },
  { icon: 'shield', title: 'مواصفات واضحة', text: 'قارن قبل اتخاذ القرار' },
  { icon: 'truck', title: 'طلب شراء سهل', text: 'أرسل طلبك وتابع تأكيده' },
  { icon: 'headphones', title: 'مساعدة في الاختيار', text: 'تواصل معنا للاستفسار' },
]

export default async function HomePage() {
  const products = await getCatalog()
  const featured = [...products.filter(product => product.category !== 'components'), ...products.filter(product => product.category === 'components')].slice(0, 4)
  return <div className={`${wrap} pt-5 sm:pt-7`}>
    <Hero/>
    <section aria-labelledby="categories-title" className="mt-8 sm:mt-9">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4">
        <div><p className="mb-1 flex items-center gap-2 text-sm font-extrabold text-[#3d5b18]"><span className="h-[3px] w-5 rounded-full bg-[#78b91f]"/> تسوّق حسب الفئة</p><h2 id="categories-title" className="text-[28px] leading-tight font-black sm:text-[33px]">التصنيفات</h2></div>
        <Link href="/products" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold hover:underline">جميع المنتجات <Icon name="left" size={18}/></Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map(category => <li key={category.id} className="min-w-0"><Link href={`/products?category=${category.id}`} className="group flex min-h-[94px] items-center gap-3 rounded-xl border border-line bg-white p-3 transition-colors hover:border-[#82af3d] sm:min-h-[104px] sm:p-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#edf7dd] text-[#34551a] transition-colors group-hover:bg-lime sm:size-[49px]"><Icon name={category.icon} size={25}/></span>
          <div><h3 className="text-[15px] leading-snug font-black sm:text-base">{category.name}</h3><p className="mt-1 text-sm text-muted">{products.filter(product => product.category === category.id).length} {products.filter(product => product.category === category.id).length === 1 ? 'منتج' : 'منتجات'}</p></div>
        </Link></li>)}
      </ul>
    </section>
    <section aria-labelledby="featured-title" className="mt-9 sm:mt-11">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4">
        <div><p className="mb-1 flex items-center gap-2 text-sm font-extrabold text-[#3d5b18]"><span className="h-[3px] w-5 rounded-full bg-[#78b91f]"/> مختارات نوفا</p><h2 id="featured-title" className="text-[28px] leading-tight font-black sm:text-[33px]">منتجات مميزة</h2></div>
        <Link href="/products" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold hover:underline">عرض الكل <Icon name="left" size={18}/></Link>
      </div>
      <ProductGrid products={featured}/>
    </section>
    <aside aria-label="مزايا المتجر" className="mt-10 grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
      {benefits.map(item => <div key={item.title} className="flex items-center gap-3"><Icon name={item.icon} className="text-[#476825]"/><div><h3 className="font-extrabold">{item.title}</h3><p className="text-sm text-muted">{item.text}</p></div></div>)}
    </aside>
  </div>
}
