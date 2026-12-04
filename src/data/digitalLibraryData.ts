import type { SubjectId } from '../types/study';

export interface FormulaItem {
  id: string;
  subjectId: SubjectId;
  chapterTitle: string;
  title: string;
  expression: string;
  variables: string;
  note?: string;
}

export interface DefinitionItem {
  id: string;
  subjectId: SubjectId;
  chapterTitle: string;
  term: string;
  definition: string;
  example?: string;
}

export const IMPORTANT_FORMULAS: FormulaItem[] = [
  // Mathematics Standard (041)
  {
    id: 'f-math-1',
    subjectId: 'math-041',
    chapterTitle: 'Real Numbers',
    title: 'HCF & LCM Identity',
    expression: 'HCF(a, b) × LCM(a, b) = a × b',
    variables: 'Valid for any two positive integers a and b.',
  },
  {
    id: 'f-math-2',
    subjectId: 'math-041',
    chapterTitle: 'Polynomials',
    title: 'Zeroes of a Quadratic Polynomial',
    expression: 'α + β = −b/a   |   αβ = c/a',
    variables: 'For p(x) = ax² + bx + c (a ≠ 0) with zeroes α and β.',
  },
  {
    id: 'f-math-3',
    subjectId: 'math-041',
    chapterTitle: 'Quadratic Equations',
    title: 'Quadratic Formula & Discriminant',
    expression: 'x = (−b ± √(b² − 4ac)) / 2a   |   D = b² − 4ac',
    variables: 'D > 0: two distinct real roots; D = 0: two equal real roots; D < 0: no real roots.',
  },
  {
    id: 'f-math-4',
    subjectId: 'math-041',
    chapterTitle: 'Arithmetic Progressions',
    title: 'nth Term & Sum of n Terms',
    expression: 'aₙ = a + (n − 1)d   |   Sₙ = (n/2)[2a + (n − 1)d]',
    variables: 'a = first term, d = common difference, n = number of terms.',
  },
  {
    id: 'f-math-5',
    subjectId: 'math-041',
    chapterTitle: 'Coordinate Geometry',
    title: 'Distance & Section Formula',
    expression: 'd = √[(x₂ − x₁)² + (y₂ − y₁)²]   |   P = ((m₁x₂ + m₂x₁)/(m₁ + m₂), (m₁y₂ + m₂y₁)/(m₁ + m₂))',
    variables: 'Midpoint is the special case m₁ = m₂ = 1.',
  },
  {
    id: 'f-math-6',
    subjectId: 'math-041',
    chapterTitle: 'Introduction to Trigonometry',
    title: 'Pythagorean Trigonometric Identities',
    expression: 'sin²θ + cos²θ = 1   |   1 + tan²θ = sec²θ   |   1 + cot²θ = cosec²θ',
    variables: 'Valid for acute angles 0° ≤ θ ≤ 90° (with defined denominators).',
  },
  {
    id: 'f-math-7',
    subjectId: 'math-041',
    chapterTitle: 'Surface Areas and Volumes',
    title: 'Cylinder, Cone & Sphere Volumes',
    expression: 'V_cyl = πr²h   |   V_cone = (1/3)πr²h   |   V_sphere = (4/3)πr³',
    variables: 'r = radius, h = height; slant height of cone l = √(r² + h²).',
  },
  {
    id: 'f-math-8',
    subjectId: 'math-041',
    chapterTitle: 'Statistics',
    title: 'Empirical Relation (Mean, Median, Mode)',
    expression: '3 Median = Mode + 2 Mean',
    variables: 'Useful for quick consistency checks on grouped frequency distributions.',
  },

  // Science (086)
  {
    id: 'f-sci-1',
    subjectId: 'sci-086',
    chapterTitle: 'Light – Reflection and Refraction',
    title: 'Mirror Formula & Magnification',
    expression: '1/f = 1/v + 1/u   |   m = h′/h = −v/u',
    variables: 'Apply New Cartesian Sign Convention: u is negative in front of mirror.',
  },
  {
    id: 'f-sci-2',
    subjectId: 'sci-086',
    chapterTitle: 'Light – Reflection and Refraction',
    title: 'Thin Lens Formula & Optical Power',
    expression: '1/f = 1/v − 1/u   |   m = v/u   |   P = 1/f (in metres)',
    variables: 'SI unit of power is dioptre (D). Convex lens: +f, +P; Concave lens: −f, −P.',
  },
  {
    id: 'f-sci-3',
    subjectId: 'sci-086',
    chapterTitle: 'Light – Reflection and Refraction',
    title: 'Snell’s Law & Refractive Index',
    expression: 'n₂₁ = sin i / sin r = v₁ / v₂   |   n = c / v',
    variables: 'c = 3 × 10⁸ m/s (speed of light in vacuum).',
  },
  {
    id: 'f-sci-4',
    subjectId: 'sci-086',
    chapterTitle: 'Electricity',
    title: 'Ohm’s Law & Resistance',
    expression: 'V = I R   |   R = ρ (l / A)',
    variables: 'V in volts, I in amperes, R in ohms (Ω), ρ = resistivity (Ω·m).',
  },
  {
    id: 'f-sci-5',
    subjectId: 'sci-086',
    chapterTitle: 'Electricity',
    title: 'Series & Parallel Resistors',
    expression: 'Rₛ = R₁ + R₂ + R₃   |   1/Rₚ = 1/R₁ + 1/R₂ + 1/R₃',
    variables: 'Series: same current I. Parallel: same potential difference V.',
  },
  {
    id: 'f-sci-6',
    subjectId: 'sci-086',
    chapterTitle: 'Electricity',
    title: 'Electric Power & Joule’s Law of Heating',
    expression: 'P = V I = I²R = V²/R   |   H = I² R t',
    variables: '1 kWh = 3.6 × 10⁶ J (1 commercial unit of electrical energy).',
  },
];

