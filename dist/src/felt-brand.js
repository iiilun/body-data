// Vector wordmark and open-corner frames follow the author’s supplied felt identity.
const NS='http://www.w3.org/2000/svg';
export const FELT_INK='#1b1512';
export const FELT_WORDMARK_PATH="M8.5 42.2L8.5 0L22.7 0L22.7 42.2L32.5 42.2L32.5 51.7L22.7 51.7L22.7 54.8Q22.7 58 23.95 59.35Q25.2 60.7 28.1 60.7Q30.8 60.7 33.3 60.4L33.3 71Q31.5 71.1 29.6 71.25Q27.7 71.4 25.8 71.4Q17.1 71.4 12.8 67Q8.5 62.6 8.5 55.7L8.5 51.7L0 51.7L0 42.2ZM71.5 31.4L48.4 31.4Q48.5 32.9 49.05 34.8Q49.6 36.7 50.95 38.4Q52.3 40.1 54.55 41.25Q56.8 42.4 60.2 42.4Q65.4 42.4 67.95 39.6Q70.5 36.8 71.5 31.4ZM48.4 22.4L85.7 22.4Q86.1 28.4 84.7 33.9Q83.3 39.4 80.15 43.7Q77 48 72.1 50.55Q67.2 53.1 60.6 53.1Q54.7 53.1 49.85 51Q45 48.9 41.5 45.25Q38 41.6 36.1 36.6Q34.2 31.6 34.2 25.8Q34.2 19.8 36.05 14.8Q37.9 9.8 41.3 6.2Q44.7 2.6 49.6 0.65Q54.5 -1.3 60.6 -1.3Q69.4 -1.3 75.6 2.7Q81.8 6.7 84.8 16L72.3 16Q71.6 13.6 68.5 11.45Q65.4 9.3 61.1 9.3Q55.1 9.3 51.9 12.4Q48.7 15.5 48.4 22.4ZM92.5 71.4L92.5 0L106.7 0L106.7 71.4ZM133.9 51.7L133.9 67.2L119.7 67.2L119.7 51.7L111.1 51.7L111.1 42.2L119.7 42.2L119.7 11.7Q119.7 7.8 121 5.4Q122.3 3 124.55 1.7Q126.8 0.4 129.75 -0.05Q132.7 -0.5 136 -0.5Q138.1 -0.5 140.3 -0.4Q142.5 -0.3 144.3 0L144.3 11Q143.3 10.8 142.2 10.7Q141.1 10.6 139.9 10.6Q136.3 10.6 135.1 11.8Q133.9 13 133.9 16.6L133.9 42.2L144.3 42.2L144.3 51.7Z";
const element=(doc,name,attrs)=>{const n=doc.createElementNS(NS,name);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
export function appendFeltFrame(svg,size=224,compact=false){
 const u=size/224,bars=compact?[[24,0,176,16],[0,26,16,90],[208,26,16,90],[24,124,176,16]]:[[24,0,176,16],[0,24,16,176],[208,24,16,176],[24,208,176,16]];
 for(const [x,y,width,height]of bars){const bar=element(svg.ownerDocument,'rect',{x:x*u,y:y*u,width:width*u,height:height*u,fill:'currentColor'});bar.classList.add('felt-frame-bar');svg.append(bar);}return svg;
}
export function createFeltFrame({document:doc=document}={}){const svg=element(doc,'svg',{viewBox:'0 0 224 224','aria-hidden':'true'});appendFeltFrame(svg);return svg;}
export function createFeltMark(variant='display',{document:doc=document}={}){
 const compact=variant==='compact',svg=element(doc,'svg',{viewBox:compact?'0 0 224 140':'0 0 224 224',role:'img','aria-label':'felt',preserveAspectRatio:'xMidYMid meet'});svg.classList.add('felt-mark','felt-mark--'+variant);appendFeltFrame(svg,224,compact);
 const group=element(doc,'g',{transform:compact?'translate(28 106) scale(1.1 -1)':'translate(26 196) scale(.66 -.66)'});group.append(element(doc,'path',{d:FELT_WORDMARK_PATH,fill:'currentColor'}));svg.append(group);return svg;
}
