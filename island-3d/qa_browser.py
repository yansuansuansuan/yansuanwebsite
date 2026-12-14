import asyncio, json, pathlib, subprocess, os, sys, base64, shutil
from playwright.async_api import async_playwright

async def main():
    out=pathlib.Path("island-review")
    out.mkdir(exist_ok=True)
    server=subprocess.Popen([sys.executable,"-m","http.server","8765","--bind","127.0.0.1"])
    try:
        async with async_playwright() as p:
            browser=await p.chromium.launch(executable_path=None if pathlib.Path(p.chromium.executable_path).is_file() else shutil.which("chromium"),args=["--no-sandbox","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"])
            page=await browser.new_page(viewport={"width":1440,"height":900},device_scale_factor=1)
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            await page.goto("http://127.0.0.1:8765/island-3d/?review=1",wait_until="networkidle",timeout=90000)
            await page.wait_for_function("window.__islandQA && document.querySelector('#loading').hidden",timeout=90000)
            await page.wait_for_timeout(1200)
            report=await page.evaluate("""() => {const q=window.__islandQA;return {assets:q.assetStatus,landmarks:q.landmarks.map(x=>({name:x.name,door:x.door,valid:q.pass(x.door.x,x.door.z),reachable:q.plan(x.door.x,x.door.z)})),renderer:q.renderer.info.render}}""")
            # v0.8 moved the collection and wardrobe into the house. The five
            # room fixtures below are still covered independently.
            assert sorted(item["name"] for item in report["landmarks"]) == ["BANK", "CAFÉ", "HOME"], report
            assert all(x["valid"] and x["reachable"] for x in report["landmarks"]),report
            assert all(x=="loaded" for x in report["assets"].values()),report
            await page.click("#home")
            await page.wait_for_timeout(400)
            async def capture(filename):
                url=await page.evaluate("()=>window.__islandQA.capture()")
                (out/filename).write_bytes(base64.b64decode(url.split(",",1)[1]))
            await capture("01-village.png")
            rooms=[]
            for name in ["HOME","CAFÉ","BANK","ARCHIVE","STUDIO"]:
                await page.evaluate("(n)=>window.__islandQA.room(n)",name)
                await page.wait_for_timeout(400)
                detail=await page.evaluate("""()=>{let q=window.__islandQA;return {mode:q.mode,spawn:q.pass(q.pos.x,q.pos.z),actions:q.roomActions.map(a=>({name:a.name,valid:q.pass(a.door.x,a.door.z),reachable:q.plan(a.door.x,a.door.z)}))}}""")
                rooms.append({"room":name,**detail})
                assert detail["mode"]=="in" and detail["spawn"] and all(a["valid"] and a["reachable"] for a in detail["actions"]),detail
                await page.evaluate("()=>{let q=window.__islandQA; q.plan(q.pos.x,q.pos.z)}")
                await capture("room-"+name.replace("É","E")+".png")
                await page.evaluate("()=>window.__islandQA.exitRoom()")
            await page.click("#night")
            await page.wait_for_timeout(400)
            await capture("02-night.png")
            report["rooms"]=rooms
            report["errors"]=errors
            (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
            print(json.dumps(report,ensure_ascii=False))
            assert not errors, errors
            await browser.close()
        # Reuse the same local server and artifact directory for the isolated game.
        preview = pathlib.Path(__file__).parent / "brook" / "review.py"
        env = dict(os.environ, BROOK_URL="http://127.0.0.1:8765/island-3d/brook/",
                   BROOK_FRAMES=str(out / "brook"))
        subprocess.run([sys.executable, str(preview)], env=env, check=True)
    finally:
        server.terminate()
        server.wait()

asyncio.run(main())
