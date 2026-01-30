/**
 * Stub types when node_modules isn't installed.
 * Run "npm install" to use real React types from @types/react.
 */
declare module 'react' {
  export default unknown
  export function useState<T>(initial: T): [T, (v: T | ((prev: T) => T)) => void]
  export function useEffect(effect: () => void | (() => void), deps?: unknown[]): void
  export function useRef<T>(initial: T | null): { current: T | null }
  export type FC<P = object> = (props: P) => JSX.Element | null
  export interface ReactElement {}
  export namespace JSX {
    interface Element {}
    interface IntrinsicElements {
      [elemName: string]: Record<string, unknown>
    }
  }
}

declare module 'react/jsx-runtime' {
  export const jsx: (type: unknown, props: object, key?: string) => unknown
  export const jsxs: (type: unknown, props: object, key?: string) => unknown
  export const Fragment: unknown
}

declare module 'react-router-dom' {
  import type { JSX } from 'react'
  export function Link(props: { to: string; className?: string; children?: unknown }): JSX.Element
  export function useNavigate(): (to: string) => void
}
