'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { money, type StoreProduct } from '@/lib/store'
import { Icon } from './icons'
import { PageIntro, postStore, ProductImage, takeForm, useStore } from './store-client'
import { field, primary, secondary, wrap } from '@/lib/store-styles'

function Label({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-bold">{label}{children}</label>
}

export function CartView({ catalog }: { catalog: StoreProduct[] }) {
  const { lines, ready, setQuantity, clear, notify } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const items = lines.map(line => ({ ...line, current: catalog.find(product => product.slug === line.product.slug) }))
  const total = items.reduce((sum, line) => sum + Math.round((line.current?.price ?? 0) * 100) * line.quantity, 0) / 100
  const unavailable = items.some(line => !line.current)
  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || unavailable) return
    const details = takeForm(event)
    setBusy(true)
    setError('')
    const result = await postStore('checkout', { ...details, items: items.map(line => ({ slug: line.product.slug, quantity: line.quantity, price: line.current!.price })) })
    setBusy(false)
    if (!result.ok || !result.reference) { setError(result.error ?? 'لم يُرسل الطلب.'); return }
    setReference(result.reference)
    clear()
    notify('تم إرسال طلب الشراء.')
  }
  return <div className={`${wrap} pt-9`}>
    <PageIntro eyebrow="طلبات الشراء" title="سلة التسوّق" description="راجع المنتجات والكميات وأرسل بيانات التوصيل لمراجعة طلبك."/>
    {reference ? <section role="status" className="space-y-3 rounded-xl border border-line bg-white p-7"><Icon name="check" size={31} className="text-[#476825]"/><h2 className="text-xl font-black">تم استلام طلبك</h2><p className="text-muted">احتفظ بالرقم المرجعي. لم تُجرَ أي عملية دفع.</p><p dir="ltr" className="w-fit max-w-full rounded bg-canvas p-2 text-sm break-all">{reference}</p><Link href="/products" className={primary}>متابعة التسوّق</Link></section> :
      !ready ? <p role="status">جارٍ تحميل سلتك…</p> : !items.length ? <section className="rounded-xl border border-line bg-white p-8 text-center">
        <Icon name="bag" size={35} className="mx-auto mb-3"/><h2 className="mb-3 text-xl font-black">سلتك فارغة</h2><Link href="/products" className={primary}>استعرض المنتجات</Link>
      </section> : <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section className="rounded-xl border border-line bg-white p-4 sm:p-6">
          <h2 className="mb-3 text-xl font-black">منتجات السلة</h2>
          <ul className="divide-y divide-line">{items.map(({ product, quantity, current }) => <li key={product.slug} className="flex flex-wrap items-center gap-3 py-4">
            <ProductImage key={current?.image?.url ?? product.slug} product={current ?? product} className="size-[76px] rounded-lg"/>
            <div className="min-w-36 flex-1"><h3 className="font-extrabold"><Link href={`/products/${product.slug}`} className="hover:underline"><bdi>{product.title}</bdi></Link></h3><p className="mt-1 text-sm font-bold text-muted">{current ? <bdi>{money(current.price)}</bdi> : 'غير متاح حاليًا'}</p>{current && current.price !== product.price && <p className="text-sm text-muted">تم تحديث السعر.</p>}</div>
            <div className="flex items-center gap-1.5"><button type="button" disabled={quantity <= 1 || busy} className={`${secondary} px-3 disabled:opacity-60`} onClick={() => setQuantity(product.slug, quantity - 1)} aria-label={`تقليل كمية ${product.title}`}>−</button><output className="min-w-6 text-center font-bold">{quantity}</output><button type="button" disabled={quantity >= 10 || busy} className={`${secondary} px-3 disabled:opacity-60`} onClick={() => setQuantity(product.slug, quantity + 1)} aria-label={`زيادة كمية ${product.title}`}>+</button></div>
            <button type="button" disabled={busy} aria-label={`حذف ${product.title}`} onClick={() => setQuantity(product.slug, 0)} className="min-h-11 px-2 text-sm font-extrabold text-red-800 hover:underline">حذف</button>
          </li>)}</ul>
        </section>
        <aside className="rounded-xl border border-line bg-white p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap justify-between gap-2 border-b border-line pb-3"><h2 className="text-xl font-black">بيانات الطلب</h2><strong className="text-xl"><bdi>{money(total)}</bdi></strong></div>
          <form onSubmit={checkout} className="grid gap-3">
            <div className="row g-3"><div className="col-12 col-sm-6"><Label label="الاسم الكامل"><input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field}/></Label></div><div className="col-12 col-sm-6"><Label label="رقم الهاتف"><input name="phone" dir="ltr" required type="tel" minLength={7} maxLength={25} autoComplete="tel" className={field}/></Label></div></div>
            <Label label="البريد الإلكتروني"><input name="email" dir="ltr" required type="email" maxLength={254} autoComplete="email" className={field}/></Label>
            <Label label="عنوان التوصيل (المدينة، الحي، الشارع)"><textarea name="address" required rows={3} minLength={8} maxLength={400} autoComplete="street-address" className={field}/></Label>
            <p className="text-sm text-muted">الإجمالي للمنتجات فقط. لا يوجد دفع عبر الموقع؛ يُراجع المتجر الطلب وبيانات التوصيل أولًا.</p>
            {(unavailable || error) && <p role="alert" className="text-sm font-bold text-red-800">{unavailable ? 'احذف المنتجات غير المتاحة قبل إرسال الطلب.' : error}</p>}
            <button disabled={busy || unavailable} className={primary}>{busy ? 'جارٍ إرسال الطلب…' : 'إرسال طلب الشراء'} <Icon name="left" size={18}/></button>
          </form>
        </aside>
      </div>}
  </div>
}

