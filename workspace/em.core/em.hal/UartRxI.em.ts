import '@$$emscript'
export const $U = $declare('INTERFACE')

// called from interrupt, once per byte
export type Handler = cb_t<[u8]>

export interface $I {
    disable(): void
    enable(handler: Handler): void
}
