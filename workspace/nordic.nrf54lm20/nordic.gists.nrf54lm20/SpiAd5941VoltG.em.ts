import '@$$emscript'
export const $U = $declare('MODULE')

// Takes real measurements with an AD5941: its own DAC makes known voltages, and its ADC reads them back.
// Same wiring as SpiAd5941IdG. Disconnect any sensor first; nothing has to be connected to the analog pins.
//
// The register values are the ones ADI's AD5940 C library writes for the same settings. That library
// also calibrates the ADC, which this test does not do: expect errors of some mV.

import * as BoardC from '@$distro/BoardC.em'
import * as Common from '@em.mcu/Common.em'

export const Spi = $delegate(BoardC.FlashSpi)

const ADIID_VALUE = 0x4144
const CMD_SETADDR = 0x20
const CMD_WRITEREG = 0x2D
const CMD_READREG = 0x6D

const REG_ADIID = 0x0400
const REG_SWRSTCON = 0x0424
const REG_AFECON = 0x2000
const REG_ADCFILTERCON = 0x2044
const REG_LPREFBUFCON = 0x2050
const REG_SINC2DAT = 0x2080
const REG_LPDACDAT0 = 0x2120
const REG_LPDACSW0 = 0x2124
const REG_LPDACCON0 = 0x2128
const REG_BUFSENCON = 0x2180
const REG_ADCCON = 0x21A8
const REG_PMBW = 0x22F0
const REG_INTCCLR = 0x3004
const REG_INTCSEL1 = 0x300C
const REG_INTCFLAG1 = 0x3014

const SINC2RDY = 0x4

// ADCCON: gain 1.5, negative input = the internal 1.11 V reference
const ADC_BASE = 0x10800
const MUX_VSET1P1 = 0x0C
const MUX_VREF2P5 = 0x10 // the 2.5 V reference, divided by 2
const MUX_VZERO0 = 0x17
const MUX_VBIAS0 = 0x18

const DAC6_CODE = 26 // VZERO0 = 200 + 26 * 64 * 2200 / 4095 = 1094 mV
const NUM_AVG = 15 // 15 * 6.67 ms = 100 ms, to average out mains hum
const VSET_MV = 1110
const SETTLE_MAX_MS = 20_000

// not 2..4: the compiler then skips ALL static setup, leaving every pin number 0
class Buf extends $vector<u8> { $len = 8 }

export namespace em$meta { }

//>> ---- em$targ ---- <<//

var rx = Buf.$make()
var tx = Buf.$make()
var timeouts: u32 = 0
var waited: u32 = 0

export function em$run() {
    if (!wakeup()) {
        printf`no AD5941 found\n`()
        return
    }
    writeReg(REG_SWRSTCON, 0xA158)
    Common.BusyWait.wait(5_000)
    if (!wakeup()) {
        printf`no AD5941 after its reset\n`()
        return
    }
    // the DAC is still powered off, so these patterns make no voltage
    checkWrite(0x2AAAA)
    checkWrite(0x15555)
    checkWrite(0)
    setup()
    printf`ADC input shorted: `()
    printTenths(readTenths(MUX_VSET1P1))
    printf` mV (expect 0)\n`()
    printf`1.25 V reference: `()
    printTenths(readTenths(MUX_VREF2P5) + VSET_MV * 10)
    printf` mV (expect 1250)\n`()
    printf`VZERO0 (6-bit DAC): `()
    printTenths(settle(MUX_VZERO0) + VSET_MV * 10)
    printf` mV (expect 1094), waited %d ms\n`(waited)
    let mv: u32 = 300
    while (mv <= 1900) {
        sweepStep(mv)
        mv += 200
    }
    writeReg(REG_AFECON, 0x80000) // ADC off
    writeReg(REG_LPDACCON0, 0x2) // DAC off
    printf`done, timeouts: %d\n`(timeouts)
}

function checkWrite(val: u32) {
    writeReg(REG_LPDACDAT0, val)
    printf`wrote %08x, read back %08x\n`(val, readReg(REG_LPDACDAT0))
}

/** Average of NUM_AVG readings, in units of 0.1 mV, relative to the 1.11 V reference */
function readTenths(mux: u32): i32 {
    writeReg(REG_ADCCON, ADC_BASE | mux)
    for (const _ of $range(4)) sample() // let the filters settle
    let sum: i32 = 0
    for (const _ of $range(NUM_AVG)) sum += sample()
    // (code - 32768) / 32768 * 1.835 V / 1.5, summed over 15 codes: 40.179 per 0.1 mV
    return (sum * 1000) / 40179
}

function printTenths(val: i32) {
    let a = val
    if (val < 0) {
        printf`-`()
        a = -val
    }
    printf`%d.%d`(a / 10, a % 10)
}

