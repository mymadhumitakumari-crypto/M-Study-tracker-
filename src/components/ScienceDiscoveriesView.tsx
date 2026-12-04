import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Language } from '../types/study';

interface DiscoveryTopic {
  id: string;
  category: string;
  title: string;
  explanation: string;
  scientificPrinciple: string;
  illustrationKey:
    | 'fact'
    | 'space'
    | 'body'
    | 'nature'
    | 'tech'
    | 'invention'
    | 'experiment'
    | 'how_works';
  quiz: {
    question: string;
    options: [string, string, string, string];
    correctIndex: 0 | 1 | 2 | 3;
    explanation: string;
  };
}

const DISCOVERY_TOPICS: DiscoveryTopic[] = [
  {
    id: 'disc-facts',
    category: 'Amazing Science Facts',
    title: 'Why the Sky Appears Blue & Sunsets Turn Red',
    explanation:
      'Sunlight contains all wavelengths of visible light. Tiny air molecules scatter shorter blue wavelengths far more strongly than longer red wavelengths, filling the daytime sky with blue light.',
    scientificPrinciple:
      'Rayleigh Scattering: Scattering intensity is inversely proportional to the fourth power of wavelength (I ∝ 1/λ⁴). At sunset, sunlight travels a longer atmospheric path so blue scatters away and red reaches our eyes.',
    illustrationKey: 'fact',
    quiz: {
      question: 'Which colour of visible light is scattered the most by fine atmospheric molecules?',
      options: ['Red', 'Orange', 'Blue / Violet', 'Yellow'],
      correctIndex: 2,
      explanation: 'Shorter wavelengths (blue/violet) scatter much more strongly than longer red wavelengths.',
    },
  },
  {
    id: 'disc-space',
    category: 'Space & Astronomy',
    title: 'How Stars Twinkle While Planets Shine Steadily',
    explanation:
      'Stars are so far away they act like single point sources of light. As starlight passes through moving layers of Earth’s atmosphere of varying refractive index, its apparent position shifts rapidly.',
    scientificPrinciple:
      'Atmospheric Refraction: Continuous bending of light across turbulent air layers causes point-sized stars to fluctuate in brightness, while closer planets appear as extended discs whose variations average out.',
    illustrationKey: 'space',
    quiz: {
      question: 'Why do planets generally NOT twinkle like distant stars?',
      options: [
        'Planets produce their own steady light',
        'Planets act as extended collections of many point sources whose refraction averages out',
        'Earth’s atmosphere does not refract planetary light',
        'Planets orbit inside Earth’s atmosphere',
      ],
      correctIndex: 1,
      explanation: 'Because planets are much closer, they appear as extended sources so light fluctuations from individual points cancel out.',
    },
  },
  {
    id: 'disc-body',
    category: 'Human Body',
    title: 'Double Circulation in the Human Heart',
    explanation:
      'Human blood passes through the four-chambered heart twice during each complete cycle: once to the lungs to pick up oxygen (pulmonary circuit), and once to the entire body (systemic circuit).',
    scientificPrinciple:
      'Separation of Oxygenated & Deoxygenated Blood: A complete muscular septum prevents mixing, supplying high-efficiency oxygen delivery required by warm-blooded mammals.',
    illustrationKey: 'body',
    quiz: {
      question: 'Which chamber of the human heart pumps oxygenated blood to the entire body via the aorta?',
      options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'],
      correctIndex: 3,
      explanation: 'The thick-walled left ventricle pumps high-pressure oxygenated blood into the aorta.',
    },
  },
  {
    id: 'disc-nature',
    category: 'Nature & Environment',
    title: 'The 10% Law of Energy Flow in Ecosystems',
    explanation:
      'Only about 10% of the energy stored at one trophic level is transferred to the next consumer level; the remaining 90% is used in respiration, movement, and lost as heat.',
    scientificPrinciple:
      'Unidirectional Energy Flow & Lindeman’s 10% Law: Because usable energy drops sharply at each step, food chains rarely exceed 3 to 4 trophic levels.',
    illustrationKey: 'nature',
    quiz: {
      question: 'If green plants capture 10,000 J of chemical energy, approximately how much reaches secondary consumers?',
      options: ['1,000 J', '100 J', '10 J', '5,000 J'],
      correctIndex: 1,
      explanation: 'Plants (10,000 J) → Primary consumers (1,000 J) → Secondary consumers (100 J).',
    },
  },
  {
    id: 'disc-tech',
    category: 'Everyday Technology',
    title: 'How LEDs Save Over 80% Electricity Over Filament Bulbs',
    explanation:
      'Old incandescent bulbs waste most electrical energy heating a tungsten filament until it glows, whereas Light Emitting Diodes (LEDs) emit light directly when electrons recombine across a semiconductor junction.',
    scientificPrinciple:
      'Electroluminescence vs. Joule Heating (H = I²Rt): Minimising resistive heat loss drastically increases luminous efficiency (lumens per watt).',
    illustrationKey: 'tech',
    quiz: {
      question: 'Why does a tungsten filament bulb waste more electricity than an LED of equal brightness?',
      options: [
        'It emits most input energy as heat via Joule heating',
        'It uses AC instead of DC',
        'Tungsten has zero resistance',
        'LEDs do not follow conservation of energy',
      ],
      correctIndex: 0,
      explanation: 'Incandescent lamps rely on heating a filament to ~2500 °C, radiating most energy as infrared heat.',
    },
  },
  {
    id: 'disc-invention',
    category: 'Scientific Inventions',
    title: 'Electromagnetic Induction & Modern Power Generators',
    explanation:
      'Michael Faraday discovered in 1831 that changing the magnetic field through a coil induces an electric current—the breakthrough behind hydroelectric, wind, and thermal power stations.',
    scientificPrinciple:
      'Faraday’s Law of Electromagnetic Induction: Mechanical rotation of a coil inside a magnetic field converts kinetic energy directly into alternating electrical current.',
    illustrationKey: 'invention',
    quiz: {
      question: 'Who discovered electromagnetic induction, enabling modern electric generators?',
      options: ['Georg Simon Ohm', 'Michael Faraday', 'Isaac Newton', 'Gregor Mendel'],
      correctIndex: 1,
      explanation: 'Michael Faraday demonstrated electromagnetic induction in 1831.',
    },
  },
  {
    id: 'disc-experiment',
    category: 'Simple Educational Experiments',
    title: 'Kitchen Red Cabbage Natural pH Indicator',
    explanation:
      'Steeping chopped red cabbage leaves in warm water yields a purple anthocyanin extract that turns pink-red in lemon juice (acid) and bluish-green in baking soda solution (base).',
    scientificPrinciple:
      'Anthocyanin Pigment Equilibrium: Hydrogen ion concentration alters the molecular structure of anthocyanin, shifting which wavelengths of light it absorbs.',
    illustrationKey: 'experiment',
    quiz: {
      question: 'What colour does red cabbage indicator typically turn when mixed with mild baking soda solution?',
      options: ['Deep red', 'Bluish-green', 'Colourless', 'Black'],
      correctIndex: 1,
      explanation: 'Anthocyanin shifts from purple (neutral) to bluish-green in basic solutions.',
    },
  },
  {
    id: 'disc-how-works',
    category: 'How Things Work',
    title: 'How a Domestic Electric Fuse & MCB Protect Homes',
    explanation:
      'During an overload or short circuit, current surges dangerously high. A fuse wire melts immediately or a Miniature Circuit Breaker (MCB) trips an electromagnet switch, cutting supply before wiring catches fire.',
    scientificPrinciple:
      'Joule’s Law of Heating (H = I²Rt): A thin tin-lead alloy fuse wire has low melting point and higher resistance, intentionally melting first when I exceeds the safe rating.',
    illustrationKey: 'how_works',
    quiz: {
      question: 'A safety fuse is always connected in series with which wire in domestic circuits?',
      options: ['Earth wire', 'Live wire', 'Neutral wire only', 'Parallel to the appliance'],
      correctIndex: 1,
      explanation: 'Connecting the fuse in series on the live wire disconnects high-potential supply immediately when tripped.',
    },
  },
];

