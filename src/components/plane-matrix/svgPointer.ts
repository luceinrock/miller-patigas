export function clientToSvgPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const point = new DOMPoint(clientX, clientY)
  const transformed = point.matrixTransform(svg.getScreenCTM()?.inverse())
  return { x: transformed.x, y: transformed.y }
}