function sample(): i32 {
    writeReg(REG_INTCCLR, SINC2RDY)
    for (const _ of $range(500)) {
        if ((readReg(REG_INTCFLAG1) & SINC2RDY) != 0) {
            return <i32>(readReg(REG_SINC2DAT) & 0xFFFF) - 32768
        }
        Common.BusyWait.wait(200)
    }
    timeouts += 1
    return 0
}

function setup() {
    // ADI's AD5940_Initialize()
    writeReg(0x0908, 0x02C9)
    writeReg(0x0C08, 0x206C)
    writeReg(0x21F0, 0x0010)
    writeReg(0x0410, 0x02C9)
    writeReg(0x0A28, 0x0009)
    writeReg(0x238C, 0x0104)
    writeReg(0x0A04, 0x4859)
    writeReg(0x0A04, 0xF27B)
    writeReg(0x0A00, 0x8009)
    writeReg(REG_PMBW, 0)
    writeReg(0x2230, 0xDE87_A5AF)
    writeReg(0x2250, 0x103F)
    writeReg(0x22B0, 0x203C)
    writeReg(0x2230, 0xDE87_A5A0)
    writeReg(REG_PMBW, 0x000C) // low power, 250 kHz bandwidth
    writeReg(REG_BUFSENCON, 0x37) // all reference buffers on
    writeReg(REG_LPREFBUFCON, 0)
    // 12-bit DAC -> VBIAS0 pin, 6-bit DAC -> VZERO0 pin. The amplifiers that drive
    // a sensor stay powered off (their reset state) and disconnected.
    writeReg(REG_LPDACCON0, 0x1)
    writeReg(REG_LPDACDAT0, <u32>DAC6_CODE << 12)
    writeReg(REG_LPDACSW0, 0x2A)
    // ADC at 800 kHz, SINC3 / 4, SINC2 / 1333, notch filter on: 150 readings per second
    writeReg(REG_AFECON, 0x80000)
    writeReg(REG_ADCCON, ADC_BASE | MUX_VSET1P1)
    writeReg(REG_ADCFILTERCON, 0x1B11)
    writeReg(REG_INTCSEL1, 0xFFFF_FFFF)
    writeReg(REG_INTCCLR, 0xFFFF_FFFF)
    writeReg(REG_AFECON, 0x90080) // ADC power
    writeReg(REG_AFECON, 0x90180) // start converting
    Common.BusyWait.wait(200_000)
}

function sweepStep(mv: u32) {
    const code: u32 = ((mv - 200) * 4095 + 1100) / 2200
    writeReg(REG_LPDACDAT0, (<u32>DAC6_CODE << 12) | code)
    const val = settle(MUX_VBIAS0) + VSET_MV * 10
    printf`set %d mV, measured `(mv)
    printTenths(val)
    printf` mV, error `()
    printTenths(val - <i32>(mv * 10))
    printf` mV, waited %d ms\n`(waited)
}

/** The DAC outputs move slowly: read about twice a second until two readings agree within 0.2 mV */
function settle(mux: u32): i32 {
    let prev = readTenths(mux)
    waited = 0
    while (waited < SETTLE_MAX_MS) {
        Common.BusyWait.wait(360_000)
        const val = readTenths(mux)
        waited += 500 // roughly: 360 ms, then 19 readings of 6.67 ms, plus SPI time
        const diff = val - prev
        prev = val
        if (diff >= -2 && diff <= 2) return val
    }
    printf`(not settled) `()
    return prev
}

/** The AFE may still be starting up, or asleep: the first reads wake it */
function wakeup(): bool_t {
    for (const _ of $range(50)) {
        if (readReg(REG_ADIID) == ADIID_VALUE) return true
        Common.BusyWait.wait(10_000)
    }
    return false
}

// -- register access: the address goes out in one transaction, the data in the next -- //

/** Registers at 0x1000..0x3014 are 32 bits wide, the others 16 */
function regSize(addr: u16): u8 {
    return addr >= 0x1000 && addr <= 0x3014 ? 4 : 2
}

function readReg(addr: u16): u32 {
    setAddr(addr)
    const size = regSize(addr)
    tx[0] = CMD_READREG // then a dummy byte, then the data
    Spi.transfer(tx.$frame(0, size + 2), rx.$frame(0, size + 2))
    let val: u32 = 0
    for (const i of $range(size)) val = (val << 8) | rx[i + 2]
    return val
}

function setAddr(addr: u16) {
    tx[0] = CMD_SETADDR
    tx[1] = <u8>(addr >> 8)
    tx[2] = <u8>(addr & 0xFF)
    Spi.transfer(tx.$frame(0, 3), rx.$frame(0, 3))
}

function writeReg(addr: u16, val: u32) {
    setAddr(addr)
    const size = regSize(addr)
    tx[0] = CMD_WRITEREG
    for (const i of $range(size)) tx[i + 1] = <u8>(val >> (8 * (size - 1 - i)))
    Spi.transfer(tx.$frame(0, size + 1), rx.$frame(0, size + 1))
}
