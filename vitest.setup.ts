// Only component tests run in jsdom (see the `@vitest-environment jsdom`
// docblock at the top of those files); API and unit tests run in node, where
// importing Testing Library would fail.
if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom')
  const { configure } = await import('@testing-library/react')

  // Default 1s flakes when several jsdom environments run in parallel.
  configure({ asyncUtilTimeout: 5000 })

  // jsdom does not implement scrollIntoView; BookingForm calls it on error.
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
}
