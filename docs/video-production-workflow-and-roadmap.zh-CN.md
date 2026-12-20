# VideoBrief AI 视频生产流程与产品路线图

## 1. 文档地位

本文档是 VideoBrief 当前的顶层产品定义、完整生产流程和开发路线入口。

当其他文档与本文档冲突时，按以下优先级理解：

1. 本文档定义最终产品和主流程；
2. `video-render-pipeline.zh-CN.md` 定义当前渲染与技术验收契约；
3. `overseas-ai-content-remix-roadmap.zh-CN.md` 只定义一个内容模板和历史实验；
4. transcript-first、研究笔记和旧 MVP Pro 文档只作为 legacy 参考。

## 2. 最终产品定义

VideoBrief 是一套本地优先、由创作目标驱动的个人 AI 视频生产流水线：

> 用户输入创作目标和一组可用资料；系统协助完成资料理解、原创叙事、候选选片、场景编辑、配音字幕、权利检查、技术验收和成片导出。

它最终交付的不是一段不可修改的 AI 视频，而是：

- 一个可继续编辑和重新渲染的视频项目；
- 一条通过技术检查的成片；
- 字幕、封面、发布文案和来源清单；
- 可复用的模板、素材关系和生产记录。

内容题材不是产品身份。以下都可以成为模板：

- 软件产品讲解；
- 操作教程和工作流演示；
- 项目 Demo 与开发复盘；
- 知识解释视频；
- 行业资讯和周期简报；
- 自有长视频的重组与切片。

## 3. 三层边界

### 3.1 最终产品

```text
用户把创作目标、混合资料或修改要求告诉 Codex
-> Codex 操作 AI 流水线和 canonical project
-> VideoBrief 网页展示当前通过验收的成片
-> 用户观看结果并继续向 Codex 提要求
```

可编辑视频工程仍然存在，但它是 Codex 和生产流水线的共同事实源，不是面向用户的专业工作台。网页只负责查看成片、下载和显示状态；素材、脚本、画面、字幕和 proof 仅通过内部 `advanced=1` 深链供 Codex 排查。

### 3.2 首个落地模板

首个推荐模板是“软件产品/工作流讲解”：使用自有录屏、截图、文档、代码演示和原创图表完成横版短视频。自 2026-07-28 起，新建正式项目默认只输出 `16:9`、`1920x1080`、`30fps`；手机竖持时由播放器完整缩放并居中显示，不再默认生产竖版或横竖双版本。

选择它是因为它能覆盖主要生产环节，且不需要依赖未授权第三方连续原片。它只是测试载体，不是永久内容方向。

### 3.3 当前自营内容定位

