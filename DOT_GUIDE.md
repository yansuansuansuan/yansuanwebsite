# Dot 私人手帐上传协议 · v1

发布仓库为 `yansuansuansuan/yansuanwebsite`，GitHub Pages 从 **`codex/journal-v0.1` 分支根目录**发布。同步发布分支后，从仓库根目录运行脚本，需要 Node.js 22.7 或更高版本。网站每次打开手帐均重新读取发布配置和密文索引。

## 正式站点已启用

正式站点的 `journal-data/config.json` 为 `vault`。主人的房间首页公开访问，点击手帐本后在浏览器内输入密码解锁。无须安装软件。发布目录的 `journal-data/vault/key.json` 提供公钥及以密码加密的私钥包装。Dot 的打包脚本只使用公钥，无需收集密码、解锁或初始化密钥。

12 月 4 日的明文测试已经下线。此前公开过的文件仍可能留在 Git 历史、缓存、克隆或镜像中。

## 美术约定：先做成一页手帐，再装进书里

- 禁止日页、月历、周页、年度、目录、空白页、贴纸模板默认添加猫、狗、兔子、熊、鸟或其他动物，也不靠人物或吉祥物填空。只在当天正文明确提及该动物，或当日真实照片确实捕捉到它时，允许手工加入相关素材。人物同样必须服务真实事件。旧动物素材只归档，不能从模板或旧月历贴纸键自动调用。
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
- 照片以 `assets` 定义仓库外的相对路径，以 `@别名` 引用。单张上限 16 MiB，支持 JPEG、PNG、WebP 和静态 SVG。不要上传可见密码、API Key、银行卡号、验证码、付款码、收款码或支付凭证的资料。程序会拒绝常见敏感字段、疑似卡号和支付凭证文件名。图片内的敏感信息需要 Dot 在选材时排除，网站与打包器无需访问第三方扫描服务。

## Dot 日常提交

每次开始前同步 `codex/journal-v0.1`，核对发布配置为 `vault`。使用 Dot 已获授权的 GitHub 写入连接和 Node.js 22.7 或更新版本，从仓库外的源文件生成密文。打包只使用发布分支公钥。通过结构及素材校验后直接提交并部署，无需逐篇等待用户确认。

```bash
node scripts/journal.mjs pack /outside-repo/dot/day.json
# 已有日期的补写复用首次返回的 slot
node scripts/journal.mjs pack /outside-repo/dot/day.json <原slot>
git add -- journal-data/vault/index.json journal-data/vault/entries/
# 本次有加密素材才运行下一行，暂存前核对文件属于本次更新
# git add -- journal-data/vault/media/
git diff --cached --name-only
git commit -m 'Update encrypted journal'
git push origin HEAD:codex/journal-v0.1
```

在 Dot 的私有工作记录保留日期与 slot 的对应关系，Git 索引只显示随机 ID。串行更新同一发布分支，冲突时重新同步，确认只改变自己的索引项。索引指向随机版本地址，更新无需改动前端代码。核对 Pages 的构建提交、密文索引和本次对象地址已上线，并向主人报告日记日期和发布状态。主人可点击房间里的手帐本并解锁阅读；台历弹窗只用于选择房间日期。日记内容保持加密，校验和发布无需主人代为解锁。

## 验证、修改密码与恢复

- `node scripts/journal.mjs verify` 在本机通过密码验证密文及素材。打包失败先修正字段或素材，再提交。
- `node scripts/journal.mjs change-password ~/yansuan-vault-new-backup.json` 验证新密码并更新包装文件。推送 `journal-data/vault/key.json` 后生效，公开密钥保持一致。若旧私钥或密码泄露，需要轮换密钥并重新加密，旧 Git 历史中的旧包装仍可能可读。
- `node scripts/journal.mjs recover-key ~/yansuan-vault-backup.json` 使用同一密钥的备份和对应密码恢复。

每个记录和素材使用独立的 AES-256-GCM 密钥，RSA-OAEP 3072/SHA-256 包装该密钥。私钥由六十万轮 PBKDF2-SHA-256 派生的密钥保护。密码须高熵且独立使用。GitHub 仓库仍会显示密文数量、大小和提交时间。发布分支上的代码必须可信，因为主人在该网站的浏览器页面输入密码。返回房间会清除解密内容和素材对象地址。

## 每日页面的美术规则

