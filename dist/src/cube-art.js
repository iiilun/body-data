import {appendFeltFrame,createFeltMark} from './felt-brand.js?v=6.0.0';
const NS='http://www.w3.org/2000/svg';
export const FACE_STROKE=20;
export const REFERENCE_LABELS={about:'felt',space:'SPACE',shelter:'SHELTERS',thirst:'THIRST',vacant:'VACANT',breathe:'BREATHE',offline:'OFFLINE',hold:'HOLD'};
export const TOPIC_PATHS={
 space:'M140 160V84H216 M296 84H372V160 M140 240V316H216 M296 316H372V240 M140 84L372 316 M372 84L140 316',
 shelter:'M101 189C150 117 209 84 256 84C303 84 362 117 411 189 M190 202C190 134 220 84 256 84C292 84 322 134 322 202 M256 84V324',
 thirst:'M143 84L187 304H327L367 84 M256 128C224 154 211 183 214 208C217 231 235 248 256 248C277 248 295 231 298 208C301 183 288 154 256 128Z',
 vacant:'M142 312V150L252 68L372 150V312Z',
 breathe:'M112 136H294C338 136 338 84 307 84C287 84 277 96 277 111 M96 202H365C405 202 405 155 375 155 M136 268H296C341 268 341 320 308 320C288 320 279 308 279 294',
 offline:'M202 122A110 110 0 1 0 310 122 M256 98V218',
 hold:'M164 98V330 M256 98V330 M348 98V330 M118 286L164 330L210 286L256 330L302 286L348 330L394 286'
};
function element(doc,name,attributes){const node=doc.createElementNS(NS,name);for(const [key,value]of Object.entries(attributes))node.setAttribute(key,String(value));return node;}
export function createFaceRoot(doc=document){
 const svg=element(doc,'svg',{viewBox:'0 0 512 512',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});svg.classList.add('framed-face-art');
 appendFeltFrame(svg,512);return svg;
}
export function faceLabel(scene,language,translated){return language==='en'?REFERENCE_LABELS[scene]:translated||REFERENCE_LABELS[scene];}
export function fitFaceLabel(label,measure,size=72){return Math.min(size,size*432/Math.max(1,measure(label,size)));}
export function createTopicFace(scene,{label,language='en',document:doc=document}={}){
 if(scene==='about'){const svg=createFeltMark('display',{document:doc});svg.classList.add('framed-face-art','topic-face-art');svg.dataset.scene='about';return svg;}
 if(!TOPIC_PATHS[scene])throw new RangeError('Unknown cube face: '+scene);
 const svg=createFaceRoot(doc);svg.classList.add('topic-face-art');svg.dataset.scene=scene;
 const centres={space:200,shelter:204,thirst:194,vacant:190,breathe:202,offline:208,hold:214};
 svg.append(element(doc,'path',{d:TOPIC_PATHS[scene],transform:`translate(256 256) scale(1.12) translate(-256 -${centres[scene]})`,fill:'none',stroke:'currentColor','stroke-width':FACE_STROKE,'stroke-linecap':'butt','stroke-linejoin':'miter'}));
 return svg;
}
