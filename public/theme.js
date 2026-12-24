/* global document, localStorage, matchMedia */
// Runs before the page is drawn, so nobody sees a flash of the wrong theme.
;(function () {
  var saved = null
  try {
    saved = localStorage.getItem('k12.theme')
  } catch {
    // Storage can be blocked; follow the device instead.
  }
  var light = saved ? saved === 'light' : matchMedia('(prefers-color-scheme: light)').matches
  document.documentElement.dataset.theme = light ? 'light' : 'dark'
})()
