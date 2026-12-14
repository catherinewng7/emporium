import '@$$emscript'
export const $U = $declare('INTERFACE')

/**
 * Each function runs one whole transaction, from START to STOP, and returns when done.
 * The result is false if nothing answered at addr, the device refused a byte, or the bus is stuck.
 * addr is the 7-bit address, without the read/write bit. Buffers must be in RAM and not empty.
 */
export interface $I {
    read(addr: u8, rx: frame_t<u8>): bool_t
    write(addr: u8, tx: frame_t<u8>): bool_t
    /** Writes tx, then reads rx after a repeated START: the usual way to read a sensor's register */
    writeRead(addr: u8, tx: frame_t<u8>, rx: frame_t<u8>): bool_t
}
