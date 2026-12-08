import * as T from './vendor/three.module.min.js';
export async function importRealBuildings({house,archive,bank,game}){
 let GLTFLoader;
 try{({GLTFLoader}=await import('./vendor/loaders/GLTFLoader.js'))}catch(e){console.warn('Local GLTF loader unavailable',e);game.dataset.realModels='0';return}
 const loader=new GLTFLoader(),specs=[['house',house,6.05,4.70],['archive',archive,4.85,4.1],['bank',bank,5.25,4.25]];
 let count=0;
 await Promise.all(specs.map(async ([id,g,w,d])=>{try{
 const {scene}=await loader.loadAsync('./models/'+id+'.glb');const wrapper=new T.Group();wrapper.add(scene);
 // Fit the complete textured mesh into the existing footprint using uniform scale.
 let bounds=new T.Box3().setFromObject(wrapper),size=bounds.getSize(new T.Vector3());if(![size.x,size.y,size.z].every(v=>Number.isFinite(v)&&v>.01))throw Error('invalid bounds');
 let factor=Math.min(w/size.x,d/size.z);wrapper.scale.setScalar(factor);wrapper.updateMatrixWorld(true);bounds=new T.Box3().setFromObject(wrapper);let center=bounds.getCenter(new T.Vector3());wrapper.position.set(-center.x,-bounds.min.y+.05,-center.z);
 wrapper.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(let m of Array.isArray(o.material)?o.material:[o.material]){if(m.map)m.map.anisotropy=4}}});
 // Hide the geometric shell only after the actual GLB loads; retain the references
 // for the old save/customization schema, but do not misrepresent the single mesh
 // as separately paintable. Do not change collision or building entry IDs.
 for(const child of [...g.children])g.remove(child);g.add(wrapper);g.userData.assetWrapper=wrapper;g.userData.assetSource=id;
 let item=g.userData.item;if(item){item.anchor.y=size.y*factor+.2}
 count++;
 }catch(e){console.warn('Model preview unavailable',id,e)}}));
 game.dataset.realModels=String(count)
}
