import { CMD_TYPE } from "./enums.js"
import UNI_APP from "./env.js"

let socketTask = null
let mqttConnected = false
let userId = null
let groupIds = []
let subscribedTopics = []
let pingTimer = null
let reconnectTimer = null
let packetId = 1
let offlineQueue = []

function utf8Encode(text) {
	if (typeof TextEncoder !== 'undefined') {
		return new TextEncoder().encode(String(text || ""))
	}
	const str = String(text || "")
	const res = []
	for (let i = 0; i < str.length; i++) {
		let code = str.charCodeAt(i)
		if (code < 0x80) {
			res.push(code)
		} else if (code < 0x800) {
			res.push(0xc0 | (code >> 6))
			res.push(0x80 | (code & 0x3f))
		} else if (code < 0xd800 || code >= 0xe000) {
			res.push(0xe0 | (code >> 12))
			res.push(0x80 | ((code >> 6) & 0x3f))
			res.push(0x80 | (code & 0x3f))
		} else {
			i += 1
			const code2 = str.charCodeAt(i)
			const u = (((code & 0x3ff) << 10) | (code2 & 0x3ff)) + 0x10000
			res.push(0xf0 | (u >> 18))
			res.push(0x80 | ((u >> 12) & 0x3f))
			res.push(0x80 | ((u >> 6) & 0x3f))
			res.push(0x80 | (u & 0x3f))
		}
	}
	return new Uint8Array(res)
}

function utf8Decode(bytes) {
	if (typeof TextDecoder !== 'undefined') {
		return new TextDecoder().decode(bytes)
	}
	let out = ''
	let i = 0
	while (i < bytes.length) {
		const c = bytes[i++]
		if (c < 0x80) {
			out += String.fromCharCode(c)
			continue
		}
		if (c < 0xe0) {
			const c2 = bytes[i++]
			out += String.fromCharCode(((c & 0x1f) << 6) | (c2 & 0x3f))
			continue
		}
		if (c < 0xf0) {
			const c2 = bytes[i++]
			const c3 = bytes[i++]
			out += String.fromCharCode(((c & 0x0f) << 12) | ((c2 & 0x3f) << 6) | (c3 & 0x3f))
			continue
		}
		const c2 = bytes[i++]
		const c3 = bytes[i++]
		const c4 = bytes[i++]
		let u = ((c & 0x07) << 18) | ((c2 & 0x3f) << 12) | ((c3 & 0x3f) << 6) | (c4 & 0x3f)
		u -= 0x10000
		out += String.fromCharCode(0xd800 + (u >> 10))
		out += String.fromCharCode(0xdc00 + (u & 0x3ff))
	}
	return out
}

function nextPacketId() {
	packetId += 1
	if (packetId > 0xffff) {
		packetId = 1
	}
	return packetId
}

function encodeString(str) {
	const text = String(str || "")
	const bytes = utf8Encode(text)
	const res = new Uint8Array(2 + bytes.length)
	res[0] = (bytes.length >> 8) & 0xff
	res[1] = bytes.length & 0xff
	res.set(bytes, 2)
	return res
}

function encodeRemainingLength(len) {
	const parts = []
	let x = len
	do {
		let digit = x % 128
		x = Math.floor(x / 128)
		if (x > 0) digit = digit | 0x80
		parts.push(digit)
	} while (x > 0)
	return new Uint8Array(parts)
}

function concatBytes(arrays) {
	let total = 0
	for (let i = 0; i < arrays.length; i++) {
		total += arrays[i].length
	}
	const res = new Uint8Array(total)
	let offset = 0
	for (let i = 0; i < arrays.length; i++) {
		res.set(arrays[i], offset)
		offset += arrays[i].length
	}
	return res
}

