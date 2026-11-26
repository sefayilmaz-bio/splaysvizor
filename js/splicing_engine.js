/**
 * SplaysVizör — Biophysical Pre-mRNA Splicing & ASO Steric Masking Engine
 * Pure ES6 module — zero external dependencies.
 *
 * Implements:
 *  - 5' Donor Splice Site (9-mer MAG|GTRAGT) Human Log-Odds PWM (bits) + U1 snRNA ΔG_U1 (kcal/mol)
 *  - 3' Acceptor Splice Site (23-mer) Human Log-Odds PWM (bits) + Polypyrimidine Tract (PPT) + Branch Point (YUNAY)
 *  - Cis-Regulatory Motif Scanner: SR-protein ESEs vs hnRNP/PTB ESS/ISS silencers
 *  - 18-nt Antisense Oligonucleotide (ASO) Steric Masking + RNA-RNA Nearest-Neighbor Tm (Xia et al. 1998)
 *  - Boltzmann Thermodynamic Spliceosome Competition Model (Canonical Inclusion / Exon Skipping / Cryptic Splicing)
 *  - Reading Frame & NMD Risk Classifier
 *  - Full-Locus 18-nt ASO Therapeutic Microwalk & Automated Rescue Designer
 */

// ── 1. Human 5' Splice Site (Donor) Position Frequency Matrix (9 nt: -3..-1 exonic | +1..+6 intronic) ──
const PWM_5SS_FREQ = [
  { A: 0.34, C: 0.36, G: 0.18, T: 0.12 }, // -3 M
  { A: 0.62, C: 0.12, G: 0.12, T: 0.14 }, // -2 A
  { A: 0.10, C: 0.04, G: 0.80, T: 0.06 }, // -1 G
  { A: 0.002, C: 0.002, G: 0.994, T: 0.002 }, // +1 G (invariant)
  { A: 0.002, C: 0.010, G: 0.002, T: 0.986 }, // +2 T (invariant / minor GC)
  { A: 0.58, C: 0.04, G: 0.34, T: 0.04 }, // +3 R
  { A: 0.70, C: 0.08, G: 0.12, T: 0.10 }, // +4 A
  { A: 0.09, C: 0.06, G: 0.80, T: 0.05 }, // +5 G
  { A: 0.17, C: 0.16, G: 0.19, T: 0.48 }, // +6 T
];

// U1 snRNA 5'-end complementary sequence aligned 3'->5' against 5'SS (-3..+6): 3'-GUCCAUUCA-5'
const U1_SNRNA_3TO5 = ['G', 'U', 'C', 'C', 'A', 'U', 'U', 'C', 'A'];

// ── 2. Human 3' Splice Site (Acceptor) Position Frequency Matrix (23 nt: -20..-1 intronic | +1..+3 exonic) ──
const PWM_3SS_FREQ = [
  // -20..-15 (distal PPT)
  ...Array.from({ length: 6 }, () => ({ A: 0.165, C: 0.32, G: 0.165, T: 0.35 })),
  // -14..-5 (proximal PPT)
  ...Array.from({ length: 10 }, () => ({ A: 0.12, C: 0.34, G: 0.12, T: 0.42 })),
  // -4 N spacer
  { A: 0.24, C: 0.28, G: 0.22, T: 0.26 },
  // -3 Y
  { A: 0.04, C: 0.68, G: 0.01, T: 0.27 },
  // -2 A (invariant)
  { A: 0.994, C: 0.002, G: 0.002, T: 0.002 },
  // -1 G (invariant)
  { A: 0.002, C: 0.002, G: 0.994, T: 0.002 },
  // +1 G preferred
  { A: 0.24, C: 0.14, G: 0.50, T: 0.12 },
  // +2 N
  { A: 0.26, C: 0.22, G: 0.24, T: 0.28 },
  // +3 N
  { A: 0.24, C: 0.26, G: 0.26, T: 0.24 },
];

// ── 3. Human Branch Point Sequence (BPS) YUNAY PFM (5 nt: -3, -2, -1, 0[A], +1) ──
const PWM_BPS_FREQ = [
  { A: 0.06, C: 0.54, G: 0.06, T: 0.34 }, // Y
  { A: 0.03, C: 0.04, G: 0.03, T: 0.90 }, // U (T)
  { A: 0.34, C: 0.16, G: 0.34, T: 0.16 }, // N (purine favored)
  { A: 0.96, C: 0.01, G: 0.02, T: 0.01 }, // A (branch adenosine)
  { A: 0.06, C: 0.56, G: 0.06, T: 0.32 }, // Y
];

