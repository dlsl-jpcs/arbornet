import type { ReactNode } from "react";
import { SidePanelsLayout } from "@/components/layout/SidePanelsLayout";
import { PostsRail } from "./PostsRail";

export function PostsLayout({ children }: { children: ReactNode }) {
  return <SidePanelsLayout rail={<PostsRail />}>{children}</SidePanelsLayout>;
}
