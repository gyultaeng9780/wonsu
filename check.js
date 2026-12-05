// 가능충 농도 체크리스트 — 드라이브 원수/체크리스트 폴더의 사본 시트와 연결
(()=>{
 const URL_=typeof QNA_URL!=='undefined'?QNA_URL:'';
 const ORIG='https://docs.google.com/spreadsheets/d/1Ci3visIft-cLCXHiMeNcIPE5xJLnS-s54sSX3_SgY4I/edit';
 const L=['완전 가능','가능','하면 해','불가능','완전 불가능'],PT=[4,3,2,.5,0],W={MILD:1,MEDIUM:2,SPICY:4};
 const NM={a:'원상혁',b:'오수연'};
 const CATS=[{id:'gn',name:'가능충 농도'},{id:'sh',name:'성향표'},{id:'tc',name:'터치 반응'}]; // 체크리스트를 더 만들면 여기에 추가
 let cat='gn';
 let data=null,memos={},edit=false,tab='MILD',open=null,afterPw=null;
 const root=document.getElementById('ck-root');if(!root)return;
 const st=document.getElementById('ck-st'),eb=document.getElementById('ck-edit');
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const getPw=()=>sessionStorage.getItem('wonsu_pw')||'';
 function askPw(then){if(getPw()){then();return}afterPw=then;document.getElementById('ck-pw').classList.add('on');const i=document.getElementById('ck-pwi');i.value='';setTimeout(()=>i.focus(),30)}
 const post=async body=>{const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({pw:getPw(),...body})});const j=await r.json();if(j.ok===false)sessionStorage.removeItem('wonsu_pw');return j};
 const setMemos=list=>{memos={};(list||[]).forEach(m=>memos[m.r+m.side]=m.t)};
 const CK='wonsu_chk';let svT;
 const saveCache=()=>{clearTimeout(svT);svT=setTimeout(()=>{try{if(data)localStorage.setItem(CK,JSON.stringify({...data,memos:Object.entries(memos).map(([k,t])=>({r:k.slice(0,-1),side:k.slice(-1),t}))}))}catch(e){}},300)};
 function pct(s){let a=0,m=0;data.secs.forEach(sec=>{const w=W[sec.n]||1;m+=sec.items.length*4*w;sec.items.forEach(it=>{if(it[s]>=0)a+=PT[it[s]]*w})});return m?Math.round(a/m*100):0}
 function cats(){const c=document.getElementById('ck-cats');if(!c)return;c.innerHTML=CATS.map((x,i)=>`<button class="ck-cat ${x.id==cat?'on':''}" data-c="${x.id}"><i>${String(i+1).padStart(2,'0')}</i>${x.name}</button>`).join('');c.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{location.hash='check-'+b.dataset.c})}
 function fromHash(){const h=location.hash.slice(1);if(!h.startsWith('check'))return;const id=h.split('-')[1];const pc=cat;if(id&&CATS.some(x=>x.id==id))cat=id;if(pc!==cat){edit=false;open=null}cats();lbl();if(data||cat=='sh'||cat=='tc')setTimeout(render,0)}
 function lbl(){if(st)st.textContent=cat=='sh'?'원수 성향표':cat=='tc'?'부위별 터치 반응':'가능충 농도 체크리스트';if(eb)eb.textContent=(cat=='sh'||cat=='tc')?(edit?'수정 끝내기':'글 수정'):(edit?'체크 끝내기':'체크하기')}
 addEventListener('hashchange',fromHash);fromHash();
 let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(cat=='tc'&&!(document.activeElement&&document.activeElement.isContentEditable))render()},200)});
 const SH=[['식욕',55,'증량 할 땐 많이 먹음',15,'정말 딱 살기위해 먹는다',['소식','대식가']],['수면욕',46,'평범함',24,'12시에 자고 새벽 5~6시에 일어날듯',['잠없음','잠많음']],['건강',87,'복싱함',40,'앉아서 하루종일 일만해서... 그래도 주 1회 조깅할 듯',['겨우 살아있음','건강 튼튼!']],['성격',77,'성격 안좋음 싸가지 없음',100,'어린애가 오수연 보다가 울듯 너무 어두워서',['착하거나 밝음','나쁘거나 어두움']],['애교',100,'?',100,'단 0.1도 없음',['애교쟁이','애교가뭐지']],['친화력',41,'평범함',4,'존재감부터 없는데 친해질 의지도 없음',['슈퍼 아싸','슈퍼 인싸']],['성욕',70,'?',0,'진짜 으... 할듯',['거의없음','불끈불끈']],
  ['재력',67,'체육관 운영함',72,'집안부터 땅부자',['한푼도 없다','재벌']],['두뇌',53,'평범함',88,'멍청한 사람 이해못함',['맹충맹충','천재']],['감수성',9,'슬픈거 봐도 안움',1,'눈물샘 말라서 안구건조증 있을듯',['매마름','넘쳐남']],['미술',14,'완전 못함',61,'안목은 있음. 근데 실천은 못함',['엉망진창','예술가급']],['공설외모',68,'?',61,'표정이라곤 부정적인 거 밖에 없어서...',['못생김','아름다움']],['요리',40,'평범함',38,'요리. 라는 행위를 거의 스스로 하지 않음. 근데 레시피는 잘봐서 평타',['망금술사','셰프급']],['도덕성',40,'?',49,'법이 있으니까 지킨다 느낌',['거의없음','법 없이도 사실분']]];
 const SHG=[['gallery/sang/sang14.jpg','원상혁 성향표 1'],['gallery/sang/sang15.jpg','원상혁 성향표 2'],['gallery/sh/su1.jpg','오수연 성향표 1'],['gallery/sh/su2.jpg','오수연 성향표 2']];
 function renderSH(){
  const cm=(i,s,d)=>{const t=memos[(9000+i)+s];return t!=null&&t!==''?t:d};
  const row=(n,p,s)=>`<div class="sh-r ${s}"><em>${n}</em><div class="sh-b"><i style="width:${p}%"></i></div><b>${p}</b></div>`;
  const tx=(i,s,d)=>`<p class="sh-t ${s}" data-i="${i}" data-s="${s}" ${edit?'contenteditable="true" spellcheck="false"':''}>${esc(cm(i,s,d))}</p>`;
  root.innerHTML=`<div class="sh${edit?' ed':''}"><div class="sh-lg"><span class="a"><i style="background-image:url(img/a_face.jpg)"></i>원상혁</span><b>&amp;</b><span class="b"><i style="background-image:url(img/b_face.jpg)"></i>오수연</span></div>
  ${edit?'<p class="sh-tip">글을 눌러 고치면 칸 밖을 누를 때 저장돼요 · 다 지우면 원래 글로 돌아가요</p>':''}
  <div class="sh-g">${SH.map(([k,a,ac,b,bc,sc],i)=>`<div class="sh-c"><h5>${k}</h5>${tx(i,'a',ac)}${row('상혁',a,'a')}${row('수연',b,'b')}${tx(i,'b',bc)}<div class="sh-s"><span>${esc(sc[0])}</span><span>${esc(sc[1])}</span></div></div>`).join('')}</div>
  <div class="sh-gal"><h4><i>ORIGINAL</i>원본 성향표</h4><div class="sh-th">${SHG.map(([s,t],i)=>`<figure data-i="${i}"><img src="${s}" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div></div></div>`;
  root.querySelectorAll('.sh-th figure').forEach(f=>f.onclick=()=>window.openLB&&openLB(SHG.map(([src,t])=>({src,t})),+f.dataset.i));
  if(edit)root.querySelectorAll('.sh-t').forEach(p=>{const i=+p.dataset.i,s=p.dataset.s,d=SH[i][s=='a'?2:4];
   p.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();p.blur()}};
   p.onblur=async()=>{const v=p.textContent.trim(),cur=cm(i,s,d);if(v===cur)return;const t=v===d?'':v;
    try{const j=await post({type:'chkm',r:9000+i,side:s,t});if(j.ok===false){flash('비밀번호가 달라요');return}memos[(9000+i)+s]=t;if(!v)p.textContent=d;flash('저장됐어요')}catch(e){flash('저장 실패')}}})}
 const TCP=[['귀','L',464],['손','L',692],['발','L',805],['머리','R',254],['뺨','R',464],['가슴','R',578],['배','R',692],['다리','R',805]];
 const TCD={a:[['뭐하세요...?(진짜 야림)','야 야 뭐하냐...?'],['(말 없이 툭 쳐냄)','꺼져 새꺄'],['...?(뭐하는 새끼야...)','뭐하냐 이자식아'],['아...좀...ㅅㅂ.....(손쳐냄)','야 치워라 뭐하냐....'],['하...(손쳐냄)','헛짓거리 하지마라'],['또라이 새끼인가 이거(널 팸)','어우 씨벌 미친새끼 궁하냐?'],['(발로 참)','아 이새끼 쳐 돌은게 분명하네'],['( 발로 참)','뭐하냐']],b:[]};
 const TCS={a:'어지간 하면 분위기 없는 터치는 다 쳐냄 싸가지가 없음 걍\n기분 좋으면 좀 봐줌',b:''};
 let tcw='a';
 function renderTC(){
  const g=(r,s,d)=>{const t=memos[r+s];return t!=null&&t!==''?t:d};
  const ed=(r,s,d,cls)=>`<p class="${cls}" data-r="${r}" data-s="${s}" data-d="${esc(d)}" ${edit?'contenteditable="true" spellcheck="false"':''}>${esc(g(r,s,d))}</p>`;
  const S=tcw,D=TCD[S];
  const box=(p,i)=>{const [n,side,y]=p,d=D[i]||['',''];return `<div class="tc-b ${side}" style="top:${y/1110*100}%"><b>${side=='L'?n+'→':'←'+n}</b>${ed(9100+i*2,S,d[0],'tc-1')}${ed(9101+i*2,S,d[1],'tc-2')}</div>`};
  root.innerHTML=`<div class="tc${edit?' ed':''}"><div class="tc-tabs"><button class="${S=='a'?'on a':''}" data-w="a">원상혁</button><button class="${S=='b'?'on b':''}" data-w="b">오수연</button></div>
  ${edit?'<p class="sh-tip">칸 안 글을 눌러 고치면 칸 밖을 누를 때 저장돼요 · 부위 이름은 고정이에요</p>':''}
  <div class="tc-v ${S}"><img src="gallery/tc/${S}.jpg" alt="${NM[S]} 부위별 터치 반응">
   <div class="tc-b L lg" style="top:${273/1110*100}%"><b>부위→</b>${ed(9196,S,'별로 안친한 사람','tc-1')}${ed(9197,S,'친한 친구 한테','tc-2')}</div>
   ${TCP.map(box).join('')}
   <div class="tc-sum">${ed(9199,S,TCS[S],'tc-st')}</div></div>
  <div class="ck-cr"><a href="https://x.com/Parkmob_PBL/status/1832441062948008087" target="_blank" rel="noopener">원본 양식 ↗</a><span>양식 @PARKMOB_PBLLAYOUT</span></div></div>`;
  const fit=p=>{p.style.fontSize='';let f=parseFloat(getComputedStyle(p).fontSize),n=0;while(p.scrollWidth>p.clientWidth+1&&n++<20){f*=.95;p.style.fontSize=f+'px'}};root.querySelectorAll('.tc-b p').forEach(p=>{fit(p);p.addEventListener('input',()=>fit(p))});if(document.fonts)document.fonts.ready.then(()=>root.querySelectorAll('.tc-b p').forEach(fit));
  root.querySelectorAll('.tc-tabs [data-w]').forEach(b=>b.onclick=()=>{tcw=b.dataset.w;render()});
  if(edit)root.querySelectorAll('[contenteditable]').forEach(p=>{const r=+p.dataset.r,s=p.dataset.s,d=p.dataset.d;
   p.onkeydown=e=>{if(e.key=='Enter'&&!(r==9199&&e.shiftKey)){e.preventDefault();p.blur()}};
   p.onblur=async()=>{const v=p.innerText.replace(/\n+$/,'').trim(),cur=g(r,s,d);if(v===cur)return;const t=v===d?'':v;
    try{const j=await post({type:'chkm',r,side:s,t});if(j.ok===false){flash('비밀번호가 달라요');return}memos[r+s]=t;if(!v)p.textContent=d;flash('저장됐어요')}catch(e){flash('저장 실패')}}})}
 function render(){
  if(cat=='sh'){renderSH();saveCache();return}
  if(cat=='tc'){renderTC();saveCache();return}
  if(!data){root.innerHTML='<div class="ck-load">불러오는 중…</div>';return}
  saveCache();
  const sec=data.secs.find(s=>s.n==tab);
  const sp=(x,s)=>{let a=0;x.items.forEach(i=>{if(i[s]>=0)a+=PT[i[s]]});return x.items.length?Math.round(a/(x.items.length*4)*100):0};
  const TA=pct('a'),TB=pct('b'),TC=Math.round((TA+TB)/2);
  const pa=sec?sp(sec,'a'):TA,pb=sec?sp(sec,'b'):TB,pc=Math.round((pa+pb)/2);
  const done=s=>data.secs.reduce((n,x)=>n+x.items.filter(i=>i[s]>=0).length,0),tot=data.secs.reduce((n,x)=>n+x.items.length,0);
  const box=(it,s,i)=>`<button class="ck-c ${it[s]===i?'on '+s:''}" data-r="${it.r}" data-s="${s}" data-l="${i}" ${edit?'':'tabindex="-1"'} aria-label="${NM[s]} ${L[i]}"></button>`;
  const pen=(it,s)=>{const t=memos[it.r+s];return `<button class="ck-pen ${s} ${t?'has':''} ${open==it.r+s?'op':''}" data-m="${it.r}" data-s="${s}" aria-label="${NM[s]} 메모" ${!t&&!edit?'disabled':''}><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M10.8 2.2l3 3L5.6 13.4 2 14l.6-3.6z" fill="currentColor"/></svg></button>`};
  const tabs=`<div class="rc-tabs">${data.secs.map(s=>`<button class="${s.n==tab?'on':''}" data-t="${s.n}">${s.n}</button>`).join('')}<button class="${!sec?'on':''}" data-t="TOTAL">총 정산</button></div>`;
  const ft=`<div class="ck-ft"><span>체크 ${done('a')+done('b')} / ${tot*2}</span><em>관계 : 원수</em></div>`,cr=`<div class="ck-cr"><a href="${ORIG}" target="_blank" rel="noopener">원본 체크리스트 ↗</a><span>제작 @cateatinglemon</span></div>`;
  if(!sec){const vd=TC<15?'원수 확정':TC<35?'원수 유지':TC<60?'관계 의심':'가능충 확정';
   root.innerHTML=tabs+`<div class="ckp"><div class="ck-hd"><b>원수 가능충 농도 정산서</b><span>[총 정산 · ${tot}]</span></div>
   <div class="ck-tot"><div class="ck-big"><i>종합 가능충 농도</i><b>${TC}%</b><span class="ck-stp">${vd}</span></div>
   <div class="ck-ls"><div class="h"><span>구분</span><span>원상혁</span><span>오수연</span></div>${data.secs.map(x=>`<div><b>${x.n} <small>×${W[x.n]||1}</small></b><span class="w">${sp(x,'a')}%</span><span class="o">${sp(x,'b')}%</span></div>`).join('')}<div class="t"><b>TOTAL</b><span class="w">${TA}%</span><span class="o">${TB}%</span></div></div></div>
   ${ft}</div>${cr}`;
   root.classList.toggle('ed',edit);root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;open=null;render()});return}
  root.innerHTML=tabs+`
  <div class="ckp"><div class="ck-hd"><b>원수 가능충 농도 정산서</b><span>[${sec.n} · ${sec.items.length}]</span></div>
  <div class="ck-sum"><div><i>원상혁</i><b class="w">${pa}%</b></div><div><i>종합</i><b>${pc}%</b></div><div><i>오수연</i><b class="o">${pb}%</b></div></div>
  <div class="ck-th"><i></i>${L.map(x=>`<span>${x}</span>`).join('')}<em>원상혁 · 항목 · 오수연</em>${[...L].reverse().map(x=>`<span>${x}</span>`).join('')}<i></i></div>
  ${sec.items.map(it=>`<div class="ck-row" data-row="${it.r}">${pen(it,'a')}${[0,1,2,3,4].map(i=>box(it,'a',i)).join('')}<span class="ck-t">${esc(it.t)}</span>${[4,3,2,1,0].map(i=>box(it,'b',i)).join('')}${pen(it,'b')}</div>`).join('')}
  ${ft}</div>${cr}`;
  root.classList.toggle('ed',edit);
  root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;open=null;render()});
  root.querySelectorAll('.ck-c').forEach(b=>b.onclick=()=>{if(!edit)return;const r=+b.dataset.r,s=b.dataset.s,l=+b.dataset.l;const it=sec.items.find(x=>x.r==r);const nv=it[s]===l?-1:l;const old=it[s];it[s]=nv;render();
   post({type:'chk',side:s,r,lv:nv}).then(j=>{if(j.ok===false){it[s]=old;render();flash('비밀번호를 다시 확인해 주세요')}}).catch(()=>{it[s]=old;render();flash('저장 실패')})});
  root.querySelectorAll('.ck-pen').forEach(b=>b.onclick=()=>{const k=b.dataset.m+b.dataset.s;open=open==k?null:k;render()});
  root.querySelectorAll('.ck-pen.has').forEach(b=>{b.onmouseenter=()=>{if(open)return;hideTip();const s=b.dataset.s,t=memos[b.dataset.m+s];if(!t)return;const p=root.querySelector('.ckp'),d=document.createElement('div');d.className='ck-bub tip '+s;d.innerHTML=`<b>${NM[s]}의 메모</b><p>${esc(t)}</p>`;p.appendChild(d);place(d,b,s,p)};b.onmouseleave=hideTip});
  if(open)bubble();
 }
 function bubble(){
  const r=parseInt(open),s=open.slice(-1),pe=root.querySelector(`.ck-pen[data-m="${r}"][data-s="${s}"]`);if(!pe){open=null;return}
  const p=root.querySelector('.ckp'),t=memos[open]||'';
  const d=document.createElement('div');d.className='ck-bub '+s;
  d.innerHTML=`<b>${NM[s]}의 메모</b>`+(edit?`<textarea maxlength="300" placeholder="메모를 남겨 주세요">${esc(t)}</textarea><div class="ck-bb"><button class="gh" data-x>닫기</button><button data-sv>저장</button></div>`:`<p>${esc(t)}</p>`);
  p.appendChild(d);
  hideTip();place(d,pe,s,p);
  if(edit){const ta=d.querySelector('textarea');setTimeout(()=>ta.focus(),20);
   d.querySelector('[data-x]').onclick=()=>{open=null;render()};
   d.querySelector('[data-sv]').onclick=async e=>{const v=ta.value.trim(),k=open,btn=e.currentTarget;btn.textContent='…';
    try{const j=await post({type:'chkm',r,side:s,t:v});if(j.ok){if(v)memos[k]=v;else delete memos[k];open=null;render()}else{btn.textContent='비밀번호 확인';setTimeout(()=>btn.textContent='저장',1500)}}catch(_){btn.textContent='실패';setTimeout(()=>btn.textContent='저장',1500)}}}
 }
 function place(d,pe,s,p){const z=p.getBoundingClientRect().width/p.offsetWidth||1,pr=p.getBoundingClientRect(),q=pe.getBoundingClientRect();
  d.style.top=((q.bottom-pr.top)/z+7)+'px';
  if(s=='a')d.style.left=((q.left-pr.left)/z-10)+'px';else d.style.right=((pr.right-q.right)/z-10)+'px'}
 function hideTip(){root.querySelectorAll('.ck-bub.tip').forEach(e=>e.remove())}
 function flash(m){st.textContent=m;setTimeout(()=>{if(st.textContent==m)st.textContent=''},2500)}
 document.addEventListener('click',e=>{if(open&&!e.target.closest('.ck-bub,.ck-pen')&&root.contains(document.querySelector('.ck-bub'))){open=null;render()}});
 eb.onclick=()=>{if(edit){edit=false;open=null;lbl();render();return}askPw(()=>{edit=true;lbl();render()})};
 document.getElementById('ck-pwok').onclick=()=>{const v=document.getElementById('ck-pwi').value;if(!v)return;sessionStorage.setItem('wonsu_pw',v);document.getElementById('ck-pw').classList.remove('on');const f=afterPw;afterPw=null;if(f)f()};
 document.getElementById('ck-pwi').onkeydown=e=>{if(e.key=='Enter')document.getElementById('ck-pwok').click()};
 document.getElementById('ck-pwx').onclick=()=>{afterPw=null;document.getElementById('ck-pw').classList.remove('on')};
 render();
 try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.secs){data=c;setMemos(c.memos);render()}}catch(e){}
 fetch(URL_+'?type=chk').then(r=>r.json()).then(j=>{if(edit&&document.activeElement&&document.activeElement.isContentEditable){data=j.chk;return}data=j.chk;setMemos(j.chk.memos);render();saveCache()}).catch(()=>{if(!data)root.innerHTML='<div class="ck-load">체크리스트를 불러오지 못했어요</div>'});
})();
