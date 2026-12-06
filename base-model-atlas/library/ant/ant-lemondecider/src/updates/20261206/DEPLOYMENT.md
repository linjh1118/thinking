# LemonJev 4B Decision 本地 GPU 部署指引

**Model ID:** `lemonjev-4b-decision-20261202-v1`  
**包内版本:** `v1.1-256k`  
**接口:** `GET /health`、`GET /v1/models`、`POST /v1/systemone`

本目录包含 BF16 权重、tokenizer、推理代码、HTTP 服务和校验清单。复制整个目录即可使用，
不需要额外下载基座或 adapter。模型只接受文本或结构化 JSON，输出 `choice`、`noul`、
`score` 三类决策概率，不做自由文本生成，也不支持图片或视频。

## 1. 环境与容量

- 推荐 Python 3.12、PyTorch 2.10+、Transformers 5.8+；已在 PPU-ZW810E（单卡 96 GiB）
  和系统 Python / vendor PyTorch 环境实测。
- **PPU 环境务必保留厂商 PyTorch，不要用通用 CUDA wheel 覆盖。**
- 常规输入建议至少 16 GiB 显存；接近 256K 的单问题前向建议 96 GiB，并关闭同卡其他任务。
- 每个 question 独立渲染和前向；上限 **262,144 tokens（含模板）**，一次最多 256 个问题。
  `usage.input_tokens` 是本次请求各问题独立输入之和。
- 输入从不静默截断；超过 262,144 tokens 时，HTTP 返回 400。
- 最终 SFT 只使用不超过 8,192 tokens 的输入。256K 是已进行真实前向验证的输入容量，
  **不代表长上下文准确率或概率校准已经系统验证**。

安装依赖并验证包完整性：

```bash
cd /path/to/lemonjev-4b-decision-20261202-v1
python3 -m pip install -r requirements.txt
python3 verify.py
```

当前发布包应输出：`OK: 23 release files verified`。

## 2. 不走 HTTP 的本地冒烟

```bash
python3 model.py --device cuda:0 --input example.json
```

`--device auto` 自动选择首个可用 GPU，没有 GPU 时回退到 CPU。CPU 可用于检查代码，
但长输入会很慢。静默加载 NAS 权重需要数十秒到数分钟属于正常现象。

## 3. 启动本地 HTTP 服务

前台启动（日志直接可见）：

```bash
cd /path/to/lemonjev-4b-decision-20261202-v1
PYTHONDONTWRITEBYTECODE=1 CUDA_VISIBLE_DEVICES=0 \
  python3 serve.py --host 0.0.0.0 --port 8100 --device cuda:0
```

权重加载完成后，另一个终端检查：

```bash
curl -s http://127.0.0.1:8100/health | python3 -m json.tool
```

应包含：`status=ready`、`device=cuda:0`、`max_input_length=262144`、
`modalities=["text"]`。默认 **无鉴权**，请仅在可信内网或受控网络中绑定 `0.0.0.0`；
只需要本机访问时可使用 `--host 127.0.0.1`。

后台测试启动方式（`nohup` 不保证保活）：

```bash
cd /path/to/lemonjev-4b-decision-20261202-v1
nohup env PYTHONDONTWRITEBYTECODE=1 CUDA_VISIBLE_DEVICES=0 \
  python3 serve.py --host 0.0.0.0 --port 8100 --device cuda:0 \
  > /tmp/lemonjev-4b-serve.log 2>&1 &
echo $! > /tmp/lemonjev-4b-serve.pid
```

停止时只结束自己登记的进程：

```bash
kill "$(cat /tmp/lemonjev-4b-serve.pid)"
```

容器互访可使用 `http://<POD_IP>:8100`，无需经过外部网关。若要给公网用户提供服务，
应在前面增加鉴权、请求体大小限制、超时和生产级保活，不要直接暴露本测试服务。

## 4. 一次请求覆盖三种题型

