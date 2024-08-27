package com.bx.implatform.mapper;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.bx.implatform.entity.PrivateMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * @author Stylesmile
 */
@Mapper
public interface PrivateMessageMapper extends BaseMapper<PrivateMessage> {

    /**
     * 根据用户id插入消息
     * @param privateMessage 消息
     * @param tableName 表明
     */
    void insertByUserId(PrivateMessage privateMessage, String tableName);

    /**
     * 根据用户id查询消息
     *
     * @param userId    查询条件
     * @param tableName 表名
     * @return 消息列表
     */
    List<PrivateMessage> listByUserId(Long userId, String tableName);

    /**
     * 修改消息状态
     * @param tableName 已读
     * @param recvId 接收人
     * @param sendId 发送人
     * @param status 状态
     */
    void updateStatus(String tableName, Long recvId, Long sendId, Integer status);


    /**
     * 根据id查询消息
     * @param id id
     * @return 消息
     */
    @SuppressWarnings("all")
    @Select("select * from ${tableName} where id = #{id})")
    PrivateMessage getById(Long id);

    /**
     * 根据条件查询消息
     * @param tableName 表名
     * @param sendId 发送人
     * @param recvId 接收人
     * @param status 状态
     * @return 消息
     */
    PrivateMessage getOneByCondition(String tableName, long sendId, long recvId, Integer status);
    /**
     * 根据条件查询消息
     * @param tableName 表名
     * @param sendId 发送人
     * @param recvId 接收人
     * @param status 状态
     * @return 消息
     */
    List<PrivateMessage> listMyMessage(String tableName, long sendId, long recvId, Integer status);
    /**
     * 修改消息状态
     *
     * @param tableName 已读
     * @param list      接收人
     * @param status    状态
     */
    void updateStatusBatch(String tableName, List<Long> list, Integer status);
}
