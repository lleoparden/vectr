type MemorySample = {
  privateBytes: number
  workingSetBytes: number
}

/** Payload transferred to the main process for a recorded benchmark run. */
type BenchmarkPayload = {
  record: {
    schemaVersion: number
    fixtureVersion: number
    reportKind: string
    capturedAt: string
    renderer: { backend: string; wasmBytes: number; webglAvailable: boolean; fontLoaded: boolean }
    environment: Record<string, unknown>
    scenarios: unknown[]
    notes: string[]
  }
  memory: MemorySample
}

declare global {
  interface Window {
    vectrBenchmark: {
      reportResult: (payload: BenchmarkPayload) => Promise<unknown>
      getMemory: () => Promise<MemorySample>
    }
    /** File bridge (issues #17 and #19); absent in a plain browser build. */
    vectrFiles?: {
      openImage: () => Promise<{
        name: string
        mimeType: string
        byteLength: number
        bytes: Uint8Array
        sourcePath: string
      } | null>
      openProject: () => Promise<
        | { ok: true; canceled: true }
        | {
            ok: true
            canceled: false
            directory: string
            manifest: string
            assets: Array<{ id: string; mimeType: string; bytes: Uint8Array }>
          }
        | { ok: false; code: string; message: string }
      >
      saveProject: (payload: {
        directory?: string | null
        askForPath?: boolean
        suggestedName?: string
        manifest: string
        assets: Array<{ id: string; mimeType: string; bytes: Uint8Array }>
        usedAssetIds: string[]
      }) => Promise<
        | { ok: true; canceled: true }
        | {
            ok: true
            canceled: false
            directory: string
            writtenAssets: number
            reusedAssets: number
            prunedAssets: number
          }
        | { ok: false; code: string; message: string }
      >
      exportFile: (payload: {
        suggestedName?: string
        content?: string
        /** Raw bytes for a raster export; the extension must be png or jpg. */
        bytes?: Uint8Array
        /** Export format extension and dialog label; SVG when omitted. */
        extension?: string
        filterName?: string
        /** Gzip the written bytes; used for SVGZ. */
        gzip?: boolean
        /** Automated runs only; the UI omits it so the dialog appears. */
        path?: string
      }) => Promise<
        | { ok: true; canceled: true }
        | { ok: true; canceled: false; path: string }
        | { ok: false; code: string; message: string }
      >
      /** React export (Phase 10.2): the TSX plus the image assets it references. */
      exportReact: (payload: {
        suggestedName?: string
        content: string
        assets: Array<{ fileName: string; bytes: Uint8Array }>
        /** Automated runs only; the UI omits it so the dialog appears. */
        path?: string
      }) => Promise<
        | { ok: true; canceled: true }
        | {
            ok: true
            canceled: false
            path: string
            assets: Array<{ fileName: string; path: string; byteLength: number }>
          }
        | { ok: false; code: string; message: string }
      >
      readTextAt: (filePath: string) => Promise<{ ok: true; content: string } | { ok: false; code: string; message: string }>
      importSvg: (payload?: { path?: string }) => Promise<
        | { ok: true; canceled: true }
        | { ok: true; canceled: false; name: string; text: string }
        | { ok: false; code: string; message: string }
      >
      importPdf: (payload?: { path?: string }) => Promise<
        | { ok: true; canceled: true }
        | { ok: true; canceled: false; name: string; text: string }
        | { ok: false; code: string; message: string }
      >
      importAi: (payload?: { path?: string }) => Promise<
        | { ok: true; canceled: true }
        | { ok: true; canceled: false; name: string; text: string }
        | { ok: false; code: string; message: string }
      >
      defaultDirectory: () => Promise<string>
      /** Automated runs only: read a project by path instead of through the dialog. */
      openProjectAt: (directory: string) => Promise<
        | {
            ok: true
            canceled: false
            directory: string
            manifest: string
            assets: Array<{ id: string; mimeType: string; bytes: Uint8Array }>
          }
        | { ok: false; code: string; message: string }
      >
      /** Automated runs only: a scratch directory under user data. */
      scratchDirectory: () => Promise<string>
      writeRecovery: (snapshot: {
        savedAt: string
        documentName: string
        directory: string | null
        savedRevision: number
        manifest: string
        assets: Array<{ id: string; mimeType: string; bytes: Uint8Array }>
      }) => Promise<{ ok: boolean; code?: string; message?: string }>
      readRecovery: () => Promise<{
        ok: boolean
        /** True when the previous session ended without an orderly quit. */
        uncleanExit?: boolean
        snapshot?: {
          savedAt: string
          documentName: string
          directory: string | null
          savedRevision: number
          manifest: string
          assets: Array<{ id: string; mimeType: string; bytes: Uint8Array }>
        } | null
      }>
      clearRecovery: () => Promise<{ ok: boolean }>
      allowClose: () => Promise<{ ok: boolean }>
      /** Automated platform runs: exit after the smoke reports with pass/fail status. */
      finishSmoke: (passed: boolean, reports: Array<{ passed: boolean }>) => void
      onBeforeClose: (handler: () => void) => void
    }
  }
}

export {}
