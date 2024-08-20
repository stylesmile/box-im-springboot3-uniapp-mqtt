import { IChatState } from './chatStore'
import { IFriendState } from './friendStore'
import { IGroupState } from './groupStore'

export interface IStateType {
  chatStore: IChatState
  friendStore: IFriendState
  userStore
  groupStore: IGroupState
}
