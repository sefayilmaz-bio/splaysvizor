/**
 * SplaysVizör — Curated Clinical Splicing Minigene Presets
 * Strictly A/C/G/T, ~200–215 nt each, grounded in canonical human clinical genetics.
 */

export const CLINICAL_PRESETS = [
  {
    id: 'smn2_exon7',
    gene: 'SMN2',
    regionLabel: 'Exon 7',
    therapeuticGoal: 'include',
    // Intron 6 (0..67, 68 nt) | Exon 7 (68..121, 54 nt - exact human SMN2 Exon 7!) | Intron 7 (122..203, 82 nt)
    // Variant: C6T at Exon 7 +6 (0-based index 73: T in SMN2 creates hnRNP A1 ESS 'TAGAC'; C in SMN1 restores SRSF1 ESE 'CAGAC')
    // ISS-N1 at Intron 7 +10..+27 (indices 131..148: CCAGCATTAGGAAAGTGA)
    exonStart: 68,
    exonEnd: 122,
    variantPos: 73,
    variantMutBase: 'T',
    variantWtBase: 'C',
    variantNotation: 'c.840C>T (Exon 7 +6)',
    sequence:
      'GACTGCATCTGATCACTGATGCAATCGATGCAACTGTACTGC' + // 0..41 (42 nt)
      'CTAAC' +                                      // 42..46 (5 nt, BPS A @ 45, -23 nt)
      'ATTGTTTTTTTTCTTTCACAG' +                      // 47..67 (21 nt, PPT + CAG|)
      'GGTTTTAGACAAAATCAAAAAGAAGGAAGGTGCTCACATTCCTTAAATTAAGGA' + // 68..121 (54 nt, exact SMN2 Exon 7!)
      'GTAAGTCTGCCAGCATTAGGAAAGTGA' +                // 122..148 (27 nt, 5'SS + ISS-N1 at +10..+27)
      'ATCCTACTGCTATCACACTGCATCAACTGATCGATCACTGACTGCAACTGATCGA', // 149..203 (55 nt)
  },
  {
    id: 'hbb_ivs110',
    gene: 'HBB',
    regionLabel: 'IVS1-110 / Exon 2',
    therapeuticGoal: 'include',
    // Intron 1 (0..85, 86 nt) | Exon 2 (86..148, 63 nt) | Intron 2 (149..204, 56 nt)
    // Variant: IVS1-110 G>A at index 65 creates cryptic 'AG' 19 nt upstream of canonical Exon 2 -> +19 nt frameshift/NMD!
    exonStart: 86,
    exonEnd: 149,
    variantPos: 65,
    variantMutBase: 'A',
    variantWtBase: 'G',
    variantNotation: 'IVS1-110 G>A (c.93-21G>A)',
    sequence:
      'GACTGATCACACTGCATCAACTGATCGATCACTGACTGATCAC' + // 0..42 (43 nt)
      'CTAAC' +                                       // 43..47 (5 nt, BPS A @ 46: -21 nt to cryptic, -40 nt to canonical!)
      'TTCTTTTCTCTGCCTATAG' +                         // 48..66 (19 nt, PPT + cryptic TAG| @ 65..66)
      'TCTATTTTCCCACCCTTAG' +                         // 67..85 (19 nt exact HBB retention + canonical TAG| @ 84..85)
      'GCTGCTGGTGGTCTACCCTTGGAAGAACAGAGACTGGAGTCACTGATCACGCTGATCACACAG' + // 86..148 (63 nt Exon 2)
      'GTAAGTATCAACTGCATCACTGATCACACTGCATCAACTGATCGATCACTGACTGA', // 149..204 (56 nt Intron 2)
  },
  {
    id: 'lmna_progeria',
    gene: 'LMNA',
    regionLabel: 'Exon 11',
    therapeuticGoal: 'include',
    // Intron 10 (0..57, 58 nt) | Exon 11 (58..153, 96 nt) | Intron 11 (154..211, 58 nt)
    // Variant: silent GGC>GGT (c.1824C>T) at index 104 activates internal cryptic 5'SS 'CAG|GTAAGT' 51 nt upstream of true donor!
    // In-frame -51 nt (-17 aa) internal deletion producing toxic Progerin isoform.
    exonStart: 58,
    exonEnd: 154,
    variantPos: 104,
    variantMutBase: 'T',
    variantWtBase: 'C',
    variantNotation: 'c.1824C>T (p.G608G)',
    sequence:
      'GACTGCATCTGATCACTGATGCAATCGATGCA' +             // 0..31 (32 nt)
      'CTAAC' +                                        // 32..36 (5 nt, BPS A @ 35, -23 nt)
      'TCTCTTTCTTTTTTCTTTCAG' +                        // 37..57 (21 nt, PPT + CAG|)
      'GCTGAAGAACAGAGACTGGAGTCACTGATCACGCTGATCACA' +   // 58..99 (42 nt, upstream Exon 11 + ESEs)
      'CAGGTAAGT' +                                    // 100..108 (9 nt, cryptic 5'SS @ 103, T @ 104 = c.1824C>T!)
      'CACTGATCACGCTGATCACTGATCACTGGAGATCACTGATCACAG' + // 109..153 (45 nt, distal Exon 11; 154 - 103 = 51 nt!)
      'GTAAGCATCAACTGCATCACTGATCACACTGCATCAACTGATCGATCACTGACTGATC', // 154..211 (58 nt Intron 11)
  },
  {
    id: 'dmd_exon51',
    gene: 'DMD',
    regionLabel: 'Exon 51',
    therapeuticGoal: 'skip',
    // Intron 50 (0..59, 60 nt) | Exon 51 (60..142, 83 nt, mod 3 = 2 matching human 233-nt phase!) | Intron 51 (143..201, 59 nt)
    // Healthy baseline exon with dense central Eteplirsen-like ESE cluster (91..110: GAAGACAGAGGAAGAGGAG).
    // Auto-ASO targets the internal ESE cluster to induce controlled therapeutic exon skipping (>75%)!
    exonStart: 60,
    exonEnd: 143,
    variantPos: null,
    variantMutBase: null,
    variantWtBase: null,
    variantNotation: 'ΔExon 50 Arka Plan (Eteplirsen Hedefi)',
    sequence:
      'GACTGATCACTGATGCAATCGATGCAACTGTACT' +            // 0..33 (34 nt)
      'CTGAC' +                                         // 34..38 (5 nt, BPS A @ 37, -23 nt)
      'ATTGCTATCTTTCTCTTATAG' +                         // 39..59 (21 nt, moderate PPT + TAG|)
      'GCTACTGCATCACTGATCGCTTAGGATCACA' +               // 60..90 (31 nt, basal ESS TAGGA @ 81..85)
      'GAAGACAGAGGGAAGAGGAG' +                          // 91..110 (20 nt, central SRSF1/5 ESE hotspot!)
      'CTCATCACTGATCACTAGGGATCAACTCATCG' +              // 111..142 (32 nt, basal ESS TAGGG @ 126..130, ends TCG)
      'GTGAGTATCAACTGCATCACTGATCACACTGCATCAACTGATCGATCACTGACTGATCA', // 143..201 (59 nt Intron 51)
  },
  {
    id: 'brca1_exon18',
    gene: 'BRCA1',
    regionLabel: 'Exon 18',
    therapeuticGoal: 'include',
    // Intron 17 (0..63, 64 nt) | Exon 18 (64..143, 80 nt, mod 3 = 2 -> skipping causes frameshift/NMD!) | Intron 18 (144..203, 60 nt)
    // Variant: G>T at index 76 converts SRSF1 ESE 'CAGAGG' into hnRNP A1 ESS 'CATAGGAC' ('TAGGA') -> severe exon skipping!
    // Rescued either by clicking index 76 (T->G) OR masking downstream Intron 18 ISS ('TAGGGACTCCAGCA' @ 153..166)!
    exonStart: 64,
    exonEnd: 144,
    variantPos: 76,
    variantMutBase: 'T',
    variantWtBase: 'G',
    variantNotation: 'c.5123G>T (SRSF1 ESE)',
    sequence:
      'GACTGCATCTGATCACTGATGCAATCGATGCAACTGTA' +        // 0..37 (38 nt)
      'CTAAC' +                                         // 38..42 (5 nt, BPS A @ 41, -23 nt)
      'ATTGCTTTCTTTCCTTCTCAG' +                         // 43..63 (21 nt, PPT + CAG|)
      'GCTACTGCAT' +                                    // 64..73 (10 nt)
      'CATAGGAC' +                                      // 74..81 (8 nt: index 76 is T->TAGGA ESS; revert to G -> CAGAG SRSF1 ESE!)
      'TCACTGATCACGCTGATCACTGATCACTCATCATCACTGGAGACGCTGATCACTGATCACAG' + // 82..143 (62 nt, 1 basal distal ESE TGGAG, ends CAG)
      'GTACGTATCTAGGGACTCCAGCATTAGCATCAACTGATCGATCACTGACTGATCAACTGA', // 144..203 (60 nt, 5'SS + proximal ISS @ 153..166)
  },
];

export function getPresetById(id) {
  return CLINICAL_PRESETS.find((p) => p.id === id) || CLINICAL_PRESETS[0];
}
