import '@testing-library/jest-dom'
import { configure } from '@testing-library/react'

// waitFor's default 1s timeout flakes when many jsdom environments run in parallel.
configure({ asyncUtilTimeout: 5000 })

// jsdom does not implement scrollIntoView; components like BookingForm call it on error.
if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}
