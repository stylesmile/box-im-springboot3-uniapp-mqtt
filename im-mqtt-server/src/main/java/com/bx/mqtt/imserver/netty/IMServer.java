package com.bx.mqtt.imserver.netty;

public interface IMServer {

    boolean isReady();

    void start();

    void stop();
}
