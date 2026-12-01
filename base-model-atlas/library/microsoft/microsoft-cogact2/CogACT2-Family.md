---
title: "CogACT2 — 三份公开机器人 checkpoint 与尚未闭合的复现接口"
type: model-note
html_tabs: true
tags: [model-note, base-model, vla, flow-matching, robot-learning]
created: 2026-11-30
updated: 2026-11-30
status: reading
url: "https://huggingface.co/collections/microsoft/cogact2-6b086070b24a06819d6cde43"
related: ["[[Topics/13_base_model/NVIDIA_Nemotron/Variants/261103_InternVideo2_CLIP_Anomaly/InternVideo2-CLIP-Anomaly]]"]
---

# CogACT2 — 三份公开机器人 checkpoint 与尚未闭合的复现接口

> [!tldr] 我的判断
> 官方 Microsoft 合集已明确把 LIBERO、RoboTwin Clean / CleanRandom 归入 CogACT2。三份 EMA 权重的匿名 HEAD 为200，配置、特征表和归一化统计可读，因此可以收录为一个具身动作专项族。当前没有模型卡正文、可核对的专属技术报告、许可证、成功率或推理入口；本笔记是**配置级研读，不是完整论文精读或可复现实验报告**。最有价值的公开信息是各数据集的坐标、特征切片与时间结构契约，不能只看到“RynnBrain1.1-2B + DiT-L”就直接接机器人。

> [!warning] 日期、可用性与材料缺口
> **按2026-11归档，实际首次公开日待核。** 仓库创建、提交及合集lastUpdated显示11/26，但此前连续巡检曾得到401和空合集；11/30取得三份树与权重HEAD，只证明本次可访问，不能回填权限首次打开的时刻。未把11/26或11/30造为精确发布事件。四支候选中的RoboDojo仍未证实公开，不用另外三份权重替它背书。三支README本次404；没有README就明确保存失败证据，不伪造模型卡。未下载、反序列化或运行约12.2GB的`.pt`权重，未访问任何机器人或执行模型动作。

## 家族与观测：目前真正公开了什么

> [!tldr]
> 三支benchmark适配共用一个专项节点。可访问权重与可复现/可商用/性能领先是四件不同的事。

| 变体 | 权重文件字节数（官方树） | 本轮HEAD | 配置与特征/统计 | README |
|---|---:|---|---|---|
| LIBERO | 12,229,642,565 | 200 | 三文件均可读 | 404 |
| RoboTwin Clean | 12,204,589,389 | 200 | 三文件均可读 | 404 |
| RoboTwin CleanRandom | 12,204,575,821 | 200 | 三文件均可读 | 404 |
| RoboDojo | 未在本轮可访问树中核实 | 未证实 | 不使用旧失效快照代替 | 401 |

文件大小是下载体积线索，不能推出参数总数、精度、运行显存、是否含optimizer或模型已训练完成；没有反序列化就不写这些结论。公开树未见独立LICENSE、模型卡或本版推理代码。底座自己的许可也不能代替这份组合checkpoint的许可。

![CogACT2配置级机制示意：FOV与状态向动作头注入，未运行模型](src/assets/cogact2_config_handdrawn.png)

配置声明视觉语言编码器类为`Qwen35VLEncoder`，模型路径为`Alibaba-DAMO-Academy/RynnBrain1.1-2B`，`use_system_prompt=true`；这里的2B是上游名字，**不是CogACT2总参数量**。编码器类名也不能代替实现版本和输出shape。动作头为`flow_matching` / `DiT-L`，配置含RGB、多视图、指令和机器人状态相关字段。它面向动作策略，不作为Microsoft新的通用对话正代，LIBERO/RoboTwin也不拆成三个正代。

## 编码与动作头：字段能支持的解释

> [!tldr]
> 当前只能解释记录下来的模块配置。缺少源码时，不能把字段名扩写成确定的网络执行图、训练算法或推理采样设置。

