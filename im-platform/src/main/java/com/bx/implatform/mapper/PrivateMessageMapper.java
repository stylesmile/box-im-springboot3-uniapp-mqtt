package com.bx.implatform.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.bx.implatform.entity.PrivateMessage;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * @author Stylesmile
 */
@Mapper
public interface PrivateMessageMapper extends BaseMapper<PrivateMessage> {

    void insertByUserId(PrivateMessage privateMessage, String tableName);
}
