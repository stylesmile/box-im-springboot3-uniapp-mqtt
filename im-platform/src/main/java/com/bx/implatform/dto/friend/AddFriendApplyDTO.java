package com.bx.implatform.dto.friend;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * @author Stylesmile
 */
@Data
@Schema(description = "好友申请")
public class AddFriendApplyDTO {

    @NotNull(message = "好友id不可为空")
    @Schema(description = "朋友id")
    private Long friendId;

    @Schema(description = "申请理由")
    private String reason;
}
