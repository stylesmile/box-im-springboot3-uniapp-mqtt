// 兼容版录音模块 - UniAppX
// 注意：此版本为简化兼容版本，不依赖 js-audio-recorder
import UNI_APP from './env.js';

let rc = null;
let audioContext = null;

let start = () => {
    return new Promise((resolve, reject) => {
        // 使用 uni-app 内置录音 API
        const recorderManager = uni.getRecorderManager();
        rc = recorderManager;
        
        recorderManager.start({
            duration: 60000, // 最长录音时间
            sampleRate: 16000, // 采样率
            numberOfChannels: 1, // 录音通道数
            encodeBitRate: 48000, // 编码码率
            format: 'mp3' // 音频格式
        });
        
        recorderManager.onStart(() => {
            console.log('录音开始');
            resolve();
        });
        
        recorderManager.onError((err) => {
            console.error('录音错误', err);
            reject(err);
        });
    });
};

let pause = () => {
    if (rc) {
        rc.pause();
    }
};

let close = () => {
    if (rc) {
        rc.stop();
        rc = null;
    }
};

let upload = () => {
    return new Promise((resolve, reject) => {
        rc.onStop((res) => {
            const tempFilePath = res.tempFilePath;
            const duration = Math.floor(res.duration / 1000);
            
            // 上传文件
            uni.uploadFile({
                url: UNI_APP.BASE_URL + '/file/upload',
                header: {
                    accessToken: uni.getStorageSync("loginInfo")?.accessToken || ''
                },
                filePath: tempFilePath,
                name: 'file',
                success: (res) => {
                    try {
                        let r = JSON.parse(res.data);
                        if (r.code != 200) {
                            console.log(res);
                            reject(r.message);
                        } else {
                            const data = {
                                duration: duration,
                                url: r.data
                            };
                            resolve(data);
                        }
                    } catch (e) {
                        reject(e);
                    }
                },
                fail: (e) => {
                    reject(e);
                }
            });
        });
        
        rc.stop();
    });
};

export {
    start,
    pause,
    close,
    upload
};
