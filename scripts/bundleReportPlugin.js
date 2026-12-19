/**
 * Prints which packages make up each entry/vendor chunk (sizes before minification).
 * Used by `npm run analyze`. Measure first, then optimise the biggest thing.
 */
export function bundleReportPlugin() {
  return {
    name: 'nexora-bundle-report',
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || (!chunk.isEntry && !chunk.name.endsWith('vendor'))) continue
        const byPackage = {}
        for (const [id, info] of Object.entries(chunk.modules)) {
          const match = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)
          const key = match ? match[1] : 'app code (src)'
          byPackage[key] = (byPackage[key] ?? 0) + info.renderedLength
        }
        console.log(`\n${chunk.fileName}`)
        Object.entries(byPackage)
          .sort((a, b) => b[1] - a[1])
          .forEach(([name, size]) =>
            console.log(`${(size / 1024).toFixed(1).padStart(8)} KB  ${name}`),
          )
      }
    },
  }
}
