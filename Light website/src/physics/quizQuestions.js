export const QUIZ_POOLS = {
  optics: [
    {
      q: "With Parallel 5-Ray Beam ON in Convex Lens, what happens to the rays after passing through the lens?",
      options: [
        "They spread outward away from the axis",
        "They converge at the focal point (F₂)",
        "They pass straight through without bending",
        "They reflect back toward the emitter",
      ],
      answer: 1,
      explain: "A biconvex lens bends parallel rays inward so they meet at the green focal marker F₂.",
    },
    {
      q: "What does a Concave Lens do to parallel incoming laser rays?",
      options: [
        "Focuses them to a bright point on the right",
        "Reflects them backward",
        "Spreads them outward (diverges them)",
        "Turns them into white sunlight",
      ],
      answer: 2,
      explain: "A concave lens diverges parallel rays outward, with dashed virtual rays tracing back to F₁.",
    },
    {
      q: "In the Plane Mirror, how does the reflected angle (θr) compare to the incidence angle (θi)?",
      options: [
        "θr is always half of θi",
        "θr is always equal to θi",
        "θr is always 90°",
        "θr depends on the laser color",
      ],
      answer: 1,
      explain: "By the Law of Reflection, the angle of incidence always equals the angle of reflection (θi = θr).",
    },
    {
      q: "In the Concave Mirror preset, where do parallel incoming red rays meet?",
      options: [
        "Behind the mirror",
        "At the real focal point (F) in front of the mirror",
        "They never meet anywhere",
        "Inside the glass backing",
      ],
      answer: 1,
      explain: "A concave mirror reflects parallel rays inward to converge at the real focal point F = R/2.",
    },
    {
      q: "In a Convex Mirror, where do the dashed virtual ray extensions appear to meet?",
      options: [
        "At F behind the mirror",
        "At the emitter aperture",
        "At the top edge of the mirror",
        "Directly on the mirror surface",
      ],
      answer: 0,
      explain: "Convex mirrors diverge real rays outward; extending them backward meets at virtual focus F.",
    },
    {
      q: "In the Newton Prism experiment with Sunlight, which color bends the most toward the bottom?",
      options: ["Red", "Orange", "Green", "Violet"],
      answer: 3,
      explain: "Shorter wavelengths like Violet experience a higher refractive index and bend more sharply than Red.",
    },
    {
      q: "Look at the 42° Rainbow (Raindrop) preset: how does Sunlight create the outgoing rainbow?",
      options: [
        "It bounces only off the outside of the droplet",
        "It refracts in, reflects internally, then refracts out",
        "It passes straight through without bending",
        "It gets absorbed at the center",
      ],
      answer: 1,
      explain: "Sunlight enters the water droplet, reflects off the back inner wall, and refracts out into a rainbow.",
    },
    {
      q: "In the TIR Block preset, what happens when θi inside the crystal exceeds the critical angle (θc)?",
      options: [
        "100% of the beam reflects inside (Total Internal Reflection)",
        "The beam disappears completely",
        "The beam splits into a rainbow",
        "The beam speeds up and exits straight",
      ],
      answer: 0,
      explain: "Above the critical angle θc, light cannot refract out into air and reflects 100% internally.",
    },
    {
      q: "Switching a Convex Lens medium from Glass (n = 1.517) to Diamond (n = 2.417) makes the focal point F₂:",
      options: [
        "Move much closer to the lens (shorter focal length)",
        "Move infinitely far away",
        "Stay in the exact same spot",
        "Disappear completely",
      ],
      answer: 0,
      explain: "A higher refractive index bends light much more strongly, pulling the focal point closer.",
    },
    {
      q: "When Rayleigh Scatter (λ⁻⁴) is switched ON, which part of Sunlight shows the widest scattering halo?",
      options: [
        "Red (longest wavelength)",
        "Yellow",
        "Blue / Violet (shortest wavelengths)",
        "All colors scatter identically",
      ],
      answer: 2,
      explain: "Rayleigh scattering scales as λ⁻⁴, so shorter blue/violet wavelengths scatter far more strongly.",
    },
  ],

  blackbody: [
    {
      q: "As you slide Temperature (T) higher (e.g., 2,000 K → 12,000 K), where does the peak wavelength (λpeak) move?",
      options: [
        "Right, toward longer infrared wavelengths",
        "Left, toward shorter blue/UV wavelengths",
        "It stays fixed at 550 nm",
        "It moves straight downward",
      ],
      answer: 1,
      explain: "Wien's Displacement Law (λpeak ∝ 1/T) shifts the peak left to shorter wavelengths as T rises.",
    },
    {
      q: "At a cool temperature (~1,800 K), what color does the radiating blackbody sphere glow?",
      options: ["Bright blue-white", "Pure green", "Deep red / warm orange", "Violet"],
      answer: 2,
      explain: "Cool blackbodies emit mostly long red and infrared wavelengths, glowing deep red-orange.",
    },
    {
      q: "At very hot temperatures (~12,000 K), what color does the blackbody star appear?",
      options: ["Blue-white", "Dark brown", "Deep red", "Pure yellow"],
      answer: 0,
      explain: "Hot stars emit strongly across blue and UV wavelengths, giving them a crisp blue-white glow.",
    },
    {
      q: "Around 5,800 K (like our Sun), where does the green peak dot (λpeak) sit on the graph?",
      options: [
        "Far outside in the infrared",
        "Inside the visible rainbow spectrum window",
        "Below the horizontal axis",
        "At 2,000 nm",
      ],
      answer: 1,
      explain: "At ~5,800 K, λpeak is ~500 nm—right in the middle of the visible rainbow band.",
    },
    {
      q: "What does the dashed red Rayleigh-Jeans (Classical) curve do on the left side at short wavelengths?",
      options: [
        "Drops smoothly to zero",
        "Shoots upward endlessly (Ultraviolet Catastrophe)",
        "Turns into a flat horizontal line",
        "Matches Planck's curve everywhere",
      ],
      answer: 1,
      explain: "Classical physics predicted infinite UV energy—the famous Ultraviolet Catastrophe.",
    },
    {
      q: "Unlike the dashed red curve, what does Planck's solid curve do at very short UV wavelengths?",
      options: [
        "Explodes to infinity",
        "Curves smoothly back down toward zero",
        "Stays constant",
        "Reflects backward",
      ],
      answer: 1,
      explain: "Energy quantization suppresses high-frequency UV emission, bringing Planck's curve smoothly to zero.",
    },
    {
      q: "Look at the FLUX readout at the bottom-left: when Temperature increases, the total radiated flux:",
      options: [
        "Decreases slowly",
        "Stays unchanged",
        "Increases rapidly (proportional to T⁴)",
        "Drops to zero at 10,000 K",
      ],
      answer: 2,
      explain: "By the Stefan-Boltzmann Law (Flux = σT⁴), raising temperature increases radiated power steeply.",
    },
    {
      q: "What does the shaded rainbow vertical stripe in the Planck graph represent?",
      options: [
        "Radio waves",
        "The visible light spectrum (380–740 nm)",
        "X-rays",
        "Sound waves",
      ],
      answer: 1,
      explain: "Only the narrow 380–740 nm window is visible to the human eye; left is UV, right is infrared.",
    },
    {
      q: "At ~2,500 K, most of the Planck curve lies to the RIGHT of the rainbow band. What radiation is that?",
      options: ["Infrared heat", "Gamma rays", "Ultraviolet", "Blue light"],
      answer: 0,
      explain: "Wavelengths longer than 740 nm are Infrared—why warm glowing objects radiate mostly heat.",
    },
    {
      q: "What does the green dot on top of the Planck curve mark?",
      options: [
        "Zero radiation",
        "Wien's peak wavelength (λpeak)",
        "The Ultraviolet Catastrophe",
        "The freezing point",
      ],
      answer: 1,
      explain: "The green dot tracks λpeak where the blackbody radiates most strongly at that temperature.",
    },
  ],

  photoelectric: [
    {
      q: "Set Wavelength (λ) to 650 nm red light on Copper (Cu): what happens when you boost Light Intensity to 100%?",
      options: [
        "Lots of electrons emit immediately",
        "Zero electrons emit (0.00 mA)",
        "The cathode turns blue",
        "Stopping voltage doubles",
      ],
      answer: 1,
      explain: "If single-photon energy Eγ is below work function φ, even 100% intensity ejects zero electrons.",
    },
    {
      q: "When electrons ARE emitting (e.g., 190 nm UV), what happens when you raise Light Intensity?",
      options: [
        "More electrons emit per second (higher current I)",
        "Fewer electrons emit",
        "Photon energy Eγ doubles",
        "Work function φ increases",
      ],
      answer: 0,
      explain: "Higher light intensity sends more photons per second, increasing the photocurrent I.",
    },
    {
      q: "As you decrease Wavelength (λ) toward shorter UV, what happens to photon energy (Eγ) and Kmax?",
      options: [
        "Both decrease",
        "Both increase",
        "Only current increases",
        "Nothing changes",
      ],
      answer: 1,
      explain: "Shorter wavelength means higher frequency and higher photon energy (Eγ = hc/λ), raising Kmax.",
    },
    {
      q: "Watch the green electrons when you slide Collector Voltage to a strong negative value (e.g., -4.0 V):",
      options: [
        "They speed up toward the anode",
        "They slow down and turn back toward the cathode",
        "They turn red",
        "They freeze permanently in place",
      ],
      answer: 1,
      explain: "A negative collector voltage repels negatively charged electrons, turning them back if |V| > Vs.",
    },
    {
      q: "At what negative Collector Voltage does the photocurrent (I) drop to 0.00 mA?",
      options: [
        "At 0.0 V",
        "At the Stopping Potential (-Vs)",
        "At +5.0 V",
        "It never reaches zero",
      ],
      answer: 1,
      explain: "When the opposing voltage equals Vs = Kmax/e, not even the fastest electrons reach the anode.",
    },
    {
      q: "Switching between Cs, Na, Zn, and Cu at 190 nm UV, which metal produces the highest current & stream density?",
      options: ["Cesium (Cs)", "Sodium (Na)", "Zinc (Zn)", "Copper (Cu)"],
      answer: 3,
      explain: "In this simulation's metal sequence, photocurrent density rises from Cs < Na < Zn < Cu.",
    },
    {
      q: "Which of the four cathode metals has the highest work function (φ = 4.70 eV) shown above the plate?",
      options: ["Cesium (Cs)", "Sodium (Na)", "Zinc (Zn)", "Copper (Cu)"],
      answer: 3,
      explain: "Copper holds its surface electrons most tightly (φ = 4.70 eV), requiring deep UV (< 264 nm).",
    },
    {
      q: "What do the glowing angled beams striking the left cathode plate represent?",
      options: [
        "Protons",
        "Incoming light photons",
        "Magnetic field lines",
        "Sound waves",
      ],
      answer: 1,
      explain: "Each incoming packet represents a photon delivering energy Eγ = hc/λ to the metal surface.",
    },
    {
      q: "Look at the bottom ammeter circle when Collector Voltage is positive (+3.0 V) vs negative (-4.0 V):",
      options: [
        "Positive voltage drives electrons across (+I mA); strong negative blocks them (0.0 mA)",
        "Both give 0.0 mA",
        "Negative voltage increases current",
        "Voltage never affects the ammeter",
      ],
      answer: 0,
      explain: "Positive anode voltage attracts emitted electrons; strong negative voltage stops them.",
    },
    {
      q: "When Eγ is greater than φ, does changing Light Intensity change the Stopping Potential (Vs)?",
      options: [
        "Yes, Vs doubles at 100% intensity",
        "No — Vs depends only on wavelength and metal (φ)",
        "Yes, Vs drops to zero",
        "Only on Sodium",
      ],
      answer: 1,
      explain: "Each electron absorbs one photon, so Kmax (and Vs) depends on wavelength/metal, not brightness.",
    },
  ],

  double_slit: [
    {
      q: "In Wave Fringes mode with two slits open, what pattern forms on the right detector screen?",
      options: [
        "Just two sharp lines matching the two slits",
        "Alternating bright and dark interference fringes",
        "A completely dark screen",
        "A single dot at the top",
      ],
      answer: 1,
      explain: "Waves from both slits interfere constructively (bright) and destructively (dark) across the screen.",
    },
    {
      q: "Where is the brightest central maximum located on the millimeter ruler?",
      options: ["At +60 mm", "At -60 mm", "At 0 mm (dead center)", "At +30 mm"],
      answer: 2,
      explain: "At 0 mm both slits are equidistant to the screen, giving zero path difference and peak constructive interference.",
    },
    {
      q: "Turn ON the Which-Way Path Detector: what happens to the interference fringes on the screen?",
      options: [
        "They collapse into a single smooth non-interfering band",
        "They become twice as sharp",
        "They turn into circular rings",
        "The screen goes completely blank",
      ],
      answer: 0,
      explain: "Measuring which slit the light passed through destroys coherence and erases the interference fringes.",
    },
    {
      q: "Turn ON Single-Photon Build-Up mode: how does the interference pattern appear?",
      options: [
        "Individual photon dots arrive one by one and build the bright/dark fringes",
        "Photons hit only 0 mm and nowhere else",
        "No dots appear at all",
        "The slits disappear",
      ],
      answer: 0,
      explain: "Each photon lands as a single localized dot, yet their probability follows the wave interference pattern.",
    },
    {
      q: "When you increase Screen Distance (L) from 0.8 m to 2.5 m, what happens to the fringes?",
      options: [
        "They pack closer together",
        "They spread farther apart (Δy increases)",
        "They vanish completely",
        "They turn blue",
      ],
      answer: 1,
      explain: "Fringe spacing follows Δy = λL/d, so moving the screen farther away spreads the fringes wider.",
    },
    {
      q: "When you increase Slit Separation (d), what happens to the interference fringes?",
      options: [
        "They pack closer together (smaller Δy)",
        "They spread wider apart",
        "They disappear",
        "Only one fringe remains",
      ],
      answer: 0,
      explain: "Since Δy = λL/d, larger slit separation d produces more closely spaced fringes.",
    },
    {
      q: "Sliding Wavelength (λ) from Violet (~400 nm) up to Red (~680 nm) makes the fringes:",
      options: [
        "Spread wider apart",
        "Shrink closer together",
        "Stay identical",
        "Move only upward",
      ],
      answer: 0,
      explain: "Longer red wavelengths have larger Δy = λL/d, producing wider fringe spacing than violet.",
    },
    {
      q: "With White Sunlight Spectrum ON, what color is the central fringe (0 mm) compared to outer fringes?",
      options: [
        "Pure red center",
        "Bright white center with rainbow-tinted outer fringes",
        "Black center",
        "Green center only",
      ],
      answer: 1,
      explain: "All colors peak together at 0 mm (white), then separate at higher orders because λ differs by color.",
    },
    {
      q: "What does the curved line drawn to the right of the detector screen represent?",
      options: [
        "The physical shape of the lens",
        "The light intensity graph I(y) across the screen",
        "Magnetic flux",
        "Temperature vs time",
      ],
      answer: 1,
      explain: "Each peak on the curve aligns directly with a bright fringe on the screen, and each valley with a dark band.",
    },
    {
      q: "When you increase Slit Width (a), what happens to the overall width of the central intensity envelope?",
      options: [
        "The outer diffraction envelope becomes narrower",
        "The envelope becomes infinitely wide",
        "The slits turn into mirrors",
        "Nothing changes",
      ],
      answer: 0,
      explain: "Single-slit diffraction narrows as slit width a increases (θ_env ≈ λ/a).",
    },
  ],
};

export function pickRandomQuizQuestions(topic, count = 3) {
  const pool = [...(QUIZ_POOLS[topic] || QUIZ_POOLS.optics)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function getScoreRemark(score, total = 3) {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) {
    return {
      title: "Photon Master",
      text: "100% precision — you read the visual physics effortlessly!",
      accent: "#2FBC61",
    };
  }
  if (ratio >= 0.66) {
    return {
      title: "Sharp Observer",
      text: "Great intuition! Tweak the sliders once more to spot that final detail.",
      accent: "#058aff",
    };
  }
  if (ratio >= 0.33) {
    return {
      title: "Curious Experimenter",
      text: "Good start! Watch how the live rays and graphs respond as you adjust the controls.",
      accent: "#31B1BC",
    };
  }
  return {
    title: "Explorer Mode",
    text: "Play with the simulation controls first, then hit Retake for a fresh 3-question round!",
    accent: "#3b82f6",
  };
}