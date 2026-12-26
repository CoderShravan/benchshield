// Static reference data for the BenchShield demo bench.
//
// Everything here is public, plain data. The compatibility rules are encoded in
// js/compatibility.js; this file describes the chemicals, their storage groups, the
// sample benches and the public sources the site points to.
//
// Demo data note: this is a small teaching set for common lab and makerspace chemicals,
// not a complete chemical inventory or a substitute for supplier SDS documents or your
// institution's EHS rules.

export const SOURCES = [
  {
    id: "osha-hazcom",
    title: "OSHA Hazard Communication Standard (29 CFR 1910.1200)",
    url: "https://www.osha.gov/hazcom",
    note: "GHS hazard classification, labels and safety data sheets.",
  },
  {
    id: "niosh-npg",
    title: "NIOSH Pocket Guide to Chemical Hazards",
    url: "https://www.cdc.gov/niosh/npg/",
    note: "Occupational exposure limits and chemical hazard summaries.",
  },
  {
    id: "cameo",
    title: "NOAA CAMEO Chemicals",
    url: "https://cameochemicals.noaa.gov/",
    note: "Reactivity and hazardous mixing guidance for emergency responders.",
  },
  {
    id: "pubchem",
    title: "PubChem",
    url: "https://pubchem.ncbi.nlm.nih.gov/",
    note: "Compound identity, formulas and links to safety data.",
  },
];

// Storage groups. Each group maps to one cabinet or shelf in the generated plan.
export const STORAGE_GROUPS = {
  flammable: {
    label: "Flammable solvent",
    zone: "flammable-cabinet",
    zoneName: "Flammable cabinet",
    sign: "FLAMMABLE",
    tone: "amber",
    guidance: "Store in a rated flammable-storage cabinet, away from oxidizers, acids and ignition sources.",
  },
  halogenated: {
    label: "Halogenated solvent",
    zone: "halogenated-cabinet",
    zoneName: "Halogenated solvent cabinet",
    sign: "HALOGENATED",
    tone: "slate",
    guidance: "Store separately from flammable solvents and keep the waste stream separate.",
  },
  oxidizer: {
    label: "Oxidizer",
    zone: "oxidizer-cabinet",
    zoneName: "Oxidizer cabinet",
    sign: "OXIDIZER",
    tone: "red",
    guidance: "Keep away from flammable and combustible materials, chlorinated solvents and water-reactive metals.",
  },
  acid: {
    label: "Acid",
    zone: "acid-cabinet",
    zoneName: "Acid cabinet",
    sign: "CORROSIVE ACID",
    tone: "rose",
    guidance: "Store below eye level in a corrosive-storage cabinet with secondary containment, away from bases and bleach.",
  },
  base: {
    label: "Base",
    zone: "base-cabinet",
    zoneName: "Base cabinet",
    sign: "CORROSIVE BASE",
    tone: "violet",
    guidance: "Store in a corrosive-storage cabinet with secondary containment, away from acids and bleach.",
  },
  bleach: {
    label: "Hypochlorite bleach",
    zone: "bleach-shelf",
    zoneName: "Bleach shelf (ventilated)",
    sign: "BLEACH",
    tone: "blue",
    guidance: "Store in a cool, ventilated spot with secondary containment, away from acids, ammonia and oxidizer waste.",
  },
  water_reactant: {
    label: "Water-reactive metal",
    zone: "dry-shelf",
    zoneName: "Dry water-reactive shelf",
    sign: "WATER-REACTIVE",
    tone: "ink",
    guidance: "Keep dry under oil in a sealed container on a dedicated shelf, away from every liquid, acid and oxidizer.",
  },
  heavy_metal: {
    label: "Heavy-metal salt",
    zone: "heavy-metal-shelf",
    zoneName: "Heavy-metal salts shelf",
    sign: "HEAVY METALS",
    tone: "teal",
    guidance: "Store in a labelled, closed container on a general shelf and collect waste as a heavy-metal solution.",
  },
  low_hazard: {
    label: "Low-hazard solid",
    zone: "general-shelf",
    zoneName: "General shelf",
    sign: "GENERAL",
    tone: "green",
    guidance: "Store on a labelled general shelf, separated from corrosives and oxidizers.",
  },
};

// Waste streams the Harbor EHS Pickup peer accepts. Bridge streams are placed in
// separate containers, never combined in one container.
export const WASTE_STREAMS = {
  nonhalogenated_solvents: "Non-halogenated solvent waste",
  halogenated_solvents: "Halogenated solvent waste",
  acid_waste: "Acid waste",
  oxidizer_waste: "Oxidizing waste",
  base_waste: "Base / caustic waste",
  heavy_metal_solutions: "Heavy-metal solution",
  none: "Not accepted in the standard pickup (contact EHS)",
};

