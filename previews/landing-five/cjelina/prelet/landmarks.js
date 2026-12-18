import {lotrscak} from './lotrscak'
import {esplanade} from './esplanade'
import {westin} from './westin'
import {hoto} from './hoto'
import {strojar} from './strojar'
import {zgtower} from './zgtower'

export function landmarks(tools){
 for(const make of [lotrscak,esplanade,westin,hoto,strojar,zgtower])make(tools)
}
