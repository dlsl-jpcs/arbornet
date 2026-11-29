import type { Metadata } from "next";
import { StubPage } from "@/components/layout/StubPage";

export const metadata: Metadata = { title: "Search by description — ArborNet" };

export default function DescribePage() {
  return (
    <StubPage title="Search by description">
      <p className="max-w-xl text-muted">
        Describe what you saw — colour, size, where you found it — and we&rsquo;ll suggest species. This page is still being built.
      </p>
    </StubPage>
  );
}
