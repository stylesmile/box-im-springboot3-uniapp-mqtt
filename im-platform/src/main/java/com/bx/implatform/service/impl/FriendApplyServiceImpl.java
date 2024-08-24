package com.bx.implatform.service.impl;

import com.bx.imclient.IMClient;
import com.bx.imcommon.enums.IMCmdType;
import com.bx.imcommon.model.IMPrivateMessage;
import com.bx.imcommon.model.IMSendInfo;
import com.bx.imcommon.model.IMUserInfo;
import com.bx.implatform.common.enums.MessageStatus;
import com.bx.implatform.common.enums.MessageType;
import com.bx.implatform.common.enums.ResultCode;
import com.bx.implatform.common.exception.GlobalException;
import com.bx.implatform.common.session.SessionContext;
import com.bx.implatform.common.session.UserSession;
import com.bx.implatform.common.util.SensitiveFilterUtil;
import com.bx.implatform.dto.AddFriendApplyDTO;
import com.bx.implatform.entity.PrivateMessage;
import com.bx.implatform.service.IFriendApplyService;
import com.bx.implatform.vo.PrivateMessageVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.aop.framework.AopContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;

import static com.bx.implatform.common.enums.MessageType.ADD_FRIEND_APPLY;

/**
 * @author Administrator
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FriendApplyServiceImpl implements IFriendApplyService {

    private final PrivateMessageServiceImpl privateMessageService;
    private final SensitiveFilterUtil sensitiveFilterUtil;
    private final IMClient imClient;
    @Transactional(rollbackFor = Exception.class)
    @Override
    public void addFriendApply(AddFriendApplyDTO addFriendApplyDTO) {
        long friendId = addFriendApplyDTO.getFriendId();
        long userId = SessionContext.getSession().getUserId();
        if (userId == friendId) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "不允许添加自己为好友");
        }
        sendFriendApplyMessage(addFriendApplyDTO);
    }

    @Transactional(rollbackFor = Exception.class)
    @Override
    public void friendApplyReply(AddFriendApplyDTO addFriendApplyDTO) {
        long friendId = addFriendApplyDTO.getFriendId();
        long userId = SessionContext.getSession().getUserId();
        if (userId == friendId) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "不允许添加自己为好友");
        }
        //好友申请消息回复
        friendApplyReplyMessage(addFriendApplyDTO);
    }

    /**
     * 发送好友消息
     * @param addFriendApplyDTO 好友申请信息
     */
    public void sendFriendApplyMessage(AddFriendApplyDTO addFriendApplyDTO) {
        long friendId = addFriendApplyDTO.getFriendId();
        UserSession session = SessionContext.getSession();
        // 过滤消息内容
        String content = sensitiveFilterUtil.filter(addFriendApplyDTO.getReason());
        Date date = new Date();

        PrivateMessageVO privateMessageVO = PrivateMessageVO.builder()
                .type(ADD_FRIEND_APPLY.code())
                .content(content)
                .sendId(session.getUserId())
                .recvId(friendId)
                .status(MessageStatus.UNSEND.code())
                .sendTime(date)
                .build();
        // 推送消息
        IMPrivateMessage<PrivateMessageVO> sendMessage = new IMPrivateMessage<>();
        sendMessage.setSender(new IMUserInfo(session.getUserId(), session.getTerminal()));
        sendMessage.setRecvId(privateMessageVO.getRecvId());
        sendMessage.setSendToSelf(true);
        sendMessage.setData(privateMessageVO);
        sendMessage.setSendResult(true);

        IMSendInfo<Object> sendInfo = new IMSendInfo<>();
        sendInfo.setCmd(IMCmdType.PRIVATE_MESSAGE.code());
        sendInfo.setData(sendMessage.getData());

        // 给mqtt 发消息
        imClient.sendPrivateMessage(sendMessage);
        log.debug("发送私聊消息，发送id:{},接收id:{}，内容:{}", session.getUserId(), privateMessageVO.getRecvId(), privateMessageVO.getContent());

        PrivateMessage msg = PrivateMessage.builder()
                .type(MessageType.ADD_FRIEND_APPLY.code())
                .content(content)
                .sendId(session.getUserId())
                .recvId(friendId)
                .status(MessageStatus.UNSEND.code())
                .sendTime(date)
                .build();
        // 保存消息
        privateMessageService.save(msg);
    }
    /**
     * 好友申请消息回复
     * @param addFriendApplyDTO 好友申请信息
     */
    public void friendApplyReplyMessage(AddFriendApplyDTO addFriendApplyDTO) {
        long friendId = addFriendApplyDTO.getFriendId();
        UserSession session = SessionContext.getSession();
        // 过滤消息内容
        String content = sensitiveFilterUtil.filter(addFriendApplyDTO.getReason());
        Date date = new Date();

        PrivateMessageVO privateMessageVO = PrivateMessageVO.builder()
                .type(MessageType.ADD_FRIEND_APPLY_REPLY.code())
                .content(content)
                .sendId(session.getUserId())
                .recvId(friendId)
                .status(MessageStatus.UNSEND.code())
                .sendTime(date)
                .build();

        // 推送消息
        IMPrivateMessage<PrivateMessageVO> sendMessage = new IMPrivateMessage<>();
        sendMessage.setSender(new IMUserInfo(session.getUserId(), session.getTerminal()));
        sendMessage.setRecvId(privateMessageVO.getRecvId());
        sendMessage.setSendToSelf(true);
        sendMessage.setData(privateMessageVO);
        sendMessage.setSendResult(true);

        IMSendInfo<Object> sendInfo = new IMSendInfo<>();
        sendInfo.setCmd(IMCmdType.PRIVATE_MESSAGE.code());
        sendInfo.setData(sendMessage.getData());

        // 给mqtt 发消息
        imClient.sendPrivateMessage(sendMessage);
        log.debug("发送私聊消息，发送id:{},接收id:{}，内容:{}", session.getUserId(), privateMessageVO.getRecvId(), privateMessageVO.getContent());

        PrivateMessage msg = PrivateMessage.builder()
                .type(ADD_FRIEND_APPLY.code())
                .content(content)
                .sendId(session.getUserId())
                .recvId(friendId)
                .status(MessageStatus.UNSEND.code())
                .sendTime(date)
                .build();
        // 保存消息
        privateMessageService.save(msg);
    }
}
