import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import type { Language } from '../types/study';
import {
  solveOhmsLaw,
  solveSnellRefraction,
  solveSphericalMirror,
  solveThinLens,
  solveTwoResistorCircuit,
} from '../utils/physicsMath';

interface VirtualPhysicsLabViewProps {
  language: Language;
}

type SimType =
  | 'convex_lens'
  | 'concave_lens'
  | 'concave_mirror'
  | 'convex_mirror'
  | 'refraction'
  | 'ohms_law'
  | 'circuits';

const SIM_TABS: Array<{ id: SimType; label: string }> = [
  { id: 'convex_lens', label: 'Convex Lens' },
  { id: 'concave_lens', label: 'Concave Lens' },
  { id: 'concave_mirror', label: 'Concave Mirror' },
  { id: 'convex_mirror', label: 'Convex Mirror' },
  { id: 'refraction', label: 'Reflection & Refraction' },
  { id: 'ohms_law', label: "Ohm's Law" },
  { id: 'circuits', label: 'Series & Parallel' },
];

export const VirtualPhysicsLabView: React.FC<VirtualPhysicsLabViewProps> = ({
  language,
}) => {
  const [activeSim, setActiveSim] = useState<SimType>('convex_lens');

  // Optics sliders
  const [focalMag, setFocalMag] = useState(15);
  const [objDist, setObjDist] = useState(32);

  // Refraction sliders
  const [angleI, setAngleI] = useState(35);
  const [mediumPreset, setMediumPreset] = useState<'air_glass' | 'air_water' | 'glass_air'>('air_glass');

  // Ohm's law sliders
  const [ohmVoltage, setOhmVoltage] = useState(6);
  const [ohmResistance, setOhmResistance] = useState(5);

  // Series / Parallel sliders
  const [circuitMode, setCircuitMode] = useState<'series' | 'parallel'>('series');
  const [circuitVoltage, setCircuitVoltage] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);

  const opticsResult = useMemo(() => {
    if (activeSim === 'convex_lens') return solveThinLens(focalMag, objDist);
    if (activeSim === 'concave_lens') return solveThinLens(-focalMag, objDist);
    if (activeSim === 'concave_mirror') return solveSphericalMirror(-focalMag, objDist);
    if (activeSim === 'convex_mirror') return solveSphericalMirror(focalMag, objDist);
    return null;
  }, [activeSim, focalMag, objDist]);

  const refrIndices =
    mediumPreset === 'air_glass'
      ? { n1: 1.0, n2: 1.5, m1: 'Air (n = 1.00)', m2: 'Glass (n = 1.50)' }
      : mediumPreset === 'air_water'
        ? { n1: 1.0, n2: 1.33, m1: 'Air (n = 1.00)', m2: 'Water (n = 1.33)' }
        : { n1: 1.5, n2: 1.0, m1: 'Glass (n = 1.50)', m2: 'Air (n = 1.00)' };

  const refrResult = useMemo(
    () => solveSnellRefraction(angleI, refrIndices.n1, refrIndices.n2),
    [angleI, refrIndices.n1, refrIndices.n2]
  );

  const ohmResult = useMemo(
    () => solveOhmsLaw(ohmVoltage, ohmResistance),
    [ohmVoltage, ohmResistance]
  );

  const circuitResult = useMemo(
    () => solveTwoResistorCircuit(circuitVoltage, r1, r2, circuitMode),
    [circuitVoltage, r1, r2, circuitMode]
  );

  // Helper geometry for lenses & mirrors
  const cx = 310;
  const cy = 140;
  const scale = 4;
  const clampX = (x: number) => Math.max(24, Math.min(596, x));
  const objX = clampX(cx - objDist * scale);
  const objH = 44;
  const objTopY = cy - objH;

  const imgX =
    opticsResult && opticsResult.imageDistanceCm !== null
      ? clampX(cx + opticsResult.imageDistanceCm * scale)
      : null;
  const imgH =
    opticsResult && opticsResult.magnification !== null
      ? Math.max(-74, Math.min(74, objH * opticsResult.magnification))
      : 0;
  const imgTopY = cy - imgH;

  const isMirror = activeSim === 'concave_mirror' || activeSim === 'convex_mirror';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {language === 'hi' ? 'वर्चुअल फ़िज़िक्स लैब (7 सिमुलेशन)' : 'Virtual Physics Lab (7 Interactive Models)'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Interactive CBSE Class 10 Optics & Electricity ray diagrams, circuit visualizations, and formula solvers
        </p>
      </div>

      {/* Explicit Educational Model Label */}
      <div
        role="note"
        className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-blue-950 dark:text-blue-200"
      >
        <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
        <span>
          <strong>Educational Model:</strong> All diagrams and values below are idealised mathematical
          simulations for conceptual learning — not real physical laboratory measurements.
        </span>
      </div>

      {/* Simulation Selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SIM_TABS.map((sim) => (
          <button
            key={sim.id}
            type="button"
            onClick={() => setActiveSim(sim.id)}
            className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeSim === sim.id
                ? 'bg-blue-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
            }`}
          >
            {sim.label}
          </button>
        ))}
      </div>

      {/* OPTICS SIMULATIONS (4 models: Convex/Concave Lens & Concave/Convex Mirror) */}
      {opticsResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {SIM_TABS.find((s) => s.id === activeSim)?.label} — Live Ray Diagram
            </h2>
            <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-2">
              <svg viewBox="0 0 620 280" className="w-full min-w-[440px] h-auto">
                {/* Principal Axis */}
                <line x1="16" y1={cy} x2="604" y2={cy} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Optical Element */}
                {activeSim === 'convex_lens' && (
                  <path
                    d={`M ${cx} ${cy - 88} Q ${cx + 20} ${cy} ${cx} ${cy + 88} Q ${cx - 20} ${cy} ${cx} ${cy - 88} Z`}
                    fill="#dbeafe"
                    fillOpacity="0.7"
                    stroke="#1d4ed8"
                    strokeWidth="2"
                  />
                )}
                {activeSim === 'concave_lens' && (
                  <path
                    d={`M ${cx - 14} ${cy - 88} Q ${cx - 2} ${cy} ${cx - 14} ${cy + 88} L ${cx + 14} ${cy + 88} Q ${cx + 2} ${cy} ${cx + 14} ${cy - 88} Z`}
                    fill="#dbeafe"
                    fillOpacity="0.7"
                    stroke="#1d4ed8"
                    strokeWidth="2"
                  />
                )}
                {activeSim === 'concave_mirror' && (
                  <path
                    d={`M ${cx - 10} ${cy - 88} Q ${cx + 20} ${cy} ${cx - 10} ${cy + 88}`}
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth="4"
                  />
                )}
                {activeSim === 'convex_mirror' && (
                  <path
                    d={`M ${cx + 10} ${cy - 88} Q ${cx - 20} ${cy} ${cx + 10} ${cy + 88}`}
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth="4"
                  />
                )}

                {/* Center Label (O or P) */}
                <circle cx={cx} cy={cy} r="3.5" fill="#1d4ed8" />
                <text x={cx + 6} y={cy + 15} className="fill-blue-700 text-[11px] font-bold">
                  {isMirror ? 'P' : 'O'}
                </text>

                {/* Focus Points */}
                {[-2, -1, 1, 2].map((mult) => {
                  const x = cx + mult * focalMag * scale;
                  if (x < 20 || x > 600) return null;
                  const lbl = isMirror
                    ? Math.abs(mult) === 1
                      ? 'F'
                      : 'C'
                    : mult < 0
                      ? Math.abs(mult) === 1
                        ? 'F₁'
                        : '2F₁'
                      : mult === 1
                        ? 'F₂'
                        : '2F₂';
                  return (
                    <g key={mult}>
                      <circle cx={x} cy={cy} r="3" fill="#2563eb" />
                      <text x={x - 7} y={cy + 18} className="fill-slate-600 text-[10px] font-semibold">
                        {lbl}
                      </text>
                    </g>
                  );
                })}

                {/* Object */}
                <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#0f172a" strokeWidth="3" />
                <polygon points={`${objX},${objTopY - 6} ${objX - 5},${objTopY + 4} ${objX + 5},${objTopY + 4}`} fill="#0f172a" />
                <text x={objX - 18} y={objTopY - 9} className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold">
                  Object
                </text>

                {/* Incident parallel ray */}
                <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke="#2563eb" strokeWidth="2" />

                {/* Principal rays to image */}
                {!opticsResult.isAtInfinity && imgX !== null && (
                  <>
                    <line
                      x1={cx}
                      y1={objTopY}
                      x2={imgX}
                      y2={imgTopY}
                      stroke="#2563eb"
                      strokeWidth="1.8"
                      strokeDasharray={opticsResult.isVirtual ? '5 4' : undefined}
                    />
                    <line
                      x1={objX}
                      y1={objTopY}
                      x2={isMirror ? cx : imgX}
                      y2={isMirror ? cy : imgTopY}
                      stroke="#059669"
                      strokeWidth="1.8"
                    />
                    {isMirror && (
                      <line
                        x1={cx}
                        y1={cy}
                        x2={imgX}
                        y2={imgTopY}
                        stroke="#059669"
                        strokeWidth="1.8"
                        strokeDasharray={opticsResult.isVirtual ? '5 4' : undefined}
                      />
                    )}
                    {/* Image arrow */}
                    <line
                      x1={imgX}
                      y1={cy}
                      x2={imgX}
                      y2={imgTopY}
                      stroke="#dc2626"
                      strokeWidth="3"
                      strokeDasharray={opticsResult.isVirtual ? '4 3' : undefined}
                    />
                    <text
                      x={imgX - 20}
                      y={imgTopY < cy ? imgTopY - 10 : imgTopY + 18}
                      className="fill-red-600 text-[11px] font-bold"
                    >
                      {opticsResult.isVirtual ? 'Virtual Image' : 'Real Image'}
                    </text>
                  </>
                )}
              </svg>
            </div>
          </section>

          <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="sim-f">Focal Length |f|</label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {activeSim === 'concave_lens' || activeSim === 'concave_mirror' ? '−' : '+'}
                  {focalMag} cm
                </span>
              </div>
              <input
                id="sim-f"
                type="range"
                min={10}
                max={25}
                value={focalMag}
                onChange={(e) => setFocalMag(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="sim-u">Object Distance |u|</label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {objDist} cm
                </span>
              </div>
              <input
                id="sim-u"
                type="range"
                min={6}
                max={65}
                value={objDist}
                onChange={(e) => setObjDist(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs sm:text-sm">
              <p className="flex justify-between">
                <span className="text-slate-500">Formula</span>
                <span className="font-mono-tabular font-semibold">
                  {isMirror ? '1/f = 1/v + 1/u' : '1/f = 1/v − 1/u'}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Image Distance (v)</span>
                <span className="font-mono-tabular font-bold">
                  {opticsResult.isAtInfinity ? '∞' : `${opticsResult.imageDistanceCm} cm`}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Magnification (m)</span>
                <span className="font-mono-tabular font-bold">
                  {opticsResult.magnification ?? '∞'}
                </span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-slate-500">Nature & Size</span>
                <span className="font-semibold text-right">
                  {opticsResult.nature} · {opticsResult.sizeRelation}
                </span>
              </p>
              <p className="font-mono-tabular text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-3 text-slate-600 dark:text-slate-300">
                {opticsResult.formulaSteps}
              </p>
            </div>
          </section>
        </div>
      )}

      {/* REFLECTION & REFRACTION SIMULATION */}
      {activeSim === 'refraction' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
            <h2 className="text-sm font-bold mb-3">
              Reflection & Snell’s Law Refraction Model
            </h2>
            <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-2">
              <svg viewBox="0 0 600 280" className="w-full min-w-[420px] h-auto">
                {/* Medium 1 & Medium 2 */}
                <rect x="0" y="0" width="600" height="140" fill="#f8fafc" fillOpacity="0.4" />
                <rect x="0" y="140" width="600" height="140" fill="#bfdbfe" fillOpacity="0.35" />
                <line x1="0" y1="140" x2="600" y2="140" stroke="#1d4ed8" strokeWidth="2" />
                {/* Normal */}
                <line x1="300" y1="16" x2="300" y2="264" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x="16" y="26" className="fill-slate-700 text-[12px] font-semibold">
                  Medium 1: {refrIndices.m1}
                </text>
                <text x="16" y="264" className="fill-blue-800 text-[12px] font-semibold">
                  Medium 2: {refrIndices.m2}
                </text>

                {(() => {
                  const radI = (angleI * Math.PI) / 180;
                  const len = 120;
                  const incX = 300 - len * Math.sin(radI);
                  const incY = 140 - len * Math.cos(radI);
                  const reflX = 300 + len * Math.sin(radI);
                  const reflY = 140 - len * Math.cos(radI);

                  const radR =
                    refrResult.angleRefractionDeg !== null
                      ? (refrResult.angleRefractionDeg * Math.PI) / 180
                      : null;
                  const refrX = radR !== null ? 300 + len * Math.sin(radR) : null;
                  const refrY = radR !== null ? 140 + len * Math.cos(radR) : null;

                  return (
                    <>
                      <line x1={incX} y1={incY} x2="300" y2="140" stroke="#1d4ed8" strokeWidth="3" />
                      <line x1="300" y1="140" x2={reflX} y2={reflY} stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
                      {refrX !== null && refrY !== null && (
                        <line x1="300" y1="140" x2={refrX} y2={refrY} stroke="#dc2626" strokeWidth="3" />
                      )}
                    </>
                  );
                })()}
              </svg>
            </div>
          </section>

          <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div>
              <label htmlFor="refr-medium" className="block text-xs font-semibold mb-1.5">
                Media Pair
              </label>
              <select
                id="refr-medium"
                value={mediumPreset}
                onChange={(e) => setMediumPreset(e.target.value as typeof mediumPreset)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm"
              >
                <option value="air_glass">Air → Glass (n: 1.00 → 1.50)</option>
                <option value="air_water">Air → Water (n: 1.00 → 1.33)</option>
                <option value="glass_air">Glass → Air (n: 1.50 → 1.00)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="refr-angle">Angle of Incidence (i)</label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">{angleI}°</span>
              </div>
              <input
                id="refr-angle"
                type="range"
                min={5}
                max={80}
                value={angleI}
                onChange={(e) => setAngleI(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-slate-500">Angle of Reflection</span>
                <span className="font-mono-tabular font-bold">{refrResult.angleReflectionDeg}°</span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Angle of Refraction (r)</span>
                <span className="font-mono-tabular font-bold text-red-600 dark:text-red-400">
                  {refrResult.totalInternalReflection
                    ? 'Total Internal Reflection'
                    : `${refrResult.angleRefractionDeg}°`}
                </span>
              </p>
              {refrResult.criticalAngleDeg !== null && (
                <p className="flex justify-between text-xs text-slate-500">
                  <span>Critical Angle (i_c)</span>
                  <span className="font-mono-tabular font-semibold">{refrResult.criticalAngleDeg}°</span>
                </p>
              )}
              <p className="font-mono-tabular text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-3">
                Snell’s Law: n₁ · sin(i) = n₂ · sin(r)
              </p>
            </div>
          </section>
        </div>
      )}

      {/* OHM'S LAW SIMULATION */}
      {activeSim === 'ohms_law' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-bold">Ohm’s Law Dynamic V–I Graph (V = IR)</h2>
            <svg viewBox="0 0 560 260" className="w-full h-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              {/* Axes */}
              <line x1="60" y1="220" x2="520" y2="220" stroke="#64748b" strokeWidth="2" />
              <line x1="60" y1="20" x2="60" y2="220" stroke="#64748b" strokeWidth="2" />
              <text x="260" y="248" className="fill-slate-600 text-[12px] font-semibold">Current I (A)</text>
              <text x="14" y="125" className="fill-slate-600 text-[12px] font-semibold">V (V)</text>

              {/* Slope Line for current Resistance R */}
              {(() => {
                const maxI = 4; // 0..4 A
                const maxV = 12; // 0..12 V
                const endV = Math.min(maxV, maxI * ohmResistance);
                const endI = endV / ohmResistance;
                const x2 = 60 + (endI / maxI) * 440;
                const y2 = 220 - (endV / maxV) * 190;
                const ptX = 60 + (Math.min(maxI, ohmResult.currentAmp) / maxI) * 440;
                const ptY = 220 - (ohmVoltage / maxV) * 190;
                return (
                  <>
                    <line x1="60" y1="220" x2={x2} y2={y2} stroke="#1d4ed8" strokeWidth="3" />
                    <circle cx={ptX} cy={ptY} r="6" fill="#dc2626" />
                    <text x={Math.min(430, ptX + 10)} y={Math.max(36, ptY - 8)} className="fill-red-600 text-[11px] font-bold">
                      ({ohmResult.currentAmp} A, {ohmVoltage} V)
                    </text>
                  </>
                );
              })()}
            </svg>
          </section>

          <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="ohm-v">Voltage (V)</label>
                <span className="font-mono-tabular text-blue-700">{ohmVoltage} V</span>
              </div>
              <input
                id="ohm-v"
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={ohmVoltage}
                onChange={(e) => setOhmVoltage(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="ohm-r">Resistance (R)</label>
                <span className="font-mono-tabular text-blue-700">{ohmResistance} Ω</span>
              </div>
              <input
                id="ohm-r"
                type="range"
                min={1}
                max={20}
                step={0.5}
                value={ohmResistance}
                onChange={(e) => setOhmResistance(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-slate-500">Current I = V / R</span>
                <span className="font-mono-tabular font-bold text-blue-700 dark:text-blue-400">
                  {ohmResult.currentAmp} A
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Power P = V × I</span>
                <span className="font-mono-tabular font-bold">{ohmResult.powerWatt} W</span>
              </p>
            </div>
          </section>
        </div>
      )}

      {/* SERIES & PARALLEL CIRCUITS SIMULATION */}
      {activeSim === 'circuits' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                {circuitMode === 'series' ? 'Series Circuit Diagram' : 'Parallel Circuit Diagram'}
              </h2>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setCircuitMode('series')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    circuitMode === 'series' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Series
                </button>
                <button
                  type="button"
                  onClick={() => setCircuitMode('parallel')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    circuitMode === 'parallel' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Parallel
                </button>
              </div>
            </div>

            <svg viewBox="0 0 560 230" className="w-full h-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              {/* Battery on left */}
              <line x1="70" y1="60" x2="70" y2="170" stroke="#1d4ed8" strokeWidth="2.5" />
              <rect x="44" y="96" width="52" height="36" rx="8" fill="#1d4ed8" />
              <text x="54" y="119" className="fill-white text-[12px] font-bold">
                {circuitVoltage}V
              </text>

              {circuitMode === 'series' ? (
                <>
                  <polyline points="70,60 180,60" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
                  <rect x="180" y="44" width="90" height="32" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="198" y="65" className="fill-blue-900 text-[12px] font-bold">R₁ = {r1}Ω</text>
                  <line x1="270" y1="60" x2="330" y2="60" stroke="#1d4ed8" strokeWidth="2.5" />
                  <rect x="330" y="44" width="90" height="32" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="348" y="65" className="fill-blue-900 text-[12px] font-bold">R₂ = {r2}Ω</text>
                  <polyline points="420,60 490,60 490,170 70,170" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
                  <text x="185" y="100" className="fill-slate-600 text-[11px]">V₁ = {circuitResult.v1Volt} V</text>
                  <text x="335" y="100" className="fill-slate-600 text-[11px]">V₂ = {circuitResult.v2Volt} V</text>
                  <text x="235" y="196" className="fill-emerald-700 text-[12px] font-bold">
                    Same Current I = {circuitResult.totalCurrentAmp} A
                  </text>
                </>
              ) : (
                <>
                  <polyline points="70,60 190,60" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
                  <polyline points="190,60 190,135 240,135" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
                  <line x1="190" y1="60" x2="240" y2="60" stroke="#1d4ed8" strokeWidth="2.5" />
                  <rect x="240" y="44" width="110" height="32" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="262" y="65" className="fill-blue-900 text-[12px] font-bold">R₁ = {r1}Ω</text>
                  <rect x="240" y="119" width="110" height="32" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="262" y="140" className="fill-blue-900 text-[12px] font-bold">R₂ = {r2}Ω</text>
                  <polyline points="350,60 430,60 430,170 70,170" fill="none" stroke="#1d4ed8" strokeWidth="2.5" />
                  <line x1="350" y1="135" x2="430" y2="135" stroke="#1d4ed8" strokeWidth="2.5" />
                  <text x="360" y="54" className="fill-emerald-700 text-[11px] font-semibold">I₁ = {circuitResult.i1Amp} A</text>
                  <text x="360" y="129" className="fill-emerald-700 text-[11px] font-semibold">I₂ = {circuitResult.i2Amp} A</text>
                  <text x="225" y="198" className="fill-blue-800 text-[12px] font-bold">
                    Total I = I₁ + I₂ = {circuitResult.totalCurrentAmp} A
                  </text>
                </>
              )}
            </svg>
          </section>

          <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="cir-v">Supply Voltage (V)</label>
                <span className="font-mono-tabular text-blue-700">{circuitVoltage} V</span>
              </div>
              <input id="cir-v" type="range" min={2} max={24} value={circuitVoltage} onChange={(e) => setCircuitVoltage(Number(e.target.value))} className="w-full accent-blue-700" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="cir-r1">Resistor R₁</label>
                <span className="font-mono-tabular text-blue-700">{r1} Ω</span>
              </div>
              <input id="cir-r1" type="range" min={1} max={20} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-blue-700" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="cir-r2">Resistor R₂</label>
                <span className="font-mono-tabular text-blue-700">{r2} Ω</span>
              </div>
              <input id="cir-r2" type="range" min={1} max={20} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-blue-700" />
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-slate-500">Equivalent Req</span>
                <span className="font-mono-tabular font-bold text-blue-700 dark:text-blue-400">
                  {circuitResult.equivalentResistanceOhm} Ω
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-500">Total Current (I)</span>
                <span className="font-mono-tabular font-bold">{circuitResult.totalCurrentAmp} A</span>
              </p>
              <p className="font-mono-tabular text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-3">
                {circuitMode === 'series'
                  ? `Rs = R₁ + R₂ = ${r1} + ${r2} = ${circuitResult.equivalentResistanceOhm} Ω`
                  : `1/Rp = 1/${r1} + 1/${r2} → Rp = ${circuitResult.equivalentResistanceOhm} Ω`}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
