import { createHash } from 'node:crypto'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function offlineAssetManifest() {
  return {
    name: 'offline-asset-manifest',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const files = [
        'index.html',
        ...Object.keys(bundle).filter((file) => /\.(js|css)$/.test(file)),
      ]
      const version = createHash('sha256')
        .update(JSON.stringify(files))
        .update(bundle['index.html']?.source ?? '')
        .digest('hex')
        .slice(0, 12)
      this.emitFile({
        type: 'asset',
        fileName: 'offline-assets.js',
        source: `self.offlineAssets = ${JSON.stringify(files)}\nself.offlineCacheName = "smart-trip-shell-${version}"\n`,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineAssetManifest()],
})
