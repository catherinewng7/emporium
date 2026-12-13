import '@$$emscript'
export const $U = $declare('INTERFACE')

export interface $I {
    /**
     * Runs one full-duplex transaction, with chip-select active throughout, and returns when done.
     * The longer buffer sets the length: extra received bytes are dropped, extra sent bytes are 0xFF.
     * Both buffers must be in RAM.
     */
    transfer(tx: frame_t<u8>, rx: frame_t<u8>): void
}
