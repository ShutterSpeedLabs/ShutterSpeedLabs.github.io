import { L } from './i18n'

export interface BoardHost {
  /** Hides or shows the results, so that the class can predict them first. */
  hideValues: (hide: boolean) => void
}

type Point = [x: number, y: number]
interface Stroke {
  color: string
  points: Point[]
}

const COLORS = ['#e5484d', '#1f8fff', '#30a46c']

const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`

/** Tools for teaching on a big screen: a pen on the picture, hidden values and a timer. */
export function addBoard(stage: HTMLElement, toolbar: HTMLElement, host: BoardHost): void {
  const ink = document.createElement('canvas')
  ink.className = 'ink'
  const bar = document.createElement('div')
  bar.className = 'board'
  bar.setAttribute('role', 'toolbar')
  bar.setAttribute('aria-label', L('Classroom tools', 'कक्षा के उपकरण'))
  bar.innerHTML = `
    <button type="button" data-tool="pen" aria-pressed="false">${icon('<path d="M4 20l4-1L19 8l-3-3L5 16z"/>')}<span>${L('Pen', 'कलम')}</span></button>
    <span class="pens" hidden>
      ${COLORS.map((color, i) => `<button type="button" class="ink-color" data-color="${color}" style="--ink:${color}" aria-pressed="${i === 0}" aria-label="${[L('Red', 'लाल'), L('Blue', 'नीला'), L('Green', 'हरा')][i]}"></button>`).join('')}
      <button type="button" data-tool="undo">${L('Undo', 'पिछला हटाएँ')}</button>
      <button type="button" data-tool="clear">${L('Clear all', 'सब मिटाएँ')}</button>
    </span>
    <button type="button" data-tool="hide" aria-pressed="false">${icon('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/>')}<span>${L('Hide values', 'मान छिपाएँ')}</span></button>
    <span class="timer"></span>`
  stage.append(ink)
  toolbar.prepend(bar)

  /* Pen */
  const ctx = ink.getContext('2d')!
  const strokes: Stroke[] = []
  let color = COLORS[0]
  let drawing: Stroke | null = null

  function redraw(): void {
    const ratio = window.devicePixelRatio || 1
    const { clientWidth: width, clientHeight: height } = stage
    ink.width = Math.round(width * ratio)
    ink.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.lineWidth = Math.max(3, width / 260)
    ctx.lineCap = ctx.lineJoin = 'round'
    for (const stroke of strokes) {
      ctx.strokeStyle = stroke.color
      ctx.beginPath()
      // Points are kept as parts of the stage, so they stay in place when it changes size.
      for (const [x, y] of stroke.points) ctx.lineTo(x * width, y * height)
      if (stroke.points.length === 1) ctx.lineTo(stroke.points[0][0] * width + 0.1, stroke.points[0][1] * height)
      ctx.stroke()
    }
  }
  const add = (event: PointerEvent) => {
    const box = ink.getBoundingClientRect()
    drawing!.points.push([(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height])
    redraw()
  }
  ink.addEventListener('pointerdown', (event) => {
    ink.setPointerCapture(event.pointerId)
    drawing = { color, points: [] }
    strokes.push(drawing)
    add(event)
  })
  ink.addEventListener('pointermove', (event) => drawing && add(event))
  for (const end of ['pointerup', 'pointercancel'] as const) ink.addEventListener(end, () => (drawing = null))
  new ResizeObserver(redraw).observe(stage)

  /* Timer */
  const timer = bar.querySelector<HTMLElement>('.timer')!
  let ends = 0
  let ticking = 0
  function chooseTime(): void {
    clearInterval(ticking)
    timer.className = 'timer'
    timer.innerHTML = [1, 2, 5]
      .map((minutes) => `<button type="button" data-minutes="${minutes}" aria-label="${L(`Timer: ${minutes} min`, `टाइमर: ${minutes} मिनट`)}">${minutes}:00</button>`)
      .join('')
  }
  function tick(): void {
    const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000))
    timer.querySelector('strong')!.textContent = left
      ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
      : L("Time's up!", 'समय समाप्त!')
    if (left) return
    clearInterval(ticking)
    timer.classList.add('over')
  }
  function startTimer(minutes: number): void {
    ends = Date.now() + minutes * 60_000
    timer.innerHTML = `<strong role="timer"></strong><button type="button" data-tool="stop">${L('Stop', 'रोकें')}</button>`
    ticking = window.setInterval(tick, 250)
    tick()
  }
  chooseTime()

  const press = (button: HTMLElement, on: boolean) => button.setAttribute('aria-pressed', String(on))
  bar.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest('button')
    if (!button) return
    const { tool, color: picked, minutes } = button.dataset
    if (picked) {
      color = picked
      for (const other of bar.querySelectorAll<HTMLElement>('.ink-color')) press(other, other === button)
    } else if (minutes) startTimer(Number(minutes))
    else if (tool === 'pen') {
      const on = button.getAttribute('aria-pressed') !== 'true'
      press(button, on)
      ink.classList.toggle('on', on)
      bar.querySelector<HTMLElement>('.pens')!.hidden = !on
    } else if (tool === 'hide') {
      const on = button.getAttribute('aria-pressed') !== 'true'
      press(button, on)
      button.querySelector('span')!.textContent = on ? L('Show values', 'मान दिखाएँ') : L('Hide values', 'मान छिपाएँ')
      host.hideValues(on)
    } else if (tool === 'stop') chooseTime()
    else {
      if (tool === 'undo') strokes.pop()
      else strokes.length = 0
      redraw()
    }
  })
}
