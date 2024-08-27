package com.bx.implatform.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.bx.imclient.IMClient;
import com.bx.imclient.sender.MqttClientService;
import com.bx.imcommon.contant.IMConstant;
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
import com.bx.implatform.common.util.BeanUtils;
import com.bx.implatform.common.util.LambdaToSqlUtil;
import com.bx.implatform.common.util.SensitiveFilterUtil;
import com.bx.implatform.common.util.TableNameUtils;
import com.bx.implatform.dto.PrivateMessageDTO;
import com.bx.implatform.entity.Friend;
import com.bx.implatform.entity.PrivateMessage;
import com.bx.implatform.mapper.PrivateMessageMapper;
import com.bx.implatform.service.IFriendService;
import com.bx.implatform.service.IPrivateMessageService;
import com.bx.implatform.vo.PrivateMessageVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.time.DateUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrivateMessageServiceImpl extends ServiceImpl<PrivateMessageMapper, PrivateMessage> implements IPrivateMessageService {

    private final IFriendService friendService;
    private final IMClient imClient;
    private final SensitiveFilterUtil sensitiveFilterUtil;
    private final MqttClientService mqttClientService;
    private final TableNameUtils tableNameUtils;

    @Override
    public Long sendMessage(PrivateMessageDTO dto) {
        UserSession session = SessionContext.getSession();
        Long userId = session.getUserId();
        Boolean isFriends = friendService.isFriend(session.getUserId(), dto.getRecvId());
        if (Boolean.FALSE.equals(isFriends)) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "您已不是对方好友，无法发送消息");
        }

        // 过滤消息内容
        String content = sensitiveFilterUtil.filter(dto.getContent());
        dto.setContent(content);
        // 推送消息
        PrivateMessageVO msgInfo = BeanUtils.copyProperties(dto, PrivateMessageVO.class);
        msgInfo.setSendId(userId);
        msgInfo.setStatus(MessageStatus.UNSEND.code());
        msgInfo.setSendTime(new Date());

        IMPrivateMessage<PrivateMessageVO> sendMessage = new IMPrivateMessage<>();
        sendMessage.setSender(new IMUserInfo(session.getUserId(), session.getTerminal()));
        sendMessage.setRecvId(msgInfo.getRecvId());
        sendMessage.setSendToSelf(true);
        sendMessage.setData(msgInfo);
        sendMessage.setSendResult(true);

        IMSendInfo<Object> sendInfo = new IMSendInfo<>();
        sendInfo.setCmd(IMCmdType.PRIVATE_MESSAGE.code());
        sendInfo.setData(sendMessage.getData());

        // 给mqtt 发消息
