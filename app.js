// DATA comes from data.js, which index.html loads first.
const C=DATA.champions,NAMES=Object.keys(C).sort((a,b)=>a.localeCompare(b)),norm=s=>s.toLowerCase().replace(/[^a-z]/g,"");
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const MAXU=1750;
let st={me:"Varus",foes:["Yunara"],onlyKey:false,showMe:true,max:false};
try{const s=JSON.parse(localStorage.getItem("matchup"));if(s&&C[s.me]){st={...st,...s};st.foes=(Array.isArray(s.foes)?s.foes:[]).filter(f=>C[f]).slice(0,5)}}catch(e){}
const save=()=>{try{localStorage.setItem("matchup",JSON.stringify(st))}catch(e){}};
const pic=(n,cls="",size)=>`<span class="pic ${cls}"${size?` style="width:${size}px;height:${size}px;border-radius:50%"`:""}>${esc(n[0])}<img alt="" src="https://ddragon.leagueoflegends.com/cdn/${DATA.dd}/img/champion/${C[n].id}.png" onerror="this.remove()"></span>`;

const SY={
 phys:["Physical damage",'<path d="M3 14 12.5 4.5 14 3l-.6 3L5 15zM3 10.5 6.5 14"/>'],
 magic:["Magic damage",'<path d="M8.5 2c.8 3.8 2.200 5.200 6 6-3.800.8-5.200 2.200-6 6-.8-3.800-2.200-5.200-6-6 3.800-.8 5.200-2.200 6-6z" fill="currentColor"/>'],
 true:["True damage: ignores armor and magic resist",'<path d="M8.5 2.500 14.500 8.500l-6 6-6-6z"/><path d="M8.500 6.500v4"/>'],
 onhit:["On-hit: applies with basic attacks",'<circle cx="8.500" cy="8.500" r="5.500"/><circle cx="8.500" cy="8.500" r="1.600" fill="currentColor"/>'],
 proj:["Projectile: walls like Yasuo's block it",'<path d="M2 8.500h9M8 4l5 4.500L8 13"/>'],
 target:["Targeted: can't be sidestepped",'<circle cx="8.500" cy="8.500" r="4.500"/><path d="M8.500 1.500v4M8.500 11.500v4M1.500 8.500h4M11.500 8.500h4"/>'],
 buff:["Affects the champion using it",'<path d="M4 9l4.500-4.500L13 9M4 13.500 8.500 9l4.500 4.500"/>']};
const sym=k=>`<span class="sy ${k}" tabindex="0" data-tip="${esc("<p>"+SY[k][0]+"</p>")}"><svg viewBox="0 0 17 17" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-label="${esc(SY[k][0])}">${SY[k][1]}</svg></span>`;

