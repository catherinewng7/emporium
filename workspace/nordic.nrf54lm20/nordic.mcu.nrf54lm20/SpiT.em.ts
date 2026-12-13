import '@$$emscript'
export const $T = $declare('TEMPLATE')

// SPI controller (mode 0, MSB first) on one SPIM instance, with an active-low chip-select pin

import * as $R from '@nordic.distro.nrf54lm20/REGS.em'

import * as GpioI from '@em.hal/GpioI.em'
import * as SpiI from '@em.hal/SpiI.em'

export namespace em$template {
    export const $U = $declare('MODULE', SpiI)

    export const CsPin = $proxy<GpioI.$I>()
    export const MisoPin = $proxy<GpioI.$I>()
    export const MosiPin = $proxy<GpioI.$I>()
    export const SckPin = $proxy<GpioI.$I>()

    /** SPIM instance number: 0 (128 MHz core clock) or 22 (16 MHz core clock) */
    export const inst = $config<u8>()
    /** SCK = core clock / prescaler; must be even, 2..126 */
    export const prescaler = $config<u8>()

    /** (port << 8) | pin, matching the three pins above */
    export const miso_num = $config<i16>(-1)
    export const mosi_num = $config<i16>(-1)
    export const sck_num = $config<i16>(-1)

    export namespace em$meta { }

    //>> ---- em$targ ---- <<//

    export function em$startup() {
        CsPin.set()
        CsPin.makeOutput()
        SckPin.clear()
        SckPin.makeOutput()
        MosiPin.clear()
        MosiPin.makeOutput()
        MisoPin.makeInput()
        MisoPin.setInternalPulldown(true)
        $R.SPIM[inst].PSEL.SCK.$$ = psel(sck_num)
        $R.SPIM[inst].PSEL.MOSI.$$ = psel(mosi_num)
        $R.SPIM[inst].PSEL.MISO.$$ = psel(miso_num)
        $R.SPIM[inst].PRESCALER.$$ = prescaler
        $R.SPIM[inst].CONFIG.$$ = 0  // mode 0, MSB first
        $R.SPIM[inst].ORC.$$ = 0xFF
        $R.SPIM[inst].IFTIMING.CSNDUR.$$ = prescaler / 2 + 1  // errata 8
    }

    export function transfer(tx: frame_t<u8>, rx: frame_t<u8>) {
        const n: u8 = inst
        const base: u32 = e$`(uint32_t)NRF_SPIM_GET(n)`
        // errata 8, 55, 57, 69: same undocumented writes as Nordic's nrfx_spim driver
        if (n == 0) $reg32[base + 0xC04] = 0x2
        $R.SPIM[inst].ENABLE.$$ = $R.SPIM_ENABLE_ENABLE_Enabled
        $reg32[base + 0xC80] = 0x82
        $reg32[base + 0xC84] = 0x82
        e$`NRF_SPIM_GET(n)->DMA.TX.PTR = (uint32_t)tx.$start`
        e$`NRF_SPIM_GET(n)->DMA.RX.PTR = (uint32_t)rx.$start`
        $R.SPIM[inst].DMA.TX.MAXCNT.$$ = tx.$len
        $R.SPIM[inst].DMA.RX.MAXCNT.$$ = rx.$len
        $R.SPIM[inst].EVENTS_END.$$ = 0
        CsPin.clear()
        e$`__DSB()`
        $R.SPIM[inst].TASKS_START.$$ = 1
        while ($R.SPIM[inst].EVENTS_END.$$ == 0) { }
        e$`__DSB()`
        CsPin.set()
        $reg32[base + 0xC80] = 0
        $reg32[base + 0xC84] = 0
        $R.SPIM[inst].ENABLE.$$ = $R.SPIM_ENABLE_ENABLE_Disabled
        if (n == 0) $reg32[base + 0xC04] = 0
    }

    function psel(pin: i16): u32 {
        return ((pin >> 8) << 5) | (pin & 0x1f)
    }
}

export function $clone() {
    return { $T, ...em$template }
}
