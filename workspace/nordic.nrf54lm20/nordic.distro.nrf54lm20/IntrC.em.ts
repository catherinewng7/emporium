import '@$$emscript'
export const $U = $declare('COMPOSITE')

// Generated from inc/nrf54lm20b_application.h (IRQn enum); index = IRQ number
export const NAMES = <Array<string>>[
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SWI00',
    'SWI01',
    'SWI02',
    'SWI03',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SPU00',
    'MPC00',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'AAR00_CCM00',
    'ECB00',
    'VPR00',
    'SERIAL00',
    'RRAMC',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'CTRLAP',
    null,                           /*Reserved */
    'CM33SS',
    'TIMER00',
    'AXONS',
    null,                           /*Reserved */
    'EGU00',
    'CRACEN',
    'USBHS',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SPU10',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'TIMER10',
    null,                           /*Reserved */
    'EGU10',
    null,                           /*Reserved */
    null,                           /*Reserved */
    'RADIO_0',
    'RADIO_1',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SPU20',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SERIAL20',
    'SERIAL21',
    'SERIAL22',
    'EGU20',
    'TIMER20',
    'TIMER21',
    'TIMER22',
    'TIMER23',
    'TIMER24',
    null,                           /*Reserved */
    'PDM20',
    'PDM21',
    'PWM20',
    'PWM21',
    'PWM22',
    'SAADC',
    'NFCT',
    'TEMP',
    null,                           /*Reserved */
    null,                           /*Reserved */
    'GPIOTE20_0',
    'GPIOTE20_1',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'QDEC20',
    'QDEC21',
    'GRTC_0',
    'GRTC_1',
    'GRTC_2',
    'GRTC_3',
    null,                           /*Reserved */
    null,                           /*Reserved */
    'TDM',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SERIAL23',
    'SERIAL24',
    'TAMPC',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SPU30',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'SERIAL30',
    null,                           /*Reserved */
    'COMP_LPCOMP',
    null,                           /*Reserved */
    'WDT30',
    'WDT31',
    null,                           /*Reserved */
    null,                           /*Reserved */
    'GPIOTE30_0',
    'GPIOTE30_1',
    'CLOCK_POWER',
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    null,                           /*Reserved */
    'VREGUSB',
]
