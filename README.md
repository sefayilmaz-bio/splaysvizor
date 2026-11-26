# SplaysVizör

**Klinik Pre-mRNA Splays Kodu Analizi, Kriptik Splays Aktivasyonu ve Antisens Oligonükleotid (ASO) Terapötik Mikroyürüyüş Stüdyosu**  
**Clinical Pre-mRNA Splicing Code Analysis, Cryptic Splice Site Activation & Antisense Oligonucleotide (ASO) Therapeutic Microwalk Studio**

- **Canlı Uygulama / Live App:** [https://sefayilmaz-bio.github.io/splaysvizor/](https://sefayilmaz-bio.github.io/splaysvizor/)
- **Kaynak Kod / Repository:** [https://github.com/sefayilmaz-bio/splaysvizor](https://github.com/sefayilmaz-bio/splaysvizor)

---

## Türkçe Özet

**SplaysVizör**, insan pre-mRNA splays regülasyonunu ve sterik bloke edici **18-nt Antisens Oligonükleotid (ASO)** terapötik tasarımını tarayıcı üzerinde gerçek zamanlı olarak modelleyen, saf statik (HTML5 / CSS3 / ES6 Modülleri, sıfır bağımlılık) bir klinik transkriptomik web enstrümanıdır.

### Temel Biyofiziksel Özellikler
- **5' Donor (9 nt, `MAG|GTRAGT`) & 3' Akseptör (23 nt) Splays Puanlaması:** İnsan log-odds PWM skoru (bit), U1 snRNA 5'-ucu (`3'-GUCCAUUCA-5'`) baz eşleşme serbest enerjisi ($\Delta G_{\text{U1}}$, kcal/mol), polipirimidin yolu (PPT yoğunluğu + kesintisiz C/T uzunluğu) ve `-45..-16 nt` dallanma noktası (`YUNAY` BPS) taraması.
- **Cis-Regülatör Splays Kodu:** SR-protein ekzonik güçlendiricileri (**SRSF1/2/5/6 ESE**) ile ekzonik/intronik susturucuların (**hnRNP A1, PTBP1, hnRNP H ESS/ISS**) çakışmasız taraması.
- **Boltzmann Splaysiyozom Rekabet Modeli:** Kanonik ekzon dahil olma ($\Psi_{\text{inc}}$), ekzon atlama ($\Psi_{\text{skip}}$) ve kriptik 5'/3' splays ($\Psi_{\text{cryptic}}$) olasılıklarını hesaplar; `mod 3` okuma çerçevesi ve NMD (Anlamsız Aracılı mRNA Yıkımı) riskini değerlendirir.
- **18-nt ASO Sterik Maskeleme & Tam-Lokus Mikroyürüyüş:** Ters-tamamlayıcı 5'→3' RNA oligonükleotidinin GC% ve RNA-RNA en yakın komşu ergime sıcaklığını ($T_m$, Xia et al. 1998) hesaplar; 2-nt adımlı mikroyürüyüş grafiğiyle en iyi terapötik kurtarma penceresini otomatik tasarlar.
- **5 Klinik Minigen Örneği:**
  1. ***SMN2* Ekzon 7 (SMA — Spinraza / Nusinersen):** `C6T` + `ISS-N1` hedefli kurtarma.
  2. ***HBB* IVS1-110 `G>A` (β-Talasemi):** `-19 nt` kriptik `AG` akseptörünün ASO ile susturulması.
  3. ***LMNA* Ekzon 11 `c.1824C>T` (Progeria):** `-51 nt` iç kriptik `GT` donörünün bloke edilmesi.
  4. ***DMD* Ekzon 51 (Duchenne — Eteplirsen):** Merkezi ESE kümesi hedeflenerek terapötik ekzon atlama.
  5. ***BRCA1* Ekzon 18 (Kanser İlişkili ESE Kaybı):** `T→G` genetik geri dönüş veya İntron 18 `ISS` blokajı ile kurtarma.
- **Etkileşimli Görselleştirme & Dışa Aktarma:** Canlı 60 FPS karanlık splaysiyozom Canvas sahnesi, sürüklenebilir mikroyürüyüş grafiği, tıklanabilir nükleotid mutasyon şeridi, özel dizi modalı ve `.fasta` / `.csv` / `.json` dışa aktarma.

---

## English Overview

**SplaysVizör** is a zero-dependency, publication-grade interactive bioinformatics web studio (pure HTML5, CSS3, ES6 Modules) for dissecting the human pre-mRNA splicing code, predicting cryptic splice site activation, and designing steric-blocking **18-nt Antisense Oligonucleotides (ASOs)** via automated full-locus microwalk optimization.

### Scientific Engine & Features
- **5' Donor & 3' Acceptor Biophysics:** Human log-odds PWMs (bits) for 9-nt 5' donor (`MAG|GTRAGT`) with U1 snRNA (`3'-GUCCAUUCA-5'`) duplex free-energy proxy ($\Delta G_{\text{U1}}$ kcal/mol), plus 23-nt 3' acceptor scoring with Polypyrimidine Tract (PPT) density/run analysis and upstream `YUNAY` Branch Point Sequence (BPS) scanning (`-45..-16 nt`).
- **Cis-Regulatory Motif Scanner:** Non-overlapping detection of SR-protein exonic enhancers (**SRSF1/2/5/6 ESE**) vs. **hnRNP A1 / PTBP1 / hnRNP H** exonic and intronic silencers (**ESS / ISS**).
- **Boltzmann Isoform Competition & NMD Assessment:** Computes competing isoform ratios summing to 100% ($\Psi_{\text{inc}}$, $\Psi_{\text{skip}}$, $\Psi_{\text{cryptic}}$) and classifies reading-frame shifts (`mod 3 ≠ 0` → PTC / NMD risk vs. in-frame toxic isoforms or therapeutic frame restoration).
- **18-nt ASO Steric Masking & Automated Microwalk:** Computes exact 5'→3' antisense RNA sequences, GC%, and Xia et al. (1998) RNA–RNA nearest-neighbor melting temperature ($T_m$), sterically displacing overlapping ESS/ISS silencers, ESE enhancers, or cryptic splice sites across a full-locus microwalk.
- **5 Curated Clinical Minigenes:** *SMN2* Exon 7 (Spinraza/Nusinersen), *HBB* IVS1-110 `G>A` (β-Thalassemia), *LMNA* Exon 11 `c.1824C>T` (Progeria), *DMD* Exon 51 (Eteplirsen exon skipping), and *BRCA1* Exon 18 (cancer-associated ESE loss).
- **Interactive Studio & Exports:** 60 FPS dark spliceosome assembly stage, synchronized 2-track splice strength & draggable ASO microwalk chart, click-to-mutate nucleotide editor, custom minigene modal, 1-click `TR / EN` language switch, and `.fasta` / `.csv` / `.json` downloads.

---

## Project Structure

```text
splaysvizor/
├── index.html               # Semantic clinical instrument UI & custom minigene modal
├── styles.css               # Pearl & berry-teal precision-medicine design system
├── js/
│   ├── i18n.js              # 100% parity TR (default) / EN scientific dictionary
│   ├── splicing_engine.js   # PWMs, U1 ΔG, BPS/PPT, ESE/ESS, ASO Tm & Boltzmann model
│   ├── presets.js           # 5 curated clinical splicing minigenes
│   ├── canvas_spliceosome.js# 60 FPS HiDPI dark spliceosome & steric-blocking stage
│   ├── canvas_splicemap.js  # Synchronized 2-track splice profile & draggable microwalk
│   └── main.js              # App controller, click-to-mutate editor & FASTA/CSV/JSON exports
├── .gitignore
└── README.md
```

## Local Usage

Open `index.html` through any local static server (required for ES6 modules):

```bash
python -m http.server 8000
# Visit http://localhost:8000/
```

## Key Literature References
1. Yeo G, Burge CB. *Maximum entropy modeling of short sequence motifs with applications to RNA splicing signals.* J Comput Biol. 2004;11(2–3):377–394.
2. Cartegni L, Chew SL, Krainer AR. *Listening to silence and understanding nonsense: exonic mutations that affect splicing.* Nat Rev Genet. 2002;3(4):285–298.
3. Hua Y, Vickers TA, Okunola HL, Bennett CF, Krainer AR. *Antisense masking of an hnRNP A1/A2 intronic splicing silencer corrects SMN2 splicing in transgenic mice.* Am J Hum Genet. 2008;82(4):834–848.
4. Aartsma-Rus A et al. *Guidelines for antisense oligonucleotide design and insight into splice-modulating mechanisms.* Mol Ther. 2009;17(3):548–553.
