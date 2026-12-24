import type { ReactNode } from 'react'

function Icon({ children, filled = false }: { children: ReactNode; filled?: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export const HeartIcon = ({ filled }: { filled: boolean }) => (
  <Icon filled={filled}>
    <path d="M12 20.500S3.500 15.400 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700c0 6.200-8.500 11.300-8.500 11.300z" />
  </Icon>
)
export const EditIcon = () => (
  <Icon>
    <path d="M4 20h4L19.500 8.500a2.100 2.100 0 0 0-4-4L4 16z" />
  </Icon>
)
export const TrashIcon = () => (
  <Icon>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </Icon>
)
export const CalendarIcon = () => (
  <Icon>
    <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
  </Icon>
)
export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)
export const DownloadIcon = () => (
  <Icon>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </Icon>
)
export const ArrowIcon = ({ back = false }: { back?: boolean }) => (
  <Icon>
    <path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </Icon>
)
export const BrandIcon = () => (
  <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="16" fill="#24453a" />
    <path d="M16 5l3.200 7.800L27 16l-7.800 3.200L16 27l-3.200-7.800L5 16l7.800-3.200z" fill="#faf6ef" />
    <path d="M16 5l3.200 7.800L16 16zM16 27l-3.200-7.800L16 16z" fill="#c4562f" />
  </svg>
)
