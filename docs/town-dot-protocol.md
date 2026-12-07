# 盐酸的小镇 · Dot 数据联动协议 v1

目的：用户照常聊天。只将有保存价值、用户明确表达的真实事实、计划、经验整理成私密档案，不复刻整段聊天、不虚构，不做打卡奖励或种花。原手帐既有流程继续独立运行。新数据必须加密。禁止将私人明文、照片、财务、健康记录或密钥放到公开 GitHub 路径、提交说明、日志、issue、PR 中。

## 现有入口
网站 /town/，3D 小镇生活档案馆与顶部入口。数据位于 town-data/index.json 和 town-data/entries/<随机 revision>.json。索引只含随机 slot -> revision；没有日期、类别、标题或金额。复用 journal-data/vault/key.json 的 RSA 公钥；密码保护的私钥只在浏览器解锁。无需 Dot 获知密码。不修改原手帐密钥或 mode。若密码遗忘或密钥不匹配，请停止新增档案并告知用户；不得擅自重置密钥。

## 记录规范
一条有独立意义的事件一条记录。id 仅在加密正文内，用稳定的 ASCII ID；日期为实际发生/计划日期（不要把聊天日误作事件日）；category 从 life、finance、learning、health、travel、shopping、ideas、plans 中选一。source 为 dot-chat、user-note、journal-import。status 为 confirmed、planned、uncertain，明确区分已完成与计划。金额仅在 finance 记录中，必须是用户确认的实际数值或明确计划值，kind 为 expense/income/saving，currency 为 CNY/HKD/JPY/USD/EUR/GBP/OTHER；未知金额省略，禁止猜测。tags 可选。不要保存身份证、账号密码、支付卡号等秘密。敏感或不确定事项遵循用户明确授权。不要把聊天中的所有内容都视为获准发布。

示例（虚构结构演示，绝不上传）：
\`\`\`json
{"version":1,"id":"example-001","date":"2026-01-01","category":"learning","title":"示例：阅读笔记","body":"这里只演示格式，不是用户真实记录。","source":"dot-chat","status":"confirmed","tags":["阅读"]}
\`\`\`

## 写入
在可执行 Node.js 22+ 的受控环境内，checkout 最新 codex/journal-v0.1；确保现有公钥指纹符合站点配置。把明文 JSON 放在仓库外临时路径（不进入 git、日志、命令参数正文），然后运行：
\`\`\`
node scripts/town.mjs publish /path/outside/repo/record.json -
\`\`\`
程序校验内容并使用公钥加密，打印仅包含随机 slot、revision、keyId、文件路径的回执。将 index 和新密文文件一次提交，不能提交任何临时明文。保存 slot 和稳定 id 的对应关系于 Dot 自己的私密工作空间；修改已有记录使用旧 slot 参数，勿重复新增。每次基于最新分支、只提交明确目标路径、禁止强推；冲突重读 index 合并并重试。成功后核对索引与密文存在，删除临时明文。若环境只能调用 GitHub 文件工具而无法执行加密，停止写入，不降级为明文；报告能力限制。不要以用户没有要求的频率自行上传，首次用经用户确认的实际记录验证回执与页面解锁，随后按用户授权的日常整理节奏执行。

## 读取和边界
/town/ 在浏览器用手帐密码解锁，不把密码发送给后端，不使用 localStorage 保存明文；关闭/切换标签页锁定。新分类仅有记录时显示。现有明文手帐只展示索引日期与原站入口；旧明文文件和历史提交未被加密迁移，公开仓库的访问者仍能读取。日记加密迁移、历史清理以及跨设备验证需另行授权。当前协议为文本记录；图片和附件不在本版写入范围。加密不会隐去写入次数与时间，也依赖站点代码完整性与强密码。