1. 默认使用纸纹、胶带、便签、手撕纸、邮票、手绘线条、植物或几何图形。封面、扉页、目录、月历、摘要和日记的模板都不自动插入动物、人物或吉祥物。旧角色源图属于房间或素材档案。
2. 当天原文明确提到动物，或真实照片中确实有该动物时，才可创作相关动物插画。给插画元素填写 `animal`。文本证明放在 `record.animalContext`，例如 `{"name":"鸟","mention":"玄凤"}`，原文须包含「玄凤」。真实照片证明用 `{"name":"鸟","photo":"@bird-photo"}`，该别名须在同一包中作为 `photo` 元素出现。`name` 和元素的 `animal` 一致。保留真实照片的内容，勿把生成图当作真实照片证明。照片内容由 Dot 核查。旧包中缺证的已识别角色装饰会在展示层略过。
3. 每页先决定一个视觉焦点，选择有叙事关系的次要照片、短批注和留白。按内容改变焦点位置、横竖构图和比例。允许照片、纸片和胶带局部交叠。标题、正文、日期标签分配清楚，勿将整页套进三段式版面或等大的卡片。
4. 选 `templateId: "free"` 时，画布按 Dot 的尺寸、坐标、角度和层级渲染，仅在显式设定 `pageNumber: true` 时添加自动页码。已有模板上，同 ID 的自定义元素替换模板元素。层级由 `z` 从小到大排列，同值保持原顺序。
5. `paper` 可用 `cotton` 或 `ledger`。`shape` 新增 `deckle`、`vellum`、`washi`、`postage`、`pin`、`stitch`。`frame: "album"` 适合薄边照片。用印刷体做少量档案标签，手写或衬线字承载日记。收窄文字区时重写分行或挪动其他素材，避免靠缩小字号挤入。照片默认 `contain`，圆框默认 `cover`。需要有意裁切时显式设定 `objectFit`、`objectPosition` 或 `clip`，核对预览中主体仍完整。


### 手写与拼贴字段

- 文字应具有真实书写的归属关系：写在倾斜便签、撕纸、票据、照片框上的字，须与承载材料共同旋转，保持内边距及行线方向。独立元素围绕同一组中心计算位置：对每个元素的中心相对组中心做同角度二维旋转，并累加其 rotation；不能只给两个元素相同 rotation 而忽略各自中心偏移。直接写在底纸上的文字可保持水平；贴纸与自由旁注可以另设角度。长段正文只轻微倾斜，不以随机旋转模拟手写。
- 先确定纸张和照片构图，再在相应材料的有效书写区域排字。检查真实渲染中的文字基线、边缘、行距、字色和遮挡；不得为了拼贴删除重要事实或情绪。
- 优先复用已有素材库，并可搜索淘宝等平台的电子手帐素材作为灵感或选购参考：透明 PNG 便签、手撕纸、波点胶带、邮票框、纸夹、拟物标签、手绘箭头、数字印章、格纹纸等。允许使用用户提供或明确获授权可用于本项目及相应存储/发布方式的第三方素材，不要求全部自行生图。商品展示图、水印预览和授权不明的素材不得直接当作可复用素材上传；如需购买，先由主人决定。记录素材来源和许可，公开仓库不得存放无再分发许可的原始素材。继续禁止无关动物、人物与吉祥物。


- `font: "hand"` 是马善政毛笔楷书，仅适合少量强调，不作为正文默认。`font: "hand-longcang"` 是已安装的龙藏体，标题、正文和批注均可试用，长段落以实际阅读效果为准；若太潦草，暂选清晰字形而非强行使用。后续字体升级优先评估小赖字体（https://github.com/lxgw/kose-font）与霞鹜文楷（https://github.com/lxgw/LxgwWenKai），须按许可本地集成并核对实际字库覆盖，未集成前不得填写不存在的 font 值。中文正文从 20–26 逻辑像素试排，按内容分段、续页，保留完整文字。
- 物品抠图、蜡笔涂鸦和手绘边框宜用透明 PNG、带 Alpha 的 WebP，或通过验证的静态 SVG。用 `type: "decoration"`、`src: "@别名"`、`objectFit: "contain"`，并以 `z`、`rotation` 及 `opacity` 控制叠放。SVG 只包含静态绘制，不内嵌字体、脚本或外链。外部字体文件目前不接受数据包上传。
- 半透明纸可用 `shape: "vellum"`，配合 `background: "#ffefd5a8"`。文字另做不透明元素叠在纸上。异形便签可用 `shape: "memo"` 并设 `clip: [[0,8],[88,0],[100,77],[74,100],[0,91]]`。不规则透明图和涂鸦可另作为图片素材。在桌面和手机单页检查便签边缘、透叠顺序与字的可读性。

## Dot 每日房间快照 · v1

房间首页是公开入口。**只有主人同意公开、已脱敏的房间状态及插画可以写入这一管道。** 私人日记、真实私人照片、可定位住址、票据、私人纪念日以及可识别个人身份或活动轨迹的内容留在加密手帐。素材去除照片 EXIF、定位信息和可识别文字。画面只保留原有的女孩及黄白玄凤作为固定角色。不要新增角色，也不要用虚构物件冒充当天真实状态。缺少可靠信息时省略字段，缺少可公开快照时不发该日期。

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

确认 Pages 构建对应的提交成功，再打开房间台历。核对日期圆点、快照状态、摆件和天气。核对私人手帐则点击房间里的手帐本并解锁。
