/**
 * The radius of a child inside a box with radius `outer`, padding `pad` and border `bw` (E7):
 * max(outer − pad − bw, --radius-min). The border term is the real border width (0px when the box
 * has none), and the floor keeps the corner rounded when the padding eats the radius.
 */
export function nestedRadius(outer: string, pad: string, bw = '0px') {
  return `max(calc(${outer} - ${pad} - ${bw}), var(--radius-min))`;
}
