import mqtt from 'mqtt' //引入mqtt依赖

var client
let mqttConnected = false  //mqtt连接状态，这个可以不要，直接查询client.connected即可
const publishTopic = '/user/3'  //发布Topic
const MQTT_IP = '127.0.0.1:8083' //mqtt地址端口
const MQTT_OPTIONS = {
    connectTimeout: 5000,      //连接超时时间
    clientId: 'user_1',  //clientId不能重复，这里可以随机生成
    username: 'test',         //用户名
    password: 'test',         //密码
    clean: false
}

//创建客户端连接
export function mqttConnect() {
    client = mqtt.connect('mqtt://' + MQTT_IP, MQTT_OPTIONS, function (err) {
        console.log(err)
    })
    // #ifdef H5
    // client = mqtt.connect('ws://' + MQTT_IP, MQTT_OPTIONS,function(err){
    //     console.log(err)
    // })
    // #endif
    // #ifdef MP-WEIXIN||APP-PLUS
    // client = mqtt.connect('wx://' + MQTT_IP, MQTT_OPTIONS,function(err){
    //     console.log(err)
    // })
    // #endif

    client.on('connect', function () {
        console.log('连接成功')
        mqttConnected = true
    })
    if (!mqttConnected) {
        client.on('reconnect', function () {
            console.log('连接成功')
            mqttConnected = true
        })
    }
    // client
    // .on('connect', function () {
    //     console.log('连接成功')
    //     mqttConnected = true
    // }).on('reconnect', function (error) {
    //     console.log('正在重连...', error)
    //     mqttConnected = false
    // }).on('error', function (error) {
    //     console.log('连接失败...', error)
    //     mqttConnected = false
    // }).on('end', function () {
    //     console.log('连接断开')
    //     mqttConnected = false
    // }).on('close', function () {
    //     console.log('连接关闭')
    //     mqttConnected = false
    // }).on('offline', function () {
    //     console.log('客户端下线')
    // });
    // client.on("connect", () => {
    //     console.log('已连接到MQTT代理服务器');
    //     client.subscribe(your_topic, (err) => {
    //         if (err) {
    //             // console.log('成功订阅topic: your_topic');
    //             console.error('订阅失败：'+ err);
    //         } else {
    //             console.log('成功订阅topic: your_topic');
    //         }
    //     });
    // });
    let your_topic = "/user/2"
    // while (mqttConnected){
    //     // 订阅特定的topic
    //     client.subscribe(your_topic, (err) => {
    //         debugger
    //         if (err) {
    //             // console.log('成功订阅topic: your_topic');
    //             console.error('订阅失败：' + err);
    //         } else {
    //             console.log('成功订阅topic: ' + your_topic + ' ' + err);
    //         }
    //     });
    // }
    // 订阅主题
    client.on("connect", () => {
        client.subscribe(your_topic, (err) => {
            if (err) {
                console.error('订阅失败：' + err);
            } else {
                console.log('成功订阅topic: ' + your_topic + ' ' + err);
            }
        });
    });
    // 接收消息
    // client.on('message', function (topic, message) {
    client.on('message', function (your_topic, message) {
        // message is Buffer
        // Creating textDecoder instance
        let decoder = new TextDecoder("utf-8");
        // Using decode method to get string output
        let str = decoder.decode(message);
        console.log("收到消息，"+str)
        // client.end()
    })
}

//发布消息
export function mqttPublish(msg) {
    if (true) {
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
