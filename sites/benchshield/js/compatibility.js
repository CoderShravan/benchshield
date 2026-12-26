// Deterministic chemical-compatibility and storage-plan engine.
//
// This module has no DOM and no model calls, so the page, the action bridge and the
// Node tests all run the same rules. The rules encode well-established segregation
// guidance for the small BenchShield catalog; they are a teaching aid, not a complete
// chemical safety assessment.

import { ChemicalData, SOURCES, STORAGE_GROUPS } from "./chemical-data.js";

// Pairwise rules. A side is either a storage group or one exact chemical.
// The engine checks each rule in both directions, prefers "danger" over "caution",
// and reports one finding per chemical pair.
export const RULES = [
  {
    code: "bleach-acid",
    a: { group: "bleach" },
    b: { group: "acid" },
    level: "danger",
    title: "Toxic chlorine gas",
    guidance:
      "Mixing hypochlorite bleach with an acid releases chlorine gas. Store them apart and never combine their waste.",
    sourceIds: ["cameo", "niosh-npg"],
  },
  {
    code: "bleach-ammonia",
    a: { chemical: "bleach" },
    b: { chemical: "ammonia-solution" },
    level: "danger",
    title: "Toxic chloramine vapours",
    guidance:
      "Bleach reacts with ammonia solution to release chloramine and other toxic gases. Keep the containers closed and physically separate.",
    sourceIds: ["cameo", "niosh-npg"],
  },
  {
    code: "oxidizer-flammable",
    a: { group: "oxidizer" },
    b: { group: "flammable" },
    level: "danger",
    title: "Fire or explosion with oxidizers",
    guidance:
      "Strong oxidizers react violently with flammable solvents. Store oxidizers in their own cabinet, away from organic solvents and ignition sources.",
    sourceIds: ["cameo", "osha-hazcom"],
  },
  {
    code: "oxidizer-halogenated",
    a: { group: "oxidizer" },
    b: { group: "halogenated" },
    level: "danger",
    title: "Oxidizer with chlorinated solvent",
    guidance:
      "Strong oxidizers can react violently with chlorinated solvents such as dichloromethane or chloroform. Use separate cabinets.",
    sourceIds: ["cameo", "osha-hazcom"],
  },
  {
    code: "acid-base",
    a: { group: "acid" },
    b: { group: "base" },
    level: "danger",
    title: "Violent neutralization and splashing",
    guidance:
      "Mixing acids and bases releases heat quickly and can boil or splash. Store acids and bases in separate cabinets.",
    sourceIds: ["cameo", "osha-hazcom"],
  },
  {
    code: "nitric-hydrochloric",
    a: { chemical: "nitric-acid" },
    b: { chemical: "hydrochloric-acid" },
    level: "caution",
    title: "Nitric and hydrochloric acid together",
    guidance:
      "Concentrated nitric and hydrochloric acids can form chlorine and aqua regia. Never combine them; store acids by group and use secondary containment.",
    sourceIds: ["cameo"],
  },
  {
    code: "acid-flammable",
    a: { group: "acid" },
    b: { group: "flammable" },
    level: "caution",
    title: "Segregate acids from flammable solvents",
    guidance:
      "Keep mineral acids and flammable solvents in separate cabinets so spills and acid fumes cannot meet solvents.",
    sourceIds: ["osha-hazcom"],
  },
  {
    code: "flammable-halogenated",
    a: { group: "flammable" },
    b: { group: "halogenated" },
    level: "caution",
    title: "Segregate solvent families",
    guidance:
      "Store halogenated solvents apart from flammable solvents, and collect them in separate waste streams.",
    sourceIds: ["osha-hazcom"],
  },
  {
    code: "water-reactant-acid",
    a: { group: "water_reactant" },
    b: { group: "acid" },
    level: "danger",
    title: "Water-reactive metal with acid",
    guidance:
      "Acids react violently with water-reactive metals such as sodium, releasing flammable hydrogen gas. Keep them in separate zones.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-base",
    a: { group: "water_reactant" },
    b: { group: "base" },
    level: "danger",
    title: "Water-reactive metal with aqueous base",
    guidance:
      "Base solutions contain water and react violently with water-reactive metals. Store the metal dry and separate.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-oxidizer",
    a: { group: "water_reactant" },
    b: { group: "oxidizer" },
    level: "danger",
    title: "Water-reactive metal with oxidizer",
    guidance:
      "Oxidizers can react violently with water-reactive metals, especially with any trace of moisture. Keep them apart.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-bleach",
    a: { group: "water_reactant" },
    b: { group: "bleach" },
    level: "danger",
    title: "Water-reactive metal with bleach",
    guidance:
      "Bleach is an aqueous solution and reacts violently with water-reactive metals. Store them in separate zones.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-alcohol",
    a: { group: "water_reactant" },
    b: { chemical: "isopropanol" },
    level: "danger",
    title: "Water-reactive metal with alcohol",
    guidance:
      "Sodium metal reacts with alcohols such as isopropanol, releasing flammable hydrogen gas. Keep them apart.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-ethanol",
    a: { group: "water_reactant" },
    b: { chemical: "ethanol" },
    level: "danger",
    title: "Water-reactive metal with alcohol",
    guidance:
      "Sodium metal reacts with ethanol, releasing flammable hydrogen gas. Keep them apart.",
    sourceIds: ["cameo"],
  },
  {
    code: "water-reactant-solvent",
    a: { group: "water_reactant" },
    b: { group: "flammable" },
    level: "caution",
    title: "Keep water-reactive metals away from liquids",
    guidance:
      "Store water-reactive metals on a dry shelf away from every liquid. Check the SDS before letting any solvent near them.",
    sourceIds: ["cameo", "osha-hazcom"],
  },
  {
    code: "water-reactant-halogenated",
    a: { group: "water_reactant" },
    b: { group: "halogenated" },
    level: "danger",
    title: "Water-reactive metal with chlorinated solvent",
    guidance:
      "Sodium and other water-reactive metals can react violently with chlorinated solvents. Keep them on separate shelves.",
    sourceIds: ["cameo"],
  },
];

