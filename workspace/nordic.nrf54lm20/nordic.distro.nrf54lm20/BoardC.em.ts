import '@$$emscript'
export const $U = $declare('COMPOSITE')

import * as AlarmMgr from '@em.utils/AlarmMgr.em'
import * as BoardController from '@em.utils/BoardController.em'
import * as BusyWait from '@em.utils/BusyWait.em'
import * as ButtonT from '@em.utils/ButtonT.em'
import * as CacheStats from '@nordic.mcu.nrf54lm20/CacheStats.em'
import * as Console from '@em.lang/Console.em'
import * as Common from '@em.mcu/Common.em'
import * as AppUartRx from '@nordic.mcu.nrf54lm20/ConsoleUartRx3.em'
import * as ConsoleUart from '@nordic.mcu.nrf54lm20/ConsoleUart3.em'
import * as Debug from '@em.lang/Debug.em'
import * as EdgeT from '@nordic.mcu.nrf54lm20/EdgeT.em'
import * as GlobalInterrupts from '@em.arch.arm/GlobalInterrupts.em'
import * as GpioT from '@nordic.mcu.nrf54lm20/GpioT.em'
import * as I2cT from '@nordic.mcu.nrf54lm20/I2cT.em'
import * as Idle from '@nordic.mcu.nrf54lm20/Idle.em'
import * as IntrVec from '@em.arch.arm/IntrVec.em'
import * as LedT from '@em.utils/LedT.em'
import * as Mcu from '@nordic.mcu.nrf54lm20/Mcu.em'
import * as OneShot from '@nordic.mcu.nrf54lm20/OneShotTimer20.em'
import * as Poller from '@em.mcu/Poller.em'
import * as Rtc from '@nordic.mcu.nrf54lm20/Rtc.em'
import * as Uptimer from '@em.utils/UptimerRtc.em'
import * as SpiT from '@nordic.mcu.nrf54lm20/SpiT.em'
import * as UsCounter from '@em.arch.arm/UsCounterSystick.em'

export { AppUartRx, CacheStats, OneShot }

export const AppBut = $clone(ButtonT)
export const AppButEdge = $clone(EdgeT)
export const AppButPin = $clone(GpioT)
export const AppI2c = $clone(I2cT)
export const AppI2cSclPin = $clone(GpioT)
export const AppI2cSdaPin = $clone(GpioT)
export const AppInPin = $clone(GpioT)
export const AppLed = $clone(LedT)
export const AppLedPin = $clone(GpioT)
export const AppOutPin = $clone(GpioT)
export const AppSpi = $clone(SpiT)
export const AppSpiCsPin = $clone(GpioT)
export const AppSpiMisoPin = $clone(GpioT)
export const AppSpiMosiPin = $clone(GpioT)
export const AppSpiSckPin = $clone(GpioT)
export const DbgA = $clone(GpioT)
export const DbgB = $clone(GpioT)
export const DbgC = $clone(GpioT)
export const DbgD = $clone(GpioT)
export const FlashSpi = $clone(SpiT)
export const FlashSpiCsPin = $clone(GpioT)
export const FlashSpiMisoPin = $clone(GpioT)
export const FlashSpiMosiPin = $clone(GpioT)
export const FlashSpiSckPin = $clone(GpioT)
export const SysLed = $clone(LedT)
export const SysLedPin = $clone(GpioT)

export const BRD_DEFAULTS = {
    /** setting applies to {app,com,sys}Led pins */ activeLowLeds: false,
    pins: {
        appBut: <i16>-1,
        appI2cScl: <i16>-1,
        appI2cSda: <i16>-1,
        appIn: <i16>-1,
        appLed: <i16>-1,
        appOut: <i16>-1,
        appSpiCs: <i16>-1,
        appSpiMiso: <i16>-1,
        appSpiMosi: <i16>-1,
        appSpiSck: <i16>-1,
        flashSpiCs: <i16>-1,
        flashSpiMiso: <i16>-1,
        flashSpiMosi: <i16>-1,
        flashSpiSck: <i16>-1,
        sysDbgA: <i16>-1,
        sysDbgB: <i16>-1,
        sysDbgC: <i16>-1,
        sysDbgD: <i16>-1,
        sysLed: <i16>-1,
    }
}