export const IMPORTANT_DEFINITIONS: DefinitionItem[] = [
  {
    id: 'd-sci-1',
    subjectId: 'sci-086',
    chapterTitle: 'Chemical Reactions and Equations',
    term: 'Redox Reaction',
    definition: 'A chemical reaction in which oxidation (gain of oxygen or loss of hydrogen) and reduction (loss of oxygen or gain of hydrogen) occur simultaneously.',
    example: 'CuO + H₂ → Cu + H₂O (CuO is reduced; H₂ is oxidised).',
  },
  {
    id: 'd-sci-2',
    subjectId: 'sci-086',
    chapterTitle: 'Acids, Bases and Salts',
    term: 'pH Scale',
    definition: 'A numerical scale from 0 to 14 measuring hydrogen ion concentration [H⁺] in a solution; pH 7 is neutral, < 7 acidic, and > 7 basic.',
    example: 'Pure water ≈ 7, lemon juice ≈ 2.2, baking soda solution ≈ 8.5.',
  },
  {
    id: 'd-sci-3',
    subjectId: 'sci-086',
    chapterTitle: 'Carbon and its Compounds',
    term: 'Homologous Series',
    definition: 'A series of organic compounds having the same functional group and similar chemical properties where successive members differ by a —CH₂— group (14 u).',
    example: 'Alkanes: CH₄, C₂H₆, C₃H₈, C₄H₁₀.',
  },
  {
    id: 'd-sci-4',
    subjectId: 'sci-086',
    chapterTitle: 'Life Processes',
    term: 'Transpiration',
    definition: 'The loss of water in the form of vapour from aerial parts of a plant (mainly through stomata), creating a suction pull that draws water up the xylem.',
  },
  {
    id: 'd-sci-5',
    subjectId: 'sci-086',
    chapterTitle: 'Light – Reflection and Refraction',
    term: 'Principal Focus of a Convex Lens',
    definition: 'The point on the principal axis to which light rays initially parallel to the principal axis converge after refraction through a convex lens.',
  },
  {
    id: 'd-sci-6',
    subjectId: 'sci-086',
    chapterTitle: 'Our Environment',
    term: 'Biological Magnification',
    definition: 'The progressive increase in concentration of non-biodegradable toxic chemicals at each successive trophic level of a food chain.',
  },
  {
    id: 'd-math-1',
    subjectId: 'math-041',
    chapterTitle: 'Real Numbers',
    term: 'Fundamental Theorem of Arithmetic',
    definition: 'Every composite number can be expressed (factorised) as a product of primes, and this factorisation is unique, apart from the order of the prime factors.',
  },
  {
    id: 'd-math-2',
    subjectId: 'math-041',
    chapterTitle: 'Triangles',
    term: 'Basic Proportionality Theorem (Thales Theorem)',
    definition: 'If a line is drawn parallel to one side of a triangle intersecting the other two sides in distinct points, then the other two sides are divided in the same ratio.',
  },
  {
    id: 'd-sst-1',
    subjectId: 'sst-087',
    chapterTitle: 'Federalism',
    term: 'Federalism',
    definition: 'A system of government in which constitutional power is divided between a central authority and various constituent units (states/provinces) of the country.',
  },
  {
    id: 'd-sst-2',
    subjectId: 'sst-087',
    chapterTitle: 'Money and Credit',
    term: 'Collateral',
    definition: 'An asset owned by a borrower (such as land, building, vehicle, or bank deposits) used as a guarantee to a lender until a loan is repaid.',
  },
  {
    id: 'd-sst-3',
    subjectId: 'sst-087',
    chapterTitle: 'Resources and Development',
    term: 'Sustainable Development',
    definition: 'Development that takes place without damaging the environment and without compromising the ability of future generations to meet their own needs.',
  },
  {
    id: 'd-eng-1',
    subjectId: 'eng-184',
    chapterTitle: 'First Flight – Poetry',
    term: 'Enjambment',
    definition: 'A poetic device where a sentence or thought continues from one line of poetry to the next without terminal punctuation.',
    example: 'Used throughout Robert Frost’s "Dust of Snow".',
  },
  {
    id: 'd-hin-1',
    subjectId: 'hin-002',
    chapterTitle: 'व्याकरण (हिन्दी पाठ्यक्रम अ)',
    term: 'वाच्य (Voice)',
    definition: 'क्रिया का वह रूपांतरण जिससे यह ज्ञात हो कि वाक्य में क्रिया का मुख्य विषय कर्ता है (कर्तृवाच्य), कर्म है (कर्मवाच्य) या भाव है (भाववाच्य)।',
  },
];
