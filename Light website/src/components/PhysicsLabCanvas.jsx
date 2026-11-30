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

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.6);
  glow.addColorStop(0, "rgba(25, 129, 177, 0.18)");
  glow.addColorStop(0.5, "rgba(53, 81, 146, 0.10)");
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

        const starX = w * 0.22;
        const starY = h * 0.5;
        const starR = Math.min(74, w * 0.09);

        const corona = ctx.createRadialGradient(starX, starY, starR * 0.35, starX, starY, starR * 2.5);
        corona.addColorStop(0, star.css);
        corona.addColorStop(0.45, `rgba(${star.r}, ${star.g}, ${star.b}, 0.36)`);
        corona.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(starX, starY, starR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = star.css;
        ctx.beginPath();
        ctx.arc(starX, starY, starR, 0, Math.PI * 2);
        ctx.fill();

        // Planck Curve
        const gx = w * 0.36;
        const gw = Math.min(w * 0.42, 520);
        const gh = Math.min(h * 0.46, 320);
        const gy = h * 0.5 + gh * 0.45;
        const minNm = 150;
        const maxNm = 2200;

        // Visible Rainbow Window (380-740 nm)
        const visX1 = gx + ((380 - minNm) / (maxNm - minNm)) * gw;
        const visX2 = gx + ((740 - minNm) / (maxNm - minNm)) * gw;
        const steps = 28;
        for (let i = 0; i < steps; i++) {
          const n1 = 380 + (i / steps) * 360;
          const x1 = visX1 + (i / steps) * (visX2 - visX1);
          ctx.fillStyle = wavelengthToRGB(n1);
          ctx.globalAlpha = 0.24;
          ctx.fillRect(x1, gy - gh, (visX2 - visX1) / steps + 1, gh);
        }
        ctx.globalAlpha = 1;

        ctx.strokeStyle = "rgba(49, 177, 188, 0.45)";
        ctx.lineWidth = 1.5;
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
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i <= 140; i++) {
            const nm = minNm + (i / 140) * (maxNm - minNm);
            const val = rayleighJeansRadiance(nm, bbTemp) / peakB;
            const px = gx + (i / 140) * gw;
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
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const nm = minNm + (i / 160) * (maxNm - minNm);
          const val = planckRadiance(nm, bbTemp) / peakB;
          const px = gx + (i / 160) * gw;
          const py = gy - val * (gh * 0.9);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        if (peakNm >= minNm && peakNm <= maxNm) {
          const px = gx + ((peakNm - minNm) / (maxNm - minNm)) * gw;
          const py = gy - gh * 0.9;
          ctx.fillStyle = "#2FBC61";
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = "600 10px 'Google Sans', sans-serif";
        ctx.fillStyle = "#058aff";
        ctx.textAlign = "center";
        for (const tickNm of [400, 750, 1200, 1800]) {
          const tx = gx + ((tickNm - minNm) / (maxNm - minNm)) * gw;
          ctx.fillText(`${tickNm}nm`, tx, gy + 16);
        }

        emitTel([
          { label: "T", value: `${bbTemp} K`, accent: "white" },
          { label: "λpeak", value: `${peakNm.toFixed(0)} nm`, accent: "emerald" },
          { label: "FLUX", value: `${stefanBoltzmannMW(bbTemp).toFixed(2)} MW/m²`, accent: "white" },
        ]);
      }

      // ================================================================
      // 2. PHOTOELECTRIC EFFECT (VACUUM TUBE + ELECTRON KINEMATICS)
      // ================================================================
      else if (activePage === "photoelectric") {
        const { peLambda, peMetal, peIntensity, peVoltage } = params;
        const res = computePhotoelectric({
          lambdaNm: peLambda,
          metalId: peMetal,
          intensityPct: peIntensity,
          voltageV: peVoltage,
        });

        const cy = h * 0.5;
        const tubeW = Math.min(w * 0.46, 500);
        const tubeH = 190;
        const tubeX = w * 0.46 - tubeW * 0.5;
        const tubeY = cy - tubeH * 0.5;
        const cathodeX = tubeX + 36;
        const anodeX = tubeX + tubeW - 36;
        const gap = anodeX - cathodeX;

        // Quartz Vacuum Tube Shell
        ctx.fillStyle = "rgba(25, 129, 177, 0.08)";
        ctx.strokeStyle = "rgba(49, 177, 188, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tubeX, tubeY, tubeW, tubeH, 95);
        ctx.fill();
        ctx.stroke();

        // Cathode & Anode Plates
        ctx.fillStyle = "#355192";
        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 2;
        ctx.fillRect(cathodeX - 10, cy - 58, 12, 116);
        ctx.strokeRect(cathodeX - 10, cy - 58, 12, 116);

        ctx.fillStyle = peVoltage >= 0 ? "rgba(47, 188, 97, 0.45)" : "rgba(255, 59, 48, 0.4)";
        ctx.fillRect(anodeX, cy - 58, 10, 116);
        ctx.strokeRect(anodeX, cy - 58, 10, 116);

        // Incoming Photon Beams hitting Cathode (UV visualized as deep electric violet)
        const beamCol = peLambda < 380 ? "rgb(175, 95, 255)" : wavelengthToRGB(peLambda);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const photonCount = Math.max(1, Math.round((peIntensity / 100) * 7));
        for (let i = 0; i < photonCount; i++) {
          const phase = ((t * 1.4 + i / photonCount) % 1);
          const px = tubeX + 20 - (1 - phase) * 140;
          const py = cy - 95 + (1 - phase) * (-50) + (i - photonCount / 2) * 14;
          const targetY = cy + (i - (photonCount - 1) / 2) * 15;
          const curX = cathodeX - (1 - phase) * 110;
          const curY = targetY - (1 - phase) * 75;

          ctx.strokeStyle = beamCol;
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.moveTo(curX - 18, curY - 12);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          ctx.fillStyle = beamCol;
          ctx.beginPath();
          ctx.arc(curX, curY, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Spawn & Integrate Ballistic Photoelectrons
        if (res.emits && Math.random() < (peIntensity / 100) * 0.65 && electronsRef.current.length < 48) {
          // Uniform energy distribution [0.25 * Kmax, Kmax]
          const kEv = res.kMaxEv * (0.25 + 0.75 * Math.random());
          const v0 = 120 + Math.sqrt(kEv) * 145;
          electronsRef.current.push({
            x: cathodeX + 4,
            y: cy + (Math.random() - 0.5) * 86,
            vx: v0,
            vy: (Math.random() - 0.5) * 18,
            kEv,
          });
        }

        const accel = (peVoltage / Math.max(0.2, res.kMaxEv || 1)) * 165;
        const nextElectrons = [];
        ctx.fillStyle = "#2FBC61";
        for (const e of electronsRef.current) {
          // F = qE: positive collector voltage accelerates right, negative voltage decelerates
          const ax = (peVoltage * 240);
          e.vx += ax * dt;
          e.x += e.vx * dt;
          e.y += e.vy * dt;

          if (e.x >= cathodeX && e.x <= anodeX && e.y > tubeY + 12 && e.y < tubeY + tubeH - 12) {
            ctx.beginPath();
            ctx.arc(e.x, e.y, 3.6, 0, Math.PI * 2);
            ctx.fill();
            nextElectrons.push(e);
          }
        }
        electronsRef.current = nextElectrons;

        // Labels
        ctx.font = "700 11px 'Google Sans', sans-serif";
        ctx.fillStyle = "#058aff";
        ctx.textAlign = "center";
        ctx.fillText(`${res.metal.symbol} (φ=${res.metal.phiEv.toFixed(2)}eV)`, cathodeX, tubeY - 12);
        ctx.fillText(`V = ${peVoltage >= 0 ? "+" : ""}${peVoltage.toFixed(1)}V`, anodeX, tubeY - 12);

        emitTel([
          { label: "Eγ", value: `${res.photonEv.toFixed(2)} eV`, accent: "white" },
          { label: "φ", value: `${res.metal.phiEv.toFixed(2)} eV`, accent: "white" },
          { label: "Kmax", value: `${res.kMaxEv.toFixed(2)} eV`, accent: res.emits ? "emerald" : "white" },
          { label: "Vs", value: `${res.stoppingV.toFixed(2)} V`, accent: "white" },
          { label: "I", value: `${res.currentMa.toFixed(2)} mA`, accent: res.currentMa > 0 ? "emerald" : "white" },
        ]);
      }

      // ================================================================
      // 3. DOUBLE SLIT EXPERIMENT (WAVE + QUANTUM SINGLE-PHOTON BUILDUP)
      // ================================================================
      else if (activePage === "double_slit") {
        const { dsLambda, dsSlitWidth, dsSlitSep, dsScreenDist, dsQuantum, dsWhichWay, dsWhite } = params;

        const dsKey = `${dsLambda}|${dsSlitWidth}|${dsSlitSep}|${dsWhichWay}|${dsWhite}`;
        if (prevDsKeyRef.current !== dsKey) {
          prevDsKeyRef.current = dsKey;
          photonHitsRef.current = [];
        }

        const cy = h * 0.5;
        const barrierX = w * 0.25;
        const screenX = Math.min(w * 0.68, barrierX + dsScreenDist * 175);
        const halfH = Math.min(h * 0.34, 210);
        const maxAngleRad = 0.085;

        const waveCol = dsWhite ? "rgba(240, 248, 255, 0.55)" : wavelengthToRGB(dsLambda);
        const waveSpacing = (dsLambda / 550) * 22;
        const phaseShift = (t * 60) % waveSpacing;

        // Incoming wavefronts
        ctx.save();
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.45;
        for (let wx = barrierX - 160 + phaseShift; wx < barrierX - 4; wx += waveSpacing) {
          ctx.beginPath();
          ctx.moveTo(wx, cy - 105);
          ctx.lineTo(wx, cy + 105);
          ctx.stroke();
        }
        ctx.restore();

        // Double-Slit Barrier
        const pxSep = Math.min(58, Math.max(18, dsSlitSep * 0.78));
        const pxW = Math.max(3, Math.min(13, dsSlitWidth * 0.7));
        const slits = [-pxSep / 2, pxSep / 2];

        ctx.strokeStyle = "#31B1BC";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(barrierX, cy - halfH);
        ctx.lineTo(barrierX, cy + slits[0] - pxW / 2);
        ctx.moveTo(barrierX, cy + slits[0] + pxW / 2);
        ctx.lineTo(barrierX, cy + slits[1] - pxW / 2);
        ctx.moveTo(barrierX, cy + slits[1] + pxW / 2);
        ctx.lineTo(barrierX, cy + halfH);
        ctx.stroke();

        // Which-way detector icon
        if (dsWhichWay) {
          ctx.fillStyle = "#FF3B30";
          ctx.beginPath();
          ctx.arc(barrierX + 12, cy + slits[0], 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Emerging Circular Wavefronts
        ctx.save();
        ctx.beginPath();
        ctx.rect(barrierX, cy - halfH, screenX - barrierX, halfH * 2);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 1.25;
        for (const sOff of slits) {
          for (let r = phaseShift; r < screenX - barrierX + 40; r += waveSpacing) {
            ctx.globalAlpha = Math.max(0.03, 0.25 * (1 - r / (screenX - barrierX + 40)));
            ctx.beginPath();
            ctx.arc(barrierX, cy + sOff, r, -Math.PI * 0.48, Math.PI * 0.48);
            ctx.stroke();
          }
        }
        ctx.restore();

        // Detector Screen: either Quantum Single-Photon Build-up OR Continuous Wave Pattern
        if (dsQuantum) {
          // Sample 6 new photons per frame from exact probability distribution I(theta)
          for (let k = 0; k < 6 && photonHitsRef.current.length < 1800; k++) {
            const frac = Math.random() * 2 - 1;
            const sinTheta = Math.sin(frac * maxAngleRad);
            const nm = dsWhite ? 420 + Math.random() * 250 : dsLambda;
            const prob = doubleSlitIntensity(sinTheta, nm, dsSlitWidth, dsSlitSep, dsWhichWay);
            if (Math.random() < prob) {
              photonHitsRef.current.push({
                x: screenX + (Math.random() - 0.5) * 16,
                y: cy + frac * halfH,
                color: wavelengthToRGB(nm),
              });
            }
          }
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (const hit of photonHitsRef.current) {
            ctx.fillStyle = hit.color;
            ctx.globalAlpha = 0.8;
            ctx.fillRect(hit.x, hit.y, 2.2, 2.2);
          }
          ctx.restore();
        } else {
          const samples = 180;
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
              ctx.fillRect(screenX - 8, py - (halfH * 2) / samples / 2, 18, (halfH * 2) / samples + 1);
            }
          }
          ctx.restore();
        }

        // Intensity Envelope Graph I(y)
        ctx.save();
        ctx.strokeStyle = dsWhite ? "#31B1BC" : wavelengthToRGB(dsLambda);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const frac = (i / 180) * 2 - 1;
          const py = cy + frac * halfH;
          const sinTheta = Math.sin(frac * maxAngleRad);
          const I = doubleSlitIntensity(sinTheta, dsLambda, dsSlitWidth, dsSlitSep, dsWhichWay);
          const px = screenX + 20 + I * 95;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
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