// ── 4. Cis-Regulatory Splicing Motifs (SR-Protein ESEs vs hnRNP/PTB ESS/ISS) ──
export const REGULATORY_MOTIFS = [
  // SR-Protein Enhancers (ESE)
  { seq: 'GGAAGA', type: 'ESE', family: 'SRSF1', weight: 2.35 },
  { seq: 'GAAGA',  type: 'ESE', family: 'SRSF1', weight: 2.15 },
  { seq: 'GGAAG',  type: 'ESE', family: 'SRSF1', weight: 2.10 },
  { seq: 'CAGAG',  type: 'ESE', family: 'SRSF1', weight: 2.05 },
  { seq: 'CAGAC',  type: 'ESE', family: 'SRSF1', weight: 2.00 },
  { seq: 'GGAGA',  type: 'ESE', family: 'SRSF1', weight: 1.90 },
  { seq: 'AGAAG',  type: 'ESE', family: 'SRSF1', weight: 1.85 },
  { seq: 'CTTCG',  type: 'ESE', family: 'SRSF2', weight: 1.85 },
  { seq: 'GGCCC',  type: 'ESE', family: 'SRSF2', weight: 1.75 },
  { seq: 'GGCCG',  type: 'ESE', family: 'SRSF2', weight: 1.70 },
  { seq: 'TGGAG',  type: 'ESE', family: 'SRSF5', weight: 1.90 },
  { seq: 'AGGAG',  type: 'ESE', family: 'SRSF5', weight: 1.90 },
  { seq: 'TCAGG',  type: 'ESE', family: 'SRSF5', weight: 1.60 },
  { seq: 'TGCGT',  type: 'ESE', family: 'SRSF6', weight: 1.75 },
  { seq: 'CGTCG',  type: 'ESE', family: 'SRSF6', weight: 1.70 },

  // hnRNP / PTB Silencers (ESS in Exon, ISS in Intron)
  { seq: 'CCAGCA', type: 'SILENCER', family: 'hnRNP A1', weight: -2.90 },
  { seq: 'TTAGGG', type: 'SILENCER', family: 'hnRNP A1', weight: -2.70 },
  { seq: 'TAGGG',  type: 'SILENCER', family: 'hnRNP A1', weight: -2.55 },
  { seq: 'TAGGA',  type: 'SILENCER', family: 'hnRNP A1', weight: -2.40 },
  { seq: 'TAGAC',  type: 'SILENCER', family: 'hnRNP A1', weight: -2.35 },
  { seq: 'CCAGC',  type: 'SILENCER', family: 'hnRNP A1', weight: -2.15 },
  { seq: 'CAGGA',  type: 'SILENCER', family: 'hnRNP A1', weight: -1.95 },
  { seq: 'TGGGTT', type: 'SILENCER', family: 'hnRNP A1', weight: -2.00 },
  { seq: 'TCTTC',  type: 'SILENCER', family: 'PTBP1',    weight: -1.85 },
  { seq: 'CTCTC',  type: 'SILENCER', family: 'PTBP1',    weight: -1.85 },
  { seq: 'TCTCT',  type: 'SILENCER', family: 'PTBP1',    weight: -1.75 },
  { seq: 'GGGGG',  type: 'SILENCER', family: 'hnRNP H',  weight: -2.20 },
];

// ── 5. Xia et al. (1998) RNA/RNA Nearest-Neighbor Thermodynamic Parameters (kcal/mol, cal/(mol·K)) ──
const RNA_NN = {
  AA: [-6.82, -19.0], UU: [-6.82, -19.0],
  AU: [-9.38, -26.7], UA: [-7.69, -20.5],
  CU: [-10.48, -27.1], AG: [-10.48, -27.1],
  CA: [-10.44, -26.9], UG: [-10.44, -26.9],
  GU: [-11.40, -29.5], AC: [-11.40, -29.5],
  GA: [-12.44, -32.5], UC: [-12.44, -32.5],
  CG: [-10.64, -26.7], GC: [-14.88, -36.9],
  GG: [-13.39, -32.7], CC: [-13.39, -32.7],
};

export const ASO_LENGTH = 18;

/** Sanitize user sequence to uppercase A/C/G/T (converts U -> T). */
export function sanitizeSequence(raw) {
  return String(raw || '')
    .replace(/^>.*$/gm, '')
    .toUpperCase()
    .replace(/U/g, 'T')
    .replace(/[^ACGT]/g, '');
}

