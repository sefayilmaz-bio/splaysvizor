/**
 * SplaysVizör — Synchronized 2-Track Analytical Profile & 18-nt ASO Microwalk Canvas
 * Track 1: 5' Donor / 3' Acceptor Splice Strength (bits) + ESE (+) / ESS-ISS (-) Landscape
 * Track 2: Full-Locus 18-nt ASO Therapeutic Microwalk Curve with Draggable Cobalt Cursor
 */

import { ASO_LENGTH } from './splicing_engine.js';

export class SpliceMapCanvas {
  constructor(canvas, tooltipEl, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tooltipEl = tooltipEl;
    this.onDragAsoPos = callbacks.onDragAsoPos || (() => {});

    this.analysis = null;
    this.profile = null;
    this.microwalk = null;
    this.dict = null;

    this.width = 900;
    this.height = 350;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.padL = 48;
    this.padR = 24;

    this.dragging = false;
    this.hoverPt = null;
    this.resizeRaf = null;

    this._bindEvents();
    this._setupResize();
  }

  setData({ analysis, profile, microwalk, dict }) {
    this.analysis = analysis;
    this.profile = profile;
    this.microwalk = microwalk;
    this.dict = dict;
    this.render();
  }

  _setupResize() {
    const syncSize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(310, Math.min(370, Math.floor(rect.width < 640 ? 320 : 350)));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (this.width !== w || this.height !== h || this.canvas.width !== Math.round(w * this.dpr)) {
        this.width = w;
        this.height = h;
        this.canvas.width = Math.round(w * this.dpr);
        this.canvas.height = Math.round(h * this.dpr);
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        this.render();
      }
    };

