package com.bx.implatform.common.util;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;

/**
 * @author cc
 */
public class LambdaToSqlUtil {

    public static String lambdaQueryWrapperToSql(LambdaQueryWrapper<?> wrapper, String tableName) {
        // 转换为 SQL 片段
        String targetSql = wrapper.getTargetSql();
        // 构建 SQL
        StringBuffer sql = new StringBuffer("SELECT * FROM ").append(tableName).append(" WHERE ");
        sql.append(targetSql).append(" AND ");
        // 去掉最后一个 "AND"
        if (sql.length() > 0) {
            sql.setLength(sql.length() - 5);
        }
        return sql.toString();
    }
}