| 配置位置 | 三支共同记录 | 阅读边界 |
|---|---|---|
| `state_fov_injection` | `adaln` | 表示状态/FOV注入选项；实际层、shape、mask需源码 |
| `position_embedding.pe_type` | `hwt_rope` | 不能据名字反推频率分配和完整时空布局 |
| RoPE | base=10000，action_start=512，history_t_minus_one=true | 512是该字段值，不宣称上下文总长度或动作维数 |
| `action_feature_length` | 1000 | 不是1000个物理自由度；与语义切片schema长度区分 |
| attention | `use_attn_mask=true`、`cfg_type=attn_mask`、FA4 | 后端/掩码实现、兼容硬件、版本与kernel不可得 |
| Flow网络 | DiT-L，qk_norm=true，ln_elementwise_affine=false | 不据此补写深度、隐藏宽度或总参数 |
| 目标/时间采样 | predict_x0=true，predict_x0_v=false，logit，sample_mean=0 | 非完整loss方程，尚不能复现同一训练目标 |
| 条件dropout | class_dropout_prob=0.1、cfg_visual_only_ratio=0.5 | 不是已核实的推理CFG scale |
| random_chunk | enabled=false；残留min_len=8 | 关闭分支的min_len不表示实际用了随机chunk |
| LoRA | enabled=false；残留r=64、alpha=128、dropout=0.05 | 不能把关闭分支的r当实际适配秩或贡献 |
| 冻结选项 | freeze_vision=false、freeze_vlm=false | 配置意图，不足以证明运行中的requires_grad与优化器参数组 |

FOV额外编码器记录dim=2、3 tokens、need_stat=true、use_norm=false；LIBERO另启用dim=504的history_state、concat_mask=true、1 token。RoboTwin的配置没有这一history_state模块，但仍启用了历史图像；不要把“没有该状态模块”说成“无历史信息”。三者均`pack_vlm_tokens=true`、`state_mask_prob=0.0`。

## 时间、视图与坐标：三个变体完整对照

> [!tldr]
> 同一个`chunk`单词出现在不同层。37/51、16/30和21之间存在算术对应，collator语义尚未核实；不能把所有值都解释为未来动作步数。

![三个变体的chunk与坐标契约；两个等式只是算术观察，拼接语义待核](src/assets/cogact2_chunk_handdrawn.png)

| 字段 | LIBERO | RoboTwin Clean | RoboTwin CleanRandom |
|---|---|---|---|
| model.action_chunk_size / 顶层同名 | 37 | 51 | 51 |
| trajectory_chunk_size | 16 | 30 | 30 |
| frame_dataset/common action_chunk_size | 16 | 30 | 30 |
| vla_prepend_rows | 21 | 21 | 21 |
| collator | PaddedCollatorForCotrainV2 | 同左 | 同左 |
| collator.num_views | 3 | 3 | 3 |
| common.view_number | 2 | 3 | 3 |
| action/state space | robot / robot | camera / camera | camera / camera |
| translation / rotation action from state | global_init / global_init | abs / abs | abs / abs |
| rotation_type | 6d | 6d | 6d |
| action_chunk_fill_mode | padding | interpolation | interpolation |
| image_size（原字段顺序） | [256,256] | [352,256] | [352,256] |
| image_history.offsets | [-30] | [-30] | [-30] |
| image_history.random_drop | false | true | true |
| clean_only | 不适用 | true | false |
| data_mix | libero | robotwin | robotwin |
| total_batch_size / batch_size | 256 / 64 | 128 / 16 | 512 / 64 |
| repeated_diffusion_steps | 16 | 16 | 8 |
| seed / use_bf16 | 42 / true | 42 / true | 42 / true |

37=21+16、51=21+30只是精确算术关系，可能与prepend行拼接有关，**仍是推测**；没有collator实现就不能认证token/动作时域排列。LIBERO的collator.num_views=3与common.view_number=2也不能自行“纠错”：可能是填充、多视图协议或版本残留，应保留两个实际字段，向上游确认。image_size数组未给命名维度，不能擅自断言352是宽还是高；历史offset=-30没有采样频率，不能换算成秒。

