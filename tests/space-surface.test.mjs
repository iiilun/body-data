import test from 'node:test';
import assert from 'node:assert/strict';
import {spacePressure,squeezeVoid,spaceLens,spaceGrowth,spaceContourField,spaceEdgeOpacity,spaceGlyphSlices,spaceMotion,spaceTextPosition,mergeSpaceIntervals} from '../dist/src/space-surface.js';
import {Renderer} from '../dist/src/renderer.js';

test('the housing void closes monotonically and disappears before the chapter ends',()=>{
 let previous=1;for(let i=0;i<=100;i++){const p=spacePressure(i/100);assert.ok(p.widthScale<=previous&&p.widthScale>=0);assert.equal(p.widthScale,p.heightScale);previous=p.widthScale;}
 assert.equal(spacePressure(0).widthScale,1);assert.equal(spacePressure(.96).done,true);assert.equal(spacePressure(1).widthScale,0);
});
test('compression keeps the bottom anchored and presses the head downward while narrowing around the body centre',()=>{
 const centre=540,bottom=720,foot={x:centre,y:bottom},head={x:centre,y:100},side={x:300,y:300};
 for(const t of [0,.2,.5,.8,1]){assert.deepEqual(squeezeVoid(foot,centre,bottom,t),foot);const h=squeezeVoid(head,centre,bottom,t),s=squeezeVoid(side,centre,bottom,t);assert.ok(h.y>=head.y&&h.y<=bottom);assert.ok(s.x>=side.x&&s.x<=centre);}
 assert.deepEqual(squeezeVoid(head,centre,bottom,1),foot);
});
test('small initial type grows continuously with pressure, strongest beside the current silhouette',()=>{
 const scale=(d,p)=>spaceLens({x:640+d,y:360},{x:640,y:360},p,1280).scale;assert.equal(scale(0,0),1);assert.ok(scale(0,.7)>scale(100,.7));assert.ok(scale(100,.7)>scale(600,.7));
 assert.ok(scale(0,.6)>scale(0,.3));assert.ok(Math.abs(scale(80,.5)-scale(80,.5001))<.002);
});
test('SPACE activity bypasses camera colour sampling and mosaic painting completely',()=>{
 let calls=0;const renderer={width:1280,height:720,ctx:{fillRect(){}},geometry:()=>({}),space(){calls++;},sampleBody(){throw Error('RGB sampling is forbidden in SPACE');},body(){throw Error('Mosaic painting is forbidden in SPACE');}};
 Renderer.prototype.render.call(renderer,{scene:'space',state:'active',demo:true,lang:'en'});assert.equal(calls,1);
});

test('local growth does not zoom the field, and viewport edges retain their original type size',()=>{for(const progress of [0,.25,.5,.8,1])for(const point of [{x:10,y:360},{x:1270,y:360},{x:640,y:10},{x:640,y:710}]){const lens=spaceLens(point,{x:640,y:360},progress,1280,720,0);assert.deepEqual(lens,{...point,scale:1});}assert.equal(spaceLens({x:640,y:360},{x:640,y:360},1,1280).scale,6.8);assert.equal(spaceGrowth(200,{x:640,y:360},1,1280,720),1);});
test('outline distance grows type beside outstretched limbs rather than around an abstract screen centre',()=>{const bands=Array.from({length:720},(_,y)=>y>=260&&y<280?[[200,1000]]:y>=280&&y<650?[[500,700]]:[]),field=spaceContourField(bands,1280,720);assert.ok(field.sample(202,270)<12);assert.ok(field.sample(640,90)>140);assert.ok(spaceGrowth(field.sample(202,270),{x:202,y:270},.8,1280,720)>6);assert.equal(spaceGrowth(field.sample(640,90),{x:640,y:90},.8,1280,720),1);});

