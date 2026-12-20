import {
  RndDialogBoundaryRect,
  RndDialogPosition,
  RndDialogHorizontalPos,
  RndDialogVerticalPos,
} from './rnd-dialog-config';

/**
 * Convert CSS dimensions with arbitrary units (%, vw, rem) to pixel values (px).
 *
 * @param width
 * @param height
 * @returns
 */
export function getElementSize(width: string, height: string) {
  const div = document.createElement('div');
  div.style.cssText = `position: absolute; top: -9999px; width: ${width}; height: ${height}`;
  document.body.appendChild(div);
  const divWidth = div.offsetWidth;
  const divHeight = div.offsetHeight;
  document.body.removeChild(div);
  return { w: divWidth, h: divHeight };
}

/**
 * Get an element from a selector string or HTMLElement.
 *
 * @param selector
 * @returns
 */
export function getElement(selector?: string | HTMLElement | unknown): HTMLElement | null {
  if (selector instanceof HTMLElement) {
    return selector;
  }
  if (typeof selector === 'string') {
    return document.querySelector(selector);
  }
  return null;
}

/**
 * Convert the boundary parameter into an absolute coordinate rectangle.
 *
 * @param boundary
 * @returns
 */
export function getBoundaryRect(
  boundary?: string | HTMLElement | RndDialogBoundaryRect
): RndDialogBoundaryRect | null {
  const el = getElement(boundary);
  if (el) {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    return { top, bottom, left, right };
  } else if (typeof boundary === 'object' && boundary != null) {
    const bound = boundary as RndDialogBoundaryRect;
    return {
      top: bound.top,
      left: bound.left,
      right: bound.right != null ? window.innerWidth - bound.right : undefined,
      bottom: bound.bottom != null ? window.innerHeight - bound.bottom : undefined,
    };
  }
  return null;
}

/**
 * Get position coordinates from position config.
 *
 * @param position
 * @param boundary
 * @param size
 * @param isRtl
 * @returns
 */
export function getPositionCoord(
  position: RndDialogPosition | string | HTMLElement | undefined,
  boundary: Required<RndDialogBoundaryRect>,
  size: { width: number; height: number },
  isRtl: boolean
): { x: number; y: number } {
  const el = getElement(position);
  if (el) {
    const { left: x, top: y } = el.getBoundingClientRect();
    return { x, y };
  }
  const pos = position as RndDialogPosition | undefined;
  return {
    x: calcX(pos?.x, boundary, size.width, isRtl),
    y: calcY(pos?.y, boundary, size.height),
  };
}

function calcX(
  posX: RndDialogHorizontalPos | undefined,
  boundary: Required<RndDialogBoundaryRect>,
  width: number,
  isRtl: boolean
): number {
  if (typeof posX === 'number') return posX;
  if (posX === 'start') {
    return isRtl ? boundary.right - width : boundary.left;
  }
  if (posX === 'end') {
    return isRtl ? boundary.left : boundary.right - width;
  }
  return (window.innerWidth - width) / 2;
}

function calcY(
  posY: RndDialogVerticalPos | undefined,
  boundary: Required<RndDialogBoundaryRect>,
  height: number
): number {
  if (typeof posY === 'number') return posY;
  if (posY === 'top') return boundary.top;
  if (posY === 'bottom') return boundary.bottom - height;
  return (window.innerHeight - height) / 2;
}
