"use client";

import { useEffect, useRef } from "react";

const RIPPLES = [
  { className: "ripple-a", variant: 0 },
  { className: "ripple-b", variant: 1 },
  { className: "ripple-c", variant: 2 },
  { className: "ripple-d", variant: 0 },
  { className: "ripple-e", variant: 1 },
  { className: "ripple-f", variant: 2 },
  { className: "ripple-g", variant: 0 },
  { className: "ripple-h", variant: 2 },
  { className: "ripple-i", variant: 1 },
  { className: "ripple-j", variant: 0 },
  { className: "ripple-k", variant: 1 },
  { className: "ripple-l", variant: 2 },
];

const PATHS = [
  [
    "M151 37C218 32 268 79 265 148C262 215 220 263 151 265C83 267 34 220 38 151C41 83 82 42 151 37Z",
    "M149 63C202 56 242 96 239 151C236 204 205 241 151 239C98 238 60 207 63 151C66 99 96 68 149 63Z",
    "M151 85C190 79 220 112 217 151C215 190 190 221 151 217C112 214 81 192 85 151C88 113 111 91 151 85Z",
    "M149 109C177 104 197 124 194 151C192 178 177 197 150 194C124 192 104 177 108 150C111 125 123 113 149 109Z",
  ],
  [
    "M147 35C218 37 263 78 267 145C271 214 222 261 154 265C87 269 39 224 35 155C31 88 80 33 147 35Z",
    "M153 66C202 62 236 96 238 146C240 198 205 235 155 237C105 239 67 207 65 155C63 105 103 70 153 66Z",
    "M147 96C183 91 210 118 208 151C206 186 184 209 150 208C116 207 92 185 95 151C98 119 114 100 147 96Z",
  ],
  [
    "M152 34C221 35 266 81 264 151C262 219 218 266 149 264C80 262 35 218 36 149C38 80 83 33 152 34Z",
    "M148 76C195 72 225 104 224 151C223 195 194 225 150 224C105 223 75 194 77 149C79 106 104 80 148 76Z",
    "M152 115C173 113 187 129 185 151C184 173 171 187 149 185C128 184 114 171 116 150C117 129 130 117 152 115Z",
  ],
];

export default function RippleBackground() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let previousY = window.scrollY;
    let targetVelocity = 0;
    let currentVelocity = 0;
    let frame = 0;

    const render = () => {
      targetVelocity *= 0.88;
      currentVelocity += (targetVelocity - currentVelocity) * 0.12;

      const shift = currentVelocity * 1.2;
      const scale = 1 + Math.min(0.07, Math.abs(currentVelocity) * 0.004);
      const rotation = currentVelocity * 0.16;

      layer.style.setProperty("--scroll-shift", `${shift.toFixed(2)}px`);
      layer.style.setProperty("--scroll-shift-reverse", `${(-shift * 0.7).toFixed(2)}px`);
      layer.style.setProperty("--scroll-scale", scale.toFixed(4));
      layer.style.setProperty("--scroll-rotation", `${rotation.toFixed(2)}deg`);

      if (Math.abs(targetVelocity) > 0.01 || Math.abs(currentVelocity) > 0.01) {
        frame = requestAnimationFrame(render);
      } else {
        frame = 0;
      }
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = Math.max(-22, Math.min(22, nextY - previousY));
      previousY = nextY;
      targetVelocity += delta * 0.08;

      if (!frame) {
        frame = requestAnimationFrame(render);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className="ripple-background" aria-hidden="true">
      {RIPPLES.map((ripple) => (
        <svg
          key={ripple.className}
          className={`site-ripple ${ripple.className}`}
          viewBox="0 0 300 300"
        >
          <g>
            {PATHS[ripple.variant].map((path) => (
              <path key={path} d={path} />
            ))}
          </g>
        </svg>
      ))}
    </div>
  );
}