// Catalog of 19 common lab and makerspace chemicals.
export const CHEMICALS = [
  {
    id: "acetone",
    name: "Acetone",
    formula: "C3H6O",
    group: "flammable",
    hazard: "Highly flammable liquid; eye and skin irritant.",
    sdsNote: "Keep away from oxidizers, acids and ignition sources. Use in a flammable cabinet.",
    wasteStream: "nonhalogenated_solvents",
  },
  {
    id: "isopropanol",
    name: "Isopropanol (IPA)",
    formula: "C3H8O",
    group: "flammable",
    hazard: "Flammable liquid and vapour; eye irritant.",
    sdsNote: "Store away from oxidizers and heat. Reactive with water-reactive metals such as sodium.",
    wasteStream: "nonhalogenated_solvents",
  },
  {
    id: "ethanol",
    name: "Ethanol",
    formula: "C2H6O",
    group: "flammable",
    hazard: "Flammable liquid and vapour.",
    sdsNote: "Keep away from oxidizers and ignition sources. Reactive with water-reactive metals.",
    wasteStream: "nonhalogenated_solvents",
  },
  {
    id: "hexane",
    name: "Hexane",
    formula: "C6H14",
    group: "flammable",
    hazard: "Flammable liquid; may cause drowsiness; suspected neurotoxicant.",
    sdsNote: "Use in a fume hood and flammable cabinet.",
    wasteStream: "nonhalogenated_solvents",
  },
  {
    id: "toluene",
    name: "Toluene",
    formula: "C7H8",
    group: "flammable",
    hazard: "Flammable liquid; harmful if inhaled; reproductive hazard.",
    sdsNote: "Store in a flammable cabinet away from oxidizers.",
    wasteStream: "nonhalogenated_solvents",
  },
  {
    id: "dichloromethane",
    name: "Dichloromethane (DCM)",
    formula: "CH2Cl2",
    group: "halogenated",
    hazard: "Harmful if inhaled; suspected carcinogen; possibly carcinogenic to humans.",
    sdsNote: "Use in a fume hood. Store separately from flammable solvents and oxidizers.",
    wasteStream: "halogenated_solvents",
  },
  {
    id: "chloroform",
    name: "Chloroform",
    formula: "CHCl3",
    group: "halogenated",
    hazard: "Harmful if inhaled or swallowed; liver and kidney toxicity; suspected carcinogen.",
    sdsNote: "Use in a fume hood. Store separately from flammable solvents and oxidizers.",
    wasteStream: "halogenated_solvents",
  },
  {
    id: "nitric-acid",
    name: "Nitric acid (70%)",
    formula: "HNO3",
    group: "oxidizer",
    hazard: "Strong oxidizing acid; causes severe skin burns and eye damage.",
    sdsNote: "Strong oxidizer. Never mix with organic solvents, alcohols or other acids such as hydrochloric acid.",
    wasteStream: "oxidizer_waste",
  },
  {
    id: "hydrogen-peroxide",
    name: "Hydrogen peroxide (30%)",
    formula: "H2O2",
    group: "oxidizer",
    hazard: "Strong oxidizer; causes severe skin burns and eye damage.",
    sdsNote: "Keep away from flammable solvents, acids and metals. Store in a vented oxidizer cabinet.",
    wasteStream: "oxidizer_waste",
  },
  {
    id: "potassium-permanganate",
    name: "Potassium permanganate",
    formula: "KMnO4",
    group: "oxidizer",
    hazard: "Strong oxidizer; harmful if swallowed; causes serious eye damage.",
    sdsNote: "Keep away from flammable and combustible materials, acids and chlorinated solvents.",
    wasteStream: "oxidizer_waste",
  },
  {
    id: "hydrochloric-acid",
    name: "Hydrochloric acid (concentrated)",
    formula: "HCl",
    group: "acid",
    hazard: "Causes severe skin burns and eye damage; harmful if inhaled.",
    sdsNote: "Store in an acid cabinet with secondary containment. Never mix with bleach or caustic bases.",
    wasteStream: "acid_waste",
  },
  {
    id: "sulfuric-acid",
    name: "Sulfuric acid (concentrated)",
    formula: "H2SO4",
    group: "acid",
    hazard: "Causes severe skin burns and eye damage; reacts violently with bases and water.",
    sdsNote: "Add acid slowly to water when diluting, never the reverse. Store in an acid cabinet.",
    wasteStream: "acid_waste",
  },
  {
    id: "acetic-acid",
    name: "Acetic acid (glacial)",
    formula: "CH3COOH",
    group: "acid",
    hazard: "Flammable liquid and vapour; causes severe skin burns and eye damage.",
    sdsNote: "Store in an acid cabinet away from oxidizers and ignition sources.",
    wasteStream: "acid_waste",
  },
  {
    id: "sodium-hydroxide",
    name: "Sodium hydroxide (pellets)",
    formula: "NaOH",
    group: "base",
    hazard: "Causes severe skin burns and eye damage; harmful to aquatic life.",
    sdsNote: "Dissolves exothermically in water. Store in a base cabinet away from acids.",
    wasteStream: "base_waste",
  },
  {
    id: "ammonia-solution",
    name: "Ammonia solution (28%)",
    formula: "NH4OH",
    group: "base",
    hazard: "Causes severe skin burns and eye damage; harmful if inhaled.",
    sdsNote: "Never mix with bleach: toxic chloramine vapours form. Store in a base cabinet.",
    wasteStream: "base_waste",
  },
  {
    id: "bleach",
    name: "Bleach (sodium hypochlorite, 12%)",
    formula: "NaClO",
    group: "bleach",
    hazard: "Causes skin and eye irritation; releases toxic chlorine with acids.",
    sdsNote: "Never mix with acids or ammonia. Store separately from acids, ammonia and oxidizers.",
    wasteStream: "oxidizer_waste",
  },
  {
    id: "sodium-metal",
    name: "Sodium metal (oil-covered)",
    formula: "Na",
    group: "water_reactant",
    hazard: "Reacts violently with water, alcohols and acids, releasing flammable hydrogen.",
    sdsNote: "Keep under mineral oil in a sealed container on a dry shelf, away from all liquids.",
    wasteStream: "none",
  },
  {
    id: "copper-sulfate",
    name: "Copper(II) sulfate pentahydrate",
    formula: "CuSO4.5H2O",
    group: "heavy_metal",
    hazard: "Harmful if swallowed; causes serious eye irritation; very toxic to aquatic life.",
    sdsNote: "Store in a closed labelled container. Collect solutions as heavy-metal waste.",
    wasteStream: "heavy_metal_solutions",
  },
  {
    id: "sodium-bicarbonate",
    name: "Sodium bicarbonate",
    formula: "NaHCO3",
    group: "low_hazard",
    hazard: "Low hazard in normal use; may cause eye or respiratory irritation as dust.",
    sdsNote: "Store on a general shelf, separate from acids and oxidizers.",
    wasteStream: "none",
  },
];

