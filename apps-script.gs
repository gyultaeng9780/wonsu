// 원수 사이트 문답 저장용 — 구글 시트 > 확장 프로그램 > Apps Script 에 그대로 붙여 넣으세요.
// 프로젝트 설정 > 스크립트 속성에 PW 라는 이름으로 비밀번호를 하나 만들어 두세요.
const SHEET = '문답';
// 가능충 농도 체크리스트 (드라이브 원수/체크리스트 폴더의 사본)
const CHK_ID = '14xkmIW3xyabB4oh1wQFHPkoDPtJVDkbQExjihnkMrng';
const CHK_A = [4, 6, 8, 10, 12];   // D F H J L : 완전 가능 → 완전 불가능
const CHK_B = [37, 35, 33, 31, 29]; // AK AI AG AE AC
const CHK_ROWS = [[17, 41, 'MILD'], [44, 68, 'MEDIUM'], [71, 85, 'SPICY']];
const CHK_TXT = { a: 'M5', b: 'V5', rel: 'M12', pair: 'Z2' };
function doGet(e) {
  if (e && e.parameter && e.parameter.type === 'gal') { const v = galSh().getRange('A1').getValue(); return out({ gal: v ? JSON.parse(v) : null }); }
  if (e && e.parameter && e.parameter.type === 'chk') return out(chkRead());
  const sh = getSh();
  const v = sh.getDataRange().getValues();
  const rows = v.slice(1).filter(r => r[0]).map(r => ({ id: String(r[0]), g: r[1], q: r[2], sang: r[3], su: r[4] }));
  const cv = cmtSh().getDataRange().getValues();
  const cmts = cv.slice(1).filter(r => r[0]).map(r => ({ id: String(r[0]), q: String(r[1]), k: r[2], w: r[3], t: r[4] }));
  return out({ rows, cmts });
}
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.pw !== PropertiesService.getScriptProperties().getProperty('PW')) return out({ ok: false });
  if (d.type === 'gal') { const lk = LockService.getScriptLock(); lk.waitLock(10000); try { const c = galSh().getRange('A1'); const old = c.getValue(); const g = Object.assign(old ? JSON.parse(old) : {}, d.gal); c.setValue(JSON.stringify(g)); return out({ ok: true, gal: g }); } finally { lk.releaseLock(); } }
  if (d.type === 'chk') { chkWrite(d); return out(Object.assign({ ok: true }, chkRead())); }
  if (d.type === 'chkt') { const k = CHK_TXT[d.k]; if (k) chkSh().getRange(k).setValue(d.t || ''); return out({ ok: true }); }
  if (d.type === 'chkm') { const c = cmSh(), cv = c.getDataRange().getValues(); const j = cv.findIndex((m, k) => k > 0 && Number(m[0]) === Number(d.r) && String(m[1]) === String(d.side)); if (j > 0) { if (d.t) c.getRange(j + 1, 1, 1, 4).setValues([[Number(d.r), d.side, d.t, new Date()]]); else c.deleteRow(j + 1); } else if (d.t) c.appendRow([Number(d.r), d.side, d.t, new Date()]); return out({ ok: true }); }
  if (d.type === 'cmt') { const id = 'c' + Date.now(); cmtSh().appendRow([id, d.q, d.k, d.w, d.t, new Date()]); return out({ ok: true, id }); }
  if (d.type === 'cmtdel') { const c = cmtSh(), cv = c.getDataRange().getValues(); const j = cv.findIndex((r, k) => k > 0 && String(r[0]) === String(d.id)); if (j > 0) c.deleteRow(j + 1); return out({ ok: true }); }
  const lk = LockService.getScriptLock(); lk.waitLock(10000);
  try {
  const sh = getSh();
  const v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && String(r[0]) === String(d.id));
  // 보낸 칸만 바꿔서, 상대가 동시에 쓴 답을 덮어쓰지 않게
  const cur = i < 0 ? [d.id, '', '', '', '', ''] : v[i];
  const pick = (k, j) => (d[k] !== undefined ? d[k] : cur[j]);
  const row = [d.id, pick('g', 1), pick('q', 2), pick('sang', 3), pick('su', 4), new Date()];
  if (i < 0) sh.appendRow(row); else sh.getRange(i + 1, 1, 1, 6).setValues([row]);
  return out({ ok: true, row: { sang: row[3], su: row[4] } });
  } finally { lk.releaseLock(); }
}
function getSh() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(['id', '묶음', '질문', '원상혁', '오수연', '수정한 때']); }
  return sh;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function galSh() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName('갤러리') || ss.insertSheet('갤러리');
}
function cmtSh() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('댓글');
  if (!sh) { sh = ss.insertSheet('댓글'); sh.appendRow(['id', '질문 id', '누구 답에', '쓴 사람', '댓글', '쓴 때']); }
  return sh;
}

function chkSh() { return SpreadsheetApp.openById(CHK_ID).getSheets()[0]; }
function chkRead() {
  const sh = chkSh(); const v = sh.getRange(1, 1, 85, 38).getValues(); const dv = sh.getRange(1, 1, 13, 38).getDisplayValues();
  const secs = CHK_ROWS.map(([r0, r1, n]) => {
    const items = [];
    for (let r = r0; r <= r1; r++) {
      const t = String(v[r - 1][13] || '').trim(); if (!t || t[0] === '@') continue;
      const lv = cols => { const i = cols.findIndex(c => v[r - 1][c - 1] === true); return i; };
      items.push({ r, t, a: lv(CHK_A), b: lv(CHK_B) });
    }
    return { n, items };
  });
  const mv = cmSh().getDataRange().getValues();
  const memos = mv.slice(1).filter(m => m[0] && m[2]).map(m => ({ r: Number(m[0]), side: String(m[1]), t: String(m[2]) }));
  return { chk: { secs, memos, a: dv[7][12], b: dv[7][23], all: dv[12][21], txt: { a: dv[4][12], b: dv[4][21], rel: dv[11][12], pair: dv[1][25] } } };
}
function chkWrite(d) {
  const sh = chkSh(); const cols = d.side === 'b' ? CHK_B : CHK_A; const r = Number(d.r);
  if (!CHK_ROWS.some(([a, b]) => r >= a && r <= b)) return;
  cols.forEach((c, i) => sh.getRange(r, c).setValue(i === Number(d.lv)));
}
function cmSh() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('체크메모');
  if (!sh) { sh = ss.insertSheet('체크메모'); sh.appendRow(['시트 줄', '누구(a=상혁,b=수연)', '메모', '쓴 때']); }
  return sh;
}
function authorizeChecklist() { chkRead(); }
