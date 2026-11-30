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
      // 1. BLACKBODY RADIATION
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

        const gx = w >= 900 ? w * 0.30 : w * 0.36;
        const gw = Math.min(w * 0.44, 640);
        const gh = Math.min(h * 0.56, 420);
        const gy = h * 0.5 + gh * 0.44;
        const minNm = 150;
        const maxNm = 2200;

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
      // 2. PHOTOELECTRIC EFFECT (COUPLED EXACT KINEMATICS)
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
        const gapPx = anodeX - cathodeX;

        ctx.fillStyle = "rgba(25, 129, 177, 0.09)";
        ctx.strokeStyle = "rgba(49, 177, 188, 0.62)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(tubeX, tubeY, tubeW, tubeH, tubeH * 0.5);
        ctx.fill();
        ctx.stroke();

        const plateH = tubeH * 0.62;
        ctx.fillStyle = peMetal === "cu" ? "#b87333" : "#355192";
        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 2.2;
        ctx.fillRect(cathodeX - 14, cy - plateH / 2, 16, plateH);
        ctx.strokeRect(cathodeX - 14, cy - plateH / 2, 16, plateH);

        ctx.fillStyle = peVoltage >= 0 ? "rgba(47, 188, 97, 0.48)" : "rgba(255, 59, 48, 0.45)";
        ctx.fillRect(anodeX, cy - plateH / 2, 14, plateH);
        ctx.strokeRect(anodeX, cy - plateH / 2, 14, plateH);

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

        // Exact energy-coupled kinematics: v0 = alpha * sqrt(K), a = (alpha^2 * V) / (2 * gapPx)
        const alpha = 240;
        if (res.emits && Math.random() < (peIntensity / 100) * 0.72 && electronsRef.current.length < 56) {
          const kEv = res.kMaxEv * (0.3 + 0.7 * Math.random());
          electronsRef.current.push({
            x: cathodeX + 4,
            y: cy + (Math.random() - 0.5) * (plateH * 0.78),
            vx: alpha * Math.sqrt(kEv),
            vy: (Math.random() - 0.5) * 14,
          });
        }

        const ax = (alpha * alpha * peVoltage) / (2 * gapPx);
        const nextElectrons = [];
        ctx.fillStyle = "#2FBC61";
        for (const e of electronsRef.current) {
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
      // 3. DOUBLE SLIT EXPERIMENT (TRUE MILLIMETER SCREEN + EXACT PATH GEOMETRY)
      // ================================================================
      else if (activePage === "double_slit") {
        const { dsLambda, dsSlitWidth, dsSlitSep, dsScreenDist, dsQuantum, dsWhichWay, dsWhite } = params;

        const dsKey = `${dsLambda}|${dsSlitWidth}|${dsSlitSep}|${dsScreenDist}|${dsWhichWay}|${dsWhite}`;
        if (prevDsKeyRef.current !== dsKey) {
          prevDsKeyRef.current = dsKey;
          photonHitsRef.current = [];
        }

        const cy = h * 0.5;
        const barrierX = w >= 900 ? w * 0.20 : w * 0.22;
        const screenX = Math.min(w * 0.62, barrierX + dsScreenDist * 195);
        const halfH = Math.min(h * 0.38, 270);
        const screenMaxMm = 65; // True physical screen span: -65 mm to +65 mm
        const lMm = dsScreenDist * 1000;

        const waveCol = dsWhite ? "rgba(240, 248, 255, 0.58)" : wavelengthToRGB(dsLambda);
        const waveSpacing = (dsLambda / 550) * 24;
        const phaseShift = (t * 64) % waveSpacing;

        // 1. Incoming Coherent Planar Wavefronts hitting Barrier
        ctx.save();
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.5;
        for (let wx = barrierX - 180 + phaseShift; wx < barrierX - 6; wx += waveSpacing) {
          ctx.beginPath();
          ctx.moveTo(wx, cy - 115);
          ctx.lineTo(wx, cy + 115);
          ctx.stroke();
        }
        ctx.restore();

        // 2. Clean Cross-Sectional Double-Slit Barrier (proportional slit width & spacing)
        const pxSep = Math.min(84, Math.max(26, dsSlitSep * 0.92));
        const pxW = Math.max(4, Math.min(18, dsSlitWidth * 0.9));
        const slits = [-pxSep / 2, pxSep / 2];

        ctx.save();
        ctx.fillStyle = "rgba(25, 129, 177, 0.25)";
        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 2;

        const plateThick = 12;
        const xL = barrierX - plateThick / 2;
        const topSegH = halfH + slits[0] - pxW / 2;
        const midSegY = cy + slits[0] + pxW / 2;
        const midSegH = pxSep - pxW;
        const botSegY = cy + slits[1] + pxW / 2;
        const botSegH = halfH - (slits[1] + pxW / 2);

        for (const [ry, rh] of [
          [cy - halfH, topSegH],
          [midSegY, midSegH],
          [botSegY, botSegH],
        ]) {
          ctx.fillRect(xL, ry, plateThick, rh);
          ctx.strokeRect(xL, ry, plateThick, rh);
        }

        // Glow inside the two slit openings
        ctx.fillStyle = waveCol;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(xL, cy + slits[0] - pxW / 2, plateThick, pxW);
        ctx.fillRect(xL, cy + slits[1] - pxW / 2, plateThick, pxW);
        ctx.globalAlpha = 1;

        if (dsWhichWay) {
          ctx.fillStyle = "#FF3B30";
          ctx.beginPath();
          ctx.arc(barrierX + 14, cy + slits[0], 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "700 10px 'Google Sans', sans-serif";
          ctx.fillText("DETECTOR", barrierX + 46, cy + slits[0] + 3);
        }
        ctx.restore();

        // 3. Exact Far-Field Constructive Path Rays (m = 0, ±1, ±2) OR Incoherent Single-Slit Cone
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        if (dsWhichWay) {
          // Which-Way measurement destroys phase coherence -> smooth non-interfering cone
          const coneGrad = ctx.createLinearGradient(barrierX, cy, screenX, cy);
          coneGrad.addColorStop(0, "rgba(49, 177, 188, 0.28)");
          coneGrad.addColorStop(1, "rgba(49, 177, 188, 0.05)");
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(barrierX, cy + slits[0]);
          ctx.lineTo(screenX, cy - halfH * 0.85);
          ctx.lineTo(screenX, cy + halfH * 0.85);
          ctx.lineTo(barrierX, cy + slits[1]);
          ctx.closePath();
          ctx.fill();
        } else {
          // Draw exact constructive paths Δr = d sinθ = mλ from BOTH slits to each fringe maximum
          const lambdaMm = dsLambda * 1e-6;
          const dMm = dsSlitSep * 1e-3;
          for (let m = -2; m <= 2; m++) {
            const sinTh = (m * lambdaMm) / dMm;
            if (Math.abs(sinTh) >= 0.99) continue;
            const yMm = lMm * Math.tan(Math.asin(sinTh));
            if (Math.abs(yMm) > screenMaxMm) continue;
            const targetY = cy + (yMm / screenMaxMm) * halfH;

            ctx.strokeStyle = dsWhite && m !== 0 ? "rgba(49, 177, 188, 0.45)" : waveCol;
            ctx.globalAlpha = m === 0 ? 0.36 : 0.2;
            ctx.lineWidth = m === 0 ? 1.8 : 1.2;
            for (const sOff of slits) {
              ctx.beginPath();
              ctx.moveTo(barrierX, cy + sOff);
              ctx.lineTo(screenX, targetY);
              ctx.stroke();
            }
          }
        }
        ctx.restore();

        // 4. Physical Millimeter Detector Screen (fringes scale faithfully with L, d, a, λ)
        if (dsQuantum) {
          for (let k = 0; k < 8 && photonHitsRef.current.length < 2400; k++) {
            const frac = Math.random() * 2 - 1;
            const yMm = frac * screenMaxMm;
            const sinTheta = yMm / Math.hypot(yMm, lMm);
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
            ctx.fillRect(hit.x, hit.y, 2.4, 2.4);
          }
          ctx.restore();
        } else {
          const samples = 240;
          const spectrum = dsWhite ? [650, 595, 550, 510, 470, 425] : [dsLambda];
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (let i = 0; i < samples; i++) {
            const frac = (i / (samples - 1)) * 2 - 1;
            const yMm = frac * screenMaxMm;
            const py = cy + frac * halfH;
            const sinTheta = yMm / Math.hypot(yMm, lMm);
            for (const nm of spectrum) {
              const I = doubleSlitIntensity(sinTheta, nm, dsSlitWidth, dsSlitSep, dsWhichWay);
              if (I < 0.008) continue;
              ctx.fillStyle = wavelengthToRGB(nm);
              ctx.globalAlpha = Math.min(0.95, Math.pow(I, 0.55) * (dsWhite ? 0.5 : 0.95));
              ctx.fillRect(screenX - 11, py - (halfH * 2) / samples / 2, 24, (halfH * 2) / samples + 1);
            }
          }
          ctx.restore();
        }

        // 5. Intensity Envelope Curve I(y) + Millimeter Ruler Ticks
        ctx.save();
        ctx.strokeStyle = dsWhite ? "#31B1BC" : wavelengthToRGB(dsLambda);
        ctx.lineWidth = 2.6;
        const specWhite = [650, 595, 550, 510, 470, 425];
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const frac = (i / 220) * 2 - 1;
          const yMm = frac * screenMaxMm;
          const py = cy + frac * halfH;
          const sinTheta = yMm / Math.hypot(yMm, lMm);

          let I = 0;
          if (dsWhite) {
            for (const nm of specWhite) {
              I += doubleSlitIntensity(sinTheta, nm, dsSlitWidth, dsSlitSep, dsWhichWay);
            }
            I /= specWhite.length;
          } else {
            I = doubleSlitIntensity(sinTheta, dsLambda, dsSlitWidth, dsSlitSep, dsWhichWay);
          }

          const px = screenX + 24 + I * 135;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Millimeter axis ticks
        ctx.strokeStyle = "rgba(53, 81, 146, 0.7)";
        ctx.fillStyle = "#058aff";
        ctx.font = "600 10px 'Google Sans', sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(screenX + 22, cy - halfH);
        ctx.lineTo(screenX + 22, cy + halfH);
        ctx.stroke();

        for (const tickMm of [-60, -30, 0, 30, 60]) {
          const ty = cy + (tickMm / screenMaxMm) * halfH;
          ctx.fillText(`${tickMm > 0 ? "+" : ""}${tickMm}mm`, screenX - 16, ty);
        }
        ctx.restore();

        const firstMaxDeg = (Math.asin(Math.min(0.99, (dsLambda / 1000) / dsSlitSep)) * 180) / Math.PI;
        const fringeMm = (dsLambda * 1e-6 * dsScreenDist) / (dsSlitSep * 1e-3);

        emitTel([
          { label: "λ", value: dsWhite ? "White" : `${dsLambda} nm`, accent: "white" },
          { label: "θ₁", value: `${firstMaxDeg.toFixed(2)}°`, accent: "emerald" },
          { label: "Δy", value: `${fringeMm.toFixed(1)} mm`, accent: "white" },
          { label: "L", value: `${dsScreenDist.toFixed(1)} m`, accent: "white" },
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