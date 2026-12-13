import '@$$emscript'
export const $U = $declare('INTERFACE')

/** Called from interrupt context, once per received byte */
export type Handler = cb_t<[u8]>

export interface $I {
    disable(): void
    enable(handler: Handler): void
}
