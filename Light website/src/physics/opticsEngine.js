import { MATERIALS, N_AIR, SUNLIGHT_SPECTRUM, wavelengthToRGB } from "./dispersion.js";

const EPS = 1e-4;
const MAX_WORLD_EXTENT = 3500;

function toLocalPoint(px, py, cx, cy, angleRad) {
  const dx = px - cx;
  const dy = py - cy;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return { x: dx * c + dy * s, y: -dx * s + dy * c };
}

function toLocalVec(vx, vy, angleRad) {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return { x: vx * c + vy * s, y: -vx * s + vy * c };
}

function toWorldPoint(lx, ly, cx, cy, angleRad) {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return { x: cx + lx * c - ly * s, y: cy + lx * s + ly * c };
}

function toWorldVec(lx, ly, angleRad) {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return { x: lx * c - ly * s, y: lx * s + ly * c };
}

function intersectCircle(ox, oy, dx, dy, cx, cy, r) {
  const lx = ox - cx;
  const ly = oy - cy;
  const b = lx * dx + ly * dy;
  const c = lx * lx + ly * ly - r * r;
  const disc = b * b - c;
  if (disc < 0) return [];
  const sd = Math.sqrt(disc);
  return [-b - sd, -b + sd].filter((t) => t > EPS);
}

function intersectSegment(ox, oy, dx, dy, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const denom = dx * vy - dy * vx;
  if (Math.abs(denom) < 1e-9) return null;
  const qx = ax - ox;
  const qy = ay - oy;
  const t = (qx * vy - qy * vx) / denom;
  const u = (qx * dy - qy * dx) / denom;
  if (t > EPS && u >= -1e-5 && u <= 1 + 1e-5) return t;
  return null;
}

export function getLensMetrics(instrument, size, curvatureParam) {
  const H = 120 * size;
  const R = Math.max(H * 1.24, (230 * size) / Math.max(0.55, curvatureParam));
  const s = R - Math.sqrt(Math.max(1, R * R - H * H));
  if (instrument === "convex_lens") {
    const te = 14 * size;
    const tc = te + 2 * s;
    return { H, R, s, te, tc };
  }
  const tc = 24 * size;
  const te = tc + 2 * s;
  return { H, R, s, te, tc };
}

export function getPrismVertices(size, materialId) {
  const r = 148 * size;
  const apexHalf = ((materialId === "diamond" ? 19 : 30) * Math.PI) / 180;
  const top = { x: 0, y: -r * 0.92 };
  const halfBase = r * 1.62 * Math.tan(apexHalf);
  const botY = r * 0.7;
  return [top, { x: halfBase, y: botY }, { x: -halfBase, y: botY }];
}

