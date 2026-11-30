import React, { useEffect, useRef } from "react";
import { wavelengthToRGB } from "../physics/dispersion.js";
import {
  blackbodyColorRGB,
  computePhotoelectric,
  doubleSlitIntensity,
  planckRadiance,
  rayleighJeansRadiance,
  stefanBoltzmannMW,
  wienPeakNm,
} from "../physics/simulationPhysics.js";

function drawLabGrid(ctx, w, h) {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.45, h * 0.5, 20, w * 0.45, h * 0.5, Math.max(w, h) * 0.62);
  glow.addColorStop(0, "rgba(25, 129, 177, 0.20)");
  glow.addColorStop(0.5, "rgba(53, 81, 146, 0.11)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(53, 81, 146, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = (w * 0.5) % 80; x < w; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = (h * 0.5) % 80; y < h; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
}

export default function PhysicsLabCanvas({ canvasRef, activePage, params, onEmitTelemetry }) {
  const timeRef = useRef(0);
  const electronsRef = useRef([]);
  const photonHitsRef = useRef([]);
  const lastTelRef = useRef(0);
  const prevDsKeyRef = useRef("");

  useEffect(() => {
    electronsRef.current = [];
    photonHitsRef.current = [];
  }, [activePage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    let rafId;
    let lastTs = performance.now();

    const frame = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      timeRef.current += dt;
      const t = timeRef.current;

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

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawLabGrid(ctx, w, h);

      const emitTel = (items) => {
        if (ts - lastTelRef.current > 45) {
          lastTelRef.current = ts;
          onEmitTelemetry(items);
        }
      };

      // ================================================================
      // 1. BLACKBODY RADIATION (SCALED UP)
      // ================================================================
      if (activePage === "blackbody") {
        const { bbTemp, bbShowClassical } = params;
        const star = blackbodyColorRGB(bbTemp);

        const starX = w >= 900 ? w * 0.16 : w * 0.22;
        const starY = h * 0.5;
        const starR = Math.min(112, w * 0.11, h * 0.19);

        const corona = ctx.createRadialGradient(starX, starY, starR * 0.35, starX, starY, starR * 2.6);
        corona.addColorStop(0, star.css);
        corona.addColorStop(0.45, `rgba(${star.r}, ${star.g}, ${star.b}, 0.38)`);
        corona.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(starX, starY, starR * 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = star.css;
        ctx.beginPath();
        ctx.arc(starX, starY, starR, 0, Math.PI * 2);
        ctx.fill();

        // Larger Planck Spectrum Graph
        const gx = w >= 900 ? w * 0.30 : w * 0.36;
        const gw = Math.min(w * 0.44, 640);
        const gh = Math.min(h * 0.56, 420);
        const gy = h * 0.5 + gh * 0.44;
        const minNm = 150;
        const maxNm = 2200;

        // Visible Rainbow Window (380-740 nm)
        const visX1 = gx + ((380 - minNm) / (maxNm - minNm)) * gw;
        const visX2 = gx + ((740 - minNm) / (maxNm - minNm)) * gw;
        const steps = 32;
        for (let i = 0; i < steps; i++) {
          const n1 = 380 + (i / steps) * 360;
          const x1 = visX1 + (i / steps) * (visX2 - visX1);
          ctx.fillStyle = wavelengthToRGB(n1);
          ctx.globalAlpha = 0.25;
          ctx.fillRect(x1, gy - gh, (visX2 - visX1) / steps + 1, gh);
        }
        ctx.globalAlpha = 1;

        ctx.strokeStyle = "rgba(49, 177, 188, 0.5)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(gx, gy - gh);
        ctx.lineTo(gx, gy);
        ctx.lineTo(gx + gw, gy);
        ctx.stroke();

        const peakNm = wienPeakNm(bbTemp);
        const peakB = planckRadiance(peakNm, bbTemp);

        if (bbShowClassical) {
          ctx.save();
          ctx.strokeStyle = "#FF3B30";
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i <= 150; i++) {
            const nm = minNm + (i / 150) * (maxNm - minNm);
            const val = rayleighJeansRadiance(nm, bbTemp) / peakB;
            const px = gx + (i / 150) * gw;
            const py = gy - Math.min(1.06, val) * (gh * 0.9);
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        }

        ctx.strokeStyle = star.css;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const nm = minNm + (i / 180) * (maxNm - minNm);
          const val = planckRadiance(nm, bbTemp) / peakB;
          const px = gx + (i / 180) * gw;
          const py = gy - val * (gh * 0.9);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Wien Peak Pin + Drop Line
        if (peakNm >= minNm && peakNm <= maxNm) {
          const px = gx + ((peakNm - minNm) / (maxNm - minNm)) * gw;
          const py = gy - gh * 0.9;
          ctx.save();
          ctx.strokeStyle = "rgba(47, 188, 97, 0.5)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, gy);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = "#2FBC61";
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = "600 12px 'Google Sans', sans-serif";
        ctx.fillStyle = "#058aff";
        ctx.textAlign = "center";
        for (const tickNm of [400, 750, 1200, 1800]) {
          const tx = gx + ((tickNm - minNm) / (maxNm - minNm)) * gw;
          ctx.fillText(`${tickNm}nm`, tx, gy + 20);
        }

        emitTel([
          { label: "T", value: `${bbTemp} K`, accent: "white" },
          { label: "λpeak", value: `${peakNm.toFixed(0)} nm`, accent: "emerald" },
          { label: "FLUX", value: `${stefanBoltzmannMW(bbTemp).toFixed(2)} MW/m²`, accent: "white" },
        ]);
      }

      // ================================================================
      // 2. PHOTOELECTRIC EFFECT (SCALED UP QUARTZ TUBE + CIRCUIT)
      // ================================================================
      else if (activePage === "photoelectric") {
        const { peLambda, peMetal, peIntensity, peVoltage } = params;
        const res = computePhotoelectric({
          lambdaNm: peLambda,
          metalId: peMetal,
          intensityPct: peIntensity,
          voltageV: peVoltage,
        });

        const cy = h * 0.46;
        const tubeW = Math.min(w * 0.56, 680);
        const tubeH = Math.min(h * 0.44, 290);
        const tubeX = (w >= 900 ? w * 0.40 : w * 0.5) - tubeW * 0.5;
        const tubeY = cy - tubeH * 0.5;
        const cathodeX = tubeX + 56;
        const anodeX = tubeX + tubeW - 56;

        // Quartz Vacuum Tube Shell
        ctx.fillStyle = "rgba(25, 129, 177, 0.09)";
        ctx.strokeStyle = "rgba(49, 177, 188, 0.62)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(tubeX, tubeY, tubeW, tubeH, tubeH * 0.5);
        ctx.fill();
        ctx.stroke();

        // Cathode & Anode Plates
        const plateH = tubeH * 0.62;
        ctx.fillStyle = "#355192";
        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 2.2;
        ctx.fillRect(cathodeX - 14, cy - plateH / 2, 16, plateH);
        ctx.strokeRect(cathodeX - 14, cy - plateH / 2, 16, plateH);

        ctx.fillStyle = peVoltage >= 0 ? "rgba(47, 188, 97, 0.48)" : "rgba(255, 59, 48, 0.45)";
        ctx.fillRect(anodeX, cy - plateH / 2, 14, plateH);
        ctx.strokeRect(anodeX, cy - plateH / 2, 14, plateH);

        // External Circuit Loop with Ammeter & Voltage Bias
        const loopY = tubeY + tubeH + 46;
        ctx.save();
        ctx.strokeStyle = "rgba(53, 81, 146, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cathodeX - 6, cy + plateH / 2);
        ctx.lineTo(cathodeX - 6, loopY);
        ctx.lineTo(anodeX + 7, loopY);
        ctx.lineTo(anodeX + 7, cy + plateH / 2);
        ctx.stroke();

        const midLoopX = (cathodeX + anodeX) * 0.5;
        ctx.fillStyle = "#070f1e";
        ctx.strokeStyle = "#31B1BC";
        ctx.beginPath();
        ctx.arc(midLoopX, loopY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = "700 11px 'Google Sans', sans-serif";
        ctx.fillStyle = res.currentMa > 0 ? "#2FBC61" : "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${res.currentMa.toFixed(1)}mA`, midLoopX, loopY);
        ctx.restore();

        // Incoming Photon Beams hitting Cathode
        const beamCol = peLambda < 380 ? "rgb(175, 95, 255)" : wavelengthToRGB(peLambda);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const photonCount = Math.max(2, Math.round((peIntensity / 100) * 9));
        for (let i = 0; i < photonCount; i++) {
          const phase = ((t * 1.35 + i / photonCount) % 1);
          const targetY = cy + (i - (photonCount - 1) / 2) * (plateH / (photonCount + 1));
          const curX = cathodeX - (1 - phase) * 145;
          const curY = targetY - (1 - phase) * 105;

          ctx.strokeStyle = beamCol;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.8;
          ctx.beginPath();
          ctx.moveTo(curX - 24, curY - 17);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          ctx.fillStyle = beamCol;
          ctx.beginPath();
          ctx.arc(curX, curY, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Spawn & Integrate Ballistic Photoelectrons
        if (res.emits && Math.random() < (peIntensity / 100) * 0.72 && electronsRef.current.length < 56) {
          const kEv = res.kMaxEv * (0.25 + 0.75 * Math.random());
          const v0 = 150 + Math.sqrt(kEv) * 175;
          electronsRef.current.push({
            x: cathodeX + 5,
            y: cy + (Math.random() - 0.5) * (plateH * 0.78),
            vx: v0,
            vy: (Math.random() - 0.5) * 20,
          });
        }

        const nextElectrons = [];
        ctx.fillStyle = "#2FBC61";
        for (const e of electronsRef.current) {
          const ax = peVoltage * 280;
          e.vx += ax * dt;
          e.x += e.vx * dt;
          e.y += e.vy * dt;

          if (e.x >= cathodeX && e.x <= anodeX && e.y > tubeY + 14 && e.y < tubeY + tubeH - 14) {
            ctx.beginPath();
            ctx.arc(e.x, e.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
            nextElectrons.push(e);
          }
        }
        electronsRef.current = nextElectrons;

        ctx.font = "700 12px 'Google Sans', sans-serif";
        ctx.fillStyle = "#058aff";
        ctx.textAlign = "center";
        ctx.fillText(`${res.metal.symbol} (φ = ${res.metal.phiEv.toFixed(2)} eV)`, cathodeX, tubeY - 16);
        ctx.fillText(`V = ${peVoltage >= 0 ? "+" : ""}${peVoltage.toFixed(1)} V`, anodeX, tubeY - 16);

        emitTel([
          { label: "Eγ", value: `${res.photonEv.toFixed(2)} eV`, accent: "white" },
          { label: "φ", value: `${res.metal.phiEv.toFixed(2)} eV`, accent: "white" },
          { label: "Kmax", value: `${res.kMaxEv.toFixed(2)} eV`, accent: res.emits ? "emerald" : "white" },
          { label: "Vs", value: `${res.stoppingV.toFixed(2)} V`, accent: "white" },
          { label: "I", value: `${res.currentMa.toFixed(2)} mA`, accent: res.currentMa > 0 ? "emerald" : "white" },
        ]);
      }

      // ================================================================
      // 3. DOUBLE SLIT EXPERIMENT (SCALED UP + 3D VERTICAL SLIT PLATE)
      // ================================================================
      else if (activePage === "double_slit") {
        const { dsLambda, dsSlitWidth, dsSlitSep, dsScreenDist, dsQuantum, dsWhichWay, dsWhite } = params;

        const dsKey = `${dsLambda}|${dsSlitWidth}|${dsSlitSep}|${dsWhichWay}|${dsWhite}`;
        if (prevDsKeyRef.current !== dsKey) {
          prevDsKeyRef.current = dsKey;
          photonHitsRef.current = [];
        }

        const cy = h * 0.5;
        const barrierX = w >= 900 ? w * 0.22 : w * 0.24;
        const screenX = Math.min(w * 0.62, barrierX + dsScreenDist * 195);
        const halfH = Math.min(h * 0.38, 275);
        const maxAngleRad = 0.085;

        const waveCol = dsWhite ? "rgba(240, 248, 255, 0.55)" : wavelengthToRGB(dsLambda);
        const waveSpacing = (dsLambda / 550) * 24;
        const phaseShift = (t * 64) % waveSpacing;

        // Incoming Plane Wavefronts
        ctx.save();
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.48;
        for (let wx = barrierX - 180 + phaseShift; wx < barrierX - 14; wx += waveSpacing) {
          ctx.beginPath();
          ctx.moveTo(wx, cy - 125);
          ctx.lineTo(wx, cy + 125);
          ctx.stroke();
        }
        ctx.restore();

        // Emerging Circular Wavefronts (behind/in front of plate)
        const pxSep = Math.min(82, Math.max(24, dsSlitSep * 0.95));
        const pxW = Math.max(4, Math.min(16, dsSlitWidth * 0.85));
        const slits = [-pxSep / 2, pxSep / 2];

        ctx.save();
        ctx.beginPath();
        ctx.rect(barrierX, cy - halfH, screenX - barrierX, halfH * 2);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 1.4;
        for (const sOff of slits) {
          for (let r = phaseShift; r < screenX - barrierX + 40; r += waveSpacing) {
            ctx.globalAlpha = Math.max(0.03, 0.28 * (1 - r / (screenX - barrierX + 40)));
            ctx.beginPath();
            ctx.arc(barrierX, cy + sOff, r, -Math.PI * 0.48, Math.PI * 0.48);
            ctx.stroke();
          }
        }
        ctx.restore();

        // 3D-Perspective Slit Barrier Plate (clearly reads as tall vertical SLITS, not holes)
        const plateW = 28;
        const skewY = -16;
        const pLeft = barrierX - plateW * 0.5;
        const pRight = barrierX + plateW * 0.5;

        ctx.save();
        ctx.fillStyle = "rgba(25, 129, 177, 0.25)";
        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pLeft, cy - halfH);
        ctx.lineTo(pRight, cy - halfH + skewY);
        ctx.lineTo(pRight, cy + halfH + skewY);
        ctx.lineTo(pLeft, cy + halfH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Two tall vertical slit cutouts oriented parallel to the plate's perspective
        const slitCutHalfLen = 34;
        for (const sOff of slits) {
          const sy = cy + sOff;
          const cutX1 = barrierX - pxW * 0.5;
          const cutX2 = barrierX + pxW * 0.5;
          const cutSkew = (pxW / plateW) * skewY;

          ctx.fillStyle = "#000000";
          ctx.strokeStyle = waveCol;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cutX1, sy - slitCutHalfLen);
          ctx.lineTo(cutX2, sy - slitCutHalfLen + cutSkew);
          ctx.lineTo(cutX2, sy + slitCutHalfLen + cutSkew);
          ctx.lineTo(cutX1, sy + slitCutHalfLen);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        if (dsWhichWay) {
          ctx.fillStyle = "#FF3B30";
          ctx.beginPath();
          ctx.arc(pRight + 10, cy + slits[0] + skewY * 0.5, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Detector Screen (Quantum Dots or Wave Pattern)
        if (dsQuantum) {
          for (let k = 0; k < 7 && photonHitsRef.current.length < 2200; k++) {
            const frac = Math.random() * 2 - 1;
            const sinTheta = Math.sin(frac * maxAngleRad);
            const nm = dsWhite ? 420 + Math.random() * 250 : dsLambda;
            const prob = doubleSlitIntensity(sinTheta, nm, dsSlitWidth, dsSlitSep, dsWhichWay);
            if (Math.random() < prob) {
              photonHitsRef.current.push({
                x: screenX + (Math.random() - 0.5) * 22,
                y: cy + frac * halfH,
                color: wavelengthToRGB(nm),
              });
            }
          }
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (const hit of photonHitsRef.current) {
            ctx.fillStyle = hit.color;
            ctx.globalAlpha = 0.85;
            ctx.fillRect(hit.x, hit.y, 2.5, 2.5);
          }
          ctx.restore();
        } else {
          const samples = 200;
          const spectrum = dsWhite ? [650, 595, 550, 510, 470, 425] : [dsLambda];
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (let i = 0; i < samples; i++) {
            const frac = (i / (samples - 1)) * 2 - 1;
            const py = cy + frac * halfH;
            const sinTheta = Math.sin(frac * maxAngleRad);
            for (const nm of spectrum) {
              const I = doubleSlitIntensity(sinTheta, nm, dsSlitWidth, dsSlitSep, dsWhichWay);
              if (I < 0.01) continue;
              ctx.fillStyle = wavelengthToRGB(nm);
              ctx.globalAlpha = Math.min(0.95, Math.pow(I, 0.55) * (dsWhite ? 0.5 : 0.95));
              ctx.fillRect(screenX - 11, py - (halfH * 2) / samples / 2, 24, (halfH * 2) / samples + 1);
            }
          }
          ctx.restore();
        }

        // Larger Intensity Profile Curve I(y)
        ctx.save();
        ctx.strokeStyle = dsWhite ? "#31B1BC" : wavelengthToRGB(dsLambda);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const frac = (i / 200) * 2 - 1;
          const py = cy + frac * halfH;
          const sinTheta = Math.sin(frac * maxAngleRad);
          const I = doubleSlitIntensity(sinTheta, dsLambda, dsSlitWidth, dsSlitSep, dsWhichWay);
          const px = screenX + 24 + I * 135;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.strokeStyle = "rgba(53, 81, 146, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(screenX + 22, cy - halfH);
        ctx.lineTo(screenX + 22, cy + halfH);
        ctx.stroke();
        ctx.restore();

        const firstMaxDeg = (Math.asin(Math.min(0.99, (dsLambda / 1000) / dsSlitSep)) * 180) / Math.PI;
        const fringeMm = (dsLambda * 1e-6 * dsScreenDist) / (dsSlitSep * 1e-3);

        emitTel([
          { label: "λ", value: dsWhite ? "White" : `${dsLambda} nm`, accent: "white" },
          { label: "θ₁", value: `${firstMaxDeg.toFixed(2)}°`, accent: "emerald" },
          { label: "Δy", value: `${fringeMm.toFixed(1)} mm`, accent: "white" },
          { label: "MODE", value: dsWhichWay ? "Path Collapsed" : dsQuantum ? "Quantum Dots" : "Wave Fringes", accent: "emerald" },
        ]);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [canvasRef, activePage, params, onEmitTelemetry]);

  return <canvas ref={canvasRef} style={{ touchAction: "none" }} className="block w-full h-full" />;
}