/* global self, caches, fetch, Response, URL, setTimeout */
/**
 * Keeps the whole site in the browser, so that it works without internet.
 * scripts/build-offline.mjs fills in the two values below and writes the result to dist/sw.js.
 */
const VERSION = 'f615295143'
/** Every file of this version, with a short code that changes when its content does. */
const FILES = {"/404.html":"1f8cc4f3","/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2":"0cdd387c","/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2":"de7701e4","/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2":"5d53e70a","/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2":"74444efd","/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2":"51814d27","/assets/KaTeX_Main-Bold-Cx986IdX.woff2":"0f60d1b8","/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2":"99cd42a3","/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2":"97479ca6","/assets/KaTeX_Main-Regular-B22Nviop.woff2":"c2342cd8","/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2":"dc47344d","/assets/KaTeX_Math-Italic-t53AETM-.woff2":"7af58c5e","/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2":"e99ae511","/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2":"00b26ac8","/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2":"68e8c73e","/assets/KaTeX_Script-Regular-D3wIWfF6.woff2":"036d4e95","/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2":"6b47c401","/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2":"d04c5421","/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2":"a4af7d41","/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2":"71d517d6","/assets/OrbitControls-Bd5rMiw1.js":"53c147c7","/assets/ac-circuits-CsPs_xIY.js":"3d34aed1","/assets/area-perimeter-CPJhgcou.js":"02f5489e","/assets/area-under-curve-BuFO8r2w.js":"7d8b5fa1","/assets/atomic-explorer-BDNW_vE2.js":"6107fe45","/assets/balance-equations-dL5fZds8.js":"8913832b","/assets/balancing-equations-DM3XtM99.js":"f4d927d6","/assets/beam-bending-Cv1L41eQ.js":"9afd3b58","/assets/board-DGzxMmVX.js":"6d061443","/assets/browse-6VEuZ7lP.css":"6a97f748","/assets/browse-CFy5Ahv2.js":"3b915ec1","/assets/carbon-compounds-BSXw0dmC.js":"3c071c8b","/assets/cards-CYCLvlGw.js":"dfd20a85","/assets/cell-explorer-D6s-O5d0.js":"40093868","/assets/challenge-SvMOo__a.js":"b85e283e","/assets/chapters-hi-CW8zjKCe.js":"35b9af11","/assets/chemical-equilibrium-DyL3Iwaa.js":"8c699625","/assets/circle-pi-6lMMXkET.js":"0159ddf6","/assets/circuit-builder-Cs35i9TZ.js":"ba85f685","/assets/clock-time-D_QKFRys.js":"2df895b9","/assets/collisions-lab-Dp4E3pcM.js":"890b539a","/assets/coordinate-plane-DHdvi-gu.js":"ef2e51f9","/assets/data-distributions-VR0JfM5a.js":"4649d1e7","/assets/day-night-BMxfCWad.js":"e0f36686","/assets/derivative-visualizer-LZLXz3cF.js":"a0e8cbed","/assets/dna-genetics-D3Fu3CBG.js":"a5efba09","/assets/draw-BKvXirhF.js":"a533c8d3","/assets/ecosystem-EIWSAt-l.js":"ff0e1769","/assets/electrolysis-water-CKoXF-m4.js":"cb344819","/assets/electromagnetic-induction-Cgt6rHlM.js":"3d829a28","/assets/elements-juKstuu1.js":"8a0ed6c4","/assets/energy-skate-park-DNrVa7sA.js":"3bc24b9c","/assets/filters-Cd2EOxt5.js":"666464f9","/assets/food-chain-WSp7xxzo.js":"81f8e83b","/assets/force-ramp-D9BNqYK3.js":"1da1277a","/assets/fourier-series-rU13glrG.js":"cb6b6fad","/assets/fractions-lab-fnrcOVJk.js":"ab938345","/assets/function-transformer-BZUefltw.js":"93f0b111","/assets/gas-laws-TimVPtNH.js":"5a933a1a","/assets/gears-rFLT5MF4.js":"adc90865","/assets/geometry-transformations-BDrgsX16.js":"510fc2d0","/assets/guide-DM-7Gtfi.js":"fc1a04be","/assets/guides-BRDTRcD1.js":"47665417","/assets/half-life-B4Mtl04O.js":"d0490921","/assets/header-BKNtEJD7.js":"cc486565","/assets/header-DmFBzo6L.css":"17ca65f7","/assets/home-Cp_vN8j4.js":"f41b0e54","/assets/homework-CY9vVvBu.js":"79b4cc56","/assets/homework-Dcq-gab0.js":"0496c16f","/assets/html-ByqgOM_N.js":"8b82278d","/assets/i18n-CpPTeIMc.js":"575e9b59","/assets/learn-C7Y4012l.js":"0f954a51","/assets/light-shadow-Br2RvkPD.js":"4d6c5052","/assets/logic-gates-R8sjClNW.js":"09ea9d30","/assets/magnets-BUFbVecz.js":"327e4b32","/assets/mole-concept-CODy-y1G.js":"36710a64","/assets/molecular-viewer-Ch2iydFa.js":"42ab066f","/assets/money-DO_DEEj0.js":"19e58903","/assets/neural-network-BgBoJQoD.js":"33be9620","/assets/normal-distribution-DP3mAfhv.js":"45144f33","/assets/number-line-CPHLmCAr.js":"475b6050","/assets/optics-bench-DHUJtyvC.js":"1e908464","/assets/osmosis-CyMk7O9w.js":"7c24231f","/assets/paper-BB_orXW1.js":"ce672e43","/assets/pendulum-springs-LQJcemGt.js":"40f8d081","/assets/periodic-trends-DrNEyU8d.js":"6370f473","/assets/ph-scale-CJxBGBj_.js":"35ab3962","/assets/photoelectric-effect-BpyVIGtf.js":"d9571d6c","/assets/photosynthesis-i5H_NS_5.js":"808e03f8","/assets/picker-Dk8zKaD4.js":"b95bb720","/assets/pid-control-BhNY91i0.js":"a65f6e3f","/assets/place-value-DBiN8cRV.js":"805d6ac5","/assets/plate-tectonics-56GA8chY.js":"f74a6491","/assets/practice-CsQnMnL1.js":"58638a64","/assets/preload-helper-BX4g8YCu.js":"c4653954","/assets/probability-lab-B91iWr6Q.js":"cf5dd6bb","/assets/progress-C2o1-s5X.js":"2d2e5ac8","/assets/progress-DaHnVoSd.js":"ffec01d2","/assets/projectile-motion-Cv88Aztn.js":"ad89d731","/assets/qr-CKDPJxYf.js":"26de5be2","/assets/quadratic-explorer-FxrC9LTz.js":"10c2a8d8","/assets/ratio-percent-BFRforci.js":"a38ff3cf","/assets/rotational-motion-BFUG0QZU.js":"fd0fe265","/assets/send-yoNF3XNG.js":"cdf94e84","/assets/set-homework-BQ543mmp.js":"bb728dab","/assets/shapes-DLV6NIYJ.js":"6aa52f04","/assets/shell-Bv5fr4tV.css":"5f55619c","/assets/shell-CPL10qoU.js":"881c4655","/assets/sim-filter-BzCStdk8.js":"ffb6a3d7","/assets/sim-filter-Cn--fdvv.css":"d114ffe5","/assets/solar-system-B0u1_LSL.js":"5261f616","/assets/solutions-concentration-CiUGsmqd.js":"3be7aecb","/assets/sorting-visualizer-CoNKxTet.js":"9cc75b5d","/assets/sound-harmonics-C639D2Pp.js":"34294eed","/assets/states-of-matter-PFZrPPpK.js":"28cfbae2","/assets/teachers-BLw0YKP4.js":"eee42e3a","/assets/test-paper-B04qQW1X.js":"c7404358","/assets/times-tables-QMVDXUXv.js":"6542b177","/assets/titration-lab-CoFKZUCa.js":"3e5d5786","/assets/tools-NanYOSHY.css":"ea8af5d5","/assets/truss-bridge-piN-PNAf.js":"39ad783a","/assets/unit-circle-Dodd09fI.js":"a62218b4","/assets/vectors-matrices-Ci_3Tx_d.js":"fea750f7","/assets/water-cycle-CrLAupaq.js":"db79597a","/assets/wave-interference-Co9ar42n.js":"0e13d479","/assets/worksheet-data-CIQ57Lw7.js":"2fcb1758","/assets/worksheets-BSJn4ZKf.js":"d34d3d5c","/assets/worksheets-hi-tk3LJ13C.js":"ea1f48f8","/browse/":"a97d416f","/class/1/":"a97d416f","/class/10/":"a97d416f","/class/11/":"a97d416f","/class/12/":"a97d416f","/class/2/":"a97d416f","/class/3/":"a97d416f","/class/4/":"a97d416f","/class/5/":"a97d416f","/class/6/":"a97d416f","/class/7/":"a97d416f","/class/8/":"a97d416f","/class/9/":"a97d416f","/favicon.svg":"5a7f6e95","/homework/":"f8a5a54d","/icons/apple-touch-icon.png":"09807a95","/icons/favicon-16.png":"70dc26e7","/icons/favicon-32.png":"dab1291b","/icons/favicon-48.png":"59941acb","/icons/icon-192.png":"bb867f3f","/icons/icon-512.png":"e0a12f1c","/":"0ec04339","/learn/":"1ffa8bc2","/manifest.webmanifest":"f7c74174","/owl.svg":"8ebdb27c","/progress/":"28c55e89","/sims/ac-circuits/":"fc7877c5","/sims/area-perimeter/":"ad3da024","/sims/area-under-curve/":"2c1bd575","/sims/atomic-explorer/":"96167918","/sims/balance-equations/":"e9f231de","/sims/balancing-equations/":"2141f7b3","/sims/beam-bending/":"37fb0d40","/sims/carbon-compounds/":"6e6d31d3","/sims/cell-explorer/":"03b147a2","/sims/chemical-equilibrium/":"f7833a1d","/sims/circle-pi/":"11986657","/sims/circuit-builder/":"9105e7d1","/sims/clock-time/":"07b4469d","/sims/collisions-lab/":"fafe07ca","/sims/coordinate-plane/":"081506b9","/sims/data-distributions/":"96aa114d","/sims/day-night/":"00ffb0d3","/sims/derivative-visualizer/":"438fe59b","/sims/dna-genetics/":"7995e44d","/sims/ecosystem/":"19118e6c","/sims/electrolysis-water/":"f746abdc","/sims/electromagnetic-induction/":"970cc22e","/sims/energy-skate-park/":"805def00","/sims/filters/":"f00d8bd6","/sims/food-chain/":"ddc5388d","/sims/force-ramp/":"cb42b2fb","/sims/fourier-series/":"bb4df06c","/sims/fractions-lab/":"938064ec","/sims/function-transformer/":"dacabbc3","/sims/gas-laws/":"d0af004c","/sims/gears/":"d5a82235","/sims/geometry-transformations/":"53996cbd","/sims/half-life/":"a66b2380","/sims/light-shadow/":"bd11053c","/sims/logic-gates/":"62cf0df7","/sims/magnets/":"9abaed90","/sims/mole-concept/":"3e544e37","/sims/molecular-viewer/":"364c75ee","/sims/money/":"9de7380d","/sims/neural-network/":"70514e27","/sims/normal-distribution/":"1d08da82","/sims/number-line/":"e1fa1abc","/sims/optics-bench/":"922ebc91","/sims/osmosis/":"95f373e3","/sims/pendulum-springs/":"f906023f","/sims/periodic-trends/":"a4837fff","/sims/ph-scale/":"77c80d55","/sims/photoelectric-effect/":"f7a8479e","/sims/photosynthesis/":"67169e3b","/sims/pid-control/":"ed008de6","/sims/place-value/":"03f9b1c5","/sims/plate-tectonics/":"85f5eb33","/sims/probability-lab/":"79caaa65","/sims/projectile-motion/":"504b9314","/sims/quadratic-explorer/":"bd99b7ce","/sims/ratio-percent/":"0c1ed937","/sims/rotational-motion/":"7d242f9f","/sims/shapes/":"537c9c6b","/sims/solar-system/":"323e98d1","/sims/solutions-concentration/":"b1b2040e","/sims/sorting-visualizer/":"bd307187","/sims/sound-harmonics/":"172e1413","/sims/states-of-matter/":"00e7e850","/sims/times-tables/":"8f46cd43","/sims/titration-lab/":"8cc33ad5","/sims/truss-bridge/":"b597ff75","/sims/unit-circle/":"68ae34dc","/sims/vectors-matrices/":"b50f77b2","/sims/water-cycle/":"97a0dd4b","/sims/wave-interference/":"e1c54dd2","/subject/biology/":"a97d416f","/subject/chemistry/":"a97d416f","/subject/computer-science/":"a97d416f","/subject/engineering/":"a97d416f","/subject/math/":"a97d416f","/subject/physics/":"a97d416f","/teachers/homework/":"6521c392","/teachers/":"af27f896","/teachers/test/":"571ce302","/theme.js":"4130a8cc","/thumbs/dark/ac-circuits.webp":"a06ba41c","/thumbs/dark/area-perimeter.webp":"cdcff049","/thumbs/dark/area-under-curve.webp":"9d1689eb","/thumbs/dark/atomic-explorer.webp":"e3c2fd5f","/thumbs/dark/balance-equations.webp":"57570434","/thumbs/dark/balancing-equations.webp":"ac492fef","/thumbs/dark/beam-bending.webp":"1ed60009","/thumbs/dark/carbon-compounds.webp":"529f3bb4","/thumbs/dark/cell-explorer.webp":"88c2e33f","/thumbs/dark/chemical-equilibrium.webp":"b8654175","/thumbs/dark/circle-pi.webp":"8e6397c9","/thumbs/dark/circuit-builder.webp":"4c03b2d9","/thumbs/dark/clock-time.webp":"6208912a","/thumbs/dark/collisions-lab.webp":"c376e9b1","/thumbs/dark/coordinate-plane.webp":"e377d7f7","/thumbs/dark/data-distributions.webp":"6876bce0","/thumbs/dark/day-night.webp":"d9b04338","/thumbs/dark/derivative-visualizer.webp":"001dd708","/thumbs/dark/dna-genetics.webp":"1313d8fe","/thumbs/dark/ecosystem.webp":"e6bec980","/thumbs/dark/electrolysis-water.webp":"02873e12","/thumbs/dark/electromagnetic-induction.webp":"e98a9733","/thumbs/dark/energy-skate-park.webp":"9c09c049","/thumbs/dark/filters.webp":"3111f778","/thumbs/dark/food-chain.webp":"c323fc6b","/thumbs/dark/force-ramp.webp":"32f3e2b5","/thumbs/dark/fourier-series.webp":"5b62f69e","/thumbs/dark/fractions-lab.webp":"79d422d8","/thumbs/dark/function-transformer.webp":"779fd1b1","/thumbs/dark/gas-laws.webp":"b09c1da9","/thumbs/dark/gears.webp":"5aa04472","/thumbs/dark/geometry-transformations.webp":"ad96489e","/thumbs/dark/half-life.webp":"4d510d8f","/thumbs/dark/light-shadow.webp":"cee941ce","/thumbs/dark/logic-gates.webp":"dd7ac73c","/thumbs/dark/magnets.webp":"59565329","/thumbs/dark/mole-concept.webp":"17dac1ed","/thumbs/dark/molecular-viewer.webp":"dbe0002a","/thumbs/dark/money.webp":"cfd4fc47","/thumbs/dark/neural-network.webp":"a6988647","/thumbs/dark/normal-distribution.webp":"e17293b4","/thumbs/dark/number-line.webp":"b0d13967","/thumbs/dark/optics-bench.webp":"a42fe9cf","/thumbs/dark/osmosis.webp":"b6c0f793","/thumbs/dark/pendulum-springs.webp":"1a5da74d","/thumbs/dark/periodic-trends.webp":"c60339a3","/thumbs/dark/ph-scale.webp":"310b8ee9","/thumbs/dark/photoelectric-effect.webp":"adbf21d8","/thumbs/dark/photosynthesis.webp":"d83222c9","/thumbs/dark/pid-control.webp":"5715afda","/thumbs/dark/place-value.webp":"16ba8048","/thumbs/dark/plate-tectonics.webp":"17097e8e","/thumbs/dark/probability-lab.webp":"6612f345","/thumbs/dark/projectile-motion.webp":"0b426ff5","/thumbs/dark/quadratic-explorer.webp":"6f6980d0","/thumbs/dark/ratio-percent.webp":"47475de8","/thumbs/dark/rotational-motion.webp":"c9869115","/thumbs/dark/shapes.webp":"cdc61fb0","/thumbs/dark/solar-system.webp":"df5cd669","/thumbs/dark/solutions-concentration.webp":"0ae3470b","/thumbs/dark/sorting-visualizer.webp":"43227777","/thumbs/dark/sound-harmonics.webp":"a975b38a","/thumbs/dark/states-of-matter.webp":"91ed89a3","/thumbs/dark/times-tables.webp":"c5b81c5f","/thumbs/dark/titration-lab.webp":"68b2eed8","/thumbs/dark/truss-bridge.webp":"9abfa821","/thumbs/dark/unit-circle.webp":"c6fd2ead","/thumbs/dark/vectors-matrices.webp":"3570e67a","/thumbs/dark/water-cycle.webp":"a966a274","/thumbs/dark/wave-interference.webp":"e4b05c9a","/thumbs/light/ac-circuits.webp":"3c88c75a","/thumbs/light/area-perimeter.webp":"6b4af59f","/thumbs/light/area-under-curve.webp":"edd4c6bc","/thumbs/light/atomic-explorer.webp":"42e92173","/thumbs/light/balance-equations.webp":"52dc6837","/thumbs/light/balancing-equations.webp":"d1c93698","/thumbs/light/beam-bending.webp":"d0943887","/thumbs/light/carbon-compounds.webp":"62199fd4","/thumbs/light/cell-explorer.webp":"ad23f6c7","/thumbs/light/chemical-equilibrium.webp":"0654d673","/thumbs/light/circle-pi.webp":"cac9465b","/thumbs/light/circuit-builder.webp":"c5c2ee1d","/thumbs/light/clock-time.webp":"f72a7514","/thumbs/light/collisions-lab.webp":"aabe4837","/thumbs/light/coordinate-plane.webp":"dcd648d9","/thumbs/light/data-distributions.webp":"bae20f28","/thumbs/light/day-night.webp":"de14e22b","/thumbs/light/derivative-visualizer.webp":"396c0c02","/thumbs/light/dna-genetics.webp":"344946b1","/thumbs/light/ecosystem.webp":"5288080a","/thumbs/light/electrolysis-water.webp":"22a040c0","/thumbs/light/electromagnetic-induction.webp":"2a3a72d0","/thumbs/light/energy-skate-park.webp":"deb28b9e","/thumbs/light/filters.webp":"fe83c632","/thumbs/light/food-chain.webp":"1015366d","/thumbs/light/force-ramp.webp":"a348e493","/thumbs/light/fourier-series.webp":"f9dc8420","/thumbs/light/fractions-lab.webp":"8d239fa8","/thumbs/light/function-transformer.webp":"47c838a9","/thumbs/light/gas-laws.webp":"d3c8ed83","/thumbs/light/gears.webp":"8a4f0be8","/thumbs/light/geometry-transformations.webp":"6839db95","/thumbs/light/half-life.webp":"ce0a651e","/thumbs/light/light-shadow.webp":"cee941ce","/thumbs/light/logic-gates.webp":"c2bfed76","/thumbs/light/magnets.webp":"9c3601b9","/thumbs/light/mole-concept.webp":"720782ab","/thumbs/light/molecular-viewer.webp":"b810f8ae","/thumbs/light/money.webp":"51682a8f","/thumbs/light/neural-network.webp":"56c3b1bc","/thumbs/light/normal-distribution.webp":"37ed14e2","/thumbs/light/number-line.webp":"d6743d89","/thumbs/light/optics-bench.webp":"da750d81","/thumbs/light/osmosis.webp":"655e2eca","/thumbs/light/pendulum-springs.webp":"d82e9703","/thumbs/light/periodic-trends.webp":"a871ac07","/thumbs/light/ph-scale.webp":"8b399afb","/thumbs/light/photoelectric-effect.webp":"017b7206","/thumbs/light/photosynthesis.webp":"3169e2fb","/thumbs/light/pid-control.webp":"f5a5ad61","/thumbs/light/place-value.webp":"ea996e85","/thumbs/light/plate-tectonics.webp":"fd235eab","/thumbs/light/probability-lab.webp":"9b20caeb","/thumbs/light/projectile-motion.webp":"67a0fea4","/thumbs/light/quadratic-explorer.webp":"87c7577a","/thumbs/light/ratio-percent.webp":"b29c29db","/thumbs/light/rotational-motion.webp":"d1b04c87","/thumbs/light/shapes.webp":"33fcb12a","/thumbs/light/solar-system.webp":"2fe3a8b1","/thumbs/light/solutions-concentration.webp":"bba144d9","/thumbs/light/sorting-visualizer.webp":"805935a5","/thumbs/light/sound-harmonics.webp":"343cbc19","/thumbs/light/states-of-matter.webp":"f2742b8b","/thumbs/light/times-tables.webp":"b36dfb39","/thumbs/light/titration-lab.webp":"3545f4a4","/thumbs/light/truss-bridge.webp":"f2a2c54c","/thumbs/light/unit-circle.webp":"ea322750","/thumbs/light/vectors-matrices.webp":"a711d6a7","/thumbs/light/water-cycle.webp":"f6f14e94","/thumbs/light/wave-interference.webp":"02463d7b","/topic/acids-bases/":"a97d416f","/topic/algebra/":"a97d416f","/topic/atomic-structure/":"a97d416f","/topic/basics/":"a97d416f","/topic/calculus/":"a97d416f","/topic/carbon-compounds/":"a97d416f","/topic/computing/":"a97d416f","/topic/earth-science/":"a97d416f","/topic/electricity/":"a97d416f","/topic/electrochemistry/":"a97d416f","/topic/electronics/":"a97d416f","/topic/energy/":"a97d416f","/topic/gases/":"a97d416f","/topic/geometry/":"a97d416f","/topic/life-science/":"a97d416f","/topic/machines-control/":"a97d416f","/topic/mechanics/":"a97d416f","/topic/number/":"a97d416f","/topic/optics/":"a97d416f","/topic/reactions/":"a97d416f","/topic/solutions/":"a97d416f","/topic/statistics/":"a97d416f","/topic/structures/":"a97d416f","/topic/trigonometry/":"a97d416f","/topic/waves/":"a97d416f"}

