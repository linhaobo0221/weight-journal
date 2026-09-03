/** Minimal test-host surface of the already installed react-dom; never imported by the App. */
declare module 'react-dom/client' {
  import type { ReactNode } from 'react';

  export function createRoot(container: HTMLElement | DocumentFragment): {
    render(children: ReactNode): void;
    unmount(): void;
  };
}
