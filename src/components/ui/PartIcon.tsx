import type { PartKind } from "../../types/pc";

const paths: Record<PartKind, string> = {
  case: "M5 3h14v18H5z M8 6h8 M8 9h8 M10 17h4",
  board: "M4 3h16v18H4z M8 7h6v6H8z M17 6v9 M7 17h10",
  cpu: "M6 6h12v12H6z M9 9h6v6H9z M9 2v4 M15 2v4 M9 18v4 M15 18v4 M2 9h4 M2 15h4 M18 9h4 M18 15h4",
  gpu: "M3 6h18v12H3z M3 18v3 M7 18v2 M10 18v2 M15 18v2 M9 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M16 10h2 M16 14h2",
  ram: "M3 7h18v10H3z M6 10v4 M10 10v4 M14 10v4 M18 10v4 M6 17v3 M10 17v3 M14 17v3 M18 17v3",
  cooler: "M5 4h14v16H5z M8 7h8 M8 10h8 M8 13h8 M8 16h8 M9 20v2 M15 20v2",
  fan: "M3 3h18v18H3z M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14 M12 9v6 M9 12h6",
  psu: "M3 5h18v14H3z M8 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M16 9h2 M16 12h2 M16 15h2",
  ssd: "M5 3h14v18H5z M8 7h8 M8 10h8 M9 18h6",
  hdd: "M4 3h16v18H4z M12 6a5 5 0 1 0 0 10a5 5 0 1 0 0-10 M12 11l5 7",
  nvme: "M3 8h18v8H3z M6 10v4 M10 10v4 M14 10v4 M18 8v8",
  cables: "M6 3v5h5V3 M8.5 8v6a4 4 0 0 0 8 0v-3 M14 8h5v3h-5z",
};
export default function PartIcon({ kind }: { kind: PartKind }) {
  return (
    <svg
      className="part-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[kind]} />
    </svg>
  );
}
