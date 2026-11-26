/**
 * SplaysVizör — Application Controller & State Synchronizer
 * Connects splicing_engine.js, presets.js, i18n.js, SpliceosomeCanvas, and SpliceMapCanvas.
 */

import { I18N } from './i18n.js';
import { CLINICAL_PRESETS, getPresetById } from './presets.js';
import {
  ASO_LENGTH,
  sanitizeSequence,
  analyzePreMRNA,
  computeSpliceStrengthProfile,
  runAsoMicrowalk,
  findOptimalAso,
  buildIsoformFasta,
} from './splicing_engine.js';
import { SpliceosomeCanvas } from './canvas_spliceosome.js';
import { SpliceMapCanvas } from './canvas_splicemap.js';

const BASES = ['A', 'C', 'G', 'T'];

const appState = {
  lang: 'tr',
  presetId: CLINICAL_PRESETS[0].id,
  isCustom: false,
  customMeta: null,
  originalSeq: '',
  currentSeq: '',
  exonStart: 0,
  exonEnd: 0,
  therapeuticGoal: 'include',
  variantPos: null,
  variantMutBase: null,
  variantWtBase: null,
  variantNotation: '',
  asoEnabled: false,
  asoStart: 130,
  animPaused: false,

  // Cached calculations
  analysis: null,
  baseline: null,
  profile: null,
  microwalk: null,
};

// ── DOM Element Registry ──
const el = {
  presetSelect: document.getElementById('presetSelect'),
  openCustomBtn: document.getElementById('openCustomBtn'),
  exportMenuBtn: document.getElementById('exportMenuBtn'),
  exportDropdown: document.getElementById('exportDropdown'),
  exportFastaBtn: document.getElementById('exportFastaBtn'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  langToggleBtn: document.getElementById('langToggleBtn'),

  contextGeneBadge: document.getElementById('contextGeneBadge'),
  contextGoalBadge: document.getElementById('contextGoalBadge'),
  contextDesc: document.getElementById('contextDesc'),
  variantQuickBox: document.getElementById('variantQuickBox'),
  variantQuickText: document.getElementById('variantQuickText'),
  variantToggleBtn: document.getElementById('variantToggleBtn'),
  editedCounterBadge: document.getElementById('editedCounterBadge'),

  kpiPsiValue: document.getElementById('kpiPsiValue'),
  kpiPsiBadge: document.getElementById('kpiPsiBadge'),
  kpiPsiBar: document.getElementById('kpiPsiBar'),
  kpiPsiDelta: document.getElementById('kpiPsiDelta'),
  kpiCrypticValue: document.getElementById('kpiCrypticValue'),
  kpiCrypticBadge: document.getElementById('kpiCrypticBadge'),
  kpiSkipVal: document.getElementById('kpiSkipVal'),
  kpiCrypticSiteInfo: document.getElementById('kpiCrypticSiteInfo'),
  kpiFrameBadge: document.getElementById('kpiFrameBadge'),
  kpiFrameDelta: document.getElementById('kpiFrameDelta'),
  kpiFrameSub: document.getElementById('kpiFrameSub'),
  kpiDonorVal: document.getElementById('kpiDonorVal'),
  kpiAcceptorVal: document.getElementById('kpiAcceptorVal'),
  kpiBpsVal: document.getElementById('kpiBpsVal'),
  kpiAsoDeltaBadge: document.getElementById('kpiAsoDeltaBadge'),
  kpiAsoDeltaVal: document.getElementById('kpiAsoDeltaVal'),

  asoToggle: document.getElementById('asoToggle'),
  asoPosSlider: document.getElementById('asoPosSlider'),
  asoPosReadout: document.getElementById('asoPosReadout'),
  asoRegionTag: document.getElementById('asoRegionTag'),
  asoSeqReadout: document.getElementById('asoSeqReadout'),
  asoGcVal: document.getElementById('asoGcVal'),
  asoTmVal: document.getElementById('asoTmVal'),
  asoBlockedPills: document.getElementById('asoBlockedPills'),
  autoAsoBtn: document.getElementById('autoAsoBtn'),
  resetBtn: document.getElementById('resetBtn'),

  spliceosomeCanvas: document.getElementById('spliceosomeCanvas'),
  spliceosomeTooltip: document.getElementById('spliceosomeTooltip'),
  toggleAnimBtn: document.getElementById('toggleAnimBtn'),
  splicemapCanvas: document.getElementById('splicemapCanvas'),
  splicemapTooltip: document.getElementById('splicemapTooltip'),

  sequenceStrip: document.getElementById('sequenceStrip'),
  signalsTableBody: document.getElementById('signalsTableBody'),
  motifsTableBody: document.getElementById('motifsTableBody'),

  customModal: document.getElementById('customModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelModalBtn: document.getElementById('cancelModalBtn'),
  customForm: document.getElementById('customForm'),
  customSeqInput: document.getElementById('customSeqInput'),
  customExonStart: document.getElementById('customExonStart'),
  customExonEnd: document.getElementById('customExonEnd'),
  customGoalSelect: document.getElementById('customGoalSelect'),
  customJunctionPreview: document.getElementById('customJunctionPreview'),
  customErrorMsg: document.getElementById('customErrorMsg'),
};

let spliceosomeView = null;
let splicemapView = null;

function dict() {
  return I18N[appState.lang];
}

// ── Populate Preset Dropdown & Translate Static UI ──
function populatePresetSelect() {
  const d = dict();
  const prevVal = el.presetSelect.value || appState.presetId;
  el.presetSelect.innerHTML = '';
  for (const p of CLINICAL_PRESETS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = d.presets[p.id].name;
    el.presetSelect.appendChild(opt);
  }
  el.presetSelect.value = appState.isCustom ? CLINICAL_PRESETS[0].id : prevVal;
}

function applyTranslations() {
  const d = dict();
  document.documentElement.lang = appState.lang;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (d[key] !== undefined) node.textContent = d[key];
  });
  el.langToggleBtn.textContent = d.langToggle;
  el.langToggleBtn.title = d.langToggleTitle;
  el.customSeqInput.placeholder = d.modalSeqPlaceholder;
  el.toggleAnimBtn.textContent = appState.animPaused ? d.playAnimBtn : d.pauseAnimBtn;
  populatePresetSelect();
}

