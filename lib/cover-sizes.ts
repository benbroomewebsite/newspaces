// The `sizes` of a photograph cropped to fill an upright (4:5) frame. The frame
// shows only the middle of a wide photograph, which must therefore be asked for
// wider than the frame, or it is stretched and looks soft.
export function coverSizes(frame: { phone: number; tablet: number; desktop: number }, image?: { width?: number; height?: number }) {
  const ratio = image?.width && image.height ? image.width / image.height : 4 / 5
  const wide = (vw: number) => `${Math.ceil(vw * Math.max(1, ratio / (4 / 5)))}vw`
  return `(max-width: 700px) ${wide(frame.phone)}, (max-width: 1024px) ${wide(frame.tablet)}, ${wide(frame.desktop)}`
}
