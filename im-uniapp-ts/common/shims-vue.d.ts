import 'vue' // 必须要引入vue,否则就成了覆盖
import { IStateType } from '../store/types'
import { InjectionKey } from 'vue'
import { Store } from 'vuex'
import { IWSSocket } from './wssocket'
import { IEmotion } from './emotion'
import { IDateUtils } from './date'
import { IEnums } from './enums'

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $store: Store<IStateType>
    $http: (options: any) => Promise<any>
    $wsApi: IWSSocket
    $emo: IEmotion
    $enums: IEnums
    $date: IDateUtils
  }
}

// 扩展useStore声明
declare module 'vuex' {
  export function useStore<S = IStateType>(injectKey?: InjectionKey<Store<S>> | string): Store<S>
}

declare module 'clone-deep'

export type Dictionary<T> = { [key: string]: T }

// 这个导出一个东西也可以，或者上面引入vue
export { }
