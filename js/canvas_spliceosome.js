/**
 * SplaysVizör — Live 60 FPS Dark Spliceosome Molecular Stage (HTML5 Canvas)
 * HiDPI scaled, rAF-debounced ResizeObserver, animated snRNP/SR/hnRNP assembly,
 * isoform competition arcs, and 18-nt ASO steric displacement rendering.
 */

import { ASO_LENGTH } from './splicing_engine.js';

export class SpliceosomeCanvas {
  constructor(canvas, tooltipEl, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.tooltipEl = tooltipEl;
    this.onSelectAsoPos = callbacks.onSelectAsoPos || (() => {});

    this.state = null;
    this.lang = 'tr';
    this.dict = null;
    this.variantPos = null;

    this.width = 900;
    this.height = 360;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.padX = 44;

    this.paused = false;
    this.time = 0;
    this.lastFrame = 0;
    this.rafId = null;
    this.resizeRaf = null;

    this.hitboxes = [];
    this.hoverItem = null;
    this.pointer = { x: -1, y: -1, inside: false };

    this._bindEvents();
    this._setupResize();
    this._startLoop();
  }

  setData({ analysis, lang, dict, variantPos }) {
    this.state = analysis;
    this.lang = lang;
    this.dict = dict;
    this.variantPos = variantPos;
  }

  setPaused(paused) {
    this.paused = paused;
  }

