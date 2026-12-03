# Published reference inventory

These bundled sources are separate from the legacy database. Source reconciliation does not independently authenticate all source transcriptions. The parliamentary PDF page images could not be visually checked in earlier acquisition work. Verify the originals before any production migration. Publication year differs from reporting year; overlapping measures must not be added. Missing years remain unavailable.

### official-ipc-bns.json

- Source: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU332_IPwQN0.pdf?source=lsapps
- Publication: 2026-07-21
- Reference: Unstarred Question 332, Annexure I, page 3; NCRB Crime in India
- Reporting scope: 2022, 2023, 2024
- Dataset: `frontend/src/data/official-ipc-bns.json`

### official-ipc-sll.json

- Source: https://sansad.in/getFile/annex/269/AU407_UbEvYl.pdf?source=pqars
- Publication: 2025-12-03
- Reference: Unstarred Question 407, Annexure I, page 3; NCRB Crime in India
- Reporting scope: 2021, 2022, 2023
- Dataset: `frontend/src/data/official-ipc-sll.json`

### official-cybercrime.json

- Source: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2287039&lang=1&reg=48
- Publication: 2026-07-21
- Reference: NCRB Crime in India, Annexures I and II
- Reporting scope: 2020, 2021, 2022, 2023, 2024
- Dataset: `frontend/src/data/official-cybercrime.json`

### literacy-plfs-2023-24.json

- Source: https://sansad.in/getFile/loksabhaquestions/annex/185/AU4441_bSNrYF.pdf?source=pqals
- Publication: 2025-08-20
- Reference: MoSPI, Lok Sabha Unstarred Question 4441, 20 August 2025, page 2; PLFS Annual Report 2023-24
- Reporting scope: 2023-24
- Dataset: `frontend/src/data/literacy-plfs-2023-24.json`

### justice-reference.json

- Source: https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2290065&lang=2&reg=48
- Publication: 2026-07-27
- Reference: Parliamentary reply citing NCRB Crime in India
- Reporting scope: 2022, 2023, 2024
- Dataset: `frontend/src/data/justice-reference.json`

### ipc-bns-reference.json

- Source: https://cytrain.ncrb.gov.in/staticpage/web_pages/SectionTableBNS.html
- Publication: See source reference
- Reference: See source
- Reporting scope: Selected legal mappings
- Dataset: `frontend/src/data/ipc-bns-reference.json`

No authoritative boundary archive, complete official population denominator set, or comprehensive district/category dataset has been bundled. See [methodology](METHODOLOGY.md) and [migration gates](PRODUCTION_DATA_MIGRATION.md).

## Reproducible bundled inventory
Run `python data-processing/reference_inventory.py reference-inventory.json` from the repository root. The lock pins the exact Git blobs of the three count references; CI reconciles all five source/measure versions, produces SHA-256 for bundled bytes, source publication dates and deterministic normalized records, and publishes the JSON artifact. To revise a reference, review original source and transcription, update the lock explicitly and obtain PR review. The artifact is not a production import; `productionImportedAt` remains null and original archive verification is false. Automated original-source acquisition and reviewed production import are still pending.
