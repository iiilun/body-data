> Historical note: this documents the November 2026 country-concentration research. On 1 December 2026 those country cards moved to `archiveCards`; the active BREATHE activity now uses global human-impact figures. See [global-impact-refresh.md](global-impact-refresh.md) for the current data and mapping.

# BREATHE · Official observations and visual mapping

## Implementation and verification · V5.11.0

BREATHE is a hand-only scene: the worker returns both hands each inference and skips pose and person segmentation. One fully visible open palm starts the three-second alignment; the activity draws neither a person, a hand nor a pointer. Two stable hand identities inject momentum into a small advected velocity field. Recent swept paths gently displace a conserved population of text and dust; momentum decays and soft material recovery brings the field back. Reacquisition reanchors the hand rather than inventing a large velocity. The main country statistic changes with a fade-out and fade-in, never a double exposure. Only the 22 comparable concentration cards become moving PM2.5 text. WHO's two contextual statistics remain separate.

Local browser checks on 2026-11-29: 600 actual Canvas frames with deterministic one- and two-hand motion passed in English (mean draw 2.88 ms, p95 4.90 ms) and Arabic (mean 3.06 ms, p95 5.40 ms); both observed approximately 60 animation frames per second. These are rendering checks with simulated hand positions, not exhibition-Mac or webcam throughput claims. The actual local MediaPipe worker independently detected two 21-point hands on Google's public test photograph for three hand-only frames with no body result. The existing 33-point pose/person-mask pipeline and official fist-image recognition also passed. Browser inspection covered hand guidance, alignment, localized activity, references, results and the six-scene DATA collection. Automated interaction/data checks: 183 passed.

Reproduce the model and rendering checks using `tests/fixtures/vision-browser` and `tests/fixtures/breathe-browser`. Temporary served test files are excluded from the release. Actual exhibition lighting, camera framing and physical hand feel still require on-device observation.

Checked 2026-11-29. BREATHE replaces VACANT in the active six-scene catalogue; the other five scenes retain their earlier snapshots. There are24 active BREATHE cards and144 cards overall. Historical vacancy records and definitions remain in Git commit `67c8581` and the earlier research documents.

## Two framing cards

1. **99%, observation year2019** — WHO estimates that this share of the global population lived in places where WHO air-quality guideline levels were not met. The observation is stated in WHO's fact sheet dated24 October2024. It must retain2019 and must not be presented as a2026 room measurement. [WHO, Ambient (outdoor) air pollution](https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health).
2. **5µg/m³, guideline year2021** — WHO's annual mean PM2.5 air-quality guideline. This is a reference concentration, not an observed country value or a legal/zero-risk boundary. [WHO Global Air Quality Guidelines, Table3.26, printed p.136](https://iris.who.int/bitstream/handle/10665/345329/9789240034228-eng.pdf), [WHO guideline explanation](https://www.who.int/news-room/questions-and-answers/item/who-global-air-quality-guidelines).

WHO's2005 annual PM2.5 guideline was10µg/m³; the2021 update reduced it to5. Some World Bank metadata prose still mentions the older10µg/m³ guideline. The artwork explicitly uses the separately verified2021 WHO value5 rather than copying that stale sentence.

## Twenty-two comparable country observations

All values below are **2023 modelled, population-weighted mean annual ambient PM2.5 exposure**, in **µg/m³**. Urban and rural populations are both included. These are neither city-monitor readings nor daily AQI. Country-average exposure cannot establish an individual's exposure or the proportion of a country's population exceeding a guideline.

Primary data page: [World Bank WDI, EN.ATM.PM25.MC.M3](https://data.worldbank.org/indicator/EN.ATM.PM25.MC.M3). Methodology: [World Bank WDI metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/EN.ATM.PM25.MC.M3). The current metadata identifies **IHME / Global Burden of Disease2023, Air Pollution Exposure Estimates and Risk Curves1990–2023**, published2026-01-23 and accessed by WDI2026-04-03. Source estimates combine satellite observations, atmospheric modelling and ground-level measurements, then weight annual concentrations by population.

The official public WDI table was checked on2026-11-29. Values below retain its two-decimal displayed precision; no additional precision is claimed. The API was rate-limited during this check, so this is a transcription of the official public table, not an independently downloaded full-precision API snapshot. The data-page source is licensed CC BY4.0.

| ISO2 | Country | Annual PM2.5 exposure,2023 (µg/m³) |
|---|---|---:|
| BD | Bangladesh | 69.25 |
| FI | Finland | 4.57 |
| JP | Japan | 11.45 |
| KR | Republic of Korea | 21.89 |
| CN | China | 31.99 |
| IN | India | 54.05 |
| EG | Egypt | 43.15 |
| FR | France | 8.23 |
| ES | Spain | 10.08 |
| US | United States | 6.97 |
| CA | Canada | 6.55 |
| AU | Australia | 6.41 |
| IS | Iceland | 4.93 |
| PK | Pakistan | 58.37 |
| NG | Nigeria | 65.74 |
| ZA | South Africa | 27.72 |
| BR | Brazil | 13.38 |
| MX | Mexico | 16.61 |
| ID | Indonesia | 20.84 |
| VN | Viet Nam | 24.78 |
| TH | Thailand | 23.49 |
| SA | Saudi Arabia | 73.52 |

Each card links to the official country selection, for example [Bangladesh](https://data.worldbank.org/indicator/EN.ATM.PM25.MC.M3?locations=BD) and [Finland](https://data.worldbank.org/indicator/EN.ATM.PM25.MC.M3?locations=FI). These begin the comparison pages because they illustrate a large same-year difference using the same methodology. They are not a claim to be the world's highest and lowest observations.

## What the interaction may say

- Only cards carrying `concentrationUgM3` may change comparative typographic density. WHO's99% population share and5µg/m³ guideline are contextual cards and cannot be treated as measured country concentrations.
- Keep the current country and2023 year attached to its concentration. The selected22-country average is not a global mean and must never be labelled as one.
- All seven languages use the same numeric observations; labels, number formatting and country names change with the interface language.
- Hand motion advects a conserved visual airflow field. The camera does not measure actual pollution or wind, and apparent clearing does not remove measured real-world pollution. Screen density/opacity/speed are artistic mappings, not pollutant counts, removal efficiency or a health/safety score.
- A concentration below a guideline is not a claim of zero health risk; a national population-weighted mean is not an individual's exposure.

`interactionRules.breathe` records the source IDs, common concentration year, WHO reference and the distinction between observations and visual simulation.