export function intersectInstrumentLocal(
  ox,
  oy,
  dx,
  dy,
  instrument,
  size,
  curvatureParam = 1.0,
  materialId = "water"
) {
  const hits = [];

  if (instrument === "plane_mirror") {
    const H = 135 * size;
    const t = intersectSegment(ox, oy, dx, dy, 0, -H, 0, H);
    if (t !== null) {
      hits.push({ t, hx: 0, hy: oy + t * dy, nx: -1, ny: 0, kind: "mirror" });
    }
  } else if (instrument === "concave_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvatureParam));
    const cx = -R;
    const minX = -R + Math.sqrt(Math.max(0, R * R - H * H));
    for (const t of intersectCircle(ox, oy, dx, dy, cx, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx >= minX - 1e-3 && hx <= 1e-3) {
        hits.push({ t, hx, hy, nx: (cx - hx) / R, ny: -hy / R, kind: "mirror" });
      }
    }
  } else if (instrument === "convex_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvatureParam));
    const cx = R;
    const maxX = R - Math.sqrt(Math.max(0, R * R - H * H));
    for (const t of intersectCircle(ox, oy, dx, dy, cx, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx <= maxX + 1e-3 && hx >= -1e-3) {
        hits.push({ t, hx, hy, nx: (hx - cx) / R, ny: hy / R, kind: "mirror" });
      }
    }
  } else if (instrument === "convex_lens") {
    const { H, R, te, tc } = getLensMetrics("convex_lens", size, curvatureParam);
    const cxL = -tc / 2 + R;
    const cxR = tc / 2 - R;

    for (const t of intersectCircle(ox, oy, dx, dy, cxL, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx <= -te / 2 + 1e-3) {
        hits.push({ t, hx, hy, nx: (hx - cxL) / R, ny: hy / R, kind: "dielectric" });
      }
    }
    for (const t of intersectCircle(ox, oy, dx, dy, cxR, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx >= te / 2 - 1e-3) {
        hits.push({ t, hx, hy, nx: (hx - cxR) / R, ny: hy / R, kind: "dielectric" });
      }
    }
    const tTop = intersectSegment(ox, oy, dx, dy, -te / 2, -H, te / 2, -H);
    if (tTop !== null) hits.push({ t: tTop, hx: ox + tTop * dx, hy: -H, nx: 0, ny: -1, kind: "dielectric" });
    const tBot = intersectSegment(ox, oy, dx, dy, -te / 2, H, te / 2, H);
    if (tBot !== null) hits.push({ t: tBot, hx: ox + tBot * dx, hy: H, nx: 0, ny: 1, kind: "dielectric" });
  } else if (instrument === "concave_lens") {
    const { H, R, te, tc } = getLensMetrics("concave_lens", size, curvatureParam);
    const cxL = -tc / 2 - R;
    const cxR = tc / 2 + R;

    for (const t of intersectCircle(ox, oy, dx, dy, cxL, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx >= -te / 2 - 1e-3) {
        hits.push({ t, hx, hy, nx: (cxL - hx) / R, ny: -hy / R, kind: "dielectric" });
      }
    }
    for (const t of intersectCircle(ox, oy, dx, dy, cxR, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      if (Math.abs(hy) <= H && hx <= te / 2 + 1e-3) {
        hits.push({ t, hx, hy, nx: (cxR - hx) / R, ny: -hy / R, kind: "dielectric" });
      }
    }
    const tTop = intersectSegment(ox, oy, dx, dy, -te / 2, -H, te / 2, -H);
    if (tTop !== null) hits.push({ t: tTop, hx: ox + tTop * dx, hy: -H, nx: 0, ny: -1, kind: "dielectric" });
    const tBot = intersectSegment(ox, oy, dx, dy, -te / 2, H, te / 2, H);
    if (tBot !== null) hits.push({ t: tBot, hx: ox + tBot * dx, hy: H, nx: 0, ny: 1, kind: "dielectric" });
  } else if (instrument === "glass_block") {
    const hw = 78 * size;
    const hh = 128 * size;
    const edges = [
      [-hw, -hh, hw, -hh, 0, -1],
      [hw, -hh, hw, hh, 1, 0],
      [hw, hh, -hw, hh, 0, 1],
      [-hw, hh, -hw, -hh, -1, 0],
    ];
    for (const [ax, ay, bx, by, nx, ny] of edges) {
      const t = intersectSegment(ox, oy, dx, dy, ax, ay, bx, by);
      if (t !== null) hits.push({ t, hx: ox + t * dx, hy: oy + t * dy, nx, ny, kind: "dielectric" });
    }
  } else if (instrument === "glass_prism") {
    const pts = getPrismVertices(size, materialId);
    for (let i = 0; i < 3; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 3];
      const t = intersectSegment(ox, oy, dx, dy, a.x, a.y, b.x, b.y);
      if (t !== null) {
        const ex = b.x - a.x;
        const ey = b.y - a.y;
        const len = Math.hypot(ex, ey);
        let nx = ey / len;
        let ny = -ex / len;
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        if (nx * mx + ny * my < 0) {
          nx = -nx;
          ny = -ny;
        }
        hits.push({ t, hx: ox + t * dx, hy: oy + t * dy, nx, ny, kind: "dielectric" });
      }
    }
  } else if (instrument === "water_droplet") {
    const R = 125 * size;
    for (const t of intersectCircle(ox, oy, dx, dy, 0, 0, R)) {
      const hx = ox + t * dx;
      const hy = oy + t * dy;
      hits.push({ t, hx, hy, nx: hx / R, ny: hy / R, kind: "dielectric" });
    }
  }

  if (hits.length === 0) return null;
  hits.sort((a, b) => a.t - b.t);
  return hits[0];
}

