# Production build

![Vite output with separate activity detail and conflict chunks](vite-build.png)

The screenshot shows the [saved standard output](vite-build.txt) from npm run build opened as plain text in Edge. Vite 7.3.8 transformed 120 modules. The production build emitted ActivityDetailModal at 5.66 kB and ConflictModal at 3.72 kB. Both are separate from the 552.27 kB main JavaScript file.

Vite also printed a warning on standard error because the main chunk exceeds 500 kB. The command succeeded. Run npm run build to reproduce the listing and inspect dist/offline-assets.js for the cached assets. Content hashes can change after edits.
