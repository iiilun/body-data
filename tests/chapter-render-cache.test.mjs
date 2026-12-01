import test from 'node:test';
import assert from 'node:assert/strict';
import {ChapterSprites,ChapterView} from '../dist/src/chapter-view.js';

function documentStub(){
 const canvases=[],painted=[];
 const doc={createElement(name){assert.equal(name,'canvas');const canvas={width:0,height:0},ctx={font:'',letterSpacing:'0px',fillStyle:'',setTransform(...args){this.transform=args;},measureText(text){const size=Number(this.font.match(/([\d.]+)px/)?.[1]||20),count=[...text].filter(c=>!/[\u2066\u2069]/.test(c)).length,width=count*size*.55;return {width,actualBoundingBoxLeft:width*.57,actualBoundingBoxRight:width*.53,actualBoundingBoxAscent:size*.83,actualBoundingBoxDescent:size*.31};},fillText(text,x,y){painted.push({canvas,text,x,y,font:this.font,tracking:this.letterSpacing,color:this.fillStyle,transform:this.transform});}};canvas.getContext=()=>ctx;canvases.push(canvas);return canvas;}};
 return {doc,canvases,painted};
}
const spec={value:'3,400,000,000',numberSize:90,labelLines:['PEOPLE WITHOUT','ADEQUATE HOUSING'],labelSize:30,lineHeight:38,language:'en',color:'#fff',ratio:2,width:1280,height:720,fontEpoch:0};

test('the repeated long number and caption are rasterised once for any number of rendered copies',()=>{
 const stub=documentStub(),cache=new ChapterSprites(stub.doc);cache.prepare(spec);const number=cache.number,caption=cache.caption;
 assert.equal(stub.canvases.length,2);assert.equal(stub.painted.length,3);assert.equal(stub.painted[0].text,spec.value);assert.equal(stub.painted[0].font.includes('90px'),true);assert.equal(stub.painted[0].tracking,'-4.95px');
 for(let i=0;i<600;i++)cache.prepare({...spec,labelLines:[...spec.labelLines]});
 assert.equal(stub.canvases.length,2);assert.equal(stub.painted.length,3);assert.equal(cache.number,number);assert.equal(cache.caption,caption);
});
test('sprite bounds preserve overhangs, descenders, the percent symbol and the original multiline baselines at DPR two',()=>{
 const stub=documentStub(),cache=new ChapterSprites(stub.doc).prepare({...spec,value:'99%'}),number=cache.number,caption=cache.caption,advance=3*90*.55;
 assert.ok(number.x<=-advance*.57-3);assert.ok(number.x+number.width>=advance*.53+3);assert.ok(number.y<=-90*.83-3);assert.ok(number.y+number.height>=90*.31+3);
 assert.equal(number.canvas.width,number.width*2);assert.equal(number.canvas.height,number.height*2);assert.equal(caption.canvas.width,caption.width*2);assert.equal(caption.canvas.height,caption.height*2);
 assert.deepEqual(stub.painted.map(p=>[p.x,p.y]),[[0,0],[0,-19],[0,19]]);assert.ok(stub.painted[0].text.endsWith('%'));
});
test('content, typography, locale, palette, DPR, viewport and font-generation changes replace rather than accumulate cached bitmaps',()=>{
 const stub=documentStub(),cache=new ChapterSprites(stub.doc).prepare(spec);
 const changes=[{value:'708000000'},{numberSize:91},{labelLines:['DIFFERENT EXPLANATION']},{labelSize:31},{lineHeight:40},{language:'ar',labelLines:['المتوسط السنوي لـPM2.5']},{color:'#111'},{ratio:1},{width:1000},{height:600},{fontEpoch:1},{numberTracking:-.06},{labelTracking:0}];
 for(const change of changes){const old=[cache.number.canvas,cache.caption.canvas],created=stub.canvases.length;cache.prepare({...spec,...change});assert.equal(stub.canvases.length,created+2);assert.ok(old.every(canvas=>canvas.width===1&&canvas.height===1));assert.equal(stub.canvases.filter(canvas=>canvas.width>1&&canvas.height>1).length,2);}
 assert.ok(stub.painted.some(p=>p.text.includes('\u2066PM2.5\u2069')));
 cache.clear();assert.equal(cache.number,null);assert.equal(cache.caption,null);assert.equal(stub.canvases.filter(canvas=>canvas.width>1&&canvas.height>1).length,0);
});
test('abnormally long text cannot allocate an unbounded raster surface',()=>{
 const stub=documentStub(),cache=new ChapterSprites(stub.doc).prepare({...spec,value:'9'.repeat(1000),numberSize:200});
 for(const sprite of [cache.number,cache.caption]){assert.ok(sprite.canvas.width<=4096&&sprite.canvas.height<=4096);assert.ok(sprite.canvas.width*sprite.canvas.height<2105000);assert.ok(sprite.width>0&&sprite.height>0);}
});
test('late font completion refreshes text pixels without resetting physical bodies or their clock',()=>{
 let cleared=0,prepared=0,drawn=0;const pile={clock:4.2,bodies:[{id:1}],reset(){throw Error('font completion must not restart physics');}},view={fontEpoch:2,pile,sprites:{clear(){cleared++;}},prepareSprites(){prepared++;},sequence:{snapshot:()=>({phase:'hold'})},draw(snapshot){assert.equal(snapshot.phase,'hold');drawn++;}};
 ChapterView.prototype.fontsChanged.call(view);assert.equal(view.fontEpoch,3);assert.equal(cleared,1);assert.equal(prepared,1);assert.equal(drawn,1);assert.equal(pile.clock,4.2);assert.equal(pile.bodies[0].id,1);
});
test('hidden source context does no text shaping or raster work while the pile fills the screen',()=>{
 const view={ctx:{save(){throw Error('transparent source should not touch the context');}}};assert.doesNotThrow(()=>ChapterView.prototype.paintContext.call(view,{source:'SOURCE'},{opacity:0}));
});
