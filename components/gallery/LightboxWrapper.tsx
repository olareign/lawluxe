// components/gallery/LightboxWrapper.tsx
'use client'

import Lightbox, { LightboxProps } from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'

export default function LightboxWrapper(props: LightboxProps) {
  return <Lightbox {...props} />
}
