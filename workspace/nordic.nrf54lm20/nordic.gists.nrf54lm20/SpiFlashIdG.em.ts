import '@$$emscript'
export const $U = $declare('MODULE')

// on-board MX25R6435F; expect c2 28 17

import * as BoardC from '@$distro/BoardC.em'
import * as Common from '@em.mcu/Common.em'

export const FlashSpi = $delegate(BoardC.FlashSpi)

const CMD_READ_ID = 0x9F
const CMD_WAKEUP = 0xAB

// $len of 2..4 breaks static init (SEGGER)
class Buf extends $vector<u8> { $len = 8 }

export namespace em$meta { }

//>> ---- em$targ ---- <<//

var rx = Buf.$make()
var tx = Buf.$make()

export function em$run() {
    // may be in deep power-down
    tx[0] = CMD_WAKEUP
    FlashSpi.transfer(tx.$frame(0, 1), rx.$frame(0, 1))
    Common.BusyWait.wait(100)
    for (const _ of $range(5)) {
        tx[0] = CMD_READ_ID
        for (const i of $range(4)) rx[i] = 0
        FlashSpi.transfer(tx.$frame(0, 1), rx.$frame(0, 4))
        const ok = rx[1] == 0xC2 && rx[2] == 0x28 && rx[3] == 0x17
        printf`flash id: %02x %02x %02x %s\n`(rx[1], rx[2], rx[3], ok ? t$`ok` : t$`WRONG`)
    }
}
