// 가능충 농도 체크리스트 — 드라이브 원수/체크리스트 폴더의 사본 시트와 연결
(()=>{
 const URL_=typeof QNA_URL!=='undefined'?QNA_URL:'';
 const ORIG='https://docs.google.com/spreadsheets/d/1Ci3visIft-cLCXHiMeNcIPE5xJLnS-s54sSX3_SgY4I/edit';
 const L=['완전 가능','가능','하면 해','불가능','완전 불가능'],PT=[4,3,2,.5,0],W={MILD:1,MEDIUM:2,SPICY:4};
 const NM={a:'원상혁',b:'오수연'};
 const CATS=[{id:'gn',name:'가능충 농도'}]; // 체크리스트를 더 만들면 여기에 추가
 let cat='gn';
 let data=null,memos={},edit=false,tab='MILD',open=null,afterPw=null;
 const root=document.getElementById('ck-root');if(!root)return;
 const st=document.getElementById('ck-st'),eb=document.getElementById('ck-edit');
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const getPw=()=>sessionStorage.getItem('wonsu_pw')||'';
 function askPw(then){if(getPw()){then();return}afterPw=then;document.getElementById('ck-pw').classList.add('on');const i=document.getElementById('ck-pwi');i.value='';setTimeout(()=>i.focus(),30)}
 const post=async body=>{const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({pw:getPw(),...body})});const j=await r.json();if(j.ok===false)sessionStorage.removeItem('wonsu_pw');return j};
 const setMemos=list=>{memos={};(list||[]).forEach(m=>memos[m.r+m.side]=m.t)};
 function pct(s){let a=0,m=0;data.secs.forEach(sec=>{const w=W[sec.n]||1;m+=sec.items.length*4*w;sec.items.forEach(it=>{if(it[s]>=0)a+=PT[it[s]]*w})});return m?Math.round(a/m*100):0}
 function cats(){const c=document.getElementById('ck-cats');if(!c)return;c.innerHTML=CATS.map((x,i)=>`<button class="ck-cat ${x.id==cat?'on':''}" data-c="${x.id}"><i>${String(i+1).padStart(2,'0')}</i>${x.name}</button>`).join('');c.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{location.hash='check-'+b.dataset.c})}
 function fromHash(){const h=location.hash.slice(1);if(!h.startsWith('check'))return;const id=h.split('-')[1];if(id&&CATS.some(x=>x.id==id))cat=id;cats()}
 addEventListener('hashchange',fromHash);fromHash();
 function render(){
  if(!data){root.innerHTML='<div class="ck-load">불러오는 중…</div>';return}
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
 eb.onclick=()=>{if(edit){edit=false;open=null;eb.textContent='체크하기';render();return}askPw(()=>{edit=true;eb.textContent='체크 끝내기';render()})};
 document.getElementById('ck-pwok').onclick=()=>{const v=document.getElementById('ck-pwi').value;if(!v)return;sessionStorage.setItem('wonsu_pw',v);document.getElementById('ck-pw').classList.remove('on');const f=afterPw;afterPw=null;if(f)f()};
 document.getElementById('ck-pwi').onkeydown=e=>{if(e.key=='Enter')document.getElementById('ck-pwok').click()};
 document.getElementById('ck-pwx').onclick=()=>{afterPw=null;document.getElementById('ck-pw').classList.remove('on')};
 render();
 fetch(URL_+'?type=chk').then(r=>r.json()).then(j=>{data=j.chk;setMemos(j.chk.memos);render()}).catch(()=>{root.innerHTML='<div class="ck-load">체크리스트를 불러오지 못했어요</div>'});
})();
