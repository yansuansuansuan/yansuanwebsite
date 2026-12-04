# Dot 私人手帐上传协议 · v1

发布仓库为 `yansuansuansuan/yansuanwebsite`，GitHub Pages 从 **`codex/journal-v0.1` 分支根目录**发布。同步发布分支后，从仓库根目录运行脚本，需要 Node.js 22.7 或更高版本。网站每次打开手帐均重新读取发布配置和密文索引。

## 启用私人手帐

`vault-pending` 只展示空白日期及模板，12 月 4 日明文测试已经下线。主人在自己的终端创建密钥，保留仓库之外的离线备份。密码只在本机终端输入，不发给 Dot。

```bash
node scripts/journal.mjs init ~/yansuan-vault-backup.json
# 如有要导入的记录，可在启用前用新公钥生成密文，并保留返回的 slot
node scripts/journal.mjs pack /outside-repo/journal/day.json - ~/yansuan-vault-backup.json
node scripts/journal.mjs activate ~/yansuan-vault-backup.json
```

激活会检查旧公开目录为空，并验证现有加密记录和素材。将 `journal-data/config.json` 与 `journal-data/vault/` 在同一提交推送。此前公开过的文件仍可能留在 Git 历史、缓存、克隆或镜像中。

## 数据包

源文件及素材一直放在 **Git 仓库之外**。数据包画布为 600×850。

```json
{
  "version": 1,
  "owner": "day:2026-12-04",
  "pageSize": {
    "width": 600,
    "height": 850
  },
  "assets": {
    "photo": "photos/lunch.webp"
  },
  "record": {
    "id": "dec04",
    "date": "2026-12-04",
    "title": "日记题目",
    "small": "简短摘要",
    "coverImage": "@photo",
    "events": [
      {
        "time": "12:10",
        "title": "午餐",
        "topic": "饮食",
        "body": "事件内容。",
        "highlight": "周总结可引用的短句"
      }
    ],
    "expenses": [],
    "calendar": {
      "caption": "月历摘要",
      "media": [
        {
          "src": "@photo",
          "alt": "当天关联照片",
          "frame": "cutout"
        }
      ]
    }
  },
  "pages": [
    {
      "title": "第一面",
      "templateId": "free",
      "paper": "ruled",
      "palette": {
        "sheet": "#f7efe1",
        "ink": "#514137"
      },
      "elements": [
        {
          "id": "heading",
          "type": "text",
          "x": 60,
          "y": 45,
          "width": 500,
          "height": 75,
          "content": "手帐标题",
          "font": "hand",
          "fontSize": 32,
          "z": 4
        },
        {
          "id": "picture",
          "type": "photo",
          "src": "@photo",
          "alt": "当天的照片",
          "x": 105,
          "y": 190,
          "width": 380,
          "height": 280,
          "rotation": -5,
          "opacity": 0.95,
          "frame": "polaroid",
          "objectFit": "cover",
          "objectPosition": "50% 35%",
          "clip": [
            [
              0,
              0
            ],
            [
              100,
              0
            ],
            [
              100,
              100
            ],
            [
              0,
              100
            ]
          ],
          "z": 2
        }
      ]
    },
    {
      "id": "evening",
      "title": "晚间续页",
      "elements": []
    }
  ]
}
```

- `pages` 的顺序就是翻阅顺序。首页链接为 `day:2026-12-04`，有稳定 `id` 的续页可用 `day:2026-12-04:evening` 跳转。一日补写提交其完整数据包，并沿用原续页 ID。
- `templateId: "free"` 使用空白画布。也可引用对应类型的既有模板。页面可设 `background`（图片别名）、`backgroundFit`（`cover/contain/fill`）和 `palette`。元素类型支持 `text/photo/illustration/decoration/link`。支持逻辑坐标、层级、角度、透明度、字体、字距、行高、横排竖排、裁切和相框。站内跳转使用 `link.target`。
- 月历可用 `calendar.caption`、单张 `src`、最多四张 `media`，或完整的 `calendar.elements`。自绘月历同样用 600×850 坐标，单击日期仍进入日记。周、月和年度总结省略 `record`，采用 `week:2026-11-30`（周一）、`week-note:2026-11-30`、`month:2026-12`、`recap:2026-12`、`annual:2026` 或 `best:2026` 作为 `owner`。
- 照片以 `assets` 定义仓库外的相对路径，以 `@别名` 引用。单张上限 16 MiB，支持 JPEG、PNG、WebP 和静态 SVG。不要上传可见密码、API Key、银行卡号、验证码、付款码、收款码或支付凭证的资料。程序会拒绝常见敏感字段、疑似卡号和支付凭证文件名。图片内的敏感信息需要 Dot 在选材时排除，网站与打包器无需访问第三方扫描服务。

## Dot 日常提交

确保发布配置是 `vault`。从仓库外的源文件生成密文，脚本只使用公开加密密钥。

```bash
node scripts/journal.mjs pack /outside-repo/dot/day.json
# 已有日期的补写复用首次返回的 slot
node scripts/journal.mjs pack /outside-repo/dot/day.json <原slot>
git add journal-data/vault/index.json journal-data/vault/entries/ journal-data/vault/media/
git diff --cached --name-only
git commit -m 'Update encrypted journal'
git push origin HEAD:codex/journal-v0.1
```

在 Dot 的私有工作记录保留日期与 slot 的对应关系，Git 索引只显示随机 ID。串行更新同一发布分支，冲突时重新同步，确认只改变自己的索引项。索引指向随机版本地址，更新无需改动前端代码。验证推送对应的 GitHub Pages 构建成功。主人可从台历进入指定日期，解锁后验标题、照片、文字、布局、月历和页数。

## 验证、修改密码与恢复

- `node scripts/journal.mjs verify` 在本机通过密码验证密文及素材。打包失败先修正字段或素材，再提交。
- `node scripts/journal.mjs change-password ~/yansuan-vault-new-backup.json` 验证新密码并更新包装文件。推送 `journal-data/vault/key.json` 后生效，公开密钥保持一致。若旧私钥或密码泄露，需要轮换密钥并重新加密，旧 Git 历史中的旧包装仍可能可读。
- `node scripts/journal.mjs recover-key ~/yansuan-vault-backup.json` 使用同一密钥的备份和对应密码恢复。

每个记录和素材使用独立的 AES-256-GCM 密钥，RSA-OAEP 3072/SHA-256 包装该密钥。私钥由六十万轮 PBKDF2-SHA-256 派生的密钥保护。密码须高熵且独立使用。GitHub 仓库仍会显示密文数量、大小和提交时间。发布分支上的代码必须可信，因为主人在该网站的浏览器页面输入密码。返回房间会清除解密内容和素材对象地址。
