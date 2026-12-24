export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
): void {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - 9 * Math.cos(angle - 0.4), y2 - 9 * Math.sin(angle - 0.4))
  ctx.lineTo(x2 - 9 * Math.cos(angle + 0.4), y2 - 9 * Math.sin(angle + 0.4))
  ctx.closePath()
  ctx.fill()
}

/** A soft ring that marks something the visitor can drag. */
export function handle(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, r = 13): void {
  ctx.save()
  ctx.globalAlpha = 0.28
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.restore()
}

/** True when two points are within reach of a fingertip. */
/** A number from 0 to 1 that looks random but is always the same for the same i: for grains, drops and crowds. */
export const scatter = (i: number, salt = 1): number => {
  const value = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return value - Math.floor(value)
}

/** One line of text. With `width` it is moved so that it stays inside a picture that wide. */
export function write(
  ctx: CanvasRenderingContext2D,
  words: string,
  x: number,
  y: number,
  color: string,
  { size = 14, align = 'left', weight = 600, width }: { size?: number; align?: CanvasTextAlign; weight?: number; width?: number } = {},
): void {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = align
  if (width) {
    const wide = ctx.measureText(words).width
    const before = align === 'center' ? wide / 2 : align === 'right' ? wide : 0
    x = Math.max(before + 4, Math.min(width - 4 - wide + before, x))
  }
  ctx.fillText(words, x, y)
  ctx.textAlign = 'left'
}

export const near = (x1: number, y1: number, x2: number, y2: number, reach = 24): boolean =>
  Math.hypot(x1 - x2, y1 - y2) <= reach

/** Label and value pairs: side by side, or stacked where the canvas is phone-sized. */
export function readouts(
  ctx: CanvasRenderingContext2D,
  rows: [label: string, value: string][],
  x: number,
  y: number,
  gap: number,
  column: number,
  width: number,
): void {
  const narrow = width < 560
  rows.forEach(([label, value], i) => {
    const rowY = y + i * gap
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = `600 ${narrow ? 11 : 12}px system-ui, sans-serif`
    ctx.fillText(label, x, rowY)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
    ctx.font = `700 ${narrow ? 14 : 15}px system-ui, sans-serif`
    ctx.fillText(value, narrow ? x : x + column, narrow ? rowY + 15 : rowY)
  })
}

/** Left-aligned text, moved sideways where it would run off a stage of the given width. */
export function textInside(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number): void {
  ctx.fillText(text, Math.max(4, Math.min(x, width - 4 - ctx.measureText(text).width)), y)
}

export interface Plot {
  width: number
  height: number
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  toX: (x: number) => number
  toY: (y: number) => number
  fromX: (px: number) => number
  fromY: (py: number) => number
}

export function createPlot(
  w: number,
  h: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  pad = 24,
): Plot {
  const scale = Math.min((w - pad * 2) / (xMax - xMin), (h - pad * 2) / (yMax - yMin))
  const cx = w / 2
  const cy = h / 2
  const xMid = (xMin + xMax) / 2
  const yMid = (yMin + yMax) / 2
  return {
    width: w,
    height: h,
    xMin,
    xMax,
    yMin,
    yMax,
    toX: (x) => cx + (x - xMid) * scale,
    toY: (y) => cy - (y - yMid) * scale,
    fromX: (px) => xMid + (px - cx) / scale,
    fromY: (py) => yMid - (py - cy) / scale,
  }
}

export function drawAxes(ctx: CanvasRenderingContext2D, plot: Plot, step = 1): void {
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.12)'
  ctx.beginPath()
  for (let x = Math.ceil(plot.xMin); x <= plot.xMax; x += step) {
    const px = Math.round(plot.toX(x)) + 0.5
    ctx.moveTo(px, plot.toY(plot.yMax))
    ctx.lineTo(px, plot.toY(plot.yMin))
  }
  for (let y = Math.ceil(plot.yMin); y <= plot.yMax; y += step) {
    const py = Math.round(plot.toY(y)) + 0.5
    ctx.moveTo(plot.toX(plot.xMin), py)
    ctx.lineTo(plot.toX(plot.xMax), py)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.beginPath()
  const y0 = Math.round(plot.toY(0)) + 0.5
  const x0 = Math.round(plot.toX(0)) + 0.5
  ctx.moveTo(plot.toX(plot.xMin), y0)
  ctx.lineTo(plot.toX(plot.xMax), y0)
  ctx.moveTo(x0, plot.toY(plot.yMax))
  ctx.lineTo(x0, plot.toY(plot.yMin))
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let x = Math.ceil(plot.xMin); x <= plot.xMax; x += step * 2) {
    if (x === 0) continue
    ctx.fillText(String(x), plot.toX(x), y0 + 14)
  }
  ctx.textAlign = 'right'
  for (let y = Math.ceil(plot.yMin); y <= plot.yMax; y += step * 2) {
    if (y === 0) continue
    ctx.fillText(String(y), x0 - 6, plot.toY(y) + 4)
  }
  ctx.textAlign = 'left'
}

export function plotCurve(
  ctx: CanvasRenderingContext2D,
  plot: Plot,
  fn: (x: number) => number,
  color: string,
  width = 2,
  dash: number[] = [],
): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(
    plot.toX(plot.xMin),
    plot.toY(plot.yMax),
    plot.toX(plot.xMax) - plot.toX(plot.xMin),
    plot.toY(plot.yMin) - plot.toY(plot.yMax),
  )
  ctx.clip()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.setLineDash(dash)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  let pen = false
  for (let px = plot.toX(plot.xMin); px <= plot.toX(plot.xMax); px += 1) {
    const y = fn(plot.fromX(px))
    if (!Number.isFinite(y)) {
      pen = false
      continue
    }
    const py = plot.toY(y)
    if (py < -10000 || py > 10000) {
      pen = false
      continue
    }
    if (!pen) {
      ctx.moveTo(px, py)
      pen = true
    } else {
      ctx.lineTo(px, py)
    }
  }
  ctx.stroke()
  ctx.restore()
}

export function plotDot(
  ctx: CanvasRenderingContext2D,
  plot: Plot,
  x: number,
  y: number,
  color: string,
  label?: string,
): void {
  const px = plot.toX(x)
  const py = plot.toY(y)
  ctx.beginPath()
  ctx.arc(px, py, 5, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.strokeStyle = '#0a1220'
  ctx.lineWidth = 2
  ctx.stroke()
  const visible = px >= 0 && px <= plot.width && py >= 0 && py <= plot.height
  if (label && visible) {
    ctx.fillStyle = color
    ctx.font = '600 11px system-ui, sans-serif'
    const wide = ctx.measureText(label).width
    ctx.fillText(label, px + 8 + wide > plot.width ? px - 8 - wide : px + 8, Math.max(12, py - 8))
  }
}
