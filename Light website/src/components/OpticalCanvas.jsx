import React, { useEffect, useRef } from "react";
import { getLensMetrics, getPrismVertices, traceOpticalBench } from "../physics/opticsEngine.js";
import { wavelengthToRGB } from "../physics/dispersion.js";

function drawStaticScene(ctx, w, h, cx, cy, simState, focalX) {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const benchGlow = ctx.createRadialGradient(cx, cy, 15, cx, cy, Math.max(w, h) * 0.62);
  benchGlow.addColorStop(0, "rgba(25, 129, 177, 0.24)");
  benchGlow.addColorStop(0.45, "rgba(53, 81, 146, 0.14)");
  benchGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = benchGlow;
  ctx.fillRect(0, 0, w, h);

  const emeraldCorner = ctx.createRadialGradient(w * 0.14, h * 0.18, 10, w * 0.14, h * 0.18, w * 0.34);
  emeraldCorner.addColorStop(0, "rgba(47, 188, 97, 0.11)");
  emeraldCorner.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = emeraldCorner;
  ctx.fillRect(0, 0, w, h);

  // Dual-precision grid
  ctx.strokeStyle = "rgba(53, 81, 146, 0.13)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = cx % 20; x < w; x += 20) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = cy % 20; y < h; y += 20) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(53, 81, 146, 0.32)";
  ctx.beginPath();
  for (let x = cx % 80; x < w; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = cy % 80; y < h; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Calibrated optical axis ticks (-4u to +4u in Google Sans)
  ctx.save();
  ctx.strokeStyle = "rgba(49, 177, 188, 0.30)";
  ctx.fillStyle = "rgba(49, 177, 188, 0.55)";
  ctx.font = "600 10px 'Google Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.stroke();

  for (let u = -4; u <= 4; u++) {
    if (u === 0) continue;
    const tx = cx + u * 100;
    if (tx > 40 && tx < w - 40) {
      ctx.beginPath();
      ctx.moveTo(tx, cy - 4);
      ctx.lineTo(tx, cy + 4);
      ctx.stroke();
      ctx.fillText(`${u > 0 ? "+" : ""}${u}u`, tx, cy + 15);
    }
  }
  ctx.restore();

  // Static centered instrument + degree protractor
  const { instrument, size, curvature, instAngle, material } = simState;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((instAngle * Math.PI) / 180);

  const ringR = 182 * Math.min(1.28, size);
  ctx.strokeStyle = "rgba(49, 177, 188, 0.26)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(53, 81, 146, 0.50)";
  ctx.font = "600 10px 'Google Sans', sans-serif";
  ctx.fillStyle = "#058aff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 45 === 0;
    const inner = isMajor ? ringR - 10 : ringR - 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
    ctx.lineTo(Math.cos(rad) * ringR, Math.sin(rad) * ringR);
    ctx.stroke();
    if (deg % 90 === 0) {
      ctx.fillText(`${deg}°`, Math.cos(rad) * (ringR + 15), Math.sin(rad) * (ringR + 15));
    }
  }

  const drawFocalMarker = (fx, label) => {
    ctx.save();
    ctx.fillStyle = "#2FBC61";
    ctx.strokeStyle = "rgba(47, 188, 97, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fx, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(fx, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "700 11px 'Google Sans', sans-serif";
    ctx.fillStyle = "#2FBC61";
    ctx.textAlign = "center";
    ctx.fillText(label, fx, -18);
    ctx.restore();
  };

  if (focalX !== null && Number.isFinite(focalX)) {
    if (instrument === "convex_lens" || instrument === "concave_lens") {
      drawFocalMarker(-focalX, "F₁");
      drawFocalMarker(focalX, "F₂");
    } else if (instrument === "concave_mirror" || instrument === "convex_mirror") {
      drawFocalMarker(focalX, "F");
      drawFocalMarker(focalX * 2, "C");
    }
  }

  const fillDielectric = () => {
    const isDiamond = material === "diamond" && instrument !== "water_droplet";
    const grad = ctx.createLinearGradient(-135, -135, 135, 135);
    if (isDiamond) {
      grad.addColorStop(0, "rgba(49, 177, 188, 0.42)");
      grad.addColorStop(0.5, "rgba(25, 129, 177, 0.28)");
      grad.addColorStop(1, "rgba(47, 188, 97, 0.24)");
    } else {
      grad.addColorStop(0, "rgba(49, 177, 188, 0.34)");
      grad.addColorStop(0.5, "rgba(25, 129, 177, 0.22)");
      grad.addColorStop(1, "rgba(53, 81, 146, 0.38)");
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#31B1BC";
    ctx.stroke();
  };

  if (instrument === "plane_mirror") {
    const H = 135 * size;
    ctx.strokeStyle = "rgba(53, 81, 146, 0.9)";
    ctx.lineWidth = 1.6;
    for (let y = -H + 8; y < H; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(12, y - 8);
      ctx.stroke();
    }
    ctx.strokeStyle = "#31B1BC";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -H);
    ctx.lineTo(0, H);
    ctx.stroke();
  } else if (instrument === "concave_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvature));
    const aMax = Math.asin(Math.min(0.95, H / R));
    ctx.strokeStyle = "rgba(53, 81, 146, 0.85)";
    ctx.lineWidth = 1.6;
    for (let a = -aMax; a <= aMax; a += 0.08) {
      const px = -R + R * Math.cos(a);
      const py = R * Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 10 * Math.cos(a), py + 10 * Math.sin(a));
      ctx.stroke();
    }
    ctx.strokeStyle = "#31B1BC";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-R, 0, R, -aMax, aMax);
    ctx.stroke();
  } else if (instrument === "convex_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvature));
    const aMax = Math.asin(Math.min(0.95, H / R));
    ctx.strokeStyle = "rgba(53, 81, 146, 0.85)";
    ctx.lineWidth = 1.6;
    for (let a = -aMax; a <= aMax; a += 0.08) {
      const px = R - R * Math.cos(a);
      const py = R * Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 10 * Math.cos(a), py - 10 * Math.sin(a));
      ctx.stroke();
    }
    ctx.strokeStyle = "#31B1BC";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(R, 0, R, Math.PI - aMax, Math.PI + aMax);
    ctx.stroke();
  } else if (instrument === "convex_lens") {
    const { H, R, te, tc } = getLensMetrics("convex_lens", size, curvature);
    const aMax = Math.asin(Math.min(0.95, H / R));
    ctx.beginPath();
    ctx.arc(-tc / 2 + R, 0, R, Math.PI - aMax, Math.PI + aMax);
    ctx.lineTo(te / 2, -H);
    ctx.arc(tc / 2 - R, 0, R, -aMax, aMax);
    ctx.closePath();
    fillDielectric();
  } else if (instrument === "concave_lens") {
    const { H, R, te, tc } = getLensMetrics("concave_lens", size, curvature);
    const aMax = Math.asin(Math.min(0.95, H / R));
    ctx.beginPath();
    ctx.arc(-tc / 2 - R, 0, R, -aMax, aMax);
    ctx.lineTo(te / 2, H);
    ctx.arc(tc / 2 + R, 0, R, Math.PI - aMax, Math.PI + aMax);
    ctx.closePath();
    fillDielectric();
  } else if (instrument === "glass_block") {
    const hw = 78 * size;
    const hh = 128 * size;
    ctx.beginPath();
    ctx.rect(-hw, -hh, hw * 2, hh * 2);
    fillDielectric();
  } else if (instrument === "glass_prism") {
    const pts = getPrismVertices(size, material);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();
    fillDielectric();
  } else if (instrument === "water_droplet") {
    const R = 125 * size;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.08, 0, 0, R);
    grad.addColorStop(0, "rgba(49, 177, 188, 0.38)");
    grad.addColorStop(0.7, "rgba(25, 129, 177, 0.22)");
    grad.addColorStop(1, "rgba(53, 81, 146, 0.42)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#31B1BC";
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, R - 8, Math.PI * 1.12, Math.PI * 1.42);
    ctx.stroke();
  }

  ctx.restore();
}

