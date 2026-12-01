export const QUIZ_QUESTIONS = [
  // Photoelectric Effect
  {
    id: 1,
    topic: "Photoelectric Effect",
    question: "What determines whether electrons are ejected from a metal surface in the photoelectric effect?",
    options: [
      "Light intensity",
      "Light frequency",
      "Exposure time",
      "Surface area of the metal",
    ],
    correctIndex: 1,
    explanation:
      "Electrons are only emitted if the incident photon frequency exceeds the metal's threshold frequency, regardless of intensity.",
  },
  {
    id: 2,
    topic: "Photoelectric Effect",
    question: "If you increase the intensity of light that is already above the threshold frequency, what happens?",
    options: [
      "More electrons are emitted per second",
      "Each emitted electron gains higher maximum kinetic energy",
      "The work function of the metal decreases",
      "Electron emission stops",
    ],
    correctIndex: 0,
    explanation:
      "Higher intensity means more photons per second, increasing the number of ejected electrons (photocurrent) without raising their maximum kinetic energy.",
  },
  {
    id: 3,
    topic: "Photoelectric Effect",
    question: "What does the work function (φ) of a metal represent?",
    options: [
      "The maximum kinetic energy of an emitted electron",
      "The minimum energy needed to remove an electron from the metal surface",
      "The total energy of the incoming light beam",
      "The speed of the ejected electrons",
    ],
    correctIndex: 1,
    explanation:
      "An electron needs at least energy φ to escape the metal; any leftover photon energy becomes kinetic energy.",
  },

  // Blackbody Radiation
  {
    id: 4,
    topic: "Blackbody Radiation",
    question: "According to Wien's displacement law, what happens to the peak wavelength of a blackbody's radiation as its temperature increases?",
    options: [
      "It shifts to shorter wavelengths (bluer)",
      "It shifts to longer wavelengths (redder)",
      "It stays constant",
      "It drops to zero",
    ],
    correctIndex: 0,
    explanation:
      "Peak wavelength is inversely proportional to temperature, so hotter objects peak at shorter wavelengths.",
  },
  {
    id: 5,
    topic: "Blackbody Radiation",
    question: 'What was the "ultraviolet catastrophe" in classical physics?',
    options: [
      "Classical theory predicted infinite radiated energy at short wavelengths",
      "Blackbodies could not emit visible light",
      "Ultraviolet light destroyed blackbody cavities",
      "Total radiated power decreased as temperature rose",
    ],
    correctIndex: 0,
    explanation:
      "The classical Rayleigh–Jeans law predicted energy density would diverge to infinity at high frequencies, contradicting experiments.",
  },
  {
    id: 6,
    topic: "Blackbody Radiation",
    question: "How did Max Planck resolve the blackbody radiation problem?",
    options: [
      "By assuming light travels faster at higher temperatures",
      "By proposing that energy is emitted and absorbed in discrete packets (quanta)",
      "By proving blackbodies only reflect infrared light",
      "By removing temperature from the radiation formula",
    ],
    correctIndex: 1,
    explanation:
      "Quantizing oscillator energy in multiples of hf suppressed high-frequency modes and matched experimental spectra.",
  },

  // Optics
  {
    id: 7,
    topic: "Optics",
    question: "When a ray of light travels from air into glass (higher refractive index) at an angle, how does it bend?",
    options: [
      "Away from the normal",
      "Toward the normal",
      "It does not bend",
      "Straight back into the air",
    ],
    correctIndex: 1,
    explanation:
      "Entering a medium with a higher refractive index slows light down and bends it toward the normal (Snell's law).",
  },
  {
    id: 8,
    topic: "Optics",
    question: "Which condition is required for total internal reflection to occur?",
    options: [
      "Light moves from a lower to a higher refractive index at any angle",
      "Light moves from a higher to a lower refractive index at an angle greater than the critical angle",
      "Light hits a mirror at 90 degrees",
      "Light passes through a concave lens",
    ],
    correctIndex: 1,
    explanation:
      "Total internal reflection only happens when light tries to exit a denser optical medium into a less dense one past the critical angle.",
  },
  {
    id: 9,
    topic: "Optics",
    question: "A convex (converging) lens forms a virtual, upright, and magnified image when the object is placed:",
    options: [
      "Beyond twice the focal length",
      "At twice the focal length",
      "Between the focal point and the lens",
      "At infinity",
    ],
    correctIndex: 2,
    explanation:
      "Placing an object inside the focal length produces a virtual, upright, enlarged image—the principle behind a magnifying glass.",
  },

  // Double-Slit Experiment
  {
    id: 10,
    topic: "Double-Slit Experiment",
    question: "What causes the alternating bright and dark bands (fringes) on the screen in Young's double-slit experiment?",
    options: [
      "Refraction of light through the screen",
      "Constructive and destructive interference of light waves",
      "Absorption of photons by the air",
      "Magnetic deflection of light",
    ],
    correctIndex: 1,
    explanation:
      "Waves from the two slits arrive in phase for bright fringes and out of phase for dark fringes.",
  },
  {
    id: 11,
    topic: "Double-Slit Experiment",
    question: "If you decrease the distance between the two slits while keeping wavelength and screen distance constant, what happens to the fringe spacing?",
    options: [
      "The fringes move farther apart",
      "The fringes move closer together",
      "The pattern disappears completely",
      "The fringe spacing stays the same",
    ],
    correctIndex: 0,
    explanation:
      "Fringe spacing is inversely proportional to slit separation, so closer slits spread the fringes farther apart.",
  },
  {
    id: 12,
    topic: "Double-Slit Experiment",
    question: "What happens if you send single photons or electrons through the double slits one at a time, without detecting which slit they pass through?",
    options: [
      "They form two simple bands directly behind the slits",
      "They scatter randomly with no pattern",
      "An interference pattern gradually builds up over time",
      "None of them reach the screen",
    ],
    correctIndex: 2,
    explanation:
      "Each particle lands as a single dot, yet over many detections the hits accumulate into a wave-like interference pattern.",
  },
];