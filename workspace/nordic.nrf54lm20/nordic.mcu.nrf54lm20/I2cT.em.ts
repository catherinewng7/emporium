import '@$$emscript'
export const $T = $declare('TEMPLATE')

// I2C controller on one TWIM instance. The weak internal pull-ups are on, but a real bus
// should have its own, which most sensor boards include.

import * as $R from '@nordic.distro.nrf54lm20/REGS.em'

import * as Common from '@em.mcu/Common.em'
import * as GpioI from '@em.hal/GpioI.em'
import * as I2cI from '@em.hal/I2cI.em'

export namespace em$template {
    export const $U = $declare('MODULE', I2cI)

    export const SclPin = $proxy<GpioI.$I>()
    export const SdaPin = $proxy<GpioI.$I>()

    /** TWIM instance number; only 21 for now. Shares hardware with SPIM21 and UARTE21: use one at a time */
    export const inst = $config<u8>()
    /** 400 kHz instead of 100 kHz */
    export const fast = $config<bool_t>(false)

    /** (port << 8) | pin, matching the two pins above */
    export const scl_num = $config<i16>(-1)
    export const sda_num = $config<i16>(-1)

    export namespace em$meta { }

    const POLL_US = 10
    const TIMEOUT_US = 50_000 // plus the time for the bytes themselves

    //>> ---- em$targ ---- <<//

    export function em$startup() {
        SclPin.makeInput()
        SdaPin.makeInput()
        openDrain(scl_num)
        openDrain(sda_num)
        $R.TWIM[inst].PSEL.SCL.$$ = psel(scl_num)
        $R.TWIM[inst].PSEL.SDA.$$ = psel(sda_num)
        $R.TWIM[inst].FREQUENCY.$$ = fast ? $R.TWIM_FREQUENCY_FREQUENCY_K400 : $R.TWIM_FREQUENCY_FREQUENCY_K100
    }

    export function read(addr: u8, rx: frame_t<u8>): bool_t {
        setRx(rx)
        begin(addr, $R.TWIM_SHORTS_LASTRX_STOP_Msk)
        $R.TWIM[inst].TASKS_DMA.RX.START.$$ = 1
        return finish(0, rx.$len)
    }

    export function write(addr: u8, tx: frame_t<u8>): bool_t {
        setTx(tx)
        begin(addr, $R.TWIM_SHORTS_LASTTX_STOP_Msk)
        $R.TWIM[inst].TASKS_DMA.TX.START.$$ = 1
        return finish(tx.$len, 0)
    }

    export function writeRead(addr: u8, tx: frame_t<u8>, rx: frame_t<u8>): bool_t {
        setTx(tx)
        setRx(rx)
        begin(addr, $R.TWIM_SHORTS_LASTTX_DMA_RX_START_Msk | $R.TWIM_SHORTS_LASTRX_STOP_Msk)
        $R.TWIM[inst].TASKS_DMA.TX.START.$$ = 1
        return finish(tx.$len, rx.$len)
    }

    function begin(addr: u8, shorts: u32) {
        $R.TWIM[inst].ADDRESS.$$ = addr
        $R.TWIM[inst].SHORTS.$$ = shorts
        $R.TWIM[inst].EVENTS_STOPPED.$$ = 0
        $R.TWIM[inst].EVENTS_ERROR.$$ = 0
        $R.TWIM[inst].EVENTS_LASTTX.$$ = 0
        $R.TWIM[inst].ERRORSRC.$$ = $R.TWIM[inst].ERRORSRC.$$ // writing a 1 clears that bit
        $R.TWIM[inst].ENABLE.$$ = $R.TWIM_ENABLE_ENABLE_Enabled
        e$`__DSB()`
    }

    function finish(tx_len: u16, rx_len: u16): bool_t {
        let left: u32 = TIMEOUT_US / POLL_US + (<u32>tx_len + rx_len) * (100 / POLL_US)
        let ok = true
        while ($R.TWIM[inst].EVENTS_STOPPED.$$ == 0) {
            if (ok && $R.TWIM[inst].EVENTS_ERROR.$$ != 0) {
                ok = false
                // as in Nordic's nrfx_twim driver: the STOP is already on its way only if the
                // last byte of a plain write was refused
                const sh = $R.TWIM[inst].SHORTS.$$
                const stopping = $R.TWIM[inst].EVENTS_LASTTX.$$ != 0 && (sh & $R.TWIM_SHORTS_LASTTX_STOP_Msk) != 0
                if (!stopping) $R.TWIM[inst].TASKS_STOP.$$ = 1
            }
            if (left == 0) {
                ok = false
                break
            }
            left -= 1
            Common.BusyWait.wait(POLL_US)
        }
        e$`__DSB()`
        if ($R.TWIM[inst].ERRORSRC.$$ != 0) ok = false
        // a STOP forced by something else on the bus ends the transfer early without an error
        if (tx_len > 0 && $R.TWIM[inst].DMA.TX.AMOUNT.$$ != tx_len) ok = false
        if (rx_len > 0 && $R.TWIM[inst].DMA.RX.AMOUNT.$$ != rx_len) ok = false
        $R.TWIM[inst].SHORTS.$$ = 0
        $R.TWIM[inst].ENABLE.$$ = $R.TWIM_ENABLE_ENABLE_Disabled
        return ok
    }

    /** Input with pull-up, and never driven high: what the TWIM needs on both pins */
    function openDrain(pin: i16) {
        const pid: u8 = pin & 0x1f
        const pn: u8 = pin >> 8
        $R.P[pn].PIN_CNF[pid].$$ = ($R.GPIO_PIN_CNF_PULL_Pullup << $R.GPIO_PIN_CNF_PULL_Pos) | ($R.GPIO_PIN_CNF_DRIVE1_D1 << $R.GPIO_PIN_CNF_DRIVE1_Pos)
    }

    function psel(pin: i16): u32 {
        return ((pin >> 8) << 5) | (pin & 0x1f)
    }

    function setRx(rx: frame_t<u8>) {
        const n: u8 = inst
        e$`NRF_TWIM_GET(n)->DMA.RX.PTR = (uint32_t)rx.$start`
        $R.TWIM[inst].DMA.RX.MAXCNT.$$ = rx.$len
    }

    function setTx(tx: frame_t<u8>) {
        const n: u8 = inst
        e$`NRF_TWIM_GET(n)->DMA.TX.PTR = (uint32_t)tx.$start`
        $R.TWIM[inst].DMA.TX.MAXCNT.$$ = tx.$len
    }
}

export function $clone() {
    return { $T, ...em$template }
}