RoboTwin Clean与CleanRandom的YAML差异仅有：total_batch_size 128→512、batch_size 16→64、repeated_diffusion_steps 16→8、clean_only true→false。这证明记录配置有四项变化，**不证明训练集全量来源、随机化强度、成功率或更强泛化**。尤其repeated_diffusion_steps处于训练配置，没有专属推理入口时不能当作Euler/ODE推理步数。

LIBERO写validate_camera_calibration=true、最多重试10次，min_action_length=10、proprio_noise_std=0.01；RoboTwin写unified格式、unified_end_frame=true、use_episode_json_instruction=true。两者数据目录、task_name、pretrain_model_load_path等为null，缺少优化器、学习率、实际总步数/训练日志和完整依赖锁，配置并非一键复现工程。

## 特征切片与归一化：checkpoint必须绑定接口

> [!tldr]
> 同一schema不代表统计相同，raw索引空间不等于最终执行维数。选错统计或坐标可改变动作语义，张量shape能对上仍然可能错。

三份`action_feature.json`逐字相同，定义ActionFeature.ALL_FEATURES=[0,470]、StateFeature.ALL_FEATURES=[0,504]。字段覆盖人手、机器人关节、多个旋转表示、camera/local/robot-space、图像点和3D点；这些区间相互重叠，表示共享语义表，不能把各项长度相加当最终输出大小。列出几个容易混淆的原始区间：

| 位置 | 原始区间 | 注释 |
|---|---|---|
| ROBOT_RIGHT_TRANS | [167,170] | 通用robot字段 |
| ROBOT_RIGHT_ROT_6D | [185,191] | 6D旋转子段 |
| ROBOT_RIGHT_GRIPPER | [177,178] | 夹爪字段 |
| ROBOT_SPACE_RIGHT_TRANS | [231,234] | 不等同前一TRANS |
| ROBOT_SPACE_RIGHT_ROT_6D | [241,247] | 不能与camera槽混用 |
| CAM_ROBOT_RIGHT_TRANS | [255,258] | camera命名槽 |
| CAM_ROBOT_RIGHT_ROT_6D | [258,264] | 邻接但含义不同 |
| State.FRANKA_GRIPPER | [490,492] | 出现在状态schema，不证明全族兼容Franka |

原schema的`[start,end]`数组看起来符合半开切片长度，但读取实现未取得，不能把这是确定的张量切片协议写成已运行事实。下文附完整原表，原文件也保存在src。

三份norm_config均为**单元素列表**，不是顶层dict；norm_type=gaussian、use_action_norm=true、use_state_norm=true、clip_value=1000.0。LIBERO的unnorm_key为`libero_robot_space_6d_global_init_global_init_stride_1_num_steps_16_padding_src_state`；两个RoboTwin均为`robotwin_camera_space_6d_abs_abs_stride_1_num_steps_30_interpolation_unified_end_frame`，另有`robotwin_eef_representation=measured_state_fk_action_v1`。

Clean与CleanRandom的norm文件逐字相同，schema也相同，配置和权重却不同。这意味着需要把checkpoint、配置、schema、norm作为一个不可混配的包，不能通过文件同名或unnorm_key相同就替换权重。LIBERO统计中的action均值包括右臂TRANS、ROT_6D与夹爪；双臂RoboTwin同时含左右臂；统计中某些夹爪mean=0/std=1与force_gripper_identity_norm=true相符，但不推断实际张量仅这些字段。

高斯反归一化的通常形式如下：

$$
a=z\odot\sigma+\mu
$$

这是解释统计用途的**一般数学关系**，不是本版推理源码；clip、mask、旋转转换、坐标外参、夹爪映射与时间执行顺序仍需本版代码。不能直接把它输出给控制器。

## 训练信号、评测空白与研究启发

> [!tldr]
> 当前没有可引用的本版成功率、误差、吞吐或消融表。表中“未知”就是未知，不能把配置值替代实验结果。

