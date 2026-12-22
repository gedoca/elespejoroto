// Perfiles de voz para la IA de voces. Cada personaje tiene uno.
// tools/voces.mjs junta todas las líneas de cada perfil en un guion para grabar.
// La descripción va en español para German y en inglés para la IA (las IAs de voz responden mejor así).

export const PERFILES_VOZ = {
  // Decisión de German (2026-12-18): el protagonista tiene voz. Una sola voz neutra, de 18 años, andrógina:
  // que no denote sexo ni género. Es la misma para todos los personajes que se puedan crear.
  prota: {
    personaje: 'Tú (protagonista)',
    es: '18 años. Voz andrógina, que no se pueda identificar como de varón ni de mujer: registro medio, ni grave ni aguda, sin rasgos marcados de uno u otro. Joven, cálida, ingenua, con humor seco a lo Guybrush. Un poco perdida pero curiosa. Nunca solemne.',
    en: '18-year-old, androgynous voice that cannot be read as male or female: mid-range pitch, neither deep nor high, no gendered vocal traits. Young, warm and natural; naive, curious, slightly lost, with dry deadpan humor. Never solemn or theatrical. Neutral Latin American Spanish.',
  },
  // La voz interior tiene nombre de voz propio: se graba con la voz del protagonista, más suave y lenta.
  interior: {
    personaje: 'Tu voz interior',
    es: 'La misma voz del protagonista (18 años, andrógina), más baja y lenta, como pensando. Más cerca del micrófono.',
    en: 'Same voice as the protagonist (18 years old, androgynous, mid-range), softer and slower, intimate, close-mic, as if thinking aloud. Neutral Latin American Spanish.',
  },
  voz: {
    personaje: 'La voz del comienzo',
    es: 'Una voz suave que no es de nadie. Ni hombre ni mujer. Lejana. Se graba sin eco: el eco lo pone el juego.',
    eco: true,  // Audio.js le agrega el eco al reproducirla
    en: 'Soft, ageless, genderless voice, distant and calm. Dry recording, no reverb. Neutral Latin American Spanish.',
  },
  cantante: {
    personaje: 'La cantante',
    es: 'Mujer, 35-45. Voz entrenada, teatral, con mucho brillo. Exagera, pide, se ríe de sí. Por debajo, cansancio.',
    en: 'Woman, 35-45. Trained, theatrical singer voice, bright and expressive; needy and funny, with tiredness underneath. Neutral Latin American Spanish.',
  },
  ingeniero: {
    personaje: 'El ingeniero',
    es: 'Hombre, 45-60. Seco, preciso, habla en frases cortas. Desconfiado. Cuando se emociona, se le quiebra apenas.',
    en: 'Man, 45-60. Dry, precise, clipped sentences, guarded and suspicious; a faint crack when moved. Neutral Latin American Spanish.',
  },
  lenadora: {
    personaje: 'La leñadora',
    es: 'Mujer, 30-40. Fuerte, rápida, grita sin darse cuenta. Energía física. Al final, por primera vez, habla despacio.',
    en: 'Woman, 30-40. Strong, fast-talking, loud without noticing, physical energy; can slow down to a quiet, vulnerable tone. Neutral Latin American Spanish.',
  },
  barquera: {
    personaje: 'La barquera',
    es: 'Mujer, 50-60. Firme, alarmada, autoritaria. En la demo solo grita.',
    en: 'Woman, 50-60. Firm, alarmed, authoritative. Neutral Latin American Spanish.',
  },
};
