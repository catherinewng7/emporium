import '@$$emscript'
export const $U = $declare('MODULE')

// EVAL-AD5941: D13 -> P2.01, D11 -> P2.02, D12 -> P2.04, D10 -> P2.05, 3.3V -> VDDIO, AGND -> GND
// Board Configurator: VDDIO 3.3 V, external memory off (shares these pins)

import * as BoardC from '@$distro/BoardC.em'
import * as Common from '@em.mcu/Common.em'

export const Spi = $delegate(BoardC.FlashSpi)

const ADIID_VALUE = 0x4144
const CMD_READREG = 0x6D
const CMD_SETADDR = 0x20
const REG_ADIID = 0x0400
const REG_CHIPID = 0x0404

// $len of 2..4 breaks static init (SEGGER)
class Buf extends $vector<u8> { $len = 8 }

export namespace em$meta { }

//>> ---- em$targ ---- <<//

var rx = Buf.$make()
var tx = Buf.$make()

export function em$run() {
    // first reads wake the AFE
    let tries = 0
    let id: u32 = 0
    while (tries < 50) {
        tries += 1
        id = readReg16(REG_ADIID)
        if (id == ADIID_VALUE) break
        Common.BusyWait.wait(10_000)
    }
    const chip = readReg16(REG_CHIPID)
    printf`adiid %04x (expect 4144), chipid %04x, tries %d\n`(id, chip, tries)
    let errors = 0
    for (const _ of $range(1000)) {
        if (readReg16(REG_ADIID) != ADIID_VALUE) errors += 1
    }
    printf`repeat reads: %d of 1000 wrong\n`(errors)
}

// 16-bit registers only; 0x1000..0x3014 are 32-bit
function readReg16(addr: u16): u32 {
    tx[0] = CMD_SETADDR
    tx[1] = <u8>(addr >> 8)
    tx[2] = <u8>(addr & 0xFF)
    Spi.transfer(tx.$frame(0, 3), rx.$frame(0, 3))
    tx[0] = CMD_READREG
    tx[1] = 0 // dummy byte
    tx[2] = 0
    tx[3] = 0
    Spi.transfer(tx.$frame(0, 4), rx.$frame(0, 4))
    return (<u32>rx[2] << 8) | rx[3]
}
