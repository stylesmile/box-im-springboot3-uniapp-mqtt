// 兼容版录音模块 - UniAppX App端
import UNI_APP from './env.js';

let start = () => {
    return new Promise((resolve, reject) => {
        const recorderManager = uni.getRecorderManager();
        
        recorderManager.start({
            duration: 60000,
            sampleRate: 16000,
            numberOfChannels: 1,
            encodeBitRate: 48000,
            format: 'mp3'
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
    const recorderManager = uni.getRecorderManager();
    recorderManager.pause();
};

let close = () => {
    const recorderManager = uni.getRecorderManager();
    recorderManager.stop();
};

let upload = () => {
    return new Promise((resolve, reject) => {
        const recorderManager = uni.getRecorderManager();
        
        recorderManager.onStop((res) => {
            const tempFilePath = res.tempFilePath;
            const duration = Math.floor(res.duration / 1000);
            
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
        
        recorderManager.stop();
    });
};

export {
    start,
    pause,
    close,
    upload
};
