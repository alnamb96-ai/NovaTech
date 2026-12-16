import type { ReactNode } from 'react'

const paths: Record<string, ReactNode> = {
  logo: <><path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="M8 16V8l8 8V8"/></>,
  laptop: <><rect x="4" y="4" width="16" height="12" rx="1.5"/><path d="m4 16-2 4h20l-2-4M10 17h4"/></>,
  desktop: <><rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M9 6h6M9 9h6m-5 8h.01m4 0h.01"/></>,
  monitor: <><rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/></>,
  cpu: <><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></>,
  headphones: <><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12.5" width="4.5" height="7" rx="2"/><rect x="16.5" y="12.5" width="4.5" height="7" rx="2"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  user: <><circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 21v-1.5a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5V21"/></>,
  bag: <><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
  cart: <><path d="M2 3h3l2.4 12h11.5l2.2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
  grid: <><rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><rect x="14.5" y="14.5" width="6" height="6" rx="1"/></>,
  tag: <><path d="M20.5 13.5 13.5 20.5a2 2 0 0 1-2.8 0L3 12.8V4h8.8l8.7 6.7a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="8.5" r="1"/></>,
  left: <path d="M19 12H5m6-6-6 6 6 6"/>,
  chevron: <path d="m15 5-7 7 7 7"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  bolt: <path d="m13.5 2-9 12H11l-.5 8 9-12H13z"/>,
  truck: <><path d="M2.5 5h12v12H2.5zM14.5 9h4l3 4v4h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></>,
  shield: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></>,
  box: <><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5m-9 5L3 7m9 5v10M7.5 4.5l9 5"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 5 5L20 7"/>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
}

export function Icon({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] ?? paths.box}</svg>
}