  _setupResize() {
    const syncSize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(310, Math.min(400, Math.floor(rect.width < 640 ? 330 : 370)));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (this.width !== w || this.height !== h || this.canvas.width !== Math.round(w * this.dpr)) {
        this.width = w;
        this.height = h;
        this.canvas.width = Math.round(w * this.dpr);
        this.canvas.height = Math.round(h * this.dpr);
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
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

  _bindEvents() {
    this._onMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = e.clientX - rect.left;
      this.pointer.y = e.clientY - rect.top;
      this.pointer.inside = true;
      this._updateHover(e.clientX, e.clientY);
    };

    this._onLeave = () => {
      this.pointer.inside = false;
      this.hoverItem = null;
      if (this.tooltipEl) this.tooltipEl.classList.remove('visible');
    };

    this._onClick = (e) => {
      if (!this.state) return;
      const rect = this.canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const nt = this._xToNt(cx);
      const start = Math.max(0, Math.min(this.state.length - ASO_LENGTH, Math.round(nt - ASO_LENGTH / 2)));
      this.onSelectAsoPos(start);
    };

    this.canvas.addEventListener('pointermove', this._onMove);
    this.canvas.addEventListener('pointerleave', this._onLeave);
    this.canvas.addEventListener('click', this._onClick);
  }

  _ntToX(nt) {
    if (!this.state) return this.padX;
    const usable = this.width - this.padX * 2;
    return this.padX + (nt / Math.max(1, this.state.length)) * usable;
  }

  _xToNt(x) {
    if (!this.state) return 0;
    const usable = this.width - this.padX * 2;
    const frac = Math.max(0, Math.min(1, (x - this.padX) / usable));
    return frac * this.state.length;
  }

  _updateHover(clientX, clientY) {
    if (!this.tooltipEl || !this.dict) return;
    let found = null;
    for (let i = this.hitboxes.length - 1; i >= 0; i--) {
      const hb = this.hitboxes[i];
      if (hb.type === 'circle') {
        const dx = this.pointer.x - hb.x;
        const dy = this.pointer.y - hb.y;
        if (dx * dx + dy * dy <= hb.r * hb.r) {
          found = hb;
          break;
        }
      } else {
        if (
          this.pointer.x >= hb.x &&
          this.pointer.x <= hb.x + hb.w &&
          this.pointer.y >= hb.y &&
          this.pointer.y <= hb.y + hb.h
        ) {
          found = hb;
          break;
        }
      }
    }

    this.hoverItem = found;
    if (found) {
      this.canvas.style.cursor = 'pointer';
      this.tooltipEl.innerHTML = found.html;
      this.tooltipEl.classList.add('visible');
      const wrapRect = this.canvas.parentElement.getBoundingClientRect();
      const tipW = this.tooltipEl.offsetWidth || 220;
      const tipH = this.tooltipEl.offsetHeight || 80;
      let left = clientX - wrapRect.left + 14;
      let top = clientY - wrapRect.top - tipH - 12;
      if (left + tipW > wrapRect.width - 8) left = clientX - wrapRect.left - tipW - 14;
      if (top < 8) top = clientY - wrapRect.top + 16;
      this.tooltipEl.style.left = `${Math.max(8, left)}px`;
      this.tooltipEl.style.top = `${Math.max(8, top)}px`;
    } else {
      this.canvas.style.cursor = 'crosshair';
      this.tooltipEl.classList.remove('visible');
    }
  }

  _startLoop() {
    const tick = (now) => {
      if (!this.lastFrame) this.lastFrame = now;
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      if (!this.paused) this.time += dt;
      this._render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _drawHexagon(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      const px = x + r * Math.cos(ang);
      const py = y + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  _drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  _drawAnimatedBezierArc(ctx, x0, y0, cx, cy, x1, y1, color, prob, dashed = false, label = '') {
    if (prob < 1.5) return;
    const norm = Math.max(0.08, Math.min(1, prob / 100));
    const lw = 1.4 + norm * 4.4;
    const alpha = 0.22 + norm * 0.78;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    if (dashed) ctx.setLineDash([7, 5]);
    ctx.shadowColor = color;
    ctx.shadowBlur = norm > 0.35 ? 12 : 4;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    // Flowing light pulses along the splice arc proportional to isoform probability
    ctx.setLineDash([]);
    const beadCount = norm > 0.5 ? 3 : 2;
    const speed = 0.24 + norm * 0.52;
    for (let i = 0; i < beadCount; i++) {
      const t = (this.time * speed + i / beadCount) % 1;
      const inv = 1 - t;
      const bx = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
      const by = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
      ctx.globalAlpha = Math.min(1, alpha + 0.15) * Math.sin(t * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 + norm * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Arc percentage pill
    if (label && prob >= 7) {
      const mx = 0.25 * x0 + 0.5 * cx + 0.25 * x1;
      const my = 0.25 * y0 + 0.5 * cy + 0.25 * y1;
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.94;
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(label).width;
      this._drawRoundedRect(ctx, mx - tw / 2 - 7, my - 10, tw + 14, 19, 9);
      ctx.fillStyle = '#0B0F17';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
    }

    ctx.restore();
  }

  _render() {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Dark Obsidian Stage Background with subtle radial depth
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.65);
    bgGrad.addColorStop(0, '#161C28');
    bgGrad.addColorStop(1, '#0E1117');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle scientific coordinate gridlines
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 36; y < H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    if (!this.state || !this.dict) return;
    const st = this.state;
    const d = this.dict;
    this.hitboxes = [];

    const rnaY = Math.round(H * 0.57);
    const xStart = this._ntToX(0);
    const xEnd = this._ntToX(st.length);
    const xExStart = this._ntToX(st.exonStart);
    const xExEnd = this._ntToX(st.exonEnd);

    // 2. Vertical subtle exon highlight column
    ctx.save();
    const colGrad = ctx.createLinearGradient(0, 26, 0, H - 24);
    colGrad.addColorStop(0, 'rgba(13, 148, 136, 0.02)');
    colGrad.addColorStop(0.55, 'rgba(13, 148, 136, 0.09)');
    colGrad.addColorStop(1, 'rgba(13, 148, 136, 0.02)');
    ctx.fillStyle = colGrad;
    ctx.fillRect(xExStart, 24, xExEnd - xExStart, H - 48);
    ctx.restore();

    // 3. Animated Splicing Isoform Arcs
    // 3a. Canonical Inclusion arcs (Intron 1 & Intron 2)
    const incLabel = `${d.legendArcInc}: ${st.psiInc.toFixed(1)}%`;
    this._drawAnimatedBezierArc(
      ctx,
      xStart + 10, rnaY - 8,
      (xStart + xExStart) / 2, rnaY - 122,
      xExStart, rnaY - 8,
      '#14B8A6', st.psiInc, false,
      st.psiInc >= 10 ? incLabel : ''
    );
    this._drawAnimatedBezierArc(
      ctx,
      xExEnd, rnaY - 8,
      (xExEnd + xEnd) / 2, rnaY - 122,
      xEnd - 10, rnaY - 8,
      '#14B8A6', st.psiInc, false,
      ''
    );

    // 3b. Cryptic Splicing arc (berry-crimson)
    if (st.dominantCryptic && st.psiCryptic >= 2) {
      const cryp = st.dominantCryptic;
      const xCryp = this._ntToX(cryp.pos);
      const crypLbl = `${d.lblCrypticShort} (${cryp.deltaLen >= 0 ? '+' : ''}${cryp.deltaLen} nt): ${st.psiCryptic.toFixed(1)}%`;
      if (cryp.kind === '3SS') {
        this._drawAnimatedBezierArc(
          ctx,
          xStart + 10, rnaY - 8,
          (xStart + xCryp) / 2, rnaY - 148,
          xCryp, rnaY - 8,
          '#F43F5E', st.psiCryptic, false,
          crypLbl
        );
      } else {
        this._drawAnimatedBezierArc(
          ctx,
          xCryp, rnaY - 8,
          (xCryp + xEnd) / 2, rnaY - 148,
          xEnd - 10, rnaY - 8,
          '#F43F5E', st.psiCryptic, false,
          crypLbl
        );
      }
    }

    // 3c. Exon Skipping arc (sweeps below target exon)
    if (st.psiSkip >= 2) {
      const skipLbl = `${d.lblSkipShort} (−${st.exonLen} nt): ${st.psiSkip.toFixed(1)}%`;
      this._drawAnimatedBezierArc(
        ctx,
        xStart + 24, rnaY + 12,
        (xExStart + xExEnd) / 2, rnaY + 132,
        xEnd - 24, rnaY + 12,
        '#F59E0B', st.psiSkip, true,
        st.psiSkip >= 7 ? skipLbl : ''
      );
    }

    // 4. Coordinate Ruler & Pre-mRNA Backbone
    ctx.save();
    // Intron 1 & Intron 2 rods
    ctx.fillStyle = '#334155';
    this._drawRoundedRect(ctx, xStart, rnaY - 4, xEnd - xStart, 8, 4);
    ctx.fill();

    // Polypyrimidine tract golden highlight right upstream of canonical 3'SS
    const xPptStart = this._ntToX(Math.max(0, st.exonStart - 20));
    ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
    ctx.fillRect(xPptStart, rnaY - 3, xExStart - xPptStart, 6);

    // Target Exon Glowing Block
    const exGrad = ctx.createLinearGradient(xExStart, rnaY - 13, xExStart, rnaY + 13);
    exGrad.addColorStop(0, '#14B8A6');
    exGrad.addColorStop(1, '#0F766E');
    ctx.shadowColor = 'rgba(20, 184, 166, 0.45)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = exGrad;
    this._drawRoundedRect(ctx, xExStart, rnaY - 13, Math.max(24, xExEnd - xExStart), 26, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(204, 251, 241, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Exon label centered inside block
    ctx.fillStyle = '#F0FDFA';
    ctx.font = '700 11px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const exText = `${d.regExon} (${st.exonLen} nt)`;
    if (xExEnd - xExStart > 95) {
      ctx.fillText(exText, (xExStart + xExEnd) / 2, rnaY + 0.5);
    } else {
      ctx.fillText(`${st.exonLen} nt`, (xExStart + xExEnd) / 2, rnaY + 0.5);
    }

    // Region endpoint labels (5' & 3', Intron 1 & Intron 2)
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.textAlign = 'right';
    ctx.fillText("5'", xStart - 8, rnaY + 1);
    ctx.textAlign = 'left';
    ctx.fillText("3'", xEnd + 8, rnaY + 1);

    ctx.font = '500 10px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.textAlign = 'center';
    ctx.fillText(d.regIntron1, (xStart + xExStart) / 2, rnaY + 21);
    ctx.fillText(d.regIntron2, (xExEnd + xEnd) / 2, rnaY + 21);

    // Coordinate tick marks along top of ruler
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    for (let nt = 0; nt <= st.length; nt += 25) {
      const tx = this._ntToX(nt);
      ctx.fillRect(tx - 0.5, H - 22, 1, 5);
      ctx.fillText(`${nt}`, tx, H - 10);
    }
    ctx.restore();

    // Variant marker diamond if preset has a known clinical variant
    if (this.variantPos !== null && this.variantPos >= 0 && this.variantPos < st.length) {
      const vx = this._ntToX(this.variantPos + 0.5);
      ctx.save();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.moveTo(vx, rnaY - 19);
      ctx.lineTo(vx + 4, rnaY - 14);
      ctx.lineTo(vx, rnaY - 9);
      ctx.lineTo(vx - 4, rnaY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 5. 18-nt Therapeutic ASO Hybridization Bar (when enabled)
    if (st.aso) {
      const xA1 = this._ntToX(st.aso.start);
      const xA2 = this._ntToX(st.aso.end);
      const aW = Math.max(14, xA2 - xA1);
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.2);

      ctx.save();
      // Steric shield aura encompassing pre-mRNA footprint
      const auraGrad = ctx.createRadialGradient(
        (xA1 + xA2) / 2, rnaY + 12, 4,
        (xA1 + xA2) / 2, rnaY + 12, aW * 0.85 + 22
      );
      auraGrad.addColorStop(0, `rgba(59, 130, 246, ${0.26 + pulse * 0.1})`);
      auraGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = auraGrad;
      ctx.fillRect(xA1 - 22, rnaY - 40, aW + 44, 96);

      // Watson-Crick base-pair ladder rungs connecting pre-mRNA to ASO bar
      const barY = rnaY + 26;
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.72)';
      ctx.lineWidth = 1.2;
      const rungs = 12;
      for (let i = 0; i < rungs; i++) {
        const rx = xA1 + (i + 0.5) * (aW / rungs);
        ctx.beginPath();
        ctx.moveTo(rx, rnaY + 8);
        ctx.lineTo(rx, barY);
        ctx.stroke();
      }

      // Glowing Cobalt 18-nt ASO Bar
      ctx.shadowColor = '#3B82F6';
      ctx.shadowBlur = 14;
      const asoGrad = ctx.createLinearGradient(xA1, barY, xA2, barY + 14);
      asoGrad.addColorStop(0, '#2563EB');
      asoGrad.addColorStop(0.5, '#3B82F6');
      asoGrad.addColorStop(1, '#1D4ED8');
      ctx.fillStyle = asoGrad;
      this._drawRoundedRect(ctx, xA1, barY, aW, 15, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#BFDBFE';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#EFF6FF';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('18-nt ASO', (xA1 + xA2) / 2, barY + 7.5);
      ctx.restore();

      this.hitboxes.push({
        type: 'rect',
        x: xA1 - 4, y: barY - 12, w: aW + 8, h: 32,
        html: `
          <div class="tt-head" style="color:#60A5FA">18-nt ASO (${st.aso.start + 1}–${st.aso.end})</div>
          <div class="tt-mono">5'-${st.aso.rnaSeq}-3'</div>
          <div class="tt-row"><span>GC / T<sub>m</sub></span><strong>${st.aso.gcPercent}% · ${st.aso.tmC} °C</strong></div>
        `,
      });
    }

    // 6. Animated Core Spliceosome Machinery (U2/BPS, U2AF, U1, Cryptic Site)
    const bob1 = Math.sin(this.time * 2.4) * 2.5;
    const bob2 = Math.sin(this.time * 2.4 + 1.4) * 2.5;
    const bob3 = Math.sin(this.time * 2.4 + 2.6) * 2.5;

    // 6a. U2 snRNP at Branch Point (YUNAY)
    const bp = st.branchPoint;
    if (bp) {
      const bpBlocked = st.canonical3SS.bpBlocked;
      const xBp = this._ntToX(bp.branchAPos + 0.5);
      const yBp = rnaY - (bpBlocked ? 54 : 34) + bob1;
      ctx.save();
      ctx.globalAlpha = bpBlocked ? 0.34 : 0.96;
      // Tether line
      ctx.strokeStyle = '#F59E0B';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(xBp, rnaY - 5);
      ctx.lineTo(xBp, yBp + 13);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.shadowColor = '#D97706';
      ctx.shadowBlur = bpBlocked ? 0 : 12;
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(xBp, yBp, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#FFFBEB';
      ctx.font = '700 9.5px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('U2', xBp, yBp);
      ctx.restore();

      this.hitboxes.push({
        type: 'circle', x: xBp, y: yBp, r: 17,
        html: `
          <div class="tt-head" style="color:#FBBF24">U2 snRNP · ${d.lblBranchPt}</div>
          <div class="tt-mono">${bp.seq} (A @ ${bp.branchAPos + 1})</div>
          <div class="tt-row"><span>${d.ttDist}</span><strong>−${bp.distTo3SS} nt</strong></div>
          <div class="tt-row"><span>${d.ttPwm}</span><strong>${bp.score} bits</strong></div>
          ${bpBlocked ? `<div class="tt-blocked">${d.ttBlocked}</div>` : ''}
        `,
      });
    }

    // 6b. U2AF65/35 at Canonical 3' Acceptor (AG)
    const c3 = st.canonical3SS;
    const xC3 = this._ntToX(c3.pos);
    const yC3 = rnaY - (c3.blockedByAso ? 56 : 36) + bob2;
    ctx.save();
    ctx.globalAlpha = c3.blockedByAso ? 0.34 : 0.96;
    ctx.shadowColor = '#0EA5E9';
    ctx.shadowBlur = c3.blockedByAso ? 0 : 10;
    ctx.fillStyle = '#0284C7';
    this._drawRoundedRect(ctx, xC3 - 22, yC3 - 12, 34, 22, 10);
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F0F9FF';
    ctx.font = '700 9px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('U2AF', xC3 - 5, yC3 - 1);
    ctx.restore();

    this.hitboxes.push({
      type: 'rect', x: xC3 - 25, y: yC3 - 15, w: 40, h: 28,
      html: `
        <div class="tt-head" style="color:#38BDF8">U2AF · ${d.lblAcceptor}</div>
        <div class="tt-mono">…${c3.seq.slice(-10, -3)}|${c3.seq.slice(-3)}</div>
        <div class="tt-row"><span>${d.ttPwm}</span><strong>${c3.pwm} bits</strong></div>
        <div class="tt-row"><span>${d.ttPpt}</span><strong>${c3.pptScore}/100 (${c3.pyFraction}%)</strong></div>
        ${c3.blockedByAso ? `<div class="tt-blocked">${d.ttBlocked}</div>` : ''}
      `,
    });

    // 6c. U1 snRNP at Canonical 5' Donor (GT)
    const c5 = st.canonical5SS;
    const xC5 = this._ntToX(c5.pos);
    const yC5 = rnaY - (c5.blockedByAso ? 58 : 37) + bob3;
    ctx.save();
    ctx.globalAlpha = c5.blockedByAso ? 0.34 : 0.98;
    ctx.shadowColor = '#14B8A6';
    ctx.shadowBlur = c5.blockedByAso ? 0 : 12;
    ctx.fillStyle = '#0D9488';
    ctx.beginPath();
    ctx.arc(xC5, yC5, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#99F6E4';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F0FDFA';
    ctx.font = '700 10px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('U1', xC5, yC5);
    ctx.restore();

    this.hitboxes.push({
      type: 'circle', x: xC5, y: yC5, r: 19,
      html: `
        <div class="tt-head" style="color:#2DD4BF">U1 snRNP · ${d.lblDonor}</div>
        <div class="tt-mono">${c5.seq.slice(0, 3)}|${c5.seq.slice(3)}</div>
        <div class="tt-row"><span>${d.ttPwm}</span><strong>${c5.pwm} bits</strong></div>
        <div class="tt-row"><span>${d.ttDeltaG}</span><strong>${c5.deltaGU1} kcal/mol</strong></div>
        ${c5.blockedByAso ? `<div class="tt-blocked">${d.ttBlocked}</div>` : ''}
      `,
    });

    // 6d. Dominant Cryptic Splice Site Beacon (Crimson)
    if (st.dominantCryptic) {
      const cryp = st.dominantCryptic;
      const xCr = this._ntToX(cryp.pos);
      const yCr = rnaY - (cryp.blockedByAso ? 66 : 42) + Math.sin(this.time * 3.5) * 2.5;
      ctx.save();
      ctx.globalAlpha = cryp.blockedByAso ? 0.32 : 0.98;
      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = cryp.blockedByAso ? 0 : 14;
      ctx.fillStyle = '#BE123C';
      ctx.beginPath();
      ctx.arc(xCr, yCr, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDA4AF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFF1F2';
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cryp.kind === '3SS' ? 'cAG' : 'cGT', xCr, yCr);
      if (cryp.blockedByAso) {
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xCr - 9, yCr - 9);
        ctx.lineTo(xCr + 9, yCr + 9);
        ctx.moveTo(xCr + 9, yCr - 9);
        ctx.lineTo(xCr - 9, yCr + 9);
        ctx.stroke();
      }
      ctx.restore();

      this.hitboxes.push({
        type: 'circle', x: xCr, y: yCr, r: 17,
        html: `
          <div class="tt-head" style="color:#FB7185">${cryp.kind === '3SS' ? d.lblCryp3Site : d.lblCryp5Site}</div>
          <div class="tt-mono">@ ${cryp.pos + 1} (${cryp.deltaLen >= 0 ? '+' : ''}${cryp.deltaLen} nt)</div>
          <div class="tt-row"><span>${d.ttPwm}</span><strong>${cryp.pwm} bits</strong></div>
          ${cryp.blockedByAso ? `<div class="tt-blocked">${d.ttBlocked}</div>` : ''}
        `,
      });
    }

    // 7. SR-Protein ESE Spheres (top of exon) & hnRNP/PTB ESS/ISS Hexagons (bottom)
    let eseIndex = 0;
    let silIndex = 0;
    for (const m of st.motifs) {
      const mx = this._ntToX((m.start + m.end) / 2);
      const isEse = m.category === 'ESE';
      const bob = Math.sin(this.time * 2.8 + m.start * 0.25) * 2.2;

      if (isEse) {
        const stagger = (eseIndex++ % 2) * 18;
        const my = rnaY - (m.blockedByAso ? 62 : 30) - stagger + bob;
        ctx.save();
        ctx.globalAlpha = m.blockedByAso ? 0.28 : 0.95;
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, rnaY - 12);
        ctx.lineTo(mx, my + 10);
        ctx.stroke();

        ctx.shadowColor = '#14B8A6';
        ctx.shadowBlur = m.blockedByAso ? 0 : 9;
        ctx.fillStyle = '#0D9488';
        ctx.beginPath();
        ctx.arc(mx, my, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5EEAD4';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#F0FDFA';
        ctx.font = '700 8px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SR', mx, my + 0.5);

        if (m.blockedByAso) {
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(mx - 7, my - 7);
          ctx.lineTo(mx + 7, my + 7);
          ctx.moveTo(mx + 7, my - 7);
          ctx.lineTo(mx - 7, my + 7);
          ctx.stroke();
        }
        ctx.restore();

        this.hitboxes.push({
          type: 'circle', x: mx, y: my, r: 14,
          html: `
            <div class="tt-head" style="color:#2DD4BF">${m.category} · ${m.family}</div>
            <div class="tt-mono">${m.seq} (${m.start + 1}–${m.end})</div>
            <div class="tt-row"><span>${d.ttWeight}</span><strong>+${m.weight.toFixed(2)}</strong></div>
            ${m.blockedByAso ? `<div class="tt-blocked">${d.ttBlocked}</div>` : `<div class="tt-hint">${d.ttClickAso}</div>`}
          `,
        });
      } else {
        const stagger = (silIndex++ % 2) * 17;
        const my = rnaY + (m.blockedByAso ? 74 : 42) + stagger + bob;
        ctx.save();
        ctx.globalAlpha = m.blockedByAso ? 0.28 : 0.96;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, rnaY + 10);
        ctx.lineTo(mx, my - 10);
        ctx.stroke();

        ctx.shadowColor = '#F43F5E';
        ctx.shadowBlur = m.blockedByAso ? 0 : 10;
        ctx.fillStyle = '#BE123C';
        this._drawHexagon(ctx, mx, my, 11.5);
        ctx.fill();
        ctx.strokeStyle = '#FDA4AF';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#FFF1F2';
        ctx.font = '700 7.5px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.category, mx, my + 0.5);

        if (m.blockedByAso) {
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(mx - 8, my - 8);
          ctx.lineTo(mx + 8, my + 8);
          ctx.moveTo(mx + 8, my - 8);
          ctx.lineTo(mx - 8, my + 8);
          ctx.stroke();
        }
        ctx.restore();

        this.hitboxes.push({
          type: 'circle', x: mx, y: my, r: 15,
          html: `
            <div class="tt-head" style="color:#FB7185">${m.category} · ${m.family}</div>
            <div class="tt-mono">${m.seq} (${m.start + 1}–${m.end})</div>
            <div class="tt-row"><span>${d.ttWeight}</span><strong>${m.weight.toFixed(2)}</strong></div>
            ${m.blockedByAso ? `<div class="tt-blocked">${d.ttBlocked}</div>` : `<div class="tt-hint">${d.ttClickAso}</div>`}
          `,
        });
      }
    }
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);
    if (this._ro) this._ro.disconnect();
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    this.canvas.removeEventListener('click', this._onClick);
  }
}