export function buildInitialRays(sourceType, sourcePos, beamAngleDeg, parallelBeam = false, instrument = "") {
  const rad = (beamAngleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const px = -dy;
  const py = dx;
  const rays = [];

  const pushBeam = (ox, oy, wavelengths, intensity = 1.0, beamIndex = 0) => {
    const isSpectrum = wavelengths.length > 1;
    wavelengths.forEach((nm, wlIndex) => {
      rays.push({
        ox,
        oy,
        dx,
        dy,
        nm,
        intensity,
        isWhite: isSpectrum,
        hideDuplicateWhiteIncident: isSpectrum && wlIndex > 0,
        beamIndex,
        wlIndex,
        pathId: "0",
        depth: 0,
      });
    });
  };

  if (sourceType === "sunlight") {
    if (instrument === "water_droplet" && parallelBeam) {
      [-28, 0, 28].forEach((off, idx) => {
        pushBeam(sourcePos.x + px * off, sourcePos.y + py * off, SUNLIGHT_SPECTRUM, 0.95, idx);
      });
    } else if (parallelBeam) {
      [-48, 0, 48].forEach((off, idx) => {
        pushBeam(sourcePos.x + px * off, sourcePos.y + py * off, SUNLIGHT_SPECTRUM, 0.95, idx);
      });
    } else {
      pushBeam(sourcePos.x, sourcePos.y, SUNLIGHT_SPECTRUM, 1.0, 0);
    }
    return rays;
  }

  const nm = sourceType === "laser_green" ? 532 : 650;
  if (parallelBeam) {
    [-64, -32, 0, 32, 64].forEach((off, idx) => {
      pushBeam(sourcePos.x + px * off, sourcePos.y + py * off, [nm], 0.95, idx);
    });
  } else {
    pushBeam(sourcePos.x, sourcePos.y, [nm], 1.0, 0);
  }
  return rays;
}

export function traceOpticalBench({
  instrument,
  instPos,
  instAngleDeg,
  size,
  curvature,
  materialId,
  sourceType,
  sourcePos,
  beamAngleDeg,
  parallelBeam = false,
  showPartialReflections = true,
  showVirtualRays = true,
  scatteringEnabled = false,
}) {
  const instRad = (instAngleDeg * Math.PI) / 180;
  const effectiveMatId = instrument === "water_droplet" ? "water" : materialId;
  const mat = MATERIALS[effectiveMatId] || MATERIALS.water;

  const queue = buildInitialRays(sourceType, sourcePos, beamAngleDeg, parallelBeam, instrument);
  const segments = [];
  const virtualSegments = [];
  const interactions = [];
  let primaryTelemetry = null;

  const maxDepth = instrument === "water_droplet" ? 4 : 6;

  while (queue.length > 0) {
    const ray = queue.shift();
    if (ray.depth > maxDepth || ray.intensity < 0.005) continue;

    const locO = toLocalPoint(ray.ox, ray.oy, instPos.x, instPos.y, instRad);
    const locD = toLocalVec(ray.dx, ray.dy, instRad);

    const hit = intersectInstrumentLocal(
      locO.x,
      locO.y,
      locD.x,
      locD.y,
      instrument,
      size,
      curvature,
      effectiveMatId
    );

    if (!hit) {
      if (!ray.hideDuplicateWhiteIncident) {
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ray.ox + ray.dx * MAX_WORLD_EXTENT,
          y2: ray.oy + ray.dy * MAX_WORLD_EXTENT,
          dx: ray.dx,
          dy: ray.dy,
          nm: ray.nm,
          color: wavelengthToRGB(ray.nm),
          intensity: ray.intensity,
          isWhite: ray.isWhite,
          depth: ray.depth,
          beamIndex: ray.beamIndex,
          wlIndex: ray.wlIndex,
          groupKey: `${ray.beamIndex}:${ray.pathId}`,
          isSpectrumRay: sourceType === "sunlight" && ray.depth >= 1,
          rayleighScatter: scatteringEnabled ? Math.pow(550 / ray.nm, 4) : 0,
        });
      }

      if (showVirtualRays && ray.depth >= 1 && ray.intensity > 0.2 && !ray.isTIR && !ray.hideDuplicateWhiteIncident) {
        virtualSegments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ray.ox - ray.dx * 750,
          y2: ray.oy - ray.dy * 750,
          color: wavelengthToRGB(ray.nm),
        });
      }
      continue;
    }

    const worldHit = toWorldPoint(hit.hx, hit.hy, instPos.x, instPos.y, instRad);
    const worldNOut = toWorldVec(hit.nx, hit.ny, instRad);

    if (!ray.hideDuplicateWhiteIncident) {
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: worldHit.x,
        y2: worldHit.y,
        dx: ray.dx,
        dy: ray.dy,
        nm: ray.nm,
        color: wavelengthToRGB(ray.nm),
        intensity: ray.intensity,
        isWhite: ray.isWhite,
        depth: ray.depth,
        beamIndex: ray.beamIndex,
        wlIndex: ray.wlIndex,
        groupKey: `${ray.beamIndex}:${ray.pathId}`,
        isSpectrumRay: sourceType === "sunlight" && ray.depth >= 1,
        rayleighScatter: scatteringEnabled ? Math.pow(550 / ray.nm, 4) : 0,
      });
    }

    const dotOut = ray.dx * worldNOut.x + ray.dy * worldNOut.y;
    const entering = dotOut < 0;

    if (hit.kind === "mirror") {
      if (!entering) continue;
      const nx = worldNOut.x;
      const ny = worldNOut.y;
      const cosI = Math.min(1, Math.max(0, -(ray.dx * nx + ray.dy * ny)));
      const thetaI = (Math.acos(cosI) * 180) / Math.PI;
      const rx = ray.dx + 2 * cosI * nx;
      const ry = ray.dy + 2 * cosI * ny;

      if (!ray.hideDuplicateWhiteIncident) {
        interactions.push({
          x: worldHit.x,
          y: worldHit.y,
          nx,
          ny,
          inX: ray.dx,
          inY: ray.dy,
          outX: rx,
          outY: ry,
          thetaI,
          thetaR: thetaI,
          thetaT: null,
          tir: false,
        });
      }

      if (!primaryTelemetry) {
        primaryTelemetry = {
          thetaI,
          thetaR: thetaI,
          thetaT: null,
          n1: N_AIR,
          n2: N_AIR,
          reflectance: 1.0,
          transmittance: 0.0,
          criticalAngle: null,
          tir: false,
          wavelengthNm: ray.nm,
        };
      }

      queue.push({
        ox: worldHit.x + rx * EPS * 4,
        oy: worldHit.y + ry * EPS * 4,
        dx: rx,
        dy: ry,
        nm: ray.nm,
        intensity: ray.intensity * 0.98,
        isWhite: ray.isWhite,
        hideDuplicateWhiteIncident: ray.hideDuplicateWhiteIncident,
        beamIndex: ray.beamIndex,
        wlIndex: ray.wlIndex,
        pathId: ray.pathId + "M",
        depth: ray.depth + 1,
      });
      continue;
    }

    const nMat = mat.getIndex(ray.nm);
    const n1 = entering ? N_AIR : nMat;
    const n2 = entering ? nMat : N_AIR;
    const nx = entering ? worldNOut.x : -worldNOut.x;
    const ny = entering ? worldNOut.y : -worldNOut.y;

    const cosI = Math.min(1, Math.max(0, -(ray.dx * nx + ray.dy * ny)));
    const thetaI = (Math.acos(cosI) * 180) / Math.PI;
    const eta = n1 / n2;
    const sin2T = eta * eta * (1 - cosI * cosI);

    const rx = ray.dx + 2 * cosI * nx;
    const ry = ray.dy + 2 * cosI * ny;
    const criticalAngle = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

    if (sin2T >= 1.0 - 1e-8) {
      if (!ray.hideDuplicateWhiteIncident) {
        interactions.push({
          x: worldHit.x,
          y: worldHit.y,
          nx,
          ny,
          inX: ray.dx,
          inY: ray.dy,
          outX: rx,
          outY: ry,
          thetaI,
          thetaR: thetaI,
          thetaT: null,
          tir: true,
        });
      }
      if (!primaryTelemetry) {
        primaryTelemetry = {
          thetaI,
          thetaR: thetaI,
          thetaT: null,
          n1,
          n2,
          reflectance: 1.0,
          transmittance: 0.0,
          criticalAngle,
          tir: true,
          wavelengthNm: ray.nm,
        };
      }

      queue.push({
        ox: worldHit.x + rx * EPS * 4,
        oy: worldHit.y + ry * EPS * 4,
        dx: rx,
        dy: ry,
        nm: ray.nm,
        intensity: ray.intensity * 0.99,
        isWhite: false,
        isTIR: true,
        hideDuplicateWhiteIncident: false,
        beamIndex: ray.beamIndex,
        wlIndex: ray.wlIndex,
        pathId: ray.pathId + "X",
        depth: ray.depth + 1,
      });
    } else {
      const cosT = Math.sqrt(Math.max(0, 1 - sin2T));
      const thetaT = (Math.acos(Math.min(1, cosT)) * 180) / Math.PI;
      const tx = eta * ray.dx + (eta * cosI - cosT) * nx;
      const ty = eta * ray.dy + (eta * cosI - cosT) * ny;
      const tLen = Math.hypot(tx, ty) || 1;
      const utx = tx / tLen;
      const uty = ty / tLen;

      const rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
      const rp = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);
      const R = 0.5 * (rs * rs + rp * rp);
      const T = 1 - R;

      if (!ray.hideDuplicateWhiteIncident) {
        interactions.push({
          x: worldHit.x,
          y: worldHit.y,
          nx,
          ny,
          inX: ray.dx,
          inY: ray.dy,
          outX: utx,
          outY: uty,
          thetaI,
          thetaR: thetaI,
          thetaT,
          tir: false,
        });
      }
      if (!primaryTelemetry) {
        primaryTelemetry = {
          thetaI,
          thetaR: thetaI,
          thetaT,
          n1,
          n2,
          reflectance: R,
          transmittance: T,
          criticalAngle,
          tir: false,
          wavelengthNm: ray.nm,
        };
      }

      queue.push({
        ox: worldHit.x + utx * EPS * 4,
        oy: worldHit.y + uty * EPS * 4,
        dx: utx,
        dy: uty,
        nm: ray.nm,
        intensity: ray.intensity * T,
        isWhite: false,
        hideDuplicateWhiteIncident: false,
        beamIndex: ray.beamIndex,
        wlIndex: ray.wlIndex,
        pathId: ray.pathId + "T",
        depth: ray.depth + 1,
      });

      if (showPartialReflections || (!entering && instrument === "water_droplet")) {
        const bounceGain = instrument === "water_droplet" && !entering ? Math.max(R, 0.55) : R;
        queue.push({
          ox: worldHit.x + rx * EPS * 4,
          oy: worldHit.y + ry * EPS * 4,
          dx: rx,
          dy: ry,
          nm: ray.nm,
          intensity: ray.intensity * bounceGain,
          isWhite: false,
          hideDuplicateWhiteIncident: false,
          beamIndex: ray.beamIndex,
          wlIndex: ray.wlIndex,
          pathId: ray.pathId + "R",
          depth: ray.depth + 1,
        });
      }
    }
  }

  const nD = mat.nD;
  let focalLength = null;
  let focalX = null;

  if (instrument === "concave_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvature));
    focalLength = -R / 2;
    focalX = -R / 2;
  } else if (instrument === "convex_mirror") {
    const H = 120 * size;
    const R = Math.max(H * 1.24, (230 * size) / Math.max(0.5, curvature));
    focalLength = R / 2;
    focalX = R / 2;
  } else if (instrument === "convex_lens") {
    const { R, tc } = getLensMetrics("convex_lens", size, curvature);
    const invF = (nD - 1) * (2 / R - ((nD - 1) * tc) / (nD * R * R));
    const efl = 1 / invF;
    const principalShift = (efl * (nD - 1) * tc) / (nD * R);
    focalLength = efl;
    focalX = tc / 2 - principalShift + efl;
  } else if (instrument === "concave_lens") {
    const { R, tc } = getLensMetrics("concave_lens", size, curvature);
    const invF = (nD - 1) * (-2 / R - ((nD - 1) * tc) / (nD * R * R));
    const efl = 1 / invF;
    const principalShift = (efl * (nD - 1) * tc) / (nD * -R);
    focalLength = efl;
    focalX = -(tc / 2 - principalShift) + efl;
  }

  return {
    segments,
    virtualSegments,
    interactions,
    primaryTelemetry,
    focalLength,
    focalX,
    effectiveMat: mat,
  };
}