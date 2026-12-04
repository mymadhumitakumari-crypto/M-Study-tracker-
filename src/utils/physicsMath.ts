export interface OpticsResult {
  imageDistanceCm: number | null; // null => image at infinity
  magnification: number | null;
  nature: string;
  sizeRelation: string;
  positionDescription: string;
  isVirtual: boolean;
  isAtInfinity: boolean;
  formulaSteps: string;
}

/**
 * Thin Lens Equation (CBSE New Cartesian Sign Convention):
 * 1/f = 1/v - 1/u   =>   1/v = 1/f + 1/u
 * Object placed on left: u < 0 (input objectDistanceCm is positive magnitude |u|).
 * Convex lens: f > 0; Concave lens: f < 0.
 */
export function solveThinLens(
  focalLengthCm: number,
  objectDistanceMagCm: number
): OpticsResult {
  const f = focalLengthCm;
  const u = -Math.abs(objectDistanceMagCm);
  const invV = 1 / f + 1 / u;

  if (Math.abs(invV) < 1e-4) {
    return {
      imageDistanceCm: null,
      magnification: null,
      nature: 'Real and inverted (formed at infinity)',
      sizeRelation: 'Infinitely large / highly enlarged',
      positionDescription: 'At infinity',
      isVirtual: false,
      isAtInfinity: true,
      formulaSteps: `1/v = 1/(${f}) + 1/(${u}) = 0 → v = ∞`,
    };
  }

  const v = Number((1 / invV).toFixed(2));
  const m = Number((v / u).toFixed(2));
  const isVirtual = v < 0;
  const absM = Math.abs(m);
  const sizeRelation =
    absM < 0.96 ? 'Diminished' : absM > 1.04 ? 'Magnified (Enlarged)' : 'Same size as object';
  const nature = isVirtual ? 'Virtual and erect' : 'Real and inverted';

  let positionDescription = '';
  if (f > 0) {
    if (isVirtual) positionDescription = 'On the same side as the object';
    else if (Math.abs(v - 2 * f) < 0.6) positionDescription = 'At 2F₂ on the opposite side';
    else if (v < 2 * f) positionDescription = 'Between F₂ and 2F₂';
    else positionDescription = 'Beyond 2F₂';
  } else {
    positionDescription = 'Between optical centre O and focus F₁ (same side as object)';
  }

  return {
    imageDistanceCm: v,
    magnification: m,
    nature,
    sizeRelation,
    positionDescription,
    isVirtual,
    isAtInfinity: false,
    formulaSteps: `1/v = 1/(${f}) + 1/(${u}) → v = ${v} cm, m = v/u = ${m}`,
  };
}

/**
 * Spherical Mirror Equation (CBSE New Cartesian Sign Convention):
 * 1/f = 1/v + 1/u   =>   1/v = 1/f - 1/u
 * Object on left: u < 0.
 * Concave mirror: f < 0; Convex mirror: f > 0.
 */
export function solveSphericalMirror(
  focalLengthCm: number,
  objectDistanceMagCm: number
): OpticsResult {
  const f = focalLengthCm;
  const u = -Math.abs(objectDistanceMagCm);
  const invV = 1 / f - 1 / u;

  if (Math.abs(invV) < 1e-4) {
    return {
      imageDistanceCm: null,
      magnification: null,
      nature: 'Real and inverted (formed at infinity)',
      sizeRelation: 'Highly enlarged',
      positionDescription: 'At infinity',
      isVirtual: false,
      isAtInfinity: true,
      formulaSteps: `1/v = 1/(${f}) − 1/(${u}) = 0 → v = ∞`,
    };
  }

  const v = Number((1 / invV).toFixed(2));
  const m = Number((-v / u).toFixed(2));
  const isVirtual = v > 0;
  const absM = Math.abs(m);
  const sizeRelation =
    absM < 0.96 ? 'Diminished' : absM > 1.04 ? 'Magnified (Enlarged)' : 'Same size as object';
  const nature = isVirtual ? 'Virtual and erect' : 'Real and inverted';

  let positionDescription = '';
  if (f < 0) {
    const absF = Math.abs(f);
    if (isVirtual) positionDescription = 'Behind the mirror';
    else if (Math.abs(Math.abs(v) - 2 * absF) < 0.6) positionDescription = 'At centre of curvature C';
    else if (Math.abs(v) < 2 * absF) positionDescription = 'Between F and C (in front of mirror)';
    else positionDescription = 'Beyond C (in front of mirror)';
  } else {
    positionDescription = 'Behind the mirror, between pole P and focus F';
  }

  return {
    imageDistanceCm: v,
    magnification: m,
    nature,
    sizeRelation,
    positionDescription,
    isVirtual,
    isAtInfinity: false,
    formulaSteps: `1/v = 1/(${f}) − 1/(${u}) → v = ${v} cm, m = −v/u = ${m}`,
  };
}

