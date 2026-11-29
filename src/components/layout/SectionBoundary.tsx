"use client";

import { Component, type ReactNode } from "react";

type Props = { name: string; children: ReactNode };

/** Keeps one failing section (e.g. an API that's down) from taking out the whole page. */
export class SectionBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="status" className="container-site py-16 text-center text-muted">
        {this.props.name} couldn’t load right now.
      </div>
    );
  }
}
