import chatStore, { IChatState } from './chatStore.js';
import friendStore from './friendStore.js';
import userStore from './userStore.js';
import groupStore from './groupStore.js';
import { Store, createStore } from 'vuex';
import { IStateType } from './types.js';

const store: Store<IStateType> = createStore({
	modules: {
		chatStore,
		friendStore,
		userStore,
		groupStore
	},
	actions: {
		load(context) {
			return this.dispatch("loadUser").then(() => {
				const promises: any[] = [];
				promises.push(this.dispatch("loadFriend"));
				promises.push(this.dispatch("loadGroup"));
				promises.push(this.dispatch("loadChat"));
				return Promise.all(promises);
			})
		},
		unload(context) {
			context.commit("clear");
		}
	},
	strict: true
})

export default store;