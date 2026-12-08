# 3D 小岛实验版 0.1

独立入口 /island/。原首页及手帐数据不修改。Three.js r160 (MIT) 本地 vendored，模型均通过几何体程序生成，不需要外部模型 CDN。WASD / 方向键、地面点击、屏幕方向键、拖动旋转、滚轮与按钮缩放。点击手帐小屋进入真实 3D 室内，点击书本或播放器返回既有水彩手帐站点；花园种花、喷泉、咖啡馆、鹦鹉、灯光可互动。此版为实验原型，临时种花等仅当前会话有效，不写入真实手帐。

## V0.2
建筑模式支持移动两座房屋、90度旋转、墙面和屋顶换色、屋顶三种高度造型，以及用心愿兑换、摆放、移动和收回装饰。位置半单位网格吸附、碰撞及岛缘检测。每日首次访问奖励5心愿，互动冷却1分钟，离线收集上限60心愿，升级解锁装饰。存档为本机 localStorage，不跨设备，不影响原手帐。

## V0.3
真实坐姿（寻路到长椅/沙发、膝盖弯曲、起身），小鸟跳跃回应。室内四件家具移动旋转、墙纸地板地毯换色；道路绘制擦除、东岸扩建；衣服发色、两种发型、配饰；只读房间日期索引生成记忆花朵并奖励心愿。延续 V0.2 存档。池塘仍为装饰，尚无自由地形高度、完整挖湖/造桥或跨设备存档。

## V0.3.2 童话村镇美术样板
手帐小屋改为曲线屋檐、奶油墙、紫色屋顶、拱门、阁楼窗、花箱、门廊灯；咖啡馆使用相同的简约结构。树冠、长椅、人物发丝和眼睛细节更新。旧存档和互动控制保留。概念参考不是实际渲染截图。

## V0.4 review
Unified storybook art kit, shared sphere geometries, instanced roof tile strips, redesigned cottage, cafe, avatar, pet, tree, bench, lamp and room furnishings. Direct action routing (no routine confirmation panels); pathfinding to door/seats, held cup/read gestures, single autonomous cockatiel transferred across areas. Existing local save key retained. Not approved for release until browser proof is checked.

## V0.4.2
取消种花与日记换花奖励，原区域改为生活档案馆入口；旧存档保留。通过档案馆读取日期索引与独立加密生活记录，详见 docs/town-dot-protocol.md。

## V5.0 小镇街区
扩大地图与中央广场，形成商业街（档案馆、独立银行、咖啡馆）、住宅庭院、公园湖畔、临水步道和咖啡露台。银行点击寻路后进入真实账本视图；旧存档仅迁移原厂默认房屋位置，保留自定义位置及其他设置。不生成虚构账单。

## V5.1 2.5D 场景化室内
银行与档案馆改为独立可行走的等距室内场景，柜台、栗栗店员、账本、储蓄罐、书架、阅读椅均为可交互模型。仅点击私密物件时打开纸质账册式对话框；加密记录在当前对话内解锁，关闭清除，不存密码。原手帐及原数据不变。

## V5.2
统一切面室内等距镜头（室外仍自由旋转），墙纸、装饰地毯、墙面画框、柜台细节、人物面部重做；新增可进入云朵咖啡馆、店员桃桃、奶茶动作与可坐座椅。原生活档案和存档继续兼容。
