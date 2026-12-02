const mix=(a,b,t)=>a+(b-a)*t;
// Stable identities and brief loss tolerance keep a missed inference from
// switching an entire column of sunlight on and off.
export class ShelterShadow{
 constructor(){this.tracks=new Map();}
 update(dt,blockers){
  dt=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;const seen=new Set(),follow=1-Math.exp(-dt/.035);
  for(let i=0;i<blockers.length;i++){const raw=blockers[i],id=raw.id??'shape'+i,radius=Number.isFinite(raw.radius)?raw.radius:18,a=raw.a||raw,b=raw.b||a;seen.add(id);let track=this.tracks.get(id);
   if(!track){track={id,a:{...a},b:{...b},radius,weight:1,missing:0};this.tracks.set(id,track);}
   else{const anchor=String(id).startsWith('pixel-arm:')?1:follow;for(const key of ['x','y']){track.a[key]=mix(track.a[key],a[key],anchor);track.b[key]=mix(track.b[key],b[key],anchor);}track.radius=mix(track.radius,radius,follow);track.weight=mix(track.weight,1,1-Math.exp(-dt/.08));track.missing=0;}
  }
  for(const [id,track]of this.tracks)if(!seen.has(id)){if(!dt){this.tracks.delete(id);continue;}track.missing+=dt;if(track.missing>.16)track.weight=Math.max(0,track.weight-dt/.22);if(!track.weight)this.tracks.delete(id);}
  return [...this.tracks.values()];
 }
}
