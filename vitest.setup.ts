// Side-effect import: registers the jest-dom matchers on `expect`. Safe in the
// node environment too — it does not touch `document` at import time.
import '@testing-library/jest-dom'

// Only component tests run in jsdom (see the `@vitest-environment jsdom`
// docblock at the top of those files). Everything below needs a DOM, so it is
// skipped for the API and unit tests that run in node.
if (typeof document !== 'undefined') {
  const { configure } = await import('@testing-library/react')

  // Default 1s flakes when several jsdom environments run in parallel.
  configure({ asyncUtilTimeout: 5000 })

  // jsdom does not implement scrollIntoView; BookingForm calls it on error.
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
}
