import ms01 from "./ms01-case.json";
import type { CaseDefinition } from "../types/build";
// Every future case supplies its own complete coordinate map and constraints.
export const cases: Record<string, CaseDefinition> = {
  ms01: ms01 as CaseDefinition,
};
