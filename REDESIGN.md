# IPL XPERT

The interface uses the existing React, TypeScript and Vite stack. The application shell and Playing XI, player library and analytics screens were restored because the supplied source contained no entry point.

## Run locally

Run `npm ci`, followed by `npm run dev`. Use `npm run build` for a production build and `node scripts/check-engine.mjs` to check selection constraints across teams, seasons, venues and pitches.

## Data and behavior

The local player, team and stadium datasets and the rating and selection engines remain the source of match results. The simulator supports custom weights, venue, pitch, timing, dew, home advantage and match format. Bench players can be swapped by dragging or using the replacement selector.

Player portraits were not supplied. Profile cards use team-colored initials. The profile name and appearance preference are stored locally in the browser. No account service was present in the supplied project.

## Photography

The hero uses a resized copy of “MCG under lights” by Pattav2, released into the public domain on Wikimedia Commons. Source: https://commons.wikimedia.org/wiki/File:MCG_under_lights.jpg
