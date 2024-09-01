import { defineStore } from 'pinia';
import http from '../common/request'
import {setUserId} from "../common/wsmqtt.js";

export default defineStore('userStore', {
	state: () => {
		return {
			userInfo: {}
		}
	},
	actions: {
		setUserInfo(userInfo) {
			this.userInfo = userInfo;
		},
		clear() {
			this.userInfo = {};
		},
		loadUser(context) {
			return new Promise((resolve, reject) => {
				http({
					url: '/user/self',
					method: 'GET'
				}).then((userInfo) => {
					console.log(userInfo)
					this.setUserInfo(userInfo);
					setUserId(userInfo.id)
					resolve();
				}).catch((res) => {
					reject(res);
				});
			})
		}
	}
})