// ── Load Preset or Custom Sequence ──
function loadPreset(presetId) {
  const p = getPresetById(presetId);
  appState.presetId = p.id;
  appState.isCustom = false;
  appState.customMeta = null;
  appState.originalSeq = p.sequence;
  appState.currentSeq = p.sequence;
  appState.exonStart = p.exonStart;
  appState.exonEnd = p.exonEnd;
  appState.therapeuticGoal = p.therapeuticGoal;
  appState.variantPos = p.variantPos;
  appState.variantMutBase = p.variantMutBase;
  appState.variantWtBase = p.variantWtBase;
  appState.variantNotation = p.variantNotation;
  appState.asoEnabled = false;

  // Pre-position ASO slider near optimal window (inactive initially so user sees disease baseline first!)
  const opt = findOptimalAso(p.sequence, p.exonStart, p.exonEnd, p.therapeuticGoal);
  appState.asoStart = opt.best.start;
  el.presetSelect.value = p.id;
  recomputeAll({ rebuildMicrowalk: true });
}

function recomputeAll({ rebuildMicrowalk = false } = {}) {
  const seq = appState.currentSeq;
  const maxStart = Math.max(0, seq.length - ASO_LENGTH);
  appState.asoStart = Math.max(0, Math.min(maxStart, appState.asoStart));

  el.asoPosSlider.max = String(maxStart);
  el.asoPosSlider.value = String(appState.asoStart);
  el.asoToggle.checked = appState.asoEnabled;

  if (rebuildMicrowalk || !appState.microwalk) {
    appState.profile = computeSpliceStrengthProfile(seq);
    appState.microwalk = runAsoMicrowalk(seq, appState.exonStart, appState.exonEnd, {
      step: 2,
      therapeuticGoal: appState.therapeuticGoal,
    });
    appState.baseline = appState.microwalk.baseline;
  }

  appState.analysis = analyzePreMRNA(seq, appState.exonStart, appState.exonEnd, {
    asoEnabled: appState.asoEnabled,
    asoStart: appState.asoStart,
    therapeuticGoal: appState.therapeuticGoal,
  });

  renderAll();
}

function getAsoRegionLabel(start, end) {
  const d = dict();
  const mid = (start + end) / 2;
  if (end <= appState.exonStart) return d.regIntron1;
  if (start >= appState.exonEnd) return d.regIntron2;
  if (start >= appState.exonStart && end <= appState.exonEnd) return d.regExon;
  return mid < appState.exonStart ? `${d.regIntron1} / 3'SS` : `5'SS / ${d.regIntron2}`;
}

function countEditedBases() {
  let c = 0;
  for (let i = 0; i < appState.currentSeq.length; i++) {
    if (appState.currentSeq[i] !== appState.originalSeq[i]) c++;
  }
  return c;
}

