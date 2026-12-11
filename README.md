# IPO Hunter mirror

Read-only GitHub Pages copy of the IPO Hunter ledger, published because some
networks block `*.workers.dev`.

- Canonical site: https://ipo-hunter.ipo-hunter.workers.dev
- Mirror: https://firyomaefx.github.io/ipo-hunter-site/

`sync.mjs` pulls only the free-site allowlist from the Worker every two hours:
`index.html`, `ipos.json`, the teaser PDFs and thumbnails. The paid report
folder is never fetched or published here.
