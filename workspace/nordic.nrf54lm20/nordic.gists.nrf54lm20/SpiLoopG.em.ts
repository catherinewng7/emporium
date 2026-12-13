import '@$$emscript'
export const $U = $declare('MODULE')

// SPI loopback: join MOSI (P3.00) to MISO (P3.01) with a jumper wire

import * as BoardC from '@$distro/BoardC.em'

export const AppSpi = $delegate(BoardC.AppSpi)

const LEN = 64

class Buf extends $vector<u8> { $len = 64 }

export namespace em$meta { }

//>> ---- em$targ ---- <<//

var rx = Buf.$make()
var tx = Buf.$make()

export function em$run() {
    let total = 0
    for (const round of $range(16)) {
        for (const i of $range(LEN)) {
            tx[i] = <u8>(round * 37 + i * 5)
            rx[i] = ~tx[i]
        }
        AppSpi.transfer(tx.$frame(0, 0), rx.$frame(0, 0))
        let errors = 0
        for (const i of $range(LEN)) {
            if (rx[i] != tx[i]) errors += 1
        }
        if (errors > 0) printf`round %d: %d wrong, sent %02x, got %02x\n`(round, errors, tx[0], rx[0])
        total += errors
    }
    printf`loopback: %d of 1024 bytes wrong\n`(total)
}
