import { Canvg } from 'canvg'

// Capture a Recharts SVG by element id at high DPI for crisp PDF/Excel embedding.
export async function captureSvgAsPngById(elementId, targetWidth=1000, targetHeight=500, bg='white', scale=3) {
  const wrapper = document.getElementById(elementId)
  if (!wrapper) return null
  const svg = wrapper.querySelector('svg')
  if (!svg) return null

  const rect = svg.getBoundingClientRect()
  const w = Math.max(targetWidth, rect.width || targetWidth)
  const h = Math.max(targetHeight, rect.height || targetHeight)

  const canvas = document.createElement('canvas')
  canvas.width = Math.floor(w * scale)
  canvas.height = Math.floor(h * scale)

  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bg || 'white'
  ctx.fillRect(0,0,canvas.width, canvas.height)
  // Render at scaled resolution
  ctx.scale(scale, scale)

  const xml = new XMLSerializer().serializeToString(svg)
  const v = await Canvg.from(ctx, xml, { ignoreDimensions: true, ignoreClear: true })
  await v.render()

  // Return full data URL
  return canvas.toDataURL('image/png', 1.0)
}
