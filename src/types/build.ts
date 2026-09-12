import type { PCComponent, Vec3 } from "./pc";

export type MountType =
  | "board"
  | "cpu"
  | "cooler"
  | "dimm"
  | "pcie"
  | "m2"
  | "psu"
  | "fan"
  | "sata"
  | "radiator"
  | "expansion"
  | "routing";
export interface MountAnchor {
  id: string;
  label: string;
  type: MountType;
  position: Vec3;
  rotation: Vec3;
  withdraw: Vec3;
  formats: string[];
  confidence?: string;
  relatedAnchors?: string[];
  maxLengthMm?: number;
}
export interface ComponentDefinition {
  id: string;
  name: string;
  category: PCComponent["category"];
  kind: PCComponent["kind"];
  asset: NonNullable<PCComponent["asset"]>;
  color: string;
  metadata: PCComponent["metadata"];
  modelNote: string;
  mountType: MountType;
  format: string;
  lengthMm?: number;
  adjustment: { position: Vec3; rotation: Vec3 };
  anchors: MountAnchor[];
}
export interface CaseDefinition {
  id: string;
  name: string;
  category: string;
  dimensions: { millimeters: Vec3 | null; confidence: string };
  motherboardSupport: string[];
  clearances: {
    gpuLengthMm: number | null;
    coolerHeightMm: number | null;
    psuLengthMm: number | null;
  };
  assetPath: string;
  anchors: MountAnchor[];
  metadata: { reference: string; model: string; notes: string };
}
export interface BuildInstallation {
  id: string;
  componentId: string;
  parentComponentId: string;
  mountAnchorId: string;
  inventoryId?: string;
}
export interface InventoryItem {
  id: string;
  componentId: string;
  note: string;
}
export interface BuildState {
  selectedCaseId: string;
  configuration: string;
  installations: BuildInstallation[];
  unassigned: InventoryItem[];
}
export interface BuildPreset {
  id: string;
  name: string;
  selectedCaseId: string;
  installations: BuildInstallation[];
  unassigned: InventoryItem[];
}
export interface AvailableAnchor extends MountAnchor {
  ownerId: string;
  key: string;
}
