type Point = [x: number, y: number]

export interface ChartOptions {
  x: [number, number]
  y: [number, number]
  xTicks?: number[]
  yTicks?: number[]
  xLabel?: string
  yLabel?: string
}

/** A small graph inside a picture: `box` is where it goes, the options say which values it shows. */
export class Chart {
  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    readonly box: { x: number; y: number; w: number; h: number },
    private readonly options: ChartOptions,
  ) {}

  toX = (v: number) => this.box.x + ((v - this.options.x[0]) / (this.options.x[1] - this.options.x[0])) * this.box.w
  toY = (v: number) => this.box.y + this.box.h - ((v - this.options.y[0]) / (this.options.y[1] - this.options.y[0])) * this.box.h
  fromX = (px: number) => this.options.x[0] + ((px - this.box.x) / this.box.w) * (this.options.x[1] - this.options.x[0])
  fromY = (py: number) => this.options.y[0] + ((this.box.y + this.box.h - py) / this.box.h) * (this.options.y[1] - this.options.y[0])

  frame(): void {
    const { ctx, box, options } = this
    ctx.save()
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.15)'
    ctx.beginPath()
    for (const v of options.xTicks ?? []) {
      ctx.moveTo(this.toX(v), box.y)
      ctx.lineTo(this.toX(v), box.y + box.h)
    }
    for (const v of options.yTicks ?? []) {
      ctx.moveTo(box.x, this.toY(v))
      ctx.lineTo(box.x + box.w, this.toY(v))
    }
    ctx.stroke()
    // The zero lines, or the edges where zero is not on the graph.
    const zeroX = Math.max(box.x, Math.min(box.x + box.w, this.toX(0)))
    const zeroY = Math.max(box.y, Math.min(box.y + box.h, this.toY(0)))
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.55)'
    ctx.beginPath()
    ctx.moveTo(zeroX, box.y)
    ctx.lineTo(zeroX, box.y + box.h)
    ctx.moveTo(box.x, zeroY)
    ctx.lineTo(box.x + box.w, zeroY)
    ctx.stroke()

    ctx.fillStyle = 'rgba(160, 190, 230, 0.9)'
    ctx.font = '11px system-ui, sans-serif'
    ctx.textBaseline = 'alphabetic'
    ctx.textAlign = 'center'
    for (const v of options.xTicks ?? []) ctx.fillText(String(v), this.toX(v), box.y + box.h + 14)
    ctx.textAlign = 'right'
    for (const v of options.yTicks ?? []) ctx.fillText(String(v), box.x - 5, this.toY(v) + 4)
    if (options.xLabel) ctx.fillText(options.xLabel, box.x + box.w, box.y + box.h + 27)
    ctx.textAlign = 'left'
    if (options.yLabel) ctx.fillText(options.yLabel, Math.max(4, box.x - 26), box.y - 7)
    ctx.restore()
  }

  /** A curve through points, cut off at the edges of the graph. */
  curve(points: Point[], color: string, width = 2.5, dash: number[] = []): void {
    const { ctx, box } = this
    ctx.save()
    ctx.beginPath()
    ctx.rect(box.x, box.y - 2, box.w, box.h + 4)
    ctx.clip()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.setLineDash(dash)
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(this.toX(x), this.toY(y))
    ctx.stroke()
    ctx.restore()
  }

  /** The graph of a function. */
  plot(fn: (x: number) => number, color: string, width?: number, dash?: number[]): void {
    const [from, to] = this.options.x
    this.curve(Array.from({ length: 241 }, (_, i) => from + ((to - from) * i) / 240).map((x) => [x, fn(x)]), color, width, dash)
  }

  dot(x: number, y: number, color: string, r = 5): void {
    this.ctx.fillStyle = color
    this.ctx.beginPath()
    this.ctx.arc(this.toX(x), this.toY(y), r, 0, Math.PI * 2)
    this.ctx.fill()
  }
}

/** Evenly spaced round numbers for the axis of a graph. */
export function ticks(from: number, to: number, about = 5): number[] {
  const rough = (to - from) / about
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough)!
  const out: number[] = []
  for (let v = Math.ceil(from / step) * step; v <= to + step * 1e-6; v += step) out.push(Number(v.toPrecision(6)))
  return out
}
