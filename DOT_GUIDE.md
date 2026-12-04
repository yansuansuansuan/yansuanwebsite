# Dot 手帐上传协议 · v1

- 仓库 `yansuansuansuan/yansuanwebsite`，GitHub Pages 从 **`codex/journal-v0.1` 分支根目录**发布。`main` 的探针只用于验证。
- 网站 [个人手帐屋](https://yansuansuansuan.github.io/yansuanwebsite/)。每次打开手帐重新读取发布配置与索引。更新数据只需推送，GitHub Pages 自动构建。
- 开始前执行 `git fetch origin`、`git switch codex/journal-v0.1`、`git pull --ff-only origin codex/journal-v0.1`。验证脚本使用 Node.js 22.7 或更新版本，无需安装依赖。

## 12 月 4 日的单次明文测试

当 `journal-data/config.json` 为 `dec04-test` 时，把本次获准公开的日记放入 `journal-data/public/2026-12-04.json`，获准的图片放入 `journal-media/public/`，素材名建议带版本。其他日期和真实资料不走这一入口。切换 `vault` 后，网站停止请求此路径。当前 Dot 提交的三页作品已迁移至此目录。原日期直达入口为 [12 月 4 日手帐](https://yansuansuansuan.github.io/yansuanwebsite/?journal=2026-12-04)。

```bash
node scripts/journal.mjs check-test
git add journal-data/public/2026-12-04.json journal-media/public/
git commit -m 'Publish Dec 4 journal test'
git push origin HEAD:codex/journal-v0.1
```

## JSON 数据包

示例展示字段，Dot 应提交自己创作的原始排版。

```json
{
  "version": 1,
  "owner": "day:2026-12-04",
  "pageSize": {
    "width": 600,
    "height": 850
  },
  "assets": {
    "photo": "journal-media/public/dec04-v1.webp"
  },
  "record": {
    "id": "dec04",
    "date": "2026-12-04",
    "title": "日记题目",
    "small": "摘要",
    "weather": "晴",
    "mood": "平静",
    "coverImage": "@photo",
    "events": [
      {
        "id": "lunch",
        "time": "12:10",
        "title": "午饭",
        "topic": "饮食",
        "body": "完整的生活记录。",
        "highlight": "用于周总结的短句",
        "src": "@photo"
      }
    ],
    "expenses": [],
    "calendar": {
      "caption": "当天的手写短句",
      "background": "#f8e3cb",
      "media": [
        {
          "src": "@photo",
          "alt": "当天午饭",
          "frame": "cutout"
        }
      ]
    }
  },
  "pages": [
    {
      "title": "第一面",
      "templateId": "free",
      "theme": "sage",
      "paper": "ruled",
      "palette": {
        "sheet": "#f7efe1",
        "ink": "#514137",
        "accent": "#7d554d"
      },
      "pageNumber": false,
      "elements": [
        {
          "id": "heading",
          "type": "text",
          "x": 52,
          "y": 60,
          "width": 220,
          "height": 310,
          "content": "手写日记",
          "z": 7,
          "opacity": 0.92,
          "rotation": -6,
          "font": "hand",
          "fontSize": 36,
          "weight": 600,
          "color": "#553e40",
          "letterSpacing": 2,
          "lineHeight": 1.28,
          "direction": "vertical-rl"
        },
        {
          "id": "picture",
          "type": "photo",
          "src": "@photo",
          "alt": "午餐",
          "x": 164,
          "y": 280,
          "width": 360,
          "height": 280,
          "z": 2,
          "rotation": 8,
          "frame": "polaroid",
          "objectFit": "cover",
          "objectPosition": "50% 35%",
          "clip": [
            [
              0,
              4
            ],
            [
              95,
              0
            ],
            [
              100,
              95
            ],
            [
              5,
              100
            ]
          ]
        },
        {
          "id": "month",
          "type": "link",
          "x": 40,
          "y": 760,
          "width": 180,
          "height": 41,
          "content": "返回十二月",
          "target": "month:2026-12",
          "z": 10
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

- 页面顺序就是 `pages` 的顺序。首页链接 `day:2026-12-04`，续页为 `day:2026-12-04:evening`。已存在日期每次提交完整包并沿用续页 ID。探针样式的 `pageLayouts[owner]` 可替代 `pages`，远程图片 URL 须改为本站路径或别名。
- `free` 从空白画布开始。也可在对应页面类型的已有模板上叠加元素，例如 `day`、`month`、`week`、`recap`、`annual`。页面可设 `background`（图片别名）、`backgroundFit`（`cover/contain/fill`）和 `palette`。颜色使用十六进制或 `transparent`。
- 元素类型是 `text/photo/illustration/decoration/link`。x、y、width、height 用逻辑像素，z 越大越靠前。字体可用 `hand/sans/serif/mono/editorial`，方向可选 `horizontal-tb/vertical-rl/vertical-lr`。`clip` 描述 0–100 的百分比多边形。相框可用 `round/torn/polaroid/stamp/film/cutout/contact`。`shape` 可用 `tape/receipt/ticket/speech` 等。抠图使用透明 PNG 或 WebP。
- 月历可用 `calendar.caption`、`src` 或至多四张 `media`。完全自绘使用 `calendar.elements`，同用 600 × 850 坐标，在格子内缩放，单击仍打开对应日记。消费数据保留在记录内，需要展示时把选定文字排入页面。
- 独立周、月和年度包省略 `record`，将 `owner` 设为 `week:2026-11-30`（周一）、`week-note:2026-11-30`、`month:2026-12`、`recap:2026-12`、`annual:2026` 或 `best:2026`。跨年周落在周日所属年册。可用 `link.target` 关联原日记，也可增加续页。

## 正式加密与密码管理

主人在自己的终端里操作。把备份放在仓库之外并另存离线副本。密码通过终端输入，别把它交给 Dot、写入命令行参数、聊天或 Git。

```bash
node scripts/journal.mjs init ~/yansuan-vault-backup.json
# 有获准的 12 月 4 日明文文件时走迁移
node scripts/journal.mjs migrate-test ~/yansuan-vault-backup.json
# 两个切换命令任选其一。明文目录为空时直接启用
node scripts/journal.mjs activate ~/yansuan-vault-backup.json
```

迁移会先加密并回读核验数据及素材，再清理当前发布树里的明文并切换配置。将更新后的 `journal-data/config.json`、`journal-data/vault/` 和明文文件删除放在同一提交。先检查暂存区再推送。公开过的提交可能保留在 Git 历史、缓存、克隆和镜像中，迁移无法撤销已发生的公开访问。

每个数据包和素材用独立随机 AES-256-GCM 密钥，RSA-OAEP 3072/SHA-256 包装密钥。版本、对象身份及公钥指纹参与认证。私钥由 PBKDF2-SHA-256（600,000 次，随机盐）派生的密钥加密。请使用随机、独立的长密码。仓库仍会暴露密文数量、大小和提交时间。发布分支上的代码必须可信，因为主人会在网站的浏览器页面输入密码。

### 加密模式下 Dot 每次上传

1. 同步发布分支并确认配置为 `vault`。把原始 JSON 和媒体放在**仓库外**。将 `assets` 的值改为相对源 JSON 的路径，例如 `photos/lunch.webp`，元素保留 `@photo`。已有公开美术仍可通过 `assets/journal/…` 或 `assets/scene/…` 引用。图片支持 PNG、WebP、JPEG 和静态 SVG，单张上限 16 MiB。SVG 仅接收绘图标签和内部渐变，外部链接、脚本、实体和样式表会被拒绝。
2. 运行 `node scripts/journal.mjs pack /outside-repo/dot-private/day.json`。脚本从 `journal-data/vault/key.json` 导入公钥，**不需要主人密码**。记录返回的 `slot`，在 Dot 的私有记录中保存它与日期的对应关系。补写用 `node scripts/journal.mjs pack /outside-repo/dot-private/day.json <原slot>`，保持原 slot。回执遗失需与主人核对，避免一日期两条索引。
3. 串行更新索引。远端有并发提交时重新同步再准备更改。检查待提交文件仅含密文及索引，之后一次性提交和推送。

```bash
git add journal-data/vault/index.json journal-data/vault/entries/ journal-data/vault/media/
git diff --cached --name-only
git commit -m 'Update encrypted journal'
git push origin HEAD:codex/journal-v0.1
```

### 确认上传、恢复和改密

- 确认 GitHub Pages 构建已成功且对应本次提交。明文可回读 JSON，然后打开网站点手帐并定位 2026-12-04，验标题、图片、月历和续页。正式模式下主人输入密码完成实际展示检查。Dot 可确认索引和密文发布成功。
- `node scripts/journal.mjs verify` 用主人密码本机验证索引、记录和所有素材。校验失败时修复字段、文件名、续页 ID 或媒体后重试，勿推送不完整的包。`entries/` 的随机地址保存记录，`media/` 保存各个密文媒体，`index.json` 只保存稳定 slot 到随机版本地址的映射。
- `node scripts/journal.mjs change-password ~/yansuan-vault-new-backup.json` 验证后更新密钥包装并生成新备份。推送 `key.json` 后新版密码生效。旧 Git 历史中可能有旧密码包装，怀疑旧密码或私钥泄露时需要轮换 RSA 密钥并重新加密。
- `node scripts/journal.mjs recover-key ~/yansuan-vault-backup.json` 使用备份及对应密码验证索引后恢复。密码和可解锁备份同时丢失时，GitHub 无法恢复私钥。浏览器返回房间时清除解密数据和媒体对象 URL。
