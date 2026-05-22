import { useId } from 'react'

interface Props {
  size?: number
}

export default function Logo({ size = 32 }: Props) {
  const uid = useId().replace(/:/g, '')
  const gradId = `lg-${uid}`

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="7.5" fill={`url(#${gradId})`} />
      <path d="M11 8.5 L23 16 L11 23.5 Z" fill="white" />
      <rect x="8" y="26.5" width="10" height="2" rx="1" fill="white" fillOpacity="0.75" />
      <rect x="20" y="26.5" width="5" height="2" rx="1" fill="white" fillOpacity="0.75" />
    </svg>
  )
}
