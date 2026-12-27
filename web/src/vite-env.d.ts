/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" turns on sample mode in `vite` dev; ignored by `vite build` (see main.tsx) */
  readonly VITE_SAMPLE?: string;
  /** how many sample reels to draw; default 60 */
  readonly VITE_SAMPLE_SIZE?: string;
}
