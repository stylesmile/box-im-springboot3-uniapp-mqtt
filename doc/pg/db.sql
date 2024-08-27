
CREATE SEQUENCE if not exists id_seq_im_friend
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000003
CACHE 1;

CREATE SEQUENCE if not exists id_seq_im_group
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000000
CACHE 1;

CREATE SEQUENCE if not exists id_seq_im_group_member
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000000
CACHE 1;

CREATE SEQUENCE if not exists id_seq_im_group_message
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000000
CACHE 1;

CREATE SEQUENCE if not exists id_seq_im_private_message
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000000
CACHE 1;


CREATE SEQUENCE if not exists id_seq_im_user
INCREMENT 1
MINVALUE 1
MAXVALUE 9223372036854775807
START 10000000
CACHE 1;
--alter table im_user alter column "id" set default nextval('id_seq_im_user');





-- ----------------------------
-- Table structure for im_friend
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_friend";
CREATE TABLE "public"."im_friend" (
                                      "id" int8 NOT NULL DEFAULT nextval('id_seq_im_friend'::regclass),
                                      "user_id" int8 NOT NULL,
                                      "friend_id" int8 NOT NULL,
                                      "friend_nick_name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                      "friend_head_image" varchar(255) COLLATE "pg_catalog"."default",
                                      "created_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_friend"."id" IS 'id';
COMMENT ON COLUMN "public"."im_friend"."user_id" IS '用户id';
COMMENT ON COLUMN "public"."im_friend"."friend_id" IS '好友id';
COMMENT ON COLUMN "public"."im_friend"."friend_nick_name" IS '好友昵称';
COMMENT ON COLUMN "public"."im_friend"."friend_head_image" IS '好友头像';
COMMENT ON COLUMN "public"."im_friend"."created_time" IS '创建时间';
COMMENT ON TABLE "public"."im_friend" IS '好友';

-- ----------------------------
-- Records of im_friend
-- ----------------------------
INSERT INTO "public"."im_friend" VALUES (10000001, 1, 1, 'im', NULL, NULL);
INSERT INTO "public"."im_friend" VALUES (10000002, 2, 2, 'im2', NULL, NULL);

-- ----------------------------
-- Table structure for im_group
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_group";
CREATE TABLE "public"."im_group" (
                                     "id" int8 NOT NULL DEFAULT nextval('id_seq_im_group'::regclass),
                                     "name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                     "owner_id" int8 NOT NULL,
                                     "head_image" varchar(255) COLLATE "pg_catalog"."default",
                                     "head_image_thumb" varchar(255) COLLATE "pg_catalog"."default",
                                     "notice" varchar(1024) COLLATE "pg_catalog"."default",
                                     "remark" varchar(255) COLLATE "pg_catalog"."default",
                                     "deleted" int2 NOT NULL DEFAULT 0,
                                     "created_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_group"."id" IS 'id';
COMMENT ON COLUMN "public"."im_group"."name" IS '群名字';
COMMENT ON COLUMN "public"."im_group"."owner_id" IS '群主id';
COMMENT ON COLUMN "public"."im_group"."head_image" IS '群头像';
COMMENT ON COLUMN "public"."im_group"."head_image_thumb" IS '群头像缩略图';
COMMENT ON COLUMN "public"."im_group"."notice" IS '群公告';
COMMENT ON COLUMN "public"."im_group"."remark" IS '群备注';
COMMENT ON COLUMN "public"."im_group"."deleted" IS '是否已删除';
COMMENT ON COLUMN "public"."im_group"."created_time" IS '创建时间';
COMMENT ON TABLE "public"."im_group" IS '群';

-- ----------------------------
-- Records of im_group
-- ----------------------------

-- ----------------------------
-- Table structure for im_group_member
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_group_member";
CREATE TABLE "public"."im_group_member" (
                                            "id" int8 NOT NULL DEFAULT nextval('id_seq_im_group_member'::regclass),
                                            "group_id" int8 NOT NULL,
                                            "user_id" int8 NOT NULL,
                                            "alias_name" varchar(255) COLLATE "pg_catalog"."default",
                                            "head_image" varchar(255) COLLATE "pg_catalog"."default",
                                            "remark" varchar(255) COLLATE "pg_catalog"."default",
                                            "quit" int2 NOT NULL DEFAULT 0,
                                            "created_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_group_member"."id" IS 'id';
COMMENT ON COLUMN "public"."im_group_member"."group_id" IS '群id';
COMMENT ON COLUMN "public"."im_group_member"."user_id" IS '用户id';
COMMENT ON COLUMN "public"."im_group_member"."alias_name" IS '组内显示名称';
COMMENT ON COLUMN "public"."im_group_member"."head_image" IS '用户头像';
COMMENT ON COLUMN "public"."im_group_member"."remark" IS '备注';
COMMENT ON COLUMN "public"."im_group_member"."quit" IS '是否已退出';
COMMENT ON COLUMN "public"."im_group_member"."created_time" IS '创建时间';
COMMENT ON TABLE "public"."im_group_member" IS '群成员';

-- ----------------------------
-- Records of im_group_member
-- ----------------------------

-- ----------------------------
-- Table structure for im_group_message
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_group_message";
CREATE TABLE "public"."im_group_message" (
                                             "id" int8 NOT NULL DEFAULT nextval('id_seq_im_group_message'::regclass),                                             "group_id" int8 NOT NULL,
                                             "send_id" int8 NOT NULL,
                                             "send_nick_name" varchar(255) COLLATE "pg_catalog"."default",
                                             "content" text COLLATE "pg_catalog"."default",
                                             "at_user_ids" varchar(1024) COLLATE "pg_catalog"."default",
                                             "type" int2 NOT NULL,
                                             "status" int2,
                                             "send_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_group_message"."id" IS 'id';
COMMENT ON COLUMN "public"."im_group_message"."group_id" IS '群id';
COMMENT ON COLUMN "public"."im_group_message"."send_id" IS '发送用户id';
COMMENT ON COLUMN "public"."im_group_message"."send_nick_name" IS '发送用户昵称';
COMMENT ON COLUMN "public"."im_group_message"."content" IS '发送内容';
COMMENT ON COLUMN "public"."im_group_message"."at_user_ids" IS '被@的用户id列表，逗号分隔';
COMMENT ON COLUMN "public"."im_group_message"."type" IS '消息类型 0:文字 1:图片 2:文件 3:语音 10:系统提示';
COMMENT ON COLUMN "public"."im_group_message"."status" IS '状态 0:正常  2:撤回';
COMMENT ON COLUMN "public"."im_group_message"."send_time" IS '发送时间';
COMMENT ON TABLE "public"."im_group_message" IS '群消息';

-- ----------------------------
-- Records of im_group_message
-- ----------------------------

-- ----------------------------
-- Table structure for im_private_message
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_private_message_0";
CREATE TABLE "public"."im_private_message_0" (
                                               "id" int8 NOT NULL DEFAULT nextval('id_seq_im_private_message'::regclass),
                                               "send_id" int8 NOT NULL,
                                               "recv_id" int8 NOT NULL,
                                               "content" text COLLATE "pg_catalog"."default",
                                               "type" int2 NOT NULL,
                                               "status" int2 NOT NULL,
                                               "send_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_private_message_0"."id" IS 'id';
COMMENT ON COLUMN "public"."im_private_message_0"."send_id" IS '发送用户id';
COMMENT ON COLUMN "public"."im_private_message_0"."recv_id" IS '接收用户id';
COMMENT ON COLUMN "public"."im_private_message_0"."content" IS '发送内容';
COMMENT ON COLUMN "public"."im_private_message_0"."type" IS '消息类型 0:文字 1:图片 2:文件 3:语音 10:系统提示';
COMMENT ON COLUMN "public"."im_private_message_0"."status" IS '状态 0:未读 1:已读 2:撤回';
COMMENT ON COLUMN "public"."im_private_message_0"."send_time" IS '发送时间';
COMMENT ON TABLE "public"."im_private_message_0" IS '私聊消息';

-- ----------------------------
-- Records of im_private_message_0
-- ----------------------------

-- ----------------------------
-- Table structure for im_user
-- ----------------------------
DROP TABLE IF EXISTS "public"."im_user";
CREATE TABLE "public"."im_user" (
                                    "id" int8 NOT NULL DEFAULT nextval('id_seq_im_user'::regclass),
                                    "user_name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                    "nick_name" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                    "head_image" varchar(255) COLLATE "pg_catalog"."default",
                                    "head_image_thumb" varchar(255) COLLATE "pg_catalog"."default",
                                    "password" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                    "sex" int2,
                                    "type" int2,
                                    "signature" varchar(1024) COLLATE "pg_catalog"."default",
                                    "last_login_time" timestamp(6),
                                    "created_time" timestamp(6)
)
;
COMMENT ON COLUMN "public"."im_user"."id" IS 'id';
COMMENT ON COLUMN "public"."im_user"."user_name" IS '用户名';
COMMENT ON COLUMN "public"."im_user"."nick_name" IS '用户昵称';
COMMENT ON COLUMN "public"."im_user"."head_image" IS '用户头像';
COMMENT ON COLUMN "public"."im_user"."head_image_thumb" IS '用户头像缩略图';
COMMENT ON COLUMN "public"."im_user"."password" IS '密码(明文)';
COMMENT ON COLUMN "public"."im_user"."sex" IS '性别 0:男 1:女';
COMMENT ON COLUMN "public"."im_user"."type" IS '用户类型 1:普通用户 2:审核账户';
COMMENT ON COLUMN "public"."im_user"."signature" IS '个性签名';
COMMENT ON COLUMN "public"."im_user"."last_login_time" IS '最后登录时间';
COMMENT ON COLUMN "public"."im_user"."created_time" IS '创建时间';
COMMENT ON TABLE "public"."im_user" IS '用户';

-- ----------------------------
-- Records of im_user
-- ----------------------------
INSERT INTO "public"."im_user" VALUES (1, 'im', 'im', '', '', '$2a$10$wqK.qupgnnlmxZEYXqwt0eJF6DPsegrtp6Xz.qMLOrpJYnOVQ599u', 0, 1, '', NULL, '2024-05-31 22:57:37');
INSERT INTO "public"."im_user" VALUES (2, 'im2', 'im2', '', '', '$2a$10$XR7jwbjVCLLBiHrY3LlDRuOlAXuStViiE1RPadm7/4hOs7.5ffyEq', 0, 1, '', NULL, '2024-05-31 22:57:59');
INSERT INTO "public"."im_user" VALUES (3, '1', '1', NULL, NULL, '1', NULL, NULL, NULL, NULL, NULL);

-- ----------------------------
-- Indexes structure for table im_friend
-- ----------------------------
CREATE INDEX "idx_friend_id" ON "public"."im_friend" USING btree (
    "friend_id" "pg_catalog"."int8_ops" ASC NULLS LAST
    );
CREATE INDEX "idx_user_id" ON "public"."im_friend" USING btree (
    "user_id" "pg_catalog"."int8_ops" ASC NULLS LAST
    );

-- ----------------------------
-- Primary Key structure for table im_friend
-- ----------------------------
ALTER TABLE "public"."im_friend" ADD CONSTRAINT "im_friend_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table im_group
-- ----------------------------
ALTER TABLE "public"."im_group" ADD CONSTRAINT "im_group_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table im_group_member
-- ----------------------------
CREATE INDEX "idx_group_id" ON "public"."im_group_member" USING btree (
    "group_id" "pg_catalog"."int8_ops" ASC NULLS LAST
    );

DROP TABLE IF EXISTS "public"."im_friend_apply";
CREATE TABLE "public"."im_friend_apply" (
                                            "id" varchar(64) COLLATE "pg_catalog"."default" NOT NULL DEFAULT nextval('id_seq_im_friend'::regclass),
                                            "send_id" int8 NOT NULL,
                                            "recv_id" int8 NOT NULL,
                                            "content" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                            "status" varchar(255) COLLATE "pg_catalog"."default" NOT NULL,
                                            "create_time" timestamp(6) NOT NULL
)
;
COMMENT ON COLUMN "public"."im_friend_apply"."id" IS 'id';
COMMENT ON COLUMN "public"."im_friend_apply"."send_id" IS '发送用户id';
COMMENT ON COLUMN "public"."im_friend_apply"."recv_id" IS '接收用户id';
COMMENT ON COLUMN "public"."im_friend_apply"."content" IS '发送内容';
COMMENT ON COLUMN "public"."im_friend_apply"."status" IS '状态0未处理，1回复中，2已完成';
COMMENT ON COLUMN "public"."im_friend_apply"."create_time" IS '创建时间';
COMMENT ON TABLE "public"."im_friend_apply" IS '好友';

-- ----------------------------
-- Indexes structure for table im_friend_apply
-- ----------------------------
CREATE INDEX "idx_friend_id_copy1" ON "public"."im_friend_apply" USING btree (
    "recv_id" "pg_catalog"."int8_ops" ASC NULLS LAST
    );
CREATE INDEX "idx_user_id_copy1" ON "public"."im_friend_apply" USING btree (
    "send_id" "pg_catalog"."int8_ops" ASC NULLS LAST
    );

-- ----------------------------
-- Primary Key structure for table im_friend_apply
-- ----------------------------
ALTER TABLE "public"."im_friend_apply" ADD CONSTRAINT "im_friend_copy1_pkey" PRIMARY KEY ("id");
