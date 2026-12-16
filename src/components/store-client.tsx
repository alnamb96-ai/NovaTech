'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { createContext, Suspense, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { categories, categoryName, money, type StoreProduct } from '@/lib/store'
import { field, primary, secondary, wrap } from '@/lib/store-styles'
import { Icon } from './icons'

export type CartLine = { product: StoreProduct; quantity: number }
type Modal = { kind: 'details' | 'order'; slug: string }
type JQueryResponse = { done: (fn: (data: unknown) => void) => JQueryResponse; fail: (fn: () => void) => JQueryResponse }
type JQuery = {
  (node: HTMLElement): { wowSlider?: (options: Record<string, unknown>) => void }
  ajax: (args: { url: string; dataType: string }) => JQueryResponse
}
type WindowTools = typeof window & { jQuery?: JQuery; Toastify?: (args: Record<string, unknown>) => { showToast: () => void } }
export function tools() { return window as WindowTools }

const StoreContext = createContext<{
  lines: CartLine[]; ready: boolean; add: (product: StoreProduct) => void; setQuantity: (slug: string, quantity: number) => void;
  clear: () => void; notify: (text: string) => void; open: (modal: Modal) => void
} | null>(null)

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('Store context unavailable')
  return context
}

const nav = [
  { href: '/', name: 'الرئيسية' },
  { href: '/products', name: 'المنتجات', icon: 'grid' },
  { href: '/offers', name: 'العروض', icon: 'tag' },
  { href: '/about', name: 'من نحن' },
  { href: '/contact', name: 'تواصل معنا' },
]

export function Brand() {
  return <Link href="/" aria-label="نوفا تك — الرئيسية" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-white">
    <span className="grid size-11 place-items-center rounded-xl bg-lime text-ink"><Icon name="logo" size={27}/></span>
    <span><strong className="block text-[20px] leading-tight font-black">نوفا تك</strong><span dir="ltr" className="block text-[12px] leading-tight font-bold tracking-[.22em] text-lime">NOVA TECH</span></span>
  </Link>
}

