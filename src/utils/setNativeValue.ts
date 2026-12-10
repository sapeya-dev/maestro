/**
 * Cambia el value de un <input> y dispara el evento 'input' para que React
 * (controlado o no) se entere. Es el único modo fiable de "escribir por el usuario".
 */
export function setNativeValue(el: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
