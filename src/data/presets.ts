import type { BuildPreset } from "../types/build";
import { emptyBuild, install } from "../lib/build";
export const presets: BuildPreset[] = [
  {
    id: "empty",
    name: "Empty first case",
    selectedCaseId: "ms01",
    installations: [],
    unassigned: [],
  },
  {
    id: "current",
    name: "My Current PC",
    selectedCaseId: "ms01",
    installations: [
      {
        id: "motherboard",
        componentId: "b450mhp",
        parentComponentId: "case",
        mountAnchorId: "board",
      },
      {
        id: "cpu",
        componentId: "4750g",
        parentComponentId: "motherboard",
        mountAnchorId: "cpu",
      },
      {
        id: "ram-a",
        componentId: "delta-16",
        parentComponentId: "motherboard",
        mountAnchorId: "dimm-a",
      },
      {
        id: "gpu",
        componentId: "9060xt",
        parentComponentId: "motherboard",
        mountAnchorId: "pcie-x16",
      },
      {
        id: "psu",
        componentId: "gm750",
        parentComponentId: "case",
        mountAnchorId: "psu",
      },
      {
        id: "ssd-os",
        componentId: "kingston-128",
        parentComponentId: "case",
        mountAnchorId: "ssd-1",
      },
      {
        id: "ssd-data",
        componentId: "fanxiang-1tb",
        parentComponentId: "case",
        mountAnchorId: "ssd-2",
      },
      {
        id: "cooler",
        componentId: "tower-dual",
        parentComponentId: "cpu",
        mountAnchorId: "cooler",
      },
    ],
    unassigned: Array.from({ length: 6 }, (_, i) => ({
      id: `current-fan-${i + 1}`,
      componentId: i < 2 ? "prism-120" : "fan-unconfirmed",
      note:
        i < 2
          ? "120mm confirmed; real position unconfirmed"
          : "Size and real position unconfirmed",
    })),
  },
];
export function loadPreset(id: string) {
  const preset = presets.find((p) => p.id === id);
  if (!preset) throw Error("Unknown preset");
  let build = emptyBuild(preset.selectedCaseId);
  for (const i of preset.installations)
    build = install(
      build,
      i.componentId,
      `${i.parentComponentId}:${i.mountAnchorId}`,
      undefined,
      i.id,
    );
  return {
    ...build,
    configuration: preset.name,
    unassigned: preset.unassigned.map((i) => ({ ...i })),
  };
}