「日常有因」默认采用[体验式知识短片](self-owned-explainer-production-playbook.zh-CN.md#体验式知识短片)的创作方法。先设计观众能亲自参与的一幕，再确定标题、声音和画面。产品、商业和互联网之外，也可从科学、音乐和感知等常青现象出发。一手资料支撑事实，不以新闻时效、素材比例、固定悬念或题型配额决定入选。

当前编辑与交接规则见[自营手册](self-owned-explainer-production-playbook.zh-CN.md)。`/showcase` 与会话共用启动提示词；可不推荐，止于 Topic Gate。历史风格实验已归档，开发者线索扫描不代表自营选题。制作与发布分别授权，不改变通用工作台的题材边界。

### 3.4 当前技术样例

`codex-app-explainer` 只是现有实现的 dogfood fixture：

- `technical_status = passed`；
- `rights_status = review_required`；
- `publication_status = draft-unpublished`；
- `market_status = none`。

这说明渲染链路具备技术基础，但不能证明素材可发布，也不能证明市场需求。

## 4. 产品原则

### 4.1 从创作目标开始

用户先描述“要做什么视频、给谁看、希望观众做什么”，而不是先被迫选择一段原视频或面对空白时间线。

### 4.2 项目文件是唯一事实源

页面、AI 任务、渲染器、预览和 proof 都应读取同一份项目数据。任何编辑都会让旧成片过期，重新渲染并通过 proof 后才能恢复已验收状态。

### 4.3 AI 负责生产，人负责结果

AI 默认自动完成：

- 转录、OCR 和资料抽取；
- 脚本、叙事和场景草案；
- 候选画面、字幕和旁白草稿；
- 格式转换、渲染和机械检查。

用户必须保留最终控制，但通过与 Codex 对话完成：

- 创作目标和受众选择；
- 对事实、观点、标题承诺和成片结果提出修改；
- 要求 Codex 替换素材、片段或场景；
- 权利风险判断和最终发布确认。

来源理解可以保留未确认事实作为研究草稿，但正式叙事、渲染和打包不能越过当前命题、研究、镜头和成片 Gate。任何自动步骤都不得因此提升 `rights_status`、`publication_status` 或 `market_status`。用户通过明确批准研究结论、完整观看当前成片、提出修改和决定是否发布来行使最终控制。

### 4.4 来源与权利贯穿全流程

每个事实和场景都应能追溯到来源。来源至少记录核验状态、权利状态、允许用途和风险说明。`official` 不等于 `cleared`。

### 4.5 先服务个人生产，再考虑产品化

当前目标是让用户本人稳定完成多条视频，而不是建设团队、计费、云同步或无人值守自动发布。平台登录和上传只服务已获人工批准的具体发布目标；重复使用和外部需求出现后，再判断是否成为创作者工具或 SaaS。

### 4.6 中文是默认说明语言

VideoBrief 面向用户和项目推进过程时，默认使用简体中文：

- 项目说明、产品规划、操作反馈和最终交付结论使用中文；
- 用户可见的 UI 文案、旁白、字幕、封面文字和发布文案使用中文；
- 研究、审片、验收记录和风险说明使用中文，不直接堆叠英文来源原文；
- 只有用户或 Creative Brief 明确指定其他语言或多语言受众时，才切换对应语言。

代码标识、文件路径、CLI 命令、API/JSON 字段以及第三方产品、模型和协议名称保留原文，并在需要时用中文解释。语言统一不能改变技术契约、来源原意或专名准确性。

### 4.7 教学视频先批准命题，再组织证据

教学视频的主角是一个观众可以学会的观点或方法，而不是承载资料的仓库、论文、产品或章节。Topic Gate 必须先写成一句面向受众的命题，并明确唯一学习目标：它是什么、为什么重要，以及观众学完后能判断或完成什么。

仓库结构、发布记录、实验结果和实测只承担来源、示例或可信度证据的角色。除非 Creative Brief 明确把内容类型定义为评测，不得默认采用“跑测试、打分、给结论”的评测叙事。来源章节覆盖过宽时，应主动缩小到一个可在目标时长内教清的概念，不能按目录逐项摘要，也不能用信息密度代替学习效果。

教学脚本必须基于已确认事实重新建立原创中文解释、类比、演示和练习路径。不得逐句翻译、近似复述或把原文章节压缩成配音稿；即使来源本身已经是中文，也必须体现 VideoBrief 独立的教学结构和表达价值。

### 4.8 项目首页与生命周期

项目首页不新增单一业务状态。它从 canonical project 的四类状态、workflow Gate、当前 render manifest 以及 source-processing、project-planning、render 三条持久化队列实时派生“需处理、制作中、待审片、已完成、已归档”，只用于检索和下一步决策。优先级固定为：已归档 > 错误、blocked 或 Gate rejected > 活跃队列 > 自动验收通过且等待 Delivery Gate > 当前视频已通过 Delivery Gate > 其他待处理状态。

canonical project 的 `lifecycle` 只记录 `active/archived`、归档时间、操作人和原因。该元数据不进入生产内容指纹或 package 内容指纹，归档和恢复不得让当前 MP4 或 ZIP 过期。永久删除前必须重新生成服务端计划：活跃队列、工作流/样片/系统 fixture 或其他项目的结构化引用会阻止删除；成功操作只把明确 allowlist 内的项目目录、项目素材、rendition 产物、导出物和精确声明的验收证据移动到 `output/project-trash/<project-id>/<timestamp>/`，并写入 receipt。共享 cache、模型和语音缓存不属于项目删除范围。

## 5. 端到端生产流程

以下十步是 Codex 操作的内部生产流水线，不是十个用户页面。默认网页只用于观看和下载当前成片。导入失败、AI 结果明显错误或需要精细控制时，也由 Codex 进入内部高级详情或直接检查 canonical project。

### Step 1：创建项目与 Creative Brief

用户填写：

- 视频目标；
- 主要受众；
- 输出平台和画幅；
- 目标时长；
- 语气、风格和参考样例；
- 核心观点或待回答问题；
- CTA；
- 禁止使用的素材和表达。

教学类项目还必须写明一句话教学命题和唯一学习目标。Topic Gate 审核的是这个面向受众的命题，而不是对来源项目是否“值得推荐”或“得分多少”的判断。

系统输出一个新项目，初始状态为 `draft`。

### Step 2：导入资料与素材

支持逐步接入：

- 本地视频和自有录屏；
- 音频；
- 图片和截图；
- 网页和官方文档；
- Markdown、文本、PDF；
- 代码、终端输出和结构化数据。

每个 source 记录来源、类型、本地路径、导入状态、核验状态、权利状态和备注。

### Step 3：资料理解与证据整理

系统按来源类型运行转录、OCR、正文抽取或结构化解析，形成：

- transcript；
- 可引用事实；
- 关键时间点或页面位置；
- 视觉变化和候选片段；
- 不确定项与冲突项。

任何事实都应保留 source reference，不能只留下脱离来源的 AI 总结。

教学简报的研究 Gate 还要确认每条事实如何服务当前教学命题，并区分核心主张、解释性示例、实验佐证和暂不使用的章节内容。来源内容很多时，只保留讲清当前学习目标所必需的证据。

### Step 4：原创叙事与脚本策划

系统根据 brief 和已抽取资料生成：

- 一句话核心结论；
- 开头钩子；
- 叙事结构；
- 完整旁白草案；
- 场景拆分；
- 每个场景的表达目标和所需画面；
- 待人工确认的事实、观点和风险。

脚本生成必须是重新组织后的原创叙事，不能退回逐段翻译、转录摘要或原片搬运。

教学叙事应形成“概念是什么 -> 为什么重要 -> 如何判断或应用”的学习闭环。仓库与实验可以证明或演示观点，但不得反过来让视频退化为仓库导览、章节摘要或默认评测。

### Step 5：候选画面与场景编排

系统为每个场景推荐一个或多个候选：

- 自有录屏片段；
- 产品实际操作；
- 代码和终端演示；
- 与当前叙事点语义相关的真实情境素材；
- 截图、静态引用和局部放大；
- 原创标题卡、数据图表和信息图；
- 明确用于示意、类比或氛围的 AI 生成画面；
- 已确认可用的短引用素材。

推荐结果必须说明匹配原因、来源、时间点、权利状态、画面角色和替代理由；AI 生成或合成素材还要记录生成状态。Codex 可以逐幕复核并记录为 `codex_reviewed`，用户也可以明确记录为 `user_approved`；两者都必须写入 scene，且不能把 AI 推荐或启发式分数伪装成已复核结果。最终成片仍需独立真人完整审片批准。

候选确认还必须通过镜头语义检查：旁白、标题、字幕、`visualRequirement` 与实际可见内容要表达同一个叙事点。技术上持续运动的画面不等于语义匹配；不得用同一段通用录屏循环解释多个不同观点。详细契约见 `video-render-pipeline.zh-CN.md` 的“镜头语义同步契约”。

### Step 6：Codex 修改与内部高级编辑

用户把自然语言修改要求告诉 Codex，由 Codex 重做完整工程，例如调整节奏、删除某个观点或替换某段画面。内部高级工作台仍支持：

- 增删、启用、停用和排序场景；
- 修改标题、旁白和字幕；
- 选择或替换候选画面；
- 调整源片段起止点；
- 试听配音；
- 调整场景时长和节奏；
- 查看来源、事实和权利状态。

这些控件服务于 Codex 异常排查和低频精修，不构成用户路径。专业 NLE 级自由时间线不是当前目标。

### Step 7：生成生产资产

系统生成：

- 分句旁白；
- SRT/ASS 字幕；
- 时间轴；
- 封面草案；
- 平台标题和发布文案；
- 来源清单；
- 渲染所需中间文件。

配音、字幕和画面变化必须由同一项目和 timeline 派生，避免多套状态漂移。

### Step 8：渲染、技术验收与权利检查

渲染完成后生成 manifest，并至少检查：

- 项目指纹是否匹配；
- 输出是否存在且非空；
- 分辨率、帧率、时长和编码；
- 音轨是否可听；
- 多个时间点是否存在有效画面；
- 场景是否仍能追溯到 source；
- 所有用于发布的素材权利是否已清晰记录。

技术检查和权利检查必须分开：`technical_status = passed` 不得覆盖 `rights_status = blocked`。

技术验收和语义验收也必须分开：manifest、流时长和非空抽帧通过，只说明文件可播放；交付前仍要逐场景核对旁白与画面，并在真实浏览器播放到最后一个转场和尾帧。

### Step 9：导出与发布确认

一次完整导出应包含：

```text
final.mp4
subtitles.srt
subtitles.ass
cover image
platform copy
source list
render manifest
project snapshot
```

语义与浏览器验收通过后，系统仍不得直接打包。真人必须以 1 倍速完整观看当前视频并批准其 SHA-256；之后自动步骤才能生成 production package。只有 `rights_status = cleared`、当前 package 有效且用户再次明确批准具体平台目标时，才进入平台发布。批准之后，只有经当日官方规则和账号实测确认允许程序化操作的平台，才由 VideoBrief 执行账号检查、首次登录、上传、定时和结果回写；被列为人工发布的平台必须停在交接包，由真人通过官方入口完成操作。

同一项目可维护多个 `workflow.publicationTargets[]`。每个平台目标独立绑定当前 video/package 指纹，并按 `approved -> uploading -> submitted/scheduled -> published` 记录批准、程序运行、投稿、排期、稿件号、真实 URL 和时间；程序失败记为 `failed`，退回记为 `rejected`。目标同时保存实际请求的 `copySnapshot`、平台后台观察到的展示文案，以及可追加的 `metricSnapshots[]`。播放、点赞等未知值必须记为 `null`，不能用 `0` 代替；历史快照不得被最新数字覆盖。`submitted` 只说明程序完成平台投稿，`scheduled` 只说明平台已接收稿件并安排未来发布时间，两者都不能提升为 `published`；只有发布时间已经发生且公开 URL 可核验时，才能记录发布事实。视频号等平台若后台明确显示已发表但没有稳定匿名公开 URL，应把后台事实写入指标快照和备注，同时保留 `submitted`，不得伪造公开链接。旧的 `workflow.publication` 继续作为主平台摘要，供历史项目和现有调用兼容。

当前程序化适配器使用项目本地安装的 `social-auto-upload`，本项目仅允许 B站、抖音、视频号和 YouTube 进入自动适配路径，但“存在适配器”不代表平台允许使用。小红书官方投稿页可按当次授权协助代填，不通过该适配器执行。自动采集跳过非适配目标；不覆盖已有投稿、排期或公开记录。其他平台的统一入口为：

```bash
npm run project:publish -- --action=check --platform=视频号 --account=daily-cause
npm run project:publish -- --action=login --platform=视频号 --account=daily-cause
npm run project:publish -- --project=<project-id> --target=<target-id> --account=daily-cause --dry-run
npm run project:publish -- --project=<project-id> --target=<target-id> --account=daily-cause
npm run project:publish -- --project=<project-id> --target=<target-id> --account=daily-cause --schedule="<未来日期 YYYY-MM-DD HH:mm>"
npm run project:publication-ledger -- --projects=<project-id-1>,<project-id-2> --account=daily-cause --skip-collect
```

`--dry-run` 只验证 Gate、导出包和参数映射，不访问平台。真实执行前先做账号 `check`；登录失效时必须通过同一入口运行 `login`。上传日志和脱敏运行记录写入对应导出目录的 `publication-runs/`。允许自动采集的平台可以复用账号登录态，把平台数据回写 canonical projects，并从这些项目派生 `output/publication-ledger.json` 和 `output/publication-ledger.md`；派生台账不得反向成为第二份事实源。涉及小红书账号时，`project:publication-ledger` 必须使用 `--skip-collect`，只从人工录入的 canonical 数据生成台账。当前上游 YouTube 适配器不支持定时发布，程序必须明确拒绝该组合，不得伪造排期状态。

多平台流程不等于同稿铺量。自营账号只处理本轮明确批准的平台，每个平台分别复核标题、封面、正文密度、AIGC 标识、必要署名和行动引导。标题与简介是面向观众的创作者文案，不是生产审计报告；模型、声音、工作流、剪辑和素材审核记录留在内部，AIGC 信息优先走平台专用声明字段。只有许可证强制要求的内容才以最短“素材鸣谢”进入正文。平台规则与上传能力会变化，正式接入上传适配器前必须以当日官方规则和真实账号能力复核，不把记忆中的规格写成固定事实。

### Step 10：复盘与模板沉淀

发布后记录两类指标：

- 生产指标：总耗时、人工修改次数、渲染失败、复用资产；
- 外部指标：真实 URL、播放、完播、收藏、评论、私信和转化。

`published != validated`。没有真实用户行为时，`market_status` 不能升级。

## 6. Canonical Project 模型

长期项目结构建议按以下领域组织，具体 schema 可以渐进演进：

```text
project
├── identity       id、title、schemaVersion、status
├── lifecycle      active/archived、归档时间、操作人与原因
├── brief          目标、受众、平台、时长、风格、CTA
├── sources[]      来源、资产、核验、权利、解析状态
├── research       transcript、facts、references、uncertainties
├── narrative      conclusion、outline、script、editorial notes
├── scenes[]       内容、候选画面、选中素材、时间点、字幕
├── audio          voice、rate、music、mix settings
├── render         width、height、fps、encoder settings
├── outputs        workDir、video、subtitle、cover、copy
├── proof          fingerprint、technical checks、rights checks
└── feedback       publication records、production metrics
```

不要一次性设计完所有字段。每增加一个字段，都要有明确的页面、任务或验收消费者。

## 7. 当前能力盘点

### 已实现，可复用

- canonical `project.json`；
- source 核验和权利状态；
- scene-to-source 映射；
- 场景时间点、标题和字幕编辑；
- 候选片段排名/比较交互原型；
- 本地 TTS 试听与缓存；
- FFmpeg 生产渲染；
- 全屏成片预览；
- manifest 驱动的技术 proof；
- 绑定当前视频哈希的逐场景语义验收、桌面/移动浏览器播放验收和导出包 receipt；
- 固定七项的结构化编辑质量验收、专名反向转写提醒，以及桌面/移动一倍速完整非静音播放门禁；
- 本机工作台 API 和基本安全边界。
- 视频转录与自适应代表帧联合理解：按时长扩展到最多 12 帧，混合开头/中段/结尾覆盖和 FFmpeg 镜头变化点，检测失败时明确降级为时长覆盖；
- `whisper.cpp` 本地中文转录、内容哈希缓存和逐段人工校对；
- AI source reference、locator 和候选覆盖的语义校验；
- 素材导入、人工保存、渲染失败和跨项目复用记录。
- 原始请求体流式素材导入：按块写入、增量 SHA-256、声明字节校验、原子改名、磁盘保留线、浏览器真实进度和取消；默认单文件上限 20 GiB，导入后至少保留 4 GiB，可通过环境变量调整；
- 可取消、可关联失败/取消任务继续执行的 render job，以及基于进程存活和所有权 token 的长任务锁；
- 原子 JSON 持久化 FIFO 渲染队列、独立 worker、同项目去重、queued/running 取消、死 worker 恢复和跨 Next.js 重启的多项目串行处理；
- Render Contract V3 逐幕内容寻址 MP4 缓存、原子分段产物、受控中断后的真实断点续跑，以及最终视频无重编码拼接；
- CLI 与 HTTP 共用素材/选片 preflight 和渲染尝试/失败记账，不再出现 CLI 绕过审批或指标为零的情况；
- 最终验收耗时、实测审片活跃时间、外部请求/缓存命中和已知失败成本指标；
- 只读成片查看器；
- 自动来源处理、叙事应用、候选选择、生产资产生成、渲染和 proof 编排；
- 显式十阶段 workflow 状态机、只运行到下一个人工/操作员 Gate 的 `project:workflow` runner，以及队列失败可见性；
- 分离渲染内容与打包元数据指纹：清权不会伪造重渲染需求，但会使旧 package 失效；
- 仅通过 `advanced=1` 深链访问的内部五步生产详情。

### 尚未完成

- 第三个不同题材的完整自动 dogfood；
- 两个额外不同题材项目按当前 technical/semantic/browser/package 四段门禁完成完整 dogfood；
- 长素材按章节分段视觉采样、逐段理解和层级摘要，替代全片最多 12 帧的短视频策略；
- 一条 8-15 分钟真实长视频的制作、局部修改、断点恢复和完整验收 dogfood；
- 真实发布反馈闭环。

2026-07-22 队列验收：两个通过当前 preflight 的 canonical 项目经 HTTP 同时返回 `202 queued`，独立 worker 按 queuedAt 串行执行；停止 Next.js 后第一个任务完成并自动启动第二个，重启服务后 GET 从磁盘恢复两项状态。桌面和 390x844 移动工作台均显示 queue position 与取消排队，控制台 0 error；真实 running 子进程取消、死 worker 重排和存活子进程接管另有跨进程回归测试。

2026-07-23 大素材入口验收：来源 API 已移除 `request.formData()` 与 `file.arrayBuffer()`，浏览器将文件作为原始请求体发送，服务端在写入 `.part` 的同时增量计算哈希并在完整字节校验后原子改名。真实浏览器完成 17.7 MB 文件导入，canonical 记录字节数和 SHA-256 与落盘文件一致；限速到约 32 KB/s 时页面显示 4% 真实上传进度，取消后项目未新增来源且没有残留临时文件。`114/114` 测试和 TypeScript 通过。

## 8. 实施路线与 Gate

### Phase 0：统一产品事实源

目标：所有顶层入口都承认“通用个人视频生产流水线”，把海外 AI 单信号降为模板。

验收：

- README 指向本文档；
- 旧路线图带清晰 scope 声明；
- 不再把 transcript-first 或单信号内容账号写成最终产品。

### Phase 1：自助项目闭环

目标：用户可以创建项目、填写 brief、导入本地素材并完成现有编辑/渲染闭环。

范围：

- 项目列表和创建；
- canonical schema 演进与迁移；
- 本地素材导入；
- 项目状态和成片过期状态；
- 复用现有工作台、渲染和 proof。

验收：不手工复制 fixture、不修改代码，即可建立第二个项目并导出技术通过的 MP4。

当前状态（2026-07-11）：**Gate 已通过**。已通过真实浏览器从空项目创建 `phase1-self-serve-demo`，填写 Creative Brief，导入本机生成且明确登记权利的视频素材，进入同一工作台编辑场景，并导出独立 MP4、SRT、ASS、配音、timeline 和 manifest。技术 proof 通过；保存后旧 manifest 会因 project fingerprint 不一致而失败，重新渲染后恢复通过。

### Phase 2：多来源理解

目标：系统能把自有录屏、图片和文档变成可引用的 transcript、facts 和视觉候选。

首批只支持：本地视频/音频、图片、Markdown/文本。网页和 PDF 在这三类稳定后接入。

验收：每条提取结果能定位到 source 和时间点/位置；解析失败有可见状态，不静默生成。

当前状态（2026-07-12）：**Gate 已通过**。三个项目完成视频三帧、图片、Markdown 和文本理解；混合项目使用本地 `whisper.cpp:large-v3-turbo-q5_0` 完成真实中文音频转录、时间定位、AI facts 和 uncertainty 写入。7.5 秒自有旁白在 M4 Pro 上约 1.3-1.6 秒完成；专有名词和少数字词仍需人工校对，工作台提供逐段编辑。转录失败时视频仍保留视觉理解并明确标记音轨 uncertainty，不静默生成内容。

### Phase 3：Brief 驱动的 AI 策划

目标：从 brief 和研究结果生成可编辑的原创脚本与场景草案。

验收：用户能够看到依据和不确定项；修改 brief 后可以重新生成草案；原有人工编辑不会被无提示覆盖。

当前状态（2026-07-12）：**Gate 已通过**。全新浏览器项目 `video-project-1783855221061` 导入 Markdown 与图片后，用户逐来源确认 12 条事实，使用真实模型生成原创 narrative 和场景草案，并明确应用到 canonical `project.json`。工作台展示来源依据、不确定项、旁白和画面需求；仍有 `proposed` facts 时服务端拒绝生成，brief、转录、事实或来源分析变化会清除旧 pending draft，应用草案也必须显式确认，不会无提示覆盖人工场景。

### Phase 4：候选画面与生产质量

目标：为每个 scene 提供真实可用的候选画面，并完善配音、字幕、封面和渲染任务。

验收：候选选择可以持久化；渲染可查看进度和失败原因；导出包完整；不依赖未授权第三方连续原片。

当前状态（2026-07-12）：**Gate 已通过**。`video-project-1783855221061` 的画面候选由用户显式确认并持久化；修改素材或时间段会撤销旧确认，所有启用场景未确认前不能导出。浏览器 render job 完成后生成 45 秒 1080x1920 H.264 + AAC 成片、SRT/ASS、配音、封面、来源清单、snapshot、manifest 和完整 ZIP；技术 proof 与 rights check 均通过。stale 时 MP4、全屏预览和 ZIP 仍会被阻断。

### Phase 5：三至五条真实 Dogfood

目标：用同一系统完成 3-5 个不同项目，不再为每条视频写定制代码。

记录：

- 从 brief 到首个可看预览的时间；
- 人工修改步骤和总耗时；
- 哪些资产/模板得到复用；
- 技术失败、权利阻塞和内容问题；
- 每个项目的 technical、rights、publication、market status。

通过条件：至少三个项目完成导出；核心流程无需改代码；生产耗时出现可解释下降；所有发布候选都不依赖权利不明的连续原片。

当前状态（2026-07-14）：**Gate 未通过**。`video-project-1783855221061` 与 `gpt-5-6-agentic-work` 已按同一套 Phase 1-4 路径完整关闭，均未编写题材定制代码。GPT-5.6 项目使用神经语音 `zh-CN-YunjianNeural`（rate 194），当前 6 个场景组合官方手机页面、官方视频片段和原创信息卡，导出 115.52 秒 1080x1920 H.264 + AAC 成片及完整 ZIP；技术 proof 通过，官方素材使 rights check 保持 `review_required`，发布和市场状态保持未发布/未验证。Phase 5 目前计 2 个完整新流程 dogfood，仍需再完成 1-3 个不同题材项目，并比较生产耗时、修改次数和素材复用。

生产记录现包含 `trackingStartedAt`、`researchReviewedAt`、`firstRenderCompletedAt`、`lastRenderCompletedAt`、人工保存、渲染尝试/失败和复用素材，可从 canonical project、render manifest 与 export manifest 复核制作时间和修改成本。

### Phase 6：根据证据决定产品化

只有重复内部使用或真实外部需求出现后，才选择：

- 继续作为个人内部工具；
- 包装为视频生产服务；
- 输出模板、工作流或资料资产；
- 进一步验证创作者工具；
- 在重复付费需求成立后考虑 SaaS。

## 9. 第一个端到端参考项目

建议使用“一个真实软件/工作流的自有演示视频”作为下一 fixture：

- 输入：产品说明、README、自有录屏、截图、代码或终端输出；
- 输出：30-60 秒横版产品讲解，默认 16:9、1920×1080、30fps；
- 画面：自有录屏 + 截图 + 原创标题卡/图表；
- 旁白：中文原创脚本和合成配音；
- CTA：根据真实内容项目填写，不写死在产品中。

它需要一次覆盖 Phase 1-4 的核心路径，但实施时仍按 Gate 顺序推进和验收。

## 10. 明确冻结项

在 Phase 5 通过前不做：

- 登录、账户、组织和多人协作；
- 订阅、计费和额度；
- 云同步和远程素材库；
- 自动抓取全网热点；
- 自动登录和发布平台；
- 多账号矩阵和批量铺量；
- 专业 NLE 级自由时间线；
- 泛用 workflow builder；
- 仅为展示而建设 Dashboard；
- 依赖未授权第三方连续原片的模板；
- 在没有重复外部需求前包装成 SaaS。

## 11. 状态与证据纪律

每个项目至少分开记录：

```text
technical_status
rights_status
publication_status
market_status
```

允许的事实表达：

- 技术 proof 通过，只说明渲染产物符合当前技术契约；
- 权利未确认，意味着不能作为可发布样例；
- 已发布，只说明外部动作发生；
- 某个平台已排期，只说明稿件已进入该平台的未来发布队列；
- 一个目标已发布，不代表其他平台目标也已发布；
- 真实行为反馈才可能推进 market status。

不得使用内部判断、AI 输出、技术样片、播放预估或 assumed feedback 证明需求成立。

## 12. 当前总目标

下一阶段的唯一总目标是：

> 在不修改代码来适配具体题材的前提下，用户把 creative brief、自有或已确认可用的混合资料交给 Codex，由 Codex 操作 AI 流水线生成成片；用户只需在网页观看结果并继续向 Codex 提出修改，最终得到来源可追溯、权利状态清晰且通过技术 proof 的原创短视频项目。

当前自营账号已经选定上述观众问题驱动的解释型内容方向，用于指导真实 dogfood 和外部内容验证；它不是 VideoBrief 通用生产能力的产品边界。在核心生产目标完成前，对外 buyer 和商业模式仍不是 VideoBrief 的阻塞项。