function Header() {
  const { lines } = useStore()
  const router = useRouter()
  const path = usePathname()
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const [query, setQuery] = useState('')
  return <header className="bg-ink text-white">
    <div className="flex min-h-9 flex-wrap items-center justify-center gap-x-2 bg-lime px-4 py-1.5 text-center text-sm font-extrabold text-ink">
      <Icon name="bolt" size={15}/> عروض على أجهزة مختارة <span aria-hidden="true">·</span><Link href="/offers" className="underline underline-offset-3">اكتشف العروض</Link>
    </div>
    <div className={`${wrap} grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-3 py-3.5 md:grid-cols-[auto_minmax(270px,540px)_auto] md:justify-between md:gap-8 md:py-[17px]`}>
      <Brand/>
      <form role="search" onSubmit={event => { event.preventDefault(); router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products') }} className="col-span-2 row-start-2 flex h-11 items-center rounded-lg border border-[#334055] bg-[#192337] md:col-span-1 md:row-auto">
        <button type="submit" aria-label="بحث" className="grid size-11 shrink-0 place-items-center text-lime hover:text-white"><Icon name="search" size={20}/></button>
        <input aria-label="ابحث في المتجر" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="ابحث عن حاسوب، شاشة، أو أي ملحق..." className="min-w-0 flex-1 rounded-md bg-transparent py-2 ps-1 pe-3 text-sm text-white placeholder:text-[#b4c0d2]"/>
      </form>
      <div className="flex items-center gap-1.5 sm:gap-3">
        <Link href="/account" aria-label="حسابي" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-bold hover:bg-white/10"><Icon name="user" size={20}/><span className="hidden lg:inline">حسابي</span></Link>
        <Link href="/cart" aria-label={`السلة، ${count} عناصر`} className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[#3b465a] px-2.5 text-sm font-bold hover:bg-white/10"><Icon name="bag" size={20}/><span className="hidden lg:inline">السلة</span><span className="grid min-h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[12px] font-extrabold text-ink">{count}</span></Link>
      </div>
    </div>
    <nav aria-label="التنقل الرئيسي" className="border-t border-white/10 bg-[#111b2c]">
      <div className={`${wrap} flex flex-wrap items-center gap-x-4 sm:gap-x-8`}>
        {nav.map(({ href, name, icon }) => {
          const current = href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)
          return <Link key={href} href={href} aria-current={current ? 'page' : undefined} className={`flex min-h-11 items-center gap-1.5 border-b-2 px-1 pt-0.5 text-sm font-bold transition-colors hover:text-lime ${current ? 'border-lime text-lime' : 'border-transparent text-[#e4e9f1]'}`}>{icon && <Icon name={icon} size={16}/>} {name}</Link>
        })}
      </div>
    </nav>
  </header>
}

function Footer() {
  return <footer className="mt-16 bg-ink py-10 text-[#e0e7f0]">
    <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
      <div><Brand/><p className="mt-3 text-sm">حواسيب وتجهيزات للعمل واللعب.</p></div>
      <nav className="flex flex-wrap gap-x-4" aria-label="روابط التذييل">{nav.slice(1).map(item => <Link className="inline-flex min-h-11 items-center text-sm font-bold hover:text-lime" key={item.href} href={item.href}>{item.name}</Link>)}</nav>
    </div>
    <div className={`${wrap} mt-6`}><p className="border-t border-white/15 pt-5 text-sm">© {new Date().getFullYear()} نوفا تك. جميع الحقوق محفوظة.</p></div>
  </footer>
}

export function StoreShell({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState<Modal | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('nova-cart') ?? '[]')
      if (Array.isArray(saved)) setLines(saved.filter(line => typeof line?.product?.slug === 'string' && typeof line?.product?.price === 'number' && Number.isInteger(line?.quantity) && line.quantity > 0 && line.quantity <= 10).slice(0, 12))
    } catch {}
    setReady(true)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [])
  useEffect(() => { if (ready) try { localStorage.setItem('nova-cart', JSON.stringify(lines)) } catch {} }, [ready, lines])
  function notify(text: string) {
    const toast = tools().Toastify
    if (toast) {
      toast({ text, duration: 3200, gravity: 'bottom', position: 'left', stopOnFocus: true, className: 'nova-toast', ariaLive: 'polite' }).showToast()
    } else {
      setMessage(text)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setMessage(''), 3200)
    }
  }
  function add(product: StoreProduct) {
    const existing = lines.find(line => line.product.slug === product.slug)
    if (existing?.quantity === 10 || (!existing && lines.length >= 12)) { notify('وصلت إلى الحد المسموح في السلة.'); return }
    setLines(current => {
      const line = current.find(item => item.product.slug === product.slug)
      if (!line) return current.length < 12 ? [...current, { product, quantity: 1 }] : current
      return current.map(item => item.product.slug === product.slug ? { product, quantity: Math.min(10, item.quantity + 1) } : item)
    })
    notify('أضيف المنتج إلى السلة.')
  }
  function setQuantity(slug: string, quantity: number) {
    setLines(current => quantity <= 0 ? current.filter(line => line.product.slug !== slug) : current.map(line => line.product.slug === slug ? { ...line, quantity: Math.min(10, quantity) } : line))
  }
  return <StoreContext.Provider value={{ lines, ready, add, setQuantity, notify, clear: () => setLines([]), open: setModal }}>
    <a href="#content" className="figma-bypass-link">انتقل إلى المحتوى</a>
    <Header/>
    <main id="content" className="min-h-[55vh]" tabIndex={-1}>{children}</main>
    <Footer/>
    <div aria-live="polite" className="fixed end-5 bottom-5 z-50">{message && <div className="rounded-lg bg-ink px-5 py-3 font-bold text-white shadow-xl">{message}</div>}</div>
    {modal && <ProductModal key={`${modal.kind}:${modal.slug}`} modal={modal} close={() => setModal(null)}/>}
  </StoreContext.Provider>
}

export function ProductImage({ product, className = '' }: { product: StoreProduct; className?: string }) {
  const [failed, setFailed] = useState(false)
  return <div className={`relative grid place-items-center overflow-hidden bg-[#eceff2] text-muted ${className}`}>
    {product.image && !failed ? <Image src={product.image.url} alt={product.image.alt} fill sizes="(max-width: 640px) 75vw, (max-width: 1024px) 43vw, 28vw" className="object-cover" onError={() => setFailed(true)}/> : <span className="grid justify-items-center gap-1 text-sm"><Icon name="box" size={34}/> الصورة غير متاحة</span>}
  </div>
}

