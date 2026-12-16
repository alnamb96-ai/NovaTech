import Link from 'next/link'
import { Icon } from '@/components/icons'
import { PageIntro } from '@/components/store-client'
import { primary, wrap } from '@/lib/store-styles'

export const metadata = { title: 'من نحن | نوفا تك' }
const steps = [
  { icon: 'grid', title: 'تصفّح التصنيفات', text: 'ابدأ بالحواسيب المحمولة أو المكتبية أو الشاشات أو القطع والملحقات.' },
  { icon: 'cpu', title: 'راجع المواصفات والسعر', text: 'افتح صفحة المنتج لتتعرّف على مميزاته وتتحقق من ملاءمته لاستخدامك.' },
  { icon: 'bag', title: 'أرسل طلب شراء', text: 'أضف المنتج إلى السلة، وراجع الكمية، ثم أدخل بيانات التوصيل لإرسال طلبك للمراجعة.' },
]
export default function AboutPage() {
  return <div className={`${wrap} pt-9`}>
    <PageIntro eyebrow="عن نوفا تك" title="من نحن" description="متجر حواسيب وإلكترونيات يساعدك على اختيار الأجهزة والتجهيزات المناسبة للدراسة والعمل والألعاب."/>
    <section className="rounded-2xl bg-ink p-6 text-white sm:p-9"><h2 className="mb-3 text-2xl font-black">تسوّق على بيّنة</h2><p className="max-w-2xl leading-8 text-[#e0e7f0]">نعرض مواصفات المنتجات وأسعارها بوضوح، مع إظهار السعر السابق عند وجود تخفيض. يمكنك طلب الشراء كزائر أو إنشاء حساب للاطلاع على طلباتك لاحقًا.</p></section>
    <section aria-labelledby="how-to" className="mt-7"><h2 id="how-to" className="mb-3 text-xl font-black">كيف تتسوّق؟</h2>
      <ol className="grid gap-4 sm:grid-cols-3">{steps.map((step, i) => <li key={step.title} className="rounded-xl border border-line bg-white p-5"><span className="mb-3 grid size-11 place-items-center rounded-lg bg-[#edf7dd] text-[#34551a]"><Icon name={step.icon}/></span><h3 className="mb-1 font-black">{i + 1}. {step.title}</h3><p className="text-sm leading-7 text-muted">{step.text}</p></li>)}</ol>
      <Link href="/products" className={`${primary} mt-5`}>تصفّح المنتجات <Icon name="left" size={18}/></Link>
    </section>
  </div>
}
