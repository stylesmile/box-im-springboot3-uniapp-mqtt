package com.bx.implatform.service;

import com.bx.implatform.dto.AddFriendApplyDTO;

/**
 * @author stylesmile
 */
public interface IFriendApplyService {

    /**
     * 添加好友申请，互相建立好友关系
     *
     * @param friendId 好友的用户id
     */
    void addFriendApply(AddFriendApplyDTO friendId);

    /**
     * 好友申请消息回复
     * @param addFriendApplyDTO 参数
     */
    void friendApplyReply(AddFriendApplyDTO addFriendApplyDTO);
}