function shape(a,W){
 const s=a.shape,k=W/MAXU,c="var(--c)",y=19;
 if(s.t==="area"&&!s.rad)s.rad=0;const R=s.rad||110,big=(s.r||0)>MAXU-60,x=big?W-12:(s.r||0)*k,h=Math.max(5,Math.min(34,(s.w||0)*k));
 let g="",tip="";
 const num=(t=s.r)=>`<text x="${Math.min(Math.max(x,12),W-16)}" y="49" text-anchor="middle">${t}</text>`+(big?`<path d="M${W*.62} ${y-19}l-5 38M${W*.62+6} ${y-19}l-5 38" stroke="var(--surface)" stroke-width="3"/>`:"");
 const wide=s.w?`, ${s.w} wide`:"";
 switch(s.t){
 case"self":return{html:`<span class="self">${s.label||"On self"}</span>`,tip:s.note||"No range. It affects only the champion using it."};
 case"attack":return{html:'<span class="self">On attacks</span>',tip:"Works at normal attack range."};
 case"global":return{html:`<svg width="${W}" height="52" aria-hidden="true"><path d="M0 ${y}H${W-8}M${W-15} ${y-8}l8 8-8 8" fill="none" stroke="${c}" stroke-width="5"/><text x="${W/2}" y="49" text-anchor="middle">Whole map</text></svg>`,tip:"Reaches the whole map."};
 case"cone":{const q=Math.min(20,x*.42);g=`<path d="M0 ${y}L${x*.93} ${y-q}Q${x*1.07} ${y} ${x*.93} ${y+q}z" fill="${c}" opacity=".5"/>`;tip=`Cone in front of the champion. Range ${s.r}.`;break}
 case"wall":g=`<path d="M0 ${y}H${x-5}" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"/><rect x="${x-4}" y="${y-Math.min(20,s.w*k/2)}" width="7" height="${Math.min(40,s.w*k)}" rx="2" fill="${c}"/>`;tip=`Wall placed within ${s.r}, ${s.w} long.`;break;
 case"line":{const m=s.min?Math.min(x,s.min*k):x;
  g=`<rect x="0" y="${y-h/2}" width="${m}" height="${h}" fill="${c}" opacity=".55"/>`+(s.min?`<rect x="${m}" y="${y-h/2}" width="${x-m}" height="${h}" fill="${c}" opacity=".24"/>`:"")+`<path d="M${x-5} ${y-h/2-4}l8 ${h/2+4}-8 ${h/2+4}z" fill="${c}"/>`;
  tip=s.min?`Skillshot in a line. Reaches ${s.min} uncharged and ${s.r} fully charged${wide}.`:`Skillshot in a line. Range ${s.r}${wide}.`;break}
 case"lineArea":g=`<rect x="0" y="${y-h/2}" width="${x}" height="${h}" fill="${c}" opacity=".45"/><circle cx="${x}" cy="${y}" r="${s.rad*k}" fill="${c}"/>`;tip=`Skillshot in a line${wide}. Range ${s.r}, then a lingering circle with radius ${s.rad}.`;break;
 case"beam":g=`<rect x="0" y="${y-h/2}" width="${x}" height="${h}" rx="1" fill="${c}" opacity=".7"/>`;tip=`Hits everything in a line at once. Range ${s.r}${wide}.`;break;
 case"pull":g=`<rect x="0" y="${y-h/2}" width="${x}" height="${h}" fill="${c}" opacity=".35"/>`+[.45,.68,.91].map(p=>`<path d="M${x*p+3} ${y-7}l-7 7 7 7" fill="none" stroke="${c}" stroke-width="2.500"/>`).join("");tip=`A line that pulls you back toward them. Reaches about ${s.r}${wide}.`;break;
 case"area":{const r=Math.min(18,R*k);g=`<path d="M0 ${y}H${x-R*k}" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"/><ellipse cx="${x}" cy="${y}" rx="${R*k}" ry="${r}" fill="${c}" opacity=".5" stroke="${c}"/>`;tip=`Placed on the ground. Range ${s.r}${s.rad?`, radius ${s.rad}`:""}.`;break}
 case"around":g=`<path d="M0 ${y-18}C${x*.75} ${y-18} ${x} ${y-10} ${x} ${y}S${x*.75} ${y+18} 0 ${y+18}z" fill="${c}" opacity=".4" stroke="${c}"/>`;tip=`Circle around the champion, radius ${s.r}.`;break;
 case"target":g=`<path d="M0 ${y}H${x-8}" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${c}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="2" fill="${c}"/>`;tip=a.sym.includes("target")?`Click on a target within ${s.r}. It can't be sidestepped.`:`Cast within ${s.r}.`;break;
 case"dash":{const n=Math.max(2,Math.min(14,Math.floor(x/12)));for(let i=0;i<n;i++)g+=`<path d="M${x-5-i*12} ${y-8}l8 8-8 8" fill="none" stroke="${c}" stroke-width="3" opacity="${1-i*.7/n}"/>`;tip=`Moves up to ${s.r} units.`+(s.w?` Hits within ${s.w} of the path or landing spot.`:"");break}
 }
 return{html:`<svg width="${W}" height="52" aria-hidden="true">${g}${num()}</svg>`,tip};
}
function cdHtml(a){
 if(!a.cd&&(!a.cdText||a.k==="P"&&!a.star&&/^(none|passive)$/i.test(a.cdText)))return'<div class="cd"></div>';
 const cd=a.cd||[],n=cd.length,lv=a.cdBy==="level";
 let b=!n?`<p>${a.cdText==="None"?"No cooldown.":a.cdText+"."}</p>`:n===1?`<p>${cd[0]}s${a.k==="P"?"":" at every rank"}.</p>`:lv?`<table><tr><th>Level 1</th><th>Level 18</th></tr><tr><td>${cd[0]}</td><td>${cd[n-1]}</td></tr></table>`:`<table><tr>${cd.map((_,i)=>`<th>${i+1}</th>`).join("")}</tr><tr>${cd.map(v=>`<td>${v}</td>`).join("")}</tr></table>`;
 b=`<h3>${n>1?`Cooldown by ${lv?"level":"rank"}`:"Cooldown"}</h3>${b}${n?'<p class="q">In seconds, before ability haste.</p>':""}`;
 return`<div class="cd"><span class="num" tabindex="0" data-tip="${esc(b)}">${n?cd[st.max?n-1:0]:`<span class="word">${a.cdText}</span>`}</span>${a.star?`<span class="star" tabindex="0" aria-label="Cooldown note" data-tip="${esc("<h3>The catch</h3><p>"+a.star+"</p>")}">*</span>`:'<span class="nostar"></span>'}</div>`;
}
function row(champ,a,W,mark,alt){
 const full=`<h3>${a.n}</h3><p>${a.sum}</p>`+(a.facts?`<ul>${a.facts.map(f=>`<li>${f}</li>`).join("")}</ul>`:"");
 const sh=shape(a,W),cat=(a.tags[0]||{c:"def"}).c;
 const icon=alt?`<span class="when">${a.when}</span>`:`<span class="pic ab" tabindex="0" data-tip="${esc(full)}">${a.k}<img alt="" src="https://cdn.communitydragon.org/latest/champion/${C[champ].id}/ability-icon/${a.k.toLowerCase()}" onload="this.nextElementSibling.hidden=false" onerror="this.remove()"><b hidden>${a.k}</b></span>`;
 return`<div class="row${a.key?" key":""}${alt?" alt":""}">${icon}<div class="main"><div class="nm"><span tabindex="0" data-tip="${esc(full)}">${a.n}</span><span class="syms">${a.sym.map(sym).join("")}</span></div><div class="tags">${a.tags.map(t=>`<span class="tag c-${t.c}${t.s?" s":""}" tabindex="0" data-tip="${esc("<p>"+t.d+"</p>")}">${st.max&&t.tm||t.t}</span>`).join("")}</div></div>${cdHtml(a)}<div class="track c-${cat}${sh.html[1]==="s"&&sh.html[2]==="p"?" bare":""}" style="--mx:${mark*W/MAXU}px" data-tip="${esc("<p>"+sh.tip+"</p>")}">${sh.html}</div></div>`;
}
function card(n,isMe,W){
 const c=C[n],o=isMe?st.foes.slice().sort((a,b)=>C[b].range-C[a].range)[0]:st.me,oc=o?C[o]:c,mark=oc.range;
 const k=W/MAXU,d=c.range-oc.range,m=c.ms-oc.ms,who=isMe?o:"you";
 const diff=(v,up,dn)=>v?`${Math.abs(v)} ${v>0?up:dn} than ${who}`:`same as ${who}`;
 const rt=`<h3>Range and speed</h3><ul><li>Attack range ${c.range}${o?`, ${diff(d,"longer","shorter")}`:""}</li><li>Move speed ${c.ms}${o?`, ${diff(m,"faster","slower")}`:""}</li></ul>${c.rangeNote?`<p>${c.rangeNote}</p>`:""}<p class="q">The dashed line marks ${isMe?(o||"the enemy")+"'s":"your"} attack range.</p>`;
 const bar=(name,r,cls)=>`<div class="b ${cls}"><i style="width:${r*k}px"></i><span>${name} ${r}${C[cls?n:o].rangeNote?'<b class="rn">*</b>':""}</span></div>`;
 let rows="";
 for(const a of c.abilities){const ak=(a.alts||[]).some(x=>x.key);if(st.onlyKey&&!a.key&&!ak)continue;rows+=row(n,a,W,mark);for(const x of a.alts||[])if(!st.onlyKey||x.key)rows+=row(n,x,W,mark,1)}
 return`<section class="card${isMe?" me":""}" style="--tw:${W}px"><div class="head">${pic(n)}<div><h2>${n}${isMe?"<small>you</small>":""}</h2><p class="gist">${c.gist}</p></div><div class="cmp" tabindex="0" data-tip="${esc(rt)}">${o?bar(isMe?o:"You",oc.range,""):""}${bar(isMe?"You":n,c.range,"them")}</div></div><div>${rows}</div></section>`;
}
const colW=()=>{const w=$("#grid").clientWidth,n=Math.min(Math.max(1,Math.floor((w+12)/422)),(st.showMe?1:0)+Math.max(1,st.foes.length));return(w-12*(n-1))/n};
function draw(){
 hide();
 const W=innerWidth<=520?Math.max(170,Math.min(300,innerWidth-90)):colW()<480?130:190;
 $("#foes").innerHTML=st.foes.map(f=>`<span class="foe">${pic(f,"",26)}${f}<button data-rm="${esc(f)}" aria-label="Remove ${esc(f)}">×</button></span>`).join("");
 $("#foePick").style.display=st.foes.length>=5?"none":"";
 $("#foeIn").placeholder=st.foes.length?"Add another":"Type a name";
 $("#onlyKey").checked=st.onlyKey;$("#showMe").checked=st.showMe;$("#maxRank").checked=st.max;
 $("#meIn").value=st.me;
 const mine=st.showMe?card(st.me,true,W):"",foes=st.foes.length?st.foes.map(f=>card(f,false,W)).join(""):'<div class="empty">Type an enemy champion above to see their abilities.</div>';
 $("#grid").innerHTML=st.foes.length>1||document.body.clientWidth<840?foes+mine:mine+foes;
 save();
}
function picker(box,id,choose,list){
 box.innerHTML=`<input id="${id}" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${id}L"><div class="pop" id="${id}L" role="listbox"></div>`;
 const inp=box.firstChild,pop=box.lastChild;let items=[],at=0;
 const show=q=>{q=norm(q);const all=list();
  items=all.filter(n=>norm(n).startsWith(q)).concat(all.filter(n=>!norm(n).startsWith(q)&&norm(n).includes(q)));at=0;paint();pop.classList.add("open");inp.setAttribute("aria-expanded","true")};
 const paint=()=>{pop.innerHTML=items.length?items.map((n,i)=>`<div class="opt" role="option" aria-selected="${i===at}" data-n="${esc(n)}">${pic(n,"",28)}${n}</div>`).join(""):'<div class="none">No champion by that name</div>'};
 const close=()=>{pop.classList.remove("open");inp.setAttribute("aria-expanded","false")};
 const take=n=>{close();inp.value="";choose(n)};
 inp.onfocus=()=>{inp.select();show("")};inp.oninput=()=>show(inp.value);inp.onclick=()=>{if(!pop.classList.contains("open"))show("")};
 inp.onblur=()=>{close();if(id==="meIn")inp.value=st.me};
 inp.onkeydown=e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(items.length){at=(at+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;paint()}}
  else if(e.key==="Enter"&&items[at]&&pop.classList.contains("open")){e.preventDefault();take(items[at])}else if(e.key==="Escape")close()};
 pop.onmousedown=e=>{e.preventDefault();const o=e.target.closest(".opt");if(o)take(o.dataset.n)};
}
picker($("#mePick"),"meIn",n=>{st.me=n;draw();$("#meIn").blur()},()=>NAMES);
picker($("#foePick"),"foeIn",n=>{if(!st.foes.includes(n))st.foes.push(n);draw();$("#foeIn").blur()},()=>NAMES.filter(n=>!st.foes.includes(n)));
document.addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(b){st.foes=st.foes.filter(f=>f!==b.dataset.rm);draw()}});
$("#maxRank").onchange=e=>{st.max=e.target.checked;draw()};$("#onlyKey").onchange=e=>{st.onlyKey=e.target.checked;draw()};$("#showMe").onchange=e=>{st.showMe=e.target.checked;draw()};

