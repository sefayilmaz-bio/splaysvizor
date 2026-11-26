/**
 * SplaysVizör — Complete Bilingual (TR / EN) Scientific Dictionary
 * 100% key parity across Turkish (default) and English.
 */

export const I18N = {
  tr: {
    brandTitle: 'SplaysVizör',
    brandSubtitle: 'Klinik Pre-mRNA Splays Kodu & ASO Terapötik Tasarım Stüdyosu',
    presetLabel: 'Klinik Minigen',
    customBtn: 'Özel Dizi',
    exportBtn: 'Dışa Aktar',
    exportFasta: 'Splays İzformları + ASO (.fasta)',
    exportCsv: 'ASO Mikroyürüyüş Tablosu (.csv)',
    exportJson: 'Tam Biyofizik Rapor (.json)',
    langToggle: 'EN',
    langToggleTitle: 'Switch to English',

    // Context Banner
    goalInclude: 'Hedef: Kanonik Ekzon Kurtarma',
    goalSkip: 'Hedef: Terapötik Ekzon Atlama',
    variantHintPrefix: 'Patojenik Varyant:',
    variantRevertBtn: 'Varyantı Geri Al (Yabanıl Tip)',
    variantRestoreBtn: 'Hastalık Varyantını Uygula',
    editedBasesLabel: 'Düzenlenen Baz',

    // 4 KPI Cards
    kpiPsiTitle: 'Kanonik Ekzon Dahil Olma (Ψ)',
    kpiPsiSub: 'Boltzmann splaysiyozom rekabeti',
    kpiCrypticTitle: 'Kriptik / Hatalı Splays',
    kpiCrypticSub: 'Atlama & kriptik izform payı',
    kpiFrameTitle: 'Okuma Çerçevesi & NMD Riski',
    kpiFrameSub: 'Kodlama bütünlüğü analizi',
    kpiStrengthTitle: "5' / 3' Splays Gücü & ASO (ΔΨ)",
    kpiStrengthSub: 'PWM (bit), ΔG_U1 ve PPT skoru',

    // KPI Status Badges
    badgeHealthy: 'Sağlıklı Dahil Olma',
    badgeSkipped: 'Ağır Ekzon Atlama',
    badgeCrypticDom: 'Kriptik Splays Baskın',
    badgeTherapeuticSkip: 'Terapötik Atlama Aktif',
    badgeBorderline: 'Sınırda Splays',
    badgeCrypticClean: 'Kriptik Yok',
    badgeCrypticAlert: 'Kriptik Aktivasyon',
    badgeSkipAlert: 'Atlama Baskın',
    badgeFrameIntact: 'Kanonik Çerçeve',
    badgeFrameNmd: 'Çerçeve Kayması · NMD',
    badgeFrameToxic: 'Çerçeve İçi · Toksik İzform',
    badgeFrameInframeSkip: 'Çerçeve İçi Kayıp',
    badgeFrameRestored: 'Çerçeve Restorasyonu',
    badgeAsoOff: 'ASO Pasif',
    badgeAsoRescue: 'Güçlü Kurtarma',
    badgeAsoSkip: 'Terapötik Atlama',
    badgeAsoNeutral: 'Sınırlı Etki',

    // KPI Detail labels
    lblSkipShort: 'Atlama',
    lblCrypticShort: 'Kriptik',
    lblDonor: "5' Donor",
    lblAcceptor: "3' Akseptör",
    lblBranchPt: 'Dallanma (BPS)',
    lblPpt: 'PPT',
    lblNoCryptic: 'Aktif kriptik bölge yok',
    lblCryp3Site: "3' Kriptik AG",
    lblCryp5Site: "5' Kriptik GT",
    lblDeltaFrameNone: '0 nt · Okuma çerçevesi tam',
    lblDeltaFrameShift: 'nt · mod 3 ≠ 0 (PTC / NMD riski)',
    lblDeltaFrameInframe: 'nt · mod 3 = 0 (NMD kaçışı)',
    lblDeltaFrameTherapeutic: 'nt atlandı · Δ50 okuma çerçevesi onarılır',

    // ASO Control Strip
    asoPanelTitle: 'Antisens Oligonükleotid (18-nt ASO) Sterik Maskeleme',
    asoToggleLabel: 'ASO Aktif',
    asoPosLabel: 'Hedef Pencere (18 nt)',
    asoSeqLabel: "Antisens RNA (5'→3')",
    asoBlockedLabel: 'Sterik Bloklanan Hedefler',
    asoBlockedNone: 'Belirgin regülatör örtüşmesi yok',
    autoAsoBtn: 'Otomatik ASO Tasarla (Kurtar)',
    autoAsoSkipBtn: 'Otomatik ASO Tasarla (Ekzon Atla)',
    resetBtn: 'Orijinale Dön',

    // Region labels
    regIntron1: 'İntron 1',
    regExon: 'Hedef Ekzon',
    regIntron2: 'İntron 2',
    regJunction: 'Splays Sınırı',

    // Canvas 1: Spliceosome Stage
    stageTitle: 'Canlı Splaysiyozom Montajı & İzform Rekabet Sahnesi',
    stageSubtitle: 'Tıklayarak 18-nt ASO yerleştirin · Kompleks detayları için üzerine gelin',
    pauseAnimBtn: 'Duraklat',
    playAnimBtn: 'Oynat',
    legendU1: 'U1 snRNP (5\'SS)',
    legendU2: 'U2 / BPS (YUNAY)',
    legendU2AF: 'U2AF (PPT/3\'SS)',
    legendEse: 'SR-Protein (ESE)',
    legendSilencer: 'hnRNP / PTB (ESS/ISS)',
    legendAso: '18-nt ASO Hibriti',
    legendArcInc: 'Kanonik Ψ',
    legendArcCryp: 'Kriptik / Atlama',

    // Canvas 2: Splice Map & Microwalk
    mapTitle: 'Splays Kodu Profili & Tam-Lokus 18-nt ASO Mikroyürüyüşü',
    mapSubtitle: 'Alt grafikte tıklayıp sürükleyerek ASO penceresini gerçek zamanlı gezdirin',
    track1Label: "Track 1 · 5' Donor / 3' Akseptör (bit) & ESE (+) / ESS-ISS (−)",
    track2Label: 'Track 2 · 18-nt ASO Terapötik Mikroyürüyüşü (Ψ_inc, Kriptik, Atlama %)',
    mapBaselineLbl: 'Bazal Ψ (ASO Yok)',
    mapActiveAsoLbl: 'Aktif ASO',

    // Sequence Strip
    seqStripTitle: 'Etkileşimli Pre-mRNA Nükleotid Şeridi (Tıkla & Mutasyon Oluştur)',
    seqStripHint: 'Herhangi bir baza tıklayarak A→C→G→T döngüsüyle nokta mutasyonu yapın veya geri alın',
    seqLegIntron: 'İntron',
    seqLegExon: 'Hedef Ekzon',
    seqLegEse: 'ESE Alt Çizgi',
    seqLegSilencer: 'ESS/ISS Alt Çizgi',
    seqLegCryptic: 'Kriptik Bölge',
    seqLegBps: 'Dallanma (A)',
    seqLegAso: '18-nt ASO İz Düşümü',
    seqLegEdited: 'Düzenlenen Baz',

    // Detail Tables
    signalsCardTitle: 'Splays Sinyalleri & Termodinamik Özet',
    motifsCardTitle: 'Tespit Edilen Cis-Regülatör Motifler (ESE / ESS / ISS)',
    colSignal: 'Sinyal',
    colCoord: 'Konum',
    colSeq: 'Dizi',
    colScore: 'Skor / Enerji',
    colStatus: 'Durum',
    colMotif: 'Motif',
    colClass: 'Sınıf',
    colFamily: 'Faktör',
    colWeight: 'Etki',
    statusActive: 'Aktif',
    statusBlocked: 'ASO Bloklu',
    statusStrong: 'Güçlü',
    statusWeak: 'Zayıf',
    noMotifsMsg: 'Bu dizide tanımlı motif bulunamadı.',

    // Tooltips
    ttPos: 'Konum',
    ttPwm: 'PWM Skoru',
    ttDeltaG: 'U1 ΔG',
    ttPpt: 'PPT Skoru',
    ttDist: '3\'SS Mesafe',
    ttWeight: 'Ağırlık',
    ttBlocked: 'ASO Tarafından Sterik Bloklu',
    ttClickAso: 'Tıkla: 18-nt ASO yerleştir',
    ttAsoWindow: 'ASO Penceresi',
    ttPredPsi: 'Tahmini Ψ_inc',
    ttPredCryp: 'Kriptik',
    ttPredSkip: 'Atlama',
    ttDeltaPsi: 'ΔΨ Etkisi',

    // Custom Sequence Modal
    modalTitle: 'Özel Pre-mRNA Minigeni Analiz Et',
    modalSeqLabel: 'Pre-mRNA / DNA Dizisi (120–400 nt, A/C/G/T veya U)',
    modalSeqPlaceholder: 'FASTA başlığı veya saf nükleotid dizisi yapıştırın...',
    modalExonStartLabel: 'Ekzon Başlangıcı (1-tabanlı, ilk ekzonik baz)',
    modalExonEndLabel: 'Ekzon Bitişi (1-tabanlı, son ekzonik baz)',
    modalGoalLabel: 'Terapötik ASO Hedefi',
    modalGoalInclude: 'Kanonik Ekzon Dahil Etmeyi Maksimize Et (Kurtarma)',
    modalGoalSkip: 'Kontrollü Ekzon Atlamayı Maksimize Et (Çerçeve Onarımı)',
    modalJunctionPreview: 'Sınır Önizlemesi:',
    modalApplyBtn: 'Analizi Başlat',
    modalCancelBtn: 'Vazgeç',
    errSeqLen: 'Dizi uzunluğu 120 ile 400 nükleotid arasında olmalıdır.',
    errExonBounds: 'Ekzon sınırları geçersiz: en az 22 nt İntron 1, 20 nt Ekzon ve 12 nt İntron 2 bulunmalıdır.',

    // Methodology & References
    methodTitle: 'Bilimsel Metodoloji & Literatür Kaynakları',
    method1Title: "1. 5' / 3' Splays PWM, U1 ΔG ve Dallanma Noktası",
    method1Body:
      "5' donor bölgesi (9 nt: MAG|GTRAGT) insan log-odds PWM (bit) ve U1 snRNA 5'-ucu (3'-GUCCAUUCA-5') baz eşleşme serbest enerjisi (ΔG_U1, kcal/mol) ile puanlanır. 3' akseptör (23 nt) polipirimidin yolu (PPT yoğunluğu + kesintisiz C/T uzunluğu) ve -45..-16 nt aralığındaki YUNAY dallanma noktası (BPS) ile birlikte değerlendirilir.",
    method2Title: '2. Cis-Regülatör Splays Kodu & Boltzmann Rekabeti',
    method2Body:
      "Ekzonik SR-protein güçlendiricileri (SRSF1/2/5/6 ESE) ile ekzonik/intronik susturucular (hnRNP A1, PTBP1, hnRNP H ESS/ISS) çakışmasız taranır. Kanonik dahil olma (Ψ_inc), ekzon atlama (Ψ_skip) ve kriptik 5'/3' splays (Ψ_cryptic) olasılıkları Boltzmann bölüşüm fonksiyonu ile hesaplanır; uzunluk değişimi mod 3 testi ile çerçeve kayması ve NMD riski sınıflandırılır.",
    method3Title: '3. 18-nt ASO Sterik Maskeleme & Mikroyürüyüş',
    method3Body:
      "18 nükleotidlik ters-tamamlayıcı RNA oligonükleotidinin GC% ve RNA-RNA en yakın komşu ergime sıcaklığı (Tm, Xia 1998) hesaplanır. ASO ayak iziyle örtüşen ESS/ISS susturucuları, ESE güçlendiricileri veya kriptik AG/GT bölgeleri sterik olarak bloke edilir. Tam-lokus mikroyürüyüş algoritması en yüksek terapötik kurtarma penceresini otomatik seçer.",
    refsHeading: 'Temel Kaynaklar',
    footerNote: 'SplaysVizör · Açık Kaynak Hesaplamalı Transkriptomik Enstrümanı · Eğitim ve araştırma amaçlıdır.',

    // Preset metadata
    presets: {
      smn2_exon7: {
        name: 'SMN2 Ekzon 7 (SMA — Spinraza / Nusinersen)',
        shortDesc: 'C6T varyantı ekzon içi hnRNP A1 ESS oluşturur; İntron 7 ISS-N1 susturucusu dahil olmayı düşürür. ISS-N1 hedefli 18-nt ASO ekzonu kurtarır.',
      },
      hbb_ivs110: {
        name: 'HBB IVS1-110 G>A (β-Talasemi Kriptik Akseptör)',
        shortDesc: 'İntron 1 içindeki G>A mutasyonu kanonik sınırdan 19 nt önce güçlü bir kriptik AG akseptörü açar (+19 nt çerçeve kayması / NMD). ASO kriptik AG\'yi maskeler.',
      },
      lmna_progeria: {
        name: 'LMNA Ekzon 11 c.1824C>T (Progeria — Kriptik Donor)',
        shortDesc: 'Sessiz GGC>GGT mutasyonu ekzon içinde 51 nt geride kriptik 5\' GT donörü aktive ederek toksik Progerin üretir. ASO kriptik donörü bloke eder.',
      },
      dmd_exon51: {
        name: 'DMD Ekzon 51 (Duchenne — Eteplirsen Ekzon Atlama)',
        shortDesc: 'Sağlıklı dahil olan Ekzon 51\'deki merkezi SRSF1/5 ESE kümesi ASO ile sterik bloke edilerek Δ50 çerçevesini onaran kontrollü ekzon atlama sağlanır.',
      },
      brca1_exon18: {
        name: 'BRCA1 Ekzon 18 (Kanser İlişkili ESE Kaybı)',
        shortDesc: 'Patojenik G>T mutasyonu SRSF1 ESE motifini yıkıp hnRNP A1 ESS oluşturur (atlama + NMD). T→G geri dönüşü veya İntron 18 ISS maskelemesi ile kurtarılır.',
      },
    },
  },

  en: {
    brandTitle: 'SplaysVizör',
    brandSubtitle: 'Clinical Pre-mRNA Splicing Code & ASO Therapeutic Design Studio',
    presetLabel: 'Clinical Minigene',
    customBtn: 'Custom Seq',
    exportBtn: 'Export',
    exportFasta: 'Spliced Isoforms + ASO (.fasta)',
    exportCsv: 'ASO Microwalk Table (.csv)',
    exportJson: 'Full Biophysical Report (.json)',
    langToggle: 'TR',
    langToggleTitle: "Türkçe'ye Geç",

    // Context Banner
    goalInclude: 'Goal: Canonical Exon Rescue',
    goalSkip: 'Goal: Therapeutic Exon Skipping',
    variantHintPrefix: 'Pathogenic Variant:',
    variantRevertBtn: 'Revert to Wild-Type',
    variantRestoreBtn: 'Apply Disease Variant',
    editedBasesLabel: 'Edited Bases',

    // 4 KPI Cards
    kpiPsiTitle: 'Canonical Exon Inclusion (Ψ)',
    kpiPsiSub: 'Boltzmann spliceosome competition',
    kpiCrypticTitle: 'Cryptic / Aberrant Splicing',
    kpiCrypticSub: 'Skipped & cryptic isoform share',
    kpiFrameTitle: 'Reading Frame & NMD Risk',
    kpiFrameSub: 'Coding frame integrity analysis',
    kpiStrengthTitle: "5' / 3' Splice Strength & ASO (ΔΨ)",
    kpiStrengthSub: 'PWM (bits), ΔG_U1 & PPT score',

    // KPI Status Badges
    badgeHealthy: 'Healthy Inclusion',
    badgeSkipped: 'Severe Exon Skipping',
    badgeCrypticDom: 'Cryptic Dominant',
    badgeTherapeuticSkip: 'Therapeutic Skip Active',
    badgeBorderline: 'Borderline Splicing',
    badgeCrypticClean: 'No Cryptic',
    badgeCrypticAlert: 'Cryptic Activated',
    badgeSkipAlert: 'Skipping Dominant',
    badgeFrameIntact: 'Canonical Frame',
    badgeFrameNmd: 'Frameshift · NMD Risk',
    badgeFrameToxic: 'In-Frame · Toxic Isoform',
    badgeFrameInframeSkip: 'In-Frame Deletion',
    badgeFrameRestored: 'Frame Restored',
    badgeAsoOff: 'ASO Inactive',
    badgeAsoRescue: 'Strong Rescue',
    badgeAsoSkip: 'Therapeutic Skip',
    badgeAsoNeutral: 'Modest Shift',

    // KPI Detail labels
    lblSkipShort: 'Skipping',
    lblCrypticShort: 'Cryptic',
    lblDonor: "5' Donor",
    lblAcceptor: "3' Acceptor",
    lblBranchPt: 'Branch Pt (BPS)',
    lblPpt: 'PPT',
    lblNoCryptic: 'No active cryptic splice site',
    lblCryp3Site: "3' Cryptic AG",
    lblCryp5Site: "5' Cryptic GT",
    lblDeltaFrameNone: '0 nt · Reading frame intact',
    lblDeltaFrameShift: 'nt · mod 3 ≠ 0 (PTC / NMD risk)',
    lblDeltaFrameInframe: 'nt · mod 3 = 0 (escapes NMD)',
    lblDeltaFrameTherapeutic: 'nt skipped · restores Δ50 reading frame',

    // ASO Control Strip
    asoPanelTitle: 'Antisense Oligonucleotide (18-nt ASO) Steric Masking',
    asoToggleLabel: 'ASO Active',
    asoPosLabel: 'Target Window (18 nt)',
    asoSeqLabel: "Antisense RNA (5'→3')",
    asoBlockedLabel: 'Sterically Masked Targets',
    asoBlockedNone: 'No major regulatory element overlapped',
    autoAsoBtn: 'Auto-Design ASO (Rescue)',
    autoAsoSkipBtn: 'Auto-Design ASO (Skip Exon)',
    resetBtn: 'Reset Original',

    // Region labels
    regIntron1: 'Intron 1',
    regExon: 'Target Exon',
    regIntron2: 'Intron 2',
    regJunction: 'Splice Junction',

    // Canvas 1: Spliceosome Stage
    stageTitle: 'Live Spliceosome Assembly & Isoform Competition Stage',
    stageSubtitle: 'Click anywhere to position 18-nt ASO · Hover complexes for biophysical readouts',
    pauseAnimBtn: 'Pause',
    playAnimBtn: 'Play',
    legendU1: "U1 snRNP (5'SS)",
    legendU2: 'U2 / BPS (YUNAY)',
    legendU2AF: "U2AF (PPT/3'SS)",
    legendEse: 'SR-Protein (ESE)',
    legendSilencer: 'hnRNP / PTB (ESS/ISS)',
    legendAso: '18-nt ASO Hybrid',
    legendArcInc: 'Canonical Ψ',
    legendArcCryp: 'Cryptic / Skip',

    // Canvas 2: Splice Map & Microwalk
    mapTitle: 'Splicing Code Profile & Full-Locus 18-nt ASO Microwalk',
    mapSubtitle: 'Click or drag along the lower track to sweep the 18-nt ASO in real time',
    track1Label: "Track 1 · 5' Donor / 3' Acceptor (bits) & ESE (+) / ESS-ISS (−)",
    track2Label: 'Track 2 · 18-nt ASO Therapeutic Microwalk (Ψ_inc, Cryptic, Skip %)',
    mapBaselineLbl: 'Baseline Ψ (No ASO)',
    mapActiveAsoLbl: 'Active ASO',

    // Sequence Strip
    seqStripTitle: 'Interactive Pre-mRNA Nucleotide Strip (Click to Mutate)',
    seqStripHint: 'Click any nucleotide to cycle A→C→G→T and simulate pathogenic variants or genetic reversion live',
    seqLegIntron: 'Intron',
    seqLegExon: 'Target Exon',
    seqLegEse: 'ESE Underline',
    seqLegSilencer: 'ESS/ISS Underline',
    seqLegCryptic: 'Cryptic Site',
    seqLegBps: 'Branch (A)',
    seqLegAso: '18-nt ASO Footprint',
    seqLegEdited: 'Edited Base',

    // Detail Tables
    signalsCardTitle: 'Splice Signals & Thermodynamic Summary',
    motifsCardTitle: 'Detected Cis-Regulatory Elements (ESE / ESS / ISS)',
    colSignal: 'Signal',
    colCoord: 'Coord',
    colSeq: 'Sequence',
    colScore: 'Score / Energy',
    colStatus: 'Status',
    colMotif: 'Motif',
    colClass: 'Class',
    colFamily: 'Factor',
    colWeight: 'Weight',
    statusActive: 'Active',
    statusBlocked: 'ASO Masked',
    statusStrong: 'Strong',
    statusWeak: 'Weak',
    noMotifsMsg: 'No canonical regulatory motifs detected in this sequence.',

    // Tooltips
    ttPos: 'Position',
    ttPwm: 'PWM Score',
    ttDeltaG: 'U1 ΔG',
    ttPpt: 'PPT Score',
    ttDist: "Dist to 3'SS",
    ttWeight: 'Weight',
    ttBlocked: 'Sterically Masked by ASO',
    ttClickAso: 'Click to place 18-nt ASO here',
    ttAsoWindow: 'ASO Window',
    ttPredPsi: 'Predicted Ψ_inc',
    ttPredCryp: 'Cryptic',
    ttPredSkip: 'Skipping',
    ttDeltaPsi: 'ΔΨ Shift',

    // Custom Sequence Modal
    modalTitle: 'Analyze Custom Pre-mRNA Minigene',
    modalSeqLabel: 'Pre-mRNA / DNA Sequence (120–400 nt, A/C/G/T or U)',
    modalSeqPlaceholder: 'Paste FASTA or raw nucleotide sequence...',
    modalExonStartLabel: 'Exon Start (1-based, first exonic nucleotide)',
    modalExonEndLabel: 'Exon End (1-based, last exonic nucleotide)',
    modalGoalLabel: 'Therapeutic ASO Objective',
    modalGoalInclude: 'Maximize Canonical Exon Inclusion (Rescue)',
    modalGoalSkip: 'Maximize Controlled Exon Skipping (Frame Restoration)',
    modalJunctionPreview: 'Junction Preview:',
    modalApplyBtn: 'Run Analysis',
    modalCancelBtn: 'Cancel',
    errSeqLen: 'Sequence length must be between 120 and 400 nucleotides.',
    errExonBounds: 'Invalid exon boundaries: require at least 22 nt Intron 1, 20 nt Target Exon, and 12 nt Intron 2.',

    // Methodology & References
    methodTitle: 'Scientific Methodology & Literature References',
    method1Title: "1. 5' / 3' Splice PWMs, U1 ΔG & Branch Point",
    method1Body:
      "The 5' donor site (9 nt: MAG|GTRAGT) is scored via human log-odds PWM (bits) and U1 snRNA 5'-end (3'-GUCCAUUCA-5') duplex free-energy proxy (ΔG_U1, kcal/mol). The 3' acceptor (23 nt) combines a human PWM with polypyrimidine tract (PPT density + uninterrupted C/T run) and upstream branch point (YUNAY, -45..-16 nt) scanning.",
    method2Title: '2. Cis-Regulatory Splicing Code & Boltzmann Competition',
    method2Body:
      "Exonic SR-protein enhancers (SRSF1/2/5/6 ESEs) and exonic/intronic silencers (hnRNP A1, PTBP1, hnRNP H ESS/ISS) are scanned with non-overlapping polarity deduplication. Canonical inclusion (Ψ_inc), exon skipping (Ψ_skip), and cryptic 5'/3' splicing (Ψ_cryptic) compete in a Boltzmann partition function, paired with mod-3 reading-frame & NMD risk classification.",
    method3Title: '3. 18-nt ASO Steric Masking & Full-Locus Microwalk',
    method3Body:
      "An 18-nt reverse-complement RNA oligonucleotide is evaluated for GC% and RNA-RNA nearest-neighbor melting temperature (Tm, Xia et al. 1998). Any ESS/ISS silencer, ESE enhancer, or cryptic AG/GT site overlapping the 18-nt footprint is sterically occluded. Automated microwalk optimization sweeps every window to locate the optimal therapeutic rescue oligo.",
    refsHeading: 'Key Literature',
    footerNote: 'SplaysVizör · Open-Source Computational Transcriptomics Instrument · For research and educational use.',

    // Preset metadata
    presets: {
      smn2_exon7: {
        name: 'SMN2 Exon 7 (SMA — Spinraza / Nusinersen)',
        shortDesc: 'C6T variant creates an exonic hnRNP A1 ESS while Intron 7 ISS-N1 represses exon definition. An 18-nt ASO masking ISS-N1 rescues canonical inclusion.',
      },
      hbb_ivs110: {
        name: 'HBB IVS1-110 G>A (β-Thalassemia Cryptic Acceptor)',
        shortDesc: 'Intronic G>A creates a potent cryptic AG acceptor 19 nt upstream of Exon 2 (+19 nt frameshift / NMD). Steric ASO masking restores canonical splicing.',
      },
      lmna_progeria: {
        name: 'LMNA Exon 11 c.1824C>T (Progeria — Cryptic Donor)',
        shortDesc: 'Silent GGC>GGT activates an internal cryptic 5\' GT donor 51 nt upstream of the true donor, producing toxic in-frame Progerin. ASO blocks cryptic U1 binding.',
      },
      dmd_exon51: {
        name: 'DMD Exon 51 (Duchenne — Eteplirsen Exon Skipping)',
        shortDesc: 'Healthy canonical Exon 51 relies on a dense central SRSF1/5 ESE cluster. Steric ASO masking induces controlled exon skipping to restore the Δ50 reading frame.',
      },
      brca1_exon18: {
        name: 'BRCA1 Exon 18 (Cancer-Associated ESE Loss)',
        shortDesc: 'Pathogenic G>T disrupts an SRSF1 ESE and spawns an hnRNP A1 ESS (skipping + NMD). Rescued via T→G reversion or an ASO masking the Intron 18 ISS.',
      },
    },
  },
};
