package com.stylesmile.im;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * @author wsq
 */
@SpringBootApplication
public class MqttClientApplication {

	/**
	 * 先启动 im-mqtt-server 再启动本项目，进行测试
	 */
	public static void main(String[] args) {
		SpringApplication.run(MqttClientApplication.class, args);
	}

}
