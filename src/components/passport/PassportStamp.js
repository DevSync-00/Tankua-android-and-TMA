import React from 'react';
import Svg, { Circle, Defs, G, Path, Text, TextPath } from 'react-native-svg';
import { TMA } from '../tma';
import { stampLayout } from '../../passport/art';
import { MotifShapes } from './PassportArt';

// A round passport stamp, drawn with the same layout as the PDF and Mini App.
export default function PassportStamp({ stamp, size = 120, faded = false }) {
  const layout = stampLayout(stamp);
  const id = `st-${String(stamp.stamp_key || 'x').replace(/[^a-z0-9]/gi, '')}`;
  const ink = layout.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel={`${stamp.title} stamp${stamp.first_visit ? `, ${layout.footer.replace('TANKUA · ', '')}` : ''}`}>
      <Defs>
        <Path id={`${id}-t`} d={layout.topArc} />
        <Path id={`${id}-b`} d={layout.bottomArc} />
      </Defs>
      <G rotation={layout.tilt} origin="60, 60" opacity={faded ? 0.28 : 0.9}>
        <Circle cx={60} cy={60} r={57} fill="none" stroke={ink} strokeWidth={2.4} />
        <Circle cx={60} cy={60} r={53.5} fill="none" stroke={ink} strokeWidth={0.8} />
        <Circle cx={60} cy={60} r={36} fill="none" stroke={ink} strokeWidth={1.2} />
        <Circle cx={60} cy={60} r={33} fill="none" stroke={ink} strokeWidth={0.6} strokeDasharray="1.5 2" />
        <Text fill={ink} fontSize={layout.titleSize} fontFamily={TMA.fonts.headingHeavy} letterSpacing={1.4} textAnchor="middle">
          <TextPath href={`#${id}-t`} startOffset="50%">{layout.title}</TextPath>
        </Text>
        <Text fill={ink} fontSize={6.6} fontFamily={TMA.fonts.headingBold} letterSpacing={1.3} textAnchor="middle">
          <TextPath href={`#${id}-b`} startOffset="50%">{layout.footer}</TextPath>
        </Text>
        <Circle cx={14.5} cy={60} r={1.4} fill={ink} />
        <Circle cx={105.5} cy={60} r={1.4} fill={ink} />
        <G x={34} y={34} scale={0.52}>
          <MotifShapes motif={stamp.motif} palette={layout.palette} stamp />
        </G>
      </G>
    </Svg>
  );
}
