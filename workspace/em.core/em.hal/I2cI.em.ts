import '@$$emscript'
export const $U = $declare('INTERFACE')

// 7-bit addr; non-empty buffers in RAM; false on NACK, timeout, or early STOP
export interface $I {
    read(addr: u8, rx: frame_t<u8>): bool_t
    write(addr: u8, tx: frame_t<u8>): bool_t
    // repeated START between tx and rx
    writeRead(addr: u8, tx: frame_t<u8>, rx: frame_t<u8>): bool_t
}