// ── Render All UI Components ──
function renderAll() {
  renderContextBanner();
  renderKpis();
  renderAsoControls();
  renderSequenceStrip();
  renderTables();

  const d = dict();
  spliceosomeView.setData({
    analysis: appState.analysis,
    lang: appState.lang,
    dict: d,
    variantPos: appState.variantPos,
  });
  splicemapView.setData({
    analysis: appState.analysis,
    profile: appState.profile,
    microwalk: appState.microwalk,
    dict: d,
  });
}

function renderContextBanner() {
  const d = dict();
  if (appState.isCustom) {
    el.contextGeneBadge.textContent = `Custom · ${appState.currentSeq.length} nt`;
    el.contextDesc.textContent = `${d.regExon}: ${appState.exonStart + 1}–${appState.exonEnd} (${appState.exonEnd - appState.exonStart} nt)`;
  } else {
    const p = getPresetById(appState.presetId);
    el.contextGeneBadge.textContent = `${p.gene} · ${p.regionLabel}`;
    el.contextDesc.textContent = d.presets[p.id].shortDesc;
  }

  const isSkipGoal = appState.therapeuticGoal === 'skip';
  el.contextGoalBadge.textContent = isSkipGoal ? d.goalSkip : d.goalInclude;
  el.contextGoalBadge.className = `pill ${isSkipGoal ? 'pill-amber' : 'pill-teal'}`;

  const autoSpan = el.autoAsoBtn.querySelector('span');
  if (autoSpan) {
    autoSpan.textContent = isSkipGoal ? d.autoAsoSkipBtn : d.autoAsoBtn;
  }

  const edited = countEditedBases();
  if (edited > 0) {
    el.editedCounterBadge.classList.remove('hidden');
    el.editedCounterBadge.textContent = `${d.editedBasesLabel}: ${edited}`;
  } else {
    el.editedCounterBadge.classList.add('hidden');
  }

  if (appState.variantPos !== null && appState.variantWtBase) {
    el.variantQuickBox.classList.remove('hidden');
    const curBase = appState.currentSeq[appState.variantPos];
    const isMut = curBase === appState.variantMutBase;
    el.variantQuickText.textContent = `${d.variantHintPrefix} ${appState.variantNotation} [@${appState.variantPos + 1}: ${curBase}]`;
    el.variantToggleBtn.textContent = isMut ? d.variantRevertBtn : d.variantRestoreBtn;
  } else {
    el.variantQuickBox.classList.add('hidden');
  }
}

