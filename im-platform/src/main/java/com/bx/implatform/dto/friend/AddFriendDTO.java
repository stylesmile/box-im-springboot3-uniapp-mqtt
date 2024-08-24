package com.bx.implatform.dto.friend;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * @author Stylesmile
 */
@Data
@Schema(description = "好友申请")
public class AddFriendDTO {
    @Schema(description = "朋友id")
    private Long friendId;
    @Schema(description = "朋友申请记录id")
    private Long friendApplyId;
}
