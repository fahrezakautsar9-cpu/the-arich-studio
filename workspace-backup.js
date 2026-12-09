/* Pure validation and migration for full local workspace backups. */
(function(root){'use strict';
const MAX_BYTES=45*1024*1024,has=(o,k)=>Object.hasOwn(o,k),object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const fail=message=>{throw new Error(message||'Isi cadangan workspace tidak valid.');};
function inspect(raw){const ancestors=new WeakSet(),stack=[[raw,0,false]];let nodes=0;
 while(stack.length){const [value,depth,leaving]=stack.pop();if(leaving){ancestors.delete(value);continue;}if(++nodes>300000||depth>24)fail('Struktur cadangan terlalu besar atau bertingkat.');
  if(value&&typeof value==='object'){if(ancestors.has(value))fail('Struktur cadangan berulang tidak didukung.');ancestors.add(value);stack.push([value,depth,true]);for(const key of Object.keys(value)){if(['__proto__','prototype','constructor'].includes(key))fail('Cadangan memuat kunci data yang tidak didukung.');stack.push([value[key],depth+1,false]);}}
  else if(['function','symbol','bigint'].includes(typeof value))fail('Cadangan harus berupa data JSON.');
 }
 let json;try{json=JSON.stringify(raw);}catch{fail('Cadangan harus berupa data JSON.');}if(!json)fail();
 if(json.length>MAX_BYTES)fail('Cadangan workspace maksimal 45 MB.');let bytes=0;for(const c of json){const n=c.codePointAt(0);bytes+=n<128?1:n<2048?2:n<65536?3:4;if(bytes>MAX_BYTES)fail('Cadangan workspace maksimal 45 MB.');}
}
function text(value,max=1500,label='teks'){if(value==null)return '';if(typeof value!=='string')fail(`Format ${label} tidak valid.`);return value.slice(0,max);}
function bool(value,fallback=false){if(value==null)return fallback;if(typeof value!=='boolean')fail('Format pilihan dalam cadangan tidak valid.');return value;}
function number(value,min,max,fallback=0){if(value==null)return fallback;if(typeof value!=='number'||!Number.isFinite(value))fail('Format angka dalam cadangan tidak valid.');return Math.max(min,Math.min(max,value));}
function brief(value){if(value!=null&&!object(value))fail('Brief karya tidak valid.');return Object.fromEntries(['project','targetRole','audience','problem','contribution','decision','outcome','evidence'].map(k=>[k,text(value?.[k],1500,'brief')]));}
function script(value){if(value!=null&&!object(value))fail('Naskah presentasi tidak valid.');return Object.fromEntries(['opening','process','result','closing'].map(k=>[k,text(value?.[k],3000,'naskah')]));}
function strings(value,max=40,maxLength=200){if(value==null)return [];if(!Array.isArray(value))fail('Daftar dalam cadangan tidak valid.');if(value.length>max)fail('Daftar dalam cadangan terlalu panjang.');return value.map(v=>text(v,maxLength,'daftar'));}
function booleans(value,length){if(value==null)return Array(length).fill(false);if(!Array.isArray(value)||value.length>length)fail('Daftar pilihan dalam cadangan tidak valid.');return Array.from({length},(_,i)=>bool(value[i]));}
function chat(value){if(value==null)return [];if(!Array.isArray(value)||value.length>500)fail('Percakapan dalam cadangan tidak valid.');return value.slice(-24).map(m=>{if(!object(m)||!['user','model','assistant'].includes(m.role))fail('Pesan dalam cadangan tidak valid.');return {role:m.role==='assistant'?'model':m.role,text:text(m.text,6000,'pesan'),source:text(m.source,100,'sumber pesan')};});}
function safeSlides(value,b){if(value!=null&&!Array.isArray(value))fail('Daftar slide tidak valid.');if((value?.length||0)>30)fail('Satu proyek maksimal 30 slide.');
 const slides=value?.length?value:[{title:b.project||'Karya yang dipulihkan',subtitle:'[Isi cerita dan visual karyamu]',layers:[]}];
 return slides.map((slide,index)=>{if(!object(slide))fail('Isi slide tidak valid.');const out={};
  for(const k of ['title','subtitle','layout','surface','fontPair','customBg','imageDataUrl'])if(has(slide,k))out[k]=text(slide[k],k==='imageDataUrl'?MAX_BYTES:k==='subtitle'?6000:240,'slide');
  out.title=out.title||b.project||`Slide ${index+1}`;
  if(has(slide,'paperGrain'))out.paperGrain=bool(slide.paperGrain);if(has(slide,'example'))out.example=bool(slide.example);
  if(slide.layers==null){out.layers=[{type:'text',text:out.title,x:5,y:8,w:88,size:36,style:'head',z:2},{type:'text',text:out.subtitle||'',x:5,y:30,w:85,size:18,style:'body',z:3}];if(root.PortipitchCoach.safeImage(out.imageDataUrl))out.layers.push({type:'image',src:out.imageDataUrl,x:50,y:50,w:45,h:42,z:1});}
  else{if(!Array.isArray(slide.layers)||slide.layers.length>100)fail('Lapisan slide tidak valid.');out.layers=slide.layers.map(l=>{if(!object(l))fail('Lapisan slide tidak valid.');const layer={};for(const k of ['id','type','text','src','color','style','frame'])if(has(l,k))layer[k]=text(l[k],k==='src'?MAX_BYTES:k==='text'?6000:240,'lapisan');for(const k of ['x','y','w','h','rot','z','size','weight'])if(has(l,k))layer[k]=number(l[k],-10000,10000);if(has(l,'bgCard'))layer.bgCard=bool(l.bgCard);if(has(l,'colors'))layer.colors=strings(l.colors,8,80);return layer;});}
  return out;
 });
}
function project(raw){if(!object(raw))fail('Data proyek tidak valid.');const b=brief(raw.brief),clean=root.PortipitchCoach.normalizeBundle({format:'portipitch-project',version:1,brief:b,slides:safeSlides(raw.slides,b),pitchDraft:text(raw.pitchDraft,12000,'draf'),pitchScript:script(raw.pitchScript)});return {...clean,aiMessages:chat(raw.aiMessages),includeInDeck:bool(raw.includeInDeck,true),archived:bool(raw.archived)};}
function courseFields(raw){const out={view:'db-hub',name:text(raw.name,64,'nama'),theme:['champagne','sapphire','burgundy'].includes(text(raw.theme,50,'tema'))?raw.theme:'champagne',pbFinish:['light','dark'].includes(raw.pbFinish)?raw.pbFinish:'dark',lpDeckSource:raw.lpDeckSource==='sample'?'sample':'custom',journeyGoal:['build','story','interview'].includes(raw.journeyGoal)?raw.journeyGoal:null,journeyRole:text(raw.journeyRole,140,'posisi tujuan')};
 for(const k of ['lpCamFlipV','lpCamMirrorH','m01Evaluated','m04Checked','guestPreview'])if(has(raw,k))out[k]=bool(raw[k]);
 out.m01Selected=[...new Set(strings(raw.m01Selected,8,20).filter(x=>/^K0[1-8]$/.test(x)))];out.completedModules=[...new Set(strings(raw.completedModules,5,2).filter(x=>/^0[1-5]$/.test(x)))];
 out.m02Checks=booleans(raw.m02Checks,5);out.m05Rubric5=booleans(raw.m05Rubric5,5);out.quizMod=/^0[1-5]$/.test(raw.quizMod)?raw.quizMod:'01';
 out.fpStep=Math.round(number(raw.fpStep,1,5,1));out.fpWorkId=text(raw.fpWorkId,80,'karya')||'K01';out.m03Ans=raw.m03Ans==null?null:Math.round(number(raw.m03Ans,0,5));
 for(const k of ['refGood','refImprove'])out[k]=text(raw[k],6000,'refleksi');
 function map(name,keys,parse){const v=raw[name];if(v!=null&&!object(v))fail(`Format ${name} tidak valid.`);out[name]=Object.fromEntries(keys.map(k=>[k,parse(v?.[k])]));}
 map('m02Zones',['Pool','Opening','Process','Result','Closing'],v=>strings(v,6,10).filter(x=>/^st[1-6]$/.test(x)));if(raw.m02Zones==null)out.m02Zones.Pool=['st1','st2','st3','st4','st5','st6'];
 map('m04Clips',['c1','c2','c3','c4'],v=>v==null?null:text(v,100,'jawaban'));
 if(raw.m05Mcq!=null&&!object(raw.m05Mcq))fail('Pilihan review tidak valid.');out.m05Mcq={};for(const key of ['P1','P2','P3'])if(raw.m05Mcq?.[key]!=null)out.m05Mcq[key]=Math.round(number(raw.m05Mcq[key],0,10));
 map('m05Text',['P4','P5'],v=>text(v,6000,'jawaban'));map('fpQA',['q1','q2','q3'],v=>text(v,6000,'jawaban'));
 map('fpRubric',Array.from({length:8},(_,i)=>`r${i+1}`),v=>number(v,0,3,0));
 if(raw.quizScores!=null&&!object(raw.quizScores))fail('Skor kuis tidak valid.');out.quizScores={};for(const key of ['01','02','03','04','05'])if(has(raw.quizScores||{},key))out.quizScores[key]=number(raw.quizScores[key],0,100);
 if(raw.toursSeen!=null&&!object(raw.toursSeen))fail('Panduan tersimpan tidak valid.');out.toursSeen={};for(const [key,value] of Object.entries(raw.toursSeen||{}).slice(0,40))if(/^[a-z][a-z-]{0,50}$/.test(key))out.toursSeen[key]=bool(value);
 return out;
}
function snapshots(value){if(value==null)return [];if(!Array.isArray(value)||value.length>25)fail('Cadangan maksimal 25 versi naskah.');return value.map((s,i)=>{if(!object(s))fail('Versi naskah tidak valid.');const draft=text(s.m02Draft,12000,'versi naskah'),date=text(s.createdAt,80,'tanggal versi');return {id:`snapshot_import_${Date.now()}_${i}`,label:text(s.label,200,'judul versi')||`Versi ${i+1}`,roleTag:text(s.roleTag,140,'posisi versi'),m01Selected:strings(s.m01Selected,8,20).filter(x=>/^K0[1-8]$/.test(x)),m02Draft:draft,fpScript:script(s.fpScript),wordCount:root.PortipitchCoach.words(draft),estSec:Math.round(root.PortipitchCoach.words(draft)/130*60),createdAt:date&&Number.isFinite(Date.parse(date))?new Date(date).toISOString():''};});}
function normalize(raw){inspect(raw);if(!object(raw))fail('Pilih cadangan workspace The Arich Studio.');const wrapped=has(raw,'workspace');if(wrapped&&raw.app!=='PORTIPITCH')fail('File ini bukan cadangan workspace The Arich Studio.');const src=wrapped?raw.workspace:raw;
 if(!object(src)||!['pbSlides','projectLibrary','fpScript','completedModules'].some(k=>has(src,k)))fail('File ini tidak memiliki workspace The Arich Studio yang dikenali.');
 const ownWorking=()=>project({brief:src.portfolioBrief,slides:src.pbSlides,pitchDraft:src.m02Draft,pitchScript:src.fpScript,aiMessages:src.aiMessages});
 const oldProjects=src.projectLibrary;if(oldProjects!=null&&(!Array.isArray(oldProjects)||oldProjects.length>100))fail('Koleksi workspace tidak valid.');
 if(src.activeProjectId!=null&&typeof src.activeProjectId!=='string')fail('Identitas proyek aktif tidak valid.');
 let prepared,activeIndex=0,matchedActive=false;const originals=oldProjects?.length?oldProjects:null;
 if(originals){prepared=originals.map(project);const matches=originals.map((p,i)=>p.id===src.activeProjectId?i:-1).filter(i=>i>=0);matchedActive=matches.length>0;
  if(matches.length&&has(src,'pbSlides')){const exact=matches.filter(i=>originals[i].brief?.project===src.portfolioBrief?.project&&originals[i].pitchDraft===(src.m02Draft||''));if(matches.length===1||exact.length===1){activeIndex=exact.length===1?exact[0]:matches[0];const current=ownWorking();for(const key of ['brief','slides','pitchDraft','pitchScript','aiMessages'])prepared[activeIndex][key]=current[key];}else{if(prepared.length>=100)fail('Proyek aktif duplikat perlu dipulihkan terpisah.');activeIndex=prepared.length;prepared.push(ownWorking());}}
  else activeIndex=matches.length?matches[0]:Math.max(0,prepared.findIndex(p=>!p.archived));
 }else prepared=[ownWorking()];
 const sourceActiveIndex=activeIndex;if(prepared[activeIndex].archived)activeIndex=Math.max(0,prepared.findIndex(p=>!p.archived));
 const lib=root.PortipitchProjects.normalizeLibrary({format:'portipitch-library',version:1,projects:prepared,recovery:prepared.length>15,activeProjectIndex:activeIndex}),map=new Map();
 (originals||[]).forEach((p,i)=>{const key=text(p.id,240,'identitas proyek');if(key&&!map.has(key))map.set(key,lib.projects[i].id);});if(!originals)map.set('legacy',lib.activeProjectId);if((!originals||matchedActive)&&typeof src.activeProjectId==='string'&&src.activeProjectId)map.set(src.activeProjectId,lib.projects[sourceActiveIndex].id);
 const selected=lib.projects.find(p=>p.id===lib.activeProjectId),workspace={...courseFields(src),projectLibrary:lib.projects,activeProjectId:lib.activeProjectId,portfolioBrief:selected.brief,pbSlides:selected.slides,pbActiveIdx:0,m02Draft:selected.pitchDraft,fpScript:selected.pitchScript,aiMessages:selected.aiMessages.map(m=>({...m,projectId:selected.id})),interviewSession:root.PortipitchInterview.normalizeSession(src.interviewSession,{projectIdMap:map})};
 if(has(src,'pbActiveIdx'))workspace.pbActiveIdx=Math.floor(number(src.pbActiveIdx,0,selected.slides.length-1));
 return {workspace,snapshots:snapshots(wrapped?raw.snapshots:src.snapshots)};
}
root.PortipitchWorkspace={normalize};
})(window);