const DiscoveryIllustration: React.FC<{ kind: DiscoveryTopic['illustrationKey'] }> = ({ kind }) => {
  return (
    <svg
      viewBox="0 0 280 120"
      className="w-full h-28 rounded-xl bg-blue-50/70 dark:bg-slate-950 border border-blue-100 dark:border-slate-800"
      aria-hidden="true"
    >
      {kind === 'fact' && (
        <>
          <circle cx="48" cy="40" r="18" fill="#fbbf24" />
          <line x1="72" y1="40" x2="180" y2="40" stroke="#2563eb" strokeWidth="2.5" strokeDasharray="5 3" />
          <line x1="180" y1="40" x2="215" y2="20" stroke="#3b82f6" strokeWidth="2" />
          <line x1="180" y1="40" x2="215" y2="62" stroke="#3b82f6" strokeWidth="2" />
          <line x1="72" y1="46" x2="245" y2="80" stroke="#ef4444" strokeWidth="2.5" />
          <circle cx="180" cy="40" r="6" fill="#1d4ed8" />
        </>
      )}
      {kind === 'space' && (
        <>
          <rect x="0" y="0" width="280" height="120" rx="10" fill="#0f172a" />
          <circle cx="48" cy="30" r="4" fill="#fde047" />
          <path d="M 54 32 Q 110 48 165 62 T 235 96" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M 10 92 Q 140 72 270 92" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />
          <circle cx="235" cy="96" r="10" fill="#2563eb" />
        </>
      )}
      {kind === 'body' && (
        <>
          <rect x="110" y="34" width="60" height="52" rx="14" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <line x1="140" y1="34" x2="140" y2="86" stroke="#dc2626" strokeWidth="2" />
          <path d="M 110 50 C 55 50 55 24 110 24" fill="none" stroke="#2563eb" strokeWidth="2.5" />
          <path d="M 170 70 C 225 70 225 96 170 96" fill="none" stroke="#dc2626" strokeWidth="2.5" />
          <text x="26" y="42" className="fill-blue-700 text-[10px] font-bold">Lungs</text>
          <text x="218" y="88" className="fill-red-700 text-[10px] font-bold">Body</text>
        </>
      )}
      {kind === 'nature' && (
        <>
          <polygon points="140,14 235,104 45,104" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
          <line x1="76" y1="74" x2="204" y2="74" stroke="#15803d" strokeWidth="1.5" />
          <line x1="108" y1="44" x2="172" y2="44" stroke="#15803d" strokeWidth="1.5" />
          <text x="116" y="94" className="fill-emerald-900 text-[10px] font-bold">10,000 J</text>
          <text x="122" y="64" className="fill-emerald-900 text-[10px] font-bold">1,000 J</text>
          <text x="128" y="36" className="fill-emerald-900 text-[10px] font-bold">100 J</text>
        </>
      )}
      {kind === 'tech' && (
        <>
          <rect x="95" y="38" width="90" height="44" rx="10" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
          <line x1="140" y1="38" x2="140" y2="82" stroke="#1d4ed8" strokeWidth="2" />
          <text x="110" y="64" className="fill-blue-900 text-[11px] font-bold">P</text>
          <text x="158" y="64" className="fill-blue-900 text-[11px] font-bold">N</text>
          <line x1="140" y1="34" x2="122" y2="14" stroke="#eab308" strokeWidth="2.5" />
          <line x1="140" y1="34" x2="140" y2="10" stroke="#eab308" strokeWidth="2.5" />
          <line x1="140" y1="34" x2="158" y2="14" stroke="#eab308" strokeWidth="2.5" />
        </>
      )}
      {kind === 'invention' && (
        <>
          <rect x="34" y="36" width="46" height="48" rx="6" fill="#ef4444" />
          <text x="51" y="65" className="fill-white text-[14px] font-bold">N</text>
          <rect x="200" y="36" width="46" height="48" rx="6" fill="#2563eb" />
          <text x="217" y="65" className="fill-white text-[14px] font-bold">S</text>
          <ellipse cx="140" cy="60" rx="34" ry="20" fill="none" stroke="#0f172a" strokeWidth="3" />
          <line x1="82" y1="60" x2="198" y2="60" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
        </>
      )}
      {kind === 'experiment' && (
        <>
          <rect x="65" y="30" width="32" height="66" rx="12" fill="#fda4af" stroke="#e11d48" strokeWidth="2" />
          <rect x="124" y="30" width="32" height="66" rx="12" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="2" />
          <rect x="183" y="30" width="32" height="66" rx="12" fill="#6ee7b7" stroke="#059669" strokeWidth="2" />
          <text x="68" y="110" className="fill-rose-700 text-[10px] font-bold">Acid</text>
          <text x="122" y="110" className="fill-violet-700 text-[10px] font-bold">Neutral</text>
          <text x="186" y="110" className="fill-emerald-700 text-[10px] font-bold">Base</text>
        </>
      )}
      {kind === 'how_works' && (
        <>
          <line x1="30" y1="60" x2="95" y2="60" stroke="#dc2626" strokeWidth="3" />
          <rect x="95" y="42" width="90" height="36" rx="8" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2" />
          <path d="M 108 60 Q 124 48 140 60 T 172 60" fill="none" stroke="#d97706" strokeWidth="2.5" />
          <line x1="185" y1="60" x2="250" y2="60" stroke="#dc2626" strokeWidth="3" />
          <text x="108" y="96" className="fill-slate-700 text-[10px] font-bold">Fuse Element</text>
        </>
      )}
    </svg>
  );
};