function buildConnectPacket(config) {
	const clientIdStr = config.clientId || `boxim_${Date.now()}_${userId || 'guest'}`
	const username = config.username || ''
	const password = config.password || ''
	const keepAlive = Number(config.keepAlive || 60)

	const protocolName = encodeString("MQTT")
	const protocolLevel = new Uint8Array([4])

	let connectFlags = 0
	connectFlags |= 0x02
	if (username) connectFlags |= 0x80
	if (password) connectFlags |= 0x40

	const keepAliveBytes = new Uint8Array([((keepAlive >> 8) & 0xff), (keepAlive & 0xff)])
	const vh = concatBytes([protocolName, protocolLevel, new Uint8Array([connectFlags]), keepAliveBytes])

	const payloadParts = [encodeString(clientIdStr)]
	if (username) payloadParts.push(encodeString(username))
	if (password) payloadParts.push(encodeString(password))
	const payload = concatBytes(payloadParts)

	const rl = encodeRemainingLength(vh.length + payload.length)
	const fixed = new Uint8Array([0x10])
	return concatBytes([fixed, rl, vh, payload])
}

function buildSubscribePacket(topics) {
	const id = nextPacketId()
	const vh = new Uint8Array([((id >> 8) & 0xff), (id & 0xff)])
	const payloadParts = []
	for (let i = 0; i < topics.length; i++) {
		const t = topics[i]
		payloadParts.push(encodeString(t))
		payloadParts.push(new Uint8Array([0x00]))
	}
	const payload = concatBytes(payloadParts)
	const rl = encodeRemainingLength(vh.length + payload.length)
	return concatBytes([new Uint8Array([0x82]), rl, vh, payload])
}

function buildPingReqPacket() {
	return new Uint8Array([0xc0, 0x00])
}

function buildPublishPacket(topic, message) {
	const topicBytes = encodeString(topic)
	const payload = typeof message === 'object' ? new TextEncoder().encode(JSON.stringify(message)) : new TextEncoder().encode(String(message))
	const vh = topicBytes
	const rl = encodeRemainingLength(vh.length + payload.length)
	return concatBytes([new Uint8Array([0x30]), rl, vh, payload])
}

function parseRemainingLength(view, offset) {
	let multiplier = 1
	let value = 0
	let pos = offset
	while (true) {
		const digit = view[pos]
		value += (digit & 127) * multiplier
		multiplier *= 128
		pos += 1
		if ((digit & 128) == 0) break
	}
	return { length: value, bytes: pos - offset }
}

function decodeString(view, offset) {
	const len = (view[offset] << 8) + view[offset + 1]
	const start = offset + 2
	const end = start + len
	const text = utf8Decode(view.slice(start, end))
	return { value: text, bytes: 2 + len }
}

function handlePublishPacket(view, start) {
	let offset = start
	const topicInfo = decodeString(view, offset)
	const topic = topicInfo.value
	offset += topicInfo.bytes

	const payloadBytes = view.slice(offset)
	const payloadText = utf8Decode(payloadBytes)
	let data = null
	try {
		data = JSON.parse(payloadText)
	} catch (e) {
		data = payloadText
	}

	let cmd = null
	let body = null
	if (typeof data === 'object' && data) {
		cmd = data.cmd
		body = data.data
	}
	if (cmd == CMD_TYPE.PRIVATE_MESSAGE) {
		uni.$emit('MQTT_PRIVATE_MESSAGE', body)
		return
	}
	if (cmd == CMD_TYPE.GROUP_MESSAGE) {
		uni.$emit('MQTT_GROUP_MESSAGE', body)
		return
	}
	uni.$emit('MQTT_MESSAGE', { topic: topic, data: data })
}

function clearTimers() {
	if (pingTimer) {
		clearInterval(pingTimer)
		pingTimer = null
	}
	if (reconnectTimer) {
		clearInterval(reconnectTimer)
		reconnectTimer = null
	}
}

function safeSend(bytes) {
	if (!socketTask) return
	socketTask.send({
		data: bytes.buffer
	})
}

function unique(list) {
	const map = {}
	const res = []
	for (let i = 0; i < list.length; i++) {
		const key = String(list[i])
		if (map[key]) continue
		map[key] = true
		res.push(list[i])
	}
	return res
}

