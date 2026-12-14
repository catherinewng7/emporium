import '@$$emscript'
export const $U = $declare('MODULE')

// Lists every device on the I2C bus, then reads register 0 of each.
//
// Wiring (sensor -> DK): SCL -> P1.12, SDA -> P1.11, power -> VDDIO, GND -> GND.
// Check that the sensor accepts the DK's VDDIO voltage.

import * as BoardC from '@$distro/BoardC.em'

export const AppI2c = $delegate(BoardC.AppI2c)
export const SclPin = $delegate(BoardC.AppI2cSclPin)
export const SdaPin = $delegate(BoardC.AppI2cSdaPin)

// not 2..4: the compiler then skips ALL static setup, leaving every pin number 0
class Buf extends $vector<u8> { $len = 8 }

export namespace em$meta { }

//>> ---- em$targ ---- <<//

var rx = Buf.$make()
var tx = Buf.$make()

export function em$run() {
    const scl: u8 = SclPin.get() ? 1 : 0
    const sda: u8 = SdaPin.get() ? 1 : 0
    printf`idle bus: scl %d, sda %d (expect 1, 1)\n`(scl, sda)
    let found = 0
    let addr: u8 = 0x08 // the addresses below and above this range are reserved
    while (addr <= 0x77) {
        if (AppI2c.read(addr, rx.$frame(0, 1))) {
            found += 1
            tx[0] = 0
            const ok = AppI2c.writeRead(addr, tx.$frame(0, 1), rx.$frame(0, 1))
            if (ok) {
                printf`device at %02x, register 0 = %02x\n`(addr, rx[0])
            } else {
                printf`device at %02x, register 0 not readable\n`(addr)
            }
        }
        addr += 1
    }
    printf`done: %d found\n`(found)
}
