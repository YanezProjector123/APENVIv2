/// <reference types="vite/client" />
/// <reference types="react" />
/// <reference types="react-dom" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Fallback when node_modules/@types/react isn't loaded (run: npm install)
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: unknown
  }
}