const tip=$("#tip");let cur=null;
function hide(){tip.style.visibility="hidden";if(cur)cur.removeAttribute("aria-describedby");cur=null}
function showTip(el){
 if(el===cur)return;hide();cur=el;tip.innerHTML=el.dataset.tip;el.setAttribute("aria-describedby","tip");
 tip.style.left="0";tip.style.top="0";
 const r=el.getBoundingClientRect(),t=tip.getBoundingClientRect(),W=document.documentElement.clientWidth,H=document.documentElement.getBoundingClientRect().height,top=r.top+scrollY;
 let y=top+r.height+6;if(y+t.height>H-2||r.bottom+6+t.height>innerHeight&&r.top>t.height+8)y=top-t.height-6;
 if(y<2)y=2;
 tip.style.left=Math.max(4,Math.min(W-t.width-4,r.left+r.width/2-t.width/2))+"px";tip.style.top=y+"px";tip.style.visibility="visible";
}
document.addEventListener("pointerover",e=>{const el=e.target.closest("[data-tip]");el?showTip(el):hide()});
document.addEventListener("focusin",e=>{const el=e.target.closest("[data-tip]");el?showTip(el):hide()});
document.documentElement.addEventListener("pointerleave",hide);
document.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});

const lg=(c,s,t,x)=>`<span><span class="tag c-${c}${s?" s":""}">${t}</span>${x||""}</span>`;
$("#legend").innerHTML=lg("cc",1,"Stun, root, pull")+lg("cc",0,"Slow")+lg("move",1,"Dash")+lg("move",0,"Speed")+lg("hit",1,"Big damage")+lg("def",0,"Buff, heal, other")+
 ["phys","magic","true","onhit","proj","target","buff"].map(k=>`<span>${sym(k)}${SY[k][0].split(":")[0].replace("Affects the champion using it","Self")}</span>`).join("");
$("#src").innerHTML=`Patch ${DATA.patch}. Numbers are from the <a href="https://wiki.leagueoflegends.com" target="_blank" rel="noopener">League of Legends Wiki</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>), before ability haste. Hover anything for details.`;
let bp=innerWidth;addEventListener('resize',()=>{if(bp!==innerWidth){bp=innerWidth;if(!document.activeElement||document.activeElement.tagName!=='INPUT')draw()}});
draw();
