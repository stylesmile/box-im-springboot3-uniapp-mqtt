package com.bx.implatform.common.enums;

import lombok.AllArgsConstructor;

/**
 * @author Stylesmile
 */

@AllArgsConstructor
public enum MessageType {
    /**
     * 文字
     */
    TEXT(0, "文字"),
    /**
     * 图片
     */
    IMAGE(1, "图片"),
    /**
     * 文件
     */
    FILE(2, "文件"),
    /**
     * 音频
     */
    AUDIO(3, "音频"),
    /**
     * 视频
     */
    VIDEO(4, "视频"),
    /**
     * 撤回
     */
    RECALL(10, "撤回"),
    /**
     * 已读
     */
    READED(11, "已读"),
    /**
     * 加好友申请
     */
    ADD_FRIEND_APPLY(20, "加好友申请"),

    /**
     * 加群申请
     */
    ADD_GROUP_APPLY(21, "加群申请"),
    /**
     * 加好友申请回复
     */
    ADD_FRIEND_APPLY_REPLY(22, "加好友申请回复"),
    /**
     * 加群申请
     */
    ADD_GROUP_APPLY_REPLY(23, "加群申请回复"),

    /**
     * 呼叫
     */
    RTC_CALL(101, "呼叫"),
    /**
     * 接受
     */
    RTC_ACCEPT(102, "接受"),
    /**
     * 拒绝
     */
    RTC_REJECT(103, "拒绝"),
    /**
     * 取消呼叫
     */
    RTC_CANCEL(104, "取消呼叫"),
    /**
     * 呼叫失败
     */
    RTC_FAILED(105, "呼叫失败"),
    /**
     * 挂断
     */
    RTC_HANDUP(106, "挂断"),
    /**
     * 同步candidate
     */
    RTC_CANDIDATE(107, "同步candidate");

    private final Integer code;

    private final String desc;


    public Integer code() {
        return this.code;
    }
}