    syncSize();
    this._ro = new ResizeObserver(() => {
      if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);
      this.resizeRaf = requestAnimationFrame(() => {
        this.resizeRaf = null;
        syncSize();
      });
    });
    this._ro.observe(this.canvas.parentElement);
  }

  _ntToX(nt) {
    if (!this.analysis) return this.padL;
    const usable = this.width - this.padL - this.padR;
    return this.padL + (nt / Math.max(1, this.analysis.length)) * usable;
  }

  _xToNt(x) {
    if (!this.analysis) return 0;
    const usable = this.width - this.padL - this.padR;
    const frac = Math.max(0, Math.min(1, (x - this.padL) / usable));
    return frac * this.analysis.length;
  }

  _bindEvents() {
    const updateFromClientX = (clientX) => {
      if (!this.analysis) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const nt = this._xToNt(x);
      const start = Math.max(0, Math.min(this.analysis.length - ASO_LENGTH, Math.round(nt - ASO_LENGTH / 2)));
      this.onDragAsoPos(start);
    };

    this._onDown = (e) => {
      this.dragging = true;
      this.canvas.setPointerCapture?.(e.pointerId);
      updateFromClientX(e.clientX);
    };

    this._onMove = (e) => {
      if (this.dragging) {
        updateFromClientX(e.clientX);
      }
      this._updateTooltip(e.clientX, e.clientY);
    };

    this._onUp = (e) => {
      this.dragging = false;
      try { this.canvas.releasePointerCapture?.(e.pointerId); } catch (_) { /* ignore */ }
    };

    this._onLeave = () => {
      if (!this.dragging) {
        this.hoverPt = null;
        if (this.tooltipEl) this.tooltipEl.classList.remove('visible');
        this.render();
      }
    };

    this.canvas.addEventListener('pointerdown', this._onDown);
    this.canvas.addEventListener('pointermove', this._onMove);
    this.canvas.addEventListener('pointerup', this._onUp);
    this.canvas.addEventListener('pointercancel', this._onUp);
    this.canvas.addEventListener('pointerleave', this._onLeave);
  }

  _updateTooltip(clientX, clientY) {
    if (!this.microwalk || !this.dict || !this.tooltipEl) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const nt = this._xToNt(x);

    // Find closest microwalk point to cursor center
    let nearest = null;
    let bestDist = Infinity;
    for (const pt of this.microwalk.points) {
      const dist = Math.abs(pt.center - nt);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = pt;
      }
    }

    this.hoverPt = nearest;
    if (nearest) {
      const d = this.dict;
      const deltaSign = nearest.deltaPsi >= 0 ? '+' : '';
      this.tooltipEl.innerHTML = `
        <div class="tt-head" style="color:#60A5FA">${d.ttAsoWindow}: ${nearest.start + 1}–${nearest.end}</div>
        <div class="tt-mono">5'-${nearest.rnaSeq}-3'</div>
        <div class="tt-row"><span>${d.ttPredPsi}</span><strong style="color:#2DD4BF">${nearest.psiInc.toFixed(1)}% (${deltaSign}${nearest.deltaPsi}%)</strong></div>
        <div class="tt-row"><span>${d.ttPredCryp} / ${d.ttPredSkip}</span><strong style="color:#FB7185">${nearest.psiCryptic.toFixed(1)}% / ${nearest.psiSkip.toFixed(1)}%</strong></div>
      `;
      this.tooltipEl.classList.add('visible');
      const wrapRect = this.canvas.parentElement.getBoundingClientRect();
      const tipW = this.tooltipEl.offsetWidth || 235;
      const tipH = this.tooltipEl.offsetHeight || 96;
      let left = clientX - wrapRect.left + 14;
      let top = clientY - wrapRect.top - tipH - 10;
      if (left + tipW > wrapRect.width - 8) left = clientX - wrapRect.left - tipW - 14;
      if (top < 8) top = clientY - wrapRect.top + 14;
      this.tooltipEl.style.left = `${Math.max(8, left)}px`;
      this.tooltipEl.style.top = `${Math.max(8, top)}px`;
      this.render();
    }
  }

  render() {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Dark obsidian instrument surface
    ctx.fillStyle = '#0E1117';
    ctx.fillRect(0, 0, W, H);

    if (!this.analysis || !this.profile || !this.microwalk || !this.dict) return;

    const st = this.analysis;
    const d = this.dict;

    // Layout geometry for Track 1 (top) & Track 2 (bottom)
    const t1Top = 26;
    const t1H = Math.floor(H * 0.40);
    const t1ZeroY = t1Top + Math.floor(t1H * 0.72);

    const t2Top = t1Top + t1H + 34;
    const t2H = H - t2Top - 26;
    const t2Bot = t2Top + t2H;

    // Exon vertical band across both tracks
    const xEx1 = this._ntToX(st.exonStart);
    const xEx2 = this._ntToX(st.exonEnd);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.08)';
    ctx.fillRect(xEx1, t1Top, xEx2 - xEx1, t1H);
    ctx.fillRect(xEx1, t2Top, xEx2 - xEx1, t2H);

    // Active ASO cobalt highlight band across both tracks
    if (st.aso) {
      const xA1 = this._ntToX(st.aso.start);
      const xA2 = this._ntToX(st.aso.end);
      ctx.fillStyle = 'rgba(37, 99, 235, 0.18)';
      ctx.fillRect(xA1, t1Top, Math.max(4, xA2 - xA1), t1H);
      ctx.fillRect(xA1, t2Top, Math.max(4, xA2 - xA1), t2H);
    }

    // ── TRACK 1: Splice Site PWM (bits) & ESE (+) / ESS-ISS (-) Landscape ──
    ctx.save();
    // Track 1 frame & title
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 10.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.track1Label, this.padL, 15);

    // Subtle horizontal gridlines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.padL, t1ZeroY);
    ctx.lineTo(W - this.padR, t1ZeroY);
    ctx.stroke();

    const maxBits = 16;
    const pxPerBit = (t1ZeroY - t1Top - 6) / maxBits;
    for (const bitVal of [8, 16]) {
      const gy = t1ZeroY - bitVal * pxPerBit;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.beginPath();
      ctx.moveTo(this.padL, gy);
      ctx.lineTo(W - this.padR, gy);
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`+${bitVal}`, this.padL - 6, gy + 3);
    }
    ctx.fillStyle = '#64748B';
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('0', this.padL - 6, t1ZeroY + 3);
    ctx.fillText('ESS', this.padL - 6, t1Top + t1H - 3);

    // Draw ESE (+) & ESS/ISS (-) motif bars
    for (const m of st.motifs) {
      const x1 = this._ntToX(m.start);
      const x2 = this._ntToX(m.end);
      const bw = Math.max(5, x2 - x1);
      const isEse = m.category === 'ESE';
      if (isEse) {
        const bh = Math.min(t1ZeroY - t1Top - 10, m.weight * 12);
        ctx.fillStyle = m.blockedByAso ? 'rgba(20, 184, 166, 0.22)' : 'rgba(20, 184, 166, 0.72)';
        ctx.fillRect(x1, t1ZeroY - bh, bw, bh);
        if (m.blockedByAso) {
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 1;
          ctx.strokeRect(x1, t1ZeroY - bh, bw, bh);
        }
      } else {
        const bh = Math.min(t1Top + t1H - t1ZeroY - 3, Math.abs(m.weight) * 10);
        ctx.fillStyle = m.blockedByAso ? 'rgba(244, 63, 94, 0.22)' : 'rgba(244, 63, 94, 0.80)';
        ctx.fillRect(x1, t1ZeroY + 1, bw, bh);
        if (m.blockedByAso) {
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 1;
          ctx.strokeRect(x1, t1ZeroY + 1, bw, bh);
        }
      }
    }

    // Draw 3' Acceptor lollipops (amber / crimson if dominant cryptic)
    for (const acc of this.profile.acceptors) {
      const ax = this._ntToX(acc.pos);
      const ay = t1ZeroY - Math.min(maxBits, acc.pwm) * pxPerBit;
      const isCan = acc.pos === st.exonStart;
      const isCryp = st.dominantCryptic && st.dominantCryptic.kind === '3SS' && st.dominantCryptic.pos === acc.pos;
      if (!isCan && !isCryp && acc.pwm < 4.5) continue;

      const color = isCryp ? '#F43F5E' : (isCan ? '#38BDF8' : 'rgba(245, 158, 11, 0.55)');
      ctx.strokeStyle = color;
      ctx.lineWidth = isCan || isCryp ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(ax, t1ZeroY);
      ctx.lineTo(ax, ay);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ax, ay, isCan || isCryp ? 4.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (isCan || isCryp) {
        ctx.fillStyle = color;
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isCan ? "3'SS" : "c3'", ax, ay - 7);
      }
    }

    // Draw 5' Donor lollipops (teal / crimson if dominant cryptic)
    for (const don of this.profile.donors) {
      const dx = this._ntToX(don.pos);
      const dy = t1ZeroY - Math.min(maxBits, don.pwm) * pxPerBit;
      const isCan = don.pos === st.exonEnd;
      const isCryp = st.dominantCryptic && st.dominantCryptic.kind === '5SS' && st.dominantCryptic.pos === don.pos;
      if (!isCan && !isCryp && don.pwm < 4.0) continue;

      const color = isCryp ? '#F43F5E' : (isCan ? '#2DD4BF' : 'rgba(45, 212, 191, 0.45)');
      ctx.strokeStyle = color;
      ctx.lineWidth = isCan || isCryp ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(dx, t1ZeroY);
      ctx.lineTo(dx, dy);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(dx, dy, isCan || isCryp ? 4.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (isCan || isCryp) {
        ctx.fillStyle = color;
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isCan ? "5'SS" : "c5'", dx, dy - 7);
      }
    }

    // Branch point diamond
    if (st.branchPoint) {
      const bx = this._ntToX(st.branchPoint.branchAPos + 0.5);
      const by = t1ZeroY - Math.min(maxBits, Math.max(1, st.branchPoint.score)) * pxPerBit;
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(bx, by - 5);
      ctx.lineTo(bx + 5, by);
      ctx.lineTo(bx, by + 5);
      ctx.lineTo(bx - 5, by);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // ── TRACK 2: Full-Locus 18-nt ASO Therapeutic Microwalk Curve ──
    ctx.save();
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 10.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.track2Label, this.padL, t2Top - 10);

    // Percentage horizontal gridlines
    for (const pct of [0, 25, 50, 75, 100]) {
      const gy = t2Bot - (pct / 100) * t2H;
      ctx.strokeStyle = pct === 0 ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.padL, gy);
      ctx.lineTo(W - this.padR, gy);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${pct}%`, this.padL - 6, gy + 3);
    }

    // Baseline Ψ_inc dotted horizontal reference line
    const baseY = t2Bot - (this.microwalk.baseline.psiInc / 100) * t2H;
    ctx.save();
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(this.padL, baseY);
    ctx.lineTo(W - this.padR, baseY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${d.mapBaselineLbl}: ${this.microwalk.baseline.psiInc.toFixed(1)}%`, W - this.padR - 4, Math.max(t2Top + 10, baseY - 4));
    ctx.restore();

    const pts = this.microwalk.points;
    if (pts.length > 1) {
      // Soft teal area fill under Ψ_inc(x)
      const areaGrad = ctx.createLinearGradient(0, t2Top, 0, t2Bot);
      areaGrad.addColorStop(0, 'rgba(20, 184, 166, 0.30)');
      areaGrad.addColorStop(1, 'rgba(20, 184, 166, 0.02)');
      ctx.beginPath();
      ctx.moveTo(this._ntToX(pts[0].center), t2Bot);
      for (const p of pts) {
        ctx.lineTo(this._ntToX(p.center), t2Bot - (p.psiInc / 100) * t2H);
      }
      ctx.lineTo(this._ntToX(pts[pts.length - 1].center), t2Bot);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Skipping curve (amber dashed)
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = this._ntToX(p.center);
        const py = t2Bot - (p.psiSkip / 100) * t2H;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      // Cryptic curve (crimson solid)
      const hasCryp = pts.some((p) => p.psiCryptic > 1);
      if (hasCryp) {
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const px = this._ntToX(p.center);
          const py = t2Bot - (p.psiCryptic / 100) * t2H;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = '#F43F5E';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Canonical Inclusion Ψ_inc curve (teal solid)
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = this._ntToX(p.center);
        const py = t2Bot - (p.psiInc / 100) * t2H;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#14B8A6';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Hover crosshair guide
    if (this.hoverPt) {
      const hx = this._ntToX(this.hoverPt.center);
      const hy = t2Bot - (this.hoverPt.psiInc / 100) * t2H;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, t1Top);
      ctx.lineTo(hx, t2Bot);
      ctx.stroke();

      ctx.fillStyle = '#2DD4BF';
      ctx.beginPath();
      ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0E1117';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draggable Cobalt Vertical Cursor for active ASO
    if (st.aso) {
      const cx = this._ntToX((st.aso.start + st.aso.end) / 2);
      const cy = t2Bot - (st.psiInc / 100) * t2H;
      ctx.save();
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#3B82F6';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cx, t1Top);
      ctx.lineTo(cx, t2Bot);
      ctx.stroke();

      // Diamond handle at Ψ_inc value
      ctx.fillStyle = '#60A5FA';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 6);
      ctx.lineTo(cx + 6, cy);
      ctx.lineTo(cx, cy + 6);
      ctx.lineTo(cx - 6, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#EFF6FF';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }

    // Bottom nucleotide coordinate axis
    ctx.fillStyle = '#64748B';
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let nt = 0; nt <= st.length; nt += 25) {
      const tx = this._ntToX(nt);
      ctx.fillText(`${nt}`, tx, H - 8);
    }
    ctx.restore();
  }

  destroy() {
    if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);
    if (this._ro) this._ro.disconnect();
    this.canvas.removeEventListener('pointerdown', this._onDown);
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerup', this._onUp);
    this.canvas.removeEventListener('pointercancel', this._onUp);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
  }
}
