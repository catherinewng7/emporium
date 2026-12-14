import '@$$emscript'
export const $U = $declare('INTERFACE')

export interface $I {
    // full-duplex; buffers in RAM; shorter tx padded with 0xFF, excess rx dropped
    transfer(tx: frame_t<u8>, rx: frame_t<u8>): void
}
