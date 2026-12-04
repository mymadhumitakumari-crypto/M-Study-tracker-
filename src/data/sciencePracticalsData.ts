export interface PracticalExperiment {
  id: string;
  number: number;
  discipline: 'Chemistry' | 'Biology' | 'Physics';
  name: string;
  chapterTopic: string;
  aim: string;
  apparatus: string[];
  scientificPrinciple: string;
  theory: string;
  procedure: string[];
  observationTable: {
    headers: string[];
    rows: string[][];
  };
  calculations: string;
  resultFindings: string;
  precautions: string[];
  vivaQuestions: Array<{ q: string; a: string }>;
  practiceMcqs: Array<{
    id: string;
    question: string;
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    explanation: string;
  }>;
  hasDedicatedInteractiveLab?: boolean;
}

export const CBSE_SCIENCE_PRACTICALS: PracticalExperiment[] = [
  {
    id: 'prac-1-ph',
    number: 1,
    discipline: 'Chemistry',
    name: 'Finding pH of Different Samples',
    chapterTopic: 'Ch. 2: Acids, Bases and Salts · pH Scale',
    aim: 'To find the pH of dilute HCl, dilute NaOH, dilute ethanoic acid, lemon juice, distilled water, and dilute sodium hydrogen carbonate solution using pH paper or universal indicator.',
    apparatus: ['6 clean test tubes & stand', 'Glass dropper', 'pH paper strips / Universal indicator', 'Standard pH colour chart', 'White glazed tile', 'Given sample solutions'],
    scientificPrinciple: 'pH = −log₁₀[H⁺] measures hydrogen ion concentration on a 0–14 scale: pH < 7 is acidic, pH = 7 is neutral, and pH > 7 is basic.',
    theory: 'Universal indicator is a mixture of dyes that produces distinct colours across the pH range 0 to 14. Strong acids produce deep red (pH ~1–2), weak acids give orange/yellow (pH ~3–5), pure water gives green (pH 7), weak bases give blue (pH ~9), and strong bases give dark violet/purple (pH ~13–14).',
    procedure: [
      'Label six clean, dry test tubes A through F and pour ~5 mL of each sample into separate tubes.',
      'Place small strips of pH paper on a clean white tile.',
      'Use a rinsed glass dropper to put one drop of sample A onto a strip and note the colour immediately.',
      'Compare the developed colour against the standard pH colour chart and record the pH value.',
      'Rinse the dropper with distilled water before testing each subsequent sample.',
    ],
    observationTable: {
      headers: ['Sample', 'Colour on pH Paper', 'Approx. pH', 'Nature'],
      rows: [
        ['Dilute HCl', 'Red', '1 – 2', 'Strong Acid'],
        ['Dilute NaOH', 'Dark Violet', '13 – 14', 'Strong Base'],
        ['Dilute CH₃COOH', 'Yellow-Orange', '3 – 4', 'Weak Acid'],
        ['Lemon Juice', 'Orange-Red', '2 – 3', 'Acidic'],
        ['Distilled Water', 'Green', '7', 'Neutral'],
        ['Dilute NaHCO₃', 'Blue', '8 – 9', 'Weak Base'],
      ],
    },
    calculations: 'No numerical formula required; classify each sample by comparing recorded pH directly against neutral pH = 7.',
    resultFindings: 'Dilute HCl, lemon juice, and ethanoic acid are acidic (pH < 7); distilled water is neutral (pH = 7); NaHCO₃ and NaOH are basic (pH > 7).',
    precautions: [
      'Wash the dropper thoroughly with distilled water before transferring each new sample.',
      'Match the colour on the pH strip immediately against the standard chart in good daylight.',
      'Handle dilute HCl and NaOH carefully under teacher supervision.',
    ],
    vivaQuestions: [
      { q: 'What is the pH of pure distilled water at 25 °C?', a: '7 (neutral), because [H⁺] equals [OH⁻].' },
      { q: 'Why does lemon juice turn pH paper orange-red?', a: 'It contains citric acid, releasing H⁺ ions in aqueous solution.' },
    ],
    practiceMcqs: [
      {
        id: 'p1-q1',
        question: 'A student tests a solution with universal indicator and gets a green colour. The sample is most likely:',
        options: ['Dilute HCl', 'Distilled water', 'Dilute NaOH', 'Lemon juice'],
        correctIndex: 1,
        explanation: 'Green corresponds to neutral pH 7, which matches pure distilled water.',
      },
    ],
  },
  {
    id: 'prac-2-acids-bases',
    number: 2,
    discipline: 'Chemistry',
    name: 'Properties of Acids and Bases (HCl & NaOH)',
    chapterTopic: 'Ch. 2: Acids, Bases and Salts · Reactions of HCl & NaOH',
    aim: 'To study the properties of an acid (dil. HCl) and a base (dil. NaOH) by their reactions with litmus solution, zinc metal, and solid sodium carbonate.',
    apparatus: ['Test tubes & holder', 'Blue & red litmus solutions', 'Granulated zinc', 'Solid Na₂CO₃', 'Lime water', 'Delivery tube & cork'],
    scientificPrinciple: 'Acids release H⁺(aq) ions and react with active metals (releasing H₂) and carbonates (releasing CO₂). Bases release OH⁻(aq) ions and react with amphoteric metals like zinc to form sodium zincate and H₂.',
    theory: 'Zn + 2HCl → ZnCl₂ + H₂↑; Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑; 2NaOH + Zn → Na₂ZnO₂ + H₂↑. Bases do not react with Na₂CO₃ because both are basic.',
    procedure: [
      'Add drops of dil. HCl separately to blue and red litmus solutions and note colour changes.',
      'Drop a piece of granulated zinc into dil. HCl; test the evolved colourless gas safely with a teacher-supervised splint.',
      'Add solid Na₂CO₃ to dil. HCl and pass the evolved gas through fresh lime water.',
      'Repeat all three tests using dil. NaOH in clean test tubes.',
    ],
    observationTable: {
      headers: ['Test Reagent', 'Reaction with dil. HCl', 'Reaction with dil. NaOH'],
      rows: [
        ['Litmus', 'Blue litmus turns red', 'Red litmus turns blue'],
        ['Zinc metal', 'Brisk bubbles of H₂ gas', 'H₂ gas evolved on gentle warming'],
        ['Solid Na₂CO₃', 'Brisk effervescence of CO₂ (turns lime water milky)', 'No reaction observed'],
      ],
    },
    calculations: 'Balanced equations verify stoichiometric gas evolution: CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O.',
    resultFindings: 'Dilute HCl turns blue litmus red and reacts with both Zn and Na₂CO₃. Dilute NaOH turns red litmus blue, reacts with Zn to release H₂, and does not react with Na₂CO₃.',
    precautions: [
      'Use only small quantities of reagents and clean test tubes.',
      'Perform gas tests strictly under teacher supervision.',
      'Use freshly prepared clear lime water to test CO₂.',
    ],
    vivaQuestions: [
      { q: 'Why does NaOH not react with solid sodium carbonate?', a: 'Both NaOH and Na₂CO₃ are basic in nature, so no acid–base reaction occurs.' },
      { q: 'Which compound forms when zinc reacts with warm NaOH?', a: 'Sodium zincate (Na₂ZnO₂) along with hydrogen gas.' },
    ],
    practiceMcqs: [
      {
        id: 'p2-q1',
        question: 'Passing the gas evolved from HCl + Na₂CO₃ through lime water turns it milky due to formation of:',
        options: ['CaO', 'CaCO₃', 'CaCl₂', 'NaHCO₃'],
        correctIndex: 1,
        explanation: 'CO₂ reacts with Ca(OH)₂ to form insoluble white calcium carbonate (CaCO₃).',
      },
    ],
  },
  {
    id: 'prac-3-reactions',
    number: 3,
    discipline: 'Chemistry',
    name: 'Chemical Reaction Classification',
    chapterTopic: 'Ch. 1: Chemical Reactions and Equations · Types of Reactions',
    aim: 'To perform and classify four reactions: action of water on quicklime (combination), heating ferrous sulphate crystals (decomposition), iron nails in copper sulphate (displacement), and sodium sulphate with barium chloride (double displacement).',
    apparatus: ['Beakers & test tubes', 'Boiling tube & tongs', 'Bunsen burner', 'Quicklime (CaO)', 'FeSO₄·7H₂O crystals', 'Iron nails & CuSO₄(aq)', 'Na₂SO₄(aq) & BaCl₂(aq)'],
    scientificPrinciple: 'Chemical reactions rearrange atoms into new substances via combination, thermal decomposition, single displacement, or ion-exchange double displacement.',
    theory: 'Combination: CaO + H₂O → Ca(OH)₂ + Heat. Decomposition: 2FeSO₄(s) → Fe₂O₃(s) + SO₂↑ + SO₃↑. Displacement: Fe + CuSO₄ → FeSO₄ + Cu. Double displacement: Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl.',
    procedure: [
      'Add water slowly to a small lump of quicklime in a beaker and feel the outer wall carefully.',
      'Heat a pinch of green FeSO₄·7H₂O crystals gently in a dry boiling tube pointed away from everyone.',
      'Immerse a cleaned iron nail in blue CuSO₄ solution for 20 minutes and observe colour changes.',
      'Mix equal volumes of clear Na₂SO₄ and BaCl₂ solutions in a test tube and observe the precipitate.',
    ],
    observationTable: {
      headers: ['Reaction Setup', 'Key Observation', 'Reaction Type'],
      rows: [
        ['CaO + H₂O', 'Hissing sound, beaker becomes warm', 'Combination & Exothermic'],
        ['Heating FeSO₄·7H₂O', 'Green turns white then reddish-brown; pungent smell', 'Thermal Decomposition'],
        ['Fe + CuSO₄(aq)', 'Blue fades to pale green; brown coating on nail', 'Displacement'],
        ['Na₂SO₄ + BaCl₂', 'Immediate insoluble white precipitate (BaSO₄)', 'Double Displacement (Precipitation)'],
      ],
    },
    calculations: 'Check atom conservation on both sides of all four balanced chemical equations.',
    resultFindings: 'Each reaction demonstrates its characteristic macroscopic evidence: heat release, gas/colour change on heating, metal coating, or precipitate formation.',
    precautions: [
      'Do not touch quicklime directly with bare hands; add water slowly.',
      'Keep the mouth of the heated boiling tube pointed away from yourself and classmates; never inhale SO₂/SO₃ directly.',
      'Rub iron nails with sandpaper before immersing them in CuSO₄ solution.',
    ],
    vivaQuestions: [
      { q: 'What is the white precipitate formed when Na₂SO₄ and BaCl₂ are mixed?', a: 'Barium sulphate (BaSO₄), which is insoluble in water.' },
      { q: 'Why does the blue colour of CuSO₄ fade when iron is added?', a: 'Iron is more reactive than copper and displaces Cu²⁺ ions to form pale green FeSO₄.' },
    ],
    practiceMcqs: [
      {
        id: 'p3-q1',
        question: 'Heating ferrous sulphate crystals strongly produces reddish-brown residue of:',
        options: ['FeO', 'Fe₂O₃', 'FeS', 'Fe(OH)₃'],
        correctIndex: 1,
        explanation: 'Thermal decomposition of FeSO₄ yields ferric oxide (Fe₂O₃), SO₂, and SO₃.',
      },
    ],
  },
  {
    id: 'prac-4-reactivity',
    number: 4,
    discipline: 'Chemistry',
    name: 'Reactivity of Metals (Zn, Fe, Cu, Al)',
    chapterTopic: 'Ch. 3: Metals and Non-metals · Reactivity Series',
    aim: 'To observe the action of Zn, Fe, Cu, and Al metals on aqueous ZnSO₄, FeSO₄, CuSO₄, and Al₂(SO₄)₃ solutions and arrange the metals in decreasing order of reactivity.',
    apparatus: ['4 beakers / 16 test tubes', 'Cleaned strips of Al, Zn, Fe, Cu', 'Solutions of Al₂(SO₄)₃, ZnSO₄, FeSO₄, CuSO₄', 'Sandpaper'],
    scientificPrinciple: 'A more reactive metal displaces a less reactive metal from its aqueous salt solution.',
    theory: 'Among Al, Zn, Fe, and Cu, aluminium displaces Zn, Fe, and Cu; zinc displaces Fe and Cu; iron displaces only Cu; copper displaces none of them.',
    procedure: [
      'Clean all metal strips with sandpaper to remove surface oxide layers.',
      'Take 5 mL each of Al₂(SO₄)₃, ZnSO₄, FeSO₄, and CuSO₄ in labeled test tubes.',
      'Add one metal strip to each of the four salt solutions and leave undisturbed for 15–20 minutes.',
      'Record visible deposits or solution colour changes for every combination.',
    ],
    observationTable: {
      headers: ['Metal', 'Al₂(SO₄)₃', 'ZnSO₄', 'FeSO₄', 'CuSO₄'],
      rows: [
        ['Al', 'No reaction', 'Displaces Zn', 'Displaces Fe (green fades)', 'Displaces Cu (blue fades)'],
        ['Zn', 'No reaction', 'No reaction', 'Displaces Fe (green fades)', 'Displaces Cu (brown deposit)'],
        ['Fe', 'No reaction', 'No reaction', 'No reaction', 'Displaces Cu (brown deposit)'],
        ['Cu', 'No reaction', 'No reaction', 'No reaction', 'No reaction'],
      ],
    },
    calculations: 'Count successful displacements: Al (3) > Zn (2) > Fe (1) > Cu (0).',
    resultFindings: 'Decreasing order of reactivity is Al > Zn > Fe > Cu.',
    precautions: [
      'Rub every metal strip clean with sandpaper before testing.',
      'Prepare freshly made FeSO₄ solution to avoid oxidation.',
      'Do not disturb test tubes while deposits are forming.',
    ],
    vivaQuestions: [
      { q: 'Which metal among Al, Zn, Fe, Cu is the most reactive?', a: 'Aluminium (Al), as it displaces Zn, Fe, and Cu from their salt solutions.' },
      { q: 'Why does Cu not displace Fe from FeSO₄?', a: 'Copper lies below iron in the reactivity series.' },
    ],
    practiceMcqs: [
      {
        id: 'p4-q1',
        question: 'Which decreasing order of reactivity is experimentally verified in this practical?',
        options: ['Cu > Fe > Zn > Al', 'Al > Zn > Fe > Cu', 'Zn > Al > Fe > Cu', 'Al > Fe > Zn > Cu'],
        correctIndex: 1,
        explanation: 'Al displaces all three others, Zn displaces Fe & Cu, Fe displaces Cu, and Cu displaces none.',
      },
    ],
  },
  {
    id: 'prac-5-ohms-law',
    number: 5,
    discipline: 'Physics',
    name: "Ohm's Law and V–I Graph",
    chapterTopic: 'Ch. 11: Electricity · Potential Difference, Current & Resistance',
    aim: 'To study the dependence of potential difference (V) across a resistor on the current (I) passing through it, determine its resistance (R), and plot a V–I graph.',
    apparatus: ['DC battery eliminator / cells', 'Nichrome resistor wire', 'Ammeter (0–1 A)', 'Voltmeter (0–3 V)', 'Rheostat', 'Plug key & connecting wires'],
    scientificPrinciple: "Ohm's Law states that at constant temperature, the potential difference V across the ends of a metallic conductor is directly proportional to the current I flowing through it: V = IR.",
    theory: 'Ammeter is connected in series and voltmeter in parallel across the resistor. Plotting V on the Y-axis and I on the X-axis yields a straight line passing through the origin whose slope equals resistance R = ΔV / ΔI.',
    procedure: [
      'Assemble the circuit with battery, key, rheostat, ammeter, and resistor in series, and voltmeter in parallel across the resistor.',
      'Check zero errors and least counts of both ammeter and voltmeter.',
      'Insert the plug key, adjust the rheostat for a small current, and record ammeter (I) and voltmeter (V) readings.',
      'Take at least 5 sets of (I, V) readings by sliding the rheostat gradually.',
      'Remove the key between readings so the resistor wire does not heat up, then plot V vs I.',
    ],
    observationTable: {
      headers: ['Trial', 'Current I (A)', 'Potential Diff. V (V)', 'R = V / I (Ω)'],
      rows: [
        ['1', '0.10', '0.50', '5.0'],
        ['2', '0.20', '1.00', '5.0'],
        ['3', '0.30', '1.50', '5.0'],
        ['4', '0.40', '2.00', '5.0'],
      ],
    },
    calculations: 'Mean R = (R₁ + R₂ + R₃ + R₄) / 4 = 5.0 Ω; Slope of straight-line V–I graph = ΔV / ΔI = 5.0 Ω.',
    resultFindings: 'The V–I graph is a straight line through the origin, verifying V ∝ I at constant temperature and giving constant resistance R.',
    precautions: [
      'Ensure tight, clean connections and match positive/negative terminals of ammeter and voltmeter.',
      'Pass current only while taking readings to prevent heating and change in resistance.',
      'Use a low-resistance thick copper wire for connections.',
    ],
    vivaQuestions: [
      { q: 'Why must the plug key be removed between observations?', a: 'Continuous current heats the resistor, increasing its resistance and distorting linearity.' },
      { q: 'How is an ammeter connected in a circuit?', a: 'Always in series, because it has very low resistance.' },
    ],
    practiceMcqs: [
      {
        id: 'p5-q1',
        question: 'On a V (Y-axis) vs I (X-axis) graph for an ohmic resistor, the slope represents:',
        options: ['Power', 'Resistance R', '1 / R', 'Electric charge'],
        correctIndex: 1,
        explanation: 'Since V = IR, slope ΔV / ΔI equals resistance R.',
      },
    ],
  },
  {
    id: 'prac-6-series-parallel',
    number: 6,
    discipline: 'Physics',
    name: 'Equivalent Resistance in Series and Parallel',
    chapterTopic: 'Ch. 11: Electricity · Combination of Resistors',
    aim: 'To determine the equivalent resistance of two resistors connected (a) in series and (b) in parallel.',
    apparatus: ['Two standard resistors R₁ and R₂', 'Battery / DC supply', 'Ammeter & Voltmeter', 'Rheostat', 'Plug key & wires'],
    scientificPrinciple: 'In series: Rs = R₁ + R₂ (same current, potential divides). In parallel: 1/Rp = 1/R₁ + 1/R₂ (same potential difference, current divides).',
    theory: 'Connecting resistors end-to-end increases total opposition to current (Rs > largest individual R). Connecting them across common nodes provides multiple current paths so Rp is smaller than the smallest individual resistor.',
    procedure: [
      'Connect R₁ and R₂ end-to-end (series) with ammeter, rheostat, key, and battery; attach voltmeter across the entire combination.',
      'Record three pairs of (I, V) readings and compute mean Rs = V / I.',
      'Reconnect R₁ and R₂ side-by-side between two common junctions (parallel) with voltmeter across both.',
      'Record three pairs of (I, V) readings and compute mean Rp = V / I.',
      'Compare measured Rs and Rp against theoretical formulas.',
    ],
    observationTable: {
      headers: ['Combination (R₁=4Ω, R₂=6Ω)', 'V (V)', 'I (A)', 'Measured Req (Ω)', 'Formula Req (Ω)'],
      rows: [
        ['Series', '2.0', '0.20', '10.0', '4 + 6 = 10.0'],
        ['Parallel', '2.4', '1.00', '2.4', '(4×6)/(4+6) = 2.4'],
      ],
    },
    calculations: 'Series: Rs = R₁ + R₂ = 10 Ω. Parallel: Rp = (R₁·R₂)/(R₁ + R₂) = 24 / 10 = 2.4 Ω.',
    resultFindings: 'Experimental values match theoretical equivalent resistance laws within experimental limits.',
    precautions: [
      'Connect voltmeter across the entire combination, not just one resistor.',
      'Check least count and zero error of meters before recording.',
      'Do not overheat resistors during trials.',
    ],
    vivaQuestions: [
      { q: 'Why are household appliances wired in parallel?', a: 'Each appliance receives full supply voltage and operates independently if another fails.' },
      { q: 'If two identical 10 Ω resistors are in parallel, what is Rp?', a: '5 Ω (half of one resistor).' },
    ],
    practiceMcqs: [
      {
        id: 'p6-q1',
        question: 'Two resistors of 6 Ω and 3 Ω connected in parallel have an equivalent resistance of:',
        options: ['9 Ω', '4.5 Ω', '2 Ω', '1.5 Ω'],
        correctIndex: 2,
        explanation: '1/Rp = 1/6 + 1/3 = 3/6 = 1/2, hence Rp = 2 Ω.',
      },
    ],
  },
  {
    id: 'prac-7-stomata',
    number: 7,
    discipline: 'Biology',
    name: 'Stomata Observation (Leaf Peel Mount)',
    chapterTopic: 'Ch. 5: Life Processes · Gaseous Exchange & Transpiration',
    aim: 'To prepare a temporary mount of a leaf peel to observe stomata under a compound microscope.',
    apparatus: ['Fresh dicot leaf (e.g. Tradescantia/Bryophyllum)', 'Forceps & brush', 'Watch glass', 'Safranin stain', 'Glycerine', 'Glass slide, coverslip & microscope'],
    scientificPrinciple: 'Stomata are microscopic pores mainly on the lower epidermis of leaves, flanked by two kidney-shaped guard cells containing chloroplasts that regulate pore opening.',
    theory: 'Staining with safranin highlights epidermal cells and nuclei. Mounting in glycerine prevents the delicate leaf peel from drying out during observation.',
    procedure: [
      'Fold a fresh leaf gently and pull off a thin, transparent lower epidermal peel using forceps.',
      'Place the peel in water inside a watch glass to keep it hydrated.',
      'Transfer the peel into a watch glass with 2–3 drops of safranin for 1–2 minutes, then rinse gently in water.',
      'Place the stained peel flat on a clean glass slide with a drop of glycerine.',
      'Lower a coverslip slowly at a 45° angle with a needle to avoid air bubbles, blot excess glycerine, and examine under low then high power.',
    ],
    observationTable: {
      headers: ['Structure Observed', 'Key Microscopic Feature'],
      rows: [
        ['Epidermal cells', 'Irregular, tightly packed single layer without intercellular spaces'],
        ['Stomatal pore', 'Tiny central opening between guard cells'],
        ['Guard cells', 'Pair of bean/kidney-shaped cells with prominent chloroplasts & thicker inner walls'],
      ],
    },
    calculations: 'Draw a neatly labeled microscope diagram showing epidermal cells, guard cells, chloroplasts, and stomatal aperture.',
    resultFindings: 'Numerous stomata surrounded by kidney-shaped guard cells are clearly observed in the lower epidermal leaf peel.',
    precautions: [
      'Always use a thin, single-layered peel from a fresh leaf.',
      'Avoid over-staining with safranin and remove excess glycerine with blotting paper.',
      'Lower the coverslip gently to prevent trapped air bubbles.',
    ],
    vivaQuestions: [
      { q: 'Why is glycerine used instead of plain water for mounting?', a: 'Glycerine is hygroscopic and does not evaporate quickly, keeping the peel moist.' },
      { q: 'Which cells control the opening and closing of stomata?', a: 'Guard cells, by changing their turgidity through water entry or exit.' },
    ],
    practiceMcqs: [
      {
        id: 'p7-q1',
        question: 'Which stain is commonly used when preparing a temporary leaf peel mount for stomata?',
        options: ['Iodine', 'Safranin', 'Methylene blue', 'Acetocarmine'],
        correctIndex: 1,
        explanation: 'Safranin stains plant epidermal cell walls and nuclei pinkish-red for clear contrast.',
      },
    ],
  },
  {
    id: 'prac-8-respiration-co2',
    number: 8,
    discipline: 'Biology',
    name: 'Carbon Dioxide Given Out During Respiration',
    chapterTopic: 'Ch. 5: Life Processes · Cellular Respiration',
    aim: 'To experimentally show that carbon dioxide (CO₂) is released during aerobic respiration in germinating seeds.',
    apparatus: ['Conical flask', 'Moist germinating gram seeds', 'Small ignition tube with fresh KOH solution', 'Thread', 'One-holed rubber cork & bent delivery tube', 'Beaker with coloured water', 'Petroleum jelly (Vaseline)'],
    scientificPrinciple: 'Germinating seeds respire aerobically, consuming O₂ and releasing CO₂. Potassium hydroxide (KOH) absorbs the released CO₂, creating a partial vacuum that pulls water up the delivery tube.',
    theory: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy. Because KOH absorbs CO₂ (2KOH + CO₂ → K₂CO₃ + H₂O), internal gas pressure drops inside the airtight flask.',
    procedure: [
      'Place soaked, moist germinating gram seeds at the bottom of a clean conical flask.',
      'Suspend a small test tube containing freshly prepared KOH solution inside the flask using a thread.',
      'Seal the flask tightly with a cork fitted with a twice-bent delivery tube; apply Vaseline around joints to make it airtight.',
      'Dip the free end of the delivery tube into a beaker containing coloured water and mark the initial level.',
      'Leave the apparatus undisturbed for 1–2 hours and observe the rise of water in the delivery tube.',
    ],
    observationTable: {
      headers: ['Time Elapsed', 'Water Level in Delivery Tube', 'Inference'],
      rows: [
        ['0 min', 'Initial level marked', 'Internal and atmospheric pressure are equal'],
        ['60–120 min', 'Noticeable rise in water column', 'CO₂ produced by seeds was absorbed by KOH, creating partial vacuum'],
      ],
    },
    calculations: 'Rise in height Δh = Final water level − Initial water level (positive rise confirms CO₂ absorption).',
    resultFindings: 'The rise of coloured water in the delivery tube confirms that germinating seeds release CO₂ during respiration.',
    precautions: [
      'Use actively germinating moist seeds (not boiled or dry seeds).',
      'Make all joints completely airtight with Vaseline.',
      'Use freshly prepared KOH solution and keep it from spilling onto the seeds.',
    ],
    vivaQuestions: [
      { q: 'What is the role of KOH in this experiment?', a: 'KOH absorbs the carbon dioxide released by the respiring seeds.' },
      { q: 'What happens if boiled seeds are used instead?', a: 'No respiration occurs, no CO₂ is produced, and the water level does not rise.' },
    ],
    practiceMcqs: [
      {
        id: 'p8-q1',
        question: 'Water rises in the bent delivery tube during the respiration experiment because:',
        options: ['Seeds release oxygen', 'KOH absorbs CO₂ creating a partial vacuum', 'Water evaporates rapidly', 'Seeds absorb coloured water directly'],
        correctIndex: 1,
        explanation: 'Absorption of respired CO₂ by KOH reduces internal air pressure, causing atmospheric pressure to push water up the tube.',
      },
    ],
  },
  {
    id: 'prac-9-ethanoic-acid',
    number: 9,
    discipline: 'Chemistry',
    name: 'Properties of Ethanoic Acid (Acetic Acid)',
    chapterTopic: 'Ch. 4: Carbon and its Compounds · Carboxylic Acids',
    aim: 'To study the properties of ethanoic acid (CH₃COOH): odour, solubility in water, effect on litmus, and reaction with sodium hydrogen carbonate.',
    apparatus: ['Test tubes & dropper', 'Dilute ethanoic acid', 'Distilled water', 'Blue litmus paper', 'Solid NaHCO₃', 'Fresh lime water & delivery tube'],
    scientificPrinciple: 'Ethanoic acid is a weak organic acid containing the –COOH functional group; it is miscible with water and reacts with bicarbonates to liberate CO₂.',
    theory: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑. The liberated CO₂ turns lime water milky.',
    procedure: [
      'Waft air gently over a test tube of ethanoic acid to note its characteristic odour.',
      'Add 2 mL ethanoic acid to 5 mL distilled water and shake gently to check solubility.',
      'Place a drop on blue litmus paper and note the colour change.',
      'Add a pinch of NaHCO₃ to 2 mL ethanoic acid and pass the briskly evolving gas into fresh lime water.',
    ],
    observationTable: {
      headers: ['Property Tested', 'Observation', 'Inference'],
      rows: [
        ['Odour', 'Pungent vinegar-like smell', 'Characteristic of acetic acid'],
        ['Solubility in water', 'Forms a clear homogeneous solution', 'Completely miscible in water'],
        ['Blue litmus', 'Turns red', 'Acidic nature'],
        ['Reaction with NaHCO₃', 'Brisk effervescence; turns lime water milky', 'CO₂ gas evolved'],
      ],
    },
    calculations: 'Balanced equation: CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g).',
    resultFindings: 'Ethanoic acid smells like vinegar, dissolves completely in water, turns blue litmus red, and releases CO₂ with NaHCO₃.',
    precautions: [
      'Never smell chemicals directly from the tube mouth; waft vapours gently.',
      'Use small amounts of acetic acid and NaHCO₃.',
      'Use freshly prepared lime water.',
    ],
    vivaQuestions: [
      { q: 'Why is pure ethanoic acid called glacial acetic acid?', a: 'Its melting point is 290 K (17 °C), so it freezes into ice-like crystals in cold climates.' },
      { q: 'What is vinegar?', a: 'A 5%–8% aqueous solution of ethanoic acid in water.' },
    ],
    practiceMcqs: [
      {
        id: 'p9-q1',
        question: 'When sodium hydrogen carbonate is added to ethanoic acid, brisk effervescence occurs due to:',
        options: ['H₂ gas', 'CO₂ gas', 'O₂ gas', 'CH₄ gas'],
        correctIndex: 1,
        explanation: 'Carboxylic acids react with bicarbonates to liberate carbon dioxide (CO₂).',
      },
    ],
  },
  {
    id: 'prac-10-soap-water',
    number: 10,
    discipline: 'Chemistry',
    name: 'Cleaning Capacity of Soap in Soft and Hard Water',
    chapterTopic: 'Ch. 4: Carbon and its Compounds · Soaps & Detergents',
    aim: 'To study the comparative cleaning capacity of a sample of soap in soft water and hard water.',
    apparatus: ['Two test tubes (A & B)', 'Distilled (soft) water', 'Hard water (or water + CaCl₂/MgSO₄)', 'Equal soap solution', 'Measuring cylinder & scale', 'Two identically oil-stained cloth pieces'],
    scientificPrinciple: 'Soaps (sodium/potassium salts of long-chain fatty acids) form abundant lather and micelles in soft water, whereas Ca²⁺ and Mg²⁺ ions in hard water react with soap to form insoluble scum.',
    theory: '2C₁₇H₃₅COONa + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ (insoluble scum) + 2Na⁺. Scum reduces lather and hinders grease emulsification.',
    procedure: [
      'Pour 10 mL soft (distilled) water into tube A and 10 mL hard water into tube B.',
      'Add an equal volume (2 mL) of soap solution to both tubes.',
      'Cork and shake both tubes vigorously an equal number of times (e.g., 20 shakes).',
      'Measure foam height in each tube and note white curdy precipitate (scum) formation.',
      'Compare stain removal on two identical oil-spotted cloth swatches washed in each tube.',
    ],
    observationTable: {
      headers: ['Water Type', 'Foam Height', 'Scum Formation', 'Cleaning Effectiveness'],
      rows: [
        ['Soft Water (Tube A)', 'High, rich lather', 'None', 'High — oil stain cleans readily'],
        ['Hard Water (Tube B)', 'Very little lather', 'White curdy scum forms', 'Poor — stain remains partially'],
      ],
    },
    calculations: 'Compare measured foam column lengths (cm) between Tube A and Tube B under identical shaking.',
    resultFindings: 'Soap cleans far more effectively in soft water than in hard water, where Ca²⁺/Mg²⁺ ions waste soap as insoluble scum.',
    precautions: [
      'Use identical volumes of water and soap solution in both test tubes.',
      'Shake both tubes equally and measure foam height immediately.',
      'Use identical fabric pieces with equal-sized oil spots.',
    ],
    vivaQuestions: [
      { q: 'Which dissolved ions cause hardness in water?', a: 'Calcium (Ca²⁺) and Magnesium (Mg²⁺) ions.' },
      { q: 'Why do synthetic detergents still lather in hard water?', a: 'Their calcium and magnesium salts remain soluble in water and do not form scum.' },
    ],
    practiceMcqs: [
      {
        id: 'p10-q1',
        question: 'The insoluble white curdy substance formed when soap reacts with hard water is called:',
        options: ['Micelle', 'Scum', 'Emulsion', 'Ester'],
        correctIndex: 1,
        explanation: 'Ca²⁺ and Mg²⁺ ions react with soap molecules to precipitate insoluble scum.',
      },
    ],
  },
  {
    id: 'prac-11-focal-length',
    number: 11,
    discipline: 'Physics',
    name: 'Focal Length of a Concave Mirror and Convex Lens',
    chapterTopic: 'Ch. 9: Light – Reflection and Refraction · Focal Length',
    aim: 'To determine the approximate focal length of (i) a concave mirror and (ii) a convex lens by obtaining a sharp image of a sufficiently distant object on a screen.',
    apparatus: ['Concave mirror & mirror holder', 'Convex lens & lens holder', 'White screen on stand', 'Metre scale', 'Safe classroom setup viewing a distant window landmark'],
    scientificPrinciple: 'Light rays from a sufficiently distant object arrive nearly parallel to the principal axis and converge at the principal focus after reflection (concave mirror) or refraction (convex lens). Hence f ≈ distance between optical element and sharp screen image.',
    theory: 'From thin lens formula 1/f = 1/v − 1/u and mirror formula 1/f = 1/v + 1/u: when |u| → ∞, 1/u → 0, giving v ≈ f. The real, inverted, highly diminished image forms directly on the focal plane.',
    procedure: [
      'Mount the convex lens (or concave mirror) vertically on a holder facing a bright, sufficiently distant outdoor landmark (such as a distant tree or building seen through an open classroom window) under teacher supervision.',
      'Place the white screen behind the convex lens (or on the same side slightly off-axis for a concave mirror).',
      'Slide the screen slowly forward and backward along a metre scale until the sharpest, inverted image appears.',
      'Record the scale positions of the lens/mirror and the screen, and compute f = |x_screen − x_lens|.',
      'Repeat three times with different starting positions and calculate the mean focal length.',
    ],
    observationTable: {
      headers: ['Trial', 'Distant Object (Safe Landmark)', 'Lens Position (cm)', 'Screen Position (cm)', 'Focal Length f (cm)'],
      rows: [
        ['1', 'Distant classroom window grill', '20.0', '35.2', '15.2'],
        ['2', 'Distant tree outside window', '25.0', '40.0', '15.0'],
        ['3', 'Distant school building', '30.0', '44.8', '14.8'],
      ],
    },
    calculations: 'Mean focal length f_avg = (f₁ + f₂ + f₃) / 3 = (15.2 + 15.0 + 14.8) / 3 = 15.0 cm.',
    resultFindings: 'The approximate focal length equals the mean distance between the convex lens (or concave mirror) and the sharp real image of a sufficiently distant object.',
    precautions: [
      'SAFETY: Never look at the Sun through a lens or mirror, and never focus sunlight onto paper, skin, or classroom objects. Always use a safe distant landmark under teacher supervision.',
      'Keep the lens/mirror holder and screen strictly vertical and parallel to each other.',
      'Measure distances accurately along the metre scale without parallax error.',
    ],
    vivaQuestions: [
      { q: 'Why are rays from a distant object assumed parallel?', a: 'When object distance is very large compared to focal length, the angular divergence of rays reaching the lens aperture is negligible.' },
      { q: 'What is the nature of the image formed on the screen?', a: 'Real, inverted, and highly diminished.' },
    ],
    practiceMcqs: [
      {
        id: 'p11-q1',
        question: 'A student obtains a sharp image of a distant tree at 42.5 cm on a metre scale when a convex lens is placed at 24.5 cm. The approximate focal length is:',
        options: ['67.0 cm', '18.0 cm', '24.5 cm', '9.0 cm'],
        correctIndex: 1,
        explanation: 'f = |42.5 − 24.5| = 18.0 cm.',
      },
    ],
    hasDedicatedInteractiveLab: true,
  },
  {
    id: 'prac-12-glass-slab',
    number: 12,
    discipline: 'Physics',
    name: 'Refraction Through a Rectangular Glass Slab',
    chapterTopic: 'Ch. 9: Light – Reflection and Refraction · Lateral Displacement',
    aim: 'To trace the path of a ray of light passing through a rectangular glass slab for different angles of incidence, measure angles i, r, and e, and interpret the result.',
    apparatus: ['Rectangular glass slab', 'Drawing board & white sheet', '4 optical pins', 'Protractor, ruler & sharp pencil'],
    scientificPrinciple: 'Light bends towards the normal when entering denser glass from air (i > r) and bends away from the normal when emerging back into air (r < e), making the emergent ray parallel to the incident ray (∠i ≈ ∠e).',
    theory: 'By Snell’s law, sin(i)/sin(r) = n (refractive index of glass ≈ 1.5). Because opposite faces of the slab are parallel, the emergent ray suffers lateral displacement without angular deviation.',
    procedure: [
      'Fix a white sheet on a drawing board, place the glass slab in the centre, and trace its outline ABCD.',
      'Draw a normal at point O on face AB and an incident ray at angle i = 30°; fix two vertical pins P₁ and P₂ at least 5 cm apart on it.',
      'Look through opposite face CD and fix two more pins P₃ and P₄ in exact straight alignment with the images of P₁ and P₂.',
      'Remove the slab and pins, join P₃P₄ to meet CD at O′, join OO′ as the refracted ray, and measure ∠i, ∠r, and ∠e.',
      'Repeat for ∠i = 45° and ∠i = 60°.',
    ],
    observationTable: {
      headers: ['Trial', 'Angle of Incidence ∠i', 'Angle of Refraction ∠r', 'Angle of Emergence ∠e', '∠i − ∠e'],
      rows: [
        ['1', '30°', '19°', '30°', '0°'],
        ['2', '45°', '28°', '45°', '0°'],
        ['3', '60°', '35°', '60°', '0°'],
      ],
    },
    calculations: 'Refractive index n = sin(i) / sin(r) ≈ sin(45°) / sin(28°) ≈ 0.707 / 0.469 ≈ 1.51.',
    resultFindings: 'Angle of incidence equals angle of emergence (∠i ≈ ∠e), ∠i > ∠r, and the emergent ray is laterally displaced parallel to the incident ray.',
    precautions: [
      'Keep pins strictly vertical and spaced 5–8 cm apart.',
      'Align the feet (bases) of the pins while sighting through the glass slab.',
      'Do not let the glass slab shift from its drawn outline during pin placement.',
    ],
    vivaQuestions: [
      { q: 'Why is the emergent ray parallel to the incident ray?', a: 'Bending towards the normal at the first face is exactly reversed by equal bending away from the normal at the parallel opposite face.' },
      { q: 'How does lateral displacement vary with slab thickness?', a: 'Lateral displacement increases with greater glass slab thickness and larger angle of incidence.' },
    ],
    practiceMcqs: [
      {
        id: 'p12-q1',
        question: 'For a light ray passing through a rectangular glass slab in air, which relation holds accurately?',
        options: ['∠i = ∠r > ∠e', '∠i ≈ ∠e and ∠i > ∠r', '∠i < ∠r < ∠e', '∠e = 90° always'],
        correctIndex: 1,
        explanation: 'Light bends towards the normal entering glass (∠i > ∠r) and emerges parallel to the incident ray (∠i ≈ ∠e).',
      },
    ],
  },
  {
    id: 'prac-13-binary-budding',
    number: 13,
    discipline: 'Biology',
    name: 'Binary Fission in Amoeba and Budding in Yeast & Hydra',
    chapterTopic: 'Ch. 7: How do Organisms Reproduce? · Asexual Reproduction',
    aim: 'To study (a) binary fission in Amoeba and (b) budding in Yeast and Hydra using permanent prepared microscope slides.',
    apparatus: ['Compound microscope', 'Permanent prepared slides of binary fission in Amoeba, budding in Yeast, and budding in Hydra'],
    scientificPrinciple: 'Asexual reproduction involves a single parent producing genetically identical daughter organisms via mitotic cell division without gamete fusion.',
    theory: 'In Amoeba binary fission, karyokinesis (nuclear elongation & division) is followed by cytokinesis (cytoplasmic constriction) forming two daughter amoebae. In Yeast and Hydra, a small lateral outgrowth (bud) grows, receives a nucleus (or differentiates tentacles in Hydra), and detaches as a new individual.',
    procedure: [
      'Clean the microscope mirror/light source and objective lenses gently.',
      'Mount the permanent slide of Amoeba binary fission on the stage, focus under low power (10×), then observe nuclear & cytoplasmic division under high power (45×).',
      'Replace with the prepared slide of budding in Yeast and observe chains of unequal-sized buds.',
      'Observe the prepared slide of Hydra under low power to identify the parent body, tentacles, and developing lateral bud.',
      'Draw labeled diagrams of each stage observed.',
    ],
    observationTable: {
      headers: ['Organism', 'Mode of Reproduction', 'Key Microscopic Observations'],
      rows: [
        ['Amoeba', 'Binary Fission', 'Elongated dividing nucleus, central cytoplasmic constriction, two equal daughter cells'],
        ['Yeast', 'Budding (Unicellular)', 'Small protuberance on parent cell, nuclear division into bud, occasional bud chains'],
        ['Hydra', 'Budding (Multicellular)', 'Lateral multicellular bud near base developing mouth & tentacles before detaching'],
      ],
    },
    calculations: 'Compare parent-to-daughter symmetry: equal division in binary fission vs. unequal initial outgrowth in budding.',
    resultFindings: 'Prepared slides confirm binary fission in Amoeba and budding in both unicellular Yeast and multicellular Hydra.',
    precautions: [
      'Always focus first under low power using coarse adjustment before switching to high power with fine adjustment.',
      'Handle glass prepared slides by their edges to avoid smudges or breakage.',
    ],
    vivaQuestions: [
      { q: 'Which occurs first during binary fission in Amoeba — nuclear or cytoplasmic division?', a: 'Nuclear division (karyokinesis) occurs first, followed by cytoplasmic division (cytokinesis).' },
      { q: 'How does budding in Hydra differ from budding in Yeast?', a: 'Yeast is unicellular so the bud is a single cell outgrowth, whereas Hydra is multicellular and grows a bud by repeated mitotic cell division.' },
    ],
    practiceMcqs: [
      {
        id: 'p13-q1',
        question: 'In binary fission of Amoeba, the correct sequence of stages is:',
        options: [
          'Cytokinesis → Karyokinesis → Two daughter cells',
          'Nuclear elongation → Nuclear division → Cytoplasmic constriction → Two daughter amoebae',
          'Bud formation → Tentacle growth → Detachment',
          'Spore formation → Cyst rupture',
        ],
        correctIndex: 1,
        explanation: 'The nucleus elongates and divides first, followed by constriction of the cytoplasm into two daughter cells.',
      },
    ],
  },
  {
    id: 'prac-14-prism',
    number: 14,
    discipline: 'Physics',
    name: 'Refraction Through a Glass Prism',
    chapterTopic: 'Ch. 10: The Human Eye and the Colourful World · Prism Deviation',
    aim: 'To trace the path of a ray of light passing through a triangular glass prism and measure the angle of incidence (i), emergence (e), prism (A), and deviation (D).',
    apparatus: ['Triangular glass prism (A = 60°)', 'Drawing board & white sheet', '4 optical pins', 'Protractor, scale & sharp pencil'],
    scientificPrinciple: 'Because the two refracting faces of a prism are inclined at angle A (not parallel), a light ray bends towards the base at both faces, producing a net angle of deviation D where ∠i + ∠e = ∠A + ∠D.',
    theory: 'At the first air–glass boundary, the ray bends towards the normal; at the second glass–air boundary, it bends away from the normal, further towards the base of the prism.',
    procedure: [
      'Place the triangular prism on a fixed white sheet and draw its triangular boundary ABC.',
      'Draw a normal on face AB and an incident ray at ∠i = 40°; fix pins P₁ and P₂ vertically on it.',
      'Sight through face AC and fix pins P₃ and P₄ aligned with the refracted images of P₁ and P₂.',
      'Remove the prism, draw the emergent ray through P₃P₄, extend incident ray forward and emergent ray backward to intersect, and measure angle of deviation ∠D.',
      'Verify ∠i + ∠e ≈ ∠A + ∠D.',
    ],
    observationTable: {
      headers: ['Angle of Prism ∠A', 'Angle of Incidence ∠i', 'Angle of Emergence ∠e', 'Angle of Deviation ∠D'],
      rows: [
        ['60°', '35°', '66°', '41°'],
        ['60°', '45°', '53°', '38°'],
        ['60°', '55°', '44°', '39°'],
      ],
    },
    calculations: 'Check relation: for trial 2, ∠i + ∠e = 45° + 53° = 98° and ∠A + ∠D = 60° + 38° = 98°.',
    resultFindings: 'A light ray passing through a glass prism always bends towards the base, and ∠i + ∠e = ∠A + ∠D.',
    precautions: [
      'Use an angle of incidence between 30° and 60° for clear pin alignment.',
      'Place pins at least 5 cm apart and keep them strictly vertical.',
      'Use a sharp pencil to draw clean rays and measure angles accurately.',
    ],
    vivaQuestions: [
      { q: 'What is the angle of deviation D?', a: 'The angle between the extended direction of the incident ray and the emergent ray.' },
      { q: 'Which direction does a light ray bend while passing through a prism?', a: 'Towards the base of the prism.' },
    ],
    practiceMcqs: [
      {
        id: 'p14-q1',
        question: 'In a glass prism experiment, the relationship connecting ∠A, ∠D, ∠i, and ∠e is:',
        options: ['∠i + ∠D = ∠A + ∠e', '∠i + ∠e = ∠A + ∠D', '∠i − ∠e = ∠A + ∠D', '∠A + ∠i = ∠e + ∠D'],
        correctIndex: 1,
        explanation: 'The standard prism geometry identity is ∠i + ∠e = ∠A + ∠D.',
      },
    ],
  },
  {
    id: 'prac-15-dicot-seed',
    number: 15,
    discipline: 'Biology',
    name: 'Identification of Parts of a Dicot Seed Embryo',
    chapterTopic: 'Ch. 7: How do Organisms Reproduce? · Seed Germination & Embryo',
    aim: 'To identify the different parts of an embryo of a dicot seed (pea, Bengal gram, or red kidney bean).',
    apparatus: ['Soaked dicot seeds (gram / rajma / pea)', 'Petri dish & moist cotton', 'Forceps & dissecting needle', 'Hand magnifying lens'],
    scientificPrinciple: 'A dicot seed consists of a protective seed coat (testa & tegmen) enclosing an embryo with two fleshy cotyledons (storing food) and an embryonal axis composed of a plumule (future shoot) and radicle (future root).',
    theory: 'Soaking seeds overnight softens the testa and activates hydration so the two cotyledons can be separated gently without damaging the delicate embryonal axis.',
    procedure: [
      'Soak healthy gram or red kidney bean seeds in water overnight, then keep them on moist cotton for a few hours.',
      'Observe the outer seed coat (testa), scar (hilum), and tiny pore (micropyle) using a magnifying lens.',
      'Gently peel off the softened seed coat with forceps.',
      'Carefully open the two fleshy cotyledons apart using a needle without breaking the attached embryonal axis.',
      'Identify the plumule (with tiny folded leaves) and radicle (pointed lower tip) under a hand lens and draw a labeled diagram.',
    ],
    observationTable: {
      headers: ['Embryo Part', 'Appearance & Position', 'Function'],
      rows: [
        ['Cotyledons (2)', 'Two thick, fleshy cream-coloured lobes', 'Store reserve food for the growing embryo'],
        ['Plumule', 'Upper end of embryonal axis with tiny folded leaves', 'Develops into the future shoot system'],
        ['Radicle', 'Lower pointed end near micropyle', 'Develops into the future root system'],
      ],
    },
    calculations: 'Label all 4 key structures accurately: seed coat, two cotyledons, plumule, and radicle.',
    resultFindings: 'The dicot seed embryo clearly exhibits two food-storing cotyledons attached to an embryonal axis bearing a plumule and a radicle.',
    precautions: [
      'Soak seeds adequately so the seed coat peels smoothly without crushing the embryo.',
      'Separate the cotyledons gently so the fragile plumule and radicle remain intact.',
      'Keep the dissected embryo moist during observation.',
    ],
    vivaQuestions: [
      { q: 'What is the function of the micropyle in a seed?', a: 'It allows water and oxygen to enter the seed during germination.' },
      { q: 'Which part of the embryo grows first during germination?', a: 'The radicle emerges first to anchor the seedling and absorb water.' },
    ],
    practiceMcqs: [
      {
        id: 'p15-q1',
        question: 'In a dicot seed embryo, the plumule and radicle develop respectively into:',
        options: [
          'Root and shoot',
          'Shoot and root',
          'Seed coat and cotyledon',
          'Flower and fruit directly',
        ],
        correctIndex: 1,
        explanation: 'The plumule grows upwards into the shoot, while the radicle grows downwards into the root.',
      },
    ],
  },
];
