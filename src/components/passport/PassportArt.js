import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { motifFor, paletteFor, shapeAttributes, stampShape } from '../../passport/art';

const ELEMENTS = { path: Path, rect: Rect, circle: Circle, ellipse: Ellipse, line: Line, polygon: Polygon };
const camel = (key) => key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

// One motif shape as a react-native-svg element, coloured from `palette`.
export function MotifShape({ shape, palette }) {
  const Element = ELEMENTS[shape.k];
  if (!Element) return null;
  const props = {};
  for (const [key, value] of Object.entries(shapeAttributes(shape, palette))) props[camel(key)] = value;
  return <Element {...props} />;
}

// The motif's shapes inside a parent <Svg>, on the 100 x 100 grid. `stamp`
// prints them in one ink, as on a passport stamp.
export function MotifShapes({ motif, palette, stamp = false }) {
  const colors = typeof palette === 'string' ? paletteFor(palette) : palette;
  return motifFor(motif).shapes.map((shape, i) => (
    <MotifShape key={i} shape={stamp ? stampShape(shape) : shape} palette={colors} />
  ));
}

// A standalone motif drawing.
export default function PassportArt({ motif, palette, size = 64, stamp = false }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G><MotifShapes motif={motif} palette={palette} stamp={stamp} /></G>
    </Svg>
  );
}
