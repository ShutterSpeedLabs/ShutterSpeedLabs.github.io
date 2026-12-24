/** The badge at the top right of the picture that says what to aim for. */
export function targetBadge(ctx: CanvasRenderingContext2D, text: string, w: number): void {
  ctx.save()
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const wide = ctx.measureText(text).width + 24
  ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(w - wide - 12, 12, wide, 32, 8)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.fillText(text, w - wide, 33)
  ctx.restore()
}