/** Compute overlap length between two half-open intervals [aStart, aEnd) and [bStart, bEnd). */
export function intervalOverlap(aStart, aEnd, bStart, bEnd) {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

/**
 * Score a 5' Splice Site (Donor) at 0-based `pos` (index of intronic +1 `G` of `GT`).
 * Window is [pos - 3 .. pos + 5] (9 nt).
 */
export function score5SS(seq, pos) {
  if (pos < 3 || pos + 6 > seq.length) {
    return { pos, seq: '', pwm: -20, deltaGU1: 4.0, validDinuc: false, dinuc: '' };
  }
  const nineMer = seq.slice(pos - 3, pos + 6);
  let pwm = 0;
  for (let i = 0; i < 9; i++) {
    const b = nineMer[i];
    const freq = PWM_5SS_FREQ[i][b] ?? 0.002;
    pwm += Math.log2(freq / 0.25);
  }

  // U1 snRNA 5'-end (3'-GUCCAUUCA-5') hybridization ΔG proxy (kcal/mol)
  let dg = 3.90; // duplex initiation penalty
  let prevPaired = false;
  let prevGC = false;
  let pairCount = 0;

  for (let i = 0; i < 9; i++) {
    const preBase = nineMer[i] === 'T' ? 'U' : nineMer[i];
    const u1Base = U1_SNRNA_3TO5[i];
    const pair = preBase + u1Base;
    let isPaired = false;
    let isGC = false;

    if (pair === 'GC' || pair === 'CG') {
      dg -= 1.70;
      isPaired = true;
      isGC = true;
    } else if (pair === 'AU' || pair === 'UA') {
      dg -= 0.95;
      isPaired = true;
    } else if (pair === 'GU' || pair === 'UG') {
      dg -= 0.55;
      isPaired = true;
    } else {
      dg += 0.50;
    }

    if (isPaired) {
      pairCount++;
      if (prevPaired) {
        dg -= (isGC || prevGC) ? 0.60 : 0.35;
      }
    }
    prevPaired = isPaired;
    prevGC = isGC;
  }

  const dinuc = seq.slice(pos, pos + 2);
  return {
    pos,
    seq: nineMer,
    pwm: Number(pwm.toFixed(2)),
    deltaGU1: Number(dg.toFixed(2)),
    pairCount,
    dinuc,
    validDinuc: dinuc === 'GT' || dinuc === 'GC',
    isCanonicalGT: dinuc === 'GT',
  };
}

/**
 * Scan upstream [-45 .. -16] of a 3'SS for the strongest Branch Point Sequence (YUNAY).
 */
export function scanBranchPoint(seq, pos3SS) {
  const minA = Math.max(3, pos3SS - 45);
  const maxA = Math.min(seq.length - 2, pos3SS - 16);
  let best = null;

  for (let aPos = minA; aPos <= maxA; aPos++) {
    const fiveMer = seq.slice(aPos - 3, aPos + 2);
    if (fiveMer.length < 5) continue;
    let pwm = 0;
    for (let i = 0; i < 5; i++) {
      const freq = PWM_BPS_FREQ[i][fiveMer[i]] ?? 0.01;
      pwm += Math.log2(freq / 0.25);
    }
    const dist = pos3SS - aPos;
    // Distance bonus: optimal human BPS distance is 18..34 nt (peak ~24 nt)
    const distPenalty = dist >= 18 && dist <= 34
      ? 0
      : Math.min(2.5, Math.abs(dist - 25) * 0.12);
    const adjScore = pwm - distPenalty;

    if (!best || adjScore > best.score) {
      best = {
        start: aPos - 3,
        end: aPos + 2,
        branchAPos: aPos,
        distTo3SS: dist,
        seq: fiveMer,
        rawPwm: Number(pwm.toFixed(2)),
        score: Number(adjScore.toFixed(2)),
        isValid: fiveMer[3] === 'A' && adjScore >= 2.2,
      };
    }
  }

  return best || {
    start: Math.max(0, pos3SS - 28),
    end: Math.max(5, pos3SS - 23),
    branchAPos: Math.max(3, pos3SS - 25),
    distTo3SS: 25,
    seq: 'NNNNN',
    rawPwm: -4,
    score: -4,
    isValid: false,
  };
}

/**
 * Score a 3' Splice Site (Acceptor) at 0-based `pos` (first exonic nucleotide `+1`; intronic `AG` sits at [pos-2, pos-1]).
 * Window is [pos - 20 .. pos + 2] (23 nt).
 */
export function score3SS(seq, pos) {
  if (pos < 20 || pos + 3 > seq.length) {
    return {
      pos,
      seq: '',
      pwm: -20,
      pptScore: 0,
      pyFraction: 0,
      longestPyRun: 0,
      branchPoint: scanBranchPoint(seq, pos),
      dinuc: '',
      validDinuc: false,
    };
  }

  const win23 = seq.slice(pos - 20, pos + 3);
  let pwm = 0;
  for (let i = 0; i < 23; i++) {
    const b = win23[i];
    const freq = PWM_3SS_FREQ[i][b] ?? 0.002;
    pwm += Math.log2(freq / 0.25);
  }

  // Polypyrimidine Tract analysis (-20..-4 -> indices 0..16 of win23)
  const pptSeq = win23.slice(0, 17);
  let pyCount = 0;
  let curRun = 0;
  let longestPyRun = 0;
  for (let i = 0; i < pptSeq.length; i++) {
    if (pptSeq[i] === 'C' || pptSeq[i] === 'T') {
      pyCount++;
      curRun++;
      if (curRun > longestPyRun) longestPyRun = curRun;
    } else {
      curRun = 0;
    }
  }
  const pyFraction = pyCount / pptSeq.length;
  const pptScore = Math.round(Math.min(100, pyFraction * 65 + (Math.min(longestPyRun, 14) / 14) * 35));

  // AG exclusion zone check (-14..-4 -> indices 6..16 of win23)
  const agezSeq = win23.slice(6, 16);
  const hasUpstreamAG = agezSeq.includes('AG');
  const agezPenalty = hasUpstreamAG ? 1.4 : 0;

  const branchPoint = scanBranchPoint(seq, pos);
  const dinuc = seq.slice(pos - 2, pos);

  return {
    pos,
    seq: win23,
    pwm: Number((pwm - agezPenalty).toFixed(2)),
    rawPwm: Number(pwm.toFixed(2)),
    pptScore,
    pyFraction: Number((pyFraction * 100).toFixed(1)),
    longestPyRun,
    hasUpstreamAG,
    branchPoint,
    dinuc,
    validDinuc: dinuc === 'AG',
  };
}

/**
 * Compute Antisense Oligonucleotide (18-nt RNA reverse complement) biophysical properties.
 * Uses Xia et al. (1998) RNA/RNA nearest-neighbor parameters at [Na+]=150 mM, [ASO]=0.25 µM.
 */
export function computeAsoProperties(seq, asoStart, length = ASO_LENGTH) {
  const clampedStart = Math.max(0, Math.min(seq.length - length, Math.round(asoStart)));
  const targetDna = seq.slice(clampedStart, clampedStart + length);
  const compMap = { A: 'U', T: 'A', C: 'G', G: 'C' };

  let rnaSeq = '';
  let gcCount = 0;
  for (let i = targetDna.length - 1; i >= 0; i--) {
    const b = compMap[targetDna[i]] || 'N';
    rnaSeq += b;
    if (b === 'G' || b === 'C') gcCount++;
  }

  // Nearest-neighbor RNA-RNA duplex thermodynamics
  let dH = 3.61;  // initiation kcal/mol
  let dS = -1.5;  // initiation cal/(mol*K)
  // Terminal AU penalties
  if (rnaSeq[0] === 'A' || rnaSeq[0] === 'U') { dH += 3.72; dS += 10.5; }
  const last = rnaSeq[rnaSeq.length - 1];
  if (last === 'A' || last === 'U') { dH += 3.72; dS += 10.5; }

  for (let i = 0; i < rnaSeq.length - 1; i++) {
    const pair = rnaSeq[i] + rnaSeq[i + 1];
    const params = RNA_NN[pair];
    if (params) {
      dH += params[0];
      dS += params[1];
    }
  }

  const R = 1.987; // cal/(mol*K)
  const ct = 2.5e-7; // 0.25 µM strand concentration (non-self-complementary: Ct/4)
  // Salt correction from 1M Na+ to 150 mM physiological Na+ (Owczarzy/SantaLucia approx)
  const naMolar = 0.15;
  const dS_salt = dS + 0.368 * (rnaSeq.length - 1) * Math.log(naMolar);
  const tmK = (dH * 1000) / (dS_salt + R * Math.log(ct / 4));
  const tmC = Math.max(20, Math.min(92, tmK - 273.15));

  return {
    start: clampedStart,
    end: clampedStart + length, // exclusive
    length,
    targetDna,
    rnaSeq,
    gcPercent: Number(((gcCount / length) * 100).toFixed(1)),
    tmC: Number(tmC.toFixed(1)),
  };
}

/**
 * Scan the full minigene for ESE (SR-protein enhancers) and ESS/ISS (hnRNP/PTB silencers),
 * applying positional biological rules and greedy non-overlapping deduplication per polarity.
 */
export function scanRegulatoryMotifs(seq, exonStart, exonEnd, asoWindow = null) {
  const rawHits = [];

  for (const m of REGULATORY_MOTIFS) {
    let idx = seq.indexOf(m.seq, 0);
    while (idx !== -1) {
      const start = idx;
      const end = idx + m.seq.length;
      const mid = (start + end) / 2;
      const inExon = start >= exonStart && end <= exonEnd;
      const inIntron1 = mid < exonStart;
      const inIntron2 = mid >= exonEnd;

      // Biological rule 1: SR-protein ESEs act strictly inside the target exon
      if (m.type === 'ESE' && !inExon) {
        idx = seq.indexOf(m.seq, idx + 1);
        continue;
      }

      // Biological rule 2: Do not classify functional Polypyrimidine Tract (PPT) in -22..-3 as PTBP1 silencer
      if (m.family === 'PTBP1' && start >= exonStart - 22 && end <= exonStart - 1) {
        idx = seq.indexOf(m.seq, idx + 1);
        continue;
      }

      // Biological rule 3: Do not mislabel canonical 5'SS / 3'SS core junction itself as an exonic silencer
      if (m.type === 'SILENCER' && intervalOverlap(start, end, exonEnd - 2, exonEnd + 6) >= 3) {
        idx = seq.indexOf(m.seq, idx + 1);
        continue;
      }

      let category = m.type === 'ESE' ? 'ESE' : (inExon ? 'ESS' : 'ISS');
      let posMultiplier = 1.0;

      if (category === 'ESS') {
        posMultiplier = 1.05;
      } else if (category === 'ISS') {
        // Proximal intronic silencers (like SMN2 ISS-N1 at Intron 2 +5..+42 or proximal Intron 1) exert strong repression
        const distFromExon = inIntron2 ? (start - exonEnd) : (exonStart - end);
        if (distFromExon >= 4 && distFromExon <= 42) {
          posMultiplier = 1.15;
        } else if (distFromExon > 42 && distFromExon <= 65) {
          posMultiplier = 0.45;
        } else {
          posMultiplier = 0.20;
        }
      }

      const effWeight = Number((m.weight * posMultiplier).toFixed(2));
      rawHits.push({
        seq: m.seq,
        start,
        end,
        category, // 'ESE' | 'ESS' | 'ISS'
        family: m.family,
        rawWeight: m.weight,
        weight: effWeight,
        region: inExon ? 'exon' : (inIntron1 ? 'intron1' : 'intron2'),
        priority: Math.abs(effWeight) * 10 + m.seq.length,
      });

      idx = seq.indexOf(m.seq, idx + 1);
    }
  }

  // Greedy non-overlapping selection per polarity (prevents double counting GGAAGA + GGAAG + GAAGA)
  rawHits.sort((a, b) => b.priority - a.priority || a.start - b.start);
  const kept = [];

  for (const hit of rawHits) {
    const isEnhancer = hit.category === 'ESE';
    const conflicts = kept.some((k) => {
      const samePolarity = (k.category === 'ESE') === isEnhancer;
      const ov = intervalOverlap(hit.start, hit.end, k.start, k.end);
      return samePolarity ? ov >= 2 : ov >= 4;
    });
    if (!conflicts) {
      let blockedByAso = false;
      if (asoWindow) {
        const ov = intervalOverlap(hit.start, hit.end, asoWindow.start, asoWindow.end);
        blockedByAso = ov >= 2;
      }
      kept.push({
        ...hit,
        blockedByAso,
        activeWeight: blockedByAso ? 0 : hit.weight,
      });
    }
  }

  kept.sort((a, b) => a.start - b.start);
  return kept;
}

/**
 * Evaluate ASO steric occlusion penalty on a 5' Donor site (in PWM bits).
 */
function calc5SSAsoPenalty(pos, asoWindow) {
  if (!asoWindow) return { penalty: 0, blocked: false };
  const coreOverlap = intervalOverlap(pos - 2, pos + 6, asoWindow.start, asoWindow.end);
  if (coreOverlap >= 3) return { penalty: 11.5, blocked: true };
  if (coreOverlap === 2) return { penalty: 6.5, blocked: true };
  return { penalty: 0, blocked: false };
}

/**
 * Evaluate ASO steric occlusion penalty on a 3' Acceptor site + PPT + Branch Point (in PWM bits).
 */
function calc3SSAsoPenalty(site3, asoWindow) {
  if (!asoWindow) return { penalty: 0, bpBlocked: false, blocked: false };
  const agOverlap = intervalOverlap(site3.pos - 3, site3.pos + 2, asoWindow.start, asoWindow.end);
  const pptOverlap = intervalOverlap(site3.pos - 16, site3.pos - 3, asoWindow.start, asoWindow.end);
  const bpOverlap = site3.branchPoint
    ? intervalOverlap(site3.branchPoint.start, site3.branchPoint.end, asoWindow.start, asoWindow.end)
    : 0;

  let penalty = 0;
  let blocked = false;
  if (agOverlap >= 2) {
    penalty += 11.0;
    blocked = true;
  } else if (pptOverlap >= 5) {
    penalty += 6.2;
    blocked = true;
  } else if (pptOverlap >= 3) {
    penalty += 2.6;
  }

  const bpBlocked = bpOverlap >= 2;
  if (bpBlocked) {
    penalty += 3.8;
    blocked = true;
  }

  return { penalty, bpBlocked, blocked };
}

/**
 * Full Pre-mRNA Splicing Analysis with optional 18-nt ASO steric masking.
 */
export function analyzePreMRNA(seqRaw, exonStart, exonEnd, options = {}) {
  const seq = sanitizeSequence(seqRaw);
  const len = seq.length;
  const eStart = Math.max(22, Math.min(len - 30, Math.round(exonStart)));
  const eEnd = Math.max(eStart + 18, Math.min(len - 10, Math.round(exonEnd)));
  const exonLen = eEnd - eStart;

  const asoEnabled = Boolean(options.asoEnabled);
  const asoInfo = asoEnabled && options.asoStart !== undefined && options.asoStart !== null
    ? computeAsoProperties(seq, options.asoStart, ASO_LENGTH)
    : null;

  // 1. Canonical Splice Sites
  const can3 = score3SS(seq, eStart);
  const can5 = score5SS(seq, eEnd);

  const penCan3 = calc3SSAsoPenalty(can3, asoInfo);
  const penCan5 = calc5SSAsoPenalty(can5.pos, asoInfo);

  const can3EffPwm = Number((can3.pwm - penCan3.penalty).toFixed(2));
  const can5EffPwm = Number((can5.pwm - penCan5.penalty).toFixed(2));
  const canBpEff = penCan3.bpBlocked ? 0 : Math.max(0, can3.branchPoint.score);

  // 2. Cis-Regulatory Motifs (ESE / ESS / ISS)
  const motifs = scanRegulatoryMotifs(seq, eStart, eEnd, asoInfo);
  let eseSum = 0;
  let essSum = 0;
  let issSum = 0;
  let blockedMotifs = [];

  for (const m of motifs) {
    if (m.blockedByAso) {
      blockedMotifs.push(m);
    } else if (m.category === 'ESE') {
      eseSum += m.activeWeight;
    } else if (m.category === 'ESS') {
      essSum += m.activeWeight;
    } else if (m.category === 'ISS') {
      issSum += m.activeWeight;
    }
  }
  const netRegScore = Number((eseSum + essSum + issSum).toFixed(2));

  // 3. Scan for Competing Cryptic 3' Acceptors (AG) and 5' Donors (GT)
  const cryptic3Candidates = [];
  for (let p = 22; p <= eEnd - 16; p++) {
    if (p === eStart) continue;
    if (seq[p - 2] === 'A' && seq[p - 1] === 'G') {
      const s3 = score3SS(seq, p);
      if (s3.pwm >= 6.8) {
        const pen = calc3SSAsoPenalty(s3, asoInfo);
        const effPwm = Number((s3.pwm - pen.penalty).toFixed(2));
        const deltaLen = eStart - p; // >0 = intronic retention, <0 = exonic truncation
        // Upstream AG scanning advantage ("first-AG rule" downstream of branch point)
        const isUpstreamProximal = deltaLen >= 8 && deltaLen <= 35 && s3.branchPoint.isValid;
        const proxBonus = isUpstreamProximal ? 2.6 : 0;
        cryptic3Candidates.push({
          ...s3,
          kind: '3SS',
          deltaLen,
          effPwm,
          blockedByAso: pen.blocked,
          proxBonus,
          compScore: effPwm + proxBonus,
        });
      }
    }
  }
  cryptic3Candidates.sort((a, b) => b.compScore - a.compScore);
  const bestCryptic3 = cryptic3Candidates[0] || null;

  const cryptic5Candidates = [];
  for (let p = eStart + 16; p <= len - 8; p++) {
    if (p === eEnd) continue;
    if (seq[p] === 'G' && seq[p + 1] === 'T') {
      const s5 = score5SS(seq, p);
      if (s5.pwm >= 7.2) {
        const pen = calc5SSAsoPenalty(p, asoInfo);
        const effPwm = Number((s5.pwm - pen.penalty).toFixed(2));
        const deltaLen = p - eEnd; // <0 = exonic truncation, >0 = intronic extension
        const isInternalProximal = deltaLen <= -12 && deltaLen >= -75;
        const proxBonus = isInternalProximal ? 1.15 : 0;
        cryptic5Candidates.push({
          ...s5,
          kind: '5SS',
          deltaLen,
          effPwm,
          blockedByAso: pen.blocked,
          proxBonus,
          compScore: effPwm + proxBonus,
        });
      }
    }
  }
  cryptic5Candidates.sort((a, b) => b.compScore - a.compScore);
  const bestCryptic5 = cryptic5Candidates[0] || null;

  // 4. Boltzmann Thermodynamic Spliceosome Competition Model
  const W3 = 0.65;
  const W5 = 0.92;
  const WBP = 0.35;
  const WU1 = 0.25;
  const WREG = 1.12;
  const BETA = 0.50;
  const E_SKIP = 16.0;

  const u1TermCan = Math.max(-4, (-can5.deltaGU1 - 5.5)) * (penCan5.blocked ? 0.2 : 1.0);
  const eInc =
    W3 * can3EffPwm +
    W5 * can5EffPwm +
    WBP * canBpEff +
    WU1 * u1TermCan +
    WREG * netRegScore;

  // Cryptic 3' pathway energy (uses cryptic 3'SS + canonical 5'SS)
  let eCryp3 = -Infinity;
  if (bestCryptic3 && bestCryptic3.effPwm > 2.5) {
    const bpCryp3 = bestCryptic3.branchPoint ? Math.max(0, bestCryptic3.branchPoint.score) : 0;
    eCryp3 =
      W3 * bestCryptic3.effPwm +
      W5 * can5EffPwm +
      WBP * bpCryp3 +
      WU1 * u1TermCan +
      WREG * netRegScore +
      bestCryptic3.proxBonus;
  }

  // Cryptic 5' pathway energy (uses canonical 3'SS + cryptic 5'SS)
  let eCryp5 = -Infinity;
  if (bestCryptic5 && bestCryptic5.effPwm > 2.5) {
    const u1TermCryp = Math.max(-4, (-bestCryptic5.deltaGU1 - 5.5)) * (bestCryptic5.blockedByAso ? 0.2 : 1.0);
    // Exon regulatory motifs strictly upstream of cryptic 5'SS contribute to cryptic recognition
    let regCryp5 = 0;
    for (const m of motifs) {
      if (m.blockedByAso) continue;
      if (m.category === 'ESE' && m.end <= bestCryptic5.pos + 2) regCryp5 += m.activeWeight;
      if (m.category === 'ESS' && m.end <= bestCryptic5.pos + 2) regCryp5 += m.activeWeight;
      if (m.category === 'ISS' && m.region === 'intron1') regCryp5 += m.activeWeight;
    }
    eCryp5 =
      W3 * can3EffPwm +
      W5 * bestCryptic5.effPwm +
      WBP * canBpEff +
      WU1 * u1TermCryp +
      WREG * regCryp5 +
      bestCryptic5.proxBonus;
  }

  // Softmax partition function (numerically stable)
  const energies = [eInc, E_SKIP, eCryp3, eCryp5];
  const maxE = Math.max(...energies);
  const wInc = Math.exp(BETA * (eInc - maxE));
  const wSkip = Math.exp(BETA * (E_SKIP - maxE));
  const wCryp3 = Number.isFinite(eCryp3) ? Math.exp(BETA * (eCryp3 - maxE)) : 0;
  const wCryp5 = Number.isFinite(eCryp5) ? Math.exp(BETA * (eCryp5 - maxE)) : 0;
  const Z = wInc + wSkip + wCryp3 + wCryp5;

  const psiInc = Number(((wInc / Z) * 100).toFixed(1));
  const psiSkip = Number(((wSkip / Z) * 100).toFixed(1));
  const psiCryp3 = (wCryp3 / Z) * 100;
  const psiCryp5 = (wCryp5 / Z) * 100;
  const psiCryptic = Number(Math.max(0, 100 - psiInc - psiSkip).toFixed(1));

  // Identify dominant cryptic site (even if currently masked by ASO, retain for visualization!)
  let dominantCryptic = null;
  if (bestCryptic3 && bestCryptic5) {
    dominantCryptic = psiCryp3 >= psiCryp5 ? bestCryptic3 : bestCryptic5;
  } else {
    dominantCryptic = bestCryptic3 || bestCryptic5 || null;
  }

  // 5. Reading Frame & NMD Risk Classification
  const goal = options.therapeuticGoal || 'include';
  let frameStatus = 'canonical_intact';
  let frameDeltaNt = 0;
  let isFrameshift = false;
  let nmdRisk = 'low';

  if (goal === 'skip' && psiSkip >= 65 && psiCryptic < 18) {
    frameStatus = 'therapeutic_skip';
    frameDeltaNt = -exonLen;
    isFrameshift = (exonLen % 3) !== 0;
    nmdRisk = 'therapeutic';
  } else if (psiInc >= 70 && psiCryptic < 18) {
    frameStatus = 'canonical_intact';
    frameDeltaNt = 0;
    isFrameshift = false;
    nmdRisk = 'low';
  } else if (psiCryptic >= psiSkip && psiCryptic >= 18 && dominantCryptic) {
    frameDeltaNt = dominantCryptic.deltaLen;
    isFrameshift = (Math.abs(frameDeltaNt) % 3) !== 0;
    frameStatus = isFrameshift ? 'cryptic_frameshift' : 'cryptic_inframe';
    nmdRisk = isFrameshift ? 'high' : 'toxic_isoform';
  } else {
    frameDeltaNt = -exonLen;
    isFrameshift = (exonLen % 3) !== 0;
    frameStatus = isFrameshift ? 'skip_frameshift' : 'skip_inframe';
    nmdRisk = isFrameshift ? 'high' : 'moderate';
  }

  // Collect list of ASO-blocked targets for UI pills
  const asoBlockedTargets = [];
  if (asoInfo) {
    if (penCan3.blocked) asoBlockedTargets.push({ kind: 'can3', label: "3'SS" });
    if (penCan5.blocked) asoBlockedTargets.push({ kind: 'can5', label: "5'SS" });
    if (bestCryptic3 && bestCryptic3.blockedByAso) asoBlockedTargets.push({ kind: 'cryp3', label: "3' Cryptic AG" });
    if (bestCryptic5 && bestCryptic5.blockedByAso) asoBlockedTargets.push({ kind: 'cryp5', label: "5' Cryptic GT" });
    for (const bm of blockedMotifs) {
      asoBlockedTargets.push({ kind: bm.category, label: `${bm.category} (${bm.family})` });
    }
  }

  return {
    seq,
    length: len,
    exonStart: eStart,
    exonEnd: eEnd,
    exonLen,
    canonical3SS: { ...can3, effPwm: can3EffPwm, blockedByAso: penCan3.blocked, bpBlocked: penCan3.bpBlocked },
    canonical5SS: { ...can5, effPwm: can5EffPwm, blockedByAso: penCan5.blocked },
    branchPoint: can3.branchPoint,
    motifs,
    eseSum: Number(eseSum.toFixed(2)),
    essSum: Number(essSum.toFixed(2)),
    issSum: Number(issSum.toFixed(2)),
    netRegScore,
    cryptic3Candidates,
    cryptic5Candidates,
    bestCryptic3,
    bestCryptic5,
    dominantCryptic,
    psiInc,
    psiSkip,
    psiCryptic,
    frameStatus,
    frameDeltaNt,
    isFrameshift,
    nmdRisk,
    aso: asoInfo ? { ...asoInfo, blockedTargets: asoBlockedTargets } : null,
  };
}

/**
 * Compute per-base splice strength profile (5'SS & 3'SS bits) across the full sequence for Track 1 chart.
 */
export function computeSpliceStrengthProfile(seq) {
  const donors = [];
  const acceptors = [];
  for (let i = 3; i <= seq.length - 6; i++) {
    if (seq[i] === 'G' && seq[i + 1] === 'T') {
      const s = score5SS(seq, i);
      if (s.pwm > 0) donors.push({ pos: i, pwm: s.pwm, seq: s.seq, deltaGU1: s.deltaGU1 });
    }
  }
  for (let i = 20; i <= seq.length - 3; i++) {
    if (seq[i - 2] === 'A' && seq[i - 1] === 'G') {
      const s = score3SS(seq, i);
      if (s.pwm > 0) acceptors.push({ pos: i, pwm: s.pwm, seq: s.seq, pptScore: s.pptScore });
    }
  }
  return { donors, acceptors };
}

/**
 * Full-Locus 18-nt ASO Therapeutic Microwalk:
 * Slides an 18-nt ASO across the minigene in 2-nt steps and returns predicted PSI curves.
 */
export function runAsoMicrowalk(seqRaw, exonStart, exonEnd, options = {}) {
  const seq = sanitizeSequence(seqRaw);
  const step = options.step || 2;
  const maxStart = seq.length - ASO_LENGTH;
  const baseline = analyzePreMRNA(seq, exonStart, exonEnd, {
    asoEnabled: false,
    therapeuticGoal: options.therapeuticGoal,
  });

  const points = [];
  for (let start = 0; start <= maxStart; start += step) {
    const res = analyzePreMRNA(seq, exonStart, exonEnd, {
      asoEnabled: true,
      asoStart: start,
      therapeuticGoal: options.therapeuticGoal,
    });
    let blockedCoverage = 0;
    for (const m of res.motifs) {
      if (m.blockedByAso) blockedCoverage += intervalOverlap(m.start, m.end, start, start + ASO_LENGTH);
    }
    if (res.bestCryptic3 && res.bestCryptic3.blockedByAso) {
      blockedCoverage += intervalOverlap(res.bestCryptic3.pos - 5, res.bestCryptic3.pos + 3, start, start + ASO_LENGTH);
    }
    if (res.bestCryptic5 && res.bestCryptic5.blockedByAso) {
      blockedCoverage += intervalOverlap(res.bestCryptic5.pos - 3, res.bestCryptic5.pos + 6, start, start + ASO_LENGTH);
    }
    points.push({
      start,
      end: start + ASO_LENGTH,
      center: start + ASO_LENGTH / 2,
      psiInc: res.psiInc,
      psiSkip: res.psiSkip,
      psiCryptic: res.psiCryptic,
      deltaPsi: Number((res.psiInc - baseline.psiInc).toFixed(1)),
      deltaSkip: Number((res.psiSkip - baseline.psiSkip).toFixed(1)),
      rnaSeq: res.aso.rnaSeq,
      gcPercent: res.aso.gcPercent,
      tmC: res.aso.tmC,
      blockedCount: res.aso.blockedTargets.length,
      blockedCoverage,
    });
  }

  return { baseline, points };
}

/**
 * Automatically select the optimal 18-nt ASO position for therapeutic rescue.
 * - goal === 'include': maximize canonical inclusion PSI_inc (with mild GC/Tm drug-likeness tiebreaker).
 * - goal === 'skip': maximize controlled exon skipping (preferring internal exonic ESE windows
 *   like Eteplirsen when achieving strong skipping > 75% with minimal cryptic activation).
 */
export function findOptimalAso(seqRaw, exonStart, exonEnd, goal = 'include') {
  const walk = runAsoMicrowalk(seqRaw, exonStart, exonEnd, { step: 1, therapeuticGoal: goal });
  let best = walk.points[0];
  let bestScore = -Infinity;

  for (const pt of walk.points) {
    // Mild oligonucleotide drug-likeness tiebreaker (GC 35-65%)
    const gcBonus = (pt.gcPercent >= 33 && pt.gcPercent <= 67) ? 0.6 : 0;
    // Prefer centering ASO over its sterically blocked targets (avoids edge-only 2-nt nicks)
    const centeringBonus = Math.min(1.2, pt.blockedCoverage * 0.08);
    // For inclusion rescue, prefer >=3 nt clearance away from canonical 5'SS / 3'SS cores
    const nearCan5 = intervalOverlap(pt.start, pt.end, exonEnd - 3, exonEnd + 8) > 0;
    const nearCan3 = intervalOverlap(pt.start, pt.end, exonStart - 5, exonStart + 3) > 0;
    const safetyClearance = (goal === 'include' && !nearCan5 && !nearCan3) ? 0.35 : 0;
    let score = 0;

    if (goal === 'skip') {
      // Favor strong exon skipping + low cryptic activation; reward internal exonic ESE masking
      // (avoids off-target canonical splice junction blocking when exonic ESEs already give >75% skip)
      const strictlyInternal = pt.start >= exonStart + 4 && pt.end <= exonEnd - 4;
      const internalSpecificityBonus = strictlyInternal && pt.psiSkip >= 74 ? 26.0 : 0;
      score = pt.psiSkip - pt.psiCryptic * 1.2 + internalSpecificityBonus + gcBonus + centeringBonus;
    } else {
      score = pt.psiInc - pt.psiCryptic * 0.4 + gcBonus + centeringBonus + safetyClearance;
    }

    if (score > bestScore) {
      bestScore = score;
      best = pt;
    }
  }

  return { best, baseline: walk.baseline };
}

/**
 * Build spliced mRNA isoform sequences (for FASTA export).
 */
export function buildIsoformFasta(presetId, analysis, lang = 'tr') {
  const { seq, exonStart, exonEnd, dominantCryptic, aso } = analysis;
  const upstreamTag = seq.slice(0, 18); // proxy 5' flanking exon anchor
  const downstreamTag = seq.slice(seq.length - 18); // proxy 3' flanking exon anchor
  const canonicalExon = seq.slice(exonStart, exonEnd);

  const lines = [
    `>${presetId}_pre_mRNA_minigene length=${seq.length} exon=${exonStart + 1}-${exonEnd}`,
    seq,
    `>${presetId}_isoform_canonical_included PSI=${analysis.psiInc}% exon_len=${canonicalExon.length}nt`,
    `${upstreamTag}${canonicalExon}${downstreamTag}`,
    `>${presetId}_isoform_exon_skipped PSI=${analysis.psiSkip}% delta=-${canonicalExon.length}nt`,
    `${upstreamTag}${downstreamTag}`,
  ];

  if (dominantCryptic) {
    let crypExon = canonicalExon;
    if (dominantCryptic.kind === '3SS') {
      crypExon = seq.slice(dominantCryptic.pos, exonEnd);
    } else if (dominantCryptic.kind === '5SS') {
      crypExon = seq.slice(exonStart, dominantCryptic.pos);
    }
    lines.push(
      `>${presetId}_isoform_cryptic_${dominantCryptic.kind} PSI=${analysis.psiCryptic}% delta=${dominantCryptic.deltaLen >= 0 ? '+' : ''}${dominantCryptic.deltaLen}nt`,
      `${upstreamTag}${crypExon}${downstreamTag}`
    );
  }

  if (aso) {
    lines.push(
      `>${presetId}_ASO_18nt_RNA_5to3 pos=${aso.start + 1}-${aso.end} GC=${aso.gcPercent}% Tm=${aso.tmC}C`,
      aso.rnaSeq
    );
  }

  return lines.join('\n') + '\n';
}