const LEVEL_RANK = { danger: 2, caution: 1 };

export class Compatibility {
  /**
   * Check whether one rule side matches a chemical.
   *
   * :param side: The rule side, with group or chemical.
   * :param chemical: The catalog chemical.
   * :return: True when it matches.
   */
  static matches(side, chemical) {
    if (side.chemical) {
      return chemical.id === side.chemical;
    }
    return chemical.group === side.group;
  }

  /**
   * Find the strongest rule that flags two chemicals, or null when none does.
   *
   * :param a: The first catalog chemical.
   * :param b: The second catalog chemical.
   * :return: The matching rule, or null.
   */
  static ruleFor(a, b) {
    let best = null;
    for (const rule of RULES) {
      const forward = Compatibility.matches(rule.a, a) && Compatibility.matches(rule.b, b);
      const reverse = Compatibility.matches(rule.a, b) && Compatibility.matches(rule.b, a);
      if (!forward && !reverse) {
        continue;
      }
      if (best === null || LEVEL_RANK[rule.level] > LEVEL_RANK[best.level]) {
        best = rule;
      }
    }
    return best;
  }

  /**
   * Analyze a set of chemicals: flagged pairs, counts and a storage plan.
   *
   * :param chemicalIds: Catalog chemical ids. Unknown ids return ok false.
   * :return: {ok: true, chemicalIds, chemicals, pairs, counts, zones, sources} or
   *   {ok: false, reason}.
   */
  static analyze(chemicalIds) {
    if (!Array.isArray(chemicalIds)) {
      return { ok: false, reason: "chemicalIds must be a list of chemical ids." };
    }
    const unique = [];
    for (const id of chemicalIds) {
      if (typeof id !== "string" || !ChemicalData.find(id)) {
        return { ok: false, reason: `Unknown chemical id: ${String(id)}.` };
      }
      if (!unique.includes(id)) {
        unique.push(id);
      }
    }
    const chemicals = unique.map((id) => ChemicalData.describe(id));
    const pairs = [];
    for (let i = 0; i < chemicals.length; i += 1) {
      for (let j = i + 1; j < chemicals.length; j += 1) {
        const rule = Compatibility.ruleFor(chemicals[i], chemicals[j]);
        if (!rule) {
          continue;
        }
        pairs.push({
          a: { id: chemicals[i].id, name: chemicals[i].name, group: chemicals[i].group },
          b: { id: chemicals[j].id, name: chemicals[j].name, group: chemicals[j].group },
          level: rule.level,
          code: rule.code,
          title: rule.title,
          guidance: rule.guidance,
          sourceIds: rule.sourceIds,
        });
      }
    }
    pairs.sort((left, right) => {
      const byLevel = LEVEL_RANK[right.level] - LEVEL_RANK[left.level];
      if (byLevel !== 0) {
        return byLevel;
      }
      return `${left.a.name} ${left.b.name}`.localeCompare(`${right.a.name} ${right.b.name}`);
    });
    const zones = Compatibility.zonesFor(chemicals);
    const danger = pairs.filter((pair) => pair.level === "danger").length;
    return {
      ok: true,
      chemicalIds: unique,
      chemicals,
      pairs,
      counts: {
        chemicals: chemicals.length,
        pairsChecked: (chemicals.length * (chemicals.length - 1)) / 2,
        flaggedPairs: pairs.length,
        danger,
        caution: pairs.length - danger,
      },
      zones,
      sources: SOURCES.map((source) => ({ ...source })),
    };
  }

  /**
   * Group chemicals into their storage zones, in a stable display order.
   *
   * :param chemicals: Described catalog chemicals.
   * :return: The non-empty zones with their chemicals.
   */
  static zonesFor(chemicals) {
    const order = Object.keys(STORAGE_GROUPS);
    const zones = [];
    for (const groupId of order) {
      const group = STORAGE_GROUPS[groupId];
      const inZone = chemicals.filter((chemical) => chemical.group === groupId);
      if (inZone.length === 0) {
        continue;
      }
      zones.push({
        id: group.zone,
        group: groupId,
        name: group.zoneName,
        label: group.label,
        sign: group.sign,
        tone: group.tone,
        guidance: group.guidance,
        chemicalIds: inZone.map((chemical) => chemical.id),
        chemicalNames: inZone.map((chemical) => chemical.name),
      });
    }
    return zones;
  }

  /**
   * Summarize the waste streams represented on a bench, for a pickup request.
   *
   * :param chemicals: Described catalog chemicals.
   * :return: Streams with the chemicals that belong to each and the unaccepted list.
   */
  static wasteSummary(chemicals) {
    const byStream = new Map();
    const notAccepted = [];
    for (const chemical of chemicals) {
      if (!chemical.wasteStream || chemical.wasteStream === "none") {
        notAccepted.push({ id: chemical.id, name: chemical.name });
        continue;
      }
      if (!byStream.has(chemical.wasteStream)) {
        byStream.set(chemical.wasteStream, {
          streamId: chemical.wasteStream,
          streamLabel: chemical.wasteStreamLabel,
          chemicals: [],
        });
      }
      byStream.get(chemical.wasteStream).chemicals.push({ id: chemical.id, name: chemical.name });
    }
    return {
      streams: [...byStream.values()],
      notAccepted,
    };
  }
}
