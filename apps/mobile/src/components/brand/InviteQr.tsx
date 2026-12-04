import React from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

type InviteQrProps = {
  value: string;
  size?: number;
  color?: string;
  background?: string;
};

/** QR estilizado determinístico para demo (não é um encoder completo). */
export function InviteQr({
  value,
  size = 180,
  color = '#F4F3EF',
  background = '#0C0C0C',
}: InviteQrProps) {
  const modules = 21;
  const cell = size / modules;
  const seed = hash(value);

  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < modules; y += 1) {
    for (let x = 0; x < modules; x += 1) {
      if (isFinder(x, y, modules)) {
        cells.push({ x, y });
        continue;
      }
      const bit = (seed + x * 31 + y * 17 + value.length * 7) % 5;
      if (bit === 0 || bit === 1 || bit === 3) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <View accessibilityLabel={`QR Code do convite ${value}`}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill={background} />
        {cells.map((cellPos) => (
          <Rect
            key={`${cellPos.x}-${cellPos.y}`}
            x={cellPos.x * cell}
            y={cellPos.y * cell}
            width={cell * 0.92}
            height={cell * 0.92}
            fill={color}
          />
        ))}
      </Svg>
    </View>
  );
}

function isFinder(x: number, y: number, modules: number) {
  const inTopLeft = x < 7 && y < 7;
  const inTopRight = x >= modules - 7 && y < 7;
  const inBottomLeft = x < 7 && y >= modules - 7;
  if (!(inTopLeft || inTopRight || inBottomLeft)) return false;

  const lx = inTopRight ? x - (modules - 7) : x;
  const ly = inBottomLeft ? y - (modules - 7) : y;
  const border = lx === 0 || ly === 0 || lx === 6 || ly === 6;
  const center = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
  return border || center;
}

function hash(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}
