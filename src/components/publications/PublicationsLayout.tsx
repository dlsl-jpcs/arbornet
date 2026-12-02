import type { ReactNode } from "react";
import { SidePanelsLayout } from "@/components/layout/SidePanelsLayout";
import { PublicationsRail } from "./PublicationsRail";

export function PublicationsLayout({ children }: { children: ReactNode }) {
  return <SidePanelsLayout rail={<PublicationsRail />}>{children}</SidePanelsLayout>;
}
