import React from 'react';

export type PixelRevealProps = {
  /** Bitstring of 1s and 0s (length = resolution * resolution) for shape cell reveal. */
  cells?: string;
  resolution?: number;
  /** Image src fallback when not using cell bitstrings. */
  imageSrc?: string;
  size: number;
  accent: string;
  /** 0 = pixelated/blurred, 1 = sharp. */
  clarity: number;
};

export const PixelReveal: React.FC<PixelRevealProps> = ({
  cells,
  resolution = 12,
  imageSrc,
  size,
  accent,
  clarity,
}) => {
  const k = Math.max(0, Math.min(1, clarity));
  if (cells && cells.length >= resolution * resolution) {
    const cell = 1000 / resolution;
    const gap = cell * 0.12;
    const rects: React.ReactNode[] = [];
    for (let r = 0; r < resolution; r++) {
      for (let c = 0; c < resolution; c++) {
        if (cells[r * resolution + c] === '1') {
          rects.push(
            <rect
              key={`${r}-${c}`}
              x={c * cell + gap / 2}
              y={r * cell + gap / 2}
              width={cell - gap}
              height={cell - gap}
              rx={cell * 0.2}
              fill={accent}
            />,
          );
        }
      }
    }
    return (
      <svg width={size} height={size} viewBox="0 0 1000 1000" style={{display: 'block'}}>
        {rects}
      </svg>
    );
  }

  const blurPx = Math.max(0, (1 - k) * 26);
  return (
    <div style={{width: size, height: size, overflow: 'hidden', borderRadius: 24}}>
      {imageSrc ? (
        <img
          src={imageSrc}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: `blur(${blurPx}px)`,
            transform: `scale(${1 + (1 - k) * 0.08})`,
          }}
        />
      ) : null}
    </div>
  );
};
