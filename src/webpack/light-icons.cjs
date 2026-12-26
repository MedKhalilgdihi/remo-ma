/**
 * Webpack loader (see next.config.ts) — shorter markup for every icon.
 *
 * lucide-react writes the same seven attributes on each <svg> (xmlns, fill,
 * stroke, line caps…): 130 bytes, sent twice (HTML and React data), up to 150
 * times on one page. AI agents read a page by its size, so the attributes that
 * never change are now one rule in app/globals.css (".lucide"). Same drawing.
 *
 * Replaces lucide-react/dist/esm/Icon.js. If lucide changes that file's name,
 * the loader simply stops applying: icons are heavier, never broken.
 */
module.exports = function lightIcons() {
  return `
import { forwardRef, createElement } from 'react';

const Icon = forwardRef(({ color, size = 24, strokeWidth = 2, absoluteStrokeWidth, className, children, iconNode, ...rest }, ref) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24' };
  const width = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
  if (ref) props.ref = ref;
  if (color && color !== 'currentColor') props.stroke = color;
  if (Number(width) !== 2) props.strokeWidth = width;
  // "lucide-heart" (added by createLucideIcon) is used by no style: left out
  const own = String(className || '').split(' ').filter(c => c && !c.startsWith('lucide')).join(' ');
  props.className = own ? 'lucide ' + own : 'lucide';
  const drawing = iconNode.map(([tag, attrs]) => createElement(tag, attrs));
  if (children) drawing.push(...[].concat(children));
  return createElement('svg', { ...props, ...rest }, drawing);
});

export { Icon as default };
`;
};
