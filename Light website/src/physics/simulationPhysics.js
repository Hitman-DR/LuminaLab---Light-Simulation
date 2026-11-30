// ============================================================================
// CIE 1931 2° Colorimetry (Wyman, Sloan, Shirley) for True Blackbody RGB
// ============================================================================
function cieX(nm) {
  const t1 = (nm - 442.0) * (nm < 442.0 ? 0.0624 : 0.0374);
  const t2 = (nm - 599.8) * (nm < 599.8 ? 0.0264 : 0.0323);
  const t3 = (nm - 501.1) * (nm < 501.1 ? 0.049 : 0.0382);
  return 0.362 * Math.exp(-0.5 * t1 * t1) + 1.056 * Math.exp(-0.5 * t2 * t2) - 0.065 * Math.exp(-0.5 * t3 * t3);
}

function cieY(nm) {
  const t1 = (nm - 568.8) * (nm < 568.8 ? 0.0213 : 0.0247);
  const t2 = (nm - 530.9) * (nm < 530.9 ? 0.0613 : 0.0322);
  return 0.821 * Math.exp(-0.5 * t1 * t1) + 0.286 * Math.exp(-0.5 * t2 * t2);
}

function cieZ(nm) {
  const t1 = (nm - 437.0) * (nm < 437.0 ? 0.0845 : 0.0278);
  const t2 = (nm - 459.0) * (nm < 459.0 ? 0.0385 : 0.0725);
  return 1.217 * Math.exp(-0.5 * t1 * t1) + 0.681 * Math.exp(-0.5 * t2 * t2);
}

function xyzToSrgbBytes(X, Y, Z, exposure = 1.0) {
  const r = (3.2406 * X - 1.5372 * Y - 0.4986 * Z) * exposure;
  const g = (-0.9689 * X + 1.8758 * Y + 0.0415 * Z) * exposure;
  const b = (0.0557 * X - 0.204 * Y + 1.057 * Z) * exposure;
  const compand = (c) => {
    const cl = Math.max(0, Math.min(1, c));
    return cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
  };
  return [
    Math.round(compand(r) * 255),
    Math.round(compand(g) * 255),
    Math.round(compand(b) * 255),
  ];
}

// ============================================================================
// 1. BLACKBODY RADIATION (Planck's Law, Wien's Law, Stefan-Boltzmann, Rayleigh-Jeans)
// ============================================================================
const C1 = 1.19104297e29;
const C2 = 1.43877688e7;
const SIGMA = 5.6703744e-8;

export function planckRadiance(nm, tempK) {
  const x = C2 / (nm * tempK);
  if (x > 100) return 0;
  return C1 / (Math.pow(nm, 5) * (Math.exp(x) - 1));
}

export function rayleighJeansRadiance(nm, tempK) {
  return C1 / (Math.pow(nm, 4) * (C2 / tempK));
}

export function wienPeakNm(tempK) {
  return 2897771.955 / tempK;
}

export function stefanBoltzmannMW(tempK) {
  return (SIGMA * Math.pow(tempK, 4)) / 1e6;
}

export function blackbodyColorRGB(tempK) {
  let X = 0, Y = 0, Z = 0, maxI = 1e-30;
  const samples = [];
  for (let nm = 380; nm <= 740; nm += 10) {
    const B = planckRadiance(nm, tempK);
    if (B > maxI) maxI = B;
    samples.push([nm, B]);
  }
  for (const [nm, B] of samples) {
    const normB = B / maxI;
    X += normB * cieX(nm);
    Y += normB * cieY(nm);
    Z += normB * cieZ(nm);
  }
  const maxXYZ = Math.max(X, Y, Z, 1e-6);
  const [r, g, b] = xyzToSrgbBytes(X / maxXYZ, Y / maxXYZ, Z / maxXYZ, 1.05);
  return { r, g, b, css: `rgb(${r}, ${g}, ${b})` };
}

// ============================================================================
// 2. PHOTOELECTRIC EFFECT (Einstein + Fowler Yield: Cs > Na > Zn > Cu)
// ============================================================================
export const HC_EV_NM = 1239.8419;

export const PHOTO_METALS = {
  cs: { id: "cs", label: "Cesium", symbol: "Cs", phiEv: 2.14, qeBase: 1.00, color: "#d4b46a" },
  na: { id: "na", label: "Sodium", symbol: "Na", phiEv: 2.28, qeBase: 0.74, color: "#cbd5e1" },
  zn: { id: "zn", label: "Zinc", symbol: "Zn", phiEv: 4.30, qeBase: 0.48, color: "#64748b" },
  cu: { id: "cu", label: "Copper", symbol: "Cu", phiEv: 4.70, qeBase: 0.30, color: "#b87333" },
};

export function computePhotoelectric({ lambdaNm, metalId, intensityPct, voltageV }) {
  const metal = PHOTO_METALS[metalId] || PHOTO_METALS.cs;
  const photonEv = HC_EV_NM / lambdaNm;
  const thresholdNm = HC_EV_NM / metal.phiEv;
  const kMaxEv = Math.max(0, photonEv - metal.phiEv);
  const stoppingV = kMaxEv;

  // Fowler-DuBridge yield: scales with excess energy (Eγ - φ) & metal QE (Cs > Na > Zn > Cu)
  const excessYield = kMaxEv > 0 ? Math.min(1.0, 0.25 + 0.75 * Math.pow(kMaxEv / 3.0, 0.65)) : 0;
  const iSat = (intensityPct / 100) * 5.2 * metal.qeBase * excessYield;

  let currentMa = 0;
  if (kMaxEv > 0) {
    if (voltageV >= 0) {
      currentMa = iSat;
    } else if (voltageV > -stoppingV) {
      currentMa = iSat * (1 + voltageV / stoppingV);
    }
  }

  return {
    metal,
    photonEv,
    thresholdNm,
    kMaxEv,
    stoppingV,
    iSat,
    currentMa,
    emits: kMaxEv > 0,
  };
}

// ============================================================================
// 3. DOUBLE SLIT EXPERIMENT (Young's Interference + Fraunhofer Envelope)
// ============================================================================
export function doubleSlitIntensity(sinTheta, lambdaNm, slitWidthUm, slitSepUm, whichWayDetector = false) {
  const lambdaUm = lambdaNm / 1000;
  const beta = (Math.PI * slitWidthUm * sinTheta) / lambdaUm;
  const singleSlit = Math.abs(beta) < 1e-6 ? 1 : (Math.sin(beta) / beta) ** 2;

  if (whichWayDetector) return singleSlit;

  const delta = (Math.PI * slitSepUm * sinTheta) / lambdaUm;
  return singleSlit * Math.cos(delta) ** 2;
}