# RegRadar

Executive intelligence for insurance regulation across Hong Kong, Mainland China, Singapore, Thailand and Malaysia, with global standards as an influence layer.

## Run locally

```sh
npm install
npm run dev
```

The dashboard loads its seeded data from `public/data/radar-data.json`. To refresh it from the configured RSS/Atom feeds:

```sh
npm run fetch-radar
```

The ingestion job runs every six hours and can also be started manually from the Actions tab. Individual unavailable feeds are reported and skipped; they do not prevent the remaining feeds from being processed.

## GitHub Pages

Push to `main` to build and publish the static site. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The Vite relative base path supports project pages hosted below the domain root.

## Data notes

The starter data is curated for immediate use and gives the interface coverage across all priority markets and domains. It includes a mix of official publications and global benchmarks; summaries are analytical, not legal advice. Check each linked primary source for authoritative text and local applicability. The scheduled job adds feed items but does not replace the curated baseline.

Feed endpoints and source allowlists are maintained in `scripts/fetch-radar.mjs`. Review them periodically because regulators can change feed URLs and publication formats.
