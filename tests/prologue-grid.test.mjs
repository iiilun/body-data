import test from 'node:test';
import assert from 'node:assert/strict';
import {PrologueView,prologueGridCells} from '../dist/src/prologue-view.js';

const geometry={from:1,to:2,width:1280,height:720,parentSize:300,childSize:150};
test('subdivision removes the whole parent before revealing four complete figures at regular centres',()=>{
 const start=prologueGridCells({...geometry,mix:0});assert.equal(start.length,1);assert.deepEqual([start[0].x,start[0].y,start[0].scale,start[0].alpha,start[0].render],[640,259.2,1,1,'parent']);
 const shrink=prologueGridCells({...geometry,mix:.20});assert.equal(shrink.length,1);assert.ok(shrink[0].scale<1&&shrink[0].alpha<1);assert.equal(shrink[0].x,640);assert.equal(shrink[0].y,259.2);
 assert.deepEqual(prologueGridCells({...geometry,mix:.295}),[]);
 const finish=prologueGridCells({...geometry,mix:1});assert.equal(finish.length,4);assert.deepEqual(finish.map(cell=>[cell.x,cell.y,cell.scale,cell.alpha,cell.render]),[[320,180,1,1,'child'],[960,180,1,1,'child'],[320,540,1,1,'child'],[960,540,1,1,'child']]);
});
test('every intermediate subdivision uses one complete generation and a disjoint regular partition',()=>{
 for(const from of [1,2,4,8])for(const mix of [.1,.20,.295,.35,.7,1]){
  const cells=prologueGridCells({...geometry,from,to:from*2,mix});if(!cells.length)continue;
  const columns=cells[0].render==='parent'?from:from*2;
  assert.equal(cells.length,columns**2);assert.equal(new Set(cells.map(cell=>cell.render)).size,1);assert.equal(new Set(cells.map(cell=>[cell.left,cell.top].join(':'))).size,cells.length);
  assert.ok(cells.every(cell=>cell.left>=0&&cell.top>=0&&cell.left+cell.width<=1280&&cell.top+cell.height<=720&&cell.scale>=.6&&cell.scale<=1&&cell.alpha>=0&&cell.alpha<=1));
  assert.equal(cells.reduce((sum,cell)=>sum+cell.width*cell.height,0),1280*720);
 }
});
test('the actual painter uses complete cached child glyphs without clipping or a parent overlay',()=>{
 const calls={images:[],alphas:[],scales:[]},ctx={globalAlpha:1,setTransform(){},fillRect(){},save(){},restore(){},translate(){},scale(x,y){calls.scales.push([x,y]);},drawImage(canvas){calls.images.push(canvas);calls.alphas.push(this.globalAlpha);}},parent={canvas:{name:'parent'},x:-100,y:-100,width:200,height:200,size:300},child={...parent,canvas:{name:'child'},size:150};
 const view={doc:{defaultView:{devicePixelRatio:1}},root:{clientWidth:1280,clientHeight:720},grid:{width:1280,height:720},gridContext:ctx,gridCache:new Map([[1,parent],[2,child]]),language:'zh'};
 PrologueView.prototype.drawGrid.call(view,{fact:{value:'1.38億'},gridFrom:1,gridTo:2,gridMix:.5});
 assert.equal(calls.images.length,4);assert.ok(calls.images.every(canvas=>canvas===child.canvas));assert.ok(calls.alphas.every(alpha=>alpha>0&&alpha<=1));assert.ok(calls.scales.every(([x,y])=>x===y&&x>=.88&&x<=1));
});
