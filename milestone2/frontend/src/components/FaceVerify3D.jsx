import React, { useEffect, useRef, useState } from 'react';

/**
 * FaceVerify3D
 * Real-time interactive 3D head-mesh renderer that wraps the uploaded avatar
 * onto a sculpted 3D facial surface (ellipsoid cranium + nose bridge + brow + cheeks + chin).
 * Turns smoothly left-to-right with true perspective parallax and renders a locked
 * MediaPipe-style 3D triangular landmark wireframe across the moving face.
 */
export default function FaceVerify3D({
  src = '/cracko-verify-avatar.png',
  size = 264,
  onStepChange,
}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ active: false, yaw: 0, pitch: 0 });
  const stepRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    // Grid resolution (higher = smoother 3D curvature)
    const COLS = 20;
    const ROWS = 24;

    // Sculpted 3D depth function Z(nx, ny) for normalized face coords in [-1, 1]
    const faceDepth = (nx, ny) => {
      // Base rounded ellipsoid head
      const r2 = nx * nx * 1.15 + (ny + 0.04) * (ny + 0.04) * 0.92;
      const sphere = r2 < 1 ? Math.sqrt(Math.max(0, 1 - r2)) * 0.56 : 0;

      // Sculpted nose bridge & tip protruding forward for authentic 3D parallax
      const noseX = nx / 0.16;
      const noseY = (ny - 0.07) / 0.24;
      const nose = Math.exp(-(noseX * noseX + noseY * noseY) * 1.1) * 0.28;

      // Forehead / brow ridge slight prominence
      const brow = Math.exp(-(((ny + 0.18) / 0.16) ** 2 + (nx / 0.52) ** 2)) * 0.09;

      // Cheekbone volume
      const cheekL = Math.exp(-(((nx + 0.28) / 0.22) ** 2 + ((ny - 0.06) / 0.18) ** 2)) * 0.11;
      const cheekR = Math.exp(-(((nx - 0.28) / 0.22) ** 2 + ((ny - 0.06) / 0.18) ** 2)) * 0.11;

      // Subtle chin contour
      const chin = Math.exp(-((nx / 0.24) ** 2 + ((ny - 0.42) / 0.18) ** 2)) * 0.12;

      // Neck/shoulders flatten gently so jacket stays anchored
      const shoulderMask = ny > 0.58 ? Math.max(0.25, 1 - (ny - 0.58) * 1.45) : 1;

      return (sphere + nose + brow + cheekL + cheekR + chin) * shoulderMask;
    };

    // Affine textured triangle helper
    const drawTexturedTriangle = (
      sx0, sy0, sx1, sy1, sx2, sy2,
      dx0, dy0, dx1, dy1, dx2, dy2
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(dx0, dy0);
      ctx.lineTo(dx1, dy1);
      ctx.lineTo(dx2, dy2);
      ctx.closePath();
      ctx.clip();

      const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
      if (Math.abs(denom) < 1e-5) {
        ctx.restore();
        return;
      }

      const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
      const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
      const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
      const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
      const dx = (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) / denom;
      const dy = (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) / denom;

      ctx.transform(m11, m12, m21, m22, dx, dy);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };

    const project = (x, y, z, yaw, pitch, cx, cy, scale) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const camDist = 3.2;
      const persp = camDist / (camDist - z2);
      return {
        x: cx + x1 * scale * persp,
        y: cy + y2 * scale * persp,
        z: z2,
      };
    };

    let rafId = 0;
    let startTime = performance.now();
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = (now) => {
      const t = (now - startTime) / 1000;

      // Auto biometric sweep cycle: center -> left -> center -> right -> verified
      let targetYaw = 0;
      let targetPitch = 0;
      let newStep = 0;

      if (pointerRef.current.active) {
        targetYaw = pointerRef.current.yaw;
        targetPitch = pointerRef.current.pitch;
        newStep = targetYaw < -0.18 ? 1 : targetYaw > 0.18 ? 3 : 0;
      } else if (!reduced) {
        const phase = t % 6.4;
        if (phase < 1.6) {
          targetYaw = -0.46 * Math.sin((phase / 1.6) * Math.PI);
          newStep = targetYaw < -0.18 ? 1 : 0;
        } else if (phase < 3.2) {
          const p = (phase - 1.6) / 1.6;
          targetYaw = 0.46 * Math.sin(p * Math.PI);
          newStep = targetYaw > 0.18 ? 3 : 2;
        } else if (phase < 4.5) {
          const p = (phase - 3.2) / 1.3;
          targetPitch = -0.14 * Math.sin(p * Math.PI);
          newStep = 2;
        } else {
          targetYaw = Math.sin(t * 1.1) * 0.04;
          targetPitch = Math.cos(t * 0.9) * 0.025;
          newStep = 4;
        }
      }

      if (newStep !== stepRef.current) {
        stepRef.current = newStep;
        if (onStepChange) onStepChange(newStep);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      if (img.complete && img.naturalWidth > 0) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const cx = size / 2;
        const cy = size / 2 + size * 0.02;
        const meshScale = size * 0.48;

        // Precompute projected grid vertices
        const grid = [];
        for (let r = 0; r <= ROWS; r++) {
          const row = [];
          const v = r / ROWS;
          const ny = v * 2 - 1;
          for (let c = 0; c <= COLS; c++) {
            const u = c / COLS;
            const nx = u * 2 - 1;
            const nz = faceDepth(nx, ny);
            const p = project(nx, ny, nz, targetYaw, targetPitch, cx, cy, meshScale);
            row.push({
              sx: u * iw,
              sy: v * ih,
              dx: p.x,
              dy: p.y,
              dz: p.z,
              nx,
              ny,
            });
          }
          grid.push(row);
        }

        // Draw circular soft backdrop glow behind head
        const bgGrad = ctx.createRadialGradient(cx, cy - size * 0.06, 12, cx, cy, size * 0.52);
        bgGrad.addColorStop(0, '#FFFFFF');
        bgGrad.addColorStop(1, '#E6F0EC');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.47, 0, Math.PI * 2);
        ctx.fill();

        // Clip cleanly inside the biometric circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.47, 0, Math.PI * 2);
        ctx.clip();

        // Render sculpted 3D textured triangles
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const p00 = grid[r][c];
            const p10 = grid[r][c + 1];
            const p01 = grid[r + 1][c];
            const p11 = grid[r + 1][c + 1];

            // Expand slightly to prevent hairline subpixel seams
            drawTexturedTriangle(
              p00.sx, p00.sy, p10.sx, p10.sy, p01.sx, p01.sy,
              p00.dx, p00.dy, p10.dx, p10.dy, p01.dx, p01.dy
            );
            drawTexturedTriangle(
              p10.sx, p10.sy, p11.sx, p11.sy, p01.sx, p01.sy,
              p10.dx, p10.dy, p11.dx, p11.dy, p01.dx, p01.dy
            );
          }
        }

        // Draw real 3D MediaPipe-style wireframe mesh OVER the sculpted face area
        ctx.strokeStyle = newStep === 4 ? 'rgba(16, 185, 129, 0.72)' : 'rgba(52, 211, 153, 0.58)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (let r = 4; r <= 17; r += 2) {
          for (let c = 4; c <= 16; c += 2) {
            const p = grid[r][c];
            const distFace = (p.nx / 0.52) ** 2 + ((p.ny + 0.01) / 0.62) ** 2;
            if (distFace > 1.05) continue;

            if (c + 2 <= 16) {
              const pr = grid[r][c + 2];
              if ((pr.nx / 0.52) ** 2 + ((pr.ny + 0.01) / 0.62) ** 2 <= 1.08) {
                ctx.moveTo(p.dx, p.dy);
                ctx.lineTo(pr.dx, pr.dy);
              }
            }
            if (r + 2 <= 17) {
              const pd = grid[r + 2][c];
              if ((pd.nx / 0.52) ** 2 + ((pd.ny + 0.01) / 0.62) ** 2 <= 1.08) {
                ctx.moveTo(p.dx, p.dy);
                ctx.lineTo(pd.dx, pd.dy);
              }
            }
            if (r + 2 <= 17 && c + 2 <= 16) {
              const pdg = grid[r + 2][c + 2];
              if ((pdg.nx / 0.52) ** 2 + ((pdg.ny + 0.01) / 0.62) ** 2 <= 1.08) {
                ctx.moveTo(p.dx, p.dy);
                ctx.lineTo(pdg.dx, pdg.dy);
              }
            }
          }
        }
        ctx.stroke();

        // Highlight key landmark nodes (eyes, nose tip, chin, brow)
        const keyLandmarks = [
          [7, 10], [13, 10], // eyes
          [10, 12],          // nose tip
          [10, 15],          // mouth center
          [10, 17],          // chin
          [6, 8], [14, 8],   // brow outer
        ];
        ctx.fillStyle = '#34D399';
        keyLandmarks.forEach(([c, r]) => {
          const p = grid[r]?.[c];
          if (!p) return;
          ctx.beginPath();
          ctx.arc(p.dx, p.dy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle sweeping horizontal scan beam
        if (!reduced) {
          const sweep = ((t * 0.42) % 1);
          const scanY = size * (0.14 + sweep * 0.72);
          const scanGrad = ctx.createLinearGradient(0, scanY, size, scanY);
          scanGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
          scanGrad.addColorStop(0.5, 'rgba(110, 231, 183, 0.9)');
          scanGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
          ctx.strokeStyle = scanGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(size * 0.14, scanY);
          ctx.lineTo(size * 0.86, scanY);
          ctx.stroke();
        }

        // Soft directional rim shadow responding to head turn
        const lightGrad = ctx.createLinearGradient(
          cx - targetYaw * size * 0.8,
          0,
          cx + targetYaw * size * 0.8,
          0
        );
        lightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        lightGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        lightGrad.addColorStop(1, 'rgba(10, 24, 20, 0.14)');
        ctx.fillStyle = lightGrad;
        ctx.fillRect(0, 0, size, size);

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [src, size, onStepChange]);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = {
      active: true,
      yaw: Math.max(-0.55, Math.min(0.55, nx * 0.55)),
      pitch: Math.max(-0.28, Math.min(0.28, -ny * 0.25)),
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setDragging(false);
  };

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'block',
        cursor: dragging ? 'grabbing' : 'grab',
        touchAction: 'none',
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D face verification avatar moving left and right"
    />
  );
}