export function em$configure(): void {
    if ($isbare()) return
    const brd = $board(BRD_DEFAULTS)
    $using(BoardController)
    $using(Console)
    AlarmMgr.Rtc.$$dlg = Rtc
    AppBut.Edge.$$dlg = AppButEdge
    AppButEdge.Pin.$$dlg = AppButPin
    AppButEdge.pin_num.$$val = AppButPin.pin_num.$$val = brd.pins.appBut
    AppI2c.SclPin.$$dlg = AppI2cSclPin
    AppI2cSclPin.pin_num.$$val = brd.pins.appI2cScl
    AppI2c.SdaPin.$$dlg = AppI2cSdaPin
    AppI2cSdaPin.pin_num.$$val = brd.pins.appI2cSda
    AppI2c.inst.$$val = 21
    AppI2c.scl_num.$$val = brd.pins.appI2cScl
    AppI2c.sda_num.$$val = brd.pins.appI2cSda
    AppInPin.pin_num.$$val = brd.pins.appIn
    AppLed.Pin.$$dlg = AppLedPin
    AppLed.active_low.$$val = brd.activeLowLeds
    AppLedPin.pin_num.$$val = brd.pins.appLed
    AppOutPin.pin_num.$$val = brd.pins.appOut
    AppSpi.CsPin.$$dlg = AppSpiCsPin
    AppSpiCsPin.pin_num.$$val = brd.pins.appSpiCs
    AppSpi.MisoPin.$$dlg = AppSpiMisoPin
    AppSpiMisoPin.pin_num.$$val = brd.pins.appSpiMiso
    AppSpi.MosiPin.$$dlg = AppSpiMosiPin
    AppSpiMosiPin.pin_num.$$val = brd.pins.appSpiMosi
    AppSpi.SckPin.$$dlg = AppSpiSckPin
    AppSpiSckPin.pin_num.$$val = brd.pins.appSpiSck
    AppSpi.inst.$$val = 22
    AppSpi.miso_num.$$val = brd.pins.appSpiMiso
    AppSpi.mosi_num.$$val = brd.pins.appSpiMosi
    AppSpi.sck_num.$$val = brd.pins.appSpiSck
    AppSpi.prescaler.$$val = 4  // 16 MHz / 4 = 4 MHz
    AppUartRx.RxPin.$$dlg = AppInPin
    BoardController.Led.$$dlg = SysLed
    // BoardController.ready_delay_usecs.$$dlg = 1_000_000
    BusyWait.scalar.$$val = 26
    Common.BusyWait.$$dlg = BusyWait
    Common.ConsoleUart.$$dlg = ConsoleUart
    Common.GlobalInterrupts.$$dlg = GlobalInterrupts
    Common.Idle.$$dlg = Idle
    Common.Irq.$$dlg = IntrVec
    Common.Mcu.$$dlg = Mcu
    Common.Uptimer.$$dlg = Uptimer
    Common.UsCounter.$$dlg = UsCounter
    ConsoleUart.TxPin.$$dlg = AppOutPin
    DbgA.pin_num.$$val = brd.pins.sysDbgA
    DbgB.pin_num.$$val = brd.pins.sysDbgB
    DbgC.pin_num.$$val = brd.pins.sysDbgC
    DbgD.pin_num.$$val = brd.pins.sysDbgD
    Debug.DbgA.$$dlg = DbgA
    Debug.DbgB.$$dlg = DbgB
    Debug.DbgC.$$dlg = DbgC
    Debug.DbgD.$$dlg = DbgD
    FlashSpi.CsPin.$$dlg = FlashSpiCsPin
    FlashSpiCsPin.pin_num.$$val = brd.pins.flashSpiCs
    FlashSpi.MisoPin.$$dlg = FlashSpiMisoPin
    FlashSpiMisoPin.pin_num.$$val = brd.pins.flashSpiMiso
    FlashSpi.MosiPin.$$dlg = FlashSpiMosiPin
    FlashSpiMosiPin.pin_num.$$val = brd.pins.flashSpiMosi
    FlashSpi.SckPin.$$dlg = FlashSpiSckPin
    FlashSpiSckPin.pin_num.$$val = brd.pins.flashSpiSck
    FlashSpi.inst.$$val = 0
    FlashSpi.miso_num.$$val = brd.pins.flashSpiMiso
    FlashSpi.mosi_num.$$val = brd.pins.flashSpiMosi
    FlashSpi.sck_num.$$val = brd.pins.flashSpiSck
    FlashSpi.prescaler.$$val = 32  // 128 MHz / 32 = 4 MHz
    Poller.OneShot.$$dlg = OneShot
    SysLed.Pin.$$dlg = SysLedPin
    SysLed.active_low.$$val = brd.activeLowLeds
    SysLedPin.pin_num.$$val = brd.pins.sysLed
    Uptimer.Rtc.$$dlg = Rtc
    UsCounter.MHZ_P.$$val = 128
}
