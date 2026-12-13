import '@$$emscript'
export const $U = $declare('MODULE')

// Echoes each character typed on the J-Link virtual COM port (115200 baud)

import * as BoardC from '@$distro/BoardC.em'
import * as Console from '@em.lang/Console.em'
import * as FiberMgr from '@em.utils/FiberMgr.em'

export const UartRx = $delegate(BoardC.AppUartRx)

const BUF_SIZE = 64

class Buf extends $vector<u8> { $len = 64 }

const echo_fiber = $config<FiberMgr.Obj>()

export namespace em$meta {
    export function em$construct() {
        echo_fiber.$$val = FiberMgr.em$meta.create($cb(echoFB))
    }
}

//>> ---- em$targ ---- <<//

var buf = Buf.$make()
var head: volatile_t<u8> = 0  // written by rxHandler only
var tail: volatile_t<u8> = 0  // written by echoFB only

export function em$run() {
    printf`type something:\n`()
    UartRx.enable($cb(rxHandler))
    FiberMgr.run()
}

function echoFB(a: arg_t) {
    while (tail != head) {
        const ch = buf[tail]
        tail = (tail + 1) % BUF_SIZE
        if (ch == c$`\r`) {
            Console.putch(c$`\n`)
        } else {
            Console.put(ch)
        }
    }
}

function rxHandler(data: u8) {
    const nxt: u8 = (head + 1) % BUF_SIZE
    if (nxt != tail) {  // drop the byte when full
        buf[head] = data
        head = nxt
    }
    echo_fiber.$$.post()
}
