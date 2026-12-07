# m4r5-ph0b05.github.io

## Portfolio audit checks

Use `python3 -m http.server 8000` from the repository and open `http://localhost:8000/`.

- At 320px, tab through the skip link and menu. Before opening, no hidden navigation link receives focus. Open with Enter; Escape closes and returns to Menu. Follow Contact to the contact section and check focus. Repeat at 200% zoom and with JavaScript disabled (plain navigation and body remain usable).
- The homepage hero is a static local SVG; reduced motion disables other transitions. Check that no WebGL or Three.js request takes place.
- From Projects, follow Anthology, Score, Resleeve and Prelude. Score is truthfully labelled beta. Do not add a public Score call to action or a real example until the publish/share check passes in staging.
- The sitemap lists the Score case study; Anthology is an anchor on the already-indexable Projects route. Check canonical tags, the real product images used for case study share cards and production indexing after deployment.
- If analytics is enabled, case-study views and clicks are separate. Product clicks are not successful searches, generated downloads or published rankings; those need app-side completion events. Deimos-Collector is excluded from custom browser events. Keep backend and analytics filters separate and verify each on staging.