| 项目 | 当前证据 | 能否下结论 |
|---|---|---|
| LIBERO / RoboTwin成功率 | 未取得官方结果 | 不填分数，不宣称SOTA |
| CleanRandom相对Clean收益 | 只有四处配置差异 | 不是单变量对照，不证明鲁棒性提升 |
| 推理吞吐/时延/显存 | 未取得测试协议或结果 | .pt大小和2B底座名均不能替代 |
| 训练总步数/epoch/LR/优化器 | 未取得 | save_steps=10000不是总训练步数 |
| 完整模型参数/训练数据量 | 未取得 | 权重bytes不能可靠反推 |
| 独立实机验证/安全边界 | 未取得，本笔记未运行 | 不宣称具体机器人即插即用 |
| 专属报告/代码/许可 | 未取得 | 不借用旧CogACT或上游许可填空 |

损失配置共同写trans/rot/gripper/joint及图像/几何辅助项。LIBERO trans_weight=10，RoboTwin=1；其余共同值rot=1、gripper=1、joint=1、progress=0、image_xy=0.1、point_xyz=0.1、cam_robot_trans/rot/gripper各1，point_xyz的Huber阈值0.04、cam_robot_trans阈值0.02，first_order/second_order均0。它们说明配置层的相对权重，**不是实际各项loss大小**；缺少mask、单位和归约实现时不能把10解释为平移误差比其他误差重要十倍，也不能认证所有项均被激活。

数据增强也属于协议。LIBERO记录brightness/contrast=0.2、saturation=0.25、jitter概率0.8、历史图像和head-image增强；RoboTwin记录brightness=0.3、contrast=0.4、saturation=0.5、hue/gamma=0.1，并启用RGB gain与shadow增强。它们不提供数据条数、物理场景覆盖或域随机化成功率。未读到数据清单，就不把`clean_only=false`解释成包含哪些随机化环境。

> [!insight] 对Agent Training的判断
> 本次材料更适合启发**接口冻结与失败归因**，而不是比较策略分数。训练—评测闭环需要把视觉预处理、坐标、时间窗、norm和特征槽与模型revision一起冻结；只冻结权重不足以判断性能变化来自策略还是接口漂移。若将来做同条件比较，应先取得本版harness、固定各套任务与随机种子、报告成功率置信区间，再对数据筛选、batch与重复训练分别做单变量控制。不能拿三份checkpoint的文件差异直接当消融。

当前可落地的研究检查是“离线契约验证”：验证schema/统计键、维度、坐标转换和chunk切片，再在官方仿真harness中回放固定样本。此处仅给验证顺序，没有运行实验、没有生成Pi trace，也不把这类机器人配置误当通用Agent工具轨迹协议。

## 完整原始特征区间表

> [!tldr]
> 下表逐项转录公开action_feature.json，两类表分别保留，不跨表拼接维度，也不把多种旋转编码全部同时执行。

### ActionFeature

