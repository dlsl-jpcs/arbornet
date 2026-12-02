import type { Endemicity, IucnStatus } from "@/data/types";

export const IUCN_STATUSES: IucnStatus[] = [
  "Not Evaluated",
  "Data Deficient",
  "Least Concern",
  "Near Threatened",
  "Vulnerable",
  "Endangered",
  "Critically Endangered",
  "Extinct",
];

export const ENDEMICITY: Endemicity[] = ["Native", "Endemic", "Exotic"];
