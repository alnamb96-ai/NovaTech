import React from "react"
import type { Metadata } from "next"
import Script from "next/script"
import { StoreShell } from "@/components/store-client"
import { BodyCustomCode, renderHeadCustomCode } from "@/lib/make-custom-code"
import {
  makeSiteSettings,
  sanitizeHtmlAttribute,
} from "@/lib/make-site-settings"
import "./styles.css"

const defaultTitle = "نوفا تك | متجر الحواسيب والإلكترونيات"
const title = makeSiteSettings.title ?? defaultTitle
const description =
  makeSiteSettings.description ??
  "تسوّق الحواسيب والشاشات والملحقات، وقارن المواصفات والأسعار، وقدّم طلب الشراء عبر نوفا تك."
const favicon = makeSiteSettings.icons?.icon ?? "/nova.svg"
const socialImage = makeSiteSettings.openGraph?.image
const googleAnalyticsId = sanitizeHtmlAttribute(
  makeSiteSettings.analytics?.googleAnalyticsId,
)

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title,
  description,
  robots:
    makeSiteSettings.robots?.index === false
      ? { follow: false, index: false }
      : undefined,
  icons: favicon ? { icon: favicon } : undefined,
  openGraph: {
    title,
    description,
    images: socialImage ? [socialImage] : undefined,
  },
  twitter: socialImage
    ? {
        card: "summary_large_image",
        images: [socialImage],
      }
    : undefined,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const addBypassLinks = makeSiteSettings.accessibility?.addBypassLinks === true
  const customScripts = makeSiteSettings.customScripts

  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="stylesheet" href="/vendor/bootstrap-grid.css"/>
        <link rel="stylesheet" href="/vendor/toastify.css"/>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/brands.min.css"/>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/fontawesome.min.css"/>
        {renderHeadCustomCode(customScripts?.headStart, "head-start")}
        {renderHeadCustomCode(customScripts?.headEnd, "head-end")}
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <BodyCustomCode html={customScripts?.bodyStart} />
        {addBypassLinks && (
          <a className="figma-bypass-link" href="#root">
            انتقل إلى المحتوى
          </a>
        )}
        <div id="root" tabIndex={-1}>
          <StoreShell>{children}</StoreShell>
        </div>
        <Script src="/vendor/jquery-wow.js" strategy="afterInteractive"/>
        <Script id="nova-ready" strategy="afterInteractive">{`(function ready(){ if(window.jQuery && window.jQuery.fn.wowSlider){window.dispatchEvent(new Event('nova-library-ready'));} else if(!window.__novaWait || window.__novaWait<35){window.__novaWait=(window.__novaWait||0)+1;setTimeout(ready,100);} })();`}</Script>
        <Script src="/vendor/toastify.js" strategy="afterInteractive"/>
        {googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="figma-google-analytics" strategy="afterInteractive">
              {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(googleAnalyticsId)});
`}
            </Script>
          </>
        )}
        <BodyCustomCode html={customScripts?.bodyEnd} />
      </body>
    </html>
  )
}