export function ProductCard({ product }: { product: StoreProduct }) {
  const { add, open } = useStore()
  const discount = product.oldPrice && product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
  return <article className="group min-w-0 overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-md">
    <div className="relative">
      <Link href={`/products/${product.slug}`} aria-label={`تفاصيل ${product.title}`} className="block">
        <ProductImage product={product} className="aspect-[1.48] transition-transform duration-300 group-hover:scale-[1.025]"/>
      </Link>
      {discount > 0 ? <span className="absolute start-3 top-3 rounded-md bg-[#def8ba] px-2 py-1 text-[12px] font-extrabold text-[#29480b]" dir="ltr">−{discount}%</span> : product.badge && <span className="absolute start-3 top-3 rounded-md bg-ink px-2 py-1 text-[12px] font-bold text-white">{product.badge === 'new' ? 'جديد' : 'الأكثر طلبًا'}</span>}
      <button type="button" onClick={() => open({ kind: 'details', slug: product.slug })} aria-label={`عرض سريع: ${product.title}`} className="absolute end-2.5 top-2.5 grid size-11 place-items-center rounded-full border border-line bg-white text-ink shadow-sm hover:bg-lime"><Icon name="eye" size={18}/></button>
    </div>
    <div className="px-4 pt-3.5 pb-4">
      <p className="mb-1 text-sm font-bold text-[#456522]">{categoryName(product.category)}</p>
      <h3 className="text-[17px] leading-snug font-black"><Link href={`/products/${product.slug}`} className="inline-flex min-h-11 items-center hover:underline"><bdi>{product.title}</bdi></Link></h3>
      <p dir="ltr" className="text-right text-sm text-muted">{product.summary}</p>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-baseline gap-x-2"><strong className="text-lg font-black"><bdi>{money(product.price)}</bdi></strong>{discount > 0 && <del className="text-sm text-muted"><bdi>{money(product.oldPrice!)}</bdi></del>}</div>
        <button type="button" onClick={() => add(product)} aria-label={`أضف ${product.title} إلى السلة`} className="grid size-11 place-items-center rounded-lg bg-lime text-ink hover:bg-[#a6e82d]"><Icon name="cart" size={20}/></button>
      </div>
    </div>
  </article>
}

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  return products.length ? <div className="grid grid-cols-1 gap-4 min-[500px]:grid-cols-2 lg:grid-cols-4">{products.map(product => <ProductCard key={product.slug} product={product}/>)}</div> :
    <div className="rounded-xl border border-line bg-white p-10 text-center"><Icon name="box" size={32} className="mx-auto mb-2"/><p className="font-bold">لا توجد منتجات مطابقة حاليًا.</p></div>
}

export function SpecTable({ product }: { product: StoreProduct }) {
  return product.specs.length > 0 && <table className="w-full border-collapse text-sm"><tbody>{product.specs.map(({ label, value }, i) => <tr key={`${label}:${i}`} className="border-b border-line"><th scope="row" className="px-2 py-2.5 text-start font-bold">{label}</th><td className="px-2 py-2.5 text-start text-muted"><bdi>{value}</bdi></td></tr>)}</tbody></table>
}

export function ProductButtons({ product }: { product: StoreProduct }) {
  const { add, open } = useStore()
  return <div className="flex flex-wrap gap-2.5">
    <button onClick={() => open({ kind: 'order', slug: product.slug })} className={primary}><Icon name="bag" size={19}/> اطلب الشراء</button>
    <button onClick={() => add(product)} className={secondary}><Icon name="cart" size={19}/> أضف إلى السلة</button>
  </div>
}

function ProductModal({ modal, close }: { modal: Modal; close: () => void }) {
  const [data, setData] = useState<{ product: StoreProduct; instructions?: string }>()
  const [error, setError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const { add, lines } = useStore()
  useEffect(() => {
    const node = dialog.current
    const trigger = document.activeElement as HTMLElement | null
    node?.showModal()
    return () => { if (node?.open) node.close(); trigger?.focus() }
  }, [])
  useEffect(() => {
    let active = true
    const url = `/store-api/${modal.kind}?slug=${encodeURIComponent(modal.slug)}`
    const jquery = tools().jQuery
    const handle = (value: unknown) => { if (active) setData(value as { product: StoreProduct; instructions?: string }) }
    const fail = () => { if (active) setError(true) }
    if (jquery) jquery.ajax({ url, dataType: 'json' }).done(handle).fail(fail)
    else fetch(url).then(res => { if (!res.ok) throw new Error(); return res.json() }).then(handle).catch(fail)
    return () => { active = false }
  }, [modal.kind, modal.slug])
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); close() }} aria-labelledby="modal-title" className="fixed inset-0 m-auto max-h-[85dvh] w-[min(92vw,520px)] overflow-y-auto rounded-2xl border border-line bg-white p-6 text-ink shadow-xl backdrop:bg-[#07101c]/65">
    <div className="flex items-center justify-between gap-2"><h2 id="modal-title" className="text-xl font-black">{modal.kind === 'details' ? 'عرض سريع' : 'طلب شراء'}</h2><button type="button" onClick={close} aria-label="إغلاق" className="grid size-11 place-items-center rounded-lg border border-line hover:bg-slate-100"><Icon name="close"/></button></div>
    {error ? <p role="alert" className="mt-4">تعذّر تحميل البيانات. حاول مرة أخرى.</p> : !data ? <p role="status" className="mt-4">جارٍ تحميل البيانات…</p> : <div className="mt-4 space-y-4">
      <h3 className="text-xl font-extrabold"><bdi>{data.product.title}</bdi></h3>
      <p className="text-muted">{modal.kind === 'details' ? data.product.description : data.instructions}</p>
      <strong className="block text-lg"><bdi>{money(data.product.price)}</bdi></strong>
      {modal.kind === 'details' ? <><SpecTable product={data.product}/><Link href={`/products/${data.product.slug}`} onClick={close} className={primary}>كل التفاصيل <Icon name="left" size={17}/></Link></> :
        <button onClick={() => { if (!lines.some(line => line.product.slug === data.product.slug)) add(data.product); close(); router.push('/cart') }} className={primary}>متابعة إلى السلة <Icon name="left" size={17}/></button>}
    </div>}
  </dialog>
}

