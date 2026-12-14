"""Optional art build. Run from brook/ with the site served on port 3000.
Requires numpy, embreex and playwright. Rebuild after changes to static meshes.
"""
from pathlib import Path
import shutil, sys, base64
import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from playwright.sync_api import sync_playwright

def export(page, key):
    n = page.evaluate("""key=>{
      let root=key==='village'?qa.out:qa.roomRoot(key)
      root.updateMatrixWorld(true)
      let meshes=[]
      root.traverse(o=>{
        if(o.isMesh&&o.material===qa.paint&&o.geometry.attributes.spill){
          let g=o.geometry.clone().applyMatrix4(o.matrixWorld)
          meshes.push([g.attributes.position.array,g.attributes.normal.array,new Uint32Array(g.index.array)])
        }
      })
      window.raw=meshes
      return raw.length
    }""",key)
    for i in range(n):
        data=page.evaluate("""i=>raw[i].map(arr=>{
         let bytes=new Uint8Array(arr.buffer),s=''
         for(let j=0;j<bytes.length;j+=16000)s+=String.fromCharCode(...bytes.subarray(j,j+16000))
         return btoa(s)
        })""",i)
        yield tuple(np.frombuffer(base64.b64decode(d),dtype=typ).reshape(-1,3).copy() for d,typ in zip(data,['f','f','i']))

def bake(parts,key):
    scene=EmbreeScene()
    shapes=[TriangleMesh(scene,p,i) for p,n,i in parts]
    print(key,len(parts),sum(len(p) for p,n,i in parts),flush=True)
    rays=54
    with Path(key+'.ao').open('wb') as file:
        for pos,n,indices in parts:
            base=pos+n*.015
            acc=np.zeros(len(pos),'f')
            for j in range(rays):
                t=(j+.5)/rays*2-1
                a=j*2.39996323
                ray=np.array([np.sin(a)*np.sqrt(1-t*t),t,np.cos(a)*np.sqrt(1-t*t)],'f')+n
                ray/=np.maximum(np.linalg.norm(ray,axis=1)[:,None],.001)
                d=scene.run(base,ray,query='DISTANCE')
                acc+=np.maximum(0,1-d/.87)**2
            # Limit interpolated occlusion across large uninterrupted plaster faces.
            dark=np.clip(acc/rays,0,.87)
            edges=indices[:,[0,1,2,0]]
            lengths=np.linalg.norm(np.diff(pos[edges],axis=1),axis=2).max(axis=1)
            cap=np.zeros(len(pos),'f')
            np.maximum.at(cap,indices,lengths[:,None])
            dark*=1-.57*np.clip(cap-.4,0,1)
            np.round((1-dark*.91)*255).astype('u1').tofile(file)

if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        a=b.new_page()
        a.on('pageerror',lambda e: print(e.stack,flush=True))
        a.goto('http://127.0.0.1:3000/island-3d/brook/?review&bake')
        a.wait_for_function('window.qa!==undefined',timeout=60000)
        for name in sys.argv[1:] or ['village','home','tea','bank']:
            bake(list(export(a,name)),name)
        b.close()
