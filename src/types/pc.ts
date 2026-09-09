export type Vec3 = [number, number, number];
export type Transform = { position: Vec3; rotation: Vec3; scale: Vec3 };
export type Category =
  | "Case"
  | "Motherboard"
  | "CPU"
  | "GPU"
  | "RAM"
  | "CPU cooler"
  | "Case fans"
  | "PSU"
  | "Storage"
  | "Cables";
export type PartKind =
  | "case"
  | "board"
  | "cpu"
  | "gpu"
  | "ram"
  | "cooler"
  | "fan"
  | "psu"
  | "ssd"
  | "hdd"
  | "nvme"
  | "cables";
export interface PCComponent {
  id: string;
  name: string;
  category: Category;
  kind: PartKind;
  assembled: Transform;
  exploded: Transform;
  dimensions: Vec3;
  color: string;
  /** Optional scene-space inspection direction; normalized by the camera. */
  focusDirection?: Vec3;
  metadata: {
    description: string;
    specifications: Record<string, string>;
    manufacturer?: string;
    model?: string;
    compatibility?: Record<string, string | string[]>;
  };
  asset?: { path: string; scale?: number; offset?: Vec3 };
}
export interface BuildPreset {
  id: string;
  name: string;
  componentIds: string[];
}
