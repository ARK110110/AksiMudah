"use client";

import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-olive/30 bg-surface p-5 text-sm text-carbon">
          Komponen gagal dirender. Muat ulang bagian ini untuk mencoba lagi.
        </div>
      );
    }
    return this.props.children;
  }
}
