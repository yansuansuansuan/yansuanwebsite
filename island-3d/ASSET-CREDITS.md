# 花溪三维小岛 V0.2

## 模型来源

- 树木 tree1 / tree3、灌木 bush：Quaternius Stylized Nature MegaKit（CC0 1.0）。来自 https://github.com/anshaneja5/skyline-run 中经网页优化的 GLB，来源记录：https://github.com/anshaneja5/skyline-run/blob/main/CREDITS.md 。原作者：https://quaternius.itch.io/stylized-nature-megakit
- avatar：Kay Lousberg / KayKit Adventurers（CC0 1.0），来自 https://github.com/choivxcz/Portfolio-Web-Game 的 ranger.glb（原项目说明为 Rogue），保留 Idle、Walking_A、Running_A 等动画。原作者：https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
- stall-green、fountain-round-detail、stall-bench：Kenney Fantasy Town Kit 2.0（CC0 1.0），来自同一项目的 public/models/town/ 。原作者：https://kenney.nl/assets/fantasy-town-kit
- 建筑几何工厂：Viettranx / 3Dviz Pro Max（MIT），见 models/LICENSE.txt。
- Three.js r180 / GLTFLoader / OrbitControls（MIT），见 vendor/LICENSE.txt。

只引入上述授权明确的素材及其模型加载器，不复制来源项目作者的个人资料、界面或未经授权的第三方资源。GLB 原始二进制以 base64 模块储存，供同源 GLTFLoader 解析，不依赖第三方 CDN。

此版本保留原有角色控制、寻路、碰撞及室内场景；新增物件与树木位置采用独立对象。浏览器渲染与设备性能尚待实际验收。

## V0.3 新增

Kenney Furniture Kit 2.0（CC0 1.0），来自 https://github.com/Hidencod/tge-assets 的 packs/furniture-kit/，官方 https://kenney.nl/assets/furniture-kit 。新增 beddouble、desk、bookcaseopen、loungesofa、chaircushion、tableround、lamproundfloor、pottedplant、ruground、kitchencoffeemachine、kitchencabinet、sidetabledrawers 共12个原始GLB文件，以 furniture-v3.js 同源加载。地表纹理、庭院围栏、光影与水面由本项目制作。逻辑测试使用 Three.js 几何和 GLB 元数据的包围盒代理，不等同于实际 WebGL 渲染验收。