function buildTopics() {
	const topics = []
	if (userId) {
		topics.push(`/user/message/${userId}`)
	}
	for (let i = 0; i < groupIds.length; i++) {
		topics.push(`/group/message/${groupIds[i]}`)
	}
	return unique(topics)
}

function connectSocket() {
	if (socketTask) {
		try {
			socketTask.close()
		} catch (e) {}
		socketTask = null
	}
	socketTask = uni.connectSocket({
		url: UNI_APP.WS_URL,
		header: {
			'content-type': 'application/json'
		},
		protocols: ['mqtt']
	})

	socketTask.onOpen(() => {
		const packet = buildConnectPacket({
			clientId: `boxim_${Date.now()}_${userId || 'guest'}`,
			username: UNI_APP.MQTT_USERNAME || 'mica',
			password: UNI_APP.MQTT_PASSWORD || '123456',
			keepAlive: 60
		})
		safeSend(packet)
	})

	function handleIncoming(raw) {
		try {
			let data = raw
			if (typeof data === 'string') {
				data = utf8Encode(data).buffer
			}
			const view = new Uint8Array(data)
			if (view.length < 2) return
			const type = view[0] >> 4
			const rlInfo = parseRemainingLength(view, 1)
			const bodyStart = 1 + rlInfo.bytes
			const bodyEnd = bodyStart + rlInfo.length
			const body = view.slice(bodyStart, bodyEnd)

			if (type == 2) {
				mqttConnected = true
				subscribeAll()
				startPing()
				flushOfflineQueue()
				return
			}
			if (type == 3) {
				handlePublishPacket(body, 0)
				return
			}
		} catch (e) {}
	}

	socketTask.onMessage((res) => {
		const raw = res.data
		if (raw && typeof raw === 'object') {
			if (raw instanceof ArrayBuffer) {
				handleIncoming(raw)
				return
			}
			if (raw.arrayBuffer) {
				raw.arrayBuffer().then((buf) => {
					handleIncoming(buf)
				}).catch(() => {})
				return
			}
		}
		handleIncoming(raw)
	})

	socketTask.onClose(() => {
		mqttConnected = false
		clearTimers()
	})
	socketTask.onError(() => {
		mqttConnected = false
		clearTimers()
	})
}

function startPing() {
	if (pingTimer) {
		clearInterval(pingTimer)
	}
	pingTimer = setInterval(() => {
		if (!mqttConnected) return
		safeSend(buildPingReqPacket())
	}, 25000)
}

function reconnectLoop() {
	if (reconnectTimer) {
		clearInterval(reconnectTimer)
	}
	reconnectTimer = setInterval(() => {
		if (mqttConnected) return
		if (!userId) return
		connectSocket()
	}, 5000)
}

function subscribeAll() {
	const topics = buildTopics()
	if (topics.length == 0) return
	subscribedTopics = topics
	const packet = buildSubscribePacket(topics)
	safeSend(packet)
}

function flushOfflineQueue() {
	if (!mqttConnected) return
	if (!offlineQueue.length) return
	const queue = offlineQueue
	offlineQueue = []
	for (let i = 0; i < queue.length; i++) {
		safeSend(queue[i])
	}
}

export function setUserId(id) {
	userId = id
	if (mqttConnected) {
		subscribeAll()
	}
}

export function setGroupIds(ids) {
	groupIds = Array.isArray(ids) ? ids : []
	if (mqttConnected) {
		subscribeAll()
	}
}

export function mqttConnect() {
	if (mqttConnected) return
	connectSocket()
	reconnectLoop()
}

export function mqttPublish(msg) {
	const topic = `/000001`
	const packet = buildPublishPacket(topic, msg)
	if (!mqttConnected) {
		offlineQueue.push(packet)
		return
	}
	safeSend(packet)
}

export function mqttDisconnect() {
	clearTimers()
	if (socketTask) {
		try {
			socketTask.close()
		} catch (e) {}
		socketTask = null
	}
	mqttConnected = false
	subscribedTopics = []
	offlineQueue = []
}

export function mqttReconnected() {}
