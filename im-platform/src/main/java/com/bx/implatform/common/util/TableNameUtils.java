package com.bx.implatform.common.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class TableNameUtils {
    @Value("${platform.privateMessageTableUserNumber}")
    private Integer privateMessageTableUserNumber;

    @Value("${platform.groupMessageTableGroupNumber}")
    private Integer groupMessageTableGroupNumber;

    /**
     * 通过用户id 获取 私聊消息表 名称
     *
     * @param userId 用户id
     * @return String
     */
    public String getPrivateMessageTableNameByUserId(long userId) {
        return "im_private_message_" + (userId / (privateMessageTableUserNumber));
    }

    /**
     * 通过用户id 获取 群聊消息表 名称
     *
     * @param groupId 用户id
     * @return String
     */
    public String getGroupMessageTableNameByGroupId(long groupId) {
        return "im_group_message_" + (groupId / (privateMessageTableUserNumber));
    }
}
