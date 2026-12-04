# Dot 手帐发布说明（当前版本）

主人最新决定：普通日记、美术素材和房间内容不需要加密或密码。涉密信息由 Dot 在发布前筛选，不写入公开网站；尤其账户、密码、银行卡号、验证码、支付凭证、财务账户截图以及 API 密钥。不要把素材传输与隐私筛选绑定。旧 vault 保留备份，普通日记不再依赖它。

发布仓库：yansuansuansuan/yansuanwebsite，分支 codex/journal-v0.1。正式配置为 plain。

1. 从 Google Drive 手帐资料挑选合适的 PNG、纸张、便签、胶带、相框。使用真实素材作为页面设计主体，不要仅作点缀。原图经过目视筛选，避免人物/动物（仅当天明确提到或实际照片才允许相关动物）。使用获准用于该网站的素材，按需上传实际使用的图片，不要整个素材库搬运。
2. 普通日记按现有 600×850 packet source schema 编写，优先 templateId: free。小赖字体 hand-xiaolai，正文保持自然字形和行距，使用 rotateCollage 让纸片和文字同步旋转。不同日期按内容自由构图。
3. 每篇 packet 放 journal-data/ordinary/entries/YYYY-MM-DD.json；更新 journal-data/ordinary/index.json 的 entries 数组（文件名，不含目录）。图片可直接使用 assets/journal/ 共享素材，或放 journal-media/ordinary/ 并在 assets 中以相对于网站根目录的路径绑定 @别名。只发布普通内容；删除敏感字段、敏感图片、图片内账号密码，不将虚构样张当作真实记录。schema 的 assertNoSecrets 是额外检查，不替代 Dot 审核。
4. 核对分支最新状态，在同一提交上传图片、packet、索引。检查 Pages 部署和实际页面渲染。不要求主人输入密码或手动搬运普通素材。

房间快照管道、年度/周/月布局协议沿用此前约定。旧版加密与恢复方法保留在 Git 历史，仅在明确需要处理原加密记录时参考，不用于普通日记。

undefined