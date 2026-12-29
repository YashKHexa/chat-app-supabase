import type { CSSProperties } from 'react'

/** Sets the colour that bg-person and bg-chat use. */
export const hueStyle = (hue: number | null | undefined) => ({ '--hue': hue }) as CSSProperties