export interface RefractionResult {
  angleReflectionDeg: number;
  angleRefractionDeg: number | null;
  totalInternalReflection: boolean;
  criticalAngleDeg: number | null;
}

export function solveSnellRefraction(
  angleIncidenceDeg: number,
  n1: number,
  n2: number
): RefractionResult {
  const clampedI = Math.max(0, Math.min(89, angleIncidenceDeg));
  const radI = (clampedI * Math.PI) / 180;
  const sinR = (n1 / n2) * Math.sin(radI);
  const criticalAngleDeg =
    n1 > n2 ? Number(((Math.asin(n2 / n1) * 180) / Math.PI).toFixed(1)) : null;

  if (sinR > 1) {
    return {
      angleReflectionDeg: clampedI,
      angleRefractionDeg: null,
      totalInternalReflection: true,
      criticalAngleDeg,
    };
  }

  const degR = Number(((Math.asin(sinR) * 180) / Math.PI).toFixed(1));
  return {
    angleReflectionDeg: clampedI,
    angleRefractionDeg: degR,
    totalInternalReflection: false,
    criticalAngleDeg,
  };
}

export interface OhmsLawResult {
  currentAmp: number;
  powerWatt: number;
}

export function solveOhmsLaw(voltageV: number, resistanceOhm: number): OhmsLawResult {
  const safeR = Math.max(0.1, resistanceOhm);
  const safeV = Math.max(0, voltageV);
  const currentAmp = Number((safeV / safeR).toFixed(3));
  const powerWatt = Number((safeV * currentAmp).toFixed(2));
  return { currentAmp, powerWatt };
}

export interface CircuitResult {
  equivalentResistanceOhm: number;
  totalCurrentAmp: number;
  v1Volt: number;
  v2Volt: number;
  i1Amp: number;
  i2Amp: number;
}

export function solveTwoResistorCircuit(
  voltageV: number,
  r1Ohm: number,
  r2Ohm: number,
  mode: 'series' | 'parallel'
): CircuitResult {
  const r1 = Math.max(0.5, r1Ohm);
  const r2 = Math.max(0.5, r2Ohm);
  const v = Math.max(0, voltageV);

  if (mode === 'series') {
    const req = Number((r1 + r2).toFixed(2));
    const i = Number((v / req).toFixed(3));
    return {
      equivalentResistanceOhm: req,
      totalCurrentAmp: i,
      v1Volt: Number((i * r1).toFixed(2)),
      v2Volt: Number((i * r2).toFixed(2)),
      i1Amp: i,
      i2Amp: i,
    };
  }

  const req = Number(((r1 * r2) / (r1 + r2)).toFixed(2));
  const i1 = Number((v / r1).toFixed(3));
  const i2 = Number((v / r2).toFixed(3));
  return {
    equivalentResistanceOhm: req,
    totalCurrentAmp: Number((i1 + i2).toFixed(3)),
    v1Volt: v,
    v2Volt: v,
    i1Amp: i1,
    i2Amp: i2,
  };
}

export interface FocalObservationRow {
  id: string;
  objectDescription: string;
  lensPositionCm: number;
  screenPositionCm: number;
}

export function calculateMeanFocalLength(
  rows: FocalObservationRow[]
): {
  validCount: number;
  individualFocalLengths: number[];
  meanFocalLengthCm: number | null;
} {
  const validFocalLengths: number[] = [];
  for (const row of rows) {
    if (
      Number.isFinite(row.lensPositionCm) &&
      Number.isFinite(row.screenPositionCm)
    ) {
      const f = Math.abs(row.screenPositionCm - row.lensPositionCm);
      if (f > 0 && f <= 200) {
        validFocalLengths.push(Number(f.toFixed(2)));
      }
    }
  }
  if (validFocalLengths.length === 0) {
    return { validCount: 0, individualFocalLengths: [], meanFocalLengthCm: null };
  }
  const avg =
    validFocalLengths.reduce((sum, val) => sum + val, 0) / validFocalLengths.length;
  return {
    validCount: validFocalLengths.length,
    individualFocalLengths: validFocalLengths,
    meanFocalLengthCm: Number(avg.toFixed(2)),
  };
}