export const CHEMICAL_PRESETS = [
  {
    id: "makerspace-starter",
    name: "Makerspace starter bench",
    description: "Six common cleaners and solvents with several real conflicts.",
    chemicalIds: ["acetone", "isopropanol", "hydrochloric-acid", "sodium-hydroxide", "bleach", "hydrogen-peroxide"],
  },
  {
    id: "chlorine-hazard",
    name: "Bleach + acid + ammonia",
    description: "The two classic cleaning-product gas hazards, plus acid-base neutralization.",
    chemicalIds: ["bleach", "hydrochloric-acid", "ammonia-solution"],
  },
  {
    id: "solvent-shelf",
    name: "Solvent shelf",
    description: "Flammables, a chlorinated solvent and a strong oxidizer.",
    chemicalIds: ["acetone", "hexane", "dichloromethane", "nitric-acid"],
  },
];

export class ChemicalData {
  /**
   * Find one catalog chemical by id.
   *
   * :param id: The chemical id.
   * :return: The catalog entry, or undefined.
   */
  static find(id) {
    return CHEMICALS.find((chemical) => chemical.id === id);
  }

  /**
   * Return a catalog chemical with its display labels filled in.
   *
   * :param id: The chemical id.
   * :return: A plain copy for the page, agent state or receipts.
   */
  static describe(id) {
    const chemical = ChemicalData.find(id);
    if (!chemical) {
      return null;
    }
    const group = STORAGE_GROUPS[chemical.group];
    return {
      ...chemical,
      groupLabel: group.label,
      zoneName: group.zoneName,
      wasteStreamLabel: WASTE_STREAMS[chemical.wasteStream] || WASTE_STREAMS.none,
    };
  }

  /**
   * List every catalog chemical, described.
   *
   * :return: The catalog as plain objects.
   */
  static catalog() {
    return CHEMICALS.map((chemical) => ChemicalData.describe(chemical.id));
  }

  /**
   * List every chemical id, for action schemas.
   *
   * :return: The ids.
   */
  static catalogIds() {
    return CHEMICALS.map((chemical) => chemical.id);
  }

  /**
   * Find a sample bench by id.
   *
   * :param id: The preset id.
   * :return: The preset, or undefined.
   */
  static findPreset(id) {
    return CHEMICAL_PRESETS.find((preset) => preset.id === id);
  }

  /**
   * List the sample benches as plain copies.
   *
   * :return: The presets.
   */
  static presets() {
    return CHEMICAL_PRESETS.map((preset) => ({
      id: preset.id,
      name: preset.name,
      description: preset.description,
      chemicalIds: [...preset.chemicalIds],
    }));
  }

  /**
   * List every preset id, for action schemas.
   *
   * :return: The ids.
   */
  static presetIds() {
    return CHEMICAL_PRESETS.map((preset) => preset.id);
  }
}
