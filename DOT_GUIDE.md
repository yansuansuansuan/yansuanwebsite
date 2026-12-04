# Dot 手帐发布说明（当前版本）

主人最新决定：普通日记、美术素材和房间内容不需要加密或密码。涉密信息由 Dot 在发布前筛选，不写入公开网站；尤其账户、密码、银行卡号、验证码、支付凭证、财务账户截图以及 API 密钥。不要把素材传输与隐私筛选绑定。旧 vault 保留备份，普通日记不再依赖它。

发布仓库：yansuansuansuan/yansuanwebsite，分支 codex/journal-v0.1。正式配置为 plain。

1. 从 Google Drive 手帐资料挑选合适的 PNG、纸张、便签、胶带、相框。使用真实素材作为页面设计主体，不要仅作点缀。照片经过目视筛选；内页可手选人物、动物或卡通当装饰，不意味着当天发生了相关事情。使用获准用于该网站的素材，按需上传实际使用的图片，不要整个素材库搬运。
2. 普通日记按现有 600×850 packet source schema 编写，优先 templateId: free。小赖字体 hand-xiaolai，正文保持自然字形和行距，使用 rotateCollage 让纸片和文字同步旋转。不同日期按内容自由构图。
3. 每篇 packet 放 journal-data/ordinary/entries/YYYY-MM-DD.json；更新 journal-data/ordinary/index.json 的 entries 数组（文件名，不含目录）。图片可直接使用 assets/journal/ 共享素材，或放 journal-media/ordinary/ 并在 assets 中以相对于网站根目录的路径绑定 @别名。只发布普通内容；删除敏感字段、敏感图片、图片内账号密码，不将虚构样张当作真实记录。schema 的 assertNoSecrets 是额外检查，不替代 Dot 审核。
4. 核对分支最新状态，在同一提交上传图片、packet、索引。检查 Pages 部署和实际页面渲染。不要求主人输入密码或手动搬运普通素材。

房间快照管道、年度/周/月布局协议沿用此前约定。旧版加密与恢复方法保留在 Git 历史，仅在明确需要处理原加密记录时参考，不用于普通日记。


## 美术约定：先做成一页手帐，再装进书里

- 内页可按主题手选人物、动物或吉祥物当作美术素材，无需配实际事件。默认模板保持不自动填角色，房间固定角色图层独立于内页。真实照片和装饰插画不可混称。
- 先判断这一页是看照片、读一段话，还是收集票据；再选构图，不批量固定标题、照片、正文三区。同一故事的两页可共享笔迹或两种色彩，构图仍应变化。例如“斜贴的主照片＋沿照片缝写旁注”和“纵向胶片条＋留白区里的几行手记”，不是同一个网格换颜色。
- 优先选纸纹、胶带、半透明描图纸、邮票、适量植物与几何、波点、手绘线。允许撕边、相片出血、轻微倾斜和有意遮挡装饰；主标题、正文、照片的主体部位不能相互遮住。正文也优先采用自然、细笔画、清晰的日常手写字形；印刷体仅作为特殊主题或可读性回退，颜色从图片或当天情绪里选，避免每处空白都贴满。
- 用 `templateId: free` 拿到空的 600 × 850 画布；只有作者提供的 `elements`，不会叠旧模板。明确填 `pageNumber: false` 可取消页码；背景另设 `background` 和 `backgroundFit`。每个元素独立用 `x/y/width/height`，旋转绕中心，`z` 数值越大越靠前（可以是小数，同值按输入顺序）。纸层用负层级也不会落到页背景下面。
- 把大段正文从约 20–26 逻辑像素开始试排，短边注可更小；以真机可读为准。排不下就减少装饰、扩大文字框或新增续页。照片优先按重要部位取景：`contain` 显示原比例全图；`cover` 主动给 `objectPosition` 并复看裁切。拍立得等相框的内边距已经包含在所填的宽高内。
- 交付前用网站实际渲染器等字体和图片加载完，再检查桌面及手机单页：有无旧模板漏出、旋转和实际叠放是否正确、图片是否加载、图中文字或人脸是否被无意裁掉、正文边界是否溢出。刻意重叠只是材料之间发生，不把正文交给层叠碰运气。
- 功能及美术改动完成必要测试后，直接提交并部署到原 GitHub Pages。测试素材留在测试目录。维护代码时保留正式日记的数据、插画和作者排版。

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
- 公开手帐优先使用已获准的共享素材，新的购买素材只发本站实际使用的合成版面局部，不发透明原件或源包。照片以 `assets` 定义相对于网站根目录的普通素材路径，以 `@别名` 引用。单张上限 16 MiB，支持 JPEG、PNG、WebP 和静态 SVG。不要上传可见密码、API Key、银行卡号、验证码、付款码、收款码或支付凭证的资料。程序会拒绝常见敏感字段、疑似卡号和支付凭证文件名。图片内的敏感信息需要 Dot 在选材时排除，网站与打包器无需访问第三方扫描服务。



