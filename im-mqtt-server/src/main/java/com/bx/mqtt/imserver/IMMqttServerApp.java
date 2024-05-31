package com.bx.mqtt.imserver;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableAsync
@EnableScheduling
@ComponentScan(basePackages = {"com.bx"})
@SpringBootApplication
public class IMMqttServerApp {

    public static void main(String[] args) {
        SpringApplication.run(IMMqttServerApp.class, args);
    }

}