| 原始名称 | 区间数组 |
|---|---|
| `ALL_FEATURES` | `[0, 470]` |
| `BBOX_3D_POSE_ROT_6D` | `[273, 279]` |
| `BBOX_3D_POSE_SIZE` | `[279, 282]` |
| `BBOX_3D_POSE_TRANS` | `[270, 273]` |
| `CAM_ROBOT_LEFT_GRIPPER` | `[291, 292]` |
| `CAM_ROBOT_LEFT_ROT_6D` | `[285, 291]` |
| `CAM_ROBOT_LEFT_TRANS` | `[282, 285]` |
| `CAM_ROBOT_RIGHT_GRIPPER` | `[264, 265]` |
| `CAM_ROBOT_RIGHT_ROT_6D` | `[258, 264]` |
| `CAM_ROBOT_RIGHT_TRANS` | `[255, 258]` |
| `HUMAN_LEFT_HAND` | `[0, 60]` |
| `HUMAN_LEFT_MANO_EULER` | `[15, 60]` |
| `HUMAN_LEFT_ROT` | `[3, 15]` |
| `HUMAN_LEFT_ROT_6D` | `[6, 12]` |
| `HUMAN_LEFT_ROT_EULER` | `[3, 6]` |
| `HUMAN_LEFT_ROT_MAT` | `[6, 15]` |
| `HUMAN_LEFT_TRANS` | `[0, 3]` |
| `HUMAN_RIGHT_HAND` | `[60, 120]` |
| `HUMAN_RIGHT_MANO_EULER` | `[75, 120]` |
| `HUMAN_RIGHT_ROT` | `[63, 75]` |
| `HUMAN_RIGHT_ROT_6D` | `[66, 72]` |
| `HUMAN_RIGHT_ROT_EULER` | `[63, 66]` |
| `HUMAN_RIGHT_ROT_MAT` | `[66, 75]` |
| `HUMAN_RIGHT_TRANS` | `[60, 63]` |
| `IMAGE_XY` | `[250, 252]` |
| `LOCAL_LEFT_ROT_6D` | `[295, 301]` |
| `LOCAL_LEFT_TRANS` | `[292, 295]` |
| `LOCAL_RIGHT_ROT_6D` | `[304, 310]` |
| `LOCAL_RIGHT_TRANS` | `[301, 304]` |
| `POINT_XYZ` | `[252, 255]` |
| `PROGRESS` | `[269, 270]` |
| `ROBOT_LEFT_ALL` | `[122, 167]` |
| `ROBOT_LEFT_GRIPPER` | `[132, 133]` |
| `ROBOT_LEFT_JOINTS` | `[125, 132]` |
| `ROBOT_LEFT_JOINTS_6DOF` | `[125, 131]` |
| `ROBOT_LEFT_ROT` | `[133, 155]` |
| `ROBOT_LEFT_ROT_6D` | `[140, 146]` |
| `ROBOT_LEFT_ROT_EULER` | `[133, 136]` |
| `ROBOT_LEFT_ROT_MAT` | `[146, 155]` |
| `ROBOT_LEFT_ROT_QUAT` | `[136, 140]` |
| `ROBOT_LEFT_TRANS` | `[122, 125]` |
| `ROBOT_LEFT_XHAND` | `[155, 167]` |
| `ROBOT_RIGHT_ALL` | `[167, 212]` |
| `ROBOT_RIGHT_GRIPPER` | `[177, 178]` |
| `ROBOT_RIGHT_JOINTS` | `[170, 177]` |
| `ROBOT_RIGHT_JOINTS_6DOF` | `[170, 176]` |
| `ROBOT_RIGHT_ROT` | `[178, 200]` |
| `ROBOT_RIGHT_ROT_6D` | `[185, 191]` |
| `ROBOT_RIGHT_ROT_EULER` | `[178, 181]` |
| `ROBOT_RIGHT_ROT_MAT` | `[191, 200]` |
| `ROBOT_RIGHT_ROT_QUAT` | `[181, 185]` |
| `ROBOT_RIGHT_TRANS` | `[167, 170]` |
| `ROBOT_RIGHT_XHAND` | `[200, 212]` |
| `ROBOT_SPACE_LEFT_ROT` | `[215, 231]` |
| `ROBOT_SPACE_LEFT_ROT_6D` | `[222, 228]` |
| `ROBOT_SPACE_LEFT_ROT_EULER` | `[215, 218]` |
| `ROBOT_SPACE_LEFT_ROT_MAT` | `[222, 231]` |
| `ROBOT_SPACE_LEFT_ROT_QUAT` | `[218, 222]` |
| `ROBOT_SPACE_LEFT_TRANS` | `[212, 215]` |
| `ROBOT_SPACE_RIGHT_ROT` | `[234, 250]` |
| `ROBOT_SPACE_RIGHT_ROT_6D` | `[241, 247]` |
| `ROBOT_SPACE_RIGHT_ROT_EULER` | `[234, 237]` |
| `ROBOT_SPACE_RIGHT_ROT_MAT` | `[241, 250]` |
| `ROBOT_SPACE_RIGHT_ROT_QUAT` | `[237, 241]` |
| `ROBOT_SPACE_RIGHT_TRANS` | `[231, 234]` |

### StateFeature

