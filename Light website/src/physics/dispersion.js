export const N_AIR = 1.000293;

export const MATERIALS = {
  glass: {
    id: "glass",
    label: "Glass",
    nD: 1.5168,
    abbe: 64.17,
    // Schott N-BK7 optical glass Sellmeier dispersion
    getIndex(lambdaNm) {
      const um2 = (lambdaNm / 1000) ** 2;
      const n2 =
        1 +
        (1.03961212 * um2) / (um2 - 0.00600069867) +
        (0.231792344 * um2) / (um2 - 0.0200179144) +
        (1.01046945 * um2) / (um2 - 103.560653);
      return Math.sqrt(Math.max(1, n2));
    },
  },
  water: {
    id: "water",
    label: "Water",
    nD: 1.333,
    abbe: 55.7,
    getIndex(lambdaNm) {
      const um2 = (lambdaNm / 1000) ** 2;
      return 1.3242 + 0.00304 / um2 + 0.000018 / (um2 * um2);
    },
  },
  diamond: {
    id: "diamond",
    label: "Diamond",
    nD: 2.417,
    abbe: 55.3,
    getIndex(lambdaNm) {
      const um2 = (lambdaNm / 1000) ** 2;
      const n2 = 1 + (0.3306 * um2) / (um2 - 0.175 ** 2) + (4.3356 * um2) / (um2 - 0.106 ** 2);
      return Math.sqrt(Math.max(1, n2));
    },
  },
};

const RGB_CACHE = new Map();

export function wavelengthToRGB(nm) {
  const key = Math.round(nm * 10);
  const cached = RGB_CACHE.get(key);
  if (cached) return cached;

  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 435) {
    r = 0.62 * (1 - (nm - 380) / 55);
    b = 1.0;
  } else if (nm >= 435 && nm < 485) {
    g = (nm - 435) / 50;
    b = 1.0;
  } else if (nm >= 485 && nm < 515) {
    g = 1.0;
    b = 1 - (nm - 485) / 30;
  } else if (nm >= 515 && nm < 575) {
    r = (nm - 515) / 60;
    g = 1.0;
  } else if (nm >= 575 && nm < 630) {
    r = 1.0;
    g = 1 - (nm - 575) / 55;
  } else if (nm >= 630 && nm <= 750) {
    r = 1.0;
    g = 0.05;
  }

  const toByte = (v) => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 0.72));
  const color = `rgb(${toByte(r)}, ${toByte(g)}, ${toByte(b)})`;
  RGB_CACHE.set(key, color);
  return color;
}

export const SUNLIGHT_SPECTRUM = Array.from({ length: 17 }, (_, i) => 675 - i * 16.875);