function renderKpis() {
  const d = dict();
  const st = appState.analysis;
  const base = appState.baseline;
  const isSkipGoal = appState.therapeuticGoal === 'skip';

  // KPI 1: Canonical Inclusion PSI
  el.kpiPsiValue.textContent = `${st.psiInc.toFixed(1)}%`;
  el.kpiPsiBar.style.width = `${Math.max(2, Math.min(100, st.psiInc))}%`;

  const deltaPsi = Number((st.psiInc - base.psiInc).toFixed(1));
  if (appState.asoEnabled && Math.abs(deltaPsi) >= 0.2) {
    el.kpiPsiDelta.textContent = `${deltaPsi > 0 ? '+' : ''}${deltaPsi.toFixed(1)}%`;
    el.kpiPsiDelta.className = `kpi-delta mono ${deltaPsi > 0 ? 'delta-pos' : 'delta-neg'}`;
  } else {
    el.kpiPsiDelta.textContent = 'Δ 0.0%';
    el.kpiPsiDelta.className = 'kpi-delta mono delta-flat';
  }

  if (isSkipGoal && st.psiSkip >= 65) {
    el.kpiPsiBadge.textContent = d.badgeTherapeuticSkip;
    el.kpiPsiBadge.className = 'status-badge badge-cobalt';
    el.kpiPsiBar.style.backgroundColor = '#2563EB';
  } else if (st.psiInc >= 70) {
    el.kpiPsiBadge.textContent = d.badgeHealthy;
    el.kpiPsiBadge.className = 'status-badge badge-teal';
    el.kpiPsiBar.style.backgroundColor = '#0D9488';
  } else if (st.psiCryptic >= st.psiSkip && st.psiCryptic >= 25) {
    el.kpiPsiBadge.textContent = d.badgeCrypticDom;
    el.kpiPsiBadge.className = 'status-badge badge-berry';
    el.kpiPsiBar.style.backgroundColor = '#BE123C';
  } else if (st.psiInc < 40) {
    el.kpiPsiBadge.textContent = d.badgeSkipped;
    el.kpiPsiBadge.className = 'status-badge badge-berry';
    el.kpiPsiBar.style.backgroundColor = '#BE123C';
  } else {
    el.kpiPsiBadge.textContent = d.badgeBorderline;
    el.kpiPsiBadge.className = 'status-badge badge-amber';
    el.kpiPsiBar.style.backgroundColor = '#D97706';
  }

  // KPI 2: Cryptic / Aberrant Splicing
  el.kpiCrypticValue.textContent = `${st.psiCryptic.toFixed(1)}%`;
  el.kpiSkipVal.textContent = `${d.lblSkipShort}: ${st.psiSkip.toFixed(1)}%`;

  if (st.psiCryptic >= 20) {
    el.kpiCrypticBadge.textContent = d.badgeCrypticAlert;
    el.kpiCrypticBadge.className = 'status-badge badge-berry';
  } else if (st.psiSkip >= 30) {
    el.kpiCrypticBadge.textContent = isSkipGoal ? d.badgeTherapeuticSkip : d.badgeSkipAlert;
    el.kpiCrypticBadge.className = `status-badge ${isSkipGoal ? 'badge-cobalt' : 'badge-amber'}`;
  } else {
    el.kpiCrypticBadge.textContent = d.badgeCrypticClean;
    el.kpiCrypticBadge.className = 'status-badge badge-teal';
  }

  if (st.dominantCryptic) {
    const cr = st.dominantCryptic;
    const tag = cr.kind === '3SS' ? d.lblCryp3Site : d.lblCryp5Site;
    const sign = cr.deltaLen >= 0 ? '+' : '';
    const blkTxt = cr.blockedByAso ? ` · [${d.statusBlocked}]` : '';
    el.kpiCrypticSiteInfo.textContent = `${tag} @${cr.pos + 1} (${sign}${cr.deltaLen} nt, ${cr.pwm}b)${blkTxt}`;
  } else {
    el.kpiCrypticSiteInfo.textContent = d.lblNoCryptic;
  }

  // KPI 3: Reading Frame & NMD Risk
  const fSign = st.frameDeltaNt > 0 ? '+' : '';
  el.kpiFrameDelta.textContent = st.frameDeltaNt === 0 ? '0 nt (0 mod 3)' : `${fSign}${st.frameDeltaNt} nt (mod 3 = ${Math.abs(st.frameDeltaNt) % 3})`;

  if (st.frameStatus === 'canonical_intact') {
    el.kpiFrameBadge.textContent = d.badgeFrameIntact;
    el.kpiFrameBadge.className = 'status-badge badge-teal';
    el.kpiFrameSub.textContent = d.lblDeltaFrameNone;
  } else if (st.frameStatus === 'therapeutic_skip') {
    el.kpiFrameBadge.textContent = d.badgeFrameRestored;
    el.kpiFrameBadge.className = 'status-badge badge-cobalt';
    el.kpiFrameSub.textContent = `${Math.abs(st.frameDeltaNt)} ${d.lblDeltaFrameTherapeutic}`;
  } else if (st.frameStatus === 'cryptic_frameshift' || st.frameStatus === 'skip_frameshift') {
    el.kpiFrameBadge.textContent = d.badgeFrameNmd;
    el.kpiFrameBadge.className = 'status-badge badge-berry';
    el.kpiFrameSub.textContent = `${fSign}${st.frameDeltaNt} ${d.lblDeltaFrameShift}`;
  } else if (st.frameStatus === 'cryptic_inframe') {
    el.kpiFrameBadge.textContent = d.badgeFrameToxic;
    el.kpiFrameBadge.className = 'status-badge badge-amber';
    el.kpiFrameSub.textContent = `${fSign}${st.frameDeltaNt} ${d.lblDeltaFrameInframe}`;
  } else {
    el.kpiFrameBadge.textContent = d.badgeFrameInframeSkip;
    el.kpiFrameBadge.className = 'status-badge badge-amber';
    el.kpiFrameSub.textContent = `${fSign}${st.frameDeltaNt} ${d.lblDeltaFrameInframe}`;
  }

  // KPI 4: 5' / 3' Strength & ASO Effect
  el.kpiDonorVal.textContent = `${st.canonical5SS.pwm}b (${st.canonical5SS.deltaGU1})`;
  el.kpiAcceptorVal.textContent = `${st.canonical3SS.pwm}b · PPT ${st.canonical3SS.pptScore}`;
  el.kpiBpsVal.textContent = `${st.branchPoint.seq} (−${st.branchPoint.distTo3SS} nt)`;

  if (!appState.asoEnabled) {
    el.kpiAsoDeltaVal.textContent = '0.0%';
    el.kpiAsoDeltaBadge.textContent = d.badgeAsoOff;
    el.kpiAsoDeltaBadge.className = 'status-badge badge-neutral';
  } else {
    el.kpiAsoDeltaVal.textContent = `${deltaPsi > 0 ? '+' : ''}${deltaPsi.toFixed(1)}%`;
    if (isSkipGoal && deltaPsi <= -40) {
      el.kpiAsoDeltaBadge.textContent = d.badgeAsoSkip;
      el.kpiAsoDeltaBadge.className = 'status-badge badge-cobalt';
    } else if (!isSkipGoal && deltaPsi >= 25) {
      el.kpiAsoDeltaBadge.textContent = d.badgeAsoRescue;
      el.kpiAsoDeltaBadge.className = 'status-badge badge-teal';
    } else {
      el.kpiAsoDeltaBadge.textContent = d.badgeAsoNeutral;
      el.kpiAsoDeltaBadge.className = 'status-badge badge-amber';
    }
  }
}

