import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { ETHIOPIA, PAPER, paletteFor, projectToEthiopia } from '../../passport/art';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Ethiopia with a pin for every stamped place. The most recent place pulses.
export default function EthiopiaMap({ stamps = [], width = 320, highlightKey }) {
  const height = (width / ETHIOPIA.width) * ETHIOPIA.height;
  const pins = stamps.map((s) => ({ s, at: projectToEthiopia(s.location) })).filter((p) => p.at);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!highlightKey) return undefined;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [highlightKey, pulse]);

  const placesLabel = pins.length
    ? `Map of Ethiopia with ${pins.length} stamped ${pins.length === 1 ? 'place' : 'places'}: ${pins.map((p) => p.s.title).join(', ')}`
    : 'Map of Ethiopia with no stamped places yet';

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={placesLabel}>
      <Svg width={width} height={height} viewBox={`0 0 ${ETHIOPIA.width} ${ETHIOPIA.height}`}>
        <Path d={ETHIOPIA.path} fill="#efe5cc" stroke="#b8a77d" strokeWidth={1.2} strokeLinejoin="round" />
        {pins.map(({ s, at }) => {
          const ink = paletteFor(s.palette).stamp;
          const live = s.stamp_key === highlightKey;
          return (
            <G key={s.stamp_key}>
              {live ? (
                <AnimatedCircle cx={at.x} cy={at.y} fill={ink}
                  r={pulse.interpolate({ inputRange: [0, 1], outputRange: [4, 16] })}
                  opacity={pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] })} />
              ) : null}
              <Circle cx={at.x} cy={at.y} r={7} fill={ink} opacity={0.18} />
              <Circle cx={at.x} cy={at.y} r={3.6} fill={ink} stroke={PAPER.page} strokeWidth={1.3} />
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
