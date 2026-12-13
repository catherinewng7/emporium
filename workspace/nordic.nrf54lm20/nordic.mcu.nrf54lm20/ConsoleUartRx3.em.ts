import '@$$emscript'
export const $U = $declare('MODULE', UartRxI)

// Receive side of UARTE30; ConsoleUart3 owns the transmit side, baud rate, and power-down

import * as $R from '@nordic.distro.nrf54lm20/REGS.em'

import * as Common from '@em.mcu/Common.em'
import * as ConsoleUart from '@nordic.mcu.nrf54lm20/ConsoleUart3.em'
import * as GpioI from '@em.hal/GpioI.em'
import * as UartRxI from '@em.hal/UartRxI.em'

export type Handler = UartRxI.Handler

export const RxPin = $proxy<GpioI.$I>()

export namespace em$meta {
    export function em$construct() {
        Common.Irq.em$meta.useIntr('SERIAL30')
    }
}

//>> ---- em$targ ---- <<//

var cur_hlr = <Handler>$null
var rxd: volatile_t<u8>

export function disable() {
    if (cur_hlr == $null) return
    Common.Irq.disable(e$`SERIAL30_IRQn`)
    $R.UARTE30.INTENCLR.$$ = $R.UARTE_INTENCLR_DMARXEND_Msk
    $R.UARTE30.EVENTS_RXTO.$$ = 0
    $R.UARTE30.TASKS_DMA.RX.STOP.$$ = 1
    while ($R.UARTE30.EVENTS_RXTO.$$ == 0) { }
    cur_hlr = $null
    selectPin(~0)
    RxPin.reset()
    ConsoleUart.setStayOn(false)
}

export function enable(handler: Handler) {
    disable()
    cur_hlr = handler
    ConsoleUart.setStayOn(true)
    RxPin.makeInput()
    RxPin.setInternalPullup(true)
    selectPin(RxPin.pinId())  // UARTE30 can only use port 0, so PSEL = pin number
    e$`NRF_UARTE30_S->DMA.RX.PTR = (uint32_t)&rxd`
    $R.UARTE30.DMA.RX.MAXCNT.$$ = 1
    $R.UARTE30.EVENTS_DMA.RX.END.$$ = 0
    $R.UARTE30.INTENSET.$$ = $R.UARTE_INTENSET_DMARXEND_Msk
    Common.Irq.clear(e$`SERIAL30_IRQn`)
    Common.Irq.enable(e$`SERIAL30_IRQn`)
    $R.UARTE30.TASKS_DMA.RX.START.$$ = 1
}

function selectPin(psel: u32) {
    // PSEL may only change while the UARTE is disabled
    $R.UARTE30.ENABLE.$$ = $R.UARTE_ENABLE_ENABLE_Disabled
    $R.UARTE30.PSEL.RXD.$$ = psel
    $R.UARTE30.ENABLE.$$ = $R.UARTE_ENABLE_ENABLE_Enabled
}

export function SERIAL30_isr$$() {
    if ($R.UARTE30.EVENTS_DMA.RX.END.$$ == 0) return
    $R.UARTE30.EVENTS_DMA.RX.END.$$ = 0
    const data = rxd
    $R.UARTE30.TASKS_DMA.RX.START.$$ = 1
    const hlr = cur_hlr
    if (hlr != $null) hlr(data)
}