| 原始名称 | 区间数组 |
|---|---|
| `ALL_FEATURES` | `[0, 504]` |
| `BBOX_3D_POSE_ROT_6D` | `[273, 279]` |
| `BBOX_3D_POSE_SIZE` | `[279, 282]` |
| `BBOX_3D_POSE_TRANS` | `[270, 273]` |
| `CAM_ROBOT_LEFT_GRIPPER` | `[291, 292]` |
| `CAM_ROBOT_LEFT_ROT_6D` | `[285, 291]` |
| `CAM_ROBOT_LEFT_TRANS` | `[282, 285]` |
| `CAM_ROBOT_RIGHT_GRIPPER` | `[264, 265]` |
| `CAM_ROBOT_RIGHT_ROT_6D` | `[258, 264]` |
| `CAM_ROBOT_RIGHT_TRANS` | `[255, 258]` |
| `FRANKA_GRIPPER` | `[490, 492]` |
| `GRIPPER_SHAPE` | `[492, 504]` |
| `HUMAN_LEFT_BETA` | `[470, 480]` |
| `HUMAN_LEFT_HAND` | `[0, 60]` |
| `HUMAN_LEFT_MANO_EULER` | `[15, 60]` |
| `HUMAN_LEFT_ROT` | `[3, 15]` |
| `HUMAN_LEFT_ROT_6D` | `[6, 12]` |
| `HUMAN_LEFT_ROT_EULER` | `[3, 6]` |
| `HUMAN_LEFT_ROT_MAT` | `[6, 15]` |
| `HUMAN_LEFT_TRANS` | `[0, 3]` |
| `HUMAN_RIGHT_BETA` | `[480, 490]` |
| `HUMAN_RIGHT_HAND` | `[60, 120]` |
| `HUMAN_RIGHT_MANO_EULER` | `[75, 120]` |
| `HUMAN_RIGHT_ROT` | `[63, 75]` |
| `HUMAN_RIGHT_ROT_6D` | `[66, 72]` |
| `HUMAN_RIGHT_ROT_EULER` | `[63, 66]` |
| `HUMAN_RIGHT_ROT_MAT` | `[66, 75]` |
| `HUMAN_RIGHT_TRANS` | `[60, 63]` |
| `IMAGE_XY` | `[250, 252]` |
| `LOCAL_LEFT_ROT_6D` | `[295, 301]` |
| `LOCAL_LEFT_TRANS` | `[292, 295]` |
| `LOCAL_RIGHT_ROT_6D` | `[304, 310]` |
| `LOCAL_RIGHT_TRANS` | `[301, 304]` |
| `POINT_XYZ` | `[252, 255]` |
| `PROGRESS` | `[269, 270]` |
| `ROBOT_LEFT_ALL` | `[122, 167]` |
| `ROBOT_LEFT_GRIPPER` | `[132, 133]` |
| `ROBOT_LEFT_JOINTS` | `[125, 132]` |
| `ROBOT_LEFT_JOINTS_6DOF` | `[125, 131]` |
| `ROBOT_LEFT_ROT` | `[133, 155]` |
| `ROBOT_LEFT_ROT_6D` | `[140, 146]` |
| `ROBOT_LEFT_ROT_EULER` | `[133, 136]` |
| `ROBOT_LEFT_ROT_MAT` | `[146, 155]` |
| `ROBOT_LEFT_ROT_QUAT` | `[136, 140]` |
| `ROBOT_LEFT_TRANS` | `[122, 125]` |
| `ROBOT_LEFT_XHAND` | `[155, 167]` |
| `ROBOT_RIGHT_ALL` | `[167, 212]` |
| `ROBOT_RIGHT_GRIPPER` | `[177, 178]` |
| `ROBOT_RIGHT_JOINTS` | `[170, 177]` |
| `ROBOT_RIGHT_JOINTS_6DOF` | `[170, 176]` |
| `ROBOT_RIGHT_ROT` | `[178, 200]` |
| `ROBOT_RIGHT_ROT_6D` | `[185, 191]` |
| `ROBOT_RIGHT_ROT_EULER` | `[178, 181]` |
| `ROBOT_RIGHT_ROT_MAT` | `[191, 200]` |
| `ROBOT_RIGHT_ROT_QUAT` | `[181, 185]` |
| `ROBOT_RIGHT_TRANS` | `[167, 170]` |
| `ROBOT_RIGHT_XHAND` | `[200, 212]` |
| `ROBOT_SPACE_LEFT_ROT` | `[215, 231]` |
| `ROBOT_SPACE_LEFT_ROT_6D` | `[222, 228]` |
| `ROBOT_SPACE_LEFT_ROT_EULER` | `[215, 218]` |
| `ROBOT_SPACE_LEFT_ROT_MAT` | `[222, 231]` |
| `ROBOT_SPACE_LEFT_ROT_QUAT` | `[218, 222]` |
| `ROBOT_SPACE_LEFT_TRANS` | `[212, 215]` |
| `ROBOT_SPACE_RIGHT_ROT` | `[234, 250]` |
| `ROBOT_SPACE_RIGHT_ROT_6D` | `[241, 247]` |
| `ROBOT_SPACE_RIGHT_ROT_EULER` | `[234, 237]` |
| `ROBOT_SPACE_RIGHT_ROT_MAT` | `[241, 250]` |
| `ROBOT_SPACE_RIGHT_ROT_QUAT` | `[237, 241]` |
| `ROBOT_SPACE_RIGHT_TRANS` | `[231, 234]` |

