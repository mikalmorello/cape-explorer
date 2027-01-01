# Tools

What this project runs on. Update it whenever a tool or service is added, dropped or switched.

| Tool | Used for | Cost |
| --- | --- | --- |
| React, Vite | The site itself | Free |
| MapLibre GL, `react-map-gl` | The map, using map data stored in this repo. No key or account | Free |
| OpenMapTiles fonts | Town name labels on the map. No key | Free |
| GitHub Pages and Actions | Hosting; deploys every push to `main` | Free |
| Google Photos | Albums and cover photos, through shared links | Existing account |
| US Census, OpenStreetMap | Source of the town outlines and water shapes | Free |
| Turf, `shapefile`, `osmtogeojson` | Preparing that map data | Free |
| Google Analytics | Counting visits, from `public/analytics.js` | Free |
| Formspree | Contact form messages, through the shared `public/contact-form.js` | Free plan, 50 messages a month across all sites |
| oxlint | Code checks (`npm run lint`) | Free |
| OpenSpec | Specs and planned changes, in `openspec/` | Free |

Not used here: a database, Cloudinary, or Google Maps (an old version is on the
`backup/google-maps-map` branch).

Never put passwords or private keys in this repo; it is public.