test('text is distributed through free intervals, preserving the spaces between arms, torso and legs',()=>{
 const obstacles=[[200,300],[450,600]],width=1000;for(let x=0;x<990;x+=7){const p=spaceTextPosition(x,9,obstacles,width);for(const [a,b]of obstacles)assert.ok(p.x+9*p.scale<=a+.001||p.x>=b-.001);}
 const between=Array.from({length:100},(_,i)=>spaceTextPosition(i*10,9,obstacles,width));assert.ok(between.some(p=>p.x>=300&&p.x+9*p.scale<=450));assert.equal(spaceTextPosition(400,8,[],width).x,400);
 assert.ok(spaceTextPosition(1400,8,obstacles,width).x>1000);assert.deepEqual(mergeSpaceIntervals([[200,210],[205,240],[280,300]]),[[200,240],[280,300]]);
});
test('SPACE can only paint text; a stencil, body image, clipping or erasing pass cannot return',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../dist/src/space-surface.js',import.meta.url),'utf8');assert.doesNotMatch(source,/globalCompositeOperation|destination-out|putImageData|createImageData|ctx\.clip|ctx\.fillRect/);assert.equal((source.match(/ctx\.drawImage/g)||[]).length,1);assert.match(source,/drawImage\(this.atlas/);
});

test('contact ink is invisible and the feather recovers continuously outside the silhouette',()=>{const segments=[{a:200,b:400,dy:0}];assert.equal(spaceEdgeOpacity(220,10,segments,24),0);assert.equal(spaceEdgeOpacity(190,10,segments,24),0);assert.equal(spaceEdgeOpacity(150,10,segments,24),1);let previous=0;for(let d=0;d<=24;d+=.25){const alpha=spaceEdgeOpacity(400+d,10,segments,24);assert.ok(alpha>=previous&&alpha<=1);assert.ok(alpha-previous<.02);previous=alpha;}assert.equal(spaceEdgeOpacity(220,10,[{a:200,b:400,dy:24}],24),1);});
test('a changing free-side target cannot teleport visible text and springs settle without bounce',()=>{let value=0,velocity=0,previous=0;for(let i=0;i<180;i++){({value,velocity}=spaceMotion(value,velocity,300,1/60));assert.ok(value>=previous-1e-8&&value<=300);assert.ok(value-previous<=540/60+1e-8);previous=value;}assert.ok(Math.abs(value-300)<.001);const reversed=spaceMotion(value,velocity,-300,1/60);assert.ok(Math.abs(reversed.value-value)<=9);});
test('the first third preserves recognisable proportions while type starts to grow independently',()=>{for(const progress of [0,.1,.2,1/3])assert.equal(spacePressure(progress).widthScale,1);assert.ok(spacePressure(.5).widthScale>.75);assert.ok(spacePressure(.8).widthScale<.2);assert.ok(spaceLens({x:640,y:360},{x:640,y:360},.3,1280).scale>2);assert.ok(spaceLens({x:640,y:360},{x:640,y:360},.8,1280).scale>6);});

test('soft movement remains comparable across 30, 60 and 120 Hz',()=>{const run=fps=>{let value=0,velocity=0;for(let i=0;i<fps*3;i++){({value,velocity}=spaceMotion(value,velocity,100+Math.sin((i+1)/fps)*40,1/fps));}return value;};assert.ok(Math.abs(run(30)-run(120))<1);assert.ok(Math.abs(run(60)-run(120))<1);});

test('atlas slices cover each shaped word with no gaps, including RTL and combining characters',()=>{for(const [word,rtl,lang,count] of [['HOUSING',false,'en',7],['100%',false,'en',4],['空間',false,'zh',2],['a\u0301b',false,'en',2],['هواء',true,'ar',4]]){const width=word.length*32+5,parts=spaceGlyphSlices(word,s=>s.length*32,width,rtl,lang);assert.equal(parts.length,count);assert.equal(parts[0].x,0);assert.equal(parts.reduce((n,p)=>n+p.width,0),width);for(let i=1;i<parts.length;i++)assert.equal(parts[i].x,parts[i-1].x+parts[i-1].width);}});
test('a touching character fades without hiding the rest of its word',()=>{const parts=spaceGlyphSlices('HOME',s=>s.length*10,40),segments=[{a:125,b:200,dy:0}],alphas=parts.map(p=>spaceEdgeOpacity(90+p.x,p.width,segments,10));assert.equal(alphas[0],1);assert.equal(alphas.at(-1),0);assert.ok(alphas[2]>0&&alphas[2]<1);});
