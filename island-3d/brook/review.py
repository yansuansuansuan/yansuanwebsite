"""Chromium visual regression captures and movement/interaction checks.
Use a fresh Playwright context. The review clock advances through the regular simulation.
"""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright

url = os.environ.get("BROOK_URL", "http://127.0.0.1:3000/island-3d/brook/")
dest = Path(os.environ.get("BROOK_FRAMES", "brook-review"))
dest.mkdir(exist_ok=True, parents=True)
errors = []

def report(name):
    print(name, flush=True)

def launch(b, width, height, touch=False):
    page = b.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch,
                      device_scale_factor=2 if touch else 1, locale="zh-CN")
    page.set_default_timeout(120000)
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    # Isolate tests from real private financial data, even after publishing.
    page.route("**/ledger-data/snapshot.json", lambda route: route.fulfill(status=404, body=""))
    page.goto(url + "?review=1")
    page.wait_for_function("!!window.qa && document.querySelector('#loading').hidden")
    assert page.evaluate("!!qa.renderer.getContext()")
    return page

def capture(name):
    page.screenshot(path=dest / (name + ".jpg"), type="jpeg", quality=94)
    report(name)

def pose(name, *coords):
    page.evaluate("a=>qa.pose(...a)",coords)
    capture(name)

def step(n,render=False):
    page.evaluate("([n,render])=>{qa.step(n);if(render)qa.draw()}",[n,render])

def check_routes():
    report(page.evaluate("qa.testRoutes()"))
    assert page.evaluate("qa.pass(qa.pos.x,qa.pos.z) && qa.testRoutes().every(x=>x[1]&&x[2]>0)")

def click_world(x,y,z,touch=False):
    px,py=page.evaluate("""a=>{
        let p=qa.visitor.root.position.clone().set(...a).project(qa.camera)
        return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
    }""",[x,y,z])
    if touch:
        page.touchscreen.tap(px,py)
    else:
        page.mouse.click(px,py)
    assert page.evaluate("qa.plan.length>0"),(x,y,z)

def open_room(id,shot=None):
    step(650)
    assert page.evaluate("qa.mode")==id
    page.evaluate("async()=>{await qa.current.ready;qa.draw()}")
    assert page.evaluate("qa.mode==='outside' ? !!qa.out.userData.occlusion : !!qa.current.g.userData.occlusion")
    check_routes()
    if id=='home':
        assert page.evaluate("qa.current.actions.some(a=>a.key==='archive'&&a.name==='翻阅历史手帐')")
    if id=='bank':
        assert page.evaluate("qa.current.actions.some(a=>a.key==='bank'&&a.name==='查看账本')")
    capture(shot or id)

def click_text(name):
    page.get_by_text(name,exact=True).last.click()

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=None if Path(p.chromium.executable_path).is_file() else shutil.which("chromium"),
        args=["--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"])
    page=launch(b,1440,900)
    assert page.evaluate("qa.mode==='outside' ? !!qa.out.userData.occlusion : !!qa.current.g.userData.occlusion")
    check_routes()
    capture("garden")
    # Real pointer event on the house, then on the desk.
    click_world(-.48,2,.69)
    open_room("home")
    click_world(1.07,.93,-1.97)
    step(220)
    assert page.locator("dialog h2").inner_text()=="我的手帐"
    frame=page.frame_locator("#content iframe")
    frame.locator("#reader").wait_for(state="visible")
    assert frame.locator("#book-name").inner_text().endswith("年手帐")
    assert not frame.locator("#journal-index").is_visible()
    frame.locator("#reader-back").click()
    page.locator("#panel").wait_for(state="hidden")
    page.click("#exit")
    for key,title in [("tea","临水茶馆"),("bank","小镇银行")]:
        page.click("#map")
        click_text(title)
        open_room(key)
        page.click("#exit")
    page.click("#journal")
    click_text("我的手帐")
    book=page.frame_locator("#content iframe")
    book.locator("#reader").wait_for(state="visible")
    book.locator("#reader-back").click()
    page.locator("#panel").wait_for(state="hidden")
    page.click("#journal")
    click_text("账本")
    page.locator("#content").get_by_text("等待 Dot 发布第一份私人账本。").wait_for()
    page.click("#close")
    page.click("#journal")
    click_text("历史手帐")
    archive=page.frame_locator("#content iframe")
    archive.locator("#reader").wait_for(state="visible")
    assert not archive.locator("#journal-index").is_visible()
    archive.locator("#reader-index").click()
    archive.locator("#journal-index").wait_for(state="visible")
    archive.locator("#index-date").fill("2026-12-04")
    archive.locator("#go-date").click()
    archive.locator("#journal-index").wait_for(state="hidden")
    assert archive.locator("#reader").is_visible()
    archive.locator("#reader-back").click()
    page.locator("#panel").wait_for(state="hidden")
    page.click("#journal")
    click_text("换装")
    page.get_by_label("莓果红").click()
    click_text("摘下贝雷帽")
    assert not page.evaluate("qa.visitor.hat.visible")
    click_text("戴上贝雷帽")
    page.get_by_label("松石绿").click()
    click_text("穿好了")
    assert page.evaluate("Object.keys(localStorage).every(k=>k.startsWith('brook-v1:')||k==='yansuan-journal:reader:v1')")
    page.wait_for_function("document.querySelector('#toast').hidden")
    page.evaluate("()=>{Object.assign(qa.pos,{x:-.47,z:2.26});qa.visitor.root.rotation.y=.07;qa.homeView();qa.refresh()}")
    page.click("#map")
    click_text("俯瞰全岛")
    step(1,True)
    capture("island")
    pose("cottage",.04,2.72,-.26,-.142,.237,12.79)
    pose("blossoms",-3.85,3.29,-.7,-.46,.262,11.91)
    pose("brook",4.15,1.14,2.19,.41,.427,11.41)
    page.keyboard.down("d")
    step(5)
    page.keyboard.up("d")
    assert page.evaluate("qa.pos.x>-.45")
    page.evaluate("()=>{Object.assign(qa.pos,{x:-.47,z:2.26});qa.homeView();qa.draw()}")
    click_world(.57,.53,3.46)
    step(13)
    assert page.evaluate("qa.plan.length>0")
    pose("walk",.26,1.61,2.26,.384,.256,7.45)
    step(90)
    page.click("#night")
    pose("night",.712,3.14,.46,.17,.319,17.83,1)
    page.close()
    page=launch(b,393,852,True)
    capture("mobile")
    click_world(-.48,2,.69,True)
    open_room("home","mobile-room")
    page.get_by_text("出门").tap()
    page.locator("#map").tap()
    page.get_by_text("临水茶馆",exact=True).last.tap()
    step(410)
    assert page.evaluate("qa.mode")=="tea"
    page.close()
    b.close()
    assert not errors, errors
    report("PASS")