function renderAsoControls() {
  const d = dict();
  const preview = analyzePreMRNA(appState.currentSeq, appState.exonStart, appState.exonEnd, {
    asoEnabled: true,
    asoStart: appState.asoStart,
    therapeuticGoal: appState.therapeuticGoal,
  }).aso;

  el.asoPosReadout.textContent = `${preview.start + 1}–${preview.end} nt`;
  el.asoRegionTag.textContent = getAsoRegionLabel(preview.start, preview.end);
  el.asoSeqReadout.textContent = `5'-${preview.rnaSeq}-3'`;
  el.asoSeqReadout.classList.toggle('inactive', !appState.asoEnabled);
  el.asoGcVal.textContent = `${preview.gcPercent.toFixed(1)}%`;
  el.asoTmVal.textContent = `${preview.tmC.toFixed(1)} °C`;

  el.asoBlockedPills.innerHTML = '';
  const targets = appState.asoEnabled ? appState.analysis.aso.blockedTargets : preview.blockedTargets;
  if (!targets.length) {
    const sp = document.createElement('span');
    sp.className = 'muted';
    sp.style.fontSize = '0.75rem';
    sp.textContent = d.asoBlockedNone;
    el.asoBlockedPills.appendChild(sp);
  } else {
    for (const t of targets) {
      const pill = document.createElement('span');
      const isSil = t.kind === 'ESS' || t.kind === 'ISS' || t.kind === 'cryp3' || t.kind === 'cryp5';
      const isEnh = t.kind === 'ESE';
      pill.className = `pill ${isSil ? 'pill-berry' : (isEnh ? 'pill-teal' : 'pill-amber')}`;
      pill.style.opacity = appState.asoEnabled ? '1' : '0.55';
      pill.textContent = t.label;
      el.asoBlockedPills.appendChild(pill);
    }
  }
}

