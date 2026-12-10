/* Published coefficients: Table 11, second row. No full-house prediction. */
export const points = [
  {id:'B9', x:1, y:9, walls:0, room:'Bedroom', pair:'F9'},
  {id:'F9', x:5, y:9, walls:1, room:'Living room', pair:'B9'},
  {id:'C9', x:2, y:9, walls:0, room:'Bedroom', pair:'E9'},
  {id:'E9', x:4, y:9, walls:1, room:'Living room', pair:'C9'},
  {id:'B10', x:1, y:10, walls:0, room:'Bedroom', pair:'F10'},
  {id:'F10', x:5, y:10, walls:1, room:'Living room', pair:'B10'},
];
export const router = {x:3,y:9};
export function distance(p) { return Math.hypot(p.x-router.x,p.y-router.y); }
export function baseline(d) { validDistance(d); return 2.09+32.179*Math.log10(d); }
function validDistance(d) { if (!Number.isFinite(d)||d<=0) throw new RangeError('Distance must be positive.'); }
export function distanceTerm(d) {
  validDistance(d); const l=Math.log10(d);
  return -0.73543*l+32.7512*l*l-16.4516*l*l*l;
}
export function wallTerm(n) {
  if (!Number.isInteger(n)||n<0||n>3) throw new RangeError('Use an exploratory wall count from 0 to 3.');
  return 5.07524*n-0.142157*n*n;
}
// Conditional differences: all other terms cancel only when held fixed.
export function comparison(d,n) {
  const distanceDelta=distanceTerm(d)-distanceTerm(2);
  return {baseline:baseline(d)-baseline(2),distance:distanceDelta,walls:wallTerm(n),nonlinear:distanceDelta+wallTerm(n)};
}