//        mqttClientService.publish(msgInfo.getRecvId(), JSON.toJSONString(msgInfo));
        imClient.sendPrivateMessage(sendMessage);
        log.info("发送私聊消息，发送id:{},接收id:{}，内容:{}", session.getUserId(), dto.getRecvId(), dto.getContent());


        // 保存消息
        PrivateMessage msg = BeanUtils.copyProperties(dto, PrivateMessage.class);
        msg.setSendId(session.getUserId());
        msg.setStatus(MessageStatus.UNSEND.code());
        msg.setSendTime(new Date());
        msg.setContent(content);
        this.save(msg);
        return msg.getId();
    }

    @Override
    public void recallMessage(Long id) {
        UserSession session = SessionContext.getSession();
        PrivateMessage msg = this.baseMapper.getById(id);
        if (Objects.isNull(msg)) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "消息不存在");
        }
        if (!msg.getSendId().equals(session.getUserId())) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "这条消息不是由您发送,无法撤回");
        }
        int value = 1000;
        if (System.currentTimeMillis() - msg.getSendTime().getTime() > IMConstant.ALLOW_RECALL_SECOND * value) {
            throw new GlobalException(ResultCode.PROGRAM_ERROR, "消息已发送超过5分钟，无法撤回");
        }
        // 修改消息状态
        msg.setStatus(MessageStatus.RECALL.code());
        this.updateById(msg);
        // 推送消息
        PrivateMessageVO msgInfo = BeanUtils.copyProperties(msg, PrivateMessageVO.class);
        msgInfo.setType(MessageType.RECALL.code());
        msgInfo.setSendTime(new Date());
        msgInfo.setContent("对方撤回了一条消息");

        IMPrivateMessage<PrivateMessageVO> sendMessage = new IMPrivateMessage<>();
        sendMessage.setSender(new IMUserInfo(session.getUserId(), session.getTerminal()));
        sendMessage.setRecvId(msgInfo.getRecvId());
        sendMessage.setSendToSelf(false);
        sendMessage.setData(msgInfo);
        sendMessage.setSendResult(false);
        imClient.sendPrivateMessage(sendMessage);

        // 推给自己其他终端
        msgInfo.setContent("你撤回了一条消息");
        sendMessage.setSendToSelf(true);
        sendMessage.setRecvTerminals(Collections.emptyList());
        imClient.sendPrivateMessage(sendMessage);
        log.info("撤回私聊消息，发送id:{},接收id:{}，内容:{}", msg.getSendId(), msg.getRecvId(), msg.getContent());
    }

    @Override
    public List<PrivateMessageVO> findHistoryMessage(Long friendId, Long page, Long size) {
        page = page > 0 ? page : 1;
        size = size > 0 ? size : 10;
        Long userId = SessionContext.getSession().getUserId();
        long stIdx = (page - 1) * size;
        QueryWrapper<PrivateMessage> wrapper = new QueryWrapper<>();
        wrapper.lambda().and(wrap -> wrap.and(
                                wp -> wp.eq(PrivateMessage::getSendId, userId)
                                        .eq(PrivateMessage::getRecvId, friendId))
                        .or(wp -> wp.eq(PrivateMessage::getRecvId, userId)
                                .eq(PrivateMessage::getSendId, friendId)))
                .ne(PrivateMessage::getStatus, MessageStatus.RECALL.code())
                .orderByDesc(PrivateMessage::getId)
                .last("limit " + stIdx + "," + size);
        long sendId = friendId;
        long recvId = userId;
        String tableName = tableNameUtils.getPrivateMessageTableNameByUserId(recvId);
        List<PrivateMessage> messages = this.baseMapper.listMyMessage(tableName,sendId,recvId, MessageStatus.READED.code());

//        List<PrivateMessage> messages = this.list(wrapper);
        List<PrivateMessageVO> messageInfos = messages.stream().map(m -> BeanUtils.copyProperties(m, PrivateMessageVO.class)).collect(Collectors.toList());
        log.info("拉取聊天记录，用户id:{},好友id:{}，数量:{}", userId, friendId, messageInfos.size());
        return messageInfos;
    }


    @Override
    public List<PrivateMessageVO> loadMessage(Long minId) {
        UserSession session = SessionContext.getSession();
        long userId = session.getUserId();
        List<Friend> friends = friendService.findFriendByUserId(session.getUserId());
        if (friends.isEmpty()) {
            return new ArrayList<>();
        }
        List<Long> friendIds = friends.stream().map(Friend::getFriendId).collect(Collectors.toList());
        // 获取当前用户的消息
        LambdaQueryWrapper<PrivateMessage> queryWrapper = Wrappers.lambdaQuery();
        // 只能拉取最近1个月的
        Date minDate = DateUtils.addMonths(new Date(), -1);
        queryWrapper.gt(PrivateMessage::getId, minId)
                .ge(PrivateMessage::getSendTime, minDate)
                .ne(PrivateMessage::getStatus, MessageStatus.RECALL.code())
                .and(wrap -> wrap.and(
                                wp -> wp.eq(PrivateMessage::getSendId, session.getUserId())
                                        .in(PrivateMessage::getRecvId, friendIds))
                        .or(wp -> wp.eq(PrivateMessage::getRecvId, session.getUserId())
                                .in(PrivateMessage::getSendId, friendIds)))
                .orderByAsc(PrivateMessage::getId)
                .last("limit 100");

//        List<PrivateMessage> messages = this.list(queryWrapper);
        String tableName = tableNameUtils.getPrivateMessageTableNameByUserId(userId);
        List<PrivateMessage> messages = this.baseMapper.listByUserId(userId, tableName);
        // 更新发送状态
        List<Long> ids = messages.stream()
                .filter(m -> !m.getSendId().equals(session.getUserId()) && m.getStatus().equals(MessageStatus.UNSEND.code()))
                .map(PrivateMessage::getId)
                .collect(Collectors.toList());
        if (!ids.isEmpty()) {
//            LambdaUpdateWrapper<PrivateMessage> updateWrapper = Wrappers.lambdaUpdate();
//            updateWrapper.in(PrivateMessage::getId, ids)
//                    .set(PrivateMessage::getStatus, MessageStatus.SENDED.code());
//            this.update(updateWrapper);
            String tableName1 = tableNameUtils.getPrivateMessageTableNameByUserId(userId);
            this.baseMapper.updateStatusBatch(tableName1, ids, MessageStatus.READED.code());
        }
        log.info("拉取消息，用户id:{},数量:{}", session.getUserId(), messages.size());
        return messages.stream().map(m -> BeanUtils.copyProperties(m, PrivateMessageVO.class)).collect(Collectors.toList());
    }


    @Transactional(rollbackFor = Exception.class)
    @Override
    public void readedMessage(Long friendId) {
        UserSession session = SessionContext.getSession();
        // 推送消息
        PrivateMessageVO msgInfo = new PrivateMessageVO();
        msgInfo.setType(MessageType.READED.code());
        msgInfo.setSendTime(new Date());
        msgInfo.setSendId(session.getUserId());
        msgInfo.setRecvId(friendId);
        IMPrivateMessage<PrivateMessageVO> sendMessage = new IMPrivateMessage<>();
        sendMessage.setSender(new IMUserInfo(session.getUserId(), session.getTerminal()));
        sendMessage.setRecvId(friendId);
        sendMessage.setSendToSelf(true);
        sendMessage.setData(msgInfo);
        sendMessage.setSendResult(false);
        imClient.sendPrivateMessage(sendMessage);
        // 修改消息状态为已读
//        LambdaUpdateWrapper<PrivateMessage> updateWrapper = Wrappers.lambdaUpdate();
//        updateWrapper.eq(PrivateMessage::getSendId, friendId)
//                .eq(PrivateMessage::getRecvId, session.getUserId())
//                .eq(PrivateMessage::getStatus, MessageStatus.SENDED.code())
//                .set(PrivateMessage::getStatus, MessageStatus.READED.code());
//        this.update(updateWrapper);
        Long recvId = session.getUserId();
        Long sendId = friendId;
        String tableName = tableNameUtils.getPrivateMessageTableNameByUserId(friendId);
        this.baseMapper.updateStatus(tableName, recvId, sendId, MessageStatus.READED.code());
        log.info("消息已读，接收方id:{},发送方id:{}", session.getUserId(), friendId);
    }


    @Override
    public Long getMaxReadedId(Long friendId) {
        UserSession session = SessionContext.getSession();
//        LambdaQueryWrapper<PrivateMessage> wrapper = Wrappers.lambdaQuery();
//        wrapper.eq(PrivateMessage::getSendId, session.getUserId())
//                .eq(PrivateMessage::getRecvId, friendId)
//                .eq(PrivateMessage::getStatus, MessageStatus.READED.code())
//                .orderByDesc(PrivateMessage::getId)
//                .select(PrivateMessage::getId)
//                .last("limit 1");
//        PrivateMessage message = this.baseMapper.getOne(wrapper);

        long sendId = friendId;
        long recvId = session.getUserId();
        String tableName = tableNameUtils.getPrivateMessageTableNameByUserId(recvId);
        PrivateMessage message = this.baseMapper.getOneByCondition(tableName,sendId,recvId, MessageStatus.READED.code());
        if (Objects.isNull(message)) {
            return -1L;
        }
        return message.getId();
    }

    @Override
    public boolean save(PrivateMessage dto) {
        // 发送人消息
        String tableName = tableNameUtils.getPrivateMessageTableNameByUserId(dto.getSendId());
        this.baseMapper.insertByUserId(dto, tableName);
        // 接收人消息
        String tableName2 = tableNameUtils.getPrivateMessageTableNameByUserId(dto.getSendId());
        if (!tableName.equals(tableName2)) {
            this.baseMapper.insertByUserId(dto, tableName2);
        }
        return false;
    }

}
