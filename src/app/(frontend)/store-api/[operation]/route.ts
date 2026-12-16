import { appAuth } from '@/lib/app-auth'
import { getProduct } from '@/lib/catalog'
import { getPayloadClient } from '@/lib/payload'

function json(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
}
const fail = (error: string, status = 400) => json({ error }, status)
const emailValid = (text: string) => text.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
const slugValid = (text: string) => text.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text)
const read = (body: Record<string, unknown>, field: string, trim = true) => typeof body[field] === 'string' ? trim ? body[field].trim() : body[field] : ''
type Context = { params: Promise<{ operation: string }> }

export async function GET(request: Request, { params }: Context) {
  const { operation } = await params
  try {
    if (operation === 'profile') {
      const user = await appAuth.current()
      if (!user) return json({ user: null })
      const payload = await getPayloadClient()
      const { docs } = await payload.find({ collection: 'orders', depth: 0, overrideAccess: false, user, limit: 30, sort: '-createdAt' })
      return json({ user: { name: user.name, email: user.email }, orders: docs.map(({ id, status, total, createdAt }) => ({ id, status, total, createdAt })) })
    }
    if (operation !== 'details' && operation !== 'order') return fail('الصفحة غير موجودة.', 404)
    const slug = new URL(request.url).searchParams.get('slug') ?? ''
    const product = slugValid(slug) ? await getProduct(slug) : null
    if (!product) return fail('المنتج غير متاح حاليًا.', 404)
    return json({ product, ...(operation === 'order' && { instructions: 'راجع السعر، ثم أضف المنتج إلى السلة وأرسل بيانات التوصيل. هذا طلب شراء للمراجعة ولا يتضمن دفعًا إلكترونيًا.' }) })
  } catch { return fail('تعذّر تحميل البيانات الآن.', 503) }
}

export async function POST(request: Request, { params }: Context) {
  const { operation } = await params
  const site = request.headers.get('sec-fetch-site')
  if ((site && site !== 'same-origin' && site !== 'none') || !request.headers.get('content-type')?.startsWith('application/json')) return fail('الطلب غير مسموح.', 403)
  const raw = await request.text().catch(() => '')
  if (!raw || raw.length > 16000) return fail('البيانات غير صالحة.', 413)
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
  } catch { return fail('البيانات غير صالحة.') }
  const name = read(body, 'name')
  const email = read(body, 'email').toLowerCase()
  try {
    if (operation === 'logout') { await appAuth.logout(); return json({ signedOut: true }) }
    if (operation === 'login' || operation === 'signup') {
      const password = read(body, 'password', false)
      if (!emailValid(email) || password.length < 1 || password.length > 128) return fail('أدخل بريدًا وكلمة مرور صالحين.')
      if (operation === 'signup') {
        if (name.length < 2 || name.length > 80 || password.length < 8 || password !== read(body, 'confirm', false)) return fail('تحقّق من الاسم وتطابق كلمة المرور، على أن تكون 8 أحرف على الأقل.')
        const payload = await getPayloadClient()
        await payload.create({ collection: 'users', data: { name, email, password }, overrideAccess: false, context: { storeSignup: true } })
        return json({ created: true }, 201)
      }
      await appAuth.login(email, password)
      return json({ signedIn: true })
    }
    if (operation === 'contact') {
      const message = read(body, 'message')
      if (name.length < 2 || name.length > 80 || !emailValid(email) || message.length < 10 || message.length > 1500) return fail('تحقّق من الاسم والبريد ونص الرسالة.')
      const user = await appAuth.current()
      const payload = await getPayloadClient()
      await payload.create({ collection: 'messages', data: { name, email, message }, overrideAccess: false, user, context: { storeContact: true } })
      return json({ sent: true }, 201)
    }
    if (operation !== 'checkout') return fail('الصفحة غير موجودة.', 404)
    const phone = read(body, 'phone').replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    const address = read(body, 'address')
    if (name.length < 2 || name.length > 80 || !emailValid(email) || !/^\+?[0-9 ()-]{7,24}$/.test(phone) || phone.replace(/\D/g, '').length < 7 || address.length < 8 || address.length > 400) return fail('تحقّق من معلومات التواصل وعنوان التوصيل.')
    const requested = body.items
    if (!Array.isArray(requested) || !requested.length || requested.length > 12) return fail('أضف منتجًا واحدًا على الأقل.')
    const quantities = new Map<string, number>()
    for (const item of requested) {
      if (!item || typeof item.slug !== 'string' || !slugValid(item.slug) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10 || quantities.has(item.slug)) return fail('أحد عناصر الطلب غير صالح.')
      quantities.set(item.slug, item.quantity)
    }
    const payload = await getPayloadClient()
    const user = await appAuth.current()
    const { docs } = await payload.find({ collection: 'products', where: { slug: { in: [...quantities.keys()] }, active: { equals: true } }, depth: 0, limit: 12, overrideAccess: false, user })
    if (docs.length !== requested.length) return fail('أحد المنتجات لم يعد متاحًا. راجع السلة.', 409)
    if (requested.some(item => typeof item.price !== 'number' || docs.find(product => product.slug === item.slug)?.price !== item.price)) return fail('تغيّر سعر أحد المنتجات. حدّث الصفحة وراجع السعر الحالي.', 409)
    const order = await payload.create({
      collection: 'orders', depth: 0, overrideAccess: false, user,
      context: { storeCheckout: true },
      data: { name, email, phone, address, lines: docs.map(product => ({ product: product.id, quantity: quantities.get(product.slug)! })) },
    })
    return json({ reference: order.id }, 201)
  } catch {
    if (operation === 'login') return fail('تعذّر تسجيل الدخول. تحقّق من البيانات وحاول مجددًا.', 401)
    if (operation === 'signup') return fail('تعذّر إنشاء الحساب. جرّب بريدًا مختلفًا أو سجّل الدخول إذا سبق لك التسجيل.', 400)
    return fail('تعذّر إتمام العملية الآن. حاول مرة أخرى.', 503)
  }
}
