# Tree and vegetation assets (web/city/trees.js)

| Asset | Source | Licence |
|---|---|---|
| bark_brown_02.jpg (1k diffuse, "Bark Brown 02", Rob Tuytel) | Poly Haven, https://polyhaven.com/a/bark_brown_02, fetched 2026-12-15 | CC0 1.0 |
| bark_willow.jpg (1k diffuse, "Bark Willow", Dario Barresi / Dimitrios Savva) | Poly Haven, https://polyhaven.com/a/bark_willow, fetched 2026-12-15 | CC0 1.0 |
| Leaf, frond, reed, fruit sprites and the palm trunk leaf-scar texture | Painted procedurally on a canvas at load by trees.js (no files) | Own work, no third-party licence |
| three.js 0.160.0 (CDN, same pinned import map as city.html) | https://cdn.jsdelivr.net/npm/three@0.160.0 | MIT |

Evaluated and rejected: @dgreenheck/ez-tree 1.1.0 (MIT, jsdelivr build/ez-tree.es.js). It declares peerDependency three >= 0.167 while the city pins 0.160, it only
generates oak / pine / aspen / ash style trees (no date palm, cypress, olive, citrus, reeds), and each tree is tens of thousands of triangles. Its bundled textures were not audited.