export default function OpticalCanvas({ canvasRef, simState, onUpdateState, onEmitTelemetry }) {
  const dragRef = useRef(null);
  const bgCacheRef = useRef({ canvas: null, key: "" });
  const lastTelemetryTimeRef = useRef(0);
  const viewCenterRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });

    const rafId = requestAnimationFrame(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);

      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      const cx = w * 0.5;
      const cy = h * 0.5;
      viewCenterRef.current = { x: cx, y: cy };

      const instPos = { x: cx, y: cy };
      const sourcePos = {
        x: cx + simState.sourceOffset.x,
        y: cy + simState.sourceOffset.y,
      };

      const trace = traceOpticalBench({
        instrument: simState.instrument,
        instPos,
        instAngleDeg: simState.instAngle,
        size: simState.size,
        curvature: simState.curvature,
        materialId: simState.material,
        sourceType: simState.source,
        sourcePos,
        beamAngleDeg: simState.beamAngle,
        parallelBeam: simState.parallelBeam,
        showPartialReflections: simState.showPartialReflections,
        showVirtualRays: simState.showVirtualRays,
        scatteringEnabled: simState.scatteringEnabled,
      });

      const now = performance.now();
      if (now - lastTelemetryTimeRef.current > 28) {
        lastTelemetryTimeRef.current = now;
        const p = trace.primaryTelemetry;
        const f = trace.focalLength;
        const items = [
          { label: "θi", value: p ? `${p.thetaI.toFixed(1)}°` : "—", accent: "white" },
          {
            label: p?.tir ? "TIR" : p?.thetaT !== null && p ? "θt" : "θr",
            value: !p
              ? "—"
              : p.tir
                ? `${p.thetaR.toFixed(1)}° (100% R)`
                : p.thetaT !== null
                  ? `${p.thetaT.toFixed(1)}°`
                  : `${p.thetaR.toFixed(1)}°`,
            accent: p?.tir ? "emerald" : "white",
          },
          {
            label: "R/T",
            value: p ? `${(p.reflectance * 100).toFixed(1)}% / ${(p.transmittance * 100).toFixed(1)}%` : "—",
            accent: "white",
          },
        ];
        if (p?.criticalAngle !== null && p?.criticalAngle !== undefined) {
          items.push({ label: "θc", value: `${p.criticalAngle.toFixed(1)}°`, accent: "emerald" });
        }
        if (f !== null && Number.isFinite(f)) {
          items.push({ label: "f", value: `${(f / 100).toFixed(2)} u`, accent: "emerald", divider: true });
        }
        onEmitTelemetry(items);
      }

      const cacheKey = `${pw}x${ph}|${simState.instrument}|${simState.size}|${simState.curvature}|${simState.instAngle}|${simState.material}`;
      if (bgCacheRef.current.key !== cacheKey) {
        if (!bgCacheRef.current.canvas) {
          bgCacheRef.current.canvas = document.createElement("canvas");
        }
        const off = bgCacheRef.current.canvas;
        off.width = pw;
        off.height = ph;
        const offCtx = off.getContext("2d", { alpha: false });
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawStaticScene(offCtx, w, h, cx, cy, simState, trace.focalX);
        bgCacheRef.current.key = cacheKey;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(bgCacheRef.current.canvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (simState.showVirtualRays && trace.virtualSegments.length > 0) {
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.48;
        for (const seg of trace.virtualSegments) {
          ctx.strokeStyle = seg.color;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Solid gap-free rainbow ribbons
      const spectrumGroups = new Map();
      for (const seg of trace.segments) {
        if (seg.isSpectrumRay) {
          let arr = spectrumGroups.get(seg.groupKey);
          if (!arr) {
            arr = [];
            spectrumGroups.set(seg.groupKey, arr);
          }
          arr.push(seg);
        }
      }

      if (spectrumGroups.size > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const group of spectrumGroups.values()) {
          if (group.length < 2) continue;
          group.sort((a, b) => a.wlIndex - b.wlIndex);
          for (let i = 0; i < group.length - 1; i++) {
            const a = group[i];
            const b = group[i + 1];
            if (b.wlIndex !== a.wlIndex + 1) continue;
            if (Math.hypot(a.x1 - b.x1, a.y1 - b.y1) > 90) continue;
            if (a.dx * b.dx + a.dy * b.dy < 0.85) continue;

            const ribbonAlpha = Math.min(0.88, Math.max(0.45, Math.pow(a.intensity, 0.35) * 0.78));
            ctx.globalAlpha = ribbonAlpha;
            ctx.fillStyle = wavelengthToRGB((a.nm + b.nm) * 0.5);
            ctx.beginPath();
            ctx.moveTo(a.x1, a.y1);
            ctx.lineTo(a.x2, a.y2);
            ctx.lineTo(b.x2, b.y2);
            ctx.lineTo(b.x1, b.y1);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Crisp laser & spectral core rays
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const seg of trace.segments) {
        const isSpectrum = seg.isSpectrumRay;
        const alpha = isSpectrum
          ? Math.min(0.95, Math.max(0.42, Math.pow(seg.intensity, 0.35) * 0.82))
          : Math.min(1, Math.max(0.18, Math.pow(seg.intensity, 0.48)));

        const strokeColor = seg.isWhite ? "#FFFFFF" : seg.color;

        if (simState.scatteringEnabled || !isSpectrum) {
          ctx.globalAlpha = simState.scatteringEnabled
            ? Math.min(0.42, alpha * (0.28 + 0.14 * seg.rayleighScatter))
            : alpha * 0.4;
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = simState.scatteringEnabled ? 12 + seg.rayleighScatter * 3 : 6.5;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isSpectrum ? 3.0 : seg.depth === 0 ? 2.6 : 2.0;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }
      ctx.restore();

      // Surface normals & Snell angle arc
      if (simState.showNormals && trace.interactions.length > 0) {
        ctx.save();
        for (let i = 0; i < Math.min(6, trace.interactions.length); i++) {
          const hit = trace.interactions[i];
          ctx.strokeStyle = hit.tir ? "#2FBC61" : "rgba(49, 177, 188, 0.78)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(hit.x - hit.nx * 36, hit.y - hit.ny * 36);
          ctx.lineTo(hit.x + hit.nx * 36, hit.y + hit.ny * 36);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = hit.tir ? "#2FBC61" : "#31B1BC";
          ctx.beginPath();
          ctx.arc(hit.x, hit.y, 3.5, 0, Math.PI * 2);
          ctx.fill();

          if (i === 0 && hit.inX !== undefined) {
            const normAngle = Math.atan2(hit.ny, hit.nx);
            const inAngle = Math.atan2(-hit.inY, -hit.inX);
            ctx.strokeStyle = "rgba(49, 177, 188, 0.85)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            const diff = ((inAngle - normAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            ctx.arc(hit.x, hit.y, 22, normAngle, normAngle + diff, diff < 0);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Emitter handle
      ctx.save();
      ctx.translate(sourcePos.x, sourcePos.y);
      ctx.rotate((simState.beamAngle * Math.PI) / 180);

      ctx.fillStyle = "rgba(53, 81, 146, 0.55)";
      ctx.strokeStyle = "#31B1BC";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -15, 36, 30, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle =
        simState.source === "sunlight"
          ? "#FFFFFF"
          : simState.source === "laser_green"
            ? "#2FBC61"
            : "#FF3B30";
      ctx.beginPath();
      ctx.arc(12, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(49, 177, 188, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-6, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    return () => cancelAnimationFrame(rafId);
  }, [simState, canvasRef, onEmitTelemetry]);

  const getPointerWorld = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    const pt = getPointerWorld(e);
    const { x: cx, y: cy } = viewCenterRef.current;
    const srcX = cx + simState.sourceOffset.x;
    const srcY = cy + simState.sourceOffset.y;

    if (Math.hypot(pt.x - srcX, pt.y - srcY) < 52) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        startX: pt.x,
        startY: pt.y,
        origOffset: { ...simState.sourceOffset },
      };
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const pt = getPointerWorld(e);
    onUpdateState({
      sourceOffset: {
        x: dragRef.current.origOffset.x + (pt.x - dragRef.current.startX),
        y: dragRef.current.origOffset.y + (pt.y - dragRef.current.startY),
      },
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const pt = getPointerWorld(touch);
      const { x: cx, y: cy } = viewCenterRef.current;
      const srcX = cx + simState.sourceOffset.x;
      const srcY = cy + simState.sourceOffset.y;

      if (Math.hypot(pt.x - srcX, pt.y - srcY) < 52) {
        dragRef.current = {
          startX: pt.x,
          startY: pt.y,
          origOffset: { ...simState.sourceOffset },
        };
        e.preventDefault();
      }
    }
  };

  const handleTouchMove = (e) => {
    if (!dragRef.current || e.touches.length !== 1) return;
    const pt = getPointerWorld(e.touches[0]);
    onUpdateState({
      sourceOffset: {
        x: dragRef.current.origOffset.x + (pt.x - dragRef.current.startX),
        y: dragRef.current.origOffset.y + (pt.y - dragRef.current.startY),
      },
    });
    e.preventDefault();
  };

  const handleTouchEnd = () => {
    dragRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{ touchAction: "manipulation" }}
      className="block w-full h-full cursor-crosshair"
    />
  );
}