## 来源、许可与交付状态

> [!tldr]
> 公开可读是一项核验结果，许可和实测仍然缺失。所有图均为基于已读配置的手绘解释，没有官方实验图可归档。

- [官方CogACT2合集](https://huggingface.co/collections/microsoft/cogact2-6b086070b24a06819d6cde43)：家族归属与本次三支条目。
- [LIBERO仓库](https://huggingface.co/microsoft/CogACT2-LIBERO)、[原始配置](https://huggingface.co/microsoft/CogACT2-LIBERO/raw/main/config.yaml)。
- [RoboTwin Clean仓库](https://huggingface.co/microsoft/CogACT2-RoboTwin-Clean)、[原始配置](https://huggingface.co/microsoft/CogACT2-RoboTwin-Clean/raw/main/config.yaml)。
- [RoboTwin CleanRandom仓库](https://huggingface.co/microsoft/CogACT2-RoboTwin-CleanRandom)、[原始配置](https://huggingface.co/microsoft/CogACT2-RoboTwin-CleanRandom/raw/main/config.yaml)。
- 每个仓库的action_feature.json、norm_config.json、文件树和匿名权重HEAD状态已分别归档于src。只保留权重链接，不下载权重；没有报告PDF可抓，也没有将二手目录的11/26日期当一手首发证明。
- 上游模块及旧CogACT论文不是本版专属报告。此处不推断许可证，不写已复现，不补造README、技术报告或性能图。

关联：[[Topics/13_base_model/NVIDIA_Nemotron/Variants/261103_InternVideo2_CLIP_Anomaly/InternVideo2-CLIP-Anomaly|InternVideo2-CLIP专项]]同样要求分清权重开放、输入输出协议与实测证据。两者任务完全不同，不作成绩横比。

> 📊 相关可视化: [[Topics/13_base_model/Microsoft_Phi/Variants/2611_CogACT2/cogact2_poster_zh.html|中文Poster（配置级，资料不足显著标注）]]

## 2026-12-01 核对：RoboDojo 配置与权重入口恢复可见

> [!warning] 公共可见性变化，不是已确认首发日
> 官方树现有config、action_feature、norm和约12.2GB权重。仅下载三个小配置，权重只HEAD，不下载；README仍未取得。不能补出成功率、许可或本版推理代码。

三份RoboDojo配置与目录树原样保存在src/updates/20261201/。该checkpoint并入原CogACT2族，不另建正代或12/1发布行。配置字段只能说明声明的接口，尚未把它与完整collator/坐标转换执行代码闭合，也未进行跨benchmark成功率比较。原文中“三支公开”和“RoboDojo未证实”的表述是11/30核验时的状态，本节为后续状态更新。
