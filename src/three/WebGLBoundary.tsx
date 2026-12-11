import { Component, type ReactNode } from 'react';

/** If WebGL fails (context lost, driver blocklist, shader error) the page falls back instead of going blank. */
export class WebGLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[3d] falling back to static scene:', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