type View = { user: { name: string; email: string } | null; orders?: { id: string; status?: string; total?: number; createdAt: string }[] }
const statuses: Record<string, string> = { pending: 'قيد المراجعة', confirmed: 'مؤكّد', completed: 'مكتمل', cancelled: 'ملغى' }

export function AccountView({ mode }: { mode: 'account' | 'login' | 'signup' }) {
  const [view, setView] = useState<View | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { notify } = useStore()
  const router = useRouter()
  const signup = mode === 'signup'
  useEffect(() => {
    if (mode !== 'account') return
    const controller = new AbortController()
    fetch('/store-api/profile', { signal: controller.signal, cache: 'no-store' }).then(async res => {
      if (!res.ok) throw new Error()
      setView(await res.json())
    }).catch(() => { if (!controller.signal.aborted) setError('تعذّر تحميل الحساب. أعد المحاولة.') })
    return () => controller.abort()
  }, [mode])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = takeForm(event)
    if (signup && data.password !== data.confirm) { setError('كلمتا المرور غير متطابقتين.'); return }
    setBusy(true)
    setError('')
    const result = await postStore(signup ? 'signup' : 'login', data)
    setBusy(false)
    if (!result.ok) setError(result.error ?? 'تعذّر المتابعة.')
    else { notify(signup ? 'أُنشئ الحساب. يمكنك تسجيل الدخول الآن.' : 'تم تسجيل الدخول.'); router.push(signup ? '/login' : '/account') }
  }
  return <div className={`${wrap} pt-9`}>
    <PageIntro eyebrow="حساب نوفا تك" title={mode === 'account' ? 'حسابي' : signup ? 'إنشاء حساب' : 'تسجيل الدخول'} description="استخدم حسابك للاطّلاع على طلبات الشراء التي ترسلها وأنت مسجّل الدخول."/>
    {mode === 'account' ? <section className="max-w-3xl rounded-xl border border-line bg-white p-5 sm:p-7">
      {view?.user ? <>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-black">أهلًا، {view.user.name}</h2><p className="text-sm text-muted"><bdi>{view.user.email}</bdi></p></div>
          <button className={secondary} disabled={busy} onClick={async () => { setBusy(true); const result = await postStore('logout', {}); setBusy(false); if (result.ok) { setView({ user: null }); notify('تم تسجيل الخروج.') } else setError(result.error ?? 'تعذّر تسجيل الخروج.') }}>تسجيل الخروج</button></div>
        <h3 className="mb-2 text-lg font-black">طلباتي</h3>
        {view.orders?.length ? <ul className="divide-y divide-line">{view.orders.map(order => <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3"><div><p className="max-w-full text-sm break-all"><bdi>{order.id}</bdi></p><p className="text-sm text-muted">{new Intl.DateTimeFormat('ar-SA', { dateStyle: 'medium' }).format(new Date(order.createdAt))}</p></div><div className="text-sm font-bold">{statuses[order.status ?? 'pending']} · <bdi>{money(order.total ?? 0)}</bdi></div></li>)}</ul> : <p className="text-muted">لا توجد طلبات مرتبطة بهذا الحساب بعد.</p>}
      </> : view ? <div className="flex flex-wrap gap-3"><Link href="/login" className={primary}>تسجيل الدخول</Link><Link href="/signup" className={secondary}>إنشاء حساب</Link></div> : !error && <p role="status">جارٍ التحقّق من الحساب…</p>}
      {error && <p role="alert" className="mt-3 text-sm font-bold text-red-800">{error}</p>}
    </section> : <form onSubmit={submit} className="grid max-w-lg gap-4 rounded-xl border border-line bg-white p-5 sm:p-7">
      {signup && <Label label="الاسم الكامل"><input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field}/></Label>}
      <Label label="البريد الإلكتروني"><input name="email" type="email" dir="ltr" required maxLength={254} autoComplete="email" className={field}/></Label>
      <Label label={signup ? 'كلمة المرور (8 أحرف على الأقل)' : 'كلمة المرور'}><input name="password" type="password" dir="ltr" required minLength={signup ? 8 : 1} maxLength={128} autoComplete={signup ? 'new-password' : 'current-password'} className={field}/></Label>
      {signup && <Label label="تأكيد كلمة المرور"><input name="confirm" type="password" dir="ltr" required minLength={8} maxLength={128} autoComplete="new-password" className={field}/></Label>}
      {error && <p role="alert" className="text-sm font-bold text-red-800">{error}</p>}
      <button className={primary} disabled={busy}>{busy ? 'جارٍ المتابعة…' : signup ? 'إنشاء الحساب' : 'تسجيل الدخول'}</button>
      <Link href={signup ? '/login' : '/signup'} className="inline-flex min-h-11 items-center text-sm font-extrabold text-[#365314] underline underline-offset-3">{signup ? 'لديك حساب؟ سجّل الدخول' : 'ليس لديك حساب؟ أنشئ حسابًا'}</Link>
    </form>}
  </div>
}

const social = [
  { name: 'واتساب', icon: 'whatsapp', url: 'https://wa.me/?text=' },
  { name: 'إكس', icon: 'x-twitter', url: 'https://twitter.com/intent/tweet?url=' },
  { name: 'فيسبوك', icon: 'facebook-f', url: 'https://www.facebook.com/sharer/sharer.php?u=' },
]
export function ContactView() {
  const { notify } = useStore()
  const [status, setStatus] = useState<{ text: string; success: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [link, setLink] = useState('')
  useEffect(() => { setLink(encodeURIComponent(window.location.origin)) }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = takeForm(event)
    setBusy(true)
    setStatus(null)
    const response = await postStore('contact', data)
    setBusy(false)
    if (response.ok) { form.reset(); setStatus({ text: 'استلمنا رسالتك.', success: true }); notify('تم إرسال رسالتك.') }
    else setStatus({ text: response.error ?? 'تعذّر إرسال الرسالة.', success: false })
  }
  return <div className={`${wrap} pt-9`}>
    <PageIntro eyebrow="خدمة العملاء" title="تواصل معنا" description="استفسر عن منتج أو طلب شراء، أو اطلب المساعدة في اختيار التجهيز المناسب."/>
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <form onSubmit={submit} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-xl font-black">أرسل رسالة</h2>
        <Label label="الاسم الكامل"><input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field}/></Label>
        <Label label="البريد الإلكتروني"><input name="email" required type="email" dir="ltr" maxLength={254} autoComplete="email" className={field}/></Label>
        <Label label="رسالتك"><textarea name="message" required minLength={10} maxLength={1500} rows={5} className={field}/></Label>
        {status && <p role={status.success ? 'status' : 'alert'} className={`text-sm font-bold ${status.success ? 'text-[#436322]' : 'text-red-800'}`}>{status.text}</p>}
        <button disabled={busy} className={`${primary} justify-self-start`}>{busy ? 'جارٍ الإرسال…' : 'إرسال الرسالة'} <Icon name="left" size={18}/></button>
      </form>
      <aside className="rounded-xl bg-ink p-6 text-white lg:self-start">
        <Icon name="mail" className="mb-3 text-lime" size={27}/>
        <h2 className="text-xl font-black">لديك استفسار عن طلب؟</h2>
        <p className="mt-2 leading-7 text-[#d9e3ef]">أرفق الرقم المرجعي في رسالتك، ولا تشارك أي بيانات دفع أو كلمة مرور.</p>
        <h3 className="mt-6 mb-2 font-extrabold">شارك المتجر عبر</h3>
        <div className="flex flex-wrap gap-2">{social.map(item => <a key={item.icon} href={item.url + link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-3 text-sm font-bold hover:text-lime"><i className={`fa-brands fa-${item.icon}`} aria-hidden="true"/>{item.name}</a>)}</div>
      </aside>
    </div>
  </div>
}