const PREFIX = 'kautuhal-'
const CACHE = PREFIX + VERSION
/** Not a real page: inside each cache it remembers which versions of the files are there. */
const LIST = '/__files'
/** How long to wait for a fresh page before showing the saved one. */
const PATIENCE = 2500

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('message', (event) => {
  if (event.data !== 'save') return
  event.waitUntil(save().then((complete) => event.source?.postMessage({ complete })))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = tidy(url.pathname)
  // Pages come fresh when they can, everything they load comes from the saved copy.
  if (request.mode === 'navigate' || path === '/theme.js') event.respondWith(fresh(request, path))
  else if (path in FILES || path.startsWith('/assets/')) event.respondWith(find(path).then((copy) => copy ?? fetch(request)))
})

/** "/sims/shapes" and "/sims/shapes/index.html" are the page "/sims/shapes/". */
function tidy(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/')
  return path.endsWith('/') || /\.\w+$/.test(path) ? path : `${path}/`
}

const options = { ignoreVary: true }

/** This version's copy, or an older one while this version is still being saved. */
async function find(path) {
  const cache = await caches.open(CACHE)
  return (await cache.match(path, options)) ?? caches.match(path, options)
}

async function fresh(request, path) {
  const copy = await find(path)
  if (!copy) return fetch(request).catch(offline)
  // On a weak connection the saved page beats a long wait.
  const network = fetch(request).then((response) => (response.status >= 500 ? copy : response))
  return Promise.race([network.catch(() => copy), new Promise((done) => setTimeout(done, PATIENCE, copy))])
}

