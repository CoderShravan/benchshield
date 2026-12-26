// Public waste-stream data for the Harbor EHS Pickup demo partner.
// Demo data only: it models a small makerspace pickup desk, not a real disposal service.

export const MAX_LITRES_PER_CONTAINER = 4;
export const MAX_CONTAINERS = 12;
export const LIMITS = { maxContainers: MAX_CONTAINERS, maxLitresPerContainer: MAX_LITRES_PER_CONTAINER };

export const STREAMS = [
  {
    id: "nonhalogenated_solvents",
    name: "Non-halogenated solvent waste",
    examples: "Acetone, isopropanol, ethanol, hexane, toluene",
    containerRule: "Original or labelled solvent container, closed lid, no acids or water added.",
    notes: "Keep separate from halogenated solvents, acids and oxidizers.",
  },
  {
    id: "halogenated_solvents",
    name: "Halogenated solvent waste",
    examples: "Dichloromethane, chloroform",
    containerRule: "Compatible closed container, labelled with the solvent name.",
    notes: "Never combine with non-halogenated solvents, oxidizers or water-reactive metals.",
  },
  {
    id: "acid_waste",
    name: "Acid waste",
    examples: "Hydrochloric acid, sulfuric acid, acetic acid (the lab will decide on dilution)",
    containerRule: "Acid-resistant closed container with secondary containment; leave headspace.",
    notes: "No nitric acid, peroxide, bleach or bases. Never mix oxidizers into acid waste.",
  },
  {
    id: "oxidizer_waste",
    name: "Oxidizing waste",
    examples: "Nitric acid, hydrogen peroxide, permanganate solutions, hypochlorite bleach",
    containerRule: "Vent-cap compatible container, labelled with the oxidizer name and concentration.",
    notes: "Keep away from acids, ammonia, organic solvents and combustibles.",
  },
  {
    id: "base_waste",
    name: "Base / caustic waste",
    examples: "Sodium hydroxide solutions, ammonia solution",
    containerRule: "Corrosion-resistant closed container with secondary containment.",
    notes: "No concentrated acids. Never combine ammonia with bleach.",
  },
  {
    id: "heavy_metal_solutions",
    name: "Heavy-metal solutions",
    examples: "Copper, nickel, lead or cadmium salt solutions",
    containerRule: "Closed labelled container; write the metal name and concentration.",
    notes: "Keep separate from acids, bases and solvents.",
  },
];

export const STREAM_NOT_ACCEPTED = {
  id: "none",
  name: "Not accepted in the standard pickup",
  notes: "Water-reactive metals and unknown chemicals need a separate EHS assessment; contact the EHS office directly.",
};

export const DEMO_TERMS = [
  "This is a demo pickup request. No container is collected and no fee is charged.",
  "Bring only the streams, container count and total litres listed on the summary.",
  "The visitor types their own name, email and room in this window; those details are never returned to the calling site's assistant.",
  "A pickup request does not make an unknown chemical acceptable: do not add mystery containers to the load.",
];

export const SOURCES = [
  {
    id: "osha-hazcom",
    title: "OSHA Hazard Communication Standard",
    url: "https://www.osha.gov/hazcom",
    note: "Hazard classes, labels and SDS basics behind the stream groupings.",
  },
  {
    id: "cameo",
    title: "NOAA CAMEO Chemicals",
    url: "https://cameochemicals.noaa.gov/",
    note: "Reactivity and mixing guidance behind the keep-separate notes.",
  },
];

export class WasteData {
  /**
   * Find one accepted stream by id.
   *
   * :param id: The stream id.
   * :return: The stream, or undefined.
   */
  static find(id) {
    return STREAMS.find((stream) => stream.id === id);
  }

  /**
   * List every accepted stream id, for action schemas.
   *
   * :return: The ids.
   */
  static streamIds() {
    return STREAMS.map((stream) => stream.id);
  }

  /**
   * Describe every accepted stream as a plain copy.
   *
   * :return: The streams.
   */
  static list() {
    return STREAMS.map((stream) => ({ ...stream }));
  }
}