function renderSequenceStrip() {
  const st = appState.analysis;
  const seq = st.seq;
  const frag = document.createDocumentFragment();

  // Build quick lookup sets for styling each nucleotide
  const eseSet = new Set();
  const silSet = new Set();
  for (const m of st.motifs) {
    const target = m.category === 'ESE' ? eseSet : silSet;
    for (let i = m.start; i < m.end; i++) target.add(i);
  }

  const crypSet = new Set();
  if (st.dominantCryptic) {
    const cp = st.dominantCryptic.pos;
    if (st.dominantCryptic.kind === '3SS') {
      crypSet.add(cp - 2);
      crypSet.add(cp - 1);
    } else {
      crypSet.add(cp);
      crypSet.add(cp + 1);
    }
  }

  const bpA = st.branchPoint ? st.branchPoint.branchAPos : -1;
  const asoStart = st.aso ? st.aso.start : -1;
  const asoEnd = st.aso ? st.aso.end : -1;

  const d = dict();
  for (let i = 0; i < seq.length; i++) {
    if (i === st.exonStart || i === st.exonEnd) {
      const sep = document.createElement('span');
      sep.className = 'nt-boundary';
      sep.title = i === st.exonStart ? d.lblAcceptor : d.lblDonor;
      frag.appendChild(sep);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nt-cell';
    btn.textContent = seq[i];
    btn.dataset.idx = String(i);

    if (i >= st.exonStart && i < st.exonEnd) btn.classList.add('is-exon');
    if (eseSet.has(i)) btn.classList.add('is-ese');
    if (silSet.has(i)) btn.classList.add('is-silencer');
    if (i === bpA) btn.classList.add('is-bps');
    if (crypSet.has(i)) btn.classList.add('is-cryptic');
    if (appState.variantPos === i) btn.classList.add('is-variant');
    if (asoStart >= 0 && i >= asoStart && i < asoEnd) btn.classList.add('is-aso');
    if (seq[i] !== appState.originalSeq[i]) btn.classList.add('is-edited');

    const reg = i < st.exonStart ? d.regIntron1 : (i < st.exonEnd ? d.regExon : d.regIntron2);
    btn.title = `#${i + 1} (${reg}) · ${seq[i]} → ${BASES[(BASES.indexOf(seq[i]) + 1) % 4]}`;
    frag.appendChild(btn);
  }

  el.sequenceStrip.innerHTML = '';
  el.sequenceStrip.appendChild(frag);
}

function renderTables() {
  const d = dict();
  const st = appState.analysis;

  // Table 1: Splice Signals
  const rows = [
    {
      label: d.lblAcceptor,
      coord: `${st.exonStart + 1}`,
      seq: `…${st.canonical3SS.seq.slice(-8, -3)}|${st.canonical3SS.seq.slice(-3)}`,
      score: `${st.canonical3SS.pwm} bits · PPT ${st.canonical3SS.pptScore}`,
      blocked: st.canonical3SS.blockedByAso,
    },
    {
      label: d.lblBranchPt,
      coord: `${st.branchPoint.branchAPos + 1} (−${st.branchPoint.distTo3SS})`,
      seq: st.branchPoint.seq,
      score: `${st.branchPoint.score} bits`,
      blocked: st.canonical3SS.bpBlocked,
    },
    {
      label: d.lblDonor,
      coord: `${st.exonEnd + 1}`,
      seq: `${st.canonical5SS.seq.slice(0, 3)}|${st.canonical5SS.seq.slice(3)}`,
      score: `${st.canonical5SS.pwm} bits · ${st.canonical5SS.deltaGU1} kcal/mol`,
      blocked: st.canonical5SS.blockedByAso,
    },
  ];

  if (st.dominantCryptic) {
    const cr = st.dominantCryptic;
    rows.push({
      label: cr.kind === '3SS' ? d.lblCryp3Site : d.lblCryp5Site,
      coord: `${cr.pos + 1} (${cr.deltaLen >= 0 ? '+' : ''}${cr.deltaLen} nt)`,
      seq: cr.kind === '3SS' ? `…${cr.seq.slice(-8, -3)}|${cr.seq.slice(-3)}` : `${cr.seq.slice(0, 3)}|${cr.seq.slice(3)}`,
      score: cr.kind === '3SS' ? `${cr.pwm} bits · PPT ${cr.pptScore}` : `${cr.pwm} bits · ${cr.deltaGU1} kcal/mol`,
      blocked: cr.blockedByAso,
      isCryptic: true,
    });
  }

  el.signalsTableBody.innerHTML = rows
    .map(
      (r) => `
    <tr>
      <td><strong>${r.label}</strong></td>
      <td class="mono">${r.coord}</td>
      <td class="mono">${r.seq}</td>
      <td class="mono">${r.score}</td>
      <td><span class="status-badge ${r.blocked ? 'badge-cobalt' : (r.isCryptic ? 'badge-berry' : 'badge-teal')}">${r.blocked ? d.statusBlocked : d.statusActive}</span></td>
    </tr>`
    )
    .join('');

  // Table 2: Detected Cis-Regulatory Motifs
  if (!st.motifs.length) {
    el.motifsTableBody.innerHTML = `<tr><td colspan="6" class="muted">${d.noMotifsMsg}</td></tr>`;
  } else {
    el.motifsTableBody.innerHTML = st.motifs
      .map((m) => {
        const isEse = m.category === 'ESE';
        const wStr = m.weight > 0 ? `+${m.weight.toFixed(2)}` : m.weight.toFixed(2);
        return `
      <tr>
        <td><span class="status-badge ${isEse ? 'badge-teal' : 'badge-berry'}">${m.category}</span></td>
        <td>${m.family}</td>
        <td class="mono bold">${m.seq}</td>
        <td class="mono">${m.start + 1}–${m.end}</td>
        <td class="mono" style="color:${isEse ? '#0F766E' : '#BE123C'};font-weight:700">${wStr}</td>
        <td><span class="status-badge ${m.blockedByAso ? 'badge-cobalt' : 'badge-neutral'}">${m.blockedByAso ? d.statusBlocked : d.statusActive}</span></td>
      </tr>`;
      })
      .join('');
  }
}

// ── File Download Helpers (FASTA / CSV / JSON) ──
function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function exportFasta() {
  const id = appState.isCustom ? 'custom_minigene' : appState.presetId;
  const fasta = buildIsoformFasta(id, appState.analysis, appState.lang);
  triggerDownload(`splaysvizor_${id}.fasta`, fasta, 'text/plain;charset=utf-8');
}

function exportCsv() {
  const id = appState.isCustom ? 'custom_minigene' : appState.presetId;
  const header = 'aso_start_1based,aso_end_1based,aso_rna_5to3,gc_percent,tm_celsius,psi_inc_pct,psi_skip_pct,psi_cryptic_pct,delta_psi_pct,blocked_targets\n';
  const rows = appState.microwalk.points
    .map((p) => `${p.start + 1},${p.end},${p.rnaSeq},${p.gcPercent},${p.tmC},${p.psiInc},${p.psiSkip},${p.psiCryptic},${p.deltaPsi},${p.blockedCount}`)
    .join('\n');
  triggerDownload(`splaysvizor_${id}_microwalk.csv`, header + rows + '\n', 'text/csv;charset=utf-8');
}

function exportJson() {
  const id = appState.isCustom ? 'custom_minigene' : appState.presetId;
  const payload = {
    tool: 'SplaysVizör',
    preset: id,
    therapeuticGoal: appState.therapeuticGoal,
    baseline: {
      psiInc: appState.baseline.psiInc,
      psiSkip: appState.baseline.psiSkip,
      psiCryptic: appState.baseline.psiCryptic,
    },
    currentAnalysis: appState.analysis,
    microwalkPointsCount: appState.microwalk.points.length,
  };
  triggerDownload(`splaysvizor_${id}_report.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
}

// ── Custom Pre-mRNA Modal Logic ──
function openCustomModal() {
  el.customSeqInput.value = appState.currentSeq;
  el.customExonStart.value = String(appState.exonStart + 1);
  el.customExonEnd.value = String(appState.exonEnd);
  el.customGoalSelect.value = appState.therapeuticGoal;
  el.customErrorMsg.classList.add('hidden');
  updateCustomJunctionPreview();
  el.customModal.classList.remove('hidden');
}

function closeCustomModal() {
  el.customModal.classList.add('hidden');
}

function updateCustomJunctionPreview() {
  const seq = sanitizeSequence(el.customSeqInput.value);
  const s1 = parseInt(el.customExonStart.value, 10) - 1;
  const e1 = parseInt(el.customExonEnd.value, 10);
  if (!seq || Number.isNaN(s1) || Number.isNaN(e1) || s1 < 6 || e1 > seq.length - 6 || e1 <= s1) {
    el.customJunctionPreview.textContent = `Len=${seq.length} nt · --`;
    return;
  }
  const j3 = `${seq.slice(s1 - 4, s1)}|${seq.slice(s1, s1 + 3)}`;
  const j5 = `${seq.slice(e1 - 3, e1)}|${seq.slice(e1, e1 + 6)}`;
  el.customJunctionPreview.textContent = `Len=${seq.length} nt · 3'SS [${j3}] · Exon=${e1 - s1} nt · 5'SS [${j5}]`;
}

function submitCustomForm(e) {
  e.preventDefault();
  const d = dict();
  const seq = sanitizeSequence(el.customSeqInput.value);
  const s0 = parseInt(el.customExonStart.value, 10) - 1;
  const e0 = parseInt(el.customExonEnd.value, 10);

  if (seq.length < 120 || seq.length > 400) {
    el.customErrorMsg.textContent = d.errSeqLen;
    el.customErrorMsg.classList.remove('hidden');
    return;
  }
  if (Number.isNaN(s0) || Number.isNaN(e0) || s0 < 22 || e0 - s0 < 20 || seq.length - e0 < 12) {
    el.customErrorMsg.textContent = d.errExonBounds;
    el.customErrorMsg.classList.remove('hidden');
    return;
  }

  appState.isCustom = true;
  appState.originalSeq = seq;
  appState.currentSeq = seq;
  appState.exonStart = s0;
  appState.exonEnd = e0;
  appState.therapeuticGoal = el.customGoalSelect.value;
  appState.variantPos = null;
  appState.variantMutBase = null;
  appState.variantWtBase = null;
  appState.variantNotation = '';
  appState.asoEnabled = false;

  const opt = findOptimalAso(seq, s0, e0, appState.therapeuticGoal);
  appState.asoStart = opt.best.start;
  closeCustomModal();
  recomputeAll({ rebuildMicrowalk: true });
}

// ── Wire All Event Listeners ──
function bindEvents() {
  el.presetSelect.addEventListener('change', (e) => loadPreset(e.target.value));

  el.langToggleBtn.addEventListener('click', () => {
    appState.lang = appState.lang === 'tr' ? 'en' : 'tr';
    applyTranslations();
    renderAll();
  });

  // Export menu toggle
  el.exportMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = el.exportDropdown.classList.toggle('open');
    el.exportMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', () => {
    el.exportDropdown.classList.remove('open');
    el.exportMenuBtn.setAttribute('aria-expanded', 'false');
  });
  el.exportFastaBtn.addEventListener('click', exportFasta);
  el.exportCsvBtn.addEventListener('click', exportCsv);
  el.exportJsonBtn.addEventListener('click', exportJson);

  // Variant 1-click toggle (Mutant <-> Wild-Type)
  el.variantToggleBtn.addEventListener('click', () => {
    if (appState.variantPos === null) return;
    const idx = appState.variantPos;
    const nextBase = appState.currentSeq[idx] === appState.variantMutBase
      ? appState.variantWtBase
      : appState.variantMutBase;
    appState.currentSeq = appState.currentSeq.slice(0, idx) + nextBase + appState.currentSeq.slice(idx + 1);
    recomputeAll({ rebuildMicrowalk: true });
  });

  // ASO Controls
  el.asoToggle.addEventListener('change', (e) => {
    appState.asoEnabled = e.target.checked;
    recomputeAll({ rebuildMicrowalk: false });
  });

  el.asoPosSlider.addEventListener('input', (e) => {
    appState.asoStart = parseInt(e.target.value, 10);
    if (!appState.asoEnabled) appState.asoEnabled = true;
    recomputeAll({ rebuildMicrowalk: false });
  });

  el.autoAsoBtn.addEventListener('click', () => {
    const opt = findOptimalAso(
      appState.currentSeq,
      appState.exonStart,
      appState.exonEnd,
      appState.therapeuticGoal
    );
    appState.asoEnabled = true;
    appState.asoStart = opt.best.start;
    recomputeAll({ rebuildMicrowalk: false });
  });

  el.resetBtn.addEventListener('click', () => {
    appState.currentSeq = appState.originalSeq;
    appState.asoEnabled = false;
    const opt = findOptimalAso(
      appState.originalSeq,
      appState.exonStart,
      appState.exonEnd,
      appState.therapeuticGoal
    );
    appState.asoStart = opt.best.start;
    recomputeAll({ rebuildMicrowalk: true });
  });

  // Animation Pause/Play
  el.toggleAnimBtn.addEventListener('click', () => {
    appState.animPaused = !appState.animPaused;
    spliceosomeView.setPaused(appState.animPaused);
    el.toggleAnimBtn.textContent = appState.animPaused ? dict().playAnimBtn : dict().pauseAnimBtn;
  });

  // Clickable Nucleotide Strip (Event Delegation)
  el.sequenceStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('.nt-cell');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    if (Number.isNaN(idx)) return;
    const cur = appState.currentSeq[idx];
    const next = BASES[(BASES.indexOf(cur) + 1) % 4];
    appState.currentSeq = appState.currentSeq.slice(0, idx) + next + appState.currentSeq.slice(idx + 1);
    recomputeAll({ rebuildMicrowalk: true });
  });

  // Custom Sequence Modal
  el.openCustomBtn.addEventListener('click', openCustomModal);
  el.closeModalBtn.addEventListener('click', closeCustomModal);
  el.cancelModalBtn.addEventListener('click', closeCustomModal);
  el.customModal.addEventListener('click', (e) => {
    if (e.target === el.customModal) closeCustomModal();
  });
  el.customSeqInput.addEventListener('input', updateCustomJunctionPreview);
  el.customExonStart.addEventListener('input', updateCustomJunctionPreview);
  el.customExonEnd.addEventListener('input', updateCustomJunctionPreview);
  el.customForm.addEventListener('submit', submitCustomForm);
}

// ── Bootstrap ──
function init() {
  spliceosomeView = new SpliceosomeCanvas(el.spliceosomeCanvas, el.spliceosomeTooltip, {
    onSelectAsoPos: (start) => {
      appState.asoEnabled = true;
      appState.asoStart = start;
      recomputeAll({ rebuildMicrowalk: false });
    },
  });

  splicemapView = new SpliceMapCanvas(el.splicemapCanvas, el.splicemapTooltip, {
    onDragAsoPos: (start) => {
      appState.asoEnabled = true;
      appState.asoStart = start;
      recomputeAll({ rebuildMicrowalk: false });
    },
  });

  applyTranslations();
  bindEvents();
  loadPreset(CLINICAL_PRESETS[0].id);
}

init();