const offline = () =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kautuhal</title>
<body style="font:18px system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;text-align:center;padding:24px">
<div><h1>No internet</h1><p>This page is not saved on this device yet. Open it once while you are online.</p>
<h2 lang="hi">इंटरनेट नहीं है</h2><p lang="hi">यह पेज अभी इस डिवाइस पर सहेजा नहीं गया है। इसे एक बार इंटरनेट के साथ खोलें।</p>
<p><a href="/">Kautuhal</a></p></div>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )

let saving = null
/** Downloads what is still missing. If the connection drops, the next visit goes on from there. */
const save = () => (saving ??= fill().finally(() => (saving = null)))

async function fill() {
  const cache = await caches.open(CACHE)
  await cache.put(LIST, new Response(JSON.stringify(FILES)))
  const have = new Set((await cache.keys()).map((request) => new URL(request.url).pathname))
  const missing = Object.keys(FILES).filter((path) => !have.has(path))
  const older = await olderCaches()

  const isPage = (path) => path.endsWith('/')
  // Pages come last, and only if all else is there: a saved page must find its scripts.
  for (const group of [missing.filter((path) => !isPage(path)), missing.filter(isPage)]) {
    let failed = false
    const next = async () => {
      for (let path; !failed && (path = group.shift()); ) {
        try {
          const response = (await unchanged(path, older)) ?? (await fetch(path, { cache: 'no-cache' }))
          if (!response.ok || response.redirected) throw new Error(path)
          await cache.put(path, response)
        } catch {
          failed = true
        }
      }
    }
    await Promise.all([next(), next(), next(), next()])
    if (failed) return false
  }
  await Promise.all(older.map(({ name }) => caches.delete(name)))
  return true
}

async function olderCaches() {
  const names = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE)
  return Promise.all(
    names.map(async (name) => {
      const cache = await caches.open(name)
      return { name, cache, files: await (await cache.match(LIST))?.json() }
    }),
  )
}

/** The copy an older version already has, if the file is the same. Updates then download very little. */
async function unchanged(path, older) {
  for (const { cache, files } of older) {
    if (files?.[path] !== FILES[path]) continue
    const copy = await cache.match(path, options)
    if (copy) return copy
  }
  return undefined
}
