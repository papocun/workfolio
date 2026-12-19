// The flag of India, drawn once as an SVG and cut into thin vertical slices.
// Each slice bobs with a small delay after the one before it, which reads as a
// wave at icon size. The global reduced-motion rule stops the animation.

const WIDTH = 18;
const HEIGHT = 12;
const SLICES = 9;
const SLICE_WIDTH = WIDTH / SLICES;

// 24 spokes for the Ashoka Chakra.
const spokes = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12;
  return `M30 20L${(30 + 5.4 * Math.cos(a)).toFixed(2)} ${(20 + 5.4 * Math.sin(a)).toFixed(2)}`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="13.34" fill="#FF9933"/><rect y="13.33" width="60" height="13.34" fill="#FFFFFF"/><rect y="26.66" width="60" height="13.34" fill="#138808"/><circle cx="30" cy="20" r="5.6" fill="none" stroke="#000080" stroke-width="0.9"/><path d="${spokes}" stroke="#000080" stroke-width="0.45"/><circle cx="30" cy="20" r="1.1" fill="#000080"/></svg>`;
const FLAG_URL = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export default function WavingFlag({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 ${className}`}
      style={{ width: WIDTH, height: HEIGHT }}
    >
      {Array.from({ length: SLICES }, (_, i) => (
        <span
          key={i}
          className="flag-slice block h-full"
          style={{
            width: SLICE_WIDTH,
            backgroundImage: FLAG_URL,
            backgroundSize: `${WIDTH}px ${HEIGHT}px`,
            backgroundPosition: `${-i * SLICE_WIDTH}px 0`,
            animationDelay: `${-(SLICES - i) * 0.12}s`,
          }}
        />
      ))}
    </span>
  );
}