function QuerySync({ setQuery, setCategory }: { setQuery: (text: string) => void; setCategory: (text: string) => void }) {
  const params = useSearchParams()
  useEffect(() => {
    setQuery(params.get('q') ?? '')
    const id = params.get('category') ?? 'all'
    setCategory(categories.some(category => category.id === id) ? id : 'all')
  }, [params, setCategory, setQuery])
  return null
}

export function CatalogView({ products, offers = false }: { products: StoreProduct[]; offers?: boolean }) {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommended')
  const router = useRouter()
  const path = usePathname()
  const search = query.trim().toLowerCase()
  const matching = products.filter(item => (!offers || (item.oldPrice ?? 0) > item.price) && (category === 'all' || item.category === category) &&
    (!search || `${item.title} ${item.summary} ${categoryName(item.category)} ${item.description}`.toLowerCase().includes(search)))
  if (sort !== 'recommended') matching.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price)
  function reset() { setCategory('all'); setQuery(''); setSort('recommended'); router.replace(path, { scroll: false }) }
  return <div className={`${wrap} pt-9`}>
    <Suspense><QuerySync setQuery={setQuery} setCategory={setCategory}/></Suspense>
    <PageIntro eyebrow={offers ? 'وفّر أكثر' : 'متجر نوفا تك'} title={offers ? 'العروض والتخفيضات' : 'جميع المنتجات'} description={offers ? 'أجهزة وملحقات مختارة بأسعار أقل. قارن السعر الحالي بالسعر السابق.' : 'تصفّح تشكيلتنا من الحواسيب ومستلزماتها واختر ما يناسبك.'}/>
    <section aria-label="تصفية المنتجات" className="mb-6 rounded-xl border border-line bg-white p-4">
      <div className="flex flex-wrap gap-2">
        {[{ id: 'all', name: 'الكل' }, ...categories].map(item => <button type="button" key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)} className={`min-h-11 rounded-lg px-3.5 text-sm font-bold ${category === item.id ? 'bg-ink text-white' : 'bg-canvas text-ink hover:bg-lime'}`}>{item.name}</button>)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input type="search" aria-label="تصفية بالاسم أو المواصفات" placeholder="ابحث في المنتجات..." value={query} onChange={event => setQuery(event.target.value)} className={`${field} max-w-sm`}/>
        <select aria-label="ترتيب المنتجات" value={sort} onChange={event => setSort(event.target.value)} className={`${field} w-auto max-w-full text-sm`}><option value="recommended">الترتيب الافتراضي</option><option value="low">السعر: الأقل أولًا</option><option value="high">السعر: الأعلى أولًا</option></select>
        <button type="button" className={secondary} onClick={reset}>إعادة الضبط</button>
      </div>
    </section>
    <p className="mb-3 text-sm font-bold text-muted" role="status">{matching.length} منتجات</p>
    <ProductGrid products={matching}/>
  </div>
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-7">
    <p className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-[#3d5b18]"><span className="h-[3px] w-5 rounded-full bg-[#78b91f]"/>{eyebrow}</p>
    <h1 className="text-3xl leading-tight font-black sm:text-[42px]">{title}</h1>
    <p className="mt-2 max-w-2xl leading-7 text-muted">{description}</p>
  </div>
}

export async function postStore(name: string, body: unknown) {
  try {
    const response = await fetch(`/store-api/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { ...await response.json(), ok: response.ok } as { ok: boolean; error?: string; reference?: string }
  } catch { return { ok: false, error: 'تعذّر الاتصال بالمتجر. حاول مرة أخرى.' } }
}

export function takeForm(event: FormEvent<HTMLFormElement>) { return Object.fromEntries(new FormData(event.currentTarget)) }
