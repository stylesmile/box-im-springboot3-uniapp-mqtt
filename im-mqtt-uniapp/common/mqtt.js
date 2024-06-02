import mqtt from 'mqtt' //引入mqtt依赖

var client
let mqttConnected = false  //mqtt连接状态，这个可以不要，直接查询client.connected即可
const publishTopic = '/000001'  //发布Topic
const loginInfo = uni.getStorageSync("loginInfo");
const MQTT_IP = '127.0.0.1:8083' //mqtt地址端口
const MQTT_OPTIONS = {
    connectTimeout: 5000,      //连接超时时间
    clientId: '/user/1',  //clientId不能重复，这里可以随机生成
    username: 'test',         //用户名
    password: 'test',         //密码
    clean: false
}

//创建客户端连接
export function mqttConnect() {
    client = mqtt.connect('mqtt://' + MQTT_IP, MQTT_OPTIONS, function (err) {
        console.log(err)
    })
    this.connect();
    this.message();
    // this.connect().then(
    //     client.on('connect', function () {
    //         console.log('连接成功')
    //         mqttConnected = true
    //     }).then(message
    //     )
    // )
    this.mqttPublish("1234")
}
// 建立链接
export function connect() {
    client.on('connect', function () {
        console.log('mqtt连接成功')
        mqttConnected = true
    })
    if (!mqttConnected) {
        client.on('reconnect', function () {
            console.log('mqtt连接成功')
            mqttConnected = true
        })
    }
}
//接收消息
export function message() {
    let your_topic = "/user/message/" + loginInfo.userId;
    this.connect();
    // 订阅主题
    client.on("connect", () => {
        client.subscribe(your_topic, (err) => {
            if (err) {
                console.log('订阅失败：' + err);
            } else {
                console.log('成功订阅topic: ' + your_topic + ' ' + err);
            }
        });
    }).on('message', function (your_topic, message) {
        // client.on('message', function (your_topic, message) {
        // 接收消息
        // message is Buffer
        // Creating textDecoder instance
        let decoder = new TextDecoder("utf-8");
        // Using decode method to get string output
        let str = decoder.decode(message);
        console.log("收到消息，" + str)
        // client.end()
    })
}



export function mqttPublish(msg) {
    if (mqttConnected) {
        // if(mqttConnected){
        client.publish(publishTopic, msg, {qos: 1, retain: false});//hello mqtt +
        console.log('发布了一条消息', msg)
    } else {
        uni.showToast({
            title: 'MQTT服务器未连接',
            icon: 'none'
        });
    }
}

//断开连接
export function mqttDisconnect() {
    console.log('mqttConnected', mqttConnected)
    console.log('client', client)
    if (mqttConnected) {
        client.end(true)
        mqttConnected = false
    }
}
export function mqttReconnected() {
    if (!mqttConnected) {
        client.on('reconnect', function () {
            console.log('连接成功')
            mqttConnected = true
        })
    }
}
