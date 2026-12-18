/* Offline, text-based PDF exporter. No external services; fonts are bundled. */
(() => {
const templates={
 academic:{name:"Academic Classic",purpose:"University faculty appointments and comprehensive academic applications.",recommended:"academic",accent:"#183b51",muted:"#52616a",header:"rule",section:"rule",margin:43,body:10.2,order:[]},
 research:{name:"Research Scholar",purpose:"Research positions, postdoctoral opportunities, fellowships and grants.",recommended:"academic",accent:"#174d57",muted:"#52616a",header:"band",section:"band",margin:42,body:10,order:["Professional profile","Research interests","Publications","Selected publications","Research projects & grants","Research supervision","Education & qualifications","Academic appointments"]},
 leadership:{name:"Academic Leadership",purpose:"Head of department, dean, director and senior academic administration roles.",recommended:"academic",accent:"#263b54",muted:"#51606c",header:"center",section:"rule",margin:48,body:10.2,order:["Professional profile","Academic appointments","Academic service","Awards & honors","Research projects & grants","Education & qualifications","Teaching experience"]},
 professional:{name:"Modern Professional",purpose:"Teaching, consulting, education and industry positions requiring a shorter résumé.",recommended:"resume",accent:"#176966",muted:"#4e6262",header:"accent",section:"bar",margin:39,body:10,order:["Professional profile","Academic & technical skills","Academic appointments","Education & qualifications","Teaching experience","Research interests"]},
 ats:{name:"ATS Minimal",purpose:"Online application portals and automated résumé screening. Plain, single-column text.",recommended:"resume",accent:"#151515",muted:"#444444",header:"plain",section:"plain",margin:43,body:10.5,order:["Professional profile","Academic appointments","Education & qualifications","Academic & technical skills","Teaching experience"]}
};
window.CV_TEMPLATES=templates;
const enc=new TextEncoder(), bytes=s=>enc.encode(s), hex=(n,len=4)=>n.toString(16).toUpperCase().padStart(len,"0");
const rgb=h=>h.slice(1).match(/../g).map(x=>(parseInt(x,16)/255).toFixed(3)).join(" ");
const black="0.09 0.12 0.14",white="1 1 1", pale="0.94 0.97 0.97";
const pdfNum=n=>Number(n.toFixed(2));
function codepointHex(cp){if(cp<=65535)return hex(cp);cp-=65536;return hex(0xD800+(cp>>10))+hex(0xDC00+(cp&1023))}
function makeFont(data){const cidByCp=new Map(),records=[];return {data,records,
 char(cp){let rec=cidByCp.get(cp);if(rec)return rec;const glyph=data.map[cp]||data.map[63];rec={cid:records.length+1,cp,gid:glyph[0],width:glyph[1],missing:!data.map[cp]};records.push(rec);cidByCp.set(cp,rec);return rec},
 width(t,size){let n=0;for(const c of t)n+=this.char(c.codePointAt(0)).width;return n*size/1000},
 encode(t){return [...t].map(c=>hex(this.char(c.codePointAt(0)).cid)).join("")}
}}
function buildPdf(model,templateId){
 const t=templates[templateId]||templates.academic;const regularData=window.CV_FONT_REGULAR,boldData=window.CV_FONT_BOLD;
 if(!regularData||!boldData)throw Error("PDF font resources are not loaded.");
 const reg=makeFont(regularData),bold=makeFont(boldData),F={F1:reg,F2:bold};
 const W=595.28,H=841.89,M=t.margin,CW=W-2*M,accent=rgb(t.accent),muted=rgb(t.muted);
 const pages=[];let page=[],y=H-M;
 function rect(x,top,w,h,c){page.push(`${c} rg ${pdfNum(x)} ${pdfNum(top-h)} ${pdfNum(w)} ${pdfNum(h)} re f`)}
 function line(x1,yy,x2,c,width=.6){page.push(`${c} RG ${width} w ${pdfNum(x1)} ${pdfNum(yy)} m ${pdfNum(x2)} ${pdfNum(yy)} l S`)}
 function text(x,baseline,str,size=10,font="F1",color=black,align="left",avail=CW){if(!str)return;const width=F[font].width(str,size);let xx=x;if(align==="center")xx=x+(avail-width)/2;if(align==="right")xx=x+avail-width;page.push(`BT /${font} ${pdfNum(size)} Tf ${color} rg 1 0 0 1 ${pdfNum(xx)} ${pdfNum(baseline)} Tm <${F[font].encode(str)}> Tj ET`)}
 function wrap(str,max,font,size){const out=[];for(const paragraph of String(str??"").split(/\r?\n/)){let current="";for(const word of paragraph.split(/\s+/).filter(Boolean)){if(F[font].width(word,size)>max){if(current){out.push(current);current=""}let seg="";for(const char of word){if(seg&&F[font].width(seg+char,size)>max){out.push(seg);seg=""}seg+=char}current=seg;continue}const next=current?current+" "+word:word;if(current&&F[font].width(next,size)>max){out.push(current);current=word}else current=next}out.push(current)}return out.length?out:[""]}
 const bottom=M+25;
 function nextPage(){if(page.length)pages.push(page);page=[];y=H-M; if(pages.length){const name=wrap(model.name,CW*.78,"F2",9)[0];text(M,y,name,9,"F2",muted);text(M,y,model.kind,8,"F1",muted,"right");y-=11;line(M,y,W-M,"0.77 0.81 0.83",.5);y-=24}}
 function need(n){if(y-n<bottom)nextPage()}
 function block(str,{size=t.body,font="F1",color=black,align="left",x=M,width=CW,leading=size*1.38,gap=4}={}){if(!str)return;for(const l of wrap(str,width,font,size)){need(leading);text(x,y,l,size,font,color,align,width);y-=leading}y-=gap}
 // Header is measured first so long names or contact information never collide.
 let headerAlign=t.header==="center"?"center":"left", headerX=M,headerWidth=CW,headerColor=black,headerMuted=muted;
 if(t.header==="band"){headerX=M+15;headerWidth=CW-30;headerColor=white;headerMuted="0.86 0.92 0.93"}
 if(t.header==="accent"){headerX=M+12;headerWidth=CW-12}
 const hdr=[{v:model.kind.toUpperCase(),size:8,font:"F2",g:20},{v:model.name,size:25,font:"F2",g:6},{v:[model.role,model.headline?"Target: "+model.headline:""].filter(Boolean).join(" · "),size:12,font:"F2",g:6},{v:model.qualification,size:10,font:"F2",g:5},{v:model.contact.join(" · "),size:8.8,font:"F1",g:5}].filter(x=>x.v);
 let hh=hdr.reduce((sum,x)=>sum+wrap(x.v,headerWidth,x.font,x.size).length*x.size*1.32+x.g,0);
 if(t.header==="band"){rect(M,y+10,CW,hh+22,accent);y-=5}
 if(t.header==="accent")rect(M,y+7,3,hh+12,accent);
 for(let i=0;i<hdr.length;i++){let x=hdr[i];block(x.v,{size:x.size,font:x.font,color:i===0?(t.header==="band"?headerMuted:accent):i===1?headerColor:i===2?headerColor:headerMuted,align:headerAlign,x:headerX,width:headerWidth,leading:x.size*1.32,gap:x.g})}
 if(t.header==="rule"||t.header==="center"){line(M,y+3,W-M,accent,1.4);y-=9}else y-=8;
 if(model.draft){need(24);rect(M,y+11,CW,21,"0.98 0.94 0.85");text(M+8,y-1,model.draftNotice||"DRAFT — PLACEHOLDER DETAILS. NOT FOR SUBMISSION.",8,"F2","0.43 0.29 0.11");y-=29}
 function sectionHeading(heading){const s=heading.toUpperCase(),size=10.4;need(44);y-=8;
  if(t.section==="band"){rect(M,y+11,CW,19,pale);text(M+6,y-1,s,size,"F2",accent);y-=25}
  else{if(t.section==="bar"){rect(M,y+9,3,14,accent);text(M+9,y,s,size,"F2",accent)}else text(M,y,s,size,"F2",accent);y-=5;if(t.section==="rule"){line(M,y,W-M,accent,.65);y-=12}else y-=11}
 }
 for(const s of model.sections){sectionHeading(s.heading);for(let i=0;i<s.entries.length;i++){const e=s.entries[i];const first=e.title||e.body||e.detail||e.url;const firstLines=wrap(first,CW,e.title?"F2":"F1",t.body);need(Math.min(firstLines.length,2)*t.body*1.4+8+(e.title&&e.body?14:0));if(e.title)block(e.title,{font:"F2",size:t.body,gap:2});if(e.body)block(e.body,{gap:2});if(e.detail)block(e.detail,{size:9,color:muted,gap:2});if(e.url)block(e.url,{size:8.5,color:accent,gap:2});y-=5}}
 if(page.length)pages.push(page);
 // Footer contains only page numbering, with no duplicate public marketing content.
 for(let i=0;i<pages.length;i++){page=pages[i];line(M,M+12,W-M,"0.82 0.84 0.85",.5);text(M,M-1,wrap(model.name,CW*.78,"F1",8)[0],8,"F1",muted);text(M,M-1,`${i+1} / ${pages.length}`,8,"F1",muted,"right")}
 // Build PDF objects, embed fonts, and map CIDs to actual Unicode for selection and ATS.
 const objs=[null],reserve=()=>{objs.push(null);return objs.length-1},set=(id,v)=>objs[id]=typeof v==="string"?bytes(v):v;
 const concat=items=>{const out=new Uint8Array(items.reduce((n,a)=>n+a.length,0));let o=0;for(const a of items){out.set(a,o);o+=a.length}return out};
 const stream=(data,extra="")=>{const d=typeof data==="string"?bytes(data):data;return concat([bytes(`<< /Length ${d.length} ${extra} >>\nstream\n`),d,bytes("\nendstream")])};
 const root=reserve(),pagesId=reserve(),fontIds={};
 for(const [alias,f] of Object.entries(F)){
  const d=f.data,fontFile=reserve(),desc=reserve(),gid=reserve(),unicode=reserve(),cid=reserve(),font=reserve();fontIds[alias]=font;
  const raw=Uint8Array.from(atob(d.base64),c=>c.charCodeAt(0));set(fontFile,stream(raw,`/Length1 ${raw.length}`));
  const mapping=new Uint8Array((f.records.length+1)*2);for(const r of f.records){mapping[r.cid*2]=r.gid>>8;mapping[r.cid*2+1]=r.gid&255}set(gid,stream(mapping));
  let cmap="/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /CVUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";for(let i=0;i<f.records.length;i+=100){let rows=f.records.slice(i,i+100);cmap+=rows.length+" beginbfchar\n"+rows.map(r=>`<${hex(r.cid)}> <${codepointHex(r.cp)}>`).join("\n")+"\nendbfchar\n"}cmap+="endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";set(unicode,stream(cmap));
  set(desc,`<< /Type /FontDescriptor /FontName /${d.name} /Flags 32 /FontBBox [${d.bbox.join(" ")}] /ItalicAngle 0 /Ascent ${d.ascent} /Descent ${d.descent} /CapHeight 730 /StemV ${alias==="F2"?120:80} /FontFile2 ${fontFile} 0 R >>`);
  set(cid,`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${d.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap ${gid} 0 R /DW 600 /W [1 [${f.records.map(r=>r.width).join(" ")}]] >>`);
  set(font,`<< /Type /Font /Subtype /Type0 /BaseFont /${d.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${unicode} 0 R >>`);
 }
 const pageIds=[];for(const commands of pages){const pid=reserve(),contents=reserve();pageIds.push(pid);set(contents,stream(commands.join("\n")));set(pid,`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fontIds.F1} 0 R /F2 ${fontIds.F2} 0 R >> >> /Contents ${contents} 0 R >>`)}
 set(pagesId,`<< /Type /Pages /Kids [${pageIds.map(id=>id+" 0 R").join(" ")}] /Count ${pageIds.length} >>`);set(root,`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
 const parts=[bytes("%PDF-1.7\n"),new Uint8Array([37,226,227,207,211,10])],offsets=[0];let len=parts.reduce((n,a)=>n+a.length,0);
 for(let i=1;i<objs.length;i++){offsets[i]=len;const block=concat([bytes(i+" 0 obj\n"),objs[i],bytes("\nendobj\n")]);parts.push(block);len+=block.length}
 let xref="xref\n0 "+objs.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length} /Root ${root} 0 R >>\nstartxref\n${len}\n%%EOF\n`;parts.push(bytes(xref));
 const missing=[...new Set([...reg.records,...bold.records].filter(x=>x.missing).map(x=>String.fromCodePoint(x.cp)))];
 return {blob:new Blob(parts,{type:"application/pdf"}),pages:pages.length,missing};
}
window.buildCvPdf=buildPdf;
})();
