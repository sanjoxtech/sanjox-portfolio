# Sanjay Kumar · sanjox.tech

Static portfolio for GitHub Pages. Serve the repository root with
`python3 -m http.server 4237 --bind 127.0.0.1` and open http://127.0.0.1:4237/.
No build, tracking scripts, remote fonts or API keys.

- Edit the introduction, case studies and career history in index.html.
- Update assets/Sanjay-Kumar-Resume.pdf when the public résumé changes.
- styles.css handles responsive layouts, the star field and reduced motion.
- script.js handles the mobile menu and optional Web Audio composition. Sound starts only on request and stops when the page is hidden.
- The hero uses original AI-generated pixel artwork. The four project illustrations and avatar mark are SVGs. Manrope and IBM Plex Mono licenses are in assets.
- Keep CNAME, robots.txt and sitemap.xml at the root. Publishing from main changes the public site.

## Scene and projects

motion.js draws the birds, river glints, steam and fireflies relative to the hero image. The moon toggle remembers the selected scene locally. The motion button pauses the canvas, CSS and SVG animations. The walkthroughs are illustrative three-step explanations, with a static fallback when JavaScript is disabled. The experience section uses native expandable disclosures.

## Lab and editorial updates

- lab.js mounts the demos and command palette. The support scenario, trace, queue and outage controls run in-browser. The Model Foundry counts are internal aggregate results. Its example is illustrative.
- scorecard.js holds the 48 engine/workload records from the pinned public v1.16 scorecard linked in index.html. Keep the engine order, units and ranges consistent when updating. No GPU or API required.
- The Now section is a dated snapshot. Refresh its date, commit and published post links together. No X or GitHub credentials are used on the site.
- The scene follows local time by default (06:00 sunrise, 14:00 sunset and 20:00 night). Use Cmd/Ctrl K and theme auto to reset a manual override.
