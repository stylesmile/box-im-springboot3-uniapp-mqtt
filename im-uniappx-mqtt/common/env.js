// 设置环境(打包前修改此变量)
const ENV = "DEV";
const UNI_APP = {}
if(ENV=="DEV"){
    UNI_APP.BASE_URL = "http://127.0.0.1:5020/api";
    UNI_APP.WS_URL = "ws://127.0.0.1:8083";
    UNI_APP.MQTT_USERNAME = "mica";
    UNI_APP.MQTT_PASSWORD = "123456";
}
if(ENV=="PROD"){
    UNI_APP.BASE_URL = "http://127.0.0.1:5020/api";
    UNI_APP.WS_URL = "tcp://127.0.0.1:8083/im";
    UNI_APP.MQTT_USERNAME = "mica";
    UNI_APP.MQTT_PASSWORD = "123456";
}
export default UNI_APP
