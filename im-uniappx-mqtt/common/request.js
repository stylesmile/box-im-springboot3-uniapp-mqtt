import UNI_APP from './env.js'

let requestList = []
let isRefreshToken = false

const safeExit = () => {
	const app = getApp()
	if (app && app.$vm && app.$vm.exit) {
		app.$vm.exit()
		return
	}
	if (app && app.exit) {
		app.exit()
		return
	}
	uni.removeStorageSync("loginInfo")
	uni.reLaunch({
		url: "/pages/login/login"
	})
}

const reqRefreshToken = (loginInfo) => {
	return new Promise((resolve, reject) => {
		uni.request({
			method: 'PUT',
			url: UNI_APP.BASE_URL + '/refreshToken',
			header: {
				refreshToken: loginInfo.refreshToken
			},
			success: (res) => {
				resolve(res)
			},
			fail: (res) => {
				reject(res)
			}
		})
	})
}

const request = (options) => {
	const header = options.header || {}
	const loginInfo = uni.getStorageSync("loginInfo")
	if (loginInfo) {
		header.accessToken = loginInfo.accessToken
	}
	return new Promise((resolve, reject) => {
		uni.request({
			url: UNI_APP.BASE_URL + options.url,
			method: options.method || 'GET',
			header: header,
			data: options.data || {},
			success: (res) => {
				if (res.data.code == 200) {
					resolve(res.data.data)
				} else if (res.data.code == 400) {
					safeExit()
					reject(res.data)
				} else if (res.data.code == 401) {
					console.log("token失效，尝试重新获取")
					if (isRefreshToken) {
						requestList.push(() => {
							request(options).then(resolve).catch(reject)
						})
						return
					}
					isRefreshToken = true
					reqRefreshToken(loginInfo).then((res) => {
						if (!res || res.data.code != 200) {
							requestList = []
							isRefreshToken = false
							console.log("刷新token失败")
							safeExit()
							return
						}
						const newInfo = res.data.data
						newInfo.expireTime = new Date().getTime() + newInfo.refreshTokenExpiresIn * 1000
						uni.setStorageSync("loginInfo", newInfo)
						requestList.forEach(cb => cb())
						requestList = []
						isRefreshToken = false
						request(options).then(resolve).catch(reject)
					}).catch((err) => {
						requestList = []
						isRefreshToken = false
						console.log("刷新token失败", err)
						safeExit()
					})
				} else {
					uni.showToast({
						icon: "none",
						title: res.data.message,
						duration: 1500
					})
					reject(res.data)
				}
			},
			fail: (error) => {
				uni.showToast({
					title: "网络似乎有点不给力哟",
					icon: "none",
					duration: 1500
				})
				reject(error)
			}
		})
	})
}

export default request