```bash
curl -s http://127.0.0.1:8100/v1/systemone \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "lemonjev-4b-decision-20261202-v1",
    "state": "商品已经收到，但屏幕损坏。客户要求退货退款，并希望今天处理。",
    "questions": {
      "intent": {
        "type": "choice",
        "instructions": "客户的主要诉求是什么？",
        "criteria": {"refund": "退货退款", "delivery": "查询物流", "account": "账户问题"}
      },
      "damaged": {"type": "noul", "instructions": "客户是否表示商品损坏？"},
      "urgency": {"type": "score", "instructions": "评估处理紧急程度。", "criteria": ["低", "中", "高"]}
    }
  }' | python3 -m json.tool
```

预期输出语义：`intent.choice="refund"`；`damaged.noul` 接近 1；`urgency` 的高等级概率较高。
返回结构为 `answers.<问题名>`：

- `choice`：`probabilities`、`choice`、`confidence`；选择概率最大的选项。
- `noul`：`noul`，即肯定答案概率，常用 0.5 作为二值判读阈值。
- `score`：有序等级概率、`score`（从 0 开始的期望值）和 `confidence`。等级分类评测时取
  概率最大的等级；期望值不要求恰好为整数。

## 5. 本机实测结果（2026-12-04）

### 带标准答案的功能题

判读规则预先固定为 choice=argmax、noul 阈值 0.5、score=等级 argmax。
共 8 道：**8/8 正确**（choice 3/3、noul 2/2、score 3/3）。

| 用例 | 期望 | 预测 |
|---|---|---|
| 退货退款诉求 | refund | refund |
| 查询物流诉求 | delivery | delivery |
| 无法登录账户 | account | account |
| 明确表示碎屏 | true | true |
| 明确表示商品完好 | false | false |
| 系统中断、立即处理 | 高（2） | 高（2） |
| 希望今天跟进 | 中（1） | 中（1） |
| 不着急、有空回复 | 低（0） | 低（0） |

这些只是部署功能冒烟，样本少且题意明确，不能替代正式能力评测。

### 长上下文容量与资源

环境：单张 PPU-ZW810E 98,304 MiB，单问题、重复合成文本；延迟含 HTTP 与推理，
不含首次模型加载。显存为监测到的整卡峰值，包含服务常驻与工作区。

| 输入 tokens | 结果 | 延迟 | 整卡峰值 |
|---:|---|---:|---:|
| 10,085 | 通过，返回有限归一化概率 | 1.733s | 12,550 MiB |
| 60,085 | 通过，返回有限归一化概率 | 15.626s | 33,351 MiB |
| **262,100** | **通过，返回有限归一化概率** | **156.300s** | **95,795 MiB** |

近 256K 请求非常接近单卡上限，长输入时请使用**单卡、单问题、无同卡其他任务**；
不要把多个近 256K 问题放在同一请求中。长测后 caching allocator 可能保留大量显存；
需要立即释放时，停止并重新启动本服务。

原始 Decision Index 0.3 public index 74.20 来自既有权重评测，**不是 256K 上下文成绩**。
上述长文本用例仅证明前向容量和正常返回，不说明长上下文语义正确率。

## 6. 常见问题

| 现象 | 处理 |
|---|---|
| 启动阶段连接被拒绝 | 权重和 remote code 尚未加载完，观察日志并继续等待；大型模型从 NAS 冷加载可能需要数分钟 |
| 首个请求慢或内核初始化 | 再做一次短请求；预热后仍异常才检查 torch / PPU 后端 |
| HTTP 400 `Question exceeds the context limit` | 缩短 state、问题或选项；服务不会截断输入 |
| HTTP 400 图片相关提示 | 此发布包只支持文本/JSON，移除 images/videos |
| 长输入 OOM | 改为单问题、缩短输入、清理同卡其他任务；近 256K 需 96 GiB 级显存 |
| 长测后显存未下降 | 重启服务释放 CUDA caching allocator |
| 校验失败 | 不要手动修改权重或 JSON；重新复制完整目录后运行 `python3 verify.py` |

更多 Python API 和请求字段说明见 `README.md`、`QUICKSTART.md` 与 `example.json`。
