import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import type { Language } from '../types/study';
import {
  calculateMeanFocalLength,
  solveThinLens,
  type FocalObservationRow,
} from '../utils/physicsMath';

interface ConvexLensLabViewProps {
  language: Language;
  onBack: () => void;
}

const INITIAL_OBSERVATIONS: FocalObservationRow[] = [
  { id: 'obs-1', objectDescription: 'Distant classroom window grill', lensPositionCm: 20.0, screenPositionCm: 35.2 },
  { id: 'obs-2', objectDescription: 'Distant tree outside window', lensPositionCm: 25.0, screenPositionCm: 40.0 },
  { id: 'obs-3', objectDescription: 'Distant building wall', lensPositionCm: 30.0, screenPositionCm: 44.8 },
];

export const ConvexLensLabView: React.FC<ConvexLensLabViewProps> = ({
  language,
  onBack,
}) => {
  const [focalLengthCm, setFocalLengthCm] = useState(15);
  const [objectDistCm, setObjectDistCm] = useState(35);
  const [observations, setObservations] = useState<FocalObservationRow[]>(INITIAL_OBSERVATIONS);
  const [newObjectDesc, setNewObjectDesc] = useState('');
  const [newLensPos, setNewLensPos] = useState('');
  const [newScreenPos, setNewScreenPos] = useState('');
  const [obsError, setObsError] = useState('');

  const sim = useMemo(
    () => solveThinLens(focalLengthCm, objectDistCm),
    [focalLengthCm, objectDistCm]
  );

  const meanResult = useMemo(
    () => calculateMeanFocalLength(observations),
    [observations]
  );

  // SVG coordinate mapping (center O at x=320, y=140; scale: 4px per cm)
  const cx = 320;
  const cy = 140;
  const scale = 4.2;
  const clampX = (x: number) => Math.max(24, Math.min(616, x));

  const fPx = focalLengthCm * scale;
  const objX = clampX(cx - objectDistCm * scale);
  const objHeight = 46;
  const objTopY = cy - objHeight;

  const imgX =
    sim.imageDistanceCm !== null ? clampX(cx + sim.imageDistanceCm * scale) : null;
  const imgHeightRaw =
    sim.magnification !== null ? Math.max(-78, Math.min(78, objHeight * sim.magnification)) : 0;
  const imgTopY = cy - imgHeightRaw;

  const handleAddObservation = (e: React.FormEvent) => {
    e.preventDefault();
    const lPos = Number(newLensPos);
    const sPos = Number(newScreenPos);
    if (!newObjectDesc.trim()) {
      setObsError('Describe the safe distant landmark observed.');
      return;
    }
    if (!Number.isFinite(lPos) || !Number.isFinite(sPos) || lPos < 0 || sPos < 0) {
      setObsError('Enter valid non-negative metre scale positions in cm.');
      return;
    }
    if (Math.abs(sPos - lPos) <= 0 || Math.abs(sPos - lPos) > 200) {
      setObsError('Screen and lens positions must differ by 0.5 cm to 200 cm.');
      return;
    }
    setObservations((prev) => [
      ...prev,
      {
        id: `obs-${Date.now()}`,
        objectDescription: newObjectDesc.trim(),
        lensPositionCm: lPos,
        screenPositionCm: sPos,
      },
    ]);
    setNewObjectDesc('');
    setNewLensPos('');
    setNewScreenPos('');
    setObsError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Science Practical Lab"
          className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-blue-400 cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            CBSE Class 10 Science (086) · Dedicated Interactive Practical · Educational Model
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {language === 'hi'
              ? 'उत्तल लेंस की फोकस दूरी (Focal Length of a Convex Lens)'
              : 'Focal Length of a Convex Lens — Interactive Lab'}
          </h1>
        </div>
      </div>

      {/* Mandatory Safety Notice */}
      <div
        role="note"
        className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-3"
      >
        <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
          <span className="font-bold">Classroom Safety Rule:</span> Never look at the Sun through a
          convex lens and never focus sunlight onto paper, skin, or classroom objects. Always perform
          this practical under teacher supervision using a safe, well-lit distant landmark (such as a
          distant tree or building viewed through a classroom window).
        </div>
      </div>

      {/* Scientific Principle Explanation */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Distant Object Method Principle
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          The focal length (<span className="font-mono-tabular font-semibold">f</span>) of a convex
          lens is approximately equal to the distance between the optical centre (
          <span className="font-mono-tabular font-semibold">O</span>) of the convex lens and the
          sharp, inverted real image of a sufficiently distant object formed on a screen. Because rays
          from a distant object arrive almost parallel to the principal axis (
          <span className="font-mono-tabular">|u| → ∞</span>), the thin lens formula{' '}
          <span className="font-mono-tabular font-semibold">1/f = 1/v − 1/u</span> simplifies to{' '}
          <span className="font-mono-tabular font-semibold">v ≈ f</span>.
        </p>
      </section>

      {/* Two-Zone Interactive Ray Diagram Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live SVG Ray Diagram Stage */}
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Interactive Convex Lens Ray Diagram
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Educational simulation model · Not real lab measurement
            </span>
          </div>

          <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-2">
            <svg
              viewBox="0 0 640 280"
              className="w-full min-w-[460px] h-auto"
              role="img"
              aria-label="Interactive convex lens ray diagram showing principal axis, optical centre O, foci F1 and F2, object, and image formation"
            >
              {/* Subtle grid line */}
              <line x1="16" y1={cy} x2="624" y2={cy} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x="20" y={cy - 8} className="fill-slate-500 text-[10px]">Principal Axis</text>

              {/* Convex Lens Shape */}
              <path
                d={`M ${cx} ${cy - 92} Q ${cx + 22} ${cy} ${cx} ${cy + 92} Q ${cx - 22} ${cy} ${cx} ${cy - 92} Z`}
                fill="#dbeafe"
                fillOpacity="0.65"
                stroke="#1d4ed8"
                strokeWidth="2"
              />
              <line x1={cx} y1={cy - 96} x2={cx} y2={cy + 96} stroke="#1d4ed8" strokeWidth="1" strokeDasharray="3 3" />

              {/* Optical Centre O */}
              <circle cx={cx} cy={cy} r="3.5" fill="#1d4ed8" />
              <text x={cx + 5} y={cy + 14} className="fill-blue-700 dark:fill-blue-400 text-[11px] font-bold">O</text>

              {/* Principal Foci F1, 2F1, F2, 2F2 */}
              {[
                { x: cx - fPx, label: 'F₁' },
                { x: cx - 2 * fPx, label: '2F₁' },
                { x: cx + fPx, label: 'F₂' },
                { x: cx + 2 * fPx, label: '2F₂' },
              ].map((pt) =>
                pt.x > 16 && pt.x < 624 ? (
                  <g key={pt.label}>
                    <circle cx={pt.x} cy={cy} r="3.5" fill="#2563eb" />
                    <text
                      x={pt.x - 8}
                      y={cy + 18}
                      className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold"
                    >
                      {pt.label}
                    </text>
                  </g>
                ) : null
              )}

              {/* Focal Length f bracket */}
              <line x1={cx} y1={cy + 42} x2={cx + fPx} y2={cy + 42} stroke="#0284c7" strokeWidth="1.5" />
              <text
                x={cx + fPx / 2 - 18}
                y={cy + 56}
                className="fill-sky-700 dark:fill-sky-400 text-[11px] font-semibold"
              >
                f = {focalLengthCm} cm
              </text>

              {/* Object Arrow AB */}
              <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#0f172a" strokeWidth="3" />
              <polygon points={`${objX},${objTopY - 6} ${objX - 5},${objTopY + 4} ${objX + 5},${objTopY + 4}`} fill="#0f172a" />
              <text x={objX - 18} y={objTopY - 8} className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold">
                Object
              </text>

              {/* Ray 1: Parallel to principal axis -> refracts through F2 */}
              <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke="#2563eb" strokeWidth="2" />
              {sim.isAtInfinity ? (
                <>
                  <line x1={cx} y1={objTopY} x2={cx + fPx * 2.2} y2={cy + objHeight * 1.2} stroke="#2563eb" strokeWidth="2" />
                  <line x1={objX} y1={objTopY} x2={cx + fPx * 2.2} y2={cy + (objHeight / (cx - objX)) * fPx * 2.2} stroke="#059669" strokeWidth="2" />
                </>
              ) : sim.isVirtual && imgX !== null ? (
                <>
                  {/* Real refracted ray through F2 */}
                  <line x1={cx} y1={objTopY} x2={Math.min(620, cx + fPx * 1.6)} y2={cy + objHeight * 0.6} stroke="#2563eb" strokeWidth="2" />
                  {/* Backward dashed virtual extension */}
                  <line x1={cx} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#2563eb" strokeWidth="1.5" strokeDasharray="5 4" />
                  {/* Ray 2 through O */}
                  <line x1={objX} y1={objTopY} x2={cx + 120} y2={cy + (objHeight / (cx - objX)) * 120} stroke="#059669" strokeWidth="2" />
                  <line x1={objX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#059669" strokeWidth="1.5" strokeDasharray="5 4" />
                  {/* Virtual Erect Image */}
                  <line x1={imgX} y1={cy} x2={imgX} y2={imgTopY} stroke="#dc2626" strokeWidth="2.5" strokeDasharray="4 3" />
                  <polygon points={`${imgX},${imgTopY - 6} ${imgX - 5},${imgTopY + 4} ${imgX + 5},${imgTopY + 4}`} fill="#dc2626" />
                  <text x={imgX - 24} y={imgTopY - 10} className="fill-red-600 text-[11px] font-bold">
                    Virtual Image
                  </text>
                </>
              ) : imgX !== null ? (
                <>
                  {/* Ray 1 to real image */}
                  <line x1={cx} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#2563eb" strokeWidth="2" />
                  {/* Ray 2 through Optical Centre O */}
                  <line x1={objX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#059669" strokeWidth="2" />
                  {/* Real Inverted Image */}
                  <line x1={imgX} y1={cy} x2={imgX} y2={imgTopY} stroke="#dc2626" strokeWidth="3" />
                  <polygon
                    points={`${imgX},${imgTopY + 6} ${imgX - 5},${imgTopY - 4} ${imgX + 5},${imgTopY - 4}`}
                    fill="#dc2626"
                  />
                  <text x={imgX - 20} y={imgTopY + 20} className="fill-red-600 text-[11px] font-bold">
                    Real Image
                  </text>
                </>
              ) : null}
            </svg>
          </div>

          {/* Preset Position Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { label: 'Distant (u = 65 cm)', u: 65 },
              { label: 'Beyond 2F₁', u: Math.min(65, focalLengthCm * 2 + 12) },
              { label: 'At 2F₁', u: focalLengthCm * 2 },
              { label: 'Between F₁ & 2F₁', u: Math.round(focalLengthCm * 1.5) },
              { label: 'At F₁', u: focalLengthCm },
              { label: 'Between O & F₁', u: Math.max(5, Math.round(focalLengthCm * 0.6)) },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setObjectDistCm(preset.u)}
                className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Right: Controls & Live Formula Readout */}
        <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="lens-focal-slider" className="text-slate-700 dark:text-slate-300">
                  Focal Length (f)
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  +{focalLengthCm} cm
                </span>
              </div>
              <input
                id="lens-focal-slider"
                type="range"
                min={10}
                max={25}
                step={1}
                value={focalLengthCm}
                onChange={(e) => setFocalLengthCm(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="lens-obj-slider" className="text-slate-700 dark:text-slate-300">
                  Object Distance (|u|)
                </label>
                <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                  {objectDistCm} cm (u = −{objectDistCm})
                </span>
              </div>
              <input
                id="lens-obj-slider"
                type="range"
                min={6}
                max={65}
                step={1}
                value={objectDistCm}
                onChange={(e) => setObjectDistCm(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Image Distance (v)</span>
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                {sim.isAtInfinity ? '∞ (Infinity)' : `${sim.imageDistanceCm} cm`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Magnification (m)</span>
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                {sim.magnification === null ? '∞' : sim.magnification}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Nature</span>
              <span className="font-semibold text-right text-slate-900 dark:text-slate-100">
                {sim.nature}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Size</span>
              <span className="font-semibold text-right text-slate-900 dark:text-slate-100">
                {sim.sizeRelation}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Position</span>
              <span className="font-semibold text-right text-blue-700 dark:text-blue-400">
                {sim.positionDescription}
              </span>
            </div>
            <p className="pt-2 text-xs font-mono-tabular text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl p-3">
              {sim.formulaSteps}
            </p>
          </div>
        </section>
      </div>

      {/* Interactive Student Observation Table & Mean Focal Length Calculator */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Observation Table & Average Focal Length Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your classroom metre-scale positions to compute f = |x_screen − x_lens| and mean focal length.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">Mean Focal Length (f_avg)</p>
            <p
              data-testid="mean-focal-result"
              className="text-xl font-bold font-mono-tabular text-blue-700 dark:text-blue-400"
            >
              {meanResult.meanFocalLengthCm !== null
                ? `${meanResult.meanFocalLengthCm} cm`
                : '—'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3">Trial</th>
                <th className="py-2.5 pr-3">Distant Object (Safe Classroom Landmark)</th>
                <th className="py-2.5 pr-3 text-right">Lens Position (cm)</th>
                <th className="py-2.5 pr-3 text-right">Screen Position (cm)</th>
                <th className="py-2.5 pr-3 text-right">Focal Length f (cm)</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {observations.map((row, index) => {
                const fVal = Math.abs(row.screenPositionCm - row.lensPositionCm).toFixed(2);
                return (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-xs text-slate-500">
                      {index + 1}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                      {row.objectDescription}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular">
                      {row.lensPositionCm.toFixed(1)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular">
                      {row.screenPositionCm.toFixed(1)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular font-bold text-blue-700 dark:text-blue-400">
                      {fVal}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setObservations((prev) => prev.filter((item) => item.id !== row.id))
                        }
                        aria-label={`Remove observation ${index + 1}`}
                        className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Observation Form */}
        <form
          onSubmit={handleAddObservation}
          noValidate
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
          <div className="sm:col-span-5">
            <label htmlFor="obs-landmark" className="sr-only">
              Distant Object Description
            </label>
            <input
              id="obs-landmark"
              type="text"
              value={newObjectDesc}
              onChange={(e) => setNewObjectDesc(e.target.value)}
              placeholder="e.g. Distant laboratory window frame"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="obs-lens-pos" className="sr-only">
              Lens position in cm
            </label>
            <input
              id="obs-lens-pos"
              type="number"
              step="0.1"
              value={newLensPos}
              onChange={(e) => setNewLensPos(e.target.value)}
              placeholder="Lens (cm)"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm tabular-nums text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="obs-screen-pos" className="sr-only">
              Screen position in cm
            </label>
            <input
              id="obs-screen-pos"
              type="number"
              step="0.1"
              value={newScreenPos}
              onChange={(e) => setNewScreenPos(e.target.value)}
              placeholder="Screen (cm)"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-sm tabular-nums text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full min-h-[44px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Trial
            </button>
          </div>
          {obsError && (
            <p className="sm:col-span-12 text-xs text-red-600 dark:text-red-400" role="alert">
              {obsError}
            </p>
          )}
        </form>
      </section>
    </div>
  );
};
