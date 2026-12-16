'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import { tools } from './store-client'
import { primary } from '@/lib/store-styles'

const slides = [
  { image: '/images/nova-hero.webp', label: 'جيل جديد من الأداء', title: 'ارتقِ بتجربتك', accent: 'التقنية.', description: 'أحدث الحواسيب وملحقاتها للعمل والألعاب. اكتشف التجهيزات التي تناسب طموحك، في مكان واحد.', link: '/products?category=laptops', action: 'تسوّق الآن' },
  { image: '/images/nova-desktop.webp', label: 'تجهيزات الألعاب', title: 'قوّة تناسب', accent: 'أسلوب لعبك.', description: 'اكتشف حواسيب الألعاب المكتبية وقارن المواصفات لاختيار التجميعة المناسبة لك.', link: '/products?category=desktops', action: 'تصفّح التجميعات' },
]

type SliderNode = HTMLDivElement & { wsStart?: (index: number) => void; wsStop?: () => void }
export default function Hero() {
  const [index, setIndex] = useState(0)
  const [wow, setWow] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const mount = useRef<HTMLDivElement>(null)
  const engine = useRef<SliderNode | null>(null)
  const current = useRef(0)
  const slide = slides[index]
  useEffect(() => {
    let disposed = false
    function boot() {
      if (disposed || !mount.current || engine.current) return
      const jq = tools().jQuery
      if (!jq) return
      const host = document.createElement('div') as SliderNode
      host.className = 'nova-wow'
      const gallery = document.createElement('div')
      gallery.className = 'ws_images'
      const list = document.createElement('ul')
      for (const entry of slides) {
        const item = document.createElement('li')
        const image = new window.Image()
        image.src = entry.image
        image.alt = ''
        image.onerror = () => { if (!disposed) setWow(false) }
        item.append(image)
        list.append(item)
      }
      gallery.append(list)
      host.append(gallery)
      mount.current.append(host)
      try {
        jq(host).wowSlider?.({ effect: 'fade', width: 1792, height: 768, duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380, autoPlay: false, controls: false, preventCopy: false, caption: false, bullets: 0, gestures: 0, images: 0, startSlide: current.current })
        if (host.wsStart) { engine.current = host; setWow(true) } else host.remove()
      } catch { host.remove() }
    }
    boot()
    window.addEventListener('nova-library-ready', boot)
    return () => {
      disposed = true
      window.removeEventListener('nova-library-ready', boot)
      engine.current?.wsStop?.()
      engine.current?.remove()
      engine.current = null
    }
  }, [])
  function go(next: number) {
    const value = (next + slides.length) % slides.length
    current.current = value
    setIndex(value)
    setFailed(false)
    try { engine.current?.wsStart?.(value) } catch { setWow(false) }
  }
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => { if (!document.hidden) go(current.current + 1) }, 5500)
    return () => window.clearInterval(timer)
  }, [playing])
  return <section aria-roledescription="عرض شرائح" aria-label="حملات المتجر" className="relative isolate min-h-[435px] overflow-hidden rounded-2xl bg-[#080f1e] text-white sm:min-h-[410px] lg:min-h-[445px]">
    {!failed && <Image src={slide.image} alt="" fill preload={index === 0} sizes="(max-width: 1328px) 100vw, 1232px" onError={() => setFailed(true)} className={`-z-20 object-cover object-[22%_center] sm:object-left ${wow ? 'opacity-0' : ''}`}/>}
    <div aria-hidden="true" ref={mount} className={`absolute inset-0 -z-10 overflow-hidden ${wow ? '' : 'invisible'}`}/>
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-l from-[#080f1e] via-[#080f1e]/85 to-[#080f1e]/25 sm:from-[#080f1e]/80 sm:via-[#080f1e]/35 sm:to-transparent"/>
    <div className="relative z-10 max-w-[590px] px-6 pt-12 pb-24 sm:px-12 sm:pt-[55px] lg:px-15 lg:pt-[61px]">
      <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-lime/45 bg-[#192a1d] px-3 py-1.5 text-sm font-extrabold text-lime"><Icon name="bolt" size={15}/>{slide.label}</p>
      <h1 className="text-[42px] leading-[1.13] font-black tracking-[-0.025em] sm:text-[55px] lg:text-[66px]">{slide.title}<br/><span className="text-lime">{slide.accent}</span></h1>
      <p className="mt-4 max-w-[350px] text-[16px] leading-7 text-[#e0e7f1]">{slide.description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={slide.link} className={`${primary} min-h-12 px-5`}>{slide.action}<Icon name="left" size={18}/></Link>
        <Link href="/offers" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#778296] bg-[#111a2b] px-4 text-sm font-extrabold text-white hover:border-lime hover:text-lime"><Icon name="tag" size={17}/> تصفّح العروض</Link>
      </div>
    </div>
    <div className="absolute inset-x-4 bottom-3 z-20 flex items-center justify-between sm:inset-x-7 sm:bottom-4">
      <div className="flex items-center gap-1" aria-label="اختر شريحة">
        {slides.map((entry, i) => <button type="button" key={entry.label} aria-label={`الشريحة ${i + 1}: ${entry.label}`} aria-pressed={index === i} onClick={() => go(i)} className="grid size-11 place-items-center"><span className={`h-1.5 rounded-full transition-all ${i === index ? 'w-7 bg-lime' : 'w-2 bg-[#acb5c3]'}`}/></button>)}
      </div>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => setPlaying(!playing)} aria-pressed={playing} aria-label={playing ? 'إيقاف عرض الشرائح' : 'تشغيل عرض الشرائح'} className="grid size-11 place-items-center rounded-lg border border-white/35 bg-ink text-white hover:text-lime"><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span></button>
        <button type="button" onClick={() => go(index - 1)} aria-label="الشريحة السابقة" className="grid size-11 place-items-center rounded-lg border border-white/35 bg-ink text-white hover:text-lime"><Icon name="chevron" size={18} className="rotate-180"/></button>
        <button type="button" onClick={() => go(index + 1)} aria-label="الشريحة التالية" className="grid size-11 place-items-center rounded-lg border border-white/35 bg-ink text-white hover:text-lime"><Icon name="chevron" size={18}/></button>
      </div>
    </div>
  </section>
}
