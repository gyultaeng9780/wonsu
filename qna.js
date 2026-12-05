// ── 문답 (구글 시트 연결)
// 1) 구글 시트 Apps Script를 배포한 뒤 받은 주소를 아래 QNA_URL에 붙여 넣으세요.
const QNA_URL='https://script.google.com/macros/s/AKfycbyEK4nuZF8_gemkHODn9m_smaiXJEpvPxM9TGJx3uFAICTTJrQFjHlseKd3kYjkNN4U/exec';
const QNA_DEFAULT=[
 ['첫 만남','상대의 첫인상은?'],['첫 만남','직접 보기 전에 들은 상대의 소문이나 정보는?'],['첫 만남','처음 싸운 이유는?'],
 ['지금','상대의 직업에 대해 한마디'],['지금','억지로라도 상대의 장점 하나'],['지금','상대의 단점 (끝없이)'],['지금','휴대폰에 저장된 상대 이름은?'],['지금','길에서 상대를 마주치면?'],
 ['만약에','같은 편의점에 들어갔다면?'],['만약에','상대가 아파서 쓰러져 있다면?'],['만약에','둘이 엘리베이터에 갇혔다면?'],['만약에','상대에게 돈을 빌려야 한다면?'],
 ['취향','상대가 좋아할 것 같은 음식'],['취향','상대에게 어울리는 동물'],['취향','상대 플레이리스트 첫 곡 추측'],
 ['마지막','상대가 이사 간다면?'],['마지막','10년 뒤 상대는?'],['마지막','상대에게 하고 싶은 한마디']
].map(([g,q],i)=>({id:'q'+(i+1),g,q,sang:'',su:''}));
(function(){
 const root=document.getElementById('qna-list');if(!root)return;
 let rows=QNA_DEFAULT.map(r=>({...r})),cmts=[],edit=false,tab=null;const open=new Set();
 const NM={sang:'원상혁',su:'오수연'};
 const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const st=document.getElementById('qna-st');
 const getPw=()=>sessionStorage.getItem('wonsu_pw')||'';
 let afterPw=null;
 function askPw(then){if(getPw()){then();return}afterPw=then;document.getElementById('qna-pw').classList.add('on');const i=document.getElementById('qna-pwi');i.value='';setTimeout(()=>i.focus(),30)}
 const post=async body=>{const r=await fetch(QNA_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({pw:getPw(),...body})});const j=await r.json();if(!j.ok&&j.ok!==undefined){sessionStorage.removeItem('wonsu_pw')}return j};
 const sync=()=>root.querySelectorAll('.rc-ri').forEach(el=>{const r=rows.find(x=>x.id==el.dataset.id);if(r)el.querySelectorAll('textarea').forEach(t=>r[t.dataset.k]=t.value)});
 const grp=r=>r.g||'추가';
 function thread(r,k){const key=r.id+'|'+k,cs=cmts.filter(c=>c.q==r.id&&c.k==k),isOpen=open.has(key);
  const tg=`<button class="rc-tg${isOpen?' on':''}${cs.length?' has':''}" data-th="${key}" aria-label="댓글 ${cs.length}개 ${isOpen?'닫기':'열기'}"><svg width="11" height="11" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v6A1.5 1.5 0 0 1 12.5 11H7l-3.2 2.6V11h-.3A1.5 1.5 0 0 1 2 9.5z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>${cs.length}</span></button>`;
  if(!isOpen)return tg;
  const other=k=='sang'?'su':'sang';
  return tg+`<div class="rc-th">${cs.map(c=>`<div class="rc-cm"><b class="c${c.w=='sang'?'w':'o'}">${NM[c.w]||esc(c.w)}</b><span>${esc(c.t)}</span>${edit?`<button class="rc-del" data-del="${c.id}" title="댓글 지우기">×</button>`:''}</div>`).join('')}
   <div class="rc-add" data-key="${key}"><select><option value="${other}">${NM[other]}</option><option value="${k}">${NM[k]}</option></select><input placeholder="댓글 달기" maxlength="300"><button>등록</button></div></div>`}
 const render=()=>{const groups=[...new Set(rows.map(grp))];if(!groups.includes(tab))tab=groups[0];
  const list=rows.filter(r=>grp(r)==tab),done=r=>r.sang&&r.su;
  const line=(r,k,cls)=>`<div class="rc-rl ${cls}"><i>${NM[k]}</i><div class="rc-av">${edit?`<textarea data-k="${k}">${esc(r[k])}</textarea>`:(r[k]?`<span>${esc(r[k])}</span>`:'<span class="qe">미입력</span>')}${r[k]?thread(r,k):''}</div></div>`;
  root.innerHTML=`<div class="rc-tabs">${groups.map(g=>`<button data-tab="${esc(g)}" class="${g==tab?'on':''}">${esc(g)}</button>`).join('')}</div>`
  +`<div class="rcpt"><div class="rc-rh"><b>원수 문답 정산서</b><span>[${esc(tab)}]</span></div>`
  +list.map(r=>`<div class="rc-ri" data-id="${r.id}"><div class="rc-rq"><b>${String(rows.indexOf(r)+1).padStart(2,'0')}</b><span>${esc(r.q)}</span></div>${line(r,'sang','w')}${line(r,'su','o')}${edit?`<div class="qbtn"><button data-save="${r.id}">저장</button></div>`:''}</div>`).join('')
  +(edit?`<div class="qadd"><input id="qnew" placeholder="새 질문을 적어 주세요"><button id="qaddb">질문 추가</button></div>`:'')
  +`<div class="rc-rt"><span>소계 ${list.filter(done).length} / ${list.length} · 전체 ${rows.filter(done).length} / ${rows.length}</span><em>합계 : 최악</em></div></div>`;
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{sync();tab=b.dataset.tab;render()});
  root.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const k=b.dataset.th;open.has(k)?open.delete(k):open.add(k);render()});
  root.querySelectorAll('.rc-add').forEach(f=>{const inp=f.querySelector('input'),btn=f.querySelector('button'),sel=f.querySelector('select');
   const go=()=>{const t=inp.value.trim();if(!t)return;const [qid,k]=f.dataset.key.split('|');
    askPw(async()=>{btn.textContent='…';try{const j=await post({type:'cmt',q:qid,k,w:sel.value,t});if(j.ok){cmts.push({id:j.id,q:qid,k,w:sel.value,t});render()}else{btn.textContent='비밀번호 확인';setTimeout(()=>btn.textContent='등록',1500)}}catch(e){btn.textContent='실패';setTimeout(()=>btn.textContent='등록',1500)}})};
   btn.onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing)go()}});
  root.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('이 댓글을 지울까요?'))return;const id=b.dataset.del;try{const j=await post({type:'cmtdel',id});if(j.ok){cmts=cmts.filter(c=>c.id!=id);render()}}catch(e){}});
  root.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>save(b.dataset.save,b));
  const ab=document.getElementById('qaddb');if(ab)ab.onclick=()=>{sync();const v=document.getElementById('qnew').value.trim();if(!v)return;const r={id:'q'+Date.now(),g:'추가',q:v,sang:'',su:'',_o:{sang:'',su:'',saved:false}};rows.push(r);tab='추가';render();save(r.id)}};
 async function load(){if(!QNA_URL){st.textContent='구글 시트 연결 전 · 예시 질문만 보여요';render();return}
  st.textContent='불러오는 중…';render();try{const r=await fetch(QNA_URL);const j=await r.json();const m=new Map(j.rows.map(x=>[x.id,x]));
   rows=QNA_DEFAULT.map(d=>({...d,...(m.get(d.id)||{})}));j.rows.filter(x=>!QNA_DEFAULT.some(d=>d.id==x.id)).forEach(x=>rows.push({g:'추가',...x}));rows.forEach(r=>r._o={sang:r.sang||'',su:r.su||'',saved:m.has(r.id)});cmts=j.cmts||[];st.textContent='';}catch(e){st.textContent='불러오지 못했어요 · 잠시 뒤 다시 열어 주세요'}render()}
 async function save(id,btn){sync();const r=rows.find(x=>x.id==id);
  if(btn)btn.textContent='저장 중…';const o=r._o||{sang:'',su:'',saved:false};const body={id:r.id};if(!o.saved){body.g=r.g;body.q=r.q}
   if((r.sang||'')!==o.sang)body.sang=r.sang||'';if((r.su||'')!==o.su)body.su=r.su||'';
   if(o.saved&&!('sang' in body)&&!('su' in body)){if(btn){btn.textContent='바뀐 내용 없음';setTimeout(()=>btn.textContent='저장',1500)}return}
   try{const j=await post(body);
   if(j.ok){let ch=false;if(j.row){ch=(j.row.sang||'')!==(r.sang||'')||(j.row.su||'')!==(r.su||'');r.sang=j.row.sang;r.su=j.row.su}r._o={sang:r.sang||'',su:r.su||'',saved:true};if(ch){render();return}}
   if(btn)btn.textContent=j.ok?'저장됨':'비밀번호가 달라요';}catch(e){if(btn)btn.textContent='저장 실패'}if(btn)setTimeout(()=>btn.textContent='저장',1500)}
 const eb=document.getElementById('qna-edit');
 eb.onclick=()=>{if(edit){sync();edit=false;eb.textContent='답 쓰기';render();return}askPw(()=>{edit=true;eb.textContent='쓰기 끝내기';render()})};
 document.getElementById('qna-pwok').onclick=()=>{const v=document.getElementById('qna-pwi').value;if(!v)return;sessionStorage.setItem('wonsu_pw',v);document.getElementById('qna-pw').classList.remove('on');const f=afterPw;afterPw=null;if(f)f()};
 document.getElementById('qna-pwi').onkeydown=e=>{if(e.key=='Enter')document.getElementById('qna-pwok').click()};
 document.getElementById('qna-pwx').onclick=()=>{afterPw=null;document.getElementById('qna-pw').classList.remove('on')};
 load();
})();
