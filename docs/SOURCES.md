# Sources, rule mapping and limits

BenchShield's compatibility engine is deterministic and small on purpose. This page records where the guidance comes from and what it does not cover.

## Public references

| Id | Reference | URL | Used for |
| --- | --- | --- | --- |
| `osha-hazcom` | OSHA Hazard Communication Standard (29 CFR 1910.1200) | <https://www.osha.gov/hazcom> | Hazard classes, labels and SDS basics; segregation of hazard groups |
| `niosh-npg` | NIOSH Pocket Guide to Chemical Hazards | <https://www.cdc.gov/niosh/npg/> | Chemical hazard summaries, including chlorine and ammonia exposure hazards |
| `cameo` | NOAA CAMEO Chemicals | <https://cameochemicals.noaa.gov/> | Reactivity and hazardous mixing guidance for the encoded pairs |
| `pubchem` | PubChem | <https://pubchem.ncbi.nlm.nih.gov/> | Compound identities and formulas in the catalog |

All four URLs are linked from the BenchShield page and returned in the `get_bench_state` tool result (`pageFacts.sources`).

## Catalog storage groups and waste streams

| Group | Chemicals in the demo catalog | Zone shown on the page | Waste stream sent to the partner |
| --- | --- | --- | --- |
| `flammable` | acetone, isopropanol, ethanol, hexane, toluene | Flammable cabinet | `nonhalogenated_solvents` |
| `halogenated` | dichloromethane, chloroform | Halogenated solvent cabinet | `halogenated_solvents` |
| `oxidizer` | nitric acid (70%), hydrogen peroxide (30%), potassium permanganate | Oxidizer cabinet | `oxidizer_waste` |
| `acid` | hydrochloric acid (conc.), sulfuric acid (conc.), acetic acid (glacial) | Acid cabinet | `acid_waste` |
| `base` | sodium hydroxide (pellets), ammonia solution (28%) | Base cabinet | `base_waste` |
| `bleach` | bleach (sodium hypochlorite, 12%) | Bleach shelf (ventilated) | `oxidizer_waste` |
| `water_reactant` | sodium metal (oil-covered) | Dry water-reactive shelf | not accepted (`none`) |
| `heavy_metal` | copper(II) sulfate pentahydrate | Heavy-metal salts shelf | `heavy_metal_solutions` |
| `low_hazard` | sodium bicarbonate | General shelf | not accepted (`none`) |

## Pair rules

Rules live in `sites/benchshield/js/compatibility.js` (`RULES`). Each rule matches a storage group or one exact chemical on each side and is checked in both directions. The strongest matching rule (danger over caution) is reported for each chemical pair.

| Code | Rule | Level | Sources |
| --- | --- | --- | --- |
| `bleach-acid` | bleach group + acid group: releases chlorine gas | danger | cameo, niosh-npg |
| `bleach-ammonia` | bleach + ammonia solution: releases chloramine vapours | danger | cameo, niosh-npg |
| `oxidizer-flammable` | oxidizer group + flammable group: fire/explosion | danger | cameo, osha-hazcom |
| `oxidizer-halogenated` | oxidizer group + halogenated group: violent reaction | danger | cameo, osha-hazcom |
| `acid-base` | acid group + base group: violent neutralization, heat, splashing | danger | cameo, osha-hazcom |
| `nitric-hydrochloric` | nitric acid + hydrochloric acid: chlorine / aqua regia hazard | caution | cameo |
| `acid-flammable` | acid group + flammable group: segregate cabinets | caution | osha-hazcom |
| `flammable-halogenated` | flammable group + halogenated group: segregate solvent families | caution | osha-hazcom |
| `water-reactant-acid` | sodium metal + acids: hydrogen gas and heat | danger | cameo |
| `water-reactant-base` | sodium metal + aqueous bases: hydrogen gas and heat | danger | cameo |
| `water-reactant-oxidizer` | sodium metal + oxidizers: violent oxidation / fire | danger | cameo |
| `water-reactant-bleach` | sodium metal + aqueous bleach: violent reaction | danger | cameo |
| `water-reactant-alcohol` | sodium metal + isopropanol: hydrogen gas and heat | danger | cameo |
| `water-reactant-ethanol` | sodium metal + ethanol: hydrogen gas and heat | danger | cameo |
| `water-reactant-solvent` | sodium metal + other flammable solvents: keep every liquid apart | caution | cameo, osha-hazcom |
| `water-reactant-halogenated` | sodium metal + chlorinated solvents: violent reaction | danger | cameo |

The waste-stream keep-separate notes on the Harbor EHS Pickup page are demo operational rules that follow the same segregation logic.

## What the engine does not do

- It does not identify unknown chemicals or verify a formula.
- It does not cover every chemical or every incompatibility; only pairs matched by the rules above are flagged.
- An unflagged pair is not evidence of safety. The page and both agent networks are instructed to say this.
- It does not replace SDS review, an institution's EHS risk assessment, or emergency response. In an exposure or gas release: leave the area, call emergency services, and contact your local poison control centre.
- Hazard wording is simplified for a teaching demo and has not been reviewed by a certified industrial hygienist.

When adapting this project for real use, replace the catalog with your institution's approved inventory list, review every rule and guidance string with your EHS office, and cite the specific SDS or authority for each.
