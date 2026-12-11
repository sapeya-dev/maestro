import { ensureMotion, isReduced, px, sec } from './register';

/**
 * Folder join (E: folder morph). A folder tab (a `.m-folder-shape`) and the content panel it joins
 * share a corner budget: where the tab gets close to one of the panel's corners, the tab's fillet
 * on that side and the panel's corner radius shrink together (proportionally), so they never
 * overlap; flush against the edge both become 0 and the tab's side continues the panel's edge.
 * Everything is read from the live geometry (bounding boxes), physical sides, so RTL and any
 * container work. Values go to CSS vars and are tweened with GSAP alongside the Flip move.
 *   shape: --fillet-l / --fillet-r (horizontal) or --fillet-t / --fillet-b (vertical)
 *   panel: --join-{tl,tr}-x from a horizontal tab, --join-{tl,bl | tr,br}-y from a vertical one
 */
export function joinFolder(shape: HTMLElement | null, panel: HTMLElement | null | undefined, animate: boolean) {
  if (!shape || !panel || shape.hasAttribute('data-hidden')) return;
  const s = shape.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  const F = px('--folder-fillet', shape);
  const R = px('--folder-panel-radius', panel);
  // Share the free distance d between the tab fillet (F) and the panel corner (R).
  const share = (d: number): [number, number] => {
    if (d < -0.5 || F + R === 0) return [F, R]; // not over the panel: nothing to share
    const k = d < 0.5 ? 0 : d / (F + R); // sub-pixel gap = flush
    return [Math.min(F, F * k), Math.min(R, R * k)];
  };
  const vertical = shape.dataset.orient === 'vertical';
  const shapeVars: Record<string, string> = {};
  const panelVars: Record<string, string> = {};
  if (!vertical) {
    const [fl, rl] = share(s.left - p.left);
    const [fr, rr] = share(p.right - s.right);
    shapeVars['--fillet-l'] = `${fl}px`;
    shapeVars['--fillet-r'] = `${fr}px`;
    panelVars['--join-tl-x'] = `${rl}px`;
    panelVars['--join-tr-x'] = `${rr}px`;
  } else {
    const panelOnRight = Math.abs(s.right - p.left) <= Math.abs(p.right - s.left);
    const [ft, rt] = share(s.top - p.top);
    const [fb, rb] = share(p.bottom - s.bottom);
    shapeVars['--fillet-t'] = `${ft}px`;
    shapeVars['--fillet-b'] = `${fb}px`;
    panelVars[panelOnRight ? '--join-tl-y' : '--join-tr-y'] = `${rt}px`;
    panelVars[panelOnRight ? '--join-bl-y' : '--join-br-y'] = `${rb}px`;
  }
  const gsap = ensureMotion();
  if (!animate || isReduced(shape)) {
    gsap.set(shape, shapeVars);
    gsap.set(panel, panelVars);
    return;
  }
  // Same duration / curve as the Flip move so fillet and corner morph with the tab.
  const t = { duration: sec('--dur-expand', shape), ease: 'm-expand', overwrite: 'auto' as const };
  gsap.to(shape, { ...shapeVars, ...t });
  gsap.to(panel, { ...panelVars, ...t });
}