export const ScienceDiscoveriesView: React.FC<{ language: Language }> = ({
  language,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const categories = ['All', ...DISCOVERY_TOPICS.map((d) => d.category)];
  const visible =
    selectedCategory === 'All'
      ? DISCOVERY_TOPICS
      : DISCOVERY_TOPICS.filter((d) => d.category === selectedCategory);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {language === 'hi' ? 'विज्ञान खोजें (Science Discoveries)' : 'Science Discoveries'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Explore 8 real-world science domains with clear principles, visual diagrams, and quick knowledge checks
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Discovery Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visible.map((item) => {
          const picked = quizAnswers[item.id];
          return (
            <article
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {item.category}
                </p>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h2>
                <DiscoveryIllustration kind={item.illustrationKey} />
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.explanation}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl p-3 leading-relaxed">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Scientific Principle:
                  </span>{' '}
                  {item.scientificPrinciple}
                </p>
              </div>

              {/* Interactive Topic Quiz */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2.5">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Quick Quiz: {item.quiz.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.quiz.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrect = item.quiz.correctIndex === idx;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-blue-400';
                    if (picked !== undefined) {
                      if (isCorrect)
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                      else if (isPicked)
                        cls =
                          'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [item.id]: idx }))
                        }
                        className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                      >
                        <span>{opt}</span>
                        {picked !== undefined && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {picked !== undefined && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {item.quiz.explanation}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