## Dot 每日房间快照 · v1

房间首页是公开入口。**只有主人同意公开、已脱敏的房间状态及插画可以写入这一管道。** 涉密内容不得发布；普通日记和普通素材按主人最新指示直接发布，Dot 负责筛选。素材去除照片 EXIF、定位信息和可识别文字。画面只保留原有的女孩及黄白玄凤作为固定角色。不要新增角色，也不要用虚构物件冒充当天真实状态。缺少可靠信息时省略字段，缺少可公开快照时不发该日期。

在 **同一个发布分支** 上另存 `room-data/days/YYYY-MM-DD.json`，日期索引为 `room-data/index.json`。日期以 Asia/Shanghai 的自然日为准。与手帐文件及 slot 完全独立，可以只更新其中之一。站点在打开、重开台历或选择日期时读取房间数据。缺档的历史日可沿用最近较早的已发布快照并显示来源，缺档的今天和未来日期使用默认状态。

先在仓库外准备快照 JSON 及同目录下的素材。以下只是字段示意，请换成真实核实的状态：

```json
{
  "version": 1,
  "date": "2026-12-04",
  "title": "窗边",
  "season": "winter",
  "weather": "rain",
  "time": "night",
  "lamp": "on",
  "landscape": "art/window.webp",
  "life": [{"image": "art/mug.webp", "x": 86, "y": 42, "width": 6, "rotation": -2}],
  "festivals": []
}
```

- 必填 `version`、`date`。其他字段可省略。季节为 `auto/spring/summer/autumn/winter`，天气为 `none/rain/snow`，光线为 `auto/day/night`，灯为 `on/off`。省略窗景时使用对应的站内插画，只有雪况才默认用雪景。自定义 `landscape` 覆盖内置窗景，雨雪特效另行绘制。
- `life` 和 `festivals` 各最多 12 项，摆件坐标为全房间左上角起算的百分比，宽度也是全房间的百分比，图片保留比例。可选 `rotation`（−180 到 180 度）、`opacity`（0 到 1）。窗景素材按宽屏窗景层比例制作。公开图片支持 PNG、WebP 和 JPEG，摆件优先用透明 PNG 或 WebP。日期快照里的图片全部来自该日期的 `room-media/YYYY-MM-DD/`。
- 发布命令会校验日期、字段、图片类型和路径，把素材复制为内容哈希文件名，再更新该日和索引。更新同一天时从仓库外重跑整份快照即可。让新增素材、当日 JSON 和索引进入同一次提交。提交前拉取最新发布分支，若推送落后，保留源文件，基于最新分支重新生成，保留其余日期和手帐索引项。

```bash
node scripts/room.mjs publish /outside-repo/room/snapshot.json
node scripts/room.mjs verify
git add -- room-data/index.json room-data/days/2026-12-04.json
# 此例有新素材。实际按 publish 返回的路径逐一暂存。
git add -- room-media/2026-12-04/
git diff --cached --name-only
git commit -m 'Update public room snapshot'
git push origin HEAD:codex/journal-v0.1
```

确认 Pages 构建对应的提交成功，再打开房间台历。核对日期圆点、快照状态、摆件和天气。点同日期房间里的手帐本即可打开日记，普通模式不要求解锁。可用 `?date=YYYY-MM-DD` 直达当天房间。

## 日更和归属
- 每天北京时间 02:00 制作前一日。0–2 点的生活如果自然承接前夜，可归入前一日。周一开新周；周日、月末和年末完成对应周／月／年回顾。没记录不虚构。
- 使用 Dot 私聊、普通 ChatGPT、工作对话和照片的可访问记录。只有「盐酸的男友的专用对话」默认属于男友；其他项目和普通对话默认归盐酸。男友项目只参考共同生活，不将他的个人经历、工作、健康或消费写给盐酸。
- 平日用 plain 直接发布；继续保护账户凭据、支付凭证、身份证件、私人报告、资产余额、详细地址与工作机密。清理位置元数据，不发布订单支付截图，金额只记经核实的小计。
- 日记与房间可同提交，保留其它日期。检查普通数据确能打开、对应月历格能跳转、房间无密码弹窗、桌面和手机图片字体加载、正文未溢出；部署实际可用后才发链接。
