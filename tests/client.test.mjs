import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
import path from 'node:path';

import { PAGE, APP } from '../src/page.js';
const EDGE_TEST = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);

/* ------------------------------------------------------------------ */
/* Nạp phần JS chạy trên trình duyệt từ src/app.js vào sandbox vm.     */
/* ------------------------------------------------------------------ */

function makeEl() {
  return {
    style: {}, dataset: {}, children: [],
    value: '', textContent: '', hidden: false, checked: false, disabled: false,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    hasAttribute() { return false; }, appendChild(child) { this.children.push(child); return child; },
    remove() {}, focus() {}, select() {}, click() {},
    addEventListener() {}, removeEventListener() {},
    querySelector() { return null; }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
    dispatchEvent() { return true; }, scrollIntoView() {}
  };
}

function loadClient(extra = {}) {
  const code = APP;
  if (!code.includes('var doc = document;')) throw new Error('Không tìm thấy script chính trong src/app.js');

  let js = code
    .replace(/%%BOOT%%/g, 'null')
    .replace(/%%NEEDFETCH%%/g, 'false');

  const end = js.lastIndexOf('})();');
  if (end === -1) throw new Error('Không tìm thấy điểm kết thúc IIFE');
  js = js.slice(0, end) + `
globalThis.__test = {
  afterSaveDone: (typeof afterSaveDone === 'function' ? afterSaveDone : null), swipeDir: (typeof swipeDir === 'function' ? swipeDir : null), compactAvail: (typeof compactAvail === 'function' ? compactAvail : null), compactFitHeight: (typeof compactFitHeight === 'function' ? compactFitHeight : null), compactListHeight: (typeof compactListHeight === 'function' ? compactListHeight : null), compactWanted: (typeof compactWanted === 'function' ? compactWanted : null), compactSync: (typeof compactSync === 'function' ? compactSync : null), wholeWordMatch: (typeof wholeWordMatch === 'function' ? wholeWordMatch : null), sugWhole: (typeof sugWhole === 'function' ? sugWhole : null), sugListMaxHeight: (typeof sugListMaxHeight === 'function' ? sugListMaxHeight : null), sugReveal: (typeof sugReveal === 'function' ? sugReveal : null), matchProducts: (typeof matchProducts === 'function' ? matchProducts : null), focusNS: (typeof focusNS === 'function' ? focusNS : null), initFootBars: (typeof initFootBars === 'function' ? initFootBars : null), refocusSearch: (typeof refocusSearch === 'function' ? refocusSearch : null), onVvChange: (typeof onVvChange === 'function' ? onVvChange : null), addRetailToNote: (typeof addRetailToNote === 'function' ? addRetailToNote : null), 
  fmtQtyInt: (typeof fmtQtyInt === 'function' ? fmtQtyInt : null), fmtKgExact: (typeof fmtKgExact === 'function' ? fmtKgExact : null), kInput: (typeof kInput === 'function' ? kInput : null), fmtUnitPrice: (typeof fmtUnitPrice === 'function' ? fmtUnitPrice : null),
  fmtMoneyInt: (typeof fmtMoneyInt === 'function' ? fmtMoneyInt : null), fmtMoney: (typeof fmtMoney === 'function' ? fmtMoney : null), fmtNum: (typeof fmtNum === 'function' ? fmtNum : null), fmtQty: (typeof fmtQty === 'function' ? fmtQty : null), dec: (typeof dec === 'function' ? dec : null), num: (typeof num === 'function' ? num : null),
  pendEntryH: (typeof pendEntryH === 'function' ? pendEntryH : null), sanitize: (typeof sanitize === 'function' ? sanitize : null), parseBackup: (typeof parseBackup === 'function' ? parseBackup : null),
  reconcileList: (typeof reconcileList === 'function' ? reconcileList : null), findProduct: (typeof findProduct === 'function' ? findProduct : null), renderStats: (typeof renderStats === 'function' ? renderStats : null),
  loadPreset: (typeof loadPreset === 'function' ? loadPreset : null), remedyPresetPick: typeof remedyPresetPick === 'function' ? remedyPresetPick : null, recFix: (typeof recFix === 'function' ? recFix : null), resetDrafts: (typeof resetDrafts === 'function' ? resetDrafts : null), checkLimits: (typeof checkLimits === 'function' ? checkLimits : null),
  backupLastDate: (typeof backupLastDate === 'function' ? backupLastDate : null), commitRetailRow: (typeof commitRetailRow === 'function' ? commitRetailRow : null),
  commitRemedyRow: (typeof commitRemedyRow === 'function' ? commitRemedyRow : null), onSuggestKey: (typeof onSuggestKey === 'function' ? onSuggestKey : null),
  getRemedyItems: function(){ return remedyItems; },
  getRemedyEditIdx: function(){ return remedyEditIdx; }, getNoteEditIdx: function(){ return noteEditIdx; },
  presetFindOpen: presetFindOpen, presetFindKey: presetFindKey, closePreset: closePreset, pickPresetRow: pickPresetRow, renderRemedyNote: renderRemedyNote, getRemedyNotePage: function(){ return remedyNotePage; }, setRemedyNotePage: function(v){ remedyNotePage = v; },
  getRetailItems: function(){ return retailItems; },
  getNotePage: function(){ return notePage; }, setNotePage: function(v){ notePage = v; },
  getNhapList: function(){ return nhapList; },
  renderNhapList: renderNhapList, noteTo: noteTo, renderPresetList: renderPresetList, bindEvents: bindEvents, orderEmpty: orderEmpty, addOrderRow: addOrderRow, calcNhap: calcNhap, nhapPick: nhapPick,
  getTxEdit: function(){ return txEditCur; },
  getOrderCur: function(){ return orderCur; }, setOrderCur: function(v){ orderCur = v; },
  getNhapPid: function(){ return nhapPid; }, setNhapPid: function(v){ nhapPid = v; },
  setTxEdit: function(v){ txEditCur = v; },
  getInvFilter: function(){ return invFilter; }, setInvFilter: function(v){ invFilter = v; },
  getInvPage: function(){ return invPage; },
  setInvPage: function(v){ invPage = v; },
  renderPresetOptions: (typeof renderPresetOptions === 'function' ? renderPresetOptions : null),
  renderInventory: (typeof renderInventory === 'function' ? renderInventory : null),
  wrapRenderInventory: function(fn){ var orig = renderInventory; renderInventory = function(){ fn(); return orig.apply(this, arguments); }; },
  setDb: function(v){ db = v; },
  getDb: function(){ return db; },
  setDirty: function(v){ dirty = !!v; }, isPushing: function(){ return pushing; }, apiFetch: (typeof apiFetch === 'function' ? apiFetch : null),
  isDirty: function(){ return dirty; }, tsFromId: tsFromId, txStamp: txStamp, lastImport: lastImport, uid: uid,
  setBase: function(v){ cloudBase = num(v); },
  getBase: function(){ return cloudBase; },
  setBootLocalAt: function(v){ bootLocalAt = v; }, pushPendingNow: (typeof pushPendingNow === 'function' ? pushPendingNow : null),
  saveLocal: (typeof saveLocal === 'function' ? saveLocal : null), readDirty: (typeof readDirty === 'function' ? readDirty : null), readBase: (typeof readBase === 'function' ? readBase : null),
  computeStats: (typeof computeStats === 'function' ? computeStats : null), allocateRemedyProfitEvenly: (typeof allocateRemedyProfitEvenly === 'function' ? allocateRemedyProfitEvenly : null),
  balanceRemedyMoney: (typeof balanceRemedyMoney === 'function' ? balanceRemedyMoney : null), kToDong: (typeof kToDong === 'function' ? kToDong : null),
  applyRemedyBalance: (typeof applyRemedyBalance === 'function' ? applyRemedyBalance : null), scaledRemedyCost: (typeof scaledRemedyCost === 'function' ? scaledRemedyCost : null), remedyLineCost: (typeof remedyLineCost === 'function' ? remedyLineCost : null),
  backupBeforeRestore: (typeof backupBeforeRestore === 'function' ? backupBeforeRestore : null), downloadBackup: (typeof downloadBackup === 'function' ? downloadBackup : null),
  pushState: (typeof pushState === 'function' ? pushState : null), bootRec: (typeof bootRec === 'function' ? bootRec : null), pullState: (typeof pullState === 'function' ? pullState : null), mergeState: (typeof mergeState === 'function' ? mergeState : null), mergeConflict: (typeof mergeConflict === 'function' ? mergeConflict : null),
  setBaseSnap: function(str, u){ setBaseSnap(str, u); }, getBaseSnap: function(){ return baseSnap; },
  autoRefresh: (typeof autoRefresh === 'function' ? autoRefresh : null), busyEditing: (typeof busyEditing === 'function' ? busyEditing : null),
  setRetailItems: function(v){ retailItems = v; },
  setRemedyItems: function(v){ remedyItems = v; },
  setNhapList: function(v){ nhapList = v; },
  setActiveTag: function(tag){ doc.activeElement = tag ? { tagName: tag } : null; },
  setConflictOpen: function(v){ conflictOpen = !!v; },
  setSyncErrorShown: function(v){ syncErrorShown = !!v; },
  isSyncErrorShown: function(){ return syncErrorShown; },
  getSyncDetail: function(){ return syncDetail; },
  getQuotaNote: function(){ return quotaNote; },
  hasSyncRetry: function(){ return !!syncRetryTimer; },
  syncKick: (typeof syncKick === 'function' ? syncKick : null), beatCheck: (typeof beatCheck === 'function' ? beatCheck : null), abortStale: (typeof abortStale === 'function' ? abortStale : null),
  inflightCount: function(){ return typeof inflightReq !== 'undefined' ? inflightReq.length : -1; }, isPushing: function(){ return pushing; }, getSyncErrorShown: function(){ return syncErrorShown; },
  getSyncRetryMax: function(){ return SYNC_RETRY_MAX; }, setLastBeat: function(v){ lastBeat = v; },
  getSyncRetryDelay: function(){ return syncRetryDelay; },
  isSyncRejected: function(){ return syncRejected; },
  setSyncRejected: function(v){ syncRejected = !!v; },
  setSyncDetail: function(v){ syncDetail = String(v || ''); },
  setDirtySince: function(v){ dirtySince = num(v); },
  isAuthLost: function(){ return authLost; },
  setAuthLost: function(v){ authLost = !!v; }, setRefreshing: function(v){ refreshing = !!v; },
  renderSyncBadge: (typeof renderSyncBadge === 'function' ? renderSyncBadge : null),
  discardUnsynced: (typeof discardUnsynced === 'function' ? discardUnsynced : null), restoreFromFile: (typeof restoreFromFile === 'function' ? restoreFromFile : null),
  readLocal: (typeof readLocal === 'function' ? readLocal : null),
  saveNhap: (typeof saveNhap === 'function' ? saveNhap : null), saveRetail: (typeof saveRetail === 'function' ? saveRetail : null), saveRemedy: (typeof saveRemedy === 'function' ? saveRemedy : null),
  openTxEdit: (typeof openTxEdit === 'function' ? openTxEdit : null), saveTxEdit: (typeof saveTxEdit === 'function' ? saveTxEdit : null), delTx: (typeof delTx === 'function' ? delTx : null),
  rowMenu: (typeof rowMenu === 'function' ? rowMenu : null), closeRowMenu: (typeof closeRowMenu === 'function' ? closeRowMenu : null),
  getStockWarnText: function(){ return stockWarnText; },
  todayISO: (typeof todayISO === 'function' ? todayISO : null), thisYear: (typeof thisYear === 'function' ? thisYear : null),
setDateInput: (typeof setDateInput === 'function' ? setDateInput : null),
  bindMonthInput: (typeof bindMonthInput === 'function' ? bindMonthInput : null), 
  refreshAutoDates: (typeof refreshAutoDates === 'function' ? refreshAutoDates : null), 
  setUnread: function(u){ unread = u; }, getUnread: function(){ return unread; }, renderUnread: renderUnread, markRead: markRead, unreadAll: unreadAll, refreshUnread: refreshUnread,
  setActiveId: function(id){ doc.activeElement = id ? $('#' + id) : null; },
  initDates: function(){ var t = todayISO(); setDateInput('retailDate', t); setDateInput('remedyDate', t); },
  latestImportMap: (typeof latestImportMap === 'function' ? latestImportMap : null), importParen: (typeof importParen === 'function' ? importParen : null), costParen: (typeof costParen === 'function' ? costParen : null),
  TET: (typeof TET !== 'undefined' ? TET : null), lunarStart: (typeof lunarStart === 'function' ? lunarStart : null), bookStart: (typeof bookStart === 'function' ? bookStart : null), statTxs: (typeof statTxs === 'function' ? statTxs : null), closeYearOf: (typeof closeYearOf === 'function' ? closeYearOf : null),
  touch: (typeof touch === 'function' ? touch : null), isRetailName: (typeof isRetailName === 'function' ? isRetailName : null), capWords: (typeof capWords === 'function' ? capWords : null), closePreview: (typeof closePreview === 'function' ? closePreview : null), savePreset: (typeof savePreset === 'function' ? savePreset : null),
  loadArchives: (typeof loadArchives === 'function' ? loadArchives : null), renderClosePreview: (typeof renderClosePreview === 'function' ? renderClosePreview : null), closeRun: (typeof closeRun === 'function' ? closeRun : null), setClosePv: function(v){ closePv = v; },
  historyData: (typeof historyData === 'function' ? historyData : null), renderHistory: (typeof renderHistory === 'function' ? renderHistory : null), renderNote: (typeof renderNote === 'function' ? renderNote : null), qtyHintCandidates: (typeof qtyHintCandidates === 'function' ? qtyHintCandidates : null), qtyHintPlacement: (typeof qtyHintPlacement === 'function' ? qtyHintPlacement : null), qtyHintText: (typeof qtyHintText === 'function' ? qtyHintText : null), attachQtyHint: (typeof attachQtyHint === 'function' ? attachQtyHint : null), refreshAllQtyHints: (typeof refreshAllQtyHints === 'function' ? refreshAllQtyHints : null),
  setImpPage: function(v){ impPage = v; }, getImpPage: function(){ return impPage; },
  setExpPage: function(v){ expPage = v; }, getExpPage: function(){ return expPage; },
  normSearch: (typeof normSearch === 'function' ? normSearch : null),
  handleAction: (typeof handleAction === 'function' ? handleAction : null), toast: (typeof toast === 'function' ? toast : null), vvTopPx: (typeof vvTopPx === 'function' ? vvTopPx : null), logoTapsHit: (typeof logoTapsHit === 'function' ? logoTapsHit : null), brandTap: (typeof brandTap === 'function' ? brandTap : null), calcRemedyTyping: (typeof calcRemedyTyping === 'function' ? calcRemedyTyping : null), kbDebugOn: (typeof kbDebugOn === 'function' ? kbDebugOn : null), renderNote: (typeof renderNote === 'function' ? renderNote : null), chartDefaultMonth: (typeof chartDefaultMonth === 'function' ? chartDefaultMonth : null), renderChart: (typeof renderChart === 'function' ? renderChart : null), onChartClick: (typeof onChartClick === 'function' ? onChartClick : null), getChartSel: function(){ return chartSel; }, chartYears: (typeof chartYears === 'function' ? chartYears : null), chartDefIdx: (typeof chartDefIdx === 'function' ? chartDefIdx : null), chartKeyStep: (typeof chartKeyStep === 'function' ? chartKeyStep : null), chartKey: (typeof chartKey === 'function' ? chartKey : null), chartBuckets: (typeof chartBuckets === 'function' ? chartBuckets : null), chartTicks: (typeof chartTicks === 'function' ? chartTicks : null), chartYearBw: (typeof chartYearBw === 'function' ? chartYearBw : null), chartLabelStep: (typeof chartLabelStep === 'function' ? chartLabelStep : null), chartLabelPlan: (typeof chartLabelPlan === 'function' ? chartLabelPlan : null), chartYearStep: (typeof chartYearStep === 'function' ? chartYearStep : null), chartYearGo: (typeof chartYearGo === 'function' ? chartYearGo : null), getChartYr: function(){ return chartYr; }, chartDaysIn: (typeof chartDaysIn === 'function' ? chartDaysIn : null), chartMonthStep: (typeof chartMonthStep === 'function' ? chartMonthStep : null), chartDayTotals: (typeof chartDayTotals === 'function' ? chartDayTotals : null), chartModeSet: (typeof chartModeSet === 'function' ? chartModeSet : null), chartWideW: (typeof chartWideW === 'function' ? chartWideW : null), chartScrollLeft: (typeof chartScrollLeft === 'function' ? chartScrollLeft : null), getChartDay: function(){ return [chartMode, chartDy, chartDm]; }, setChartDay: function(y, m){ chartDy = y; chartDm = m; }, noteSyncFailure: (typeof noteSyncFailure === 'function' ? noteSyncFailure : null), renderSyncLine: (typeof renderSyncLine === 'function' ? renderSyncLine : null), setLastSyncOk: function(v){ lastSyncOk = v; }, setLastFresh: function(v){ lastFresh = v; }, getLastFresh: function(){ return lastFresh; }, nowMs: function(){ return Date.now(); }, freshThen: (typeof freshThen === 'function' ? freshThen : null), takeServer: (typeof takeServer === 'function' ? takeServer : null), setTxEditCur: function(v){ txEditCur = v; }, setChartYr: function(v){ chartYr = v; }, chartData: (typeof chartData === 'function' ? chartData : null), onChartMove: (typeof onChartMove === 'function' ? onChartMove : null), setChartSel: function(v){ chartSel = v; }, addNhapItem: (typeof addNhapItem === 'function' ? addNhapItem : null), addRemedyToNote: (typeof addRemedyToNote === 'function' ? addRemedyToNote : null), delOrder: (typeof delOrder === 'function' ? delOrder : null), openOrder: (typeof openOrder === 'function' ? openOrder : null), pickSuggest: (typeof pickSuggest === 'function' ? pickSuggest : null),
  scheduleSyncRetry: (typeof scheduleSyncRetry === 'function' ? scheduleSyncRetry : null), noteSave: (typeof noteSave === 'function' ? noteSave : null), remedyNoteSave: (typeof remedyNoteSave === 'function' ? remedyNoteSave : null),
  savePreset: (typeof savePreset === 'function' ? savePreset : null), saveEdit: (typeof saveEdit === 'function' ? saveEdit : null), remedyPresetPick: (typeof remedyPresetPick === 'function' ? remedyPresetPick : null), remedySavePresetClick: (typeof remedySavePresetClick === 'function' ? remedySavePresetClick : null), remedyNameShow: (typeof remedyNameShow === 'function' ? remedyNameShow : null),
  setNoteEditIdx: function(v){ noteEditIdx = v; }, setRemedyEditIdx: function(v){ remedyEditIdx = v; },
  getRetailItems: function(){ return retailItems; }, getRemedyItems: function(){ return remedyItems; },
  isStandaloneMode: (typeof isStandaloneMode === 'function' ? isStandaloneMode : null), renderReloadBtn: (typeof renderReloadBtn === 'function' ? renderReloadBtn : null), phoneTop: (typeof phoneTop === 'function' ? phoneTop : null), reloadAppClick: (typeof reloadAppClick === 'function' ? reloadAppClick : null), bakView: (typeof bakView === 'function' ? bakView : null), getRemedyNotePage: function(){ return remedyNotePage; }, setRemedyNotePage: function(v){ remedyNotePage = v; }, getPresetPage: function(){ return presetPage; }, setPresetPage: function(v){ presetPage = v; },
  loadBakList: (typeof loadBakList === 'function' ? loadBakList : null), bakSizeText: (typeof bakSizeText === 'function' ? bakSizeText : null),
  recFixAll: (typeof recFixAll === 'function' ? recFixAll : null), initTabs: (typeof initTabs === 'function' ? initTabs : null),
  delProduct: delProduct, getBackupParseError: function(){ return backupParseError; }, isServerRejected: function(){ return serverRejected; }, loadLocalBundle: loadLocalBundle, setQuotaNote: function(v){ quotaNote = v; }, setIdbLost: function(v){ idbLost = v; }, saveLocalLS: saveLocalLS, getIdbMode: function(){ return idbMode; }, getIdbChain: function(){ return idbChain; }, saveLocalFn: saveLocal
};
})();`;
  const store = new Map();
  const localStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); },
    clear() { store.clear(); }
  };
  const document = {
    readyState: 'loading',
    documentElement: makeEl(),
    body: makeEl(),
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return makeEl(); },
    createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const sandbox = {
    console, Intl, Date, Math, JSON, Number, String, Array, Object,
    parseFloat, isFinite, NaN, Infinity, Map, Set, Promise, AbortController,
    setTimeout() { return 0; }, clearTimeout() {},
    localStorage, document,
    navigator: {}, location: { href: 'https://example.test/' },
    crypto: { randomUUID: () => '00000000-0000-4000-8000-' + String(Math.random()).slice(2, 14) },
    confirm: () => true, alert() {},
    addEventListener() {}, removeEventListener() {},
    innerWidth: 1024, innerHeight: 768, scrollY: 0, scrollX: 0, devicePixelRatio: 1,
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
    getComputedStyle() { return { getPropertyValue() { return ''; } }; },
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
    Blob: class {}, FileReader: class {}, MouseEvent: class {}, TextEncoder,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
  Object.defineProperties(sandbox, Object.getOwnPropertyDescriptors(extra));
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(js, sandbox, { filename: 'worker-client.js' });
  return sandbox.__test;
}

const app = loadClient();

test('src/page.js giữ placeholder SSR cần thiết của trang', () => {
  assert.ok(PAGE.includes('<script>'), 'không còn nonce (CSP dùng unsafe-inline)');
  assert.ok(!PAGE.includes('nonce='), 'đã gỡ nonce');
  assert.ok(!PAGE.includes('%%NONCE%%'), 'đã gỡ placeholder nonce');
  assert.ok(PAGE.includes('window.__DB__=%%BOOT%%;'));
  assert.ok(PAGE.includes('window.__NEED_FETCH__=%%NEEDFETCH%%;'));
  assert.ok(PAGE.trimEnd().endsWith('</html>'));
});

/* ------------------------------------------------------------------ */
/* Hàm thuần: tiền, số lượng, chuẩn hoá dữ liệu                        */
/* ------------------------------------------------------------------ */

test('src/page.js giới hạn maxlength 200 cho tên vị thuốc và tên đơn', () => {
  assert.match(PAGE, /id="nhapSearch"[^>]*maxlength="200"/);
  assert.match(PAGE, /id="editName"[^>]*maxlength="200"/);
  assert.match(PAGE, /id="remedyName"[^>]*maxlength="200"/);
});

test('fmtMoney hiện nghìn đồng và giữ tới từng đồng', () => {
  assert.equal(app.fmtMoney(0), '0');
  assert.equal(app.fmtMoney(135000), '135');
  assert.equal(app.fmtMoney(13500), '13,5');
  assert.equal(app.fmtMoney(400), '0,4');
  assert.equal(app.fmtMoney(1000000), '1.000');
  assert.equal(app.fmtMoney(15088170), '15.088,17');
  assert.equal(app.fmtMoney(-2500), '-2,5');
  assert.equal(app.kToDong(13.5), 13500);
  assert.equal(app.fmtNum(0.1 + 0.2), '0,3');
});

test('fmtQty đổi kg → lạng → g', () => {
  assert.equal(app.fmtQty(0), '0g');
  assert.equal(app.fmtQty(0.2), '2 lạng');
  assert.equal(app.fmtQty(0.005), '5 g');
  assert.equal(app.fmtQty(1.5), '1,5 kg');
});

test('sanitize loại bản ghi trùng id/tên để không làm hỏng batch ghi', () => {
  const out = app.sanitize({
    products: [
      { id: 'p1', name: 'A Giao', stock: 1, costPrice: 10 },
      { id: 'p2', name: 'a giao', stock: 2, costPrice: 20 },
      { id: 'p1', name: 'Khác', stock: 3, costPrice: 30 }
    ],
    transactions: [
      { id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 1, price: 10, total: 10 },
      { id: 't1', date: '2026-01-02', type: 'BAN', productId: 'p1', qty: 1, price: 10, total: 10 }
    ],
    prescriptions: [
      { id: 'r1', name: 'Đơn A', items: [{ productId: 'p1', grams: 5 }, { productId: 'p1', grams: 6 }] },
      { id: 'r2', name: 'Đơn A', items: [{ productId: 'p1', grams: 7 }] },
      { id: 'r3', name: 'đơn a', items: [{ productId: 'p1', grams: 8 }] }
    ]
  });
  assert.equal(out.products.length, 1);
  assert.equal(out.products[0].id, 'p1');
  assert.equal(out.transactions.length, 1);
  /* 2.38.32: tên đơn so bằng cùng khóa chuẩn hóa với tên vị thuốc ("Đơn A" = "đơn a"): chỉ giữ đơn đầu. */
  assert.equal(out.prescriptions.length, 1);
  assert.equal(out.prescriptions[0].items.length, 1);
});

test('parseBackup chỉ nhận file đủ 3 bảng và số liệu hợp lệ', () => {
  const valid = {
    app: 'quan-ly-kho', version: 1,
    data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 2 }], transactions: [], prescriptions: [] }
  };
  assert.ok(app.parseBackup(JSON.stringify(valid)));

  assert.equal(app.parseBackup(JSON.stringify({ data: { moneyUnit: 'dong', products: [] } })), null);
  assert.equal(app.parseBackup(JSON.stringify({ data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [] }, app: 'khac' })), null);

  const negativeStock = structuredClone(valid);
  negativeStock.data.products[0].stock = -1;
  assert.equal(app.parseBackup(JSON.stringify(negativeStock)), null);

  const negativeMoney = structuredClone(valid);
  negativeMoney.data.transactions.push({ id: 't1', date: '2026-01-01', type: 'BAN', productId: 'p1', qty: 1, price: -1, total: -1 });
  assert.equal(app.parseBackup(JSON.stringify(negativeMoney)), null);

  const badDate = structuredClone(valid);
  badDate.data.transactions.push({ id: 't1', date: '01/01/2026', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 1 });
  assert.equal(app.parseBackup(JSON.stringify(badDate)), null);
});

/* ------------------------------------------------------------------ */
/* Nghiệp vụ kho: đối chiếu, giá vốn, gộp đơn                          */
/* ------------------------------------------------------------------ */

test('computeStats tính đúng doanh thu và lãi ngày/tháng/năm', () => {
  const products = [
    { id: 'p1', name: 'A', stock: 10, costPrice: 100 },
    { id: 'p2', name: 'B', stock: 2, costPrice: 50 }
  ];
  const txs = [
    { id: 't1', date: '2026-03-15', type: 'BAN', productId: 'p1', qty: 2, total: 1000, cost: 300 },
    { id: 't2', date: '2026-03-02', type: 'BAN', productId: 'p2', qty: 1, total: 200 },
    { id: 't3', date: '2026-03-01', type: 'NHAP', productId: 'p1', qty: 5, total: 500 },
    { id: 't4', date: '2025-12-31', type: 'BAN', productId: 'p1', qty: 1, total: 100, cost: 40 },
    { id: 't5', date: '2026-03-15', type: 'BAN', productId: 'x', qty: 1, total: 50 }
  ];
  const s = app.computeStats(txs, products, '2026-03-15');
  assert.equal(s.dExp, 1050);      // t1 + t5
  assert.equal(s.dCogs, 300);      // t5 không có giá vốn và không có sản phẩm → 0
  assert.equal(s.mImp, 500);       // chỉ NHAP trong tháng
  assert.equal(s.mExp, 1250);
  assert.equal(s.mCogs, 350);      // 300 + 50 (fallback p2) + 0
  assert.equal(s.yExp, 1250);
  assert.equal(s.profitDay, 750);
  assert.equal(s.profitMonth, 900);
  assert.equal(s.stock, 12);

  const loss = app.computeStats(
    [{ date: '2026-03-15', type: 'BAN', productId: 'p1', qty: 1, total: 10, cost: 20 }],
    products, '2026-03-15'
  );
  assert.equal(loss.profitDay, -10);
  assert.equal(loss.profitMonth, -10);
});

test('reconcileList tính đúng chênh lệch và phát hiện tồn lịch sử âm', () => {
  app.setDb({
    products: [
      { id: 'p1', name: 'A', stock: 1, costPrice: 0 },
      { id: 'p2', name: 'B', stock: 5, costPrice: 0 }
    ],
    transactions: [
      { id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 10, price: 1, total: 10 },
      { id: 't2', date: '2026-01-02', type: 'BAN', productId: 'p1', qty: 18, price: 1, total: 18 },
      { id: 't3', date: '2026-01-01', type: 'NHAP', productId: 'p2', qty: 5, price: 1, total: 5 }
    ],
    prescriptions: [], updatedAt: 0
  });
  const list = app.reconcileList();
  const p1 = list.find(r => r.id === 'p1');
  assert.ok(p1);
  assert.equal(p1.calc, -8);
  assert.equal(p1.diff, 9);
  assert.equal(list.find(r => r.id === 'p2'), undefined);
});

test('allocateRemedyProfitEvenly: vốn cộng lãi chia đều, dòng cuối nhận phần dư', () => {
  const sale = app.allocateRemedyProfitEvenly(200, [{ cost: 1 }, { cost: 3 }, { cost: 6 }]);
  assert.deepEqual(sale, [64, 66, 70]);
  assert.equal(sale.reduce((a, b) => a + b, 0), 200);

  assert.deepEqual(app.allocateRemedyProfitEvenly(100, [{ cost: 40 }]), [100]);
  assert.deepEqual(app.allocateRemedyProfitEvenly(10, [{ cost: 4 }, { cost: 6 }]), [4, 6]);
  assert.deepEqual(app.allocateRemedyProfitEvenly(10, [{ cost: 0 }, { cost: 0 }, { cost: 0 }]), [3, 3, 4]);
  assert.deepEqual(app.allocateRemedyProfitEvenly(42.6, [{ cost: 10 }, { cost: 20 }]), [16, 27]);
});

test('balanceRemedyMoney giữ vốn từng vị theo đồng, chỉ chia phần lãi', () => {
  const tiny = app.balanceRemedyMoney(100000, [{ exactCost: 400 }, { exactCost: 400 }, { exactCost: 400 }]);
  assert.deepEqual(tiny.map(row => row.cost), [400, 400, 400]);
  assert.equal(tiny.reduce((a, b) => a + b.total, 0), 100000);

  const many = app.balanceRemedyMoney(50000, Array.from({ length: 10 }, () => ({ exactCost: 400 })));
  assert.deepEqual(many.map(row => row.cost), Array.from({ length: 10 }, () => 400));
  assert.equal(many.reduce((a, b) => a + b.total, 0), 50000);

  const even = app.balanceRemedyMoney(200000, [{ exactCost: 1000 }, { exactCost: 3000 }, { exactCost: 6000 }]);
  assert.deepEqual(even.map(row => row.cost), [1000, 3000, 6000]);
  assert.equal(even.reduce((a, b) => a + b.total, 0), 200000);
  assert.equal(even[2].total - even[2].cost, 200000 - 10000 - (even[0].total - even[0].cost) - (even[1].total - even[1].cost));

  assert.equal(app.balanceRemedyMoney(5000, [{ exactCost: 10000 }]), null);
});

test('applyRemedyBalance giữ vốn lịch sử, không tính lại theo giá nhập hiện tại', () => {
  /* Bán lúc A=100k/kg, B=200k/kg, C=50k/kg; sau đó giá nhập A tăng lên 160k/kg. */
  app.setDb({
    products: [
      { id: 'A', name: 'A', stock: 5, costPrice: 160 },
      { id: 'B', name: 'B', stock: 5, costPrice: 200 },
      { id: 'C', name: 'C', stock: 5, costPrice: 50 }
    ],
    transactions: [], prescriptions: [], updatedAt: 0
  });
  const lines = [
    { id: 'a', productId: 'A', qty: 0.04, cost: 4, total: 40, price: 1000, unitPrice: 60 },
    { id: 'b', productId: 'B', qty: 0.02, cost: 4, total: 40, price: 2000, unitPrice: 60 },
    { id: 'c', productId: 'C', qty: 0.06, cost: 3, total: 40, price: 667, unitPrice: 60 }
  ];
  /* Xóa vị C: khách vẫn trả 120, vốn A và B phải giữ 4 và 4 (không thành 6 vì giá nhập mới). */
  const rest = lines.slice(0, 2);
  assert.equal(app.applyRemedyBalance(rest, 120), true);
  assert.deepEqual(rest.map(x => x.cost), [4, 4]);
  assert.deepEqual(rest.map(x => x.total), [60, 60]);
  assert.equal(rest.reduce((a, x) => a + x.total, 0), 120);
});

test('applyRemedyBalance trả false và không đổi gì khi giá bán thấp hơn vốn', () => {
  app.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 0 });
  const lines = [
    { id: 'a', productId: 'X', qty: 1, cost: 30, total: 40, price: 40, unitPrice: 50 },
    { id: 'b', productId: 'Y', qty: 1, cost: 30, total: 40, price: 40, unitPrice: 50 }
  ];
  const before = JSON.stringify(lines);
  assert.equal(app.applyRemedyBalance(lines, 50), false);
  assert.equal(JSON.stringify(lines), before);
});

test('dòng chưa có cost (dữ liệu cũ) mới fallback giá nhập hiện tại', () => {
  app.setDb({
    products: [{ id: 'L', name: 'L', stock: 5, costPrice: 200 }],
    transactions: [], prescriptions: [], updatedAt: 0
  });
  assert.equal(app.remedyLineCost({ productId: 'L', qty: 0.02 }), 4);
  assert.equal(app.remedyLineCost({ productId: 'L', qty: 0.02, cost: 0 }), 0);
});

test('scaledRemedyCost co giãn theo vốn lịch sử của chính dòng, không theo giá hiện tại', () => {
  app.setDb({
    products: [{ id: 'A', name: 'A', stock: 5, costPrice: 160 }],
    transactions: [], prescriptions: [], updatedAt: 0
  });
  /* Vốn cũ 4 cho 0,04 kg → 0,06 kg phải là 6 (giá lúc bán 100k/kg), không phải 10 (giá 160k/kg). */
  assert.equal(app.scaledRemedyCost({ productId: 'A', qty: 0.06 }, 0.04, 4), 6);
  /* Không có vốn cũ thì mới dùng giá nhập hiện tại. */
  assert.equal(app.scaledRemedyCost({ productId: 'A', qty: 0.05 }, 0.04, null), 8);
  /* 2.37.1: vốn 0 là vốn thật, co giãn vẫn 0 (không lấy giá nhập hiện tại 160k/kg). */
  assert.equal(app.scaledRemedyCost({ productId: 'A', qty: 0.2 }, 0.1, 0), 0);
  assert.equal(app.scaledRemedyCost({ productId: 'A', qty: 0.2 }, 0, 0), 32, 'qty cũ 0: fallback giá hiện tại');
});

/* ------------------------------------------------------------------ */
/* Trạng thái đồng bộ local                                            */
/* ------------------------------------------------------------------ */

test('saveLocal lưu đúng cờ dirty và mốc cloud base', () => {
  app.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  app.setDirty(false);
  app.setBase(123);
  app.saveLocal();
  assert.equal(app.readDirty(), false);
  assert.equal(app.readBase(), 123);

  app.setDirty(true);
  app.saveLocal();
  assert.equal(app.readDirty(), true);
});

test('saveLocal báo một lần khi hết quota', () => {
  const localStorage = {
    getItem() { return null; },
    setItem() {
      const e = new Error('full');
      e.name = 'QuotaExceededError';
      throw e;
    },
    removeItem() {},
    clear() {}
  };
  const client = loadClient({ localStorage });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.saveLocal();
  client.saveLocal();
  assert.match(client.getQuotaNote(), /Bộ nhớ trình duyệt đầy/);
});

test('pushState thất bại giữ đủ details và chỉ xóa lỗi khi lưu thành công', async () => {
  let mode = 'fail';
  const fetchStub = async () => ({
    json: async () => mode === 'fail'
      ? { success: false, error: 'Dữ liệu không hợp lệ', details: ['trùng tên A', 'trùng tên B'] }
      : { success: true, updatedAt: 9 }
  });
  const client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  assert.equal(await client.pushState(false, false), false);
  assert.equal(client.isSyncErrorShown(), true);
  assert.match(client.getSyncDetail(), /trùng tên A/);
  assert.match(client.getSyncDetail(), /trùng tên B/);
  assert.equal(await client.pushState(false, false), false);
  assert.equal(client.isSyncErrorShown(), true);
  mode = 'ok';
  assert.equal(await client.pushState(true, false), true);
  assert.equal(client.isSyncErrorShown(), false);
  assert.equal(client.getSyncDetail(), '');
});

test('pushState 400 và 428 hiện details, không hẹn gửi lại', async () => {
  for (const status of [400, 428]) {
    const fetchStub = async () => ({
      status,
      json: async () => ({ success: false, error: 'Từ chối ' + status, details: ['dòng A', 'dòng B'] })
    });
    const client = loadClient({
      fetch: fetchStub,
      setTimeout(fn, ms) { return ms || 1; },
      clearTimeout() {}
    });
    client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
    client.setBase(1);
    assert.equal(await client.pushState(false, false), false);
    assert.match(client.getSyncDetail(), /dòng A/);
    assert.match(client.getSyncDetail(), /dòng B/);
    assert.equal(client.hasSyncRetry(), false);
    assert.equal(client.isSyncRejected(), true);
  }
});

test('2.15.16 pushState 400/428 toast lỗi đúng một lần với d.error rút gọn; 401/409 không toast kiểu này', async () => {
  const run = async (status, error) => {
    const { doc } = toastDoc(false);
    let writes = [];
    const mEl = doc.querySelector('#toastMsg');
    Object.defineProperty(mEl, 'textContent', { get() { return writes[writes.length - 1] || ''; }, set(v) { writes.push(v); } });
    const client = loadClient({
      document: doc,
      fetch: async () => ({ status, json: async () => ({ success: false, error }) }),
      setTimeout() { return 0; }, clearTimeout() {}
    });
    client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
    client.setBase(1);
    await client.pushState(false, false);
    return writes;
  };
  for (const status of [400, 428]) {
    const w = await run(status, 'Lý do ' + status);
    assert.equal(w.length, 1);
    assert.match(w[0], /Chưa lưu được: Lý do /);
    assert.ok(w[0].includes('Lý do ' + status));
  }
  const long = await run(400, 'x'.repeat(500));
  assert.equal(long.length, 1);
  assert.ok(long[0].length < 160);
  assert.equal((await run(401, 'Thiết bị chưa được duyệt')).filter(t => /Chưa lưu được:/.test(t)).length, 0);
  assert.equal((await run(409, 'x')).filter(t => /Chưa lưu được:/.test(t)).length, 0);
});

test('2.40.7 409 thật lặp mãi: gộp tối đa 3 lần rồi hẹn gửi lại; không hỏi, không X-Force, không đánh dấu từ chối', async () => {
  let confirms = 0, puts = 0, force = 0;
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') {
      puts++; if (opts.headers['X-Force']) force++;
      return { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 50 }) };
    }
    return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 50 } }) };
  };
  const client = loadClient({ fetch: fetchStub, confirm() { confirms++; return true; }, setTimeout(fn, ms) { return ms || 1; }, clearTimeout() {} });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  await client.pushState(false, false);
  assert.equal(confirms, 0);
  assert.equal(puts, 4, '1 lần gửi + 3 lần gộp-gửi lại');
  assert.equal(force, 0);
  assert.equal(client.hasSyncRetry(), true, 'quá 3 lần thì hẹn thử lại, không đè');
  assert.equal(client.isSyncRejected(), false);
});
test('W3 pushState gửi X-Op-Id, giữ nguyên khi thử lại cùng snapshot, đổi sau khi thành công và khi nội dung đổi', async () => {
  const ops = [];
  let n = 0;
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') {
      ops.push(opts.headers['X-Op-Id']);
      n++;
      if (n === 1) return { status: 500, json: async () => ({ success: false }) };
      return { status: 200, json: async () => ({ success: true, updatedAt: 100 + n }) };
    }
    return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' } }) };
  };
  const client = loadClient({ fetch: fetchStub, setTimeout(fn, ms) { return ms || 1; }, clearTimeout() {} });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  await client.pushState(false, false);   // 500
  await client.pushState(false, false);   // thử lại, thành công
  assert.match(ops[0], /^OP_[A-Za-z0-9_-]+$/);
  assert.equal(ops[0], ops[1]);
  await client.pushState(false, false);   // CÙNG nội dung sau thành công: opId mới
  assert.notEqual(ops[2], ops[1]);
  client.setDb({ products: [{ id: 'X', name: 'x', stock: 2, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 });
  await client.pushState(false, false);
  assert.notEqual(ops[3], ops[2]);
});

/* ===== 2.40.6 (việc AU): 409 giả khi làm tuần tự ===== */
/* Hub giả cùng luật server.js: X-Op-Id trùng lần ghi cuối → success; base cũ → 409 kèm ops (op ghi sau base) + opsComplete; nhật ký mọi lần ghi. */
function fakeHub() {
  const hub = { state: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [] }, updatedAt: 10, lastOp: null, log: [{ at: 10, op: null }], puts: [] };
  hub.fetchFor = (o2 = {}) => async (url, opts = {}) => {
    const m = opts.method || 'GET';
    if (String(url).startsWith('/api/unread')) return { status: 200, json: async () => ({ success: true, data: { BAN: [], NHAP: [] } }) };
    if (m === 'GET') return { status: 200, json: async () => ({ success: true, data: JSON.parse(JSON.stringify({ ...hub.state, updatedAt: hub.updatedAt })) }) };
    const h = opts.headers, op = h['X-Op-Id'], base = Number(h['X-Base-Updated']);
    hub.puts.push({ op, base, force: h['X-Force'] === '1' });
    let res;
    if (hub.lastOp && hub.lastOp.id === op) res = { status: 200, d: { success: true, updatedAt: hub.lastOp.at } };
    else if (h['X-Force'] !== '1' && hub.updatedAt > base) {
      res = { status: 409, d: { success: false, conflict: true, updatedAt: hub.updatedAt, ops: hub.log.filter(x => x.at > base).map(x => x.op), opsComplete: hub.log.some(x => x.at <= base) } };
    } else {
      const body = JSON.parse(opts.body); delete body.updatedAt;
      const now = hub.updatedAt + 1;
      hub.state = body; hub.updatedAt = now; hub.lastOp = { id: op, at: now }; hub.log.push({ at: now, op });
      res = { status: 200, d: { success: true, updatedAt: now } };
    }
    if (o2.lose && o2.lose()) throw new TypeError('Load failed'); /* hub ĐÃ ghi, máy mất phản hồi (iPhone khóa máy) */
    return { status: res.status, json: async () => res.d };
  };
  return hub;
}
function auDevice(hub, extra = {}) {
  let lose = false, confirms = 0;
  const c = loadClient({ fetch: hub.fetchFor({ lose: () => lose }), confirm() { confirms++; return true; }, setTimeout() { return 1; }, clearTimeout() {}, ...extra });
  c.setDb({ moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: hub.updatedAt });
  c.setBase(hub.updatedAt);
  return { c, setLose(v) { lose = v; }, confirms: () => confirms };
}
const auProd = (id, name) => ({ id, name, stock: 1, costPrice: 1000 });
const auWith = (c, prods) => { const d = c.getDb(); c.setDb({ ...d, products: prods }); };

test('2.40.6 AU H1: PUT đã ghi nhưng mất phản hồi, lưu tiếp trên CÙNG máy → không hộp 409, tự gửi lại với base mới', async () => {
  const hub = fakeHub();
  const ip = auDevice(hub);
  ip.setLose(true);
  auWith(ip.c, [auProd('A', 'Vị A')]);
  assert.equal(await ip.c.pushState(false, false), false);   // hub đã ghi, máy không biết
  assert.equal(hub.updatedAt, 11);
  ip.setLose(false);
  auWith(ip.c, [auProd('A', 'Vị A'), auProd('B', 'Vị B')]);    // đơn thứ hai (nội dung khác → opId mới)
  assert.equal(await ip.c.pushState(false, false), true);
  assert.equal(ip.confirms(), 0, 'không hỏi xung đột');
  assert.ok(hub.puts.every(p => !p.force), 'không X-Force');
  assert.deepEqual(hub.state.products.map(p => p.id), ['A', 'B']);
  assert.equal(ip.c.getBase(), hub.updatedAt);
  assert.equal(ip.c.isDirty(), false);
});

test('2.40.6 AU H1/H3: iPhone khóa máy sau khi lưu (mất phản hồi), Tauri ghi tiếp, iPhone mở lại gửi lại → lấy bản hub, KHÔNG đè Tauri', async () => {
  const hub = fakeHub();
  const ip = auDevice(hub), ta = auDevice(hub);
  ip.setLose(true);
  auWith(ip.c, [auProd('A', 'Vị A')]);
  await ip.c.pushState(false, false);                          // tới hub, mất phản hồi; iPhone vẫn dirty
  assert.equal(ip.c.isDirty(), true);
  await ta.c.pullState(false);                                  // Tauri tải bản có Vị A rồi nhập thêm
  auWith(ta.c, [auProd('A', 'Vị A'), auProd('T', 'Vị Tauri')]);
  assert.equal(await ta.c.pushState(false, false), true);
  ip.setLose(false);
  await ip.c.pushState(false, false);                          // iPhone mở lại: gửi lại cùng nội dung
  assert.equal(ip.confirms(), 0, 'không hỏi xung đột');
  assert.ok(hub.puts.every(p => !p.force), 'không X-Force');
  assert.deepEqual(hub.state.products.map(p => p.id), ['A', 'T'], 'thay đổi của Tauri còn nguyên');
  assert.deepEqual(Array.from(ip.c.getDb().products, p => p.id), ['A', 'T'], 'iPhone nhận bản hub');
  assert.equal(ip.c.isDirty(), false);
  assert.equal(ip.c.getBase(), hub.updatedAt);
});

test('2.40.6 AU / 2.40.7: xung đột THẬT (máy khác ghi, máy này có thay đổi chưa tới hub) → gộp, không hỏi, không đè; nhật ký không phủ tới base cũng gộp', async () => {
  const hub = fakeHub();
  const ip = auDevice(hub), ta = auDevice(hub);
  auWith(ta.c, [auProd('T', 'Vị Tauri')]);
  await ta.c.pushState(false, false);
  auWith(ip.c, [auProd('I', 'Vị iPhone')]);
  await ip.c.pushState(false, false);
  assert.equal(ip.confirms(), 0);
  assert.deepEqual(hub.state.products.map(p => p.id).sort(), ['I', 'T'], 'giữ cả hai máy');
  assert.ok(hub.puts.every(p => !p.force));
  const hub2 = fakeHub();
  const me = auDevice(hub2);
  me.setLose(true); auWith(me.c, [auProd('A', 'A')]); await me.c.pushState(false, false);
  hub2.log = hub2.log.filter(x => x.at > 10);                   // nhật ký đã cắt: không chứng minh được chỉ mình ghi
  me.setLose(false); auWith(me.c, [auProd('A', 'A'), auProd('B', 'B')]); await me.c.pushState(false, false);
  assert.equal(me.confirms(), 0);
  assert.deepEqual(hub2.state.products.map(p => p.id), ['A', 'B']);
});

test('2.40.6 AU: op của thẻ/lần nạp KHÁC chỉ tính là của mình khi bản nạp lúc khởi động đúng là bản op đó gửi (Auditor: 2 thẻ, KEY ghi lỗi)', async () => {
  const mkLS = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
  /* (a) hai thẻ: A gửi thành công, B giữ bản cũ rồi lưu → hỏi, không đè A */
  const hub = fakeHub(), ls = mkLS();
  const a = auDevice(hub, { localStorage: ls }), b = auDevice(hub, { localStorage: ls });
  auWith(a.c, [auProd('A', 'A')]); assert.equal(await a.c.pushState(false, false), true);
  auWith(b.c, [auProd('B', 'B')]); await b.c.pushState(false, false);
  assert.equal(b.confirms(), 0);
  assert.deepEqual(hub.state.products.map(p => p.id).sort(), ['A', 'B'], 'op của thẻ A không phải của B: gộp, không bỏ A');
  assert.ok(hub.puts.every(p => !p.force));
  /* (b) KEY ghi lỗi: trang mới nạp bản CŨ hơn bản op đã gửi → hỏi, không đè thay đổi của chính máy */
  const hub2 = fakeHub(), ls2 = mkLS();
  const old = auDevice(hub2, { localStorage: ls2 });
  old.setLose(true); auWith(old.c, [auProd('A', 'A'), auProd('X', 'X')]); await old.c.pushState(false, false);
  const reload = auDevice(hub2, { localStorage: ls2 });
  reload.c.setBootLocalAt(10); reload.c.setBase(10);                                // bản nạp = bản trước khi có X
  auWith(reload.c, [auProd('A', 'A')]);
  await reload.c.pushState(false, false);
  assert.equal(reload.confirms(), 0);
  assert.deepEqual(hub2.state.products.map(p => p.id), ['A', 'X'], 'không mất X của chính máy');
  /* (c) iPhone PWA bị tắt rồi mở lại: nạp ĐÚNG bản đã gửi (mất phản hồi) → của mình, gửi lại không hỏi */
  const hub3 = fakeHub(), ls3 = mkLS();
  const ip = auDevice(hub3, { localStorage: ls3 });
  ip.setLose(true); auWith(ip.c, [auProd('A', 'A')]); await ip.c.pushState(false, false);
  const sentAt = ip.c.getDb().updatedAt;
  const back = auDevice(hub3, { localStorage: ls3 });
  back.c.setDb({ ...ip.c.getDb() }); back.c.setBootLocalAt(sentAt); back.c.setBase(10);
  back.c.setDb({ ...back.c.getDb(), products: [auProd('A', 'A'), auProd('B', 'B')], updatedAt: sentAt + 1 });
  assert.equal(await back.c.pushState(false, false), true);
  assert.equal(back.confirms(), 0);
  assert.deepEqual(hub3.state.products.map(p => p.id), ['A', 'B']);
});

/* ===== 2.40.7 (việc AT): gộp B/H/L khi 409 thật ===== */
const GOP = JSON.parse(fs.readFileSync(new URL('./gop-ca.json', import.meta.url), 'utf8'));
test('2.40.7 AT: bộ ca gộp dùng chung tests/gop-ca.json (web = app Mac)', () => {
  const c = loadClient({});
  const san = x => (x ? c.sanitize(x, []) : null);
  const plain = x => JSON.parse(JSON.stringify(x));
  assert.ok(GOP.cases.length >= 15);
  for (const k of GOP.cases) {
    let asks = 0;
    const r = plain(c.mergeState(san(k.B), san(k.H), san(k.L), () => { asks++; return k.answer || 'L'; }));
    const drops = [], M = plain(c.sanitize(r.state, drops));
    assert.deepEqual(drops, [], k.name);
    assert.deepEqual(M.products, k.expect.products, k.name);
    assert.deepEqual(M.transactions.map(t => t.id).sort(), k.expect.txIds, k.name);
    for (const [id, f] of Object.entries(k.expect.tx || {})) for (const [kk, v] of Object.entries(f)) assert.equal(M.transactions.find(t => t.id === id)[kk], v, k.name + ' ' + id + '.' + kk);
    if (k.expect.rx) assert.deepEqual(M.prescriptions, plain(san({ prescriptions: k.expect.rx }).prescriptions), k.name);
    if (k.expect.closed) assert.equal(M.closed && M.closed.cutoff, k.expect.closed, k.name);
    delete r.state;
    assert.deepEqual(r, k.expect.report, k.name);
    assert.equal(asks, k.expect.report.conflicts, k.name + ': số câu hỏi');
  }
});

test('2.40.7 AT: iPhone bán A khi Tauri nhập A (hai máy, hub giả) ⇒ hub tồn 13 = 10 + 5 − 2, đủ 2 dòng, không hỏi, không đè', async () => {
  const hub = fakeHub();
  hub.state.products = [{ id: 'A', name: 'Vị A', stock: 10, costPrice: 1000 }];
  const ip = auDevice(hub), ta = auDevice(hub);
  await ip.c.pullState(false); await ta.c.pullState(false);                 // cả hai có B = bản hub lúc 10
  assert.equal(ip.c.getBaseSnap().u, 10);
  const tx = (id, type, q) => ({ id, date: '2026-11-27', type, productId: 'A', qty: q, price: 1000, total: q * 1000, cost: null });
  const d1 = ta.c.getDb(); ta.c.setDb({ ...d1, products: [{ ...d1.products[0], stock: 15 }], transactions: [tx('n1', 'NHAP', 5)] });
  assert.equal(await ta.c.pushState(false, false), true);                   // Tauri nhập 5
  const d2 = ip.c.getDb(); ip.c.setDb({ ...d2, products: [{ ...d2.products[0], stock: 8 }], transactions: [tx('b1', 'BAN', 2)] });
  assert.equal(await ip.c.pushState(false, false), true);                   // iPhone bán 2 trên bản cũ → 409 → gộp → gửi
  assert.equal(hub.state.products[0].stock, 13);
  assert.deepEqual(hub.state.transactions.map(t => t.id).sort(), ['b1', 'n1']);
  assert.equal(ip.confirms() + ta.confirms(), 0);
  assert.ok(hub.puts.every(p => !p.force));
  assert.equal(ip.c.isDirty(), false);
  assert.equal(ip.c.getBaseSnap().u, hub.updatedAt, 'B theo bản vừa ghi');
  await ta.c.pullState(false);
  assert.equal(ta.c.getDb().products[0].stock, 13);
});

test('2.40.7 AT: B không khớp cloudBase thì không dùng (rơi về gộp không có B); hộp sửa đang mở thì hoãn gộp; bỏ hộp đè cũ', async () => {
  const hub = fakeHub();
  hub.state.products = [{ id: 'A', name: 'Vị A', stock: 10, costPrice: 1000 }];
  const ta = auDevice(hub), ip = auDevice(hub);
  await ip.c.pullState(false);
  ip.c.setBaseSnap(JSON.stringify({ ...ip.c.getDb(), products: [{ id: 'A', name: 'Vị A', stock: 99, costPrice: 1000 }] }), 9); // B cũ, lệch base
  await ta.c.pullState(false);
  const d1 = ta.c.getDb(); ta.c.setDb({ ...d1, products: [{ ...d1.products[0], stock: 15 }] }); await ta.c.pushState(false, false);
  const d2 = ip.c.getDb(); ip.c.setDb({ ...d2, products: [{ ...d2.products[0], stock: 8 }, { id: 'N', name: 'Mới', stock: 1, costPrice: 1 }] });
  assert.equal(await ip.c.pushState(false, false), true);
  assert.deepEqual(hub.state.products.map(p => [p.id, p.stock]), [['A', 15], ['N', 1]], 'không có B: giữ tồn hub, thêm vị mới');
  assert.ok(!/sẽ bị xóa/.test(APP) && !/ghi đè lên máy chủ/.test(APP), 'bỏ hộp OK/Hủy=đè cũ');
  assert.ok(!/pushState\(true, true\)/.test(APP) && (APP.match(/commit\([^;]*, true\)/g) || []).length === 1, 'X-Force chỉ còn ở Khôi phục từ file');
  /* hộp sửa giao dịch đang mở (giữ tham chiếu dòng của db cũ): 409 thật → hoãn gộp, giữ dữ liệu, hẹn thử lại */
  const ed = auDevice(hub);
  auWith(ed.c, [{ id: 'E', name: 'Đang sửa', stock: 1, costPrice: 1 }]);
  ed.c.setTxEditCur({ id: 't' }); ed.c.setBase(10);                   // base cũ → 409 thật
  const before = hub.updatedAt;
  assert.equal(await ed.c.pushState(false, false), false);
  assert.equal(hub.updatedAt, before);
  assert.equal(ed.c.isDirty(), true);
  assert.equal(ed.c.hasSyncRetry(), true);
  assert.deepEqual(Array.from(ed.c.getDb().products, p => p.id), ['E']);
});

test('2.40.7 Auditor: 409 self rồi rớt mạng, máy khác ghi, 409 thật ⇒ vẫn gộp có B (sửa dòng của máy này không bị bỏ), tồn đúng', async () => {
  const hub = fakeHub();
  const t = q => ({ id: 't', date: '2026-11-27', type: 'BAN', productId: 'A', qty: q, price: 1000, total: q * 1000, cost: null });
  hub.state.products = [{ id: 'A', name: 'Vị A', stock: 20, costPrice: 1000 }]; hub.state.transactions = [t(10)];
  let lose = false, puts = 0, failAt = 0;
  const hf = hub.fetchFor({ lose: () => lose });
  const fetch = async (u, o = {}) => { if (o.method === 'PUT' && ++puts === failAt) throw new TypeError('Load failed'); return hf(u, o); };
  const ip = auDevice(hub, { fetch }), ta = auDevice(hub);
  await ip.c.pullState(false);
  lose = true; auWith(ip.c, [...ip.c.getDb().products, { id: 'N', name: 'Mới', stock: 1, costPrice: 1 }]);
  await ip.c.pushState(false, false);                                      // op1 tới hub (11), mất phản hồi
  lose = false; failAt = puts + 2;
  const d = ip.c.getDb(); ip.c.setDb({ ...d, products: [{ ...d.products[0], stock: 18 }, d.products[1]], transactions: [t(12)] });
  assert.equal(await ip.c.pushState(false, false), false);                 // 409 self → gửi lại → rớt mạng
  assert.equal(ip.c.getBaseSnap().u, 11, 'B theo thân op1 tại 11');
  await ta.c.pullState(false);
  const e = ta.c.getDb(); ta.c.setDb({ ...e, products: [{ ...e.products[0], stock: 25 }, e.products[1]], transactions: [...e.transactions, { ...t(5), id: 'n1', type: 'NHAP' }] });
  assert.equal(await ta.c.pushState(false, false), true);                  // Tauri nhập 5 (12)
  assert.equal(await ip.c.pushState(false, false), true);                  // 409 thật → gộp có B
  assert.equal(hub.state.transactions.find(x => x.id === 't').qty, 12);
  assert.equal(hub.state.products.find(p => p.id === 'A').stock, 23, '20 − 2 + 5');
  assert.equal(ip.confirms(), 0);
});

test('2.40.7 Auditor: mở hộp sửa trong lúc đang tải bản hub để gộp ⇒ không thay db, giữ dữ liệu, hẹn thử lại', async () => {
  let release, puts = 0;
  const gate = new Promise(r => { release = r; });
  const c = loadClient({ confirm: () => true, setTimeout() { return 1; }, clearTimeout() {},
    fetch: async (url, o = {}) => {
      if (o.method === 'PUT') { puts++; return { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 20 }) }; }
      await gate;
      return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [{ id: 'h', name: 'Hub', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 20 } }) };
    } });
  c.setDb({ moneyUnit: 'dong', products: [{ id: 'l', name: 'Máy này', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10 });
  c.setBase(10); c.setDirty(true);
  const p = c.pushState(false, false);
  for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
  c.setTxEditCur({ id: 'x' });                                             // người dùng mở hộp sửa
  release(); await p;
  assert.deepEqual(Array.from(c.getDb().products, x => x.id), ['l']);
  assert.equal(c.getBase(), 10); assert.equal(c.isDirty(), true); assert.equal(c.hasSyncRetry(), true); assert.equal(puts, 1);
});

/* ===== 2.40.8 (việc AV): updatedAt là mili-giây 13 chữ số, KHÔNG đi qua dec() (làm tròn 12 chữ số: …891 → …890) ===== */
test('2.40.8 AV: updatedAt tận cùng 1/9 qua sanitize/pullState giữ nguyên; PUT kế tiếp base đúng → 200, không 409', async () => {
  const base = 1796009813891;                                   // số thật trong log hub 30/11: iPhone đọc ra …890 → 409 chín lần
  for (const u of [base, base - 2, base + 8, base + 1, base - 1, 1796009813899]) {
    const c = loadClient({});
    assert.equal(c.sanitize({ products: [], transactions: [], prescriptions: [], updatedAt: u }, []).updatedAt, u, String(u));
  }
  const c0 = loadClient({});
  const rx = c0.sanitize({ products: [{ id: 'A', name: 'A', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [{ id: 'R', name: 'R', items: [{ productId: 'A', grams: 1 }], total: 1, thang: 1, updatedAt: base }] }, []);
  assert.equal(rx.prescriptions[0].updatedAt, base, 'updatedAt của đơn thuốc cũng giữ nguyên');
  const hub = fakeHub(); hub.updatedAt = base; hub.log = [{ at: base, op: null }];
  const ip = auDevice(hub);
  await ip.c.pullState(false);
  assert.equal(ip.c.getBase(), base, 'base = đúng số hub trả');
  auWith(ip.c, [auProd('A', 'Vị A')]);
  assert.equal(await ip.c.pushState(false, false), true);
  assert.equal(hub.puts.length, 1, 'không 409 lặp');
  assert.equal(ip.c.getBase(), hub.updatedAt);
  await ip.c.pullState(false);
  assert.equal(ip.c.getBase(), hub.updatedAt, 'GET sau đó cũng đúng số hub (hub chọn)');
});

/* Lần mở đầu tiên sau 2.40.8: bản máy còn "chưa gửi" do lỗi lệch 1 ms (người dùng thường đã nhập lại trên máy khác) → không gửi lại, không gộp. */
function bootEnv(ls, extra = {}) {
  const store = new Map(Object.entries(ls)), calls = [], toasts = [], blobs = [];
  const { doc } = toastDoc(false);
  doc.readyState = 'complete'; /* init chạy ngay khi nạp */
  Object.defineProperty(doc.querySelector('#toastMsg'), 'textContent', { get() { return toasts[toasts.length - 1] || ''; }, set(v) { toasts.push(v); } });
  const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const c = loadClient({ document: doc, localStorage, Blob: class { constructor(p) { blobs.push(String(p[0])); } }, setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
    fetch: async (u, o = {}) => { calls.push(o.method || 'GET'); return { status: 200, json: async () => ({ success: true, updatedAt: 99999999999999, data: {} }) }; }, ...extra });
  return { c, store, calls, toasts, blobs };
}
const avTx = (id, oid) => ({ id, date: '2026-11-30', type: 'BAN', productId: 'A', qty: 1, price: 1000, total: 1000, cost: null, oid, oname: 'Tán Dd' });
const avProd = [{ id: 'A', name: 'Vị A', stock: 5, costPrice: 1000 }];
const tick = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setImmediate(r)); };
test('2.40.8 AV: lần mở đầu sau nâng bản — bản máy dirty + base lệch hub → KHÔNG gửi lại/gộp, lấy bản hub, lưu file nháp, báo số đơn; lần sau bình thường', async () => {
  const local = { moneyUnit: 'dong', products: avProd, transactions: [avTx('x1', 'D1'), avTx('x2', 'D1')], prescriptions: [], updatedAt: 1796009813890 };
  const hub = { moneyUnit: 'dong', products: avProd, transactions: [], prescriptions: [], updatedAt: 1796009813891 };
  const ls = { kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813890' };
  const a = bootEnv(ls, { __DB__: hub });
  assert.equal(a.calls.filter(m => m === 'PUT').length, 0, 'không phát lại');
  assert.deepEqual(Array.from(a.c.getDb().transactions), [], 'đơn kẹt không bị gộp vào bản hub');
  assert.equal(a.c.isDirty(), false);
  assert.equal(a.c.getBase(), 1796009813891);
  assert.equal(a.store.get('kho_fix_upd_2408'), '1');
  assert.equal(a.blobs.length, 1); assert.ok(a.blobs[0].includes('"x1"'), 'file nháp chứa đơn chưa gửi');
  assert.ok(a.toasts.some(t => /1 đơn chưa gửi.*KHÔNG gửi lại/.test(t)), a.toasts.join('|'));
  /* lần mở sau: cờ đã có → bản dirty hợp lệ đi đường cũ (gửi lên) */
  const ls2 = { kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813891', kho_fix_upd_2408: '1' };
  const b = bootEnv(ls2, { __DB__: hub });
  assert.equal(b.calls.filter(m => m === 'PUT').length, 1); assert.equal(b.blobs.length, 0);
  /* ngoại tuyến (chưa có bản hub): giữ dữ liệu, chưa đặt cờ, chờ lần mở có mạng */
  const off = async () => { throw new TypeError('Load failed'); };
  const c = bootEnv({ kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813890' }, { fetch: off });
  await tick();
  assert.equal(c.store.has('kho_fix_upd_2408'), false); assert.equal(c.c.isDirty(), true); assert.equal(c.blobs.length, 0);
  assert.equal(c.c.getDb().transactions.length, 2, 'ngoại tuyến: giữ dữ liệu trên máy');
  /* base khớp hub (đóng app trước khi PUT xong, không phải ca kẹt): gửi bình thường, không bỏ gì */
  const m = bootEnv({ kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813891' }, { __DB__: hub });
  assert.equal(m.calls.filter(x => x === 'PUT').length, 1); assert.equal(m.blobs.length, 0); assert.equal(m.c.getDb().transactions.length, 2); assert.equal(m.store.get('kho_fix_upd_2408'), '1');
  /* bản hub lớn (__NEED_FETCH__, không nhúng __DB__): tải hub rồi mới quyết; trong lúc chờ không PUT */
  const getHub = calls => async (u, o = {}) => { calls.push(o.method || 'GET'); return { status: 200, json: async () => ({ success: true, updatedAt: 1796009813892, data: hub }) }; };
  const big = []; const bg = bootEnv({ kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813890' }, { __NEED_FETCH__: true, fetch: getHub(big) });
  assert.equal(await bg.c.pushState(false, false), false, 'đang chờ quyết: chặn pushState');
  await tick();
  assert.equal(big.filter(x => x === 'PUT').length, 0, 'không phát lại bản kẹt');
  assert.equal(bg.c.getDb().transactions.length, 0); assert.equal(bg.c.isDirty(), false); assert.equal(bg.blobs.length, 1); assert.equal(bg.store.get('kho_fix_upd_2408'), '1');
  assert.ok(bg.toasts.some(t => /2? ?đơn|1 đơn/.test(t)), bg.toasts.join('|'));
  const big2 = []; const bm = bootEnv({ kho_db_local_v1: JSON.stringify(local), kho_db_dirty_v1: '1', kho_cloud_base_v1: '1796009813891' }, { __NEED_FETCH__: true, fetch: getHub(big2) });
  await tick();
  assert.equal(big2.filter(x => x === 'PUT').length, 1, 'base khớp: gửi bình thường'); assert.equal(bm.blobs.length, 0);
  /* máy sạch (không dirty): chỉ đặt cờ, không báo */
  const d = bootEnv({ kho_db_local_v1: JSON.stringify(hub), kho_db_dirty_v1: '0', kho_cloud_base_v1: '1796009813891' }, { __DB__: hub });
  assert.equal(d.store.get('kho_fix_upd_2408'), '1'); assert.equal(d.toasts.length, 0); assert.equal(d.blobs.length, 0);
});

test('2.40.8 AV chặn đơn trùng: PUT đã tới hub nhưng mất phản hồi, máy khác ghi xen, máy này còn sửa thêm → gộp theo id: đơn của mình không nhân đôi, tồn đúng', async () => {
  const hub = fakeHub();
  hub.state.products = [{ id: 'A', name: 'Vị A', stock: 10, costPrice: 1000 }];
  const t = (id, type, q) => ({ id, date: '2026-11-30', type, productId: 'A', qty: q, price: 1000, total: q * 1000, cost: null, oid: 'D' + id, oname: 'Tán Dd' });
  const ip = auDevice(hub), ta = auDevice(hub);
  await ip.c.pullState(false); await ta.c.pullState(false);
  ip.setLose(true);
  const d = ip.c.getDb(); ip.c.setDb({ ...d, products: [{ ...d.products[0], stock: 8 }], transactions: [t('s1', 'BAN', 2)] });
  await ip.c.pushState(false, false);                                     // tới hub (11), iPhone không biết
  const e = ta.c.getDb(); ta.c.setDb({ ...e, products: [{ ...e.products[0], stock: 15 }], transactions: [t('n1', 'NHAP', 5)] });
  assert.equal(await ta.c.pushState(false, false), true);                 // Tauri ghi xen (12): nhập 5 trên bản CŨ → 409 rồi gộp (có cả s1)
  ip.setLose(false);
  const d2 = ip.c.getDb(); ip.c.setDb({ ...d2, products: [{ ...d2.products[0], stock: 7 }], transactions: [...d2.transactions, t('s2', 'BAN', 1)] }); // iPhone bán thêm
  assert.equal(await ip.c.pushState(false, false), true);
  assert.deepEqual(hub.state.transactions.map(x => x.id).sort(), ['n1', 's1', 's2'], 'mỗi đơn đúng một lần');
  assert.equal(hub.state.products[0].stock, 12, '10 − 2 + 5 − 1');
  assert.ok(hub.puts.every(p => !p.force));
});

/* ===== 2.40.9 (việc AW): ETag / 304 cho GET /api/state ===== */
function etagEnv(hubState, hubAt) {
  const st = { at: hubAt, state: hubState, gets: [], puts: 0, parsed: 0 };
  const fetch = async (u, o = {}) => {
    if (String(u).startsWith('/api/unread')) return { status: 200, json: async () => ({ success: true, data: { BAN: [], NHAP: [] } }) };
    if ((o.method || 'GET') === 'PUT') { st.puts++; return { status: 200, json: async () => ({ success: true, updatedAt: st.at + 1 }) }; }
    const inm = (o.headers || {})['If-None-Match'] || '';
    st.gets.push(inm);
    if (inm === '"' + st.at + '"') return { status: 304, json: async () => { st.parsed++; throw new Error('304 không có thân'); } };
    return { status: 200, json: async () => { st.parsed++; return { success: true, data: { ...st.state, updatedAt: st.at } }; } };
  };
  const c = loadClient({ fetch, setTimeout() { return 1; }, clearTimeout() {} });
  c.setDb({ moneyUnit: 'dong', products: [{ id: 'A', name: 'Vị A', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: hubAt });
  c.setBase(hubAt); c.setDirty(false);
  return { c, st };
}
const etHub = n => ({ moneyUnit: 'dong', products: [{ id: 'A', name: 'Vị A' + n, stock: 1, costPrice: 1 }], transactions: [], prescriptions: [] });
test('2.40.9 AW: autoRefresh gửi If-None-Match = base; 304 → không parse, không đổi db, VẪN cập nhật lastFresh/chấm; hub có ghi mới → 200 áp bản mới', async () => {
  const { c, st } = etagEnv(etHub(''), 1796009813891);
  const db0 = c.getDb();
  c.setLastFresh(1); c.setLastSyncOk(1);
  assert.equal(await c.autoRefresh(), false);
  assert.deepEqual(st.gets, ['"1796009813891"']);
  assert.equal(st.parsed, 0, '304: không parse');
  assert.equal(c.getDb(), db0, '304: không thay db (không render)');
  assert.ok(c.getLastFresh() > 1, '304 vẫn cập nhật lastFresh (2.39.10)');
  st.at = 1796009813999; st.state = etHub('2');                      // máy khác ghi
  assert.equal(await c.autoRefresh(), true);
  assert.equal(st.parsed, 1); assert.equal(c.getDb().products[0].name, 'Vị A2'); assert.equal(c.getBase(), 1796009813999);
  assert.equal(await c.autoRefresh(), false);
  assert.equal(st.gets[st.gets.length - 1], '"1796009813999"', 'lần sau gửi ETag mới');
});
test('2.40.9 AW: freshThen cũng dùng 304 (lastFresh tăng, vẫn lưu); máy dirty không tải (không If-None-Match); tải đầy đủ (pullState, gộp) không gửi If-None-Match', async () => {
  const { c, st } = etagEnv(etHub(''), 500);
  c.setLastFresh(c.nowMs() - 20000);
  let ran = false;
  await c.freshThen(() => { ran = true; });
  assert.ok(ran); assert.deepEqual(st.gets, ['"500"']); assert.equal(st.parsed, 0);
  assert.ok(c.nowMs() - c.getLastFresh() < 5000, 'lastFresh mới sau 304');
  await c.pullState(false);
  assert.equal(st.gets[st.gets.length - 1], '', 'pullState tải đầy đủ');
  assert.equal(st.parsed, 1);
  c.setDirty(true);
  assert.equal(await c.autoRefresh(), false);
  assert.equal(st.gets.length, 2, 'dirty: autoRefresh không tải');
  const d = etagEnv(etHub(''), 500);
  d.c.setBase(0);
  await d.c.autoRefresh();
  assert.equal(d.st.gets[0], '', 'chưa có base: không If-None-Match');
  assert.equal(d.c.getBase(), 500);
});
test('2.40.9 AW: 304 không đụng luồng 409/gộp: PUT không gửi If-None-Match; 409 vẫn gộp bình thường', async () => {
  const hub = fakeHub();
  const ip = auDevice(hub), ta = auDevice(hub);
  auWith(ta.c, [auProd('T', 'Vị Tauri')]); await ta.c.pushState(false, false);
  auWith(ip.c, [auProd('I', 'Vị iPhone')]);
  assert.equal(await ip.c.pushState(false, false), true);
  assert.deepEqual(hub.state.products.map(p => p.id).sort(), ['I', 'T']);
  assert.ok(hub.puts.every(p => !p.force));
});

test('2.40.6 AU H3: quay lại app (visible/focus/online) còn thay đổi chưa gửi → gửi ngay, không chờ hẹn', async () => {
  const hub = fakeHub();
  const ip = auDevice(hub);
  auWith(ip.c, [auProd('A', 'A')]);
  ip.c.setDirty(true);
  ip.c.pushPendingNow();
  await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r));
  assert.equal(hub.puts.length, 1);
  assert.ok(/visibilitychange[\s\S]{0,160}syncKick\(\)/.test(PAGE) && PAGE.includes("window.addEventListener('focus', function(){ syncKick(); });"));
  assert.ok(PAGE.includes('function kickAll(){ refreshAutoDates(); pushPendingNow(); autoRefresh();'));
});

test('2.40.6 AU H1 (sai): lưu 2 đơn liên tiếp khi PUT đầu còn treo → PUT thứ hai chờ, gửi sau với base = updatedAt hub trả về (không tự tính)', async () => {
  const hub = fakeHub();
  let release, hold = true;
  const base = hub.fetchFor();
  const c = loadClient({ fetch: async (u, o = {}) => { if ((o.method || 'GET') === 'PUT' && hold) { hold = false; await new Promise(r => { release = r; }); } return base(u, o); }, setTimeout(fn, ms) { if (!ms) setImmediate(fn); return 1; }, clearTimeout() {} });
  c.setDb({ moneyUnit: 'dong', products: [auProd('A', 'A')], transactions: [], prescriptions: [], updatedAt: 10 }); c.setBase(10);
  const p1 = c.pushState(false, false);
  await new Promise(r => setImmediate(r));
  c.setDb({ ...c.getDb(), products: [auProd('A', 'A'), auProd('B', 'B')], updatedAt: c.getDb().updatedAt + 1 }); /* như commit(): touch() rồi pushState */
  assert.equal(await c.pushState(false, false), false, 'đang gửi: không mở PUT thứ hai song song');
  release();
  await p1;
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  assert.deepEqual(hub.puts.map(p => p.base), [10, 11], 'PUT 2 dùng base = updatedAt hub trả cho PUT 1');
  assert.equal(hub.puts.length, 2);
  assert.deepEqual(hub.state.products.map(p => p.id), ['A', 'B']);
});

test('2.40.6 AU H2 (sai): /api/unread và PUT lỗi không đẩy mốc khớp hub (lastFresh); chỉ GET state/PUT thành công mới đẩy', async () => {
  const hub = fakeHub();
  const c = loadClient({ fetch: hub.fetchFor(), setTimeout() { return 1; }, clearTimeout() {} });
  c.setLastFresh(5);
  await c.refreshUnread();
  assert.equal(c.getLastFresh(), 5, '/api/unread không phải bằng chứng khớp hub');
  const bad = loadClient({ fetch: async () => ({ status: 500, json: async () => ({ success: false }) }), setTimeout() { return 1; }, clearTimeout() {} });
  bad.setDb({ moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 1 }); bad.setBase(1); bad.setLastFresh(5);
  await bad.pushState(false, false);
  assert.equal(bad.getLastFresh(), 5, 'PUT lỗi không đẩy mốc');
  assert.ok(!/lastFresh\s*=/.test(PAGE.slice(PAGE.indexOf('function refreshUnread('), PAGE.indexOf('function refreshUnread(') + 3000)));
});

function hangFetch(log) {
  return (url, opts = {}) => {
    log.push({ method: opts.method || 'GET', op: opts.headers && opts.headers['X-Op-Id'], signal: opts.signal });
    return new Promise((res, rej) => {
      opts.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; rej(e); });
    });
  };
}

test('W4 apiFetch: mạng treo thì sau 15 s bị AbortError; PUT timeout nhả pushing, giữ dirty, gửi lại cùng X-Op-Id', async () => {
  const timers = [];
  const log = [];
  const client = loadClient({
    fetch: hangFetch(log),
    setTimeout(fn, ms) { timers.push({ fn, ms, cleared: false }); return timers.length - 1; },
    clearTimeout(id) { if (timers[id]) timers[id].cleared = true; }
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  client.setDirty(true);
  const p = client.pushState(false, false);
  assert.equal(client.isPushing(), true);
  const t = timers.find(x => x.ms === 15000);
  assert.ok(t, 'phải đặt timer 15000 ms');
  t.fn();
  assert.equal(await p, false);
  assert.equal(client.isPushing(), false);
  assert.equal(client.isDirty(), true);
  assert.match(client.getSyncDetail(), /15 giây/);
  const p2 = client.pushState(false, false);
  timers.filter(x => x.ms === 15000 && !x.cleared && x !== t).forEach(x => x.fn());
  await p2;
  assert.equal(log.length, 2);
  assert.equal(log[0].op, log[1].op);
});

test('W4 apiFetch: phản hồi nhanh thì không abort và timer bị xóa; hết giờ thì reject AbortError', async () => {
  const timers = [];
  const ok = loadClient({
    fetch: async () => ({ status: 200, json: async () => ({}) }),
    setTimeout(fn, ms) { timers.push({ fn, ms, cleared: false }); return timers.length - 1; },
    clearTimeout(id) { if (timers[id]) timers[id].cleared = true; }
  });
  const r = await ok.apiFetch('/x');
  assert.equal(r.status, 200);
  assert.equal(timers[0].ms, 15000);
  assert.equal(timers[0].cleared, false, 'chưa đọc thân thì timer còn chạy');
  await r.json();
  assert.equal(timers[0].cleared, true);
  const t2 = [];
  const hang = loadClient({
    fetch: hangFetch([]),
    setTimeout(fn, ms) { t2.push(fn); return 0; },
    clearTimeout() {}
  });
  const q = hang.apiFetch('/x');
  t2[0]();
  await assert.rejects(q, e => e.name === 'AbortError');
});

test('nút bỏ thay đổi 4xx lấy bản máy chủ và không gửi lại bản hỏng', async () => {
  let puts = 0;
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') {
      puts++;
      return { status: 400, json: async () => ({ success: false, error: 'Dữ liệu không hợp lệ', details: ['hỏng'] }) };
    }
    return {
      status: 200,
      json: async () => ({
        success: true,
        data: { moneyUnit: 'dong', products: [{ id: 's', name: 'Server', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 9, moneyUnit: 'dong' }
      })
    };
  };
  const client = loadClient({
    fetch: fetchStub,
    confirm() { return true; },
    setTimeout() { return 1; },
    clearTimeout() {}
  });
  client.setDb({ products: [{ id: 'l', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  assert.equal(await client.pushState(false, false), false);
  assert.equal(client.isSyncRejected(), true);
  assert.equal(await client.discardUnsynced(), true);
  assert.equal(client.getDb().products[0].name, 'Server');
  assert.equal(client.isDirty(), false);
  assert.equal(client.isSyncRejected(), false);
  assert.equal(puts, 1);
});

test('hủy hộp xác nhận thì giữ bản nháp', async () => {
  let gets = 0;
  const fetchStub = async () => { gets++; return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 9, moneyUnit: 'dong' } }) }; };
  const client = loadClient({ fetch: fetchStub, confirm() { return false; } });
  client.setDb({ products: [{ id: 'l', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setSyncErrorShown(true);
  assert.equal(await client.discardUnsynced(), false);
  assert.equal(client.getDb().products[0].name, 'Local');
  assert.equal(gets, 0);
});

test('sau PUT thành công lần lỗi sau bắt đầu lại ở 4 giây', async () => {
  let mode = 'err';
  const timers = [];
  const fetchStub = async () => mode === 'err'
    ? { status: 500, json: async () => ({ success: false, error: 'lỗi server' }) }
    : { status: 200, json: async () => ({ success: true, updatedAt: 4 }) };
  const client = loadClient({
    fetch: fetchStub,
    setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length; },
    clearTimeout() {}
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  await client.pushState(false, false);
  const first = timers.filter(t => t.ms === 4000).pop();
  assert.ok(first);
  mode = 'ok';
  first.fn();
  for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r));
  assert.equal(client.getSyncRetryDelay(), 4000);
  mode = 'err';
  timers.length = 0;
  assert.equal(await client.pushState(false, false), false);
  assert.equal(timers.some(t => t.ms === 4000), true);
  assert.equal(timers.some(t => t.ms > 4000 && t.ms !== 15000), false);
});

const LEGACY_MSG = 'Dữ liệu kiểu cũ (tiền theo nghìn), không dùng được với bản này.';
test('AD parseBackup từ chối file kiểu cũ (thiếu moneyUnit hoặc khác dong) với câu báo đúng, không nhân 1000', () => {
  for (const data of [
    { products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [] },
    { moneyUnit: 'k', products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [] }
  ]) {
    assert.equal(app.parseBackup(JSON.stringify({ app: 'quan-ly-kho', data })), null);
    assert.equal(app.getBackupParseError(), LEGACY_MSG);
  }
});

test('AD parseBackup nhận file đồng (moneyUnit dong ở data hoặc lớp ngoài) và giữ nguyên số', () => {
  const inData = app.parseBackup(JSON.stringify({ app: 'quan-ly-kho', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85000 }], transactions: [], prescriptions: [] } }));
  assert.equal(inData.products[0].costPrice, 85000); assert.equal(inData.moneyUnit, 'dong');
  const outer = app.parseBackup(JSON.stringify({ app: 'quan-ly-kho', moneyUnit: 'dong', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85000 }], transactions: [], prescriptions: [] } }));
  assert.equal(outer.products[0].costPrice, 85000);
  assert.equal(Object.hasOwn(outer, '_moneyNote'), false);
});

test('AD nạp file đồng, saveLocal, đọc lại localStorage giữ nguyên số', () => {
  const out = app.parseBackup(JSON.stringify({ app: 'quan-ly-kho', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85000 }], transactions: [], prescriptions: [] } }));
  delete out._drops;
  app.setDb(out); app.setDirty(false); app.saveLocal();
  const again = app.readLocal();
  assert.equal(again.products[0].costPrice, 85000); assert.equal(again.moneyUnit, 'dong');
});

test('AD localStorage kiểu cũ (thiếu moneyUnit) bị từ chối: readLocal = null, không nhân 1000', () => {
  const store = new Map([['kho_db_local_v1', JSON.stringify({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [], updatedAt: 5 })]]);
  const c = loadClient({ localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } });
  assert.equal(c.readLocal(), null);
});

test('AD bản máy chủ kiểu cũ: pullState + autoRefresh KHÔNG áp, KHÔNG PUT, báo đúng câu; bản mới áp bình thường', async () => {
  for (const [moneyUnit, applied] of [[undefined, false], ['k', false], ['dong', true]]) {
    const calls = [], toasts = [];
    const { doc } = toastDoc(false);
    Object.defineProperty(doc.querySelector('#toastMsg'), 'textContent', { get() { return toasts[toasts.length - 1] || ''; }, set(v) { toasts.push(v); } });
    const remote = { products: [{ id: 'r1', name: 'Từ máy chủ', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [], updatedAt: 50, ...(moneyUnit ? { moneyUnit } : {}) };
    const c = loadClient({ document: doc, fetch: async (url, opts = {}) => { calls.push(opts.method || 'GET'); return { status: 200, json: async () => ({ success: true, data: remote, updatedAt: 50 }) }; }, setTimeout() { return 0; }, clearTimeout() {} });
    c.setDb({ products: [{ id: 'l1', name: 'Máy này', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
    c.setBase(10); c.setDirty(false);
    await c.pullState(true);
    assert.equal(c.getDb().products[0].name, applied ? 'Từ máy chủ' : 'Máy này', String(moneyUnit));
    assert.equal(calls.filter(m => m === 'PUT').length, 0, 'không PUT');
    if (!applied) assert.ok(c.isServerRejected(), 'serverRejected bật');
    /* 2.41.20: báo đúng câu khi từ chối bản kiểu cũ; bản mới áp thì không báo câu đó */
    assert.equal(toasts.filter(t => t === LEGACY_MSG).length, applied ? 0 : 1, 'báo kiểu cũ: ' + String(moneyUnit) + ' → ' + JSON.stringify(toasts));
  }
  assert.ok(PAGE.includes(LEGACY_MSG));
});

function readerOf(text) {
  return class {
    readAsText() {
      this.result = text;
      this.onload();
    }
  };
}

test('hủy khôi phục hoặc lỗi tải bản nháp thì không giữ _moneyNote', () => {
  const raw = JSON.stringify({
    app: 'quan-ly-kho',
    data: {
      moneyUnit: 'dong',
      products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85 }],
      transactions: [],
      prescriptions: []
    }
  });
  const keep = { products: [{ id: 'keep', name: 'Giữ', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' };
  const cancel = loadClient({
    confirm: () => false,
    FileReader: readerOf(raw),
    Blob: class { constructor() { throw new Error('không được tải'); } }
  });
  cancel.setDb(structuredClone(keep));
  cancel.restoreFromFile({ size: raw.length });
  assert.equal(cancel.getDb().products[0].name, 'Giữ');
  assert.equal(Object.hasOwn(cancel.getDb(), '_moneyNote'), false);

  const failed = loadClient({
    confirm: () => true,
    FileReader: readerOf(raw),
    Blob: class { constructor() { throw new Error('blocked'); } }
  });
  failed.setDb(structuredClone(keep));
  failed.restoreFromFile({ size: raw.length });
  assert.equal(failed.getDb().products[0].name, 'Giữ');
  assert.equal(failed.getDb().products[0].costPrice, 1);
  assert.equal(Object.hasOwn(failed.getDb(), '_moneyNote'), false);
});

test('restoreFromFile thành công xóa nháp trong bộ nhớ (resetDrafts)', () => {
  const raw = JSON.stringify({
    app: 'quan-ly-kho',
    data: {
      moneyUnit: 'dong',
      products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85 }],
      transactions: [],
      prescriptions: []
    }
  });
  const client = loadClient({
    confirm: () => true,
    FileReader: readerOf(raw),
    Blob: class { constructor() {} },
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 1 }]);
  client.setNhapList([{ name: 'A', qty: 1, price: 1 }]);
  client.setRemedyItems([{ productId: 'p1', grams: 1 }]);
  client.setTxEdit({ id: 't1' });
  client.restoreFromFile({ size: raw.length });
  assert.equal(client.getRetailItems().length, 0);
  assert.equal(client.getNhapList().length, 0);
  assert.equal(client.getRemedyItems().length, 0);
  assert.equal(client.getTxEdit(), null);
});



test('2.40.7 gộp có câu hỏi (sửa cùng dòng): tải file nháp TRƯỚC câu hỏi; OK = Máy này; đơn đang soạn giữ nguyên', async () => {
  const order = [], puts = [];
  const P = [{ id: 'A', name: 'Vị A', stock: 8, costPrice: 1000 }];
  const tx = q => ({ id: 't1', date: '2026-11-20', type: 'BAN', productId: 'A', qty: q, price: 1000, total: q * 1000, cost: null });
  const client = loadClient({
    Blob: class { constructor() { order.push('download'); } },
    confirm: () => { order.push('confirm'); return true; },
    setTimeout() { return 1; }, clearTimeout() {},
    fetch: async (url, opts = {}) => {
      if ((opts.method || 'GET') === 'PUT') {
        puts.push(opts.headers);
        if (opts.headers['X-Base-Updated'] === '2') return { status: 200, json: async () => ({ success: true, updatedAt: 3 }) };
        return { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 2 }) };
      }
      return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [{ ...P[0], stock: 7 }], transactions: [tx(3)], prescriptions: [], updatedAt: 2 } }) };
    }
  });
  client.setBaseSnap(JSON.stringify({ moneyUnit: 'dong', products: P, transactions: [tx(2)], prescriptions: [], updatedAt: 1 }), 1);
  client.setDb({ moneyUnit: 'dong', products: [{ ...P[0], stock: 6 }], transactions: [tx(4)], prescriptions: [], updatedAt: 1 });
  client.setBase(1); client.setDirty(true);
  client.setRetailItems([{ pid: 'A', kg: 1, amount: 1 }]);
  assert.equal(await client.pushState(false, false), true);
  assert.deepEqual(order, ['download', 'confirm']);
  assert.equal(client.getDb().transactions[0].qty, 4);
  assert.equal(client.getDb().products[0].stock, 6);
  assert.equal(client.getRetailItems().length, 1, 'đơn đang soạn không bị xóa');
  assert.equal(puts.length, 2); assert.ok(puts.every(h => !h['X-Force']));
  assert.equal(client.getBaseSnap().u, 3, 'B = bản vừa ghi');
});
test('parseBackup ghi nhận vị thuốc trùng tên để khôi phục báo cho người dùng', () => {
  const raw = JSON.stringify({
    app: 'quan-ly-kho',
    moneyUnit: 'dong',
    data: {
      moneyUnit: 'dong',
      products: [
        { id: 'p1', name: 'A Giao', stock: 1, costPrice: 10 },
        { id: 'p2', name: 'a giao', stock: 2, costPrice: 20 }
      ],
      transactions: [],
      prescriptions: []
    }
  });
  const out = app.parseBackup(raw);
  assert.equal(out.products.length, 1);
  assert.equal(out._drops.length, 1);
  assert.match(out._drops[0], /A Giao|a giao/);
});

test('backupBeforeRestore lưu snapshot hiện tại với tên riêng', () => {
  let blobText = '';
  let downloadName = '';
  class CaptureBlob { constructor(parts){ blobText = String(parts[0]); } }
  const document = {
    readyState: 'loading',
    documentElement: makeEl(),
    body: makeEl(),
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() {
      const e = makeEl();
      e.click = function () { downloadName = this.download; };
      return e;
    },
    addEventListener() {}, removeEventListener() {}
  };
  const client = loadClient({ Blob: CaptureBlob, document });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 2 }],
    transactions: [], prescriptions: [], updatedAt: 7
  });
  assert.equal(client.backupBeforeRestore(), true);
  assert.match(downloadName, /^kho-backup-truoc-restore-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  const payload = JSON.parse(blobText);
  assert.equal(payload.data.products[0].name, 'A');
  assert.equal(payload.data.updatedAt, 7);
});

test('backupBeforeRestore trả false khi trình duyệt chặn tạo file', () => {
  class BlockedBlob { constructor(){ throw new Error('blocked'); } }
  const client = loadClient({ Blob: BlockedBlob });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 0 });
  assert.equal(client.backupBeforeRestore(), false);
});

test('2.40.7 409 thật, không có B: dòng sửa cả hai bên lấy bản hub (báo đã bỏ), không hỏi, không X-Force, giữ đơn đang soạn', async () => {
  const calls = [], toasts = [];
  const remote = { products: [{ id: 'p1', name: 'Remote', stock: 2, costPrice: 2 }], transactions: [], prescriptions: [], updatedAt: 20, moneyUnit: 'dong' };
  const fetchStub = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push({ method, headers: opts.headers || {} });
    if (method === 'PUT') {
      if (opts.headers['X-Base-Updated'] === '20') return { status: 200, json: async () => ({ success: true, updatedAt: 21 }) };
      return { status: 200, json: async () => ({ success: false, conflict: true, updatedAt: 20 }) };
    }
    return { status: 200, json: async () => ({ success: true, data: remote }) };
  };
  let confirms = 0;
  const { doc } = toastDoc(false);
  Object.defineProperty(doc.querySelector('#toastMsg'), 'textContent', { get() { return toasts[toasts.length - 1] || ''; }, set(v) { toasts.push(v); } });
  const client = loadClient({ document: doc, fetch: fetchStub, confirm: () => { confirms++; return true; }, setTimeout() { return 1; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 1 }]);
  await client.pushState(true, false);
  assert.equal(client.getDb().products[0].name, 'Remote');
  assert.equal(client.isDirty(), false);
  assert.equal(confirms, 0);
  assert.equal(calls.filter(c => c.method === 'PUT').length, 2);
  assert.ok(!calls.some(c => c.headers['X-Force']));
  assert.equal(client.getRetailItems().length, 1);
  assert.ok(toasts.some(t => /không gộp được.*đã bỏ/.test(t)), toasts.join('|'));
});
test('2.37.0 pullState khi dirty: thay db bằng bản máy chủ, KHÔNG gửi PUT nào (không ghi đè lặng lẽ)', async () => {
  const calls = [];
  const remote = { products: [{ id: 'p1', name: 'Remote', stock: 2, costPrice: 2 }], transactions: [], prescriptions: [], updatedAt: 20, moneyUnit: 'dong' };
  const fetchStub = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push(method);
    if (method === 'PUT')
      return { status: 200, json: async () => ({ success: true, updatedAt: 40 }) };
    return { status: 200, json: async () => ({ success: true, data: remote }) };
  };
  const client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  await client.pullState(true);
  await new Promise(r => setImmediate(r));
  assert.deepEqual(calls, ['GET'], 'không PUT');
  assert.equal(client.getDb().products[0].name, 'Remote');
  assert.equal(client.isDirty(), false);
  assert.equal(client.getBase(), 20);
});

/* ------------------------------------------------------------------ */
/* Tự làm mới giữa các thiết bị (autoRefresh)                         */
/* ------------------------------------------------------------------ */

test('autoRefresh: tải bản server mới hơn khi máy không có thay đổi', async () => {
  const remote = { products: [{ id: 'p1', name: 'Moi', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  const fetchStub = async () => ({ status: 200, json: async () => ({ success: true, data: remote }) });
  const client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [{ id: 'p1', name: 'Cu', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100);
  client.setDirty(false);
  await client.autoRefresh();
  assert.equal(client.getDb().products[0].name, 'Moi');
  assert.equal(client.getBase(), 500);
});

test('autoRefresh: KHÔNG ghi đè khi máy đang có thay đổi chưa gửi', async () => {
  const remote = { products: [{ id: 'p1', name: 'Moi', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' }; /* 2.41.13 CT-A1: bản hợp lệ, chỉ dirty mới chặn */
  const fetchStub = async () => ({ status: 200, json: async () => ({ success: true, data: remote }) });
  const client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [{ id: 'p1', name: 'ChuaGui', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100);
  client.setDirty(true);
  await client.autoRefresh();
  assert.equal(client.getDb().products[0].name, 'ChuaGui', 'phải giữ bản local khi đang dirty');
});

test('autoRefresh: không render lại khi server không có gì mới', async () => {
  let renderCalls = 0;
  const remote = { products: [], transactions: [], prescriptions: [], updatedAt: 100 };
  const fetchStub = async () => ({ status: 200, json: async () => ({ success: true, data: remote }) });
  const client = loadClient({ fetch: fetchStub });
  client.wrapRenderInventory(() => { renderCalls++; });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 100 });
  client.setBase(100);
  client.setDirty(false);
  const changed = await client.autoRefresh();
  assert.equal(changed, false);
  assert.equal(renderCalls, 0, 'server không mới thì không được render lại');
  assert.equal(client.getBase(), 100, 'base không đổi khi server bằng nhau');
});

test('autoRefresh: có bản server mới thì render đúng 1 lần (đối chứng cho bộ đếm render)', async () => {
  let renderCalls = 0;
  const remote = { products: [], transactions: [], prescriptions: [], updatedAt: 200, moneyUnit: 'dong' };
  const fetchStub = async () => ({ status: 200, json: async () => ({ success: true, data: remote }) });
  const client = loadClient({ fetch: fetchStub });
  client.wrapRenderInventory(() => { renderCalls++; });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100);
  client.setDirty(false);
  const changed = await client.autoRefresh();
  assert.equal(changed, true);
  assert.equal(renderCalls, 1, 'bản mới phải render đúng 1 lần');
  assert.equal(client.getBase(), 200);
});

test('busyEditing: nhận biết ô nhập và hộp thoại đang mở', () => {
  const client = loadClient();
  client.setActiveTag(null);
  assert.equal(client.busyEditing(), false, 'không focus thì không bận');
  ['INPUT', 'TEXTAREA', 'SELECT'].forEach(tag => {
    client.setActiveTag(tag);
    assert.equal(client.busyEditing(), true, tag + ' phải coi là đang bận');
  });
  client.setActiveTag('BUTTON');
  assert.equal(client.busyEditing(), false, 'nút bấm không chặn làm mới');
});

/* 2.39.10 (việc AO): Tauri không pull 5 tiếng vì busyEditing() chặn cả lần TẢI (đơn soạn dở / ô đang focus). Nay: vẫn tải, áp khi không dirty; chỉ hoãn áp khi có hộp thoại sửa. */
const ao = (remote, over = {}) => {
  const st = { calls: 0, fail: false };
  const client = loadClient({ fetch: async () => { st.calls++; if (st.fail) throw new Error('net'); return { status: 200, json: async () => ({ success: true, data: remote }) }; }, ...over });
  client.setDb({ products: [{ id: 'p1', name: 'Cu', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100);
  client.setDirty(false);
  return { client, st };
};
const aoRemote = { products: [{ id: 'p1', name: 'Moi', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
test('2.39.10 autoRefresh: đang gõ ô nhập + có đơn soạn dở vẫn tải và áp bản hub mới (không dirty); lastFresh cập nhật', async () => {
  const { client, st } = ao(aoRemote);
  client.setActiveTag('INPUT');
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 50 }]);
  assert.equal(await client.autoRefresh(), true);
  assert.equal(st.calls, 1, 'vẫn gọi mạng');
  assert.equal(client.getDb().products[0].name, 'Moi', 'áp bản hub mới');
  assert.ok(client.getLastFresh() > 0, 'ghi mốc khớp hub');
  assert.equal(client.getRetailItems ? client.getRetailItems().length : 1, 1, 'đơn soạn dở giữ nguyên');
  client.setActiveTag(null); client.setRetailItems([]);
});
test('2.39.10 autoRefresh: dirty thì không tải; hộp thoại sửa đang mở thì tải nhưng hoãn áp', async () => {
  const a = ao(aoRemote);
  a.client.setDirty(true);
  assert.equal(await a.client.autoRefresh(), false);
  assert.equal(a.st.calls, 0, 'có thay đổi chưa gửi: không tải');
  const b = ao(aoRemote);
  b.client.setTxEditCur({ id: 't1' });
  assert.equal(await b.client.autoRefresh(), false);
  assert.equal(b.st.calls, 1);
  assert.equal(b.client.getDb().products[0].name, 'Cu', 'đang sửa giao dịch: chưa áp');
  assert.equal(b.client.getLastFresh(), 0, 'chưa khớp hub → chấm sẽ vàng sau 60s');
  b.client.setTxEditCur(null);
});
test('2.39.10 freshThen: quá 15s thì tải + áp bản hub TRƯỚC khi lưu; vừa khớp thì lưu ngay; lỗi mạng vẫn lưu; bấm lặp bỏ qua', async () => {
  const a = ao(aoRemote);
  let seen = null;
  await a.client.freshThen(() => { seen = a.client.getDb().products[0].name; });
  assert.equal(a.st.calls, 1);
  assert.equal(seen, 'Moi', 'hàm lưu chạy trên bản hub mới');
  assert.equal(a.client.getBase(), 500, 'cloudBase = bản hub → PUT không 409');
  let n = 0;
  await a.client.freshThen(() => { n++; });
  assert.equal(a.st.calls, 1, 'vừa khớp (<15s): không tải lại');
  assert.equal(n, 1);
  a.client.setLastFresh(a.client.nowMs() - 16000);
  const p1 = a.client.freshThen(() => { n++; }), p2 = a.client.freshThen(() => { n++; });
  await p1; await p2;
  assert.equal(n, 2, 'bấm lặp trong lúc chờ: chỉ lưu một lần');
  const b = ao(aoRemote);
  b.st.fail = true;
  let ran = false;
  await b.client.freshThen(() => { ran = true; });
  assert.ok(ran, 'mất mạng: vẫn lưu (gửi lại sau)');
  assert.equal(b.client.getDb().products[0].name, 'Cu');
  const c = ao(aoRemote);
  c.client.setDirty(true);
  let ran2 = false;
  await c.client.freshThen(() => { ran2 = true; });
  assert.ok(ran2 && c.st.calls === 0, 'có thay đổi chưa gửi: không tải, không đè');
  let cl = null;
  const d = loadClient({ fetch: async () => { cl.setDirty(true); return { status: 200, json: async () => ({ success: true, data: aoRemote }) }; } });
  cl = d;
  d.setDb({ products: [{ id: 'p1', name: 'Cu', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  d.setBase(100); d.setDirty(false);
  await d.freshThen(() => {});
  assert.equal(d.getDb().products[0].name, 'Cu', 'vừa có thay đổi trong lúc chờ tải: không đè bằng bản hub');
  assert.equal(d.getBase(), 100);
  const e = ao(aoRemote, { fetch: () => new Promise(() => {}), setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x) });
  const t0 = Date.now(); let ran3 = false;
  await e.client.freshThen(() => { ran3 = true; });
  assert.ok(ran3 && Date.now() - t0 >= 2900 && Date.now() - t0 < 20000, 'hub không trả lời: chờ ~3s rồi vẫn lưu (cận trên rộng cho CI chậm, 2.41.12 S8-6)');
  assert.ok(/Promise\.race\(\[fetchServer\('freshThen', freshTag\(\)\), wait\]\)\n\s*\.then\(function\(server\)\{ takeServer\(server, true\); \}\)\n\s*\.catch\(function\(\)\{\}\)[^\n]*\n\s*\.then\(function\(\)\{ freshing = false; fn\(\); return true; \}\);/.test(PAGE), 'lỗi khi áp cũng không làm freshing kẹt');
});
test('2.39.10 nút lưu Bán lẻ/Thuốc chén/Nhập hàng đi qua freshThen; tải lại khi focus/visible/online; chấm vàng > 60s', () => {
  assert.ok(PAGE.includes("case 'save-retail': freshThen(saveRetail); break;") && PAGE.includes("case 'save-remedy': freshThen(saveRemedy); break;"));
  assert.ok(PAGE.includes("nf.addEventListener('submit', function(e){ e.preventDefault(); freshThen(saveNhap); });"));
  assert.ok(!/addEventListener\('submit', saveNhap\)/.test(PAGE));
  assert.ok(PAGE.includes("window.addEventListener('online', function(){ syncKick(); });"));
  assert.ok(/visibilitychange[\s\S]{0,120}syncKick\(\)/.test(PAGE) && PAGE.includes('function kickAll(){ refreshAutoDates(); pushPendingNow(); autoRefresh();'));
  assert.ok(/function autoRefresh\(\)\{\n  renderSyncLine\(\);[^\n]*\n  if \(refreshing \|\| authLost \|\| dirty \|\| conflictOpen \|\| doc\.hidden\) return/.test(PAGE), 'autoRefresh không còn bị busyEditing chặn');
  assert.ok(/\.syncm\[data-st=warn\] \.syncm__d\{background:#FEBC2E\}/.test(PAGE) && /\.sbs\[data-st=warn\]::before\{background:#FEBC2E\}/.test(PAGE));
});
test('2.39.10 renderSyncLine: khớp hub trong 60s → xanh; quá 60s → vàng (warn); lỗi vẫn đỏ', () => {
  const { c, els } = deskChart([2026, 10, 18, 12], []);
  const L = els['#syncLine'];
  c.setLastSyncOk(c.nowMs()); c.setLastFresh(c.nowMs() - 59000); c.renderSyncLine();
  assert.equal(L.attrs['data-st'], 'ok');
  c.setLastFresh(c.nowMs() - 61000); c.renderSyncLine();
  assert.equal(L.attrs['data-st'], 'warn');
  c.noteSyncFailure('x', true, true);
  assert.equal(L.attrs['data-st'], 'err', 'lỗi ưu tiên hơn cảnh báo');
});
test('W7: sanitize giữ oname khi thiếu oid', () => {
  const out = app.sanitize({
    products: [{ id: 'p1', name: 'Cam thảo', stock: 10, costPrice: 50 }],
    transactions: [{ id: 't1', date: '2026-11-06', type: 'BAN', productId: 'p1', qty: 1, price: 60, total: 60, oname: 'Bán lẻ' }],
    prescriptions: []
  });
  assert.equal(out.transactions[0].oname, 'Bán lẻ');
  assert.equal(out.transactions[0].oid, undefined);
});
test('W8: khóa tên sản phẩm gộp khoảng trắng và NFC (trùng bị loại)', () => {
  const mk = (a, b) => app.sanitize({
    products: [{ id: 'p1', name: a, stock: 1, costPrice: 1 }, { id: 'p2', name: b, stock: 1, costPrice: 1 }],
    transactions: [], prescriptions: []
  }).products.length;
  assert.equal(mk('Cam  Thảo', 'Cam Thảo'), 1);
  assert.equal(mk('Thảo', 'Thảo'), 1);
  assert.equal(mk('Cam Thảo', 'Cam Thao'), 2);
});
test('sanitize: loại bỏ oname khi trùng với oid (tránh hiển thị ID thay vì ngày nhập)', () => {
  const out = app.sanitize({
    products: [{ id: 'p1', name: 'Cam thảo', stock: 10, costPrice: 50 }],
    transactions: [
      { id: 't1', date: '2026-11-06', type: 'NHAP', productId: 'p1', qty: 5, price: 50, total: 250, oid: 'IM_123', oname: 'IM_123' },
      { id: 't2', date: '2026-11-06', type: 'BAN', productId: 'p1', qty: 1, price: 60, total: 60, oid: 'ord_456', oname: 'Bán lẻ' }
    ],
    prescriptions: []
  });
  assert.equal(out.transactions[0].oid, 'IM_123');
  assert.equal(out.transactions[0].oname, undefined, 'oname trùng oid phải bị loại bỏ');
  assert.equal(out.transactions[1].oid, 'ord_456');
  assert.equal(out.transactions[1].oname, 'Bán lẻ', 'oname thật phải được giữ');
});

test('busyEditing: tạm hoãn làm mới khi có giỏ hàng bán lẻ chưa lưu', () => {
  const client = loadClient();
  client.setActiveTag(null);
  client.setRetailItems([]);
  assert.equal(client.busyEditing(), false);
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 50 }]);
  assert.equal(client.busyEditing(), true, 'có dòng trong giỏ hàng bán lẻ phải coi là đang bận');
  client.setRetailItems([]);
  assert.equal(client.busyEditing(), false, 'sau khi xóa giỏ hàng thì không còn bận');
});

test('busyEditing: tạm hoãn làm mới khi đang soạn đơn thuốc hoặc đơn nhập', () => {
  const client = loadClient();
  client.setActiveTag(null);
  client.setRemedyItems([]);
  client.setNhapList([]);
  assert.equal(client.busyEditing(), false);
  client.setRemedyItems([{ productId: 'p1', grams: 10 }]);
  assert.equal(client.busyEditing(), true, 'đơn thuốc chén chưa lưu phải coi là đang bận');
  client.setRemedyItems([]);
  client.setNhapList([{ pid: 'p1', name: 'A', qty: 1, price: 10 }]);
  assert.equal(client.busyEditing(), true, 'tờ ghi nhập chưa lưu phải coi là đang bận');
  client.setNhapList([]);
  assert.equal(client.busyEditing(), false);
});

test('autoRefresh: không ghi đè nếu máy bắt đầu sửa trong lúc đang tải', async () => {
  const remote = { products: [{ id: 'p1', name: 'Server', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' }; /* 2.41.13 CT-A1 */
  let client;
  const fetchStub = async () => {
    client.setDirty(true);
    client.getDb().products[0].name = 'VuaSua';
    return { status: 200, json: async () => ({ success: true, data: remote }) };
  };
  client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [{ id: 'p1', name: 'DangXem', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100);
  client.setDirty(false);
  client.setActiveTag(null);
  await client.autoRefresh();
  assert.equal(client.getDb().products[0].name, 'VuaSua', 'bản vừa sửa trên máy phải được giữ');
  assert.equal(client.isDirty(), true);
});

/* 2.41.14 (việc BX): iPhone Nhập hàng gõ "tho" chỉ thấy nửa dòng gợi ý: .card{overflow:hidden} của #nhapBox cắt danh sách tràn xuống dưới thẻ (đo Chromium 390x460: đáy thẻ 318, danh sách 276–406). Bán lẻ/Thuốc chén đã mở overflow từ trước. */
test('2.41.14 điện thoại: thẻ Nhập hàng không cắt danh sách gợi ý tên (overflow:visible như Bán lẻ/Thuốc chén)', () => {
  const css = PAGE.replace(/\r\n/g, '\n');
  const m = /@media \(max-width:640px\)\{[\s\S]*?\n(#retailBox,#remedyBox,#nhapBox)\{overflow:visible\}/.exec(css);
  assert.ok(m, 'luật overflow:visible cho #nhapBox trong @media (max-width:640px)');
  assert.ok(/^\.card\{[^}]*overflow:hidden/m.test(css), 'tiền đề: .card vẫn overflow:hidden (nếu bỏ thì xem lại test này)');
});

test('2.41.13 autoRefresh: hộp xung đột mở trong lúc tải thì không áp bản hub (takeServer chặn)', async () => {
  const remote = { products: [{ id: 'p1', name: 'Server', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  let client;
  client = loadClient({ fetch: async () => { client.setConflictOpen(true); return { status: 200, json: async () => ({ success: true, data: remote }) }; } });
  client.setDb({ products: [{ id: 'p1', name: 'DangXem', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100); client.setDirty(false); client.setActiveTag(null);
  assert.equal(await client.autoRefresh(), false);
  assert.equal(client.getDb().products[0].name, 'DangXem');
  assert.equal(client.getBase(), 100);
});


/*
  Fuzz này cố ý KHÔNG dựng các mục sau (các mục này có ca test riêng trong file, tìm theo tên hàm):
  - khôi phục từ file JSON
  - màn đối soát recFix / recFixAll
  - sửa hoặc xóa vị thuốc
  - đồng bộ máy chủ và autoRefresh
  - dòng dữ liệu cũ sinh từ bản Worker
  Mỗi chuỗi bắt đầu từ kho trống. Kho thật còn dữ liệu di sản, test này không dựng lại kho đó.
  Seed: biến môi trường KHO_FUZZ_SEED, mặc định 20261107.
*/
function rng32(seed){
  let a = seed >>> 0;
  return function(){
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function irand(rng, n){ return Math.floor(rng() * n); }
function qtyStep(rng, min, max, step){
  const lo = Math.round(min / step);
  const hi = Math.round(max / step);
  if (hi <= lo) return lo * step;
  return (lo + irand(rng, hi - lo + 1)) * step;
}

function stockDom(){
  const els = new Map();
  const checks = [];
  function ensure(id){
    if (!els.has(id)) {
      els.set(id, {
        id, value: '', textContent: '', hidden: false, style: {},
        classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
        setAttribute(){}, getAttribute(){ return null; }, removeAttribute(){},
        hasAttribute(){ return false; },
        appendChild(child){ return child; }, remove(){}, focus(){}, select(){}, click(){},
        querySelector(){ return null; }, querySelectorAll(){ return []; },
        addEventListener(){}, removeEventListener(){}, dispatchEvent(){ return true; }
      });
    }
    return els.get(id);
  }
  const need = new Set(['txEditName', 'txEditQty', 'txEditPrice', 'remedyUnitPrice', 'remedyThang']);
  const document = {
    readyState: 'loading',
    documentElement: ensure('html'),
    body: ensure('body'),
    activeElement: null,
    querySelector(sel){
      const m = /^#([\w-]+)$/.exec(String(sel));
      if (!m) return null;
      if (!need.has(m[1]) && !els.has(m[1])) return null;
      return ensure(m[1]);
    },
    querySelectorAll(sel){
      if (sel === '#mergeList input[type=checkbox]') return checks;
      return [];
    },
    createElement(){ return ensure('n' + els.size); },
    createElementNS(){ return ensure('n' + els.size); },
    addEventListener(){}, removeEventListener(){}
  };
  return {
    document,
    checks,
    set(id, value){ ensure(id).value = String(value); }
  };
}

test('chuỗi thao tác ngẫu nhiên giữ tồn bằng nhập trừ bán', (t) => {
  const SEED = Number(process.env.KHO_FUZZ_SEED || 20261107);
  const SEQUENCES = 2000;
  const dom = stockDom();
  const fuzz = loadClient({
    document: dom.document,
    confirm: () => true,
    fetch: () => Promise.resolve({
      status: 200,
      json: async () => ({ success: true, updatedAt: 1 })
    })
  });
  const rng = rng32(SEED);
  const ran = { nhap: 0, retail: 0, remedy: 0, edit: 0, delete: 0 };
  const blocked = { nhap: 0, retail: 0, remedy: 0, edit: 0, delete: 0 };
  const idle = { nhap: 0, retail: 0, remedy: 0, edit: 0, delete: 0 };

  function snap(){
    const db = fuzz.getDb();
    return JSON.stringify({
      p: db.products.map(p => [p.id, p.stock]),
      t: db.transactions.map(t => [t.id, t.qty, t.oid || '', t.retail ? 1 : 0])
    });
  }
  function check(log){
    const bad = fuzz.reconcileList();
    if (!bad.length) return;
    const detail = bad.map(r => r.name + ' tồn ' + r.stock + ' lịch sử ' + r.calc + ' lệch ' + r.diff).join('; ');
    assert.fail('Lệch sau ' + log.length + ' bước: ' + detail + '\n' + JSON.stringify(log));
  }
  function run(kind, op, log, fn){
    const before = snap();
    try { fn(); }
    catch (e) { assert.fail(JSON.stringify(op) + ' ném lỗi: ' + e.message + '\n' + JSON.stringify(log)); }
    if (snap() === before) idle[kind] += 1;
    else ran[kind] += 1;
    log.push(op);
    check(log);
  }

  for (let seq = 0; seq < SEQUENCES; seq++) {
    fuzz.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
    fuzz.setDirty(false);
    const log = [{ seed: SEED, seq }];
    const steps = 15 + irand(rng, 25);
    for (let step = 0; step < steps; step++) {
      const db = fuzz.getDb();
      const bag = ['nhap'];
      if (db.products.some(p => p.stock >= 0.01)) bag.push('retail', 'retail');
      if (db.products.some(p => p.stock >= 0.05)) bag.push('remedy');
      if (db.transactions.length) bag.push('edit', 'edit', 'delete');
      const kind = bag[irand(rng, bag.length)];

      if (kind === 'nhap') {
        const makeNew = db.products.length === 0 || (db.products.length < 5 && rng() < 0.45);
        let entry;
        if (makeNew) {
          entry = {
            pid: null,
            name: 'Vi ' + String.fromCharCode(65 + db.products.length),
            qty: qtyStep(rng, 0.5, 4, 0.01),
            price: (20 + irand(rng, 180)) * 1000
          };
        } else {
          const p = db.products[irand(rng, db.products.length)];
          entry = { pid: p.id, name: p.name, qty: qtyStep(rng, 0.1, 2, 0.01), price: p.costPrice || 50000 };
        }
        run('nhap', { op: 'nhap', ...entry }, log, () => { fuzz.setNhapList([entry]); fuzz.saveNhap(); });
      } else if (kind === 'retail') {
        const ps = db.products.filter(p => p.stock >= 0.01);
        const p = ps[irand(rng, ps.length)];
        const kg = qtyStep(rng, 0.01, Math.min(p.stock, 1.5), 0.01);
        const amount = Math.round(kg * (Number(p.costPrice) + 20000));
        run('retail', { op: 'retail', pid: p.id, kg, amount }, log, () => {
          fuzz.setRetailItems([{ pid: p.id, kg, amount }]);
          fuzz.saveRetail();
        });
      } else if (kind === 'remedy') {
        const ps = db.products.filter(p => p.stock >= 0.05);
        const p = ps[irand(rng, ps.length)];
        const thang = 1 + irand(rng, 10);
        const maxG = Math.floor(Math.min(p.stock, 1.2) / thang * 10000) / 10;
        if (maxG < 1) { blocked.remedy += 1; log.push({ op: 'remedy-bo-qua', ly: 'khong du ton cho so thang' }); continue; }
        const grams = qtyStep(rng, 1, maxG, 0.1);
        const kg = grams / 1000 * thang;
        const cost = kg * Number(p.costPrice || 0);
        const unitK = Math.ceil(cost / thang / 1000) + 1 + irand(rng, 40);
        run('remedy', { op: 'remedy', pid: p.id, grams, thang, unitK }, log, () => {
          dom.set('remedyThang', String(thang));
          dom.set('remedyUnitPrice', String(unitK));
          fuzz.setRemedyItems([{ productId: p.id, grams }]);
          fuzz.saveRemedy();
        });
      } else if (kind === 'edit') {
        const t = db.transactions[irand(rng, db.transactions.length)];
        const p = db.products.find(x => x.id === t.productId);
        if (!p) { blocked.edit += 1; log.push({ op: 'edit-bo-qua', ly: 'mat vi thuoc' }); continue; }
        const old = Number(t.qty);
        const stock = Number(p.stock);
        let raw;
        if (t.rx) {
          const thang = Number(t.thang) > 0 ? Number(t.thang) : 1;
          const maxG = Math.floor((old + stock) / thang * 10000) / 10;
          if (maxG < 0.5) { blocked.edit += 1; log.push({ op: 'edit-bo-qua', ly: 'khong du ton' }); continue; }
          raw = qtyStep(rng, 0.5, maxG, 0.1);
        } else if (t.type === 'BAN') {
          if (old + stock < 0.01) { blocked.edit += 1; log.push({ op: 'edit-bo-qua', ly: 'khong du ton' }); continue; }
          raw = qtyStep(rng, 0.01, old + stock, 0.01);
        } else {
          const lo = Math.max(0.01, Math.round((old - stock) * 100) / 100);
          if (old + 2 < lo) { blocked.edit += 1; log.push({ op: 'edit-bo-qua', ly: 'tranh ton am' }); continue; }
          raw = qtyStep(rng, lo, old + 2, 0.01);
        }
        const from = t.rx ? Number(t.g) : old;
        run('edit', { op: 'edit', id: t.id, type: t.type, rx: !!t.rx, thang: t.thang || 1, from, to: raw }, log, () => {
          fuzz.openTxEdit(t.id);
          dom.set('txEditQty', String(raw));
          fuzz.saveTxEdit();
        });
      } else if (kind === 'delete') {
        const ok = db.transactions.filter(t => {
          const p = db.products.find(x => x.id === t.productId);
          if (!p || t.type !== 'NHAP') return true;
          return Number(p.stock) - Number(t.qty) >= -1e-9;
        });
        if (!ok.length) { blocked.delete += 1; log.push({ op: 'delete-bo-qua', ly: 'tranh ton am' }); continue; }
        const t = ok[irand(rng, ok.length)];
        run('delete', { op: 'delete', id: t.id, type: t.type, qty: t.qty }, log, () => fuzz.delTx(t.id));
      }
    }
  }

  /* 2.13.0: không console.log trong test – stdout xen với kênh báo cáo của node --test gây lỗi "Unable to deserialize" (ngẫu nhiên). Dùng t.diagnostic. */
  t.diagnostic('Độ phủ seed ' + SEED);
  t.diagnostic('loại\tchạy\tchặn\tkhông đổi');
  for (const k of ['nhap', 'retail', 'remedy', 'edit', 'delete']) {
    t.diagnostic(k + '\t' + ran[k] + '\t' + blocked[k] + '\t' + idle[k]);
  }
  for (const k of Object.keys(ran)) assert.ok(ran[k] > 0, k + ' không chạy lần nào');
  assert.ok(ran.edit > blocked.edit + idle.edit, 'sửa bị bỏ qua nhiều hơn số lần chạy');
  assert.ok(ran.remedy > blocked.remedy + idle.remedy, 'đơn thuốc chén bị bỏ qua nhiều hơn số lần chạy');
});

test('cảnh báo tồn đọc stockDrift, không đọc câu tiếng Việt', async () => {
  const client = loadClient({
    fetch: async () => ({
      status: 200,
      json: async () => ({
        success: true,
        updatedAt: 1,
        warnings: ['"Hồng Hoa": tồn 1.43 khác nhập − bán 1.42 (lệch 0.01)'],
        stockDrift: [{ id: 'P1', name: 'Hồng Hoa', stock: 1.43, calc: 1.42 }]
      })
    })
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  assert.equal(await client.pushState(false, false), true);
  assert.equal(client.getStockWarnText(), 'Tồn lệch so với lịch sử nhập − bán: Hồng Hoa.');
  const first = client.getStockWarnText();
  assert.equal(await client.pushState(false, false), true);
  assert.equal(client.getStockWarnText(), first);
});

test('câu warnings không có stockDrift thì không hiện toast tồn', async () => {
  const client = loadClient({
    fetch: async () => ({
      status: 200,
      json: async () => ({
        success: true,
        updatedAt: 1,
        warnings: ['"Hồng Hoa": tồn 1.43 khác nhập − bán 1.42 (lệch 0.01)']
      })
    })
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  assert.equal(await client.pushState(false, false), true);
  assert.equal(client.getStockWarnText(), '');
});

test('toast tồn lệch chỉ nêu 3 tên rồi số vị còn lại', async () => {
  const stockDrift = ['Một', 'Hai', 'Ba', 'Bốn', 'Năm'].map((name, i) => ({
    id: 'P' + i, name, stock: 2, calc: 1
  }));
  const client = loadClient({
    fetch: async () => ({
      status: 200,
      json: async () => ({ success: true, updatedAt: 1, stockDrift })
    })
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  assert.equal(await client.pushState(false, false), true);
  assert.equal(client.getStockWarnText(), 'Tồn lệch so với lịch sử nhập − bán: Một, Hai, Ba và 2 vị khác.');
});

function badgeDoc() {
  function mkBadge() {
    const el = makeEl();
    el.hidden = true; el._t = ''; el.kids = []; el.href = '';
    el.appendChild = function(k) { el.kids.push(k); return k; };
    Object.defineProperty(el, 'textContent', {
      get() { return el._t + el.kids.map(k => k.textContent).join(''); },
      set(v) { el._t = String(v); el.kids = []; }
    });
    return el;
  }
  const badge = mkBadge();
  const drop = mkBadge();
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(sel) { return sel === '#syncBadge' ? badge : sel === '#syncDiscard' ? drop : null; },
    querySelectorAll() { return []; },
    createElement() { return mkBadge(); },
    createElementNS() { return makeEl(); },
    createTextNode(s) { return { textContent: String(s) }; },
    addEventListener() {}, removeEventListener() {}
  };
  return { doc, badge, drop };
}

test('401 pushState (page.js thật): giữ dirty, authLost, không hẹn lại, ẩn nút bỏ nháp', async () => {
  const { doc, badge, drop } = badgeDoc();
  let fetches = 0;
  const client = loadClient({
    document: doc,
    setTimeout() { return 0; }, clearTimeout() {},
    fetch: async () => { fetches++; return { status: 401, json: async () => ({ success: false, error: 'Thiết bị chưa được duyệt', code: 'device_not_approved' }) }; }
  });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  const ok = await client.pushState(true, false);
  assert.equal(ok, false);
  assert.equal(client.isDirty(), true);
  assert.equal(client.isAuthLost(), true);
  assert.equal(client.isSyncRejected(), false);
  assert.equal(client.hasSyncRetry(), false);
  assert.equal(drop.hidden, true);
  assert.equal(badge.hidden, false);
  assert.match(badge.textContent, /chưa được duyệt hoặc đã bị thu hồi/);
  assert.match(badge.textContent, /Thay đổi chưa gửi vẫn được giữ/);
  assert.equal(badge.kids[0].href, '/auth/join');
  assert.equal(fetches, 1);
});

test('401 pullState thủ công (page.js thật): không ghi đè db, không đổi dirty', async () => {
  const { doc } = badgeDoc();
  const client = loadClient({
    document: doc,
    fetch: async () => ({ status: 401, json: async () => ({ success: false, error: 'Thiết bị chưa được duyệt', code: 'device_not_approved' }) })
  });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(1);
  client.setDirty(true);
  const before = JSON.stringify(client.getDb());
  const ok = await client.pullState(true);
  assert.equal(ok, false);
  assert.equal(JSON.stringify(client.getDb()), before);
  assert.equal(client.isDirty(), true);
  assert.equal(client.isAuthLost(), true);
  assert.equal(client.isSyncRejected(), false);
});

test('401 autoRefresh (page.js thật): một lần rồi không gọi fetch nữa', async () => {
  const { doc } = badgeDoc();
  let fetches = 0;
  const client = loadClient({
    document: doc,
    fetch: async () => { fetches++; return { status: 401, json: async () => ({ success: false, error: 'Thiết bị chưa được duyệt', code: 'device_not_approved' }) }; }
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  client.setDirty(false);
  assert.equal(await client.autoRefresh(), false);
  assert.equal(client.isAuthLost(), true);
  const n = fetches;
  assert.equal(await client.autoRefresh(), false);
  assert.equal(fetches, n);
});

test('401 discard khi authLost (page.js thật): không confirm, không fetch, giữ nháp', async () => {
  const { doc } = badgeDoc();
  let confirms = 0, fetches = 0;
  const client = loadClient({
    document: doc,
    confirm() { confirms++; return true; },
    fetch: async () => { fetches++; return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 9, moneyUnit: 'dong' } }) }; }
  });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  client.setAuthLost(true);
  assert.equal(await client.discardUnsynced(), false);
  assert.equal(confirms, 0);
  assert.equal(fetches, 0);
  assert.equal(client.isDirty(), true);
  assert.equal(client.isAuthLost(), true);
});

test('401 discard thành công (page.js thật): tải file nháp, lấy bản máy chủ, xóa cờ và huy hiệu', async () => {
  const { doc, badge, drop } = badgeDoc();
  const client = loadClient({
    document: doc,
    confirm: () => true,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'May chu', stock: 2, costPrice: 2 }], transactions: [], prescriptions: [], updatedAt: 900, moneyUnit: 'dong' } }) })
  });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  client.setDirtySince(1);
  client.setSyncErrorShown(true);
  client.setSyncRejected(true);
  client.setSyncDetail('trùng tên');
  client.renderSyncBadge();
  assert.equal(drop.hidden, false);
  assert.equal(await client.discardUnsynced(), true);
  /* B15: renderAll không còn viết hoa tên trong db; tên lấy từ máy chủ giữ nguyên. */
  assert.equal(client.getDb().products[0].name, 'May chu');
  assert.equal(client.isDirty(), false);
  assert.equal(client.isSyncRejected(), false);
  assert.equal(badge.hidden, true);
  assert.equal(drop.hidden, true);
});

test('401 discard thất bại khi pullState mất mạng (page.js thật): huy hiệu, nút và nháp vẫn còn', async () => {
  const { doc, badge, drop } = badgeDoc();
  const client = loadClient({
    document: doc,
    confirm: () => true,
    fetch: async () => { throw new Error('mất mạng'); }
  });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  client.setDirtySince(1);
  client.setSyncErrorShown(true);
  client.setSyncRejected(true);
  client.setSyncDetail('trùng tên');
  client.renderSyncBadge();
  const before = JSON.stringify(client.getDb());
  assert.equal(await client.discardUnsynced(), false);
  assert.equal(client.isDirty(), true);
  assert.equal(client.isSyncRejected(), true);
  assert.equal(client.isSyncErrorShown(), true);
  assert.equal(JSON.stringify(client.getDb()), before);
  assert.equal(badge.hidden, false);
  assert.equal(drop.hidden, false);
  assert.equal(client.isAuthLost(), false);
});
function fakeClock(y, moIdx, d, h) {
  const RealDate = Date;
  let now = new RealDate(y, moIdx, d, h || 12, 0, 0);
  function FakeDate(...args) {
    if (args.length === 0) return new RealDate(now.getTime());
    return new RealDate(...args);
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = () => now.getTime();
  FakeDate.parse = RealDate.parse.bind(RealDate);
  FakeDate.UTC = RealDate.UTC.bind(RealDate);
  FakeDate.setNow = (yy, mm, dd, hh) => { now = new RealDate(yy, mm, dd, hh == null ? 12 : hh, 0, 0); };
  FakeDate.setTs = ts => { now = new RealDate(ts); };
  return FakeDate;
}

function dateDoc() {
  function mkInput(id) {
    const attrs = {};
    const listeners = {};
    const el = {
      id, value: '', tagName: 'INPUT', checked: false, disabled: false,
      style: {}, dataset: {}, children: [],
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute() {}, hasAttribute() { return false; },
      appendChild(c) { el.children.push(c); return c; },
      remove() {}, focus() {}, select() {}, click() {},
      addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
      removeEventListener() {},
      fire(ev) { (listeners[ev] || []).forEach(fn => fn()); },
      querySelector() { return null; }, querySelectorAll() { return []; }
    };
    return el;
  }
  const els = {
    '#retailDate': mkInput('retailDate'),
    '#retailDateNative': mkInput('retailDateNative'),
    '#remedyDate': mkInput('remedyDate'),
    '#remedyDateNative': mkInput('remedyDateNative'),
    '#impSearch': mkInput('impSearch'),
    '#impSearchList': mkInput('impSearchList'),
    '#expMonth': mkInput('expMonth'),
    '#expMonthNative': mkInput('expMonthNative'),
    '#statExportDay': makeEl()
  };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(sel) { return els[sel] || null; },
    querySelectorAll() { return []; },
    createElement() { return makeEl(); },
    createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  return { doc, els };
}

const dIso = (els, id) => { const v = els['#' + id].value.split('/'); return v.length === 3 ? v[2] + '-' + v[1] + '-' + v[0] : ''; };
test('ngày tự động: init D, qua D+1 gọi refresh thì cả hai ô chuyển sang D+1', () => {
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { doc, els } = dateDoc();
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {} });
  client.initDates();
  assert.equal(dIso(els, 'retailDate'), '2026-11-07');
  assert.equal(dIso(els, 'remedyDate'), '2026-11-07');
  FakeDate.setNow(2026, 10, 8, 12);
  client.refreshAutoDates();
  assert.equal(dIso(els, 'retailDate'), '2026-11-08');
  assert.equal(dIso(els, 'remedyDate'), '2026-11-08');
});

test('ngày tự động: không sự kiện nào, saveRetail và saveRemedy vẫn ghi D+1', () => {
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { doc, els } = dateDoc();
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {}, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  client.initDates();
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  FakeDate.setNow(2026, 10, 8, 12);
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 2000 }]);
  client.saveRetail();
  assert.equal(client.getDb().transactions.at(-1).date, '2026-11-08');
  assert.equal(dIso(els, 'retailDate'), '2026-11-08');
});

test('todayISO đúng 00:30 giờ Việt Nam và saveNhap không đổi hành vi', (t) => {
  /* 2.41.13 CT-A4: mốc tuyệt đối Date.UTC + múi giờ máy VN (đặt trong test), không phụ thuộc múi giờ máy chạy test. */
  const oldTZ = process.env.TZ; process.env.TZ = 'Asia/Ho_Chi_Minh';
  t.after(() => { if (oldTZ === undefined) delete process.env.TZ; else process.env.TZ = oldTZ; });
  const FakeDate = fakeClock(2026, 10, 8, 0);
  FakeDate.setTs(Date.UTC(2026, 10, 7, 16, 59));
  assert.equal(loadClient({ Date: FakeDate }).todayISO(), '2026-11-07', '23:59 VN vẫn là hôm trước');
  FakeDate.setTs(Date.UTC(2026, 10, 7, 17, 30));
  const { doc } = dateDoc();
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {}, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  assert.equal(client.todayISO(), '2026-11-08');
  client.initDates();
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  client.setNhapList([{ pid: null, name: 'A', qty: 1, price: 1000 }]);
  client.saveNhap();
  assert.equal(client.getDb().transactions.at(-1).date, '2026-11-08');
  assert.equal(client.getDb().transactions.at(-1).type, 'NHAP');
});

test('2.38.3 mở tab (activate) gọi refreshAutoDates: sang ngày mới, bấm tab thì ô ngày tờ = ngày mới', () => {
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { els } = dateDoc();
  const env = makeTabEnv(null);
  env.doc.querySelector = s => (s === '#tabs' ? env.nav : els[s] || null);
  const client = loadClient({ document: env.doc, localStorage: env.LS, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {} });
  client.initDates();
  client.initTabs();
  assert.equal(dIso(els, 'retailDate'), '2026-11-07');
  FakeDate.setNow(2026, 10, 8, 12);
  env.clickTab('retailBox');
  assert.equal(dIso(els, 'retailDate'), '2026-11-08');
});

test('giá nhập gần nhất: hai lần nhập 120 và 135 hiện (135)', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 100000 }], transactions: [
    { id: 't1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 120000, total: 120000, ts: 1000 },
    { id: 't2', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 135000, total: 135000, ts: 2000 }
  ], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const m = client.latestImportMap();
  assert.equal(m['p1'], 135000);
  assert.equal(client.importParen(m['p1']), '(135)');
});

test('giá nhập: chỉ có costPrice thì dùng costPrice, không có gì thì không hiện', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 42600 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const m = client.latestImportMap();
  assert.equal(m['p1'], undefined);
  const client2 = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  client2.setDb({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 0 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  assert.equal(client2.latestImportMap()['p1'], undefined);
  assert.equal(client.importParen(0), '');
  assert.equal(client.importParen(42600), '(42,6)');
});

test('giá vốn lịch sử: cost chia qty theo nghìn, không có vốn thì ẩn', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  assert.equal(client.costParen(27000, 0.2), '(135)');
  assert.equal(client.costParen(undefined, 1), '');
  assert.equal(client.costParen(13500, 0), '');
});

test('lịch sử bán: mặc định trang 1 đúng 10 đơn gần nhất, đơn thứ 11 nằm sau, đơn 12 dòng gộp thành 1, dòng không oid là single', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const mk = (n, date, ts) => ({ id: 't' + n, date, type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts, oid: 'OD_' + n, oname: 'Bán lẻ' });
  const txs = [];
  txs.push(mk(1, '2026-11-08', 5001), mk(2, '2026-11-08', 5002));
  for (let i = 3; i <= 7; i++) txs.push(mk(i, '2026-11-07', 4000 + i));
  for (let i = 8; i <= 10; i++) txs.push(mk(i, '2026-11-06', 3000 + i));
  for (let i = 11; i <= 14; i++) txs.push(mk(i, '2026-11-05', 2000 + i));
  // một đơn 12 dòng nhưng cùng oid
  txs.push(mk('big', '2026-11-04', 1000));
  for (let i = 0; i < 11; i++) txs.push({ id: 'big' + i, date: '2026-11-04', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 999, oid: 'OD_big', oname: 'Bán lẻ' });
  // một dòng không oid
  txs.push({ id: 'single', date: '2026-11-04', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 900, retail: true });
  // đơn thuốc chén (rx)
  txs.push({ id: 'rx1', date: '2026-11-04', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 901, rx: true });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 100, costPrice: 1000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const data = client.historyData('exp', null);
  // 17 dòng: 14 đơn OD_1..OD_14, 1 đơn gộp OD_big (12 dòng), 2 dòng không oid (single, rx1)
  assert.equal(data.rows.length, 17);
  // Trang 1 = 10 dòng mới nhất: 2 hôm nay + 5 hôm qua + 3 hôm kia
  const firstPage = data.rows.slice(0, 10).map(r => r.group ? r.oid : r.tx.id);
  // Mảng từ vm khác realm nên so bằng JSON, không dùng deepStrictEqual.
  assert.equal(JSON.stringify(firstPage), JSON.stringify(['OD_2', 'OD_1', 'OD_7', 'OD_6', 'OD_5', 'OD_4', 'OD_3', 'OD_10', 'OD_9', 'OD_8']));
  // Đơn thứ 11 (ngày 05) không nằm trong trang 1
  assert.equal(data.rows[10].oid, 'OD_14');
  assert.equal(data.rows[10].date, '2026-11-05');
  assert.equal(firstPage.includes('OD_14'), false);
  // Đơn 12 dòng cùng oid gộp thành đúng 1 dòng, n = 12
  const big = data.rows.filter(r => r.oid === 'OD_big');
  assert.equal(big.length, 1);
  assert.equal(big[0].group, true);
  assert.equal(big[0].n, 12);
  // Dòng không oid: mỗi dòng là một single, không gộp
  const singles = data.rows.filter(r => r.single).map(r => r.tx.id).sort();
  assert.equal(JSON.stringify(singles), JSON.stringify(['rx1', 'single']));
});

test('lịch sử bán: trang 1 chỉ hiện 10 dòng, bấm sang trang 2 (nút Sau) hiện 5 dòng còn lại', () => {
  const els = new Map();
  function ensure(id) {
    if (!els.has(id)) els.set(id, { id, value: '', textContent: '', hidden: false, style: {}, dataset: {}, children: [], classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } }, setAttribute(){}, getAttribute(){ return null; }, removeAttribute(){}, hasAttribute(){ return false; }, appendChild(c){ els.get(id).children.push(c); return c; }, remove(){}, focus(){}, select(){}, click(){}, addEventListener(){}, removeEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; } });
    return els.get(id);
  }
  ensure('expBody'); ensure('expCount'); ensure('expPager');
  const body = els.get('expBody');
  body.appendChild = function(c){ body.children.push(c); return c; };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(sel) { const m = /^#([\w-]+)$/.exec(String(sel)); return m && els.has(m[1]) ? els.get(m[1]) : null; },
    querySelectorAll() { return []; },
    createElement(tag) { const e = makeEl(); e.tagName = String(tag || '').toUpperCase(); e.appendChild = function(c){ e.children.push(c); return c; }; return e; },
    createElementNS() { return makeEl(); },
    createTextNode(s) { return { textContent: String(s) }; },
    addEventListener() {}, removeEventListener() {}
  };
  const client = loadClient({ document: doc, Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [];
  for (let i = 0; i < 15; i++) txs.push({ id: 'p' + i, date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 5000 + i, oid: 'OD_' + i, oname: 'Bán lẻ' });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 100, costPrice: 1000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.renderHistory('exp');
  assert.equal(body.children.length, 10, 'trang 1 chỉ 10 dòng');
  // Nút "Sau" (data-action=page, kind=exp, page=2) chạy: expPage = 2; renderHistory('exp')
  body.children.length = 0;
  client.setExpPage(2);
  client.renderHistory('exp');
  assert.equal(body.children.length, 5, 'trang 2 hiện 5 dòng còn lại (15 đơn - 10)');
});

test('lịch sử nhập: tìm "cam" ra Cam Thảo không dấu, xóa ô về 10 gần nhất, gợi ý đúng', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [
    { id: 'i1', date: '2026-11-08', type: 'NHAP', productId: 'p1', qty: 1, price: 10000, total: 10000, ts: 3000 },
    { id: 'i2', date: '2026-11-07', type: 'NHAP', productId: 'p2', qty: 1, price: 10000, total: 10000, ts: 2000 },
    { id: 'i3', date: '2026-11-06', type: 'NHAP', productId: 'p1', qty: 1, price: 11000, total: 11000, ts: 1000 },
    { id: 'g1', date: '2026-11-05', type: 'NHAP', productId: 'p1', qty: 1, price: 10000, total: 10000, ts: 500, oid: 'IM_g1' },
    { id: 'g2', date: '2026-11-05', type: 'NHAP', productId: 'p2', qty: 1, price: 10000, total: 10000, ts: 501, oid: 'IM_g1' }
  ];
  client.setDb({ products: [{ id: 'p1', name: 'Cam Thảo', stock: 10, costPrice: 10000 }, { id: 'p2', name: 'A', stock: 5, costPrice: 5000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const all = client.historyData('imp', null);
  // 3 đơn lẻ + 1 đơn gộp (IM_g1) = 4
  assert.equal(all.rows.length, 4);
  const found = client.historyData('imp', null, 'cam');
  // i1 + i3 + đơn gộp IM_g1 = 3
  assert.equal(found.rows.length, 3);
  const cleared = client.historyData('imp', null, '');
  assert.equal(cleared.rows.length, 4);
  assert.equal(client.normSearch('Cam Thảo'), client.normSearch('cam thao'));
});

test('(a) giá vốn lịch sử không đổi khi nhập thêm giá mới, tờ mới hiện giá mới', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [
    { id: 'n1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 135000, total: 135000, ts: 1000 },
    { id: 'b1', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 200000, total: 200000, cost: 135000, ts: 2000, retail: true }
  ];
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 135000 }], transactions: txs.slice(), prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  assert.equal(client.costParen(135000, 1), '(135)');
  // thêm lần nhập giá mới 150
  client.getDb().transactions.push({ id: 'n2', date: '2026-11-03', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 3000 });
  const m = client.latestImportMap();
  assert.equal(client.importParen(m['p1']), '(150)');
  const b = client.getDb().transactions.find(t => t.id === 'b1');
  assert.equal(client.costParen(b.cost, b.qty), '(135)');
});

test('(c) dòng không vốn hoặc số lượng 0 không hiện ngoặc, không NaN/Infinity', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  for (const [c, q] of [[undefined, 1], [null, 1], [135000, 0], [135000, -1], [0, 1]]) {
    const v = client.costParen(c, q);
    assert.equal(v, '');
    assert.ok(!v.includes('NaN') && !v.includes('Infinity'));
  }
});

test('(e) phân trang: trang 3 mở rộng khi có hơn 20 đơn', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [];
  for (let i = 0; i < 25; i++) txs.push({ id: 't' + i, date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 5000 + i, oid: 'OD_' + i, oname: 'Bán lẻ' });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 100, costPrice: 1000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const d = client.historyData('exp', null);
  assert.equal(d.rows.length, 25);
  assert.equal(d.rows.slice(0, 10).length, 10);
  assert.equal(d.rows.slice(20, 30).length, 5);
  assert.equal(d.rows[10].ts, 5014);
  assert.equal(d.rows[20].ts, 5004);
});

test('(f) bindEvents chạy được khi DOM không có phần tử tháng của lịch sử nhập', () => {
  const { doc } = dateDoc();
  // dateDoc không có #impMonth, chỉ có #impSearch và #expMonth -> không lỗi
  const client = loadClient({ document: doc, Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  assert.ok(client);
  assert.doesNotThrow(() => client.bindEvents(), '2.41.13 CT-A3: gọi bindEvents thật');
  assert.equal(doc.querySelector('#impMonth'), null);
  assert.ok(doc.querySelector('#impSearch'));
});

test('(b) sửa số lượng dòng bán lẻ 1kg lên 2kg thì con số vốn vẫn là (135)', () => {
  const dom = stockDom();
  const client = loadClient({
    document: dom.document,
    Date: fakeClock(2026, 10, 8, 12),
    confirm: () => true,
    fetch: () => Promise.resolve({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 135000 }], transactions: [{ id: 'b1', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 200000, total: 200000, cost: 135000, ts: 2000, retail: true }], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  client.openTxEdit('b1');
  dom.set('txEditQty', '2');
  client.saveTxEdit();
  const t = client.getDb().transactions.find(x => x.id === 'b1');
  assert.equal(t.qty, 2);
  assert.equal(t.cost, 270000);
  assert.equal(client.costParen(t.cost, t.qty), '(135)');
});

test('(d) dòng thuộc đơn thuốc chén không hiện con số vốn', () => {
  function historyDoc() {
    const els = new Map();
    function ensure(id) {
      if (!els.has(id)) els.set(id, { id, value: '', textContent: '', hidden: false, style: {}, dataset: {}, children: [], classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } }, setAttribute(){}, getAttribute(){ return null; }, removeAttribute(){}, hasAttribute(){ return false; }, appendChild(c){ els.get(id).children.push(c); return c; }, remove(){}, focus(){}, select(){}, click(){}, addEventListener(){}, removeEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; } });
      return els.get(id);
    }
    ensure('expBody'); ensure('expCount'); ensure('expPager');
    // ghi đè appendChild của body để bắt tr
    els.get('expBody').appendChild = function(c){ els.get('expBody').children.push(c); return c; };
    const doc = {
      readyState: 'loading', hidden: false, activeElement: null,
      documentElement: makeEl(), body: makeEl(),
      querySelector(sel) {
        const m = /^#([\w-]+)$/.exec(String(sel));
        return m && els.has(m[1]) ? els.get(m[1]) : null;
      },
      querySelectorAll(sel) {
        if (sel === '#mergeList input[type=checkbox]') return [];
        return [];
      },
      createElement(tag) {
        const e = makeEl();
        e.tagName = String(tag || '').toUpperCase();
        e.appendChild = function(c){ e.children.push(c); return c; };
        return e;
      },
      createElementNS(ns, tag) { return makeEl(); },
      createTextNode(s) { return { textContent: String(s) }; },
      addEventListener() {}, removeEventListener() {}
    };
    return { doc, els };
  }
  const { doc, els } = historyDoc();
  const client = loadClient({
    document: doc,
    Date: fakeClock(2026, 10, 8, 12),
    setTimeout() { return 0; }, clearTimeout() {},
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  // rx mới nhất (ts 3000) nên lên đầu, retail cũ hơn (ts 2000) xuống sau
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 100, costPrice: 1000 }],
    transactions: [
      { id: 'r1', date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 2000, total: 2000, cost: 135000, ts: 3000, rx: true },
      { id: 'b1', date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 2000, total: 2000, cost: 135000, ts: 2000, retail: true }
    ], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  client.renderHistory('exp');
  const body = els.get('expBody');
  assert.equal(body.children.length, 2);
  // hàng đầu là rx (ts mới nhất) -> qty cell không có span con
  const qtyRx = body.children[0].children[2];
  assert.equal(qtyRx.children.length, 0, 'đơn thuốc chén không hiện ngoặc vốn');
  const qtyRetail = body.children[1].children[2];
  assert.equal(qtyRetail.children.length, 1, 'bán lẻ hiện ngoặc vốn');
});
// (g) phân trang tìm kiếm đã bao trong lịch sử nhập: tìm ra 3 từ dữ liệu gộp, hai trang 10 + phần còn lại
test('(g) tìm kiếm lịch sử nhập phân trang trên toàn bộ kết quả', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [];
  for (let i = 0; i < 15; i++) txs.push({ id: 's' + i, date: '2026-11-08', type: 'NHAP', productId: 'p1', qty: 1, price: 10000, total: 10000, ts: 5000 + i });
  client.setDb({ products: [{ id: 'p1', name: 'Cam Thảo', stock: 100, costPrice: 10000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const f = client.historyData('imp', null, 'cam');
  assert.equal(f.rows.length, 15);
  assert.equal(f.rows.slice(0, 10).length, 10);
  assert.equal(f.rows.slice(10, 20).length, 5);
});


test('parseBackup từ chối cùng mẫu server từ chối (tên, số, ngày, grams, thang)', () => {
  const base = () => ({
    app: 'quan-ly-kho',
    data: {
      moneyUnit: 'dong',
      products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 1 }],
      transactions: [],
      prescriptions: []
    }
  });
  const cases = [];
  let c = base(); c.data.products[0].name = 'A'.repeat(201); cases.push(['tên 201', c]);
  c = base(); c.data.products[0].stock = 1e6 + 1; cases.push(['stock lớn', c]);
  c = base(); c.data.transactions.push({ id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 1e308, price: 1, total: 1 }); cases.push(['qty 1e308', c]);
  c = base(); c.data.transactions.push({ id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: '1e309', price: 1, total: 1 }); cases.push(['qty 1e309', c]);
  c = base(); c.data.transactions.push({ id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 0, price: 1, total: 1 }); cases.push(['qty 0', c]);
  c = base(); c.data.transactions.push({ id: 't1', date: '2026-13-40', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 1 }); cases.push(['ngày sai', c]);
  c = base(); c.data.transactions.push({ id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 1e12 + 1 }); cases.push(['total lớn', c]);
  c = base(); c.data.prescriptions.push({ id: 'r1', name: 'D', total: 1, thang: 1, items: [{ productId: 'p1', grams: 0 }] }); cases.push(['grams 0', c]);
  c = base(); c.data.prescriptions.push({ id: 'r1', name: 'D', total: 1, thang: 0, items: [{ productId: 'p1', grams: 1 }] }); cases.push(['thang 0', c]);
  cases.forEach(([label, state]) => {
    assert.equal(app.parseBackup(JSON.stringify(state)), null, label);
  });
});

test('sanitize cắt tên quá dài và loại giao dịch ngoài luật', () => {
  const out = app.sanitize({
    products: [{ id: 'p1', name: 'A'.repeat(201), stock: 1, costPrice: 1 }],
    transactions: [{ id: 't1', date: '2026-01-01', type: 'NHAP', productId: 'p1', qty: 1e308, price: 1, total: 1 }],
    prescriptions: []
  });
  assert.equal(out.products[0].name.length, 200);
  assert.equal(out.transactions.length, 0);
});

test('qua nửa đêm refreshAutoDates render lại thống kê', () => {
  const FakeDate = fakeClock(2026, 10, 7, 23);
  const { doc, els } = dateDoc();
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {} });
  client.initDates();
  client.setDb({
    products: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong',
    transactions: [{ id: 't1', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 0 }]
  });
  client.renderStats();
  assert.equal(els['#statExportDay'].textContent, '1');
  FakeDate.setNow(2026, 10, 8, 1);
  client.refreshAutoDates();
  assert.equal(els['#statExportDay'].textContent, '0');
});


function presetDoc() {
  const els = {
    '#remedyBody': makeEl(), '#remedyName': makeEl(), '#remedyThang': makeEl(),
    '#remedyUnitPrice': makeEl(), '#remedyPreset': makeEl(),
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(sel) { return els[sel] || null; },
    querySelectorAll() { return []; },
    createElement() { return makeEl(); },
    createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  return { doc, els };
}

test('loadPreset cảnh báo khi đơn cũ có vị đã bị xóa', () => {
  const { doc, els } = presetDoc();
  const client = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 100 }],
    transactions: [], updatedAt: 0, moneyUnit: 'dong',
    prescriptions: [{ id: 'r1', name: 'D', total: 1000, thang: 1, items: [{ productId: 'p1', grams: 1 }, { productId: 'p2', grams: 2 }] }]
  });
  client.loadPreset('r1');
  assert.equal(client.getRemedyItems().length, 1);
  assert.match(els['#toastMsg'].textContent, /1 vị đã bị xóa/);
});


test('Enter exact chọn đúng vị theo data-pid, không lệch chỉ số khi DOM có mục thêm đầu', () => {
  const input = { value: 'Cam thảo' };
  const buttons = [
    { getAttribute(k) { return k === 'data-pid' ? 'other' : null; }, dispatchEvent() { this.hit = true; } },
    { getAttribute(k) { return k === 'data-pid' ? 'p1' : null; }, dispatchEvent() { this.hit = true; } },
    { getAttribute(k) { return k === 'data-pid' ? 'p2' : null; }, dispatchEvent() { this.hit = true; } }
  ];
  const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }, { id: 'p2', name: 'Cam thảo khô', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 1);
  assert.equal(buttons[1].hit, true);
  assert.equal(buttons[0].hit, undefined);
  assert.equal(buttons[2].hit, undefined);
});

test('Enter nhiều ứng viên không khớp: không chọn, không preventDefault', () => {
  const input = { value: 'Cam' };
  const buttons = [
    { getAttribute(k) { return k === 'data-pid' ? 'p1' : null; }, dispatchEvent() { this.hit = true; } },
    { getAttribute(k) { return k === 'data-pid' ? 'p2' : null; }, dispatchEvent() { this.hit = true; } }
  ];
  const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }, { id: 'p2', name: 'Cam chua', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 0);
  assert.equal(buttons.some(b => b.hit), false);
});

test('Enter đúng một ứng viên không khớp: pick nó', () => {
  const input = { value: 'Cam thảo' };
  const buttons = [
    { getAttribute(k) { return k === 'data-pid' ? 'p1' : null; }, dispatchEvent() { this.hit = true; } }
  ];
  const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 1);
  assert.equal(buttons[0].hit, true);
});
test('recFix kẹp tồn về 0 khi số lịch sử âm rất nhỏ', () => {
  const client = loadClient({
    setTimeout() { return 0; }, clearTimeout() {},
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 1e-9, costPrice: 100 }],
    transactions: [{ id: 't1', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 5e-10, price: 1, total: 1, cost: 0 }],
    prescriptions: [], updatedAt: 0, moneyUnit: 'dong'
  });
  client.recFix('p1');
  assert.equal(client.getDb().products[0].stock, 0);
});

test('resetDrafts xóa nháp bán lẻ, đơn thuốc, nhập hàng và dòng đang sửa', () => {
  const client = loadClient({ setTimeout() { return 0; }, clearTimeout() {} });
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 1 }]);
  client.setRemedyItems([{ productId: 'p1', grams: 1 }]);
  client.setNhapList([{ name: 'A', qty: 1, price: 1 }]);
  client.setTxEdit({ id: 't1' });
  client.resetDrafts();
  assert.equal(client.getRetailItems().length, 0);
  assert.equal(client.getRemedyItems().length, 0);
  assert.equal(client.getNhapList().length, 0);
  assert.equal(client.getTxEdit(), null);
});

test('backupBeforeRestore không chặn tự sao lưu ngày', async () => {
  class BlockedBlob { constructor(){ throw new Error('blocked'); } }
  const client = loadClient({ Blob: BlockedBlob, confirm: () => true });
  assert.equal(client.backupBeforeRestore(), false);
  assert.equal(client.backupLastDate(), '');
});

test('pushState 409 rỗng vẫn gộp (không X-Force), không đánh dấu từ chối vĩnh viễn', async () => {
  let puts = 0, force = '';
  const client = loadClient({
    confirm: () => false,
    setTimeout() { return 0; }, clearTimeout() {},
    fetch: async (url, opts = {}) => {
      if ((opts.method || 'GET') === 'PUT') {
        puts++;
        force = opts.headers && opts.headers['X-Force'] || '';
        if (puts === 1) return { status: 409, json: async () => { throw new Error('empty'); } };
        return { status: 200, json: async () => ({ success: true, updatedAt: 2 }) };
      }
      return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 2, moneyUnit: 'dong' } }) };
    }
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  await client.pushState(false, false);
  assert.equal(puts, 2);
  assert.equal(force, '');
  assert.equal(client.isSyncRejected(), false);
});

test('saveTxEdit NHAP cũ không đổi costPrice; NHAP mới nhất thì đổi', () => {
  const dom = stockDom();
  const client = loadClient({
    document: dom.document, confirm: () => true,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }],
    transactions: [
      { id: 'old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 100000, total: 100000, ts: 1000 },
      { id: 'new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }
    ], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  client.setBase(1);
  client.openTxEdit('old');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '150');
  client.saveTxEdit();
  assert.equal(client.getDb().products[0].costPrice, 200000);
  client.openTxEdit('new');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '250');
  client.saveTxEdit();
  assert.equal(client.getDb().products[0].costPrice, 250000);
});

test('2.41.11 saveTxEdit: phiếu NHAP giá 0 sửa thành >0 khi là mới nhất thì cập nhật giá vốn; phiếu cũ thì không', () => {
  const dom = stockDom();
  const client = loadClient({
    document: dom.document, confirm: () => true,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 3, costPrice: 100000 }],
    transactions: [
      { id: 'z0', date: '2026-10-01', type: 'NHAP', productId: 'p1', qty: 1, price: 0, total: 0, ts: 500 },
      { id: 'old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 100000, total: 100000, ts: 1000 },
      { id: 'new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 0, total: 0, ts: 2000 }
    ], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  client.setBase(1);
  client.openTxEdit('z0');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '90');
  client.saveTxEdit();
  assert.equal(client.getDb().products[0].costPrice, 100000);
  client.openTxEdit('new');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '250');
  client.saveTxEdit();
  const db = client.getDb();
  assert.equal(db.transactions.find(t => t.id === 'new').price, 250000);
  assert.equal(db.products[0].costPrice, 250000);
  assert.equal(client.lastImport('p1').id, 'new');
});

test('dòng bán lẻ/đơn thuốc/nhập thiếu số lượng bị giữ lại và báo, không lưu im lặng', () => {
  function rowDoc(sel) {
    const q = { value: '0', focus() {} };
    const row = { getAttribute() { return 'p1'; }, querySelector() { return q; } };
    const tb = { textContent: 'giu', querySelector() { return row; } };
    const doc = {
      readyState: 'loading', hidden: false, activeElement: null,
      documentElement: makeEl(), body: makeEl(),
      querySelector(s) { if (s === '#retailBody' || s === '#remedyBody') return tb; return null; },
      querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
      addEventListener() {}, removeEventListener() {}
    };
    return { doc, tb };
  }
  assert.equal(loadClient({ document: rowDoc('.retail-qty').doc }).commitRetailRow(), false);
  assert.equal(loadClient({ document: rowDoc('.remedy-qty').doc }).commitRemedyRow(), false);

  const nq = { value: '0', focus() {} };
  const ndoc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? { value: 'A' } : s === '#nhapQty' ? nq : s === '#nhapPrice' ? { value: '10' } : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: ndoc });
  c.setDb({ products: [{ id: 'p1', name: 'A', stock: 0, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.saveNhap({ preventDefault() {} });
  assert.equal(c.getDb().transactions.length, 0);
  assert.equal(nq.value, '0');
});

test('Enter gợi ý chỉ chọn exact hoặc một ứng viên, không chọn bừa item đầu', () => {
  function suggestDoc() {
    const input = { value: 'Cam thảo' };
    const buttons = [{ getAttribute(k) { return k === 'data-pid' ? 'p1' : null; }, dispatchEvent() { this.hit = true; } }, { getAttribute(k) { return k === 'data-pid' ? 'p2' : null; }, dispatchEvent() { this.hit = true; } }];
    const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
    const doc = {
      readyState: 'loading', hidden: false, activeElement: null,
      documentElement: makeEl(), body: makeEl(),
      querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
      querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
      addEventListener() {}, removeEventListener() {}
    };
    return { doc, input, buttons };
  }
  const { doc, input, buttons } = suggestDoc();
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }, { id: 'p2', name: 'Cam thảo khô', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 1);
  assert.equal(buttons[0].hit, true);
  input.value = 'Cam';
  prevented = 0; buttons.forEach(b => delete b.hit);
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 0);
  assert.equal(buttons.some(b => b.hit), false);
});

test('recFix không đổi tồn khi người dùng hủy xác nhận', () => {
  const client = loadClient({ confirm: () => false });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }],
    transactions: [{ id: 't1', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 1, cost: 0 }],
    prescriptions: [], updatedAt: 0, moneyUnit: 'dong'
  });
  client.recFix('p1');
  assert.equal(client.getDb().products[0].stock, 5);
});

test('sanitize giữ id/tên constructor, toString, __proto__', () => {
  const client = loadClient();
  const out = client.sanitize({
    products: [
      { id: 'constructor', name: 'Constructor', stock: 1, costPrice: 1 },
      { id: 'p2', name: '__proto__', stock: 1, costPrice: 1 },
      { id: 'p3', name: 'Bình thường', stock: 1, costPrice: 1 }
    ],
    transactions: [{ id: 'toString', date: '2026-11-10', type: 'NHAP', productId: 'p3', qty: 1, price: 1, total: 1 }],
    prescriptions: []
  });
  assert.equal(out.products.length, 3);
  assert.equal(out.transactions.length, 1);
});

test('invPage âm được kẹp về 1 khi render', () => {
  const body = makeEl();
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#invBody' ? body : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    createTextNode(s) { return { textContent: String(s) }; },
    addEventListener() {}, removeEventListener() {}
  };
  const client = loadClient({ document: doc });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  client.setInvPage(-5);
  client.renderInventory();
  assert.equal(client.getInvPage(), 1);
});

test('Enter chỉ có mục Tạo mới (không vị nào khớp): không chọn, preventDefault=0', () => {
  const input = { value: 'Rất không có vị' };
  const buttons = [
    { getAttribute(k) { return k === 'data-pid' ? null : null; }, dispatchEvent() { this.hit = true; } }
  ];
  const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 0);
  assert.equal(buttons[0].hit, undefined);
});

test('Enter vị khớp chính xác không có trong gợi ý hiển thị: không chọn', () => {
  const input = { value: 'Cam thảo' };
  const buttons = [
    { getAttribute(k) { return k === 'data-pid' ? 'p999' : null; }, dispatchEvent() { this.hit = true; } }
  ];
  const list = { hidden: false, querySelectorAll(sel) { return sel === '.sug__item' ? buttons : []; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#nhapSearch' ? input : s === '#nhapList' ? list : null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  let prevented = 0;
  c.onSuggestKey({ key: 'Enter', preventDefault() { prevented++; } }, 'nhap');
  assert.equal(prevented, 0);
  assert.equal(buttons[0].hit, undefined);
});


function limitDoc(els) {
  return {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return els[s] || null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
}
function limitStock() {
  const dom = stockDom();
  dom.set('toast', ''); dom.set('toastMsg', '');
  return dom;
}
function limitClient(dom, products, transactions = []) {
  const c = loadClient({
    document: dom.document, confirm: () => true,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  c.setDb({ products, transactions, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  return c;
}
const toastText = dom => dom.document.querySelector('#toastMsg').textContent;

test('checkLimits: commitRetailRow trả false khi kg vượt trần', () => {
  const row = {
    getAttribute() { return 'p1'; },
    querySelector(sel) {
      if (sel === '.retail-qty') return { value: '10000000', focus() {}, select() {} };
      if (sel === '.retail-money') return { value: '11', focus() {}, select() {} };
      return { value: '0', focus() {}, select() {} };
    }
  };
  const tb = { textContent: 'giu', querySelector() { return row; } };
  const els = { '#retailBody': tb, '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  const before = JSON.stringify(c.getDb());
  assert.equal(c.commitRetailRow(), false);
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.getRetailItems().length, 0);
  assert.equal(c.isDirty(), false);
  assert.match(els['#toastMsg'].textContent, /Số lượng vượt giới hạn/);
});

test('checkLimits: commitRemedyRow trả false khi gram vượt trần', () => {
  const row = {
    getAttribute() { return 'p1'; },
    querySelector(sel) {
      if (sel === '.remedy-qty') return { value: '2000000000', focus() {}, select() {} };
      return { value: '0', focus() {}, select() {} };
    }
  };
  const tb = { textContent: 'giu', querySelector() { return row; } };
  const els = { '#remedyBody': tb, '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  const before = JSON.stringify(c.getDb());
  assert.equal(c.commitRemedyRow(), false);
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.getRemedyItems().length, 0);
  assert.equal(c.isDirty(), false);
  assert.match(els['#toastMsg'].textContent, /Gram vượt giới hạn/);
});

test('checkLimits: saveNhap trả false khi nhập lượng vượt trần', () => {
  const nq = { value: '10000000', focus() {}, select() {} };
  const np = { value: '14', focus() {}, select() {} };
  const els = {
    '#nhapSearch': { value: 'Cam' }, '#nhapQty': nq, '#nhapPrice': np,
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  const before = JSON.stringify(c.getDb());
  c.saveNhap({ preventDefault() {} });
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(els['#toastMsg'].textContent, /Số lượng vượt giới hạn/);
});

test('checkLimits: saveRemedy thang 10001 bị từ chối: db không đổi, không dirty, có toast', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1000000, costPrice: 1 }]);
  dom.set('remedyThang', '10001'); dom.set('remedyUnitPrice', '1000');
  c.setRemedyItems([{ productId: 'p1', grams: 1000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRemedy();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số thang vượt giới hạn/);
});

test('checkLimits: saveRemedy vốn sau nhân vượt trần (1 thang × giá 1e13 đồng) bị từ chối', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1000000, costPrice: 1 }]);
  dom.set('remedyThang', '1'); dom.set('remedyUnitPrice', '10000000000');
  c.setRemedyItems([{ productId: 'p1', grams: 1000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRemedy();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('checkLimits: saveRemedy sát trần (1e6 kg, 1e12 đồng) vẫn lưu được', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1000000, costPrice: 1 }]);
  dom.set('remedyThang', '1'); dom.set('remedyUnitPrice', '1000000000');
  c.setRemedyItems([{ productId: 'p1', grams: 1000000000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRemedy();
  assert.notEqual(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), true);
  assert.doesNotMatch(toastText(dom), /vượt giới hạn/);
});

test('checkLimits: saveTxEdit qty 1e7 bị từ chối: db không đổi, không dirty, có toast', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  dom.set('txEditQty', '10000000'); dom.set('txEditPrice', '200');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('checkLimits: saveTxEdit giá 1e13 đồng bị từ chối: db không đổi, không dirty, có toast', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '10000000000');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('2.21.2 saveTxEdit: dòng NHAP có rx, hoàn tác khi giá thấp hơn vốn trả tồn đúng chiều', () => {
  const dom = limitStock();
  const tx = { id: 'r1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 100, total: 100, cost: 5000, ts: 2000, rx: true, thang: 1, g: 1000, oid: 'R1' };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 10, costPrice: 1 }], [tx]);
  c.openTxEdit('r1');
  dom.set('txEditQty', '2000');
  c.saveTxEdit();
  assert.match(toastText(dom), /Giá bán thấp hơn vốn/);
  assert.equal(c.getDb().products[0].stock, 10);
});

test('checkLimits: saveTxEdit đơn thuốc sau nhân vượt trần (1e6 g × 1e4 thang = 1e7 kg) bị từ chối', () => {
  const dom = limitStock();
  const tx = { id: 'r1', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, ts: 2000, rx: true, thang: 10000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 1 }], [tx]);
  c.openTxEdit('r1');
  dom.set('txEditQty', '1000000'); dom.set('txEditPrice', '1');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('checkLimits: saveTxEdit sát trần (tồn 1e6 kg, thành tiền 1e12 đồng) vẫn lưu được', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 1, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  /* Tồn sau sửa = 1 + (1e6 - 1) = 1e6 (đúng trần); thành tiền = 1e6 kg × 1e6 đồng = 1e12 (đúng trần). */
  dom.set('txEditQty', '1000000'); dom.set('txEditPrice', '1000');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.notEqual(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), true);
  assert.doesNotMatch(toastText(dom), /vượt giới hạn/);
});

test('checkLimits: q/gram/thang/money ngoài trần bị từ chối; trần hợp lệ', () => {
  const c = loadClient({ setTimeout() { return 0; }, clearTimeout() {} });
  assert.equal(c.checkLimits('q', 1e6), null);
  assert.ok(c.checkLimits('q', 1e6 + 1));
  assert.equal(c.checkLimits('grams', 1e9), null);
  assert.ok(c.checkLimits('grams', 1e9 + 1));
  assert.equal(c.checkLimits('thang', 1), null);
  assert.equal(c.checkLimits('thang', 10000), null);
  assert.ok(c.checkLimits('thang', 10001));
  assert.equal(c.checkLimits('money', 1e12), null);
  assert.ok(c.checkLimits('money', 1e12 + 1));
  assert.equal(c.checkLimits('name', 'A'.repeat(200)), null);
  assert.ok(c.checkLimits('name', 'A'.repeat(201)));
});

test('max ô nhập tĩnh khớp hằng: nhapQty 1e6, giá và đơn giá 1e9 (nghìn đ), remedyThang 1e4', () => {
  const tagOf = id => {
    const m = PAGE.match(new RegExp('<input[^>]*id="' + id + '"[^>]*>'));
    assert.ok(m, 'không thấy ô ' + id);
    return m[0];
  };
  assert.match(tagOf('nhapQty'), /\smax="1000000"/);
  assert.match(tagOf('nhapPrice'), /\smax="1000000000"/);
  assert.match(tagOf('txEditPrice'), /\smax="1000000000"/);
  assert.match(tagOf('remedyUnitPrice'), /\smax="1000000000"/);
  assert.match(tagOf('remedyThang'), /\smax="10000"/);
});

test('max ô động: qty bán lẻ 1e6 kg, gram đơn thuốc 1e9, tiền dòng bán lẻ 1e9 nghìn đ', () => {
  assert.match(PAGE, /qi\.max = isRetail \? '1000000' : '1000000000';/);
  assert.match(PAGE, /mi\.max = '1000000000';/);
});

test('2.9.0 nhãn thẻ mới đúng theo hộp; id và data-action không đổi so với 2.8.4', () => {
  const titleOf = box => {
    const i = PAGE.indexOf('id="' + box + '"');
    assert.ok(i >= 0, 'thiếu id ' + box);
    const j = PAGE.indexOf('</h2>', i);
    const m = PAGE.slice(i, j).match(/<h2 class="card__title">([^<]*)$/);
    return m ? m[1] : null;
  };
  assert.equal(titleOf('retailBox'), 'Bán lẻ');
  assert.equal(titleOf('remedyBox'), 'Thuốc chén');
  assert.equal(titleOf('nhapBox'), 'Nhập hàng');
  assert.equal(titleOf('invBox'), 'Kho tồn');
  assert.equal(titleOf('chartBox'), 'Thống kê');
  assert.equal(titleOf('impBox'), 'Lịch sử nhập hàng');
  assert.equal(titleOf('expBox'), 'Lịch sử bán hàng');
  assert.equal(titleOf('backupBox'), 'Sao lưu &amp; khôi phục');
  assert.doesNotMatch(PAGE, /1\. Đơn bán lẻ|2\. Đơn thuốc chén|3\. Nhập hàng|Thống kê nhập &amp; bán|Danh sách tồn kho/);
  assert.equal(PAGE.match(/data-action="/g).length - [...NEW_213, ...NEW_214, ...NEW_215, ...NEW_226].reduce((n, a) => n + PAGE.split('data-action="' + a + '"').length - 1, 0), 15, 'data-action cũ đã đổi (nhap-add, brand-devices thêm; 4 nút Gần nhất/Tất cả đã bỏ ở 2.13.0)');
  const ids = [...PAGE.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'id trùng nhau: ' + ids.filter((x, k) => ids.indexOf(x) !== k));
});

/* 2.9.1 "khối @media 901px: .main align-items:start" đã BỎ ở 2.10.0 (lưới 2 cột thay bằng tab). */
test('2.10.0 (thay ca 2.9.1 đã bỏ) không còn lưới 2 cột: không @media 901px, .grid2 bọc ngoài là display:contents, thẻ không grid-area', () => {
  assert.ok(!PAGE.includes('@media (min-width:901px)'), 'còn khối 901px của 2.9.x');
  assert.match(PAGE, /\.main>\.grid2\{display:contents\}/);
  assert.match(PAGE, /\.main>details\.card:not\(\[open\]\),\.main>\.grid2>details\.card:not\(\[open\]\)\{display:none\}/);
  assert.doesNotMatch(PAGE, /\.main\{[^}]*grid-template-columns/);
  for (const id of ['retailBox', 'remedyBox', 'nhapBox', 'invBox', 'impBox', 'expBox', 'chartBox', 'backupBox']) {
    assert.doesNotMatch(PAGE, new RegExp('#' + id + '\\{grid-area'));
  }
  assert.equal(PAGE.match(/class="stat__sub"/g).length, 2, 'mất dòng phụ "Hôm nay · Năm" của thẻ số');
});

/* ===== Vòng 16, nhóm A (kiểm trần đủ đường lưu, hẹn gửi lại, giá vốn, gợi ý, huy hiệu) ===== */
const A_DB = (products, transactions = [], prescriptions = []) => ({ products, transactions, prescriptions, updatedAt: 1, moneyUnit: 'dong' });

test('A1 addNhapItem: qty 1e7 không được đẩy vào nhapList; db không đổi; không dirty; có toast', () => {
  const dom = limitStock();
  dom.set('nhapSearch', 'Cam'); dom.set('nhapQty', '10000000'); dom.set('nhapPrice', '14');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]);
  const before = JSON.stringify(c.getDb());
  c.addNhapItem();
  assert.equal(c.getNhapList().length, 0);
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('A1 saveNhap: nhapList có dòng vượt trần bị chặn cả lô, dòng hợp lệ đứng trước không được ghi', () => {
  const dom = limitStock();
  dom.set('nhapSearch', '');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]);
  c.setNhapList([{ pid: null, name: 'Ca', qty: 5, price: 14000 }, { pid: null, name: 'Ca2', qty: 10000000, price: 14000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveNhap();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('A1 saveNhap: tên dòng trong nhapList > 200 ký tự bị chặn (vòng kiểm lại), db không đổi', () => {
  const dom = limitStock();
  dom.set('nhapSearch', '');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]);
  c.setNhapList([{ pid: null, name: 'A'.repeat(201), qty: 1, price: 14000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveNhap();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tên vượt giới hạn/);
});

test('A3 saveNhap: hai dòng cùng vị (khác hoa/thường) cộng dồn vượt QTY_MAX bị chặn trước khi ghi', () => {
  const dom = limitStock();
  dom.set('nhapSearch', '');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 0, costPrice: 1 }]);
  c.setNhapList([{ pid: 'p1', name: 'Cam', qty: 600000, price: 14000 }, { pid: null, name: 'cam', qty: 600000, price: 14000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveNhap();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('A3 saveNhap: thành tiền qty×price vượt MONEY_MAX bị chặn trước khi ghi', () => {
  const dom = limitStock();
  dom.set('nhapSearch', '');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 0, costPrice: 1 }]);
  c.setNhapList([{ pid: null, name: 'Cam', qty: 1000000, price: 2000000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveNhap();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('A2 noteSave: thành tiền vượt trần bị chặn, dòng tờ ghi không đổi', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  c.setRetailItems([{ pid: 'p1', kg: 1, amount: 1000 }]);
  c.setNoteEditIdx(0);
  dom.set('noteEditQty', '1'); dom.set('noteEditMoney', '2000000000');
  const before = JSON.stringify(c.getRetailItems());
  c.noteSave();
  assert.equal(JSON.stringify(c.getRetailItems()), before);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('A2 remedyNoteSave: gram vượt GRAMS_MAX bị chặn, dòng đơn thuốc không đổi', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  c.setRemedyItems([{ productId: 'p1', grams: 10 }]);
  c.setRemedyEditIdx(0);
  dom.set('remedyNoteEditQty', '2000000000');
  const before = JSON.stringify(c.getRemedyItems());
  c.remedyNoteSave();
  assert.equal(JSON.stringify(c.getRemedyItems()), before);
  assert.match(toastText(dom), /Gram vượt giới hạn/);
});

test('A2 savePreset: tên 201 ký tự bị chặn, không ghi đơn', () => {
  const dom = limitStock();
  dom.set('remedyName', 'A'.repeat(201)); dom.set('remedyThang', '1'); dom.set('remedyUnitPrice', '1');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  c.setRemedyItems([{ productId: 'p1', grams: 10 }]);
  const before = JSON.stringify(c.getDb());
  c.savePreset();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tên vượt giới hạn/);
});

test('A2 savePreset: gram một vị vượt GRAMS_MAX bị chặn, không ghi đơn', () => {
  const dom = limitStock();
  dom.set('remedyName', 'Đơn A'); dom.set('remedyThang', '1'); dom.set('remedyUnitPrice', '1');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  c.setRemedyItems([{ productId: 'p1', grams: 2000000000 }]);
  const before = JSON.stringify(c.getDb());
  c.savePreset();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Gram vượt giới hạn/);
});

test('A2 saveEdit: giá vượt trần (2e9 nghìn = 2e12 đồng) bị chặn, db không đổi', () => {
  const dom = limitStock();
  dom.set('editId', 'p1'); dom.set('editName', 'Cam'); dom.set('editPrice', '2000000000');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  const before = JSON.stringify(c.getDb());
  c.saveEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('A3 saveTxEdit: tồn sau tăng vượt QTY_MAX bị chặn, db không đổi', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  dom.set('txEditQty', '1000000'); dom.set('txEditPrice', '1');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('A3 saveTxEdit: thành tiền qty×price vượt MONEY_MAX bị chặn, db không đổi', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 1, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  dom.set('txEditQty', '1000000'); dom.set('txEditPrice', '2000000');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Tiền vượt giới hạn/);
});

test('A3 recFix: số lịch sử vượt QTY_MAX bị chặn, tồn không đổi', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1000000, price: 1000, total: 1000000000, ts: 1000 },
    { id: 'n2', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1000000, price: 1000, total: 1000000000, ts: 2000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 0, costPrice: 1000 }], txs);
  const before = JSON.stringify(c.getDb());
  c.recFix('p1');
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Số lượng vượt giới hạn/);
});

test('A3 recFixAll: vị vượt trần bị bỏ qua, vị hợp lệ vẫn áp dụng', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1000000, price: 1000, total: 1000000000, ts: 1000 },
    { id: 'n2', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1000000, price: 1000, total: 1000000000, ts: 2000 },
    { id: 'n3', date: '2026-11-02', type: 'NHAP', productId: 'p2', qty: 5, price: 1000, total: 5000, ts: 3000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 0, costPrice: 1000 }, { id: 'p2', name: 'Nghệ', stock: 0, costPrice: 1000 }], txs);
  c.recFixAll();
  const db = c.getDb();
  assert.equal(db.products[0].stock, 0, 'vị vượt trần không được đặt tồn');
  assert.equal(db.products[1].stock, 5, 'vị hợp lệ vẫn được áp dụng');
});

test('A3 saveRetail: đơn giá amount/kg vượt MONEY_MAX bị chặn trước khi trừ tồn', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]);
  c.setRetailItems([{ pid: 'p1', kg: 0.001, amount: 1000000000000 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRetail();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Đơn giá vượt giới hạn \(1\.000\.000\.000 nghìn đồng\/kg\)/);
});

test('A3 saveRemedy: đơn giá sau chia kg vượt MONEY_MAX bị chặn trước khi trừ tồn', () => {
  const dom = limitStock();
  dom.set('remedyThang', '1'); dom.set('remedyUnitPrice', '1000000000');
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]);
  c.setRemedyItems([{ productId: 'p1', grams: 1 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRemedy();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Đơn giá vượt giới hạn \(1\.000\.000\.000 nghìn đồng\/kg\)/);
});

test('A4 scheduleSyncRetry: đang ở ô nhập thì hẹn lại bằng timer mới, không pushState; hết bận thì đẩy được', async () => {
  const dom = limitStock();
  const timers = []; let fetches = 0;
  const c = loadClient({
    document: dom.document,
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout() {},
    fetch: async () => { fetches++; return { status: 200, json: async () => ({ success: true, updatedAt: 1 }) }; }
  });
  c.setDb(A_DB([{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]));
  c.setBase(1); c.setDirty(true);
  dom.document.activeElement = { tagName: 'INPUT' };
  c.scheduleSyncRetry();
  assert.equal(timers.length, 1);
  timers[0]();
  assert.equal(timers.length, 2, 'đang ở ô nhập phải hẹn lại bằng timer mới');
  assert.equal(c.hasSyncRetry(), true);
  assert.equal(fetches, 0, 'đang bận thì không pushState');
  assert.equal(c.isDirty(), true);
  dom.document.activeElement = null;
  timers[1]();
  await new Promise(r => setImmediate(r));
  assert.ok(fetches >= 1, 'hết bận thì phải đẩy được');
});

test('A5 delTx: xóa NHAP mới nhất → costPrice về giá lần nhập còn lại (theo ngày)', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n_old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 1000 },
    { id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], txs);
  c.delTx('n_new');
  const p = c.getDb().products[0];
  assert.equal(p.stock, 1);
  assert.equal(p.costPrice, 150000);
  assert.equal(c.isDirty(), true);
});

test('A5 delTx: lần có NGÀY mới hơn nhưng ts cũ hơn thắng (theo lastImport, không theo ts)', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n_a', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 3000 },
    { id: 'n_b', date: '2026-11-03', type: 'NHAP', productId: 'p1', qty: 1, price: 170000, total: 170000, ts: 1000 },
    { id: 'n_del', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 3, costPrice: 999 }], txs);
  /* n_b (11-03, ts 1000) là lastImport: xóa nó thì lần còn lại mới nhất theo NGÀY là n_del (11-02, ts 2000) */
  c.delTx('n_b');
  assert.equal(c.getDb().products[0].costPrice, 200000, 'ngày 11-02 mới hơn 11-01 phải thắng dù ts cũ hơn (n_a ts 3000)');
});

test('A5 delOrder: xóa đơn nhập mới nhất → costPrice theo lần nhập còn lại', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n_old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 1000, oid: 'IM_OLD' },
    { id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000, oid: 'IM_NEW' }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], txs);
  c.delOrder('IM_NEW');
  assert.equal(c.getDb().products[0].costPrice, 150000);
});

test('A5 delTx: không còn lần nhập có giá thì costPrice giữ nguyên', () => {
  const dom = limitStock();
  const txs = [{ id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 1, costPrice: 777 }], txs);
  c.delTx('n_new');
  assert.equal(c.getDb().products[0].costPrice, 777);
});

test('A5 delTx: xóa NHAP cũ (không phải lastImport) thì costPrice sửa tay giữ nguyên', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n_old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 1000 },
    { id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 300000 }], txs);
  c.delTx('n_old');
  assert.equal(c.getDb().products[0].costPrice, 300000);
});

test('A5 delOrder: đơn nhập cũ không chứa lastImport thì costPrice giữ nguyên', () => {
  const dom = limitStock();
  const txs = [
    { id: 'n_old', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000, ts: 1000, oid: 'IM_OLD' },
    { id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000, oid: 'IM_NEW' }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 300000 }], txs);
  c.delOrder('IM_OLD');
  assert.equal(c.getDb().products[0].costPrice, 300000);
});

test('A5 delTx: xóa không thành công (tồn âm) thì db và costPrice không đổi', () => {
  const dom = limitStock();
  const txs = [{ id: 'n_new', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 }];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 0, costPrice: 999 }], txs);
  const before = JSON.stringify(c.getDb());
  c.delTx('n_new');
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(c.isDirty(), false);
  assert.match(toastText(dom), /Không thể xóa/);
});

function remedyPickDoc(dom, appended, gramsValue) {
  const row = {
    getAttribute() { return 'p1'; },
    querySelector(s) { return s === '.remedy-qty' ? { value: gramsValue, focus() {}, select() {} } : null; },
    querySelectorAll() { return []; }, remove() {}
  };
  const tbody = makeEl();
  tbody.querySelector = s => (s === 'tr[data-pid]' ? row : null);
  tbody.appendChild = c => { appended.push(c); return c; };
  const doc = dom.document;
  const base = doc.querySelector;
  doc.querySelector = s => (s === '#remedyBody' ? tbody : base(s));
  doc.querySelectorAll = s => (s === '#remedyBody tr[data-pid]' ? [row] : []);
  return row;
}
test('A6 pickSuggest remedy: dòng đang gõ thiếu gram thì không thêm dòng vị khác', () => {
  const dom = limitStock();
  const appended = [];
  remedyPickDoc(dom, appended, '0');
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }, { id: 'p2', name: 'B', stock: 5, costPrice: 1 }]);
  c.pickSuggest('remedy', 'p2');
  assert.equal(appended.length, 0, 'không được thêm dòng B khi dòng A chưa commit');
  assert.equal(c.getRemedyItems().length, 0);
  assert.equal(c.isDirty(), false);
});
test('A6 pickSuggest remedy: dòng đang gõ vượt GRAMS_MAX thì không thêm dòng vị khác', () => {
  const dom = limitStock();
  const appended = [];
  remedyPickDoc(dom, appended, '2000000000');
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }, { id: 'p2', name: 'B', stock: 5, costPrice: 1 }]);
  c.pickSuggest('remedy', 'p2');
  assert.equal(appended.length, 0);
  assert.match(toastText(dom), /Gram vượt giới hạn/);
});

test('A7/2.40.7 409 gộp rồi gửi được: dirty tắt, cờ lỗi đồng bộ và hẹn lại được dọn; giữ vị của cả hai máy', async () => {
  const timers = [];
  let puts = 0;
  const c = loadClient({
    Blob: class { constructor() {} }, confirm: () => true,
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout() {},
    fetch: async (url, opts = {}) => {
      if ((opts.method || 'GET') === 'PUT') { puts++; return puts === 1 ? { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 2 }) } : { status: 200, json: async () => ({ success: true, updatedAt: 3 }) }; }
      return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [{ id: 'sv', name: 'Server', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 2 } }) };
    }
  });
  c.setDb(A_DB([{ id: 'old', name: 'Old', stock: 1, costPrice: 1 }]));
  c.setBase(1); c.setDirty(true); c.setSyncErrorShown(true);
  c.scheduleSyncRetry();
  assert.equal(c.hasSyncRetry(), true);
  assert.equal(await c.pushState(false, false), true);
  assert.equal(c.isDirty(), false);
  assert.equal(c.isSyncErrorShown(), false);
  assert.equal(c.hasSyncRetry(), false);
  assert.deepEqual(Array.from(c.getDb().products, p => p.id), ['sv', 'old']);
});
test('A8 addNhapItem: giá vượt trần thì con trỏ về #nhapPrice, không về #nhapQty', () => {
  let focused = '';
  const els = {
    '#nhapSearch': { value: 'Cam', focus() { focused = 'nhapSearch'; }, select() {} },
    '#nhapQty': { value: '10', focus() { focused = 'nhapQty'; }, select() {} },
    '#nhapPrice': { value: '2000000000', focus() { focused = 'nhapPrice'; }, select() {} },
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.addNhapItem();
  assert.equal(focused, 'nhapPrice');
  assert.match(els['#toastMsg'].textContent, /Tiền vượt giới hạn/);
});

/* ------------------------------------------------------------------ */
/* Vòng 16, nhóm B (B8–B15)                                           */
/* ------------------------------------------------------------------ */

/* DOM ghi lại listener: rec[id][sự kiện] = [hàm, ...] */
function recDoc(ids) {
  const els = {}, rec = {};
  for (const id of ids) {
    const e = makeEl();
    e.addEventListener = (type, fn) => { ((rec[id] ||= {})[type] ||= []).push(fn); };
    els['#' + id] = e;
  }
  const doc = limitDoc(els);
  doc.readyState = 'complete'; /* page.js chỉ gọi init (và bindEvents) khi không còn 'loading' */
  return { doc, els, rec };
}
const fire = (rec, id, type) => (rec[id]?.[type] || []).forEach(fn => fn({}));

test('B8 saveNhap: giá vượt trần thì con trỏ về #nhapPrice (trước đây pi2 luôn undefined)', () => {
  let focused = '';
  const els = {
    '#nhapSearch': { value: 'Cam' },
    '#nhapQty': { value: '10', focus() {}, select() {} },
    '#nhapPrice': { value: '2000000000', focus() { focused = 'nhapPrice'; }, select() {} },
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  const before = JSON.stringify(c.getDb());
  c.saveNhap({ preventDefault() {} });
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(focused, 'nhapPrice');
  assert.match(els['#toastMsg'].textContent, /Tiền vượt giới hạn/);
});

test('B9 addRemedyToNote: gram vượt trần thì không thêm dòng và con trỏ ở ô gram, không nhảy sang ô tìm', () => {
  let focused = '';
  const qi = { value: '1000000001', focus() { focused = 'qty'; }, select() {} };
  const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === '.remedy-qty' ? qi : null; } };
  const tb = { textContent: 'giu', querySelector() { return row; } };
  const els = {
    '#remedyBody': tb, '#remedyBody tr[data-pid]': row,
    '#remedySearch': { value: '', focus() { focused = 'search'; }, select() {} },
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const c = loadClient({ document: limitDoc(els) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.addRemedyToNote();
  assert.equal(c.getRemedyItems().length, 0);
  assert.equal(focused, 'qty');
  assert.match(els['#toastMsg'].textContent, /Gram vượt giới hạn/);
});

test('B11 checkLimits: số âm có chữ riêng; trần tiền hiện theo nghìn đồng có dấu chấm', () => {
  const c = loadClient({});
  assert.equal(c.checkLimits('money', -1), 'Tiền không được âm');
  assert.equal(c.checkLimits('q', -0.5), 'Số lượng không được âm');
  assert.equal(c.checkLimits('grams', -1), 'Gram không được âm');
  assert.equal(c.checkLimits('thang', -1), 'Số thang không được âm');
  assert.equal(c.checkLimits('money', NaN), 'Số tiền không hợp lệ');
  assert.equal(c.checkLimits('money', 0), null);
  assert.equal(c.checkLimits('money', 1e12), null);
  assert.equal(c.checkLimits('money', 1e12 + 1), 'Tiền vượt giới hạn (1.000.000.000 nghìn đồng)');
});

test('B12 Esc đóng hộp thoại (sự kiện close): xóa txEditCur và orderCur', () => {
  const { doc, rec } = recDoc(['txDlg', 'orderDlg']);
  const c = loadClient({ document: doc, fetch: async () => { throw new Error('offline'); }, setInterval() { return 0; }, clearInterval() {} });
  c.setTxEdit({ id: 'T1' });
  c.setOrderCur('OD_1');
  fire(rec, 'txDlg', 'close');
  fire(rec, 'orderDlg', 'close');
  assert.equal(c.getTxEdit(), null);
  assert.equal(c.getOrderCur(), null);
});

test('B13 delTx: NHẬP làm tồn âm thì báo lỗi TRƯỚC khi hỏi xác nhận, db không đổi', () => {
  let asked = 0;
  const els = { '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els), confirm: () => { asked++; return true; } });
  c.setDb({
    products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }],
    transactions: [{ id: 'n1', date: '2026-11-08', type: 'NHAP', productId: 'p1', qty: 5, price: 1000, total: 5000, ts: 1 }],
    prescriptions: [], updatedAt: 0, moneyUnit: 'dong'
  });
  const before = JSON.stringify(c.getDb());
  c.delTx('n1');
  assert.equal(asked, 0);
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.match(els['#toastMsg'].textContent, /Không thể xóa/);
});

test('B13 delTx: hoàn tác khi giá bán thấp hơn vốn đơn thuốc giữ đúng vị trí giao dịch và tồn', () => {
  const els = { '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els), confirm: () => true });
  const line = (id, cost) => ({ id, date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 10, total: 10, cost, oid: 'R1', oname: 'Đơn thuốc', rx: true, ts: 1 });
  const txs = [
    { id: 'a', date: '2026-11-08', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 1, ts: 0 },
    line('t1', 100), line('t2', 100),
    { id: 'z', date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 9, oname: 'Bán lẻ' }
  ];
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 10, costPrice: 1 }], transactions: txs, prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  const idsBefore = JSON.stringify(c.getDb().transactions.map(t => t.id));
  c.delTx('t1');
  assert.equal(JSON.stringify(c.getDb().transactions.map(t => t.id)), idsBefore);
  assert.equal(c.getDb().products[0].stock, 10);
  assert.match(els['#toastMsg'].textContent, /Giá bán thấp hơn vốn/);
});

test('B14 db mặc định có moneyUnit "dong": sao lưu từ db mặc định khôi phục không nhân 1000', () => {
  /* readyState complete để init chạy; không có local và không có remote nên db đi qua nhánh mặc định (4784). */
  const doc = limitDoc({});
  doc.readyState = 'complete';
  const c = loadClient({ document: doc, fetch: async () => { throw new Error('offline'); }, setInterval() { return 0; }, clearInterval() {} });
  const d = c.getDb();
  assert.equal(d.moneyUnit, 'dong');
  d.products.push({ id: 'p1', name: 'A', stock: 1, costPrice: 85 });
  const parsed = c.parseBackup(JSON.stringify({ app: 'quan-ly-kho', version: 1, data: d }));
  assert.equal(parsed.products[0].costPrice, 85);
});

test('B14 db khai báo ban đầu (trước init) có moneyUnit "dong"', () => {
  /* readyState loading: init không chạy, db vẫn là khai báo mặc định ở đầu page.js. */
  const c = loadClient({});
  assert.equal(c.getDb().moneyUnit, 'dong');
});

test('B15 autoRefresh không viết hoa tên sản phẩm trong db (renderAll không còn chuẩn hóa)', async () => {
  const remote = { products: [{ id: 'p1', name: 'cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  const c = loadClient({ fetch: async () => ({ status: 200, json: async () => ({ success: true, data: remote }) }) });
  c.setDb({ products: [{ id: 'p1', name: 'Cu', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  c.setBase(100);
  c.setDirty(false);
  assert.equal(await c.autoRefresh(), true);
  assert.equal(c.getDb().products[0].name, 'cam thảo');
  assert.equal(c.isDirty(), false);
});

test('B15 liên kết tên: gõ "Cam Thảo" vẫn giữ nhapPid khi tên đã lưu là "cam thảo"', () => {
  const { doc, els, rec } = recDoc(['nhapSearch']);
  els['#nhapSearch'].value = 'Cam Thảo';
  const c = loadClient({ document: doc, fetch: async () => { throw new Error('offline'); }, setInterval() { return 0; }, clearInterval() {} });
  c.setDb({ products: [{ id: 'p1', name: 'cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.setNhapPid('p1');
  fire(rec, 'nhapSearch', 'input');
  assert.equal(c.getNhapPid(), 'p1');
});

test('F8 #syncBadge là <div role="status">, không còn <button> bọc liên kết', () => {
  assert.match(PAGE, /<div class="sync-badge" id="syncBadge" role="status" hidden>/);
  assert.doesNotMatch(PAGE, /<button[^>]*id="syncBadge"/);
});

test('F13 recDlg: bấm ra nền thì đóng đúng như nút Đóng; bấm vào nội dung thì không đóng', () => {
  const { doc, els, rec } = recDoc(['recDlg']);
  let closedRec = 0;
  els['#recDlg'].close = () => { closedRec++; };
  loadClient({ document: doc, fetch: async () => { throw new Error('offline'); }, setInterval() { return 0; }, clearInterval() {} });
  const inner = {};
  const fire2 = (id, target) => (rec[id]?.click || []).forEach(fn => fn({ target }));
  fire2('recDlg', inner);
  assert.equal(closedRec, 0);
  fire2('recDlg', els['#recDlg']);
  assert.equal(closedRec, 1);
});

test('F14 bỏ class không dùng .stack, .hide-sm và thuộc tính data-sug', () => {
  assert.doesNotMatch(PAGE, /\.stack\{|\.hide-sm\{|data-sug=/);
});

/* ===== 2.10.0: tab 8 mục (giao diện). Chỉ kiểm HTML/CSS/điều hướng; không chạm logic tiền/tồn/đồng bộ. ===== */
const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const TAB_IDS = ['retailBox', 'remedyBox', 'nhapBox', 'invBox', 'impBox', 'expBox', 'chartBox', 'backupBox'];
const TAB_ORDER_DOM = ['retailBox', 'remedyBox', 'nhapBox', 'chartBox', 'invBox', 'impBox', 'expBox', 'backupBox'];
const TAB_LABELS = ['Bán lẻ', 'Thuốc chén', 'Nhập hàng', 'Kho tồn', 'Lịch sử nhập', 'Lịch sử bán', 'Thống kê', 'Sao lưu khôi phục'];
const TAB_ARIA = { impBox: 'Lịch sử nhập hàng', expBox: 'Lịch sử bán hàng', backupBox: 'Sao lưu & khôi phục' };

test('2.10.0 nav tab: sau thẻ số, trước các thẻ; 8 nút đúng thứ tự, data-tab và aria-controls trỏ tới thẻ tồn tại, nhãn đúng', () => {
  const navAt = PAGE.indexOf('<nav class="tabs"');
  assert.ok(navAt > PAGE.indexOf('</section>'), 'nav phải nằm sau thẻ số');
  assert.ok(navAt < PAGE.indexOf('id="retailBox"'), 'nav phải nằm trước các thẻ');
  const nav = PAGE.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
  const btns = [...nav.matchAll(/<button [^>]*>[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.equal(btns.length, 8, 'phải có đúng 8 nút');
  const tabs = btns.map(b => b.match(/data-tab="([^"]+)"/)[1]);
  assert.deepEqual(tabs, TAB_IDS);
  for (const b of btns) {
    assert.match(b, /^<button type="button" class="tab" role="tab" /);
    const id = b.match(/data-tab="([^"]+)"/)[1];
    assert.match(b, new RegExp('aria-controls="' + id + '"'));
    assert.match(PAGE, new RegExp('<details class="card[^"]*" id="' + id + '"'));
  }
  const labels = btns.map(b => [...b.matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map(m => m[1]).join(' ').replace(/&amp;/g, '&'));
  assert.deepEqual(labels, TAB_LABELS);
});

test('2.10.1 nav tab: một nhãn duy nhất (không còn tab__full/tab__short); ba nút có aria-label đầy đủ; data-tab không đổi', () => {
  const nav = PAGE.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
  assert.doesNotMatch(PAGE, /tab__full|tab__short/);
  const btns = [...nav.matchAll(/<button [^>]*>[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.equal(btns.length, 8);
  assert.deepEqual(btns.map(b => b.match(/data-tab="([^"]+)"/)[1]), TAB_IDS);
  for (const b of btns) {
    const id = b.match(/data-tab="([^"]+)"/)[1];
    const a = b.match(/aria-label="([^"]+)"/);
    const want = TAB_ARIA[id] || TAB_LABELS[TAB_IDS.indexOf(id)];
    assert.equal(a && a[1].replace(/&amp;/g, '&'), want, id + ' aria-label');

  }
});

/* 2.12.1: điện thoại (≤600px) – ô Vị thuốc cả hàng; hàng dưới Số lượng | Giá nhập | nút +; đặt SAU quy tắc gốc và khối 640px. */
test('2.14.0 Nhập hàng: ô tên nằm trong thanh card__bar; không còn class nhap-row (quy tắc CSS đã bỏ ở 2.15.7)', () => {
  assert.doesNotMatch(PAGE, /nhap-row/, 'không còn class nhap-row');
  /* 2.14.0 (giai đoạn 2b): ô tên nằm trong thanh card__bar của Nhập hàng, không còn nhãn chữ phía trên. */
  assert.match(PAGE, /<div class="sug card__bar-search">\s*<input class="inp" id="nhapSearch"/, 'ô tên phải nằm trong thanh card__bar');
});

/* 2.13.0 (N5): lịch sử luôn mới nhất trước; bỏ Gần nhất/Tất cả; Lịch sử bán có ô tìm tên (expSearch) như Lịch sử nhập. */
test('2.13.0 N5: không còn 4 nút latest/clear, không còn impAll/expAll/latestOnly, historyData không có nhánh sắp theo tên', () => {
  for (const a of ['latest-imp', 'clear-imp', 'latest-exp', 'clear-exp']) assert.equal(PAGE.split('data-action="' + a + '"').length - 1, 0, a + ' còn trong PAGE');
  assert.doesNotMatch(PAGE, /impAll|expAll|latestOnly/);
  assert.doesNotMatch(PAGE, /function historyData[\s\S]*?\nfunction renderHistory[\s\S]*?localeCompare/, 'historyData còn sắp theo tên');
});

test('2.13.0 N5 lịch sử luôn mới nhất trước, kể cả sau khi gõ tìm rồi xóa ô tìm', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({
    products: [{ id: 'p1', name: 'Đảng sâm', stock: 9, costPrice: 1000 }, { id: 'p2', name: 'Cam thảo', stock: 9, costPrice: 1000 }],
    transactions: [
      { id: 'e1', date: '2026-11-02', type: 'BAN', productId: 'p2', qty: 1, price: 1000, total: 1000, cost: 500, ts: 100 },
      { id: 'e2', date: '2026-11-03', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 200 },
      { id: 'e3', date: '2026-11-04', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 300 }
    ],
    prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  const tsOf = d => d.rows.map(r => r.tx ? r.tx.ts : r.ts);
  assert.equal(tsOf(client.historyData('exp', null, '')).join(','), '300,200,100');
  client.historyData('exp', null, 'dang sam');
  assert.equal(tsOf(client.historyData('exp', null, '')).join(','), '300,200,100', 'sau khi gõ rồi xóa ô tìm vẫn mới nhất trước');
});

test('2.13.0 N5 tìm tên ở Lịch sử bán: "dang sam" khớp "Đảng sâm" (không dấu, không hoa thường), lọc đúng và không giới hạn 10 đơn', () => {
  const client = loadClient({ Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {} });
  const txs = [];
  for (let i = 0; i < 14; i++) txs.push({ id: 'd' + i, date: '2026-11-05', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 1000 + i });
  for (let i = 0; i < 3; i++) txs.push({ id: 'c' + i, date: '2026-11-06', type: 'BAN', productId: 'p2', qty: 1, price: 1000, total: 1000, cost: 500, ts: 2000 + i });
  client.setDb({ products: [{ id: 'p1', name: 'Đảng sâm', stock: 9, costPrice: 1000 }, { id: 'p2', name: 'Cam thảo', stock: 9, costPrice: 1000 }], transactions: txs, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const f = client.historyData('exp', null, 'DANG sam');
  assert.equal(f.rows.length, 14, 'phải lấy đủ 14 đơn khớp, không chỉ 10');
  assert.ok(f.rows.every(r => (r.name || '') === 'Đảng sâm'), 'chỉ đơn Đảng sâm');
  const none = client.historyData('exp', null, 'khong co');
  assert.equal(none.rows.length, 0);
  assert.equal(client.historyData('exp', null, '').rows.length, 17, 'xóa ô tìm trả về đủ mọi đơn');
  const html = PAGE.match(/<input class="inp inp--sm[^"]*" id="expSearch"[^>]*>/);
  assert.ok(html, 'thiếu ô expSearch');
  assert.match(PAGE, /expS\.addEventListener\('input', function\(\)\{ expPage = 1; renderHistory\('exp'\); \}\);/, 'gõ phải đặt trang 1');
});

/* 2.13.1: menu chế độ neo mép trái nút âm dương (không tràn 320–375px); tick cho lựa chọn; toast lỗi có biểu tượng cảnh báo; Esc đóng menu. */
test('2.13.1 toast lỗi dùng biểu tượng cảnh báo; thông báo thường vẫn dấu ✓', () => {
  assert.match(PAGE, /<symbol id="i-warn"/);
  assert.match(PAGE, /<svg class="ico toast__warn" aria-hidden="true"><use href="#i-warn"\/><\/svg>/);
  assert.match(PAGE, /<svg class="ico toast__ok" aria-hidden="true"><use href="#i-check"\/><\/svg>/);
  assert.match(PAGE, /\.toast\[data-kind=error\] \.toast__warn\{display:inline-block\}/);
  assert.match(PAGE, /\.toast\[data-kind=error\] \.toast__ok\{display:none\}/);
});

/* 2.13.2: Thống kê – số liệu ở đầu thẻ; ô năm một khung; dòng dữ liệu hai ô màu; tháng mặc định; bấm lại về mặc định. */
test('2.13.2 Thống kê: không còn .stats--chart, chú giải .legend hay dòng "Bấm vào cột"', () => {
  assert.doesNotMatch(PAGE, /stats--chart/);
  assert.doesNotMatch(PAGE, /Bấm vào cột/);
  assert.doesNotMatch(PAGE, /class="legend"/);
  assert.doesNotMatch(PAGE, /\.legend\{/);
});

test('2.13.2 statImport/statStock nằm trong summary đầu thẻ #chartBox (id giữ nguyên); summary không còn chữ "Năm"', () => {
  for (const id of ['statImport', 'statStock']) assert.equal(PAGE.split('id="' + id + '"').length - 1, 1, id + ' phải đúng một lần');
  const c0 = PAGE.indexOf('<details class="card" id="chartBox"');
  const sum = PAGE.slice(c0, PAGE.indexOf('</summary>', c0));
  assert.ok(sum.includes('id="statImport"') && sum.includes('id="statStock"'), 'thiếu số liệu trong summary');
  assert.match(sum, /Nhập trong tháng/);
  assert.match(sum, /Tổng tồn kho/);
  assert.doesNotMatch(sum, /class="hint">Năm</);
});

test('2.13.2 hai ô màu dùng đúng biến màu của cột và chữ tương phản token; canvas cũng đọc cùng biến', () => {
  assert.match(PAGE, /\.chart-chip--imp \.chart-chip__sw\{background:var\(--chart-imp\)\}/);
  assert.match(PAGE, /\.chart-chip--exp \.chart-chip__sw\{background:var\(--chart-exp\)\}/);
  assert.match(PAGE, /<span class="chart-chip chart-chip--imp" aria-hidden="true"/);
  assert.match(PAGE, /<span class="chart-chip chart-chip--exp" aria-hidden="true"/);
  assert.match(PAGE, /getPropertyValue\('--chart-imp'\)/);
  assert.match(PAGE, /getPropertyValue\('--chart-exp'\)/);
});

test('2.13.2 CSS: quy tắc điện thoại của đầu thẻ và dòng dữ liệu đặt SAU quy tắc gốc cùng bộ chọn', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  assert.ok(at('.chart-head__stats{display:flex') < at('#chartBox>summary.chart-head .chart-head__stats{width:100%'), 'đầu thẻ điện thoại phải sau gốc');
  assert.ok(at('.chart-tip{display:flex') < at('.chart-tip{gap:4px 10px}'), 'dòng dữ liệu điện thoại phải sau gốc');
  assert.ok(at('.chart-chip{display:inline-flex') < at('.chart-chip{gap:5px}'), 'chip điện thoại phải sau gốc');
});

/* 2.14.0 (1): bỏ chú thích và chữ đơn vị tĩnh; id và hook dữ liệu còn nguyên. */
test('2.14.0 (1) bỏ chú thích/chữ đơn vị tĩnh; các id dữ liệu vẫn có đúng một lần', () => {
  for (const t of ['kg · k', 'Gram · k', 'Ô “Ngày bán” dùng', 'nhấn <b>Enter</b>', 'Gõ tên mới để tạo vị thuốc', 'Nhập số lượng, giá rồi bấm', 'Đối chiếu tồn hiện tại', 'Bản sao lưu là file JSON', 'Nếu trình duyệt chặn tải']) {
    assert.ok(!PAGE.includes(t), 'còn chú thích: ' + t);
  }
  for (const id of ['retailBody', 'remedyBody', 'retailNote', 'nhapQty', 'nhapPrice', 'nhapListBox', 'invCount', 'impCount', 'expCount', 'backupLast', 'backupHint']) {
    assert.equal(PAGE.split('id="' + id + '"').length - 1, 1, id + ' phải đúng một lần');
  }
});

/* 2.14.0 (2): hàng bảng gọn (td 5/8 px, th 6/8 px; hàng điện thoại 6/2 px); quy tắc điện thoại đặt SAU quy tắc gốc. */
test('2.14.0 (2) hàng bảng gọn và quy tắc hàng điện thoại đặt sau quy tắc gốc', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  const base = at('td{padding:5px 8px;vertical-align:middle}');
  assert.ok(at('font-weight:700;padding:6px 8px;border-bottom:1px solid var(--border);white-space:nowrap}') < base + 1000, 'th gọn');
  const phone = at('padding:6px 2px}');
  assert.ok(base < phone, 'hàng điện thoại phải đứng sau td gốc');
  assert.doesNotMatch(PAGE, /padding:11px 2px;border-bottom:1px solid var\(--border2\)\}/);
  assert.doesNotMatch(PAGE, /td\{padding:8px 10px;/);
});

/* 2.14.0 A/B: cùng kịch bản lưu đơn bán lẻ trên 2.13.2 (golden) và bản mới; kết quả JSON db + thông báo phải giống hệt. */
function abRetailScenario() {
  const mEl = makeEl();
  const doc = trackDoc({ '#toast': makeEl(), '#toastMsg': mEl });
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({
    products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }, { id: 'p2', name: 'Đảng sâm', stock: 50, costPrice: 5000 }],
    transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  c.setBase(1);
  const out = [];
  const snap = label => { out.push({ label: label, toast: mEl.textContent, db: c.getDb().transactions.map(t => [t.productId, t.type, t.qty, t.total]) }); };
  c.setRetailItems([{ pid: 'p1', kg: 2.5, amount: 250000 }, { pid: 'p2', kg: 0.01, amount: 1000 }]);
  c.saveRetail(); snap('S1 hai dòng, giá trị biên 0.01');
  c.setRetailItems([]);
  c.saveRetail(); snap('S2 tờ ghi rỗng');
  c.setRetailItems([{ pid: 'p1', kg: 1e7, amount: 1 }]);
  c.saveRetail(); snap('S3 vượt tồn kho, dừng ở kiểm tồn');
  c.setRetailItems([{ pid: 'p1', kg: 500, amount: 1 }]);
  c.saveRetail(); snap('S4 vượt tồn kho');
  return JSON.stringify(out);
}
const AB_RETAIL_GOLDEN = "[{\"label\":\"S1 hai dòng, giá trị biên 0.01\",\"toast\":\"Đã lưu đơn bán lẻ\",\"db\":[[\"p1\",\"BAN\",2.5,250000],[\"p2\",\"BAN\",0.01,1000]]},{\"label\":\"S2 tờ ghi rỗng\",\"toast\":\"Chọn vị thuốc và nhập số lượng hợp lệ\",\"db\":[[\"p1\",\"BAN\",2.5,250000],[\"p2\",\"BAN\",0.01,1000]]},{\"label\":\"S3 vượt tồn kho, dừng ở kiểm tồn\",\"toast\":\"Tồn \\\"Cam thảo\\\" không đủ (còn 97,5 kg)\",\"db\":[[\"p1\",\"BAN\",2.5,250000],[\"p2\",\"BAN\",0.01,1000]]},{\"label\":\"S4 vượt tồn kho\",\"toast\":\"Tồn \\\"Cam thảo\\\" không đủ (còn 97,5 kg)\",\"db\":[[\"p1\",\"BAN\",2.5,250000],[\"p2\",\"BAN\",0.01,1000]]}]";
test('2.14.0 A/B in golden (chỉ khi KHO_AB_PRINT=1)', { skip: !process.env.KHO_AB_PRINT }, (t) => {
  t.diagnostic('ABJSON ' + abRetailScenario());
});
test('2.14.0 A/B bán lẻ: kết quả lưu đơn giống hệt golden 2.13.2 (db và thông báo, 4 kịch bản)', () => {
  assert.equal(abRetailScenario(), AB_RETAIL_GOLDEN);
});

/* 2.14.0 A/B Thuốc chén: cùng kịch bản lưu đơn thuốc chén trên 2.13.2 (golden) và bản mới; db, tồn và thông báo phải giống hệt. */
function abRemedyScenario() {
  const mEl = makeEl();
  const els = { '#toast': makeEl(), '#toastMsg': mEl, '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(), '#remedyPreset': makeEl() };
  const doc = trackDoc(els);
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({
    products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }, { id: 'p2', name: 'Đảng sâm', stock: 50, costPrice: 5000 }, { id: 'p3', name: 'Bạch truật', stock: 2, costPrice: 300 }],
    transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  c.setBase(1);
  const out = [];
  const set = (thang, unit, name) => { els['#remedyThang'].value = thang; els['#remedyUnitPrice'].value = unit; els['#remedyName'].value = name || ''; };
  const snap = label => { out.push({ label: label, toast: mEl.textContent, stock: c.getDb().products.map(p => [p.id, p.stock]), db: c.getDb().transactions.map(t => [t.productId, t.type, t.qty, t.total, t.g || null, t.thang || null]), rx: c.getDb().prescriptions.map(r => [r.name, r.thang, r.total, r.items.map(i => [i.productId, i.grams])]) }); };
  c.setRemedyItems([{ productId: 'p1', grams: 150 }, { productId: 'p2', grams: 30 }]);
  set('3', '120', 'Đơn A'); c.saveRemedy(); snap('S1 nhiều vị, thang 3, tên đơn');
  c.setRemedyItems([{ productId: 'p1', grams: 1 }]);
  set('1', '0.01', ''); c.saveRemedy(); snap('S2 giá biên 0.01 nghìn');
  c.setRemedyItems([{ productId: 'p1', grams: 1e10 }]);
  set('1', '100', ''); c.saveRemedy(); snap('S3 gram rất lớn, dừng ở kiểm tồn (không tới checkLimits)');
  c.setRemedyItems([{ productId: 'p1', grams: 1 }]);
  set('1', '1000000000', ''); c.saveRemedy(); snap('S4 đơn giá vượt trần tiền');
  c.setRemedyItems([{ productId: 'p3', grams: 3000 }]);
  set('1', '100', ''); c.saveRemedy(); snap('S5 tồn không đủ');
  c.setRemedyItems([{ productId: 'p2', grams: 1000 }]);
  set('1', '0.001', ''); c.saveRemedy(); snap('S6 giá bán thấp hơn vốn');
  c.setRemedyItems([]);
  set('1', '100', ''); c.saveRemedy(); snap('S7 đơn rỗng');
  c.setRemedyItems([{ productId: 'p1', grams: 50 }, { productId: 'p2', grams: 20 }]);
  set('2', '100', 'Đơn A'); c.savePreset(); snap('S8 savePreset tên mới, nhiều vị, thang 2');
  c.setRemedyItems([{ productId: 'p1', grams: 10 }]);
  els['#remedyPreset'].value = ''; set('1', '100', ''); c.savePreset(); snap('S9 savePreset không tên');
  return JSON.stringify(out);
}
test('2.14.0 A/B in golden remedy/nhap (chỉ khi KHO_AB_PRINT=1)', { skip: !process.env.KHO_AB_PRINT }, (t) => {
  t.diagnostic('ABJSON_REMEDY ' + abRemedyScenario());
});
const AB_REMEDY_GOLDEN = "[{\"label\":\"S1 nhiều vị, thang 3, tên đơn\",\"toast\":\"Đã bán đơn thuốc chén\",\"stock\":[[\"p1\",99.55],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3]],\"rx\":[]},{\"label\":\"S2 giá biên 0.01 nghìn\",\"toast\":\"Đã bán đơn thuốc chén\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S3 gram rất lớn, dừng ở kiểm tồn (không tới checkLimits)\",\"toast\":\"Tồn \\\"Cam thảo\\\" không đủ (còn 99,549 kg)\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S4 đơn giá vượt trần tiền\",\"toast\":\"Đơn giá vượt giới hạn (1.000.000.000 nghìn đồng/kg)\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S5 tồn không đủ\",\"toast\":\"Tồn \\\"Bạch truật\\\" không đủ (còn 2 kg)\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S6 giá bán thấp hơn vốn\",\"toast\":\"Giá bán thấp hơn vốn của đơn\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S7 đơn rỗng\",\"toast\":\"Chọn ít nhất 1 vị thuốc và nhập số gram\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[]},{\"label\":\"S8 savePreset tên mới, nhiều vị, thang 2\",\"toast\":\"Đã lưu đơn \\\"Đơn A\\\"\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[[\"Đơn A\",2,200000,[[\"p1\",50],[\"p2\",20]]]]},{\"label\":\"S9 savePreset không tên\",\"toast\":\"Nhập tên đơn\",\"stock\":[[\"p1\",99.549],[\"p2\",49.91],[\"p3\",2]],\"db\":[[\"p1\",\"BAN\",0.45,180000,150,3],[\"p2\",\"BAN\",0.09,180000,30,3],[\"p1\",\"BAN\",0.001,10,1,1]],\"rx\":[[\"Đơn A\",2,200000,[[\"p1\",50],[\"p2\",20]]]]}]";
test('2.14.0 A/B Thuốc chén: kết quả lưu đơn giống hệt golden 2.13.2 (db, tồn, đơn đã lưu và thông báo, 9 kịch bản)', () => {
  assert.equal(abRemedyScenario(), AB_REMEDY_GOLDEN);
});

/* 2.14.0 A/B Nhập hàng: cùng kịch bản lưu nhập trên 2.13.2 (golden) và bản mới; db (theo tên vị) và thông báo phải giống hệt. */
function abNhapScenario() {
  const mEl = makeEl();
  const els = { '#toast': makeEl(), '#toastMsg': mEl, '#nhapSearch': makeEl(), '#nhapQty': makeEl(), '#nhapPrice': makeEl() };
  const doc = trackDoc(els);
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({
    products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }, { id: 'p2', name: 'Đảng sâm', stock: 50, costPrice: 5000 }, { id: 'p3', name: 'Bạch truật', stock: 2, costPrice: 300 }],
    transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
  });
  c.setBase(1);
  const out = [];
  const nameOf = id => { const p = c.getDb().products.find(x => x.id === id); return p ? p.name : null; };
  const snap = label => { out.push({ label: label, toast: mEl.textContent, stock: c.getDb().products.map(p => [p.name, p.stock, p.costPrice]), db: c.getDb().transactions.map(t => [nameOf(t.productId), t.type, t.qty, t.price, t.total]) }); };
  const clearLine = () => { els['#nhapSearch'].value = ''; els['#nhapQty'].value = ''; els['#nhapPrice'].value = ''; c.setNhapPid(null); };
  c.setNhapList([{ pid: 'p1', name: 'Cam thảo', qty: 2.5, price: 120000 }, { pid: 'p1', name: 'Cam thảo', qty: 1, price: 130000 }]);
  clearLine(); c.saveNhap(); snap('S1 nhiều dòng cùng vị');
  c.setNhapList([{ pid: 'p1', name: 'Cam thảo', qty: 1e7, price: 1000 }]);
  clearLine(); c.saveNhap(); snap('S2 vượt trần số lượng');
  c.setNhapList([{ pid: 'p1', name: 'Cam thảo', qty: 600000, price: 1000 }, { pid: 'p1', name: 'Cam thảo', qty: 600000, price: 1000 }]);
  clearLine(); c.saveNhap(); snap('S3 tồn cộng dồn vượt trần');
  c.setNhapList([{ pid: null, name: 'Thạch cao', qty: 3, price: 50000 }]);
  clearLine(); c.saveNhap(); snap('S4 vị mới (Tạo mới)');
  c.setNhapList([{ pid: 'p2', name: 'Đảng sâm', qty: 1, price: 0 }]);
  clearLine(); c.saveNhap(); snap('S5 giá 0');
  c.setNhapList([{ pid: 'p2', name: 'Đảng sâm', qty: 1, price: 5000 }]);
  els['#nhapSearch'].value = 'Bạch truật'; els['#nhapQty'].value = '2'; els['#nhapPrice'].value = '3'; c.setNhapPid('p3');
  c.saveNhap(); snap('S6 dòng đang nhập cộng với tờ ghi');
  c.setNhapList([]);
  clearLine(); c.saveNhap(); snap('S7 rỗng');
  c.setNhapList([{ pid: 'p1', name: 'Cam thảo', qty: 1, price: -5 }]);
  clearLine(); c.saveNhap(); snap('S8 giá âm');
  return JSON.stringify(out);
}
test('2.14.0 A/B in golden nhập (chỉ khi KHO_AB_PRINT=1)', { skip: !process.env.KHO_AB_PRINT }, (t) => {
  t.diagnostic('ABJSON_NHAP ' + abNhapScenario());
});
const AB_NHAP_GOLDEN = "[{\"label\":\"S1 nhiều dòng cùng vị\",\"toast\":\"Đã lưu nhập 2 vị thuốc\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",50,5000],[\"Bạch truật\",2,300]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000]]},{\"label\":\"S2 vượt trần số lượng\",\"toast\":\"Số lượng vượt giới hạn (1000000)\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",50,5000],[\"Bạch truật\",2,300]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000]]},{\"label\":\"S3 tồn cộng dồn vượt trần\",\"toast\":\"Số lượng vượt giới hạn (1000000)\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",50,5000],[\"Bạch truật\",2,300]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000]]},{\"label\":\"S4 vị mới (Tạo mới)\",\"toast\":\"Đã lưu nhập hàng\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",50,5000],[\"Bạch truật\",2,300],[\"Thạch cao\",3,50000]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000],[\"Thạch cao\",\"NHAP\",3,50000,150000]]},{\"label\":\"S5 giá 0\",\"toast\":\"Đã lưu nhập hàng\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",51,5000],[\"Bạch truật\",2,300],[\"Thạch cao\",3,50000]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000],[\"Thạch cao\",\"NHAP\",3,50000,150000],[\"Đảng sâm\",\"NHAP\",1,0,0]]},{\"label\":\"S6 dòng đang nhập cộng với tờ ghi\",\"toast\":\"Đã lưu nhập 2 vị thuốc\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",52,5000],[\"Bạch truật\",4,3000],[\"Thạch cao\",3,50000]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000],[\"Thạch cao\",\"NHAP\",3,50000,150000],[\"Đảng sâm\",\"NHAP\",1,0,0],[\"Đảng sâm\",\"NHAP\",1,5000,5000],[\"Bạch truật\",\"NHAP\",2,3000,6000]]},{\"label\":\"S7 rỗng\",\"toast\":\"Nhập tên vị thuốc\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",52,5000],[\"Bạch truật\",4,3000],[\"Thạch cao\",3,50000]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000],[\"Thạch cao\",\"NHAP\",3,50000,150000],[\"Đảng sâm\",\"NHAP\",1,0,0],[\"Đảng sâm\",\"NHAP\",1,5000,5000],[\"Bạch truật\",\"NHAP\",2,3000,6000]]},{\"label\":\"S8 giá âm\",\"toast\":\"Giá nhập không được âm\",\"stock\":[[\"Cam thảo\",103.5,130000],[\"Đảng sâm\",52,5000],[\"Bạch truật\",4,3000],[\"Thạch cao\",3,50000]],\"db\":[[\"Cam thảo\",\"NHAP\",2.5,120000,300000],[\"Cam thảo\",\"NHAP\",1,130000,130000],[\"Thạch cao\",\"NHAP\",3,50000,150000],[\"Đảng sâm\",\"NHAP\",1,0,0],[\"Đảng sâm\",\"NHAP\",1,5000,5000],[\"Bạch truật\",\"NHAP\",2,3000,6000]]}]";
test('2.14.0 A/B Nhập hàng: kết quả lưu nhập giống hệt golden 2.13.2 (db theo tên, tồn và thông báo, 8 kịch bản)', () => {
  assert.equal(abNhapScenario(), AB_NHAP_GOLDEN);
});

/* 2.14.0 giai đoạn 1 – Bán lẻ: thanh tiêu đề (tên + tìm vị + ngày + bấm "+" trong tờ ghi); bảng nhập nằm trong tờ ghi; không dòng trống. */
test('2.14.0 Bán lẻ: thanh tiêu đề có retailSearch và retailDate; summary ẩn trực quan; không nhãn chữ "Chọn vị thuốc"', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  assert.ok(at('<div class="card__bar">') < at('id="retailSearch"'), 'ô tìm phải nằm trong thanh');
  assert.ok(at('id="retailSearch"') < at('id="retailDate"') && at('id="retailDate"') < at('id="retailNote"'), 'ô ngày phải trong thanh, trước tờ ghi');
  assert.match(PAGE, /<summary class="card__head sr-summary">\s*<svg class="ico txt-green"[\s\S]*?<h2 class="card__title">Bán lẻ<\/h2>\s*<\/summary>/);
  const rb0 = PAGE.indexOf('id="retailBox"'), rb1 = PAGE.indexOf('id="remedyBox"');
  assert.doesNotMatch(PAGE.slice(rb0, rb1), /Chọn vị thuốc<\/label>/);
  assert.doesNotMatch(PAGE, /class="lbl" for="retailDate"/);
});

test('2.14.0 Bán lẻ: bảng nhập (retailBody) nằm trong tờ ghi, sau danh sách dòng; chân tờ ghi có một nút Bán đơn (save-retail)', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  assert.ok(at('id="retailNote"') < at('id="retailBody"') && at('id="retailBody"') < at('id="retailNotePager"'), 'retailBody phải nằm trong tờ ghi');
  assert.ok(at('id="retailNoteBody"') < at('id="retailBody"'), 'dòng đang nhập đứng sau danh sách dòng đã thêm');
  assert.equal(PAGE.split('data-action="save-retail"').length - 1, 1);
  assert.match(PAGE, /<tfoot id="retailNoteFoot" hidden><tr><td><\/td><td class="b">Tổng<\/td><td><\/td><td class="num b r txt-green" id="retailNoteTotal">[\s\S]*?<div class="note__foot">\s*<button[^>]*data-action="save-retail"[\s\S]*?Bán đơn\s*<\/button>/);
  assert.doesNotMatch(PAGE.slice(PAGE.indexOf('<div class="note__foot">'), PAGE.indexOf('id="remedyBox"')), /Tổng/, '2.17.3: chân Bán lẻ chỉ còn nút');
  assert.match(PAGE, /<th scope="col" class="num">Giá bán<\/th>/);
  assert.doesNotMatch(PAGE.slice(PAGE.indexOf('id="retailBox"'), PAGE.indexOf('id="remedyBox"')), /Thành tiền/, '2.17.3: Bán lẻ đổi Thành tiền -> Giá bán');
});

test('2.14.0 Bán lẻ: renderNote không vẽ dòng trống (chỉ dòng thật)', () => {
  const mkTb = () => ({ textContent: '', children: [], appendChild(c) { this.children.push(c); return c; } });
  const tb = mkTb();
  const els = { '#retailNoteBody': tb, '#retailNotePg': makeEl(), '#retailNotePager': makeEl(), '#retailNote': makeEl() };
  const doc = trackDoc(els);
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setRetailItems([{ pid: 'p1', kg: 2, amount: 2000 }]);
  c.renderNote();
  assert.equal(tb.children.length, 1, 'tờ ghi 1 dòng thật phải có đúng 1 dòng, không có dòng trống');
});

/* 2.14.0 (sửa giai đoạn 1): STT dòng đang nhập = số dòng tờ ghi + 1; hai bảng Bán lẻ dùng chung colgroup và độ rộng cột. */
test('2.14.0 Bán lẻ: STT dòng đang nhập = số dòng tờ ghi + 1 (đã có 1 dòng → 2)', () => {
  const cell = { textContent: '' };
  const pendingRow = { getAttribute() { return null; }, querySelector(sel) { return sel === '.c-num' ? cell : null; } };
  const pendingTb = { children: [pendingRow], textContent: '' };
  const noteTb = { textContent: '', children: [], appendChild(c) { this.children.push(c); return c; } };
  const els = { '#retailNoteBody': noteTb, '#retailBody': pendingTb, '#retailNotePg': makeEl(), '#retailNotePager': makeEl(), '#retailNote': makeEl() };
  const doc = trackDoc(els);
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setRetailItems([{ pid: 'p1', kg: 2, amount: 2000 }]);
  c.renderNote();
  assert.equal(cell.textContent, '2', 'STT dòng đang nhập phải là 2 khi tờ ghi có 1 dòng');
  c.setRetailItems([]);
  c.renderNote();
  assert.equal(cell.textContent, '1', 'tờ ghi rỗng → dòng đang nhập là 1');
});

test('2.14.0 Bán lẻ: hai bảng (tờ ghi và dòng đang nhập) dùng chung colgroup 5 cột và độ rộng cột (col.cg-*)', () => {
  const rb0 = PAGE.indexOf('id="retailBox"'), rb1 = PAGE.indexOf('id="remedyBox"');
  const block = PAGE.slice(rb0, rb1);
  assert.equal(block.split('<colgroup>').length - 1, 2, 'phải có 2 colgroup trong thẻ Bán lẻ');
  assert.equal(block.split('class="cg-num"').length - 1, 2);
});

/* 2.14.0 N6: gợi ý đơn vị trong ô số lượng (lạng/kg/g) theo đúng fmtQty; chỉ hiển thị, không đổi giá trị. */
test('2.14.0 N6 hàm gợi ý: 0.2→(2 lạng), 0.25→(2,5 lạng), 2→(2 kg), 1.5→(1,5 kg); gram 200→(2 lạng), 1500→(1,5 kg); rỗng/0/âm/không hợp lệ → ""', () => {
  const c = loadClient();
  assert.equal(c.qtyHintText('0.2', 'kg'), '(2 l)');
  assert.equal(c.qtyHintText('0.25', 'kg'), '(2,5 l)');
  assert.equal(c.qtyHintText('2', 'kg'), '(2 kg)');
  assert.equal(c.qtyHintText('1.5', 'kg'), '(1,5 kg)');
  assert.equal(c.qtyHintText('200', 'g'), '(2 l)');
  assert.equal(c.qtyHintText('1500', 'g'), '(1,5 kg)');
  // 0,05 kg: fmtQty chuyển sang gram dưới 0,1 kg → "(50 g)" (theo đúng quy ước hiển thị, không tự đặt quy ước riêng)
  assert.equal(c.qtyHintText('0.05', 'kg'), '(50 g)');
  for (const v of ['', '0', 'abc', '-1']) assert.equal(c.qtyHintText(v, 'kg'), '', 'phải rỗng: ' + JSON.stringify(v));
});

test('2.14.0 N6 gắn gợi ý: .qty-hint đổi theo input và chỉ nhắc (không đổi value); ẩn khi trống; có aria-describedby', () => {
  const doc = trackDoc({});
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  let wrap = null;
  const host = { classList: { add() {}, contains() { return false; } }, insertBefore(w) { wrap = w; return w; } };
  const input = { id: 'retailQty', value: '0.2', parentNode: host, attrs: {}, l: {},
    classList: { add() {}, remove() {} }, style: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(ev, f) { this.l[ev] = f; } };
  c.attachQtyHint(input, 'kg');
  assert.ok(wrap, 'ô phải được bọc trong khung .qty-host riêng');
  assert.equal(wrap.children[0], input, 'ô nằm trong khung bọc');
  const h = wrap.children[1];
  assert.equal(h.textContent, '(2 l)');
  assert.equal(input.attrs['aria-describedby'], wrap.children[2].id, 'phải có mô tả cho trình đọc màn hình');
  input.value = '2'; input.l.input();
  assert.equal(h.textContent, '(2 kg)', 'đổi theo sự kiện input');
  assert.equal(input.value, '2', 'không được đổi giá trị ô');
  input.value = ''; input.l.input();
  assert.equal(h.hidden, true, 'ô trống → ẩn gợi ý');
  assert.equal(input.value, '', 'giá trị ô vẫn trống');
});

test('2.14.0 N6 gắn trên dòng đang nhập Bán lẻ, Thuốc chén, nhapQty, txEditQty, noteEditQty (qua DOM có .qty-host)', () => {
  assert.doesNotMatch(PAGE, /input\.qty-hinted\{padding-left:50px\}/, 'S1: không còn padding-left cố định cho ô số có gợi ý');
  assert.match(PAGE, /input\.classList\.add\('has-hint'\);/, 'S1: padding chỉ thêm khi gợi ý đang hiện (class .has-hint)');
  assert.match(PAGE, /attachQtyHint\(qi, isRetail \? 'kg' : 'g'\);/);
  assert.match(PAGE, /if \(nqHint\) attachQtyHint\(nqHint, 'kg'\);/);
  assert.match(PAGE, /attachQtyHint\(txqHint, function\(\)\{ return txEditCur && txEditCur\.rx \? 'g' : 'kg'; \}\);/);
  assert.match(PAGE, /attachQtyHint\(qi, 'g'\);/, 'sửa dòng thuốc chén (gram)');
  assert.match(PAGE, /attachQtyHint\(qi, 'kg'\);/, 'sửa dòng bán lẻ (kg)');
  assert.match(PAGE, /\$\('#txEditQty'\)\.qtyHintRefresh\(\)/, 'mở hộp thoại sửa phải cập nhật gợi ý');
});

test('2.14.0 N6 CSS: gợi ý căn giữa theo khung ô (không theo .field/td có nhãn), không top âm cố định', () => {
  assert.match(PAGE, /\.qty-host\{position:relative;display:block\}/);
  assert.match(PAGE, /\.qty-hint\{position:absolute;left:7px;top:50%;transform:translateY\(-50%\)/);
  assert.doesNotMatch(PAGE, /\.qty-hint\{[^}]*top:-/);
});

/* 2.14.0 giai đoạn 2a – Thuốc chén (bản cập nhật): thanh = [tên][chọn đơn][ngày]; tìm vị ở đầu tờ ghi; tên đơn ẩn ở chân; chân gọn 2 hàng. */
test('2.14.0 Thuốc chén: thanh chỉ có tên mục, #remedyPreset và #remedyDate; không chữ "ĐƠN CÓ SẴN"/"NGÀY BÁN" hiển thị', () => {
  const bar = PAGE.match(/<div class="card__bar">[\s\S]*?<div class="note" id="remedyNote">/);
  assert.ok(bar, 'thiếu thanh card__bar của Thuốc chén');
  assert.match(bar[0], /id="remedyPreset"/);
  assert.match(bar[0], /id="remedyDate"/);
  assert.match(bar[0], /aria-label="Đơn có sẵn"/);
  assert.match(bar[0], /aria-label="Ngày bán"/);
  assert.doesNotMatch(bar[0], /id="remedySearch"|id="remedyName"/, 'thanh không được chứa tìm vị hay tên đơn');
  assert.doesNotMatch(PAGE, />\s*ĐƠN CÓ SẴN\s*</);
  assert.doesNotMatch(PAGE, />\s*NGÀY BÁN\s*</);
});

test('2.14.0 Thuốc chén: #remedySearch nằm trong khung tờ ghi .note, trước các dòng; không nhãn chữ; không chú thích dài', () => {
  const note = PAGE.slice(PAGE.indexOf('id="remedyNote"'), PAGE.indexOf('id="nhapBox"'));
  const iSearch = note.indexOf('id="remedySearch"'), iBody = note.indexOf('id="remedyBody"');
  assert.ok(iSearch > 0 && iSearch < iBody, 'ô tìm vị phải là dòng đầu, trước dòng nhập');
  assert.match(note, /placeholder="Nhập tên"/);
  const box = PAGE.slice(PAGE.indexOf('id="remedyBox"'), PAGE.indexOf('id="nhapBox"'));
  assert.doesNotMatch(box, /<label[^>]*for="remedy(Search|Date|Preset|Name)"/, 'còn nhãn chữ phía trên ô');
  assert.doesNotMatch(box, /Chọn vị thuốc|Gõ tên vị thuốc|hintbox/);
assert.match(box, /<option value="">Đơn mới<\/option>/);
  assert.doesNotMatch(box, /__new__|Tạo đơn mới/, '2.15.5: bỏ lựa chọn Tạo đơn mới');
});

test('2.14.0 Thuốc chén: chân tờ ghi ba hàng (note__row: tổng, phụ, nút); tên đơn ẩn mặc định; Lưu đơn, Bán đơn (2.15.5 bỏ Lưu tên mới); id/data-action giữ nguyên', () => {
  const note = PAGE.slice(PAGE.indexOf('id="remedyNote"'), PAGE.indexOf('id="nhapBox"'));
  const foot = note.slice(note.indexOf('class="note__foot"'));
  assert.equal((foot.match(/class="note__row/g) || []).length, 2, 'chân phải đúng 2 hàng (thang × giá = tiền; nút)');
  assert.ok(foot.indexOf('id="remedyName"') < foot.indexOf('note__row--btns'), 'ô tên nằm trên hàng nút');
  assert.match(foot, /<input[^>]*id="remedyName"[^>]*\shidden[^>]*>/, 'ô tên đơn phải ẩn mặc định');
  assert.doesNotMatch(PAGE, /remedyNewName|preset-newname|__new__|nm-full|nm-short|Lưu tên mới/, '2.15.5: không còn nút/action/option cũ');
  assert.match(foot, /data-action="save-preset"/);
  assert.match(foot, /data-action="save-remedy"/);
  for (const id of ['remedyThang', 'remedyUnitPrice', 'remedyTotal', 'remedySavePreset', 'remedySaveLabel', 'remedyDelPreset']) assert.match(foot, new RegExp('id="' + id + '"'), 'chân thiếu ' + id);
  assert.equal((PAGE.match(/id="remedyPreset"/g) || []).length, 1);
  assert.equal((PAGE.match(/id="remedySearch"/g) || []).length, 1);
  assert.equal((PAGE.match(/id="remedyName"/g) || []).length, 1);
  assert.match(PAGE, /#remedyNote \.note__pending thead\{display:none\}/);
  assert.match(PAGE, /\.note__pending tr\.is-empty\{display:none\}/);
  assert.match(PAGE, /renumber\(tb, isRetail \? retailItems\.length : remedyItems\.length\);/);
  assert.match(PAGE, /renumber\(pendingRb, remedyItems\.length\);/);
  assert.ok(PAGE.includes('  for (var i = pp.from; i < pp.to; i++) {\n    var it = remedyItems[i];\n    var tr = el(\'tr\');\n    var p = findProduct(it.productId);'));
});

test('2.15.5 Thuốc chén hành vi: chọn "Đơn mới" (value rỗng) xóa tờ ghi như cũ, ô tên ẩn, không lưu', () => {
  const focusN = { n: 0 };
  const els = {
    '#remedyPreset': makeEl(), '#remedySearch': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(),
    '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl()
  };
  els['#remedyPreset'].value = '';
  const doc = trackDoc(els);
  els['#remedySearch'].focus = function () { focusN.n++; };
  els['#remedyName'].hidden = false;
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [{ id: 'RX1', name: 'Đơn cũ', items: [], total: 0, thang: 1 }], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  c.setRemedyItems([{ productId: 'p1', grams: 5 }]);
  const rxBefore = JSON.stringify(c.getDb().prescriptions);
  c.remedyPresetPick();
  assert.equal(els['#remedyPreset'].value, '', 'select phải trả về ""');
  assert.equal(c.getRemedyItems().length, 0, 'đi đường đơn mới: tờ ghi được đặt lại như "— Đơn mới —"');
  assert.equal(els['#remedyName'].hidden, true, 'chọn đơn khác/đơn mới thì ô tên ẩn');
  assert.equal(JSON.stringify(c.getDb().prescriptions), rxBefore, 'không được lưu hay sửa đơn');
});

test('2.15.5 Thuốc chén hành vi: "Lưu đơn" khi chưa có tên và chưa chọn đơn thì mở ô tên, không lưu', () => {
  const els = {
    '#remedyPreset': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(), '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(),
    '#remedySearch': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl()
  };
  els['#remedyName'].hidden = true;
  const doc = trackDoc(els);
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  c.remedySavePresetClick();
  assert.equal(els['#remedyName'].hidden, false, 'Lưu đơn khi chưa có tên phải hiện ô tên');
  assert.equal(c.getDb().prescriptions.length, 0, 'chưa có tên thì không lưu đơn');
  els['#remedyName'].value = 'Đơn B';
  c.remedySavePresetClick();
  assert.equal(c.getDb().prescriptions.length, 0, 'tờ ghi rỗng: savePreset báo lỗi, không lưu');
});

test('2.15.15 Lưu đơn thuốc chén: điện thoại hỏi tên bằng prompt (Hủy/rỗng không lưu, có tên lưu đúng một đơn); PC không gọi prompt', () => {
  function run(mobile, answer) {
    const els = {
      '#remedyPreset': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(), '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(),
      '#remedySearch': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl()
    };
    els['#remedyPreset'].value = ''; els['#remedyName'].hidden = true; els['#remedyThang'].value = '1'; els['#remedyUnitPrice'].value = '1';
    const calls = { n: 0 };
    const c = loadClient({ document: Object.assign(trackDoc(els), { createTextNode: () => makeEl() }), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH,
      matchMedia: () => ({ matches: mobile }), prompt: () => { calls.n++; return answer; }, confirm: () => true });
    c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
    c.setBase(1);
    c.setRemedyItems([{ productId: 'p1', grams: 5 }]);
    c.remedySavePresetClick();
    return { c, calls, els };
  }
  let r = run(true, null);
  assert.equal(r.calls.n, 1); assert.equal(r.c.getDb().prescriptions.length, 0, 'Hủy: không lưu');
  r = run(true, '   ');
  assert.equal(r.c.getDb().prescriptions.length, 0, 'rỗng: không lưu');
  r = run(true, 'đơn an thần');
  assert.equal(r.calls.n, 1);
  assert.equal(r.c.getDb().prescriptions.length, 1, 'có tên: lưu đúng một đơn');
  assert.equal(r.c.getDb().prescriptions[0].name, 'Đơn An Thần');
  r = run(false, 'X');
  assert.equal(r.calls.n, 0, 'PC không gọi prompt');
  assert.equal(r.els['#remedyName'].hidden, false);
  assert.equal(r.c.getDb().prescriptions.length, 0);
});

function runSave(o) {
  const els = {
    '#remedyPreset': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(), '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(),
    '#remedySearch': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const st = { prompts: 0, def: null, confirms: [], focus: 0 };
  els['#remedyPreset'].value = o.sel || ''; els['#remedyName'].value = o.name || ''; els['#remedyThang'].value = '1'; els['#remedyUnitPrice'].value = '1';
  const doc = trackDoc(els);
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH,
    matchMedia: () => ({ matches: !!o.mobile }), prompt: (m, d) => { st.prompts++; st.def = d; return o.answer === undefined ? null : o.answer; },
    confirm: m => { st.confirms.push(m); return o.ok !== false; } });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], updatedAt: 1, moneyUnit: 'dong',
    prescriptions: [{ id: 'RX1', name: o.rxName || 'Đơn Cũ', items: [{ productId: 'p1', grams: 1 }], total: 1, thang: 1 }].concat(o.existing || []) });
  c.setBase(1);
  c.setRemedyItems([{ productId: 'p1', grams: 5 }]);
  c.savePreset();
  st.focus = doc.activeElement === els['#remedyName'] ? 1 : 0;
  return { c, st, els, rx: c.getDb().prescriptions };
}
test('2.15.17 savePreset: chọn đơn có sẵn thì cập nhật theo ID, giữ nguyên tên cũ dù ô tên trống hay có chữ khác; không prompt/confirm', () => {
  for (const mobile of [true, false]) for (const name of ['', 'Đơn Z', 'đơn khác']) {
    const r = runSave({ sel: 'RX1', name, mobile, existing: [{ id: 'RX2', name: 'Đơn Khác', items: [], total: 0, thang: 1 }] });
    assert.equal(r.st.prompts, 0); assert.equal(r.st.confirms.length, 0); assert.equal(r.st.focus, 0);
    assert.equal(r.rx.length, 2, 'không tạo đơn mới');
    assert.equal(r.rx[0].id, 'RX1'); assert.equal(r.rx[0].name, 'Đơn Cũ', 'giữ tên cũ');
    assert.equal(r.rx[0].items[0].grams, 5, 'nội dung được cập nhật');
    assert.equal(r.rx[1].items.length, 0, 'đơn khác không đổi');
  }
});
test('2.15.17 savePreset: đơn mới (chưa chọn) trùng tên không phân biệt hoa/thường/khoảng trắng → confirm nêu tên đang lưu; OK ghi đè đúng ID, giữ tên cũ; Hủy không đổi', () => {
  for (const typed of ['đơn cũ', 'ĐƠN CŨ', '  đƠn   cŨ  ', 'Đơn Cũ']) {
    let r = runSave({ name: typed, ok: true });
    assert.equal(r.st.confirms.length, 1);
    assert.equal(r.st.confirms[0], 'Đã có đơn "Đơn Cũ". Sửa đơn này bằng nội dung đang nhập?');
    assert.equal(r.rx.length, 1, 'không tạo đơn thứ hai trùng tên');
    assert.equal(r.rx[0].id, 'RX1'); assert.equal(r.rx[0].name, 'Đơn Cũ'); assert.equal(r.rx[0].items[0].grams, 5);
    r = runSave({ name: typed, ok: false });
    assert.equal(r.st.confirms.length, 1);
    assert.equal(r.rx.length, 1); assert.equal(r.rx[0].items[0].grams, 1, 'Hủy: không đổi gì'); assert.equal(r.rx[0].name, 'Đơn Cũ');
  }
  const lg = runSave({ rxName: 'đơn  cŨ ', name: 'ĐƠN CŨ', ok: true });
  assert.equal(lg.st.confirms[0], 'Đã có đơn "đơn  cŨ ". Sửa đơn này bằng nội dung đang nhập?', 'hiện tên đang lưu trong máy');
  assert.equal(lg.rx.length, 1); assert.equal(lg.rx[0].name, 'đơn  cŨ ', 'giữ tên cũ nguyên văn'); assert.equal(lg.rx[0].items[0].grams, 5);
  const r = runSave({ name: 'đơn mới hẳn' });
  assert.equal(r.st.confirms.length, 0); assert.equal(r.rx.length, 2); assert.equal(r.rx[1].name, 'Đơn Mới Hẳn');
});
test('2.15.17 savePreset: đơn mới, ô tên trống: điện thoại hỏi bằng prompt (không focus); PC báo lỗi và focus ô tên', () => {
  let r = runSave({ mobile: true, answer: null });
  assert.equal(r.st.prompts, 1); assert.equal(r.st.def, ''); assert.equal(r.st.focus, 0); assert.equal(r.rx.length, 1);
  r = runSave({ mobile: true, answer: '  ' });
  assert.equal(r.rx.length, 1);
  r = runSave({ mobile: true, answer: 'đơn B' });
  assert.equal(r.rx.length, 2); assert.equal(r.rx[1].name, 'Đơn B');
  r = runSave({ mobile: false, answer: 'X' });
  assert.equal(r.st.prompts, 0); assert.equal(r.st.focus, 1); assert.equal(r.rx.length, 1);
});
test('2.15.17 cấu trúc: không còn Sao chép đơn/đổi tên đơn trong mã', () => {
  assert.doesNotMatch(PAGE, /copyPreset|copy-preset|remedyCopyPreset|Sao chép đơn|Đổi tên đơn|đã dùng cho đơn khác/);
});

/* 2.14.0 giai đoạn 2b – Nhập hàng: cùng mẫu Thuốc chén/Bán lẻ; tờ ghi và dòng nhập luôn hiện; chân một hàng; không khung Thành tiền riêng. */
test('2.14.0 Nhập hàng: thanh có nhapSearch, không nhãn chữ; summary ẩn trực quan; tờ ghi nhapListBox luôn hiện (không hidden)', () => {
  const box = PAGE.slice(PAGE.indexOf('id="nhapBox"'), PAGE.indexOf('<div class="grid2 mt-18">'));
  const bar = box.match(/<div class="card__bar">[\s\S]*?<\/div>\s*<\/div>\s*<div class="note" id="nhapListBox">/);
  assert.ok(bar, 'thiếu thanh card__bar của Nhập hàng');
  assert.match(bar[0], /id="nhapSearch"/);
  assert.match(box, /<summary class="card__head sr-summary">/);
  assert.doesNotMatch(box, /<label[^>]*for="nhap(Search|Qty|Price)"/, 'còn nhãn chữ phía trên ô');
  assert.doesNotMatch(box, /class="hintbox/, 'còn khung Thành tiền riêng');
  assert.match(box, /<div class="note" id="nhapListBox">/, 'tờ ghi không được có thuộc tính hidden');
  assert.match(PAGE, /box\.hidden = false;/, 'renderNhapList phải luôn hiện tờ ghi');
});

test('2.14.0 Nhập hàng: dòng đang nhập (nhapQty, nhapPrice, nhap-add) nằm trong tờ ghi; chân note__foot một hàng có nhapListTotal và Lưu nhập hàng', () => {
  const note = PAGE.slice(PAGE.indexOf('id="nhapListBox"'), PAGE.indexOf('<div class="grid2 mt-18">'));
  const iPend = note.indexOf('class="tw note__pending"'), iFoot = note.indexOf('class="note__foot"');
  assert.ok(iPend > 0 && iFoot > iPend, 'dòng nhập phải nằm trong tờ ghi, trước chân');
  const pend = note.slice(iPend, iFoot);
  for (const id of ['nhapQty', 'nhapPrice', 'nhapTotal', 'nhapPendingBody']) assert.match(pend, new RegExp('id="' + id + '"'), 'dòng nhập thiếu ' + id);
  assert.match(pend, /data-action="nhap-add"/);
  const foot = note.slice(iFoot);
  assert.match(note, /<tfoot id="nhapListFoot" hidden>[\s\S]*?id="nhapListTotal"/, '2.17.3: Tổng là hàng cuối bảng');
  assert.doesNotMatch(foot.replace(/<span class="nhap-foot__tot">[\s\S]*?<\/span>/, ''), /Tổng/, '2.17.3: chân Nhập hàng chỉ còn nút (2.30.3: thêm dòng tổng riêng cho desktop)');
  assert.doesNotMatch(PAGE, /nhap-pend__tot">Thành tiền/);
  assert.match(foot, /<button class="btn btn--blue" type="submit"[^>]*>[\s\S]*?id="nhapSaveLabel"/);
  assert.equal((PAGE.match(/id="nhapTotal"/g) || []).length, 1);
  assert.match(PAGE, /renumber\(pendTb, nhapList\.length\);/);
});

/* 2.14.0 (T1–T3, Nhập hàng điện thoại): bố cục gọn theo ảnh duyệt. */
test('2.14.0 Thuốc chén điện thoại: ô chọn đơn rộng cả hàng 2 của thanh; nút chân ≥44px; tiêu đề cột ẩn khi tờ ghi rỗng', () => {
  assert.match(PAGE, /@media \(max-width:600px\)\{\n#remedyBox \.card__bar-preset\{order:1;flex:1 1 90px;min-width:90px\}/);
  assert.match(PAGE, /#remedyNote \.note__row--btns\{flex-wrap:nowrap;gap:6px\}/);
  assert.match(PAGE, /#remedyNote>\.note__list>table:has\(#remedyNoteBody:empty\)>thead\{display:none\}/);
  assert.match(PAGE, /#remedyNote:has\(#remedyBody tr\[data-pid\]\)>\.note__list>table>thead\{display:table-header-group\}/);
});

test('2.14.0 Nhập hàng điện thoại: dòng đang nhập là một dòng lưới (is-row) có nhãn SL/Giá; thành tiền và gợi ý giá nằm trong khung; không còn "Tương đương"', () => {
  const pend = PAGE.slice(PAGE.indexOf('id="nhapPendingBody"'), PAGE.indexOf('</tr>', PAGE.indexOf('id="nhapPendingBody"')));
  assert.match(pend, /<tr class="is-row">/);
  assert.match(pend, /data-label="SL \(kg\)"/);
  assert.match(pend, /data-label="Giá nhập \(k\/kg\)"/);
  assert.match(pend, /id="nhapPendName"/);
  assert.match(pend, /id="nhapTotal"/);
  const rowStart = PAGE.indexOf('<tr class="is-row">', PAGE.indexOf('id="nhapPendingBody"'));
  const rowEnd = PAGE.indexOf('</tr>', rowStart);
  const iHint = PAGE.indexOf('id="nhapHint"');
  assert.ok(iHint > rowStart && iHint < rowEnd, '#nhapHint phải là hậu duệ của tr.is-row (dòng đang nhập), không tràn ra ngoài');
  assert.match(PAGE, /#nhapListBox \.note__pending \.nhap-add\{height:36px;min-height:36px;width:36px;min-width:36px;display:block;margin-left:auto\}/, 'nút + máy tính 36px bằng ô inp--sm, là khối (M8)');
  assert.doesNotMatch(PAGE, /Tương đương/);
  assert.match(PAGE, /\.nhap-pend__tot\{float:right/);
});

/* 2.14.0 N7: cuộn chuột không đổi số trong ô số; ô số không mũi tên. */
test('2.14.0 N7 wheel: ô số đang focus bị blur khi cuộn, value giữ nguyên; ô không focus hoặc không phải number thì không blur; listener passive ở document', () => {
  const base = trackDoc({});
  const reg = [];
  base.addEventListener = (ev, f, opt) => { reg.push({ ev: ev, f: f, opt: opt }); };
  loadClient({ document: base, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  const w = reg.filter(x => x.ev === 'wheel');
  assert.equal(w.length, 1, 'phải đăng ký đúng một listener wheel ở document');
  assert.equal(w[0].opt && w[0].opt.passive, true, 'listener wheel phải passive');
  const mk = (type, focused) => {
    const el = { tagName: 'INPUT', type: type, value: '5', blurs: 0,
      blur() { if (base.activeElement === this) { base.activeElement = null; this.blurs++; } },
      focus() { base.activeElement = this; } };
    if (focused) el.focus();
    return el;
  };
  const fire = el => w[0].f({ target: el, deltaY: 1 });
  const num = mk('number', true); fire(num);
  assert.equal(num.blurs, 1, 'ô số đang focus phải bị blur');
  assert.equal(num.value, '5', 'không được đổi giá trị');
  const notFocused = mk('number', false); fire(notFocused);
  assert.equal(notFocused.blurs, 0, 'ô không focus không bị blur');
  const txt = mk('text', true); fire(txt);
  assert.equal(txt.blurs, 0, 'ô không phải number không bị blur');
});

test('2.14.0 N7 CSS: ẩn hai mũi tên tăng/giảm của input[type=number] (webkit và moz)', () => {
  assert.match(PAGE, /input\[type=number\]::-webkit-outer-spin-button,\ninput\[type=number\]::-webkit-inner-spin-button\{-webkit-appearance:none;margin:0\}/);
  assert.match(PAGE, /input\[type=number\]\{-moz-appearance:textfield;appearance:textfield\}/);
  assert.match(PAGE, /inputmode="decimal"/, 'bàn phím số trên điện thoại giữ nguyên');
});

/* 2.14.0 giai đoạn 3: Kho tồn, Lịch sử nhập, Lịch sử bán – thanh một hàng; không nhãn chữ; số liệu trong thanh. */
test('2.14.0 Kho/Nhập/Bán: thanh card__bar có tên mục, ô tìm/lọc, số liệu; summary ẩn trực quan; không nhãn chữ phía trên ô', () => {
  for (const box of ['invBox', 'impBox', 'expBox']) {
    const i = PAGE.indexOf('id="' + box + '"');
    const seg = PAGE.slice(i, PAGE.indexOf('<div class="tw">', i));
    assert.match(seg, /<summary class="card__head sr-summary">/, box + ': summary phải ẩn trực quan');
    assert.match(seg, /<div class="card__bar">/, box + ': thiếu thanh card__bar');
    assert.doesNotMatch(seg, /<label class="lbl"/, box + ': còn nhãn chữ phía trên ô');
    assert.doesNotMatch(seg, /Đối chiếu tồn hiện tại/, box + ': còn chú thích dài');
  }
  const inv = PAGE.slice(PAGE.indexOf('id="invBox"'), PAGE.indexOf('<div class="tw">', PAGE.indexOf('id="invBox"')));
  assert.match(inv, /data-action="reconcile"/);
  assert.match(inv, /id="invCount"/);
  for (const id of ['invSearch', 'impSearch', 'expMonth', 'expSearch', 'invCount', 'impCount', 'expCount', 'invList', 'impSearchList']) {
    assert.equal((PAGE.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, 'id ' + id + ' phải đúng 1 lần');
  }
});

test('2.14.0 Kho/Nhập/Bán điện thoại: nút Đối chiếu chỉ biểu tượng; ô tìm lịch sử nhập xuống hàng 2 cả hàng; số liệu Lịch sử nhập ở hàng 1 cùng tên', () => {
  assert.match(PAGE, /@media \(max-width:600px\)\{[\s\S]*?\.inv-chip__l\{display:none\}/);
  assert.match(PAGE, /\.card__bar-search\.is-inline,\.card__bar>\.inp\.card__bar-search\{order:1;flex:1 1 80px;min-width:0\}/, 'ô tìm cùng hàng tiêu đề (2.15.0)');
  assert.match(PAGE, /\.card__bar-count\{order:4;margin-left:0\}/, 'số liệu xuống hàng cuối nếu hết chỗ');
  
  assert.match(PAGE, /aria-label="Đối chiếu tồn kho" title="Đối chiếu tồn kho"/);
});

/* 2.13.0 (N4): header – icon âm dương là nút đổi giao diện; "Quản Lý Kho" là nút vào Thiết bị (chỉ thiết bị chủ). */
test('2.13.0 N4 header: không còn liên kết Thiết bị/Hệ thống; brand là button brand-tap; icon âm dương là span trang trí (2.17.0: không còn menu sáng/tối)', () => {
  const head = PAGE.match(/<header class="top">[\s\S]*?<\/header>/)[0];
  assert.doesNotMatch(head, /href="\/auth\/devices"/, 'còn liên kết /auth/devices trong header');
  assert.doesNotMatch(head, /<a class="brand"/, 'brand vẫn là thẻ a');
  assert.doesNotMatch(head, />\s*Thiết bị\s*</, 'còn nút chữ Thiết bị');
  assert.doesNotMatch(head, /Hệ thống/, 'còn chữ Hệ thống trong header');
  assert.match(head, /<button class="brand" type="button" id="brandBtn" data-action="brand-tap"[^>]*>Quản Lý Kho<\/button>/);
  assert.match(head, /<span class="brand__yin" id="brandLogo" aria-hidden="true">/);
  assert.doesNotMatch(head, /data-theme-set|theme-menu/, '2.17.0: chỉ một theme sáng, không còn menu giao diện');
});

test('2.13.0 N4 CSS: tiêu đề là nút không viền; 2.38.31 đã xóa CSS chết (rung icon, .card__bar-lbl, --chart-hi, --sel-hv)', () => {
  assert.doesNotMatch(PAGE, /yinShake|is-shake|card__bar-lbl|--chart-hi|--sel-hv/, 'CSS/biến chết (0 tham chiếu tĩnh và động) đã xóa');
  assert.match(PAGE, /\.brand\{[^}]*background:none;border:0;padding:0/);
});

/* 2.13.0 (N2): thông báo phải thấy được: lỗi 5 giây + assertive; trong hộp thoại đang mở thì có khung lỗi; phone: toast ở đầu màn hình. */
function toastDoc(openDialog) {
  const classes = new Set();
  const tEl = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] || null; }, classList: { add: c => classes.add(c), remove: c => classes.delete(c) }, textContent: '' };
  const mEl = makeEl();
  const card = { children: [], head: { nextSibling: null }, querySelector(s) { return s === '.card__head' ? this.head : null; }, appendChild(c) { this.children.push(c); }, insertBefore(c) { this.children.push(c); } };
  const dlg = { card, box: null, querySelector(s) { return s === '.dlg__card' ? card : s === '.dlg__err' ? this.box : null; } };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#toast' ? tEl : s === '#toastMsg' ? mEl : s === 'dialog[open]' ? (openDialog ? dlg : null) : null; },
    querySelectorAll() { return []; }, createElement() { return { attrs: {}, className: '', textContent: '', setAttribute(k, v) { this.attrs[k] = v; } }; },
    createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {}
  };
  return { doc, tEl, card, dlg };
}

test('2.13.0 N2 toast: lỗi giữ 5 giây và role=alert/assertive; thông báo thường 2,8 giây và role=status/polite', () => {
  const timers = [];
  const { doc, tEl } = toastDoc(false);
  const c = loadClient({ document: doc, setTimeout(fn, ms) { timers.push(ms); return 1; }, clearTimeout() {} });
  c.toast('Lỗi thử', 'error');
  assert.equal(timers.at(-1), 5000, 'lỗi phải giữ 5000 ms');
  assert.equal(tEl.attrs.role, 'alert');
  assert.equal(tEl.attrs['aria-live'], 'assertive');
  c.toast('Đã lưu', 'ok');
  assert.equal(timers.at(-1), 2800, 'thông báo thường giữ 2800 ms');
  assert.equal(tEl.attrs.role, 'status');
  assert.equal(tEl.attrs['aria-live'], 'polite');
});

test('2.13.0 N2 toast lỗi khi hộp thoại đang mở: có khung lỗi role=alert trong hộp; không có hộp mở thì không tạo khung', () => {
  const t1 = toastDoc(true);
  const c1 = loadClient({ document: t1.doc, setTimeout() { return 1; }, clearTimeout() {} });
  c1.toast('Số lượng quá lớn', 'error');
  assert.equal(t1.card.children.length, 1, 'phải có khung lỗi trong hộp');
  assert.equal(t1.card.children[0].attrs.role, 'alert');
  assert.equal(t1.card.children[0].textContent, 'Số lượng quá lớn');
  const t2 = toastDoc(false);
  const c2 = loadClient({ document: t2.doc, setTimeout() { return 1; }, clearTimeout() {} });
  c2.toast('Số lượng quá lớn', 'error');
  assert.equal(t2.card.children.length, 0, 'không có hộp mở thì không tạo khung');
});

test('2.13.0 N2 CSS: điện thoại (≤600px) đặt .toast ở đầu màn hình (top + safe-area), sau quy tắc gốc; khung lỗi có dlg__err', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  const base = at('.toast{position:fixed');
  const m = at('.toast{top:calc(env(safe-area-inset-top,0px) + 64px)');
  assert.ok(base < m, 'quy tắc điện thoại .toast phải sau quy tắc gốc');
  assert.equal(PAGE.lastIndexOf('@media', m), PAGE.lastIndexOf('@media (max-width:600px)', m), '.toast điện thoại phải trong @media (max-width:600px)');
  assert.match(PAGE, /\.dlg__err\{/);
  assert.match(PAGE, /d\.addEventListener\('close', function\(\)\{ clearDlgErr\(d\); \}\);/, 'khung lỗi phải xóa khi đóng hộp');
});

/* 2.13.0 (N1): sau lỗi trần, con trỏ ở ĐÚNG ô sai và ô đó không bị blur. DOM giả theo dõi activeElement và số lần blur. */
function trackDoc(ids) {
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return ids[s] || null; }, querySelectorAll() { return []; },
    createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {},
    track(el) {
      el.blurs = 0;
      el.focus = function () { if (doc.activeElement && doc.activeElement !== this) doc.activeElement.blur(); doc.activeElement = this; };
      el.blur = function () { if (doc.activeElement === this) { doc.activeElement = null; this.blurs++; } };
      el.select = function () {};
      return el;
    }
  };
  for (const k of Object.keys(ids)) doc.track(ids[k]);
  return doc;
}
const N1_FAKE_FETCH = async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) });

test('2.13.0 N1 addNhapItem: số lượng vượt trần giữ con trỏ ở #nhapQty, không blur', () => {
  const ids = { '#nhapSearch': { value: 'Cam thảo' }, '#nhapQty': { value: '10000000' }, '#nhapPrice': { value: '10' }, '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(ids);
  doc.activeElement = ids['#nhapQty'];
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 0, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.setBase(1);
  c.addNhapItem();
  assert.equal(doc.activeElement, ids['#nhapQty'], 'con trỏ phải ở ô số lượng');
  assert.equal(ids['#nhapQty'].blurs, 0, 'ô số lượng không được bị blur');
});

test('2.13.0 N1 saveNhap (Lưu nhập hàng): số lượng vượt trần giữ con trỏ ở #nhapQty (không nhảy sang giá)', () => {
  const ids = { '#nhapSearch': { value: 'Cam thảo' }, '#nhapQty': { value: '10000000' }, '#nhapPrice': { value: '10' }, '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(ids);
  doc.activeElement = ids['#nhapQty'];
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 0, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.setBase(1);
  c.saveNhap();
  assert.equal(doc.activeElement, ids['#nhapQty'], 'con trỏ phải ở ô số lượng');
  assert.equal(ids['#nhapQty'].blurs, 0);
  assert.equal(c.getDb().transactions.length, 0, 'không ghi db khi vượt trần');
});

test('2.13.0 N1 saveNhap với tờ ghi có dòng vượt trần: con trỏ về #nhapQty, không về #nhapSearch', () => {
  const ids = { '#nhapSearch': { value: '' }, '#nhapQty': { value: '' }, '#nhapPrice': { value: '' }, '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(ids);
  doc.activeElement = ids['#nhapPrice'];
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 0, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.setBase(1);
  c.setNhapList([{ pid: 'p1', name: 'Cam thảo', qty: 10000000, price: 10000 }]);
  c.saveNhap();
  assert.equal(doc.activeElement, ids['#nhapQty'], 'con trỏ phải về ô số lượng');
  assert.equal(ids['#nhapSearch'].blurs, 0, 'không được nhảy sang ô tên vị thuốc');
});

test('2.13.0 N1 commitRetailRow: thành tiền vượt trần giữ con trỏ ở ô thành tiền', () => {
  const qEl = { value: '1' }, mEl = { value: '99999999999' };
  const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === '.retail-qty' ? qEl : sel === '.retail-money' ? mEl : { value: '0' }; } };
  const ids = { '#retailBody': { querySelector() { return row; } }, '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(ids);
  doc.track(qEl); doc.track(mEl);
  doc.activeElement = mEl;
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  assert.equal(c.commitRetailRow(), false);
  assert.equal(doc.activeElement, mEl, 'con trỏ phải ở ô thành tiền');
  assert.equal(mEl.blurs, 0);
});

test('2.13.0 N1 nút + / Lưu nhập / Lưu bán lẻ / Lưu thuốc chén có data-keep-focus; JS chặn mousedown và pointerdown trên nút đó', () => {
  for (const sel of ['data-action="nhap-add"', 'data-action="save-retail"', 'data-action="save-remedy"']) {
    const tag = PAGE.match(new RegExp('<button[^>]*' + sel + '[^>]*>'))[0];
    assert.match(tag, /data-keep-focus/, sel + ' thiếu data-keep-focus');
  }
  const submit = PAGE.match(/<button class="btn btn--blue" type="submit"[^>]*>/)[0];
  assert.match(submit, /data-keep-focus/, 'nút Lưu nhập hàng thiếu data-keep-focus');
  assert.match(PAGE, /doc\.addEventListener\('pointerdown', keepFocusDown, true\);/);
  assert.match(PAGE, /doc\.addEventListener\('mousedown', keepFocusDown, true\);/);
  assert.match(PAGE, /function keepFocusDown\(e\)\{[^}]*closest\('\[data-keep-focus\]'\)[^}]*preventDefault/);
});

/* 2.12.0 (A): nút + ở Nhập hàng bấm CHÍNH addNhapItem (cùng đường với Enter). */
test('2.12.0 nút + nhập hàng: đúng một nút data-action=nhap-add; bấm thêm đúng một dòng, db không đổi, không dirty; 1e7 không thêm và có toast; 2 dòng rồi saveNhap lưu cả 2', () => {
  assert.equal(PAGE.split('data-action="nhap-add"').length - 1, 1, 'phải đúng một nút nhap-add');
  const els = {
    '#nhapSearch': Object.assign(makeEl(), { value: 'Cam thảo' }),
    '#nhapQty': Object.assign(makeEl(), { value: '2' }),
    '#nhapPrice': Object.assign(makeEl(), { value: '10' }),
    '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null,
    documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return els[s] || null; },
    querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); },
    addEventListener() {}, removeEventListener() {}
  };
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 0, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.setBase(1);
  c.setDirty(false);
  const before = JSON.stringify(c.getDb());
  const btn = { getAttribute(k) { return k === 'data-action' ? 'nhap-add' : null; } };
  c.handleAction(btn);
  assert.equal(c.getNhapList().length, 1, 'bấm + phải thêm đúng một dòng');
  assert.equal(JSON.stringify(c.getDb()), before, 'db không đổi khi thêm vào tờ ghi');
  assert.equal(c.isDirty(), false, 'không bật dirty');
  els['#nhapSearch'].value = 'Cam thảo'; els['#nhapQty'].value = '10000000'; els['#nhapPrice'].value = '10';
  els['#toastMsg'].textContent = '';
  c.handleAction(btn);
  assert.equal(c.getNhapList().length, 1, 'số lượng 1e7 không được thêm dòng');
  assert.ok(els['#toastMsg'].textContent.length > 0, 'số lượng 1e7 phải có toast');
  els['#nhapSearch'].value = 'Cam thảo'; els['#nhapQty'].value = '3'; els['#nhapPrice'].value = '10';
  c.handleAction(btn);
  assert.equal(c.getNhapList().length, 2, 'thêm liên tiếp phải có 2 dòng');
  c.saveNhap();
  assert.equal(c.getDb().transactions.filter(t => t.type === 'NHAP').length, 2, 'saveNhap phải lưu cả 2 dòng');
});

/* 2.12.0 (B): nhãn tab hai hàng (tab__l1/tab__l2), không biểu tượng, cỡ chữ 13px máy tính / 12px điện thoại. */
test('2.12.0 nhãn tab: mỗi nút đúng 2 span tab__l1/tab__l2 không rỗng; không biểu tượng trong nav; cỡ chữ đúng', () => {
  const nav = PAGE.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
  const btns = [...nav.matchAll(/<button [^>]*>[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.equal(btns.length, 8);
  for (const b of btns) {
    const l1 = b.match(/<span class="tab__l1">([^<]+)<\/span>/), l2 = b.match(/<span class="tab__l2">([^<]+)<\/span>/);
    assert.ok(l1 && l2 && l1[1].trim() && l2[1].trim(), 'mỗi nút phải có đúng hai hàng không rỗng: ' + b.slice(0, 80));
    assert.equal(b.split('<span').length - 1, 2, 'đúng 2 span (icon là svg, không phải span)');
  }
  assert.match(PAGE, /\.tab\{display:flex;flex-direction:column;[^}]*min-height:44px/);
  assert.match(PAGE, /\.tab\{padding:4px 2px;font-size:12px\}/);
  assert.match(PAGE, /font-size:13px;font-weight:600;line-height:1\.2;text-align:center;cursor:pointer[;}]/);
});

/* 2.12.0 (C): giảm chói – token màu đổi ở cả :root và html[data-theme=dark]; không nền #fff; tương phản đạt AA. */
const C_TOKENS = ['--bg', '--surface', '--surface2', '--text', '--text2', '--muted', '--brand', '--brand-text', '--brand-soft',
  '--green-text', '--amber-soft', '--amber-text', '--red-soft', '--red-text', '--blue-text', '--chart-imp', '--chart-exp'];
function tokenBlocks() {
  const r0 = PAGE.indexOf(':root{');
  assert.ok(r0 >= 0, 'thiếu :root');
  return { root: PAGE.slice(r0, PAGE.indexOf('}', r0)) };
}
function tokenVal(block, name) {
  const m = block.match(new RegExp('(?:^|[;{\\s])' + name + ':(#[0-9a-fA-F]{3,6})'));
  assert.ok(m, 'thiếu token ' + name + ' trong khối');
  return m[1];
}
function lumC(h) {
  h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratioC(a, b) { const x = lumC(a), y = lumC(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

test('2.12.0 token giảm chói có ở :root (2.17.0: một theme sáng); không còn --surface:#fff', () => {
  const { root } = tokenBlocks();
  for (const t of C_TOKENS) tokenVal(root, t);
  assert.doesNotMatch(PAGE, /data-theme=dark|prefers-color-scheme/, '2.17.0: không còn nhánh tối');
  assert.doesNotMatch(PAGE, /--surface:#fff[;}]/, '--surface vẫn là #fff');
  assert.doesNotMatch(PAGE, /background:#fff(fff)?[;}"]/, 'còn nền #fff cứng');
});

test('2.12.0 không có màu cứng #fff/#000 ngoài danh sách cho phép (chữ trên nút màu, nét icon)', () => {
  for (const m of PAGE.matchAll(/#fff(?![0-9a-fA-F])/gi)) {
    const pre = PAGE.slice(Math.max(0, m.index - 8), m.index);
    assert.ok(/color:$|fill="$/.test(pre), '#fff không được dùng làm nền: …' + PAGE.slice(m.index - 30, m.index + 6));
  }
  for (const m of PAGE.matchAll(/#000(?![0-9a-fA-F])/g)) {
    assert.ok(/fill="$/.test(PAGE.slice(Math.max(0, m.index - 8), m.index)), '#000 chỉ cho nét icon');
  }
});

test('2.12.0 tương phản WCAG AA: chữ ≥ 4.5:1, chữ trắng trên nút màu ≥ 4.5:1 (cả hai chế độ)', () => {
  const { root } = tokenBlocks();
  const pairs = [['--text', '--surface'], ['--text2', '--surface'], ['--muted', '--surface'], ['--brand-text', '--brand-soft'],
    ['--brand-text', '--surface'], ['--green-text', '--surface'], ['--amber-text', '--amber-soft'], ['--red-text', '--red-soft'],
    ['--blue-text', '--surface']];
  for (const [blockName, block] of [['root', root]]) {
    for (const [a, b] of pairs) {
      const r = ratioC(tokenVal(block, a), tokenVal(block, b));
      assert.ok(r >= 4.5, blockName + ' ' + a + ' / ' + b + ' = ' + r.toFixed(2));
    }
    assert.ok(ratioC('#ffffff', tokenVal(block, '--brand')) >= 4.5, blockName + ' chữ trắng / --brand');
  }
  assert.ok(ratioC('#ffffff', '#4f46e5') >= 4.5, 'chữ trắng trên nút primary');
});

/* 2.12.0 (D): nút lưu đơn Bán lẻ đổi chữ thành "Bán đơn"; Thuốc chén giữ nguyên nút "Lưu đơn" (preset). */
test('2.12.0 nút Bán lẻ data-action=save-retail có chữ "Bán đơn"; không còn "Lưu đơn" ở nút đó', () => {
  const btn = PAGE.match(/<button[^>]*data-action="save-retail"[^>]*>[\s\S]*?<\/button>/)[0];
  assert.match(btn, /<\/svg>Bán đơn\s*<\/button>/);
  assert.doesNotMatch(btn, /Lưu đơn/);
  assert.equal(PAGE.split('data-action="save-retail"').length - 1, 1);
});

/* 2.11.0: dải số liệu mỏng (Bán/Lợi nhuận) trên cùng; Nhập/Tồn kho chuyển vào Thống kê. Chỉ giao diện. */
const STAT_IDS = ['statImport', 'statExport', 'statExportDay', 'statExportYear', 'statProfit', 'statProfitDay', 'statProfitYear', 'statStock'];

test('2.11.0 số liệu: mỗi id đúng một lần; Bán/Lợi nhuận trong dải trên cùng; Nhập/Tồn kho trong #chartBox (đầu thân thẻ)', () => {
  for (const id of STAT_IDS) assert.equal(PAGE.split('id="' + id + '"').length - 1, 1, id + ' phải đúng một lần');
  const s0 = PAGE.indexOf('<section class="stats" aria-label="Bán và lợi nhuận tháng">');
  assert.ok(s0 > 0, 'thiếu dải số liệu');
  const dai = PAGE.slice(s0, PAGE.indexOf('</section>', s0));
  for (const id of ['statExport', 'statExportDay', 'statExportYear', 'statProfit', 'statProfitDay', 'statProfitYear']) {
    assert.ok(dai.includes('id="' + id + '"'), id + ' phải nằm trong dải trên cùng');
  }
  const c0 = PAGE.indexOf('<details class="card" id="chartBox"');
  assert.ok(c0 > 0, 'thiếu #chartBox');
  const c1 = PAGE.indexOf('<details class="card" id="', c0 + 10);
  const chart = PAGE.slice(c0, c1 > 0 ? c1 : undefined);
  for (const id of ['statImport', 'statStock']) {
    assert.ok(chart.includes('id="' + id + '"'), id + ' phải nằm trong #chartBox');
    assert.ok(!dai.includes('id="' + id + '"'), id + ' không được nằm trong dải');
  }
  const sumAt = chart.indexOf('<summary'), sumEnd = chart.indexOf('</summary>');
  assert.ok(sumAt >= 0 && sumEnd > sumAt, 'thiếu summary của #chartBox');
  assert.ok(chart.slice(sumAt, sumEnd).includes('id="statImport"') && chart.slice(sumAt, sumEnd).includes('id="statStock"'), 'số liệu phải nằm trong summary (2.13.2)');
});

test('2.11.0 renderStats vẫn gán đủ 8 id số liệu (không đổi hành vi)', () => {
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { doc, els } = dateDoc();
  for (const id of STAT_IDS) els['#' + id] = { id, textContent: '', className: '' };
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({
    products: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong',
    transactions: [
      { id: 't1', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 0 },
      { id: 't2', date: '2026-11-06', type: 'NHAP', productId: 'p1', qty: 2, price: 500, total: 1000 }
    ]
  });
  client.renderStats();
  for (const id of STAT_IDS) assert.notEqual(els['#' + id].textContent, '', id + ' không được gán');
});

test('2.11.0 thứ tự CSS: quy tắc điện thoại đứng SAU quy tắc gốc cùng bộ chọn; không còn .stat__ic/.ic-*/.stat cũ', () => {
  const at = s => { const i = PAGE.indexOf(s); assert.ok(i >= 0, 'thiếu: ' + s); return i; };
  assert.ok(at('.stats__c{padding:6px 12px') < at('.stats__c{padding:6px 10px}'), '.stats__c gốc phải đứng trước khối điện thoại');
  assert.ok(at('.stat__sub{font-size:10px') < at('.stat__sub span{display:block}'), '.stat__sub gốc phải đứng trước khối điện thoại');
  assert.ok(at('.stat__sub span+span::before{content:"· "}') < at('.stat__sub span+span::before{content:none}'), 'separator gốc phải đứng trước khối điện thoại');
  assert.doesNotMatch(PAGE, /\.stat__ic|\.ic-(blue|green|amber|purple)\b|class="stat"/);
});

/* Danh sách data-action của 1023b40 (2.9.2), chốt sẵn vì image Docker không có git. */
/* 2.12.0 thêm nhap-add; 2.13.0 thêm brand-devices (không tính khi so với danh sách 1023b40). */
const NEW_213 = ['nhap-add', 'brand-tap'];
/* 2.14.0 thêm preset-newname; 2.15.5 bỏ lại. */
const NEW_214 = [];
/* 2.15.0: nút Tải lại (chỉ ở màn hình chính). */
const NEW_215 = ['reload-app', 'open-backup-dir', 'bak-refresh'];
const NEW_226 = ['close-preset', 'inv-low', 'inv-out', 'unread-all', 'close-preview', 'guide-open', 'guide-close', 'order-rename', 'order-save']; // 2.41.27: Sửa tên + Lưu đơn đã bán; // 2.40.0: nút chốt sổ (ẩn); // 2.32.0: lọc Kho tồn; // 2.26.0: nút ✕ bỏ đơn đang mở (desktop)
/* 2.13.0 (N5) bỏ 4 nút Gần nhất/Tất cả: latest-imp, clear-imp, latest-exp, clear-exp. */
const REMOVED_213 = ['latest-imp', 'clear-imp', 'latest-exp', 'clear-exp', 'merge-old', 'merge-do', 'close-merge', 'theme-menu'];
const OLD_DATA_ACTIONS = ['backup-now', 'clear-exp', 'clear-imp', 'close-edit', 'close-merge', 'close-order', 'close-rec', 'close-tx',
  'del-preset', 'latest-exp', 'latest-imp', 'merge-do', 'merge-do', 'merge-old', 'rec-fix-all', 'reconcile',
  'restore-file', 'save-edit', 'save-preset', 'save-remedy', 'save-retail', 'save-tx', 'sync-discard', 'theme-menu'];
/* Trên host có đủ lịch sử git: đối chiếu thêm với 1023b40; trong image (không có git) và
   clone nông trên CI (không có commit 1023b40) chỉ dùng danh sách chốt sẵn. */
function oldPageFromGit() {
  try {
    return execFileSync('git', ['-C', REPO_ROOT, 'show', '1023b40:src/page.js'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    if (e && e.code === 'ENOENT') return null;
    const err = String((e && e.stderr) || '');
    if (e && (e.status === 128 || /bad object|invalid object name|unknown revision|exists on disk, but not in/i.test(err))) return null;
    throw e;
  }
}

test('2.10.0 id thẻ và data-action không đổi so với 1023b40; thứ tự DOM 8 thẻ giữ nguyên', () => {
  const old = oldPageFromGit();
  const actions = s => [...s.matchAll(/data-action="([^"]*)"/g)].map(m => m[1]).filter(a => !NEW_213.includes(a) && !NEW_214.includes(a) && !NEW_215.includes(a) && !NEW_226.includes(a) && !REMOVED_213.includes(a)).sort();
  assert.deepEqual(actions(PAGE), OLD_DATA_ACTIONS.filter(a => !REMOVED_213.includes(a)), 'data-action đã đổi so với 1023b40');
  if (old !== null) assert.deepEqual(actions(PAGE), actions(old).filter(a => a !== 'copy-preset'), 'data-action đã đổi (git 1023b40)');
  assert.equal(PAGE.split('data-action="nhap-add"').length - 1, 1, 'nhap-add đúng một lần (2.12.0)');
  const ids = s => new Set([...s.matchAll(/ id="([^"]*)"/g)].map(m => m[1]));
  const newIds = ids(PAGE);
  for (const id of TAB_ORDER_DOM) assert.ok(newIds.has(id), 'thiếu id thẻ ' + id);
  if (old !== null) for (const id of ids(old)) if (id !== 'invSort' && id !== 'chartYear' && !/^merge/.test(id) && id !== 'i-monitor' && id !== 'i-chart-line' && id !== 'remedyCopyPreset' && id !== 'i-chev-r' && id !== 'txEditId' && id !== 'retailTotal' && !/^theme(Btn|Menu|Label|Color)$/.test(id) && id !== 'i-sun' && id !== 'i-moon' && id !== 'remedyQty' && !/^(retail|remedy)DateNative$/.test(id)) assert.ok(newIds.has(id), 'mất id ' + id); // AC: bỏ ô lịch gốc ngày bán; 2.15.0: invSort chủ ý bỏ; 2.15.7: 2 symbol icon không dùng bỏ
  const cardOrder = s => [...s.matchAll(/<details class="card[^"]*" id="([^"]+)"/g)].map(m => m[1]);
  if (old !== null) assert.deepEqual(cardOrder(old), TAB_ORDER_DOM, 'thứ tự thẻ cũ không như kỳ vọng');
  assert.deepEqual(cardOrder(PAGE), TAB_ORDER_DOM, 'thứ tự DOM 8 thẻ đã đổi');
});

/* Fake DOM tối thiểu cho initTabs: details có setter open phát 'toggle' khi đổi; summary có listener click. */
class FakeEl {
  constructor(id) {
    this.id = id || ''; this.attrs = {}; this.classes = new Set(); this.listeners = {};
    this._open = false; this.tabs = []; this.summary = null; this.isTab = false; this.style = {};
  }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  dispatch(t, ev) { (this.listeners[t] || []).forEach(f => f.call(this, ev)); }
  getAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attrs, n) ? this.attrs[n] : null; }
  setAttribute(n, v) { this.attrs[n] = String(v); }
  hasAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attrs, n); }
  removeAttribute(n) { delete this.attrs[n]; }
  get classList() {
    const s = this.classes;
    return {
      add(c) { s.add(c); }, remove(c) { s.delete(c); },
      toggle(c, on) { if (on) s.add(c); else s.delete(c); },
      contains(c) { return s.has(c); }
    };
  }
  get open() { return this._open; }
  set open(v) { v = !!v; if (v !== this._open) { this._open = v; this.dispatch('toggle', {}); } }
  querySelector(sel) { return sel === ':scope > summary' ? this.summary : null; }
  querySelectorAll(sel) { return sel === '.tab' ? this.tabs : []; }
  contains(x) { return this.tabs.includes(x); }
  closest(sel) { return sel === '.tab' && this.isTab ? this : null; }
  focus() {}
}

function makeTabEnv(saved) {
  const boxes = TAB_IDS.map(id => { const b = new FakeEl(id); b.summary = new FakeEl(); return b; });
  const byId = Object.fromEntries(boxes.map(b => [b.id, b]));
  const nav = new FakeEl('tabs');
  nav.tabs = TAB_IDS.map(id => { const t = new FakeEl(); t.isTab = true; t.attrs['data-tab'] = id; t.attrs['aria-selected'] = 'false'; return t; });
  const store = new Map();
  if (saved !== null) store.set('qlk_tab', saved);
  const LS = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } };
  const doc = {
    readyState: 'loading', documentElement: new FakeEl(), body: new FakeEl(),
    querySelector: s => (s === '#tabs' ? nav : null),
    querySelectorAll: () => [],
    getElementById: id => byId[id] || null,
    createElement: () => new FakeEl(), createElementNS: () => new FakeEl(),
    addEventListener() {}, removeEventListener() {}
  };
  const tabBtn = id => nav.tabs.find(t => t.attrs['data-tab'] === id);
  return {
    doc, nav, byId, store, LS,
    clickTab: id => nav.dispatch('click', { target: tabBtn(id) }),
    clickSummary: box => {
      const ev = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      box.summary.dispatch('click', ev);
      if (!ev.defaultPrevented) box.open = !box.open; /* hành vi mặc định của <summary> */
    },
    openIds: () => boxes.filter(b => b.open).map(b => b.id),
    selectedIds: () => nav.tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.attrs['data-tab']),
    activeIds: () => nav.tabs.filter(t => t.classList.contains('is-active')).map(t => t.attrs['data-tab'])
  };
}

test('2.10.0 mặc định mở Bán lẻ: đúng một thẻ mở, nút đang chọn có aria-selected và is-active', () => {
  const env = makeTabEnv(null);
  const c = loadClient({ document: env.doc, localStorage: env.LS });
  c.initTabs();
  assert.deepEqual(env.openIds(), ['retailBox']);
  assert.deepEqual(env.selectedIds(), ['retailBox']);
  assert.deepEqual(env.activeIds(), ['retailBox']);
});

test('2.39.7 mở app luôn vào Bán lẻ (mọi nền tảng, mọi lần tải), không đọc/ghi qlk_tab', () => {
  const run = (saved, opts) => { const env = makeTabEnv(saved); const c = loadClient(Object.assign({ document: env.doc, localStorage: env.LS }, opts && opts(env))); c.initTabs(); return env; };
  assert.deepEqual(run('expBox').openIds(), ['retailBox'], 'trình duyệt: không nhớ tab cũ');
  assert.deepEqual(run('expBox').selectedIds(), ['retailBox']);
  assert.deepEqual(run('chartBox', e => { e.doc.documentElement.classList.add('desktop'); return {}; }).openIds(), ['retailBox'], 'desktop/Tauri');
  assert.deepEqual(run('expBox', () => ({ navigator: { standalone: true } })).openIds(), ['retailBox'], 'PWA iPhone');
  assert.deepEqual(run(null, () => ({ matchMedia: q => ({ matches: /standalone/.test(q) }) })).openIds(), ['retailBox'], 'PWA display-mode');
  const e2 = run(null); e2.clickTab('invBox'); assert.deepEqual(e2.openIds(), ['invBox'], 'bấm tab vẫn đổi'); assert.ok(!e2.store.get('qlk_tab'), 'không ghi qlk_tab');
  assert.ok(!/(get|set)Item\('qlk_tab'/.test(PAGE), 'không còn đọc/ghi khóa qlk_tab');
});

test('2.10.0 chọn tab → đúng một <details> mở, nút cập nhật', () => {
  const env = makeTabEnv(null);
  loadClient({ document: env.doc, localStorage: env.LS }).initTabs();
  env.clickTab('impBox');
  assert.deepEqual(env.openIds(), ['impBox']);
  assert.deepEqual(env.selectedIds(), ['impBox']);
  assert.deepEqual(env.activeIds(), ['impBox']);
  env.clickTab('chartBox');
  assert.deepEqual(env.openIds(), ['chartBox']);
});

test('2.10.0 mở một details bằng mã → các mục khác đóng và nút cập nhật theo', () => {
  const env = makeTabEnv(null);
  loadClient({ document: env.doc, localStorage: env.LS }).initTabs();
  env.byId.expBox.open = true;
  assert.deepEqual(env.openIds(), ['expBox']);
  assert.deepEqual(env.selectedIds(), ['expBox']);
  assert.deepEqual(env.activeIds(), ['expBox']);
});

test('2.10.0 bấm summary của thẻ đang mở không đóng thẻ (preventDefault)', () => {
  const env = makeTabEnv(null);
  loadClient({ document: env.doc, localStorage: env.LS }).initTabs();
  env.clickSummary(env.byId.retailBox);
  assert.deepEqual(env.openIds(), ['retailBox']);
  env.clickTab('retailBox');
  assert.deepEqual(env.openIds(), ['retailBox'], 'bấm lại nút đang chọn không được đóng mục');
  assert.deepEqual(env.selectedIds(), ['retailBox']);
});

test('2.10.0 chuyển tab không đổi db và không bật dirty', () => {
  const env = makeTabEnv(null);
  const c = loadClient({ document: env.doc, localStorage: env.LS });
  const dbObj = { products: [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' };
  c.setDb(dbObj);
  c.setDirty(false);
  c.initTabs();
  for (const id of ['nhapBox', 'expBox', 'remedyBox', 'backupBox', 'retailBox']) env.clickTab(id);
  assert.equal(c.getDb(), dbObj, 'db bị thay thế');
  assert.equal(JSON.stringify(c.getDb()), JSON.stringify(dbObj), 'db bị đổi nội dung');
  assert.equal(c.isDirty(), false, 'chuyển tab làm bật dirty');
});

/* Đường đi cha của từng thẻ trong <main>: 'main>details' (con trực tiếp) hoặc 'main>.grid2>details' (con của .grid2 là con trực tiếp của main). */
function cardParentPaths() {
  const start = PAGE.indexOf('<main id="main"');
  const end = PAGE.indexOf('</main>', start);
  assert.ok(start >= 0 && end > start, 'thiếu <main id="main">');
  const body = PAGE.slice(start, end);
  const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'col', 'source', 'area', 'wbr', 'embed', 'param', 'track', 'use']);
  const stack = [];
  const paths = {};
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let m;
  while ((m = re.exec(body))) {
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3];
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) { stack.length = k; break; }
      }
      continue;
    }
    if (m[4] === '/' || VOID.has(tag)) continue;
    const idm = attrs.match(/ id="([^"]+)"/);
    const clm = attrs.match(/class="([^"]*)"/);
    const cls = clm ? clm[1] : '';
    if (tag === 'details' && idm) {
      const parent = stack[stack.length - 1];
      const grand = stack[stack.length - 2];
      let path = 'other';
      if (parent && parent.tag === 'main') path = 'main>details';
      else if (parent && parent.tag === 'div' && parent.cls.split(/\s+/).includes('grid2') && grand && grand.tag === 'main') path = 'main>.grid2>details';
      paths[idm[1]] = path;
    }
    stack.push({ tag, cls });
  }
  return paths;
}

test('2.10.0 mỗi thẻ có quy tắc ẩn đúng với đường đi cha của nó (con trực tiếp .main, hoặc con của .grid2 là con trực tiếp .main)', () => {
  const paths = cardParentPaths();
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  const hiddenSel = [];
  for (const m of css.matchAll(/([^{}]+)\{display:none\}/g)) {
    for (const s of m[1].split(',')) hiddenSel.push(s.trim());
  }
  for (const id of TAB_IDS) {
    const p = paths[id];
    assert.ok(p === 'main>details' || p === 'main>.grid2>details', id + ' nằm ngoài cấu trúc tab (đường đi: ' + p + ')');
    const want = p === 'main>details' ? '.main>details.card:not([open])' : '.main>.grid2>details.card:not([open])';
    assert.ok(hiddenSel.includes(want), id + ' thiếu quy tắc ẩn ' + want);
  }
});

test('2.10.0 summary của thẻ đang mở trong chế độ tab không đổi nền khi rê chuột; .grid2 lồng trong thẻ không bị display:contents', () => {
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.main>\.grid2>details\.card\[open\]>summary\.card__head:hover\{[^}]*background:var\(--surface\)[^}]*\}/);
  assert.match(css, /\.main>\.grid2\{display:contents\}/);
  assert.doesNotMatch(css, /(^|[},\s])\.grid2\{display:contents\}/, '.grid2 không được có display:contents ngoài .main>.grid2');
});

/* 2.14.0 (giai đoạn 4, M3a): Kho tồn điện thoại – hàng 1 tên + nút …, hàng 2 số liệu một dòng (nhãn nội tuyến); nút … 32px máy tính, 34px điện thoại có vùng bấm qua ::after. */
test('2.39.9 Kho tồn điện thoại: không nhãn lặp; hàng tiêu đề Tồn kho – Đã bán – Giá nhập ghim dưới thanh trên; 3 cột số bằng nhau căn phải không xuống dòng; tên 1 dòng cắt …', () => {
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  const k = css.indexOf('html:not(.desktop) table.inv thead{'), m = css.lastIndexOf('@media (max-width:600px){', k), e = css.indexOf('\n}\n', m);
  assert.ok(k > m && k < e && m > 0, 'luật nằm trong khối điện thoại ≤600px');
  const ph = css.slice(m, e);
  assert.ok(ph.includes('table.inv tr.is-row,html:not(.desktop) table.inv thead tr{grid-template-columns:repeat(3,minmax(0,1fr)) 34px;column-gap:10px;'), 'dòng và hàng tiêu đề chung một lưới: 3 cột số bằng nhau + nút');
  assert.ok(ph.includes('table.inv tr.is-row>td:nth-child(1){grid-area:1/1/2/4;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'), 'tên 1 dòng cắt …');
  assert.ok(ph.includes('table.inv tr.is-row>td.num{text-align:right;white-space:nowrap}'), 'số căn phải, không xuống dòng');
  assert.ok(/table\.inv tr\.is-row>td:nth-child\(5\)\{grid-area:1\/4\/3\/5;/.test(ph), 'nút … bên phải hai hàng');
  assert.ok(!/table\.inv[^{]*::before/.test(css), 'không nhãn "Tồn kho/Đã bán/Giá nhập" lặp ở từng dòng');
  assert.ok(/html:not\(\.desktop\) table\.inv thead\{display:block;position:sticky;top:calc\(var\(--top-h,0px\) \+ var\(--vv-top,0px\)\);/.test(ph), 'tiêu đề ghim ngay dưới thanh trên');
  assert.ok(ph.includes('html:not(.desktop) #invBox{overflow:clip}'), 'thẻ không tạo khung cuộn riêng (sticky theo trang)');
  assert.ok(ph.includes('html:not(.desktop) table.inv th:first-child{display:none}') && ph.includes('html:not(.desktop) table.inv th{padding:0;border:0;text-align:right;'), 'tiêu đề chỉ 3 cột số, căn phải');
  assert.match(PAGE, /phoneTop\(\);\s*phoneEntry\(\);\s*topHWatch\(\);/, 'đo thanh trên sau khi dựng xong');
  assert.match(PAGE, /if \(!t \|\| isDesk\(\)[^\n]*return;\s*var set = function\(\)\{ r\.style\.setProperty\('--top-h', t\.offsetHeight \+ 'px'\); \};\s*set\(\); new window\.ResizeObserver\(set\)\.observe\(t\);/, 'desktop không đặt --top-h; điện thoại đo ngay + theo đổi cỡ');
  assert.match(css, /table\.inv td\.c-del \.btn--icon,table\.his td\.c-act \.btn--icon\{width:32px;min-width:32px;height:32px;min-height:32px;padding:0\}/);
  assert.match(css, /table\.inv tr\.is-row>td\.c-del \.btn--icon::after\{content:"";position:absolute;inset:-3px\}/, 'điện thoại: vùng bấm 40px qua ::after');
});

/* 2.14.0 (giai đoạn 4, M3b): Lịch sử nhập/bán điện thoại – hàng 1 tên + ngày + …, hàng 2 SL/đơn giá/thành tiền (không nhãn chữ); nút … 32px máy tính, 34px điện thoại. */
test('2.14.0 M3b Lịch sử điện thoại: lưới 4 cột (tên và ngày ở hàng 1, SL/đơn giá/thành tiền ở hàng 2), không nhãn chữ; nút … 32px máy tính', () => {
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /table\.his tr\.is-row\{grid-template-columns:minmax\(0,1fr\) auto auto auto;column-gap:10px;row-gap:2px;padding:4px 2px\}/);
  assert.doesNotMatch(css, /table\.his tr\.is-row\{grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\) auto\}/);
  assert.match(css, /table\.his tr\.is-row>td:nth-child\(6\)\{grid-area:1\/4\/3\/5;justify-self:end;align-self:center\}/);
  assert.match(css, /table\.his tr\.is-row>td:nth-child\(3\)::before,table\.his tr\.is-row>td:nth-child\(4\)::before,table\.his tr\.is-row>td:nth-child\(5\)::before\{content:none\}/);
  assert.match(css, /table\.inv td\.c-del \.btn--icon,table\.his td\.c-act \.btn--icon\{width:32px;min-width:32px;height:32px;min-height:32px;padding:0\}/, 'máy tính: nút … 32px cho cả hai Lịch sử');
  assert.match(css, /table\.his tr\.is-row>td\.c-act \.btn--icon::after\{content:"";position:absolute;inset:-3px\}/);
});

/* 2.14.0 (giai đoạn 4, M3c): phân trang điện thoại – nút cao 36px, khoảng cách 4px (trong khối 600px). */
test('2.14.0 M3c phân trang điện thoại: .pager .btn--sm cao 36px và gap 4px trong khối 600px', () => {
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  const m = css.match(/@media \(max-width:600px\)\{[\s\S]*?\.pager \.btn--sm\{min-height:36px\}/);
  assert.ok(m, 'thiếu .pager .btn--sm{min-height:36px} trong khối 600px');
  assert.match(css, /@media \(max-width:600px\)\{[\s\S]*?\.pager\{gap:4px\}/);
});

/* 2.14.0 (giai đoạn 4, M5): Sao lưu – tiêu đề là .card__bar (icon + tên + hint #backupHint); summary ẩn trực quan giữ h2 để tab/test không đổi. */
test('2.14.0 M5 Sao lưu: summary sr-summary giữ h2; .card__bar có tiêu đề và #backupHint; CSS ẩn summary của #backupBox', () => {
  const i = PAGE.indexOf('id="backupBox"');
  const j = PAGE.indexOf('<div class="card__body">', i);
  const head = PAGE.slice(i, j);
  assert.match(head, /<summary class="card__head sr-summary">/);
  assert.match(head, /<h2 class="card__title">Sao lưu &amp; khôi phục<\/h2>/);
  assert.match(head, /<div class="card__bar">[\s\S]*card__bar-title[\s\S]*id="backupHint"/);
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /#backupBox>summary\.sr-summary,?[^{]*\{position:absolute;/);
  assert.match(css, /#invBox>summary\.sr-summary,#impBox>summary\.sr-summary,#expBox>summary\.sr-summary,#backupBox>summary\.sr-summary\{/);
});

/* 2.14.0 (giai đoạn 4, M6): hàng đang nhập (Bán lẻ, Thuốc chén, Nhập hàng) không bị ép 34px; quy tắc height:auto đứng SAU .note td{height:34px} (so vị trí trong chuỗi CSS). */
test('2.14.0 M6 hàng đang nhập: td của .note__pending tr.is-row có height:auto SAU .note td{height:34px}; dòng đã thêm vẫn 34px', () => {
  const css = PAGE.replace(/\/\*[\s\S]*?\*\//g, '');
  const base = css.indexOf('.note td{height:34px;');
  const pend = css.indexOf('.note .note__pending tr.is-row>td{height:auto');
  assert.ok(base >= 0, 'thiếu .note td{height:34px}');
  assert.ok(pend > base, 'quy tắc height:auto của hàng đang nhập phải đứng sau .note td{height:34px}');
});

/* 2.14.0 S1: ô số không có padding-left cố định; gợi ý chỉ chiếm chỗ khi đang hiện và đủ chỗ; cột SL máy tính 152px (ô 132px) đặt sau mọi quy tắc cg-qty. */
test('2.14.0 S1 gợi ý không chiếm chỗ cố định: JS đặt .has-hint khi đủ QTY_TEXT_MIN=56px; ô chưa hiển thị (clientWidth 0) thì ẩn gợi ý, không padding', () => {
  assert.doesNotMatch(PAGE, /padding-left:50px/, 'không còn padding-left:50px cố định');
  assert.match(PAGE, /var QTY_TEXT_MIN = 56;/);
  assert.ok(PAGE.includes("clientWidth - (11 + hintW) - padR >= QTY_TEXT_MIN"));
  const doc = trackDoc({});
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  let wrap = null;
  const host = { classList: { add() {}, contains() { return false; } }, insertBefore(w) { wrap = w; return w; } };
  const input = { id: 'retailQty', value: '0.2', parentNode: host, attrs: {}, l: {}, clientWidth: 0, style: {},
    classList: { add() {}, remove() {} }, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(ev, f) { this.l[ev] = f; } };
  c.attachQtyHint(input, 'kg');
  const h = wrap.children[1];
  assert.equal(h.hidden, true, 'ô chưa hiển thị → gợi ý ẩn (đợi ResizeObserver)');
  assert.equal(input.style.paddingLeft, '', 'không có padding-left khi gợi ý ẩn');
});

/* 2.14.0 N1: mã gán value rỗng cho ô số có gợi ý phải làm mới gợi ý (không còn "(12,5 kg)" trên ô trống). */
test('2.14.0 N1 runtime: refreshAllQtyHints làm mới gợi ý; ô bị xóa bằng mã → gợi ý rỗng và ẩn', () => {
  const doc = trackDoc({});
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  let wrap = null;
  const host = { classList: { add() {}, contains() { return false; } }, insertBefore(w) { wrap = w; return w; } };
  const input = { id: 'nhapQty', value: '0.5', parentNode: host, attrs: {}, l: {}, clientWidth: 0, style: {},
    classList: { add() {}, remove() {} }, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(ev, f) { this.l[ev] = f; } };
  c.attachQtyHint(input, 'kg');
  const h = wrap.children[1];
  assert.equal(h.textContent, '(5 l)', 'trước khi xóa: có gợi ý');
  input.value = '';
  doc.querySelectorAll = () => [input];
  c.refreshAllQtyHints();
  assert.equal(h.textContent, '', 'ô trống → gợi ý rỗng');
  assert.equal(h.hidden, true, 'ô trống → gợi ý ẩn');
});

test('2.14.0 N1 cấu trúc: resetRetail, resetRemedy, resetNhapInputs, saveNhap, commitRetailRow, commitRemedyRow đều gọi refreshAllQtyHints()', () => {
  const body = name => {
    const i = PAGE.indexOf('\nfunction ' + name + '(');
    assert.ok(i >= 0, 'thiếu hàm ' + name);
    const j = PAGE.indexOf('\n}\n', i);
    return PAGE.slice(i, j);
  };
  for (const n of ['resetRetail', 'resetRemedy', 'resetNhapInputs', 'saveNhap', 'commitRetailRow', 'commitRemedyRow']) {
    assert.match(body(n), /\n {2}refreshAllQtyHints\(\);/, n + ' phải làm mới gợi ý sau khi xóa ô');
  }
});

/* 2.14.0 N3: mỗi ô gợi ý có id mô tả duy nhất (không trùng khi có nhiều dòng đang nhập). */
test('2.14.0 N3 id mô tả gợi ý duy nhất: hai ô không id tạo hai id khác nhau; aria-describedby khớp id', () => {
  const doc = trackDoc({});
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  const mk = () => {
    const rec = { wrap: null };
    const host = { classList: { add() {}, contains() { return false; } }, insertBefore(w) { rec.wrap = w; return w; } };
    const input = { id: '', value: '0.2', parentNode: host, attrs: {}, l: {}, clientWidth: 0, style: {},
      classList: { add() {}, remove() {} }, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(ev, f) { this.l[ev] = f; } };
    c.attachQtyHint(input, 'kg');
    return { input, sr: rec.wrap.children[2] };
  };
  const a = mk(), b = mk();
  assert.notEqual(a.sr.id, b.sr.id, 'hai ô không được trùng id mô tả');
  assert.equal(a.input.attrs['aria-describedby'], a.sr.id);
  assert.equal(b.input.attrs['aria-describedby'], b.sr.id);
});

test('2.14.0 N2 runtime: chọn đơn có sẵn → ô tên ẩn (2.15.17), vẫn điền tên đơn; chọn Đơn mới → ô tên ẩn', () => {
  const mEl = makeEl();
  const els = { '#toast': makeEl(), '#toastMsg': mEl, '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(), '#remedyPreset': makeEl(), '#remedyNote': makeEl() };
  const doc = trackDoc(els);
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [],
    prescriptions: [{ id: 'RX1', name: 'Đơn A', items: [{ productId: 'p1', grams: 50 }], total: 50000, thang: 1, updatedAt: 1 }], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  els['#remedyPreset'].value = 'RX1';
  c.remedyPresetPick();
  assert.equal(els['#remedyName'].hidden, true, '2.15.17: đã chọn đơn → ô tên vẫn ẩn (không đổi tên)');
  assert.equal(els['#remedyName'].value, 'Đơn A', 'ô tên điền sẵn tên đơn');
  els['#remedyPreset'].value = '';
  c.remedyPresetPick();
  assert.equal(els['#remedyName'].hidden, true, 'Đơn mới → ô tên ẩn mặc định');
});

test('2.15.5 cấu trúc: remedyPresetPick luôn ẩn ô tên (2.15.17); không còn remedyNewName', () => {
  const body = name => {
    const i = PAGE.indexOf('\nfunction ' + name + '(');
    const j = PAGE.indexOf('\n}\n', i);
    return PAGE.slice(i, j);
  };
  assert.equal(PAGE.includes('function remedyNewName'), false);
  assert.match(body('remedyPresetPick'), /remedyNameShow\(false\);/);
});

/* 2.14.0 S1 lint: ResizeObserver truy cập qua window (không biến tự do); khi không có window thì bỏ qua. */
test('2.14.0 S1 lint: gợi ý theo dõi kích thước qua window.ResizeObserver có kiểm typeof', () => {
  assert.match(PAGE, /typeof window !== 'undefined' && typeof window\.ResizeObserver === 'function'\) new window\.ResizeObserver\(fit\)\.observe\(input\);/);
});

/* 2.14.0 S2: hết chỗ trong ô thì gợi ý chuyển lên dòng nhãn, không ẩn. */
test('2.14.0 S2 gợi ý hết chỗ: ô 107px + "(2 lạng)" → vị trí "label" (không "hidden"); đủ chỗ → "inside"; không giá trị/ô chưa hiện → "hidden"', () => {
  const c = loadClient({ document: trackDoc({}), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  assert.equal(c.qtyHintPlacement(107 - 18, 0, 50, true), 'label', 'S2 ô hẹp 107px phải chuyển lên dòng nhãn');
  assert.equal(c.qtyHintPlacement(107, 9, 70, true), 'label');
  assert.equal(c.qtyHintPlacement(132, 9, 50, true), 'inside');
  assert.equal(c.qtyHintPlacement(225, 9, 70, true), 'inside');
  assert.equal(c.qtyHintPlacement(107, 9, 50, false), 'hidden');
  assert.equal(c.qtyHintPlacement(0, 9, 50, true), 'hidden');
});

test('2.14.0 S2 cấu trúc: fit có nhánh chuyển lên dòng nhãn (qty-hint--label), không còn nhánh ẩn vì hết chỗ; CSS sau quy tắc gốc', () => {
  const i = PAGE.indexOf('var fit = function(){');
  const fitSrc = PAGE.slice(i, PAGE.indexOf('var upd = function(){', i));
  assert.match(fitSrc, /qty-hint qty-hint--label/, 'S2 nhánh dòng nhãn');
  assert.doesNotMatch(fitSrc, /else \{\s*h\.hidden = true;/, 'S2 không còn ẩn-vì-hết-chỗ');
  assert.match(fitSrc, /place === 'hidden'/);
  const a = PAGE.indexOf('.qty-hint{position:absolute'), b = PAGE.indexOf('.qty-hint.qty-hint--label{');
  assert.ok(a > 0 && b > a, 'quy tắc label sau quy tắc gốc');
  assert.match(PAGE, /\.qty-hint\.qty-hint--label\{left:auto;right:0;top:0;/);
  assert.match(PAGE, /td\.c-qty\{position:relative\}/);
});

/* 2.14.0 M1: bề rộng ô đo bằng getBoundingClientRect (không dùng clientWidth: Edge/Chrome không gồm padding). */
test('2.14.0 M1 ô 132px (clientWidth 112 vì trừ padding) + gợi ý 50px → "inside" (padding-left 61px), không rơi vào dòng nhãn', () => {
  const doc = trackDoc({});
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  let wrap = null;
  const host = { classList: { add() {}, contains() { return false; } }, insertBefore(w) { wrap = w; return w; } };
  const input = { id: 'x', value: '1.25', parentNode: host, attrs: {}, l: {}, clientWidth: 112, style: {},
    getBoundingClientRect() { return { width: 132 }; },
    classList: { add() {}, remove() {} }, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(ev, f) { this.l[ev] = f; } };
  c.attachQtyHint(input, 'kg');
  const h = wrap.children[1];
  Object.defineProperty(h, 'offsetWidth', { value: 50, configurable: true });
  input.qtyHintRefresh();
  assert.equal(input.style.paddingLeft, '61px', 'M1 đủ chỗ trong ô 132px → inside');
  assert.doesNotMatch(String(h.className), /--label/);
  const i = PAGE.indexOf('var fit = function(){');
  assert.doesNotMatch(PAGE.slice(i, PAGE.indexOf('var upd = function(){', i)), /input\.clientWidth/, 'M1 fit không dùng clientWidth');
});

test('2.14.0 M2 rút gọn nội dung (không cắt "…"): luôn còn đơn vị', () => {
  const c = loadClient({ document: trackDoc({}), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  assert.equal(JSON.stringify(c.qtyHintCandidates('(1.234,5 kg)')), JSON.stringify(['(1.234,5 kg)', '1.234,5 kg', '1.234 kg', 'kg']));
  assert.equal(JSON.stringify(c.qtyHintCandidates('(2 l)')), JSON.stringify(['(2 l)', '2 l', 'l']));
  assert.equal(JSON.stringify(c.qtyHintCandidates('(50 g)')), JSON.stringify(['(50 g)', '50 g', 'g']));
  assert.doesNotMatch(PAGE.replace(/.sug__name{[^}]*}/, '').replace(/#remedyOpenName{[^}]*}/, '').replace(/html\.desktop :is\(\.inv td:first-child[^}]*}/, '').replace(/table\.inv tr\.is-row>td:nth-child\(1\)\{[^}]*}/, '').replace(/\/\* 2\.38\.16 \(điện thoại\)[\s\S]*?(?=\/\* 2\.38\.3: cửa sổ thấp)/, ''), /text-overflow:ellipsis/, 'M2 không còn ellipsis cho gợi ý đơn vị (chỉ .sug__name của khung gợi ý tên được cắt "…")');
  assert.match(PAGE, /.sug__name{[^}]*white-space:nowrap[^}]*}/, '2.17.8 gợi ý tên mỗi vị 1 dòng');
});

test('2.14.0 M4 điện thoại ẩn tiêu đề cột tờ ghi (.note>table>thead) trong khối ≤600px', () => {
  const k = PAGE.indexOf('.note>.note__list>table>thead{display:none}');
  assert.ok(k > 0);
  const m = PAGE.lastIndexOf('@media (max-width:600px){', k);
  const e = PAGE.indexOf('\n}\n', m);
  assert.ok(m > 0 && k < e, 'quy tắc nằm trong khối ≤600px');
});

test('2.14.0 gợi ý viết tắt "l": không còn chữ "lạng" trong gợi ý; fmtQty toàn app vẫn "lạng"', () => {
  const c = loadClient({ document: trackDoc({}), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  assert.equal(c.qtyHintText('0.2', 'kg'), '(2 l)');
  assert.equal(c.qtyHintText('150', 'g'), '(1,5 l)');
  assert.equal(c.qtyHintText('2', 'kg'), '(2 kg)');
  assert.equal(c.qtyHintText('0.05', 'kg'), '(50 g)');
  for (const v of ['0.2', '0.25', '150']) assert.doesNotMatch(c.qtyHintText(v, v === '150' ? 'g' : 'kg'), /lạng/);
  assert.ok(typeof c.fmtQty === 'function' ? c.fmtQty(0.2) === '2 lạng' : /return fmtNum\(lang\) \+ ' lạng'/.test(PAGE), 'fmtQty vẫn ghi lạng');
});

test('2.15.0 dòng đồng bộ #syncLineM bấm = Tải lại: chỉ gắn data-action ở màn hình chính; có đơn đang soạn thì hỏi trước (dirty đã lưu trên máy thì không), không thì tải lại ngay', () => {
  const mk = (extra) => {
    const btn = { setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; } };
    const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
      querySelector(s) { return s === '#syncLineM' ? btn : null; }, querySelectorAll() { return []; },
      createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {} };
    return { btn, doc, c: loadClient({ document: doc, ...extra }) };
  };
  /* trình duyệt thường: ẩn */
  let r = mk({ navigator: {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
  r.c.renderReloadBtn();
  assert.equal(r.btn['data-action'], undefined, 'trình duyệt thường chỉ là dòng trạng thái');
  /* iOS navigator.standalone */
  r = mk({ navigator: { standalone: true } });
  r.c.renderReloadBtn();
  assert.equal(r.btn['data-action'], 'reload-app', 'navigator.standalone phải bấm được');
  r = mk({ navigator: { standalone: true } }); r.doc.documentElement.classList.contains = (k) => k === 'desktop'; r.c.renderReloadBtn();
  assert.equal(r.btn['data-action'], undefined, 'desktop: không bấm tải lại ở dòng này');
  /* display-mode: standalone */
  r = mk({ navigator: {}, matchMedia: (q) => ({ matches: q.includes('display-mode: standalone'), addEventListener() {} }) });
  r.c.renderReloadBtn();
  assert.equal(r.btn['data-action'], 'reload-app', 'display-mode standalone phải bấm được');
  /* bấm: sạch → tải lại không hỏi */
  let reloads = 0, confirms = 0, answer = true;
  r = mk({ location: { href: 'x', reload() { reloads++; } }, confirm() { confirms++; return answer; } });
  r.c.setDirty(false); r.c.setRetailItems([]); r.c.setRemedyItems([]); r.c.setNhapList([]);
  r.c.reloadAppClick();
  assert.equal(reloads, 1); assert.equal(confirms, 0, 'không nháp thì không hỏi');
  /* AB: dirty (đã lưu trên máy, tự gửi khi có mạng) không hỏi; đơn đang soạn (chỉ trong bộ nhớ) thì hỏi, từ chối thì không tải lại */
  r.c.setDirty(true);
  r.c.reloadAppClick();
  assert.equal(confirms, 0, 'dirty: không hỏi'); assert.equal(reloads, 2); reloads = 1;
  answer = false; r.c.setQuotaNote('Bộ nhớ trình duyệt đầy'); r.c.reloadAppClick();
  assert.equal(confirms, 1, 'dirty mà lưu trên máy lỗi (quotaNote): vẫn hỏi'); assert.equal(reloads, 1); r.c.setQuotaNote(''); confirms = 0;
  answer = false;
  r.c.setDirty(false); r.c.setRetailItems([{ id: 1 }]);
  r.c.reloadAppClick();
  assert.equal(confirms, 1); assert.equal(reloads, 1, 'từ chối thì không tải lại');
  r.c.setRetailItems([]); r.c.setNhapList([{ id: 1 }]);
  r.c.reloadAppClick();
  assert.equal(confirms, 2); assert.equal(reloads, 1);
  answer = true;
  r.c.reloadAppClick();
  assert.equal(confirms, 3); assert.equal(reloads, 2, 'đồng ý thì tải lại');
  /* CSS + markup */
  assert.ok(!PAGE.includes('reloadBtn'), 'H.2: đã bỏ nút #reloadBtn');
  assert.ok(PAGE.includes("case 'reload-app': reloadAppClick()"));
});

/* 2.15.0 giao diện thanh tiêu đề: ô tìm cùng hàng tiêu đề, chữ rút gọn, bỏ ô sắp xếp kho, ô năm trong tiêu đề Thống kê, chú giải "[ô màu] Nhập số tiền", chân Thuốc chén gọn. */
test('2.15.0 placeholder rút gọn "Nhập tên" cho mọi ô tìm vị thuốc; aria-label đầy đủ còn nguyên', () => {
  assert.doesNotMatch(PAGE, /placeholder="(Nhập tên vị thuốc…|Tìm vị thuốc…)"/);
  for (const id of ['retailSearch', 'remedySearch', 'nhapSearch', 'invSearch', 'impSearch', 'expSearch']) {
    const m = PAGE.match(new RegExp('<input[^>]*id="' + id + '"[^>]*>'));
    assert.ok(m, 'thiếu ' + id);
    assert.match(m[0], /placeholder="Nhập tên"/, id + ' chưa rút gọn');
    assert.match(m[0], /aria-label="[^"]{8,}"/, id + ' mất aria-label');
  }
});

test('2.15.5 Thuốc chén: chỉ còn option "Đơn mới" (value rỗng) + đơn đã lưu; không còn __new__', () => {
  const opts = [];
  const sel = makeEl();
  sel.appendChild = o => { opts.push(o); return o; };
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#remedyPreset' ? sel : null; }, querySelectorAll() { return []; },
    createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, createTextNode(t) { return { textContent: String(t) }; },
    addEventListener() {}, removeEventListener() {} };
  const c = loadClient({ document: doc });
  c.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.renderPresetOptions();
  assert.deepEqual(opts.map(o => [o.value, o.textContent]), [['', 'Đơn mới']]);
});

test('2.15.0 Kho tồn: không còn ô #invSort; thiếu ô thì vẫn sắp theo bán chạy nhất (rồi theo tên)', () => {
  assert.doesNotMatch(PAGE, /id="invSort"|Bán chạy nhất \(nhiều/);
  const body = makeEl();
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#invBody' ? body : null; }, querySelectorAll() { return []; },
    createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, createTextNode(t) { return { textContent: String(t) }; },
    addEventListener() {}, removeEventListener() {} };
  const c = loadClient({ document: doc });
  c.setDb({
    products: [{ id: 'a', name: 'Atiso', stock: 9, costPrice: 1 }, { id: 'b', name: 'Bạch chỉ', stock: 5, costPrice: 1 }, { id: 'c', name: 'Cam thảo', stock: 7, costPrice: 1 }],
    transactions: [
      { id: 't1', date: c.todayISO(), type: 'BAN', productId: 'c', qty: 3, price: 1, total: 3 },
      { id: 't2', date: c.todayISO(), type: 'BAN', productId: 'b', qty: 1, price: 1, total: 1 }
    ], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.renderInventory();
  assert.deepEqual(body.children.map(tr => tr.children[0].textContent), ['Cam thảo', 'Bạch chỉ', 'Atiso']);
});

test('2.15.0 Thống kê: (2.37.0 bỏ #chartYear) chú giải tháng "[ô màu] Nhập số tiền" rồi "[ô màu] Bán số tiền"', () => {
  const sum = PAGE.match(/<summary class="card__head chart-head">[\s\S]*?<\/summary>/)[0];
  assert.ok(sum.includes('Thống kê'));
  assert.ok(!/id="chartYear"|\bchartYear\b|chart-year|autoChartYear|lastChartYear/.test(PAGE), '2.37.0: cụm ô Năm cũ đã xóa, 0 tham chiếu');
  assert.match(PAGE, /chart-chip--imp"[^>]*><i class="chart-chip__sw"><\/i><span class="chart-chip__k">Nhập<\/span><b class="chart-chip__v" id="chartImpVal">/);
  assert.match(PAGE, /chart-chip--exp"[^>]*><i class="chart-chip__sw"><\/i><span class="chart-chip__k">Bán<\/span><b class="chart-chip__v" id="chartExpVal">/);
  assert.ok(PAGE.indexOf('chart-chip--imp"') < PAGE.indexOf('chart-chip--exp"'));
});

test('2.15.0 thanh tiêu đề điện thoại: ô tìm/ô chọn đơn không chiếm cả hàng riêng (flex 100%)', () => {
  assert.doesNotMatch(PAGE, /\.card__bar-search\{order:3;flex:1 0 100%\}/);
  assert.doesNotMatch(PAGE, /#remedyBox \.card__bar-preset\{order:3;flex:1 0 100%\}/);
  assert.match(PAGE, /\.card__bar>\.inp\.card__bar-search\{order:1;flex:1 1 80px;min-width:0\}/);
  assert.match(PAGE, /#remedyBox \.card__bar-preset\{order:1;flex:1 1 90px;min-width:90px\}/);
});

test('2.15.0 chân Thuốc chén: Lưu đơn | Bán đơn một hàng không xuống dòng; Xóa đơn ở hàng phụ riêng; id/action/aria-label giữ', () => {
  assert.match(PAGE, /#remedyNote \.note__row--btns\{flex-wrap:nowrap;gap:6px\}/);
  const foot = PAGE.slice(PAGE.indexOf('<div class="note__row note__row--btns">'), PAGE.indexOf('id="nhapBox"'));
  assert.doesNotMatch(PAGE, /note__row--aux/, '2.17.2: không còn hàng phụ');
  const btns = foot;
  assert.match(btns, /^[\s\S]*?<button[^>]*data-action="del-preset" id="remedyDelPreset" hidden>[\s\S]*?data-action="save-preset"[\s\S]*?data-action="save-remedy"/, '3 nút cùng một hàng: Xóa đơn, Lưu/Sửa đơn, Bán đơn');
  assert.doesNotMatch(PAGE, /Cập nhật đơn \(/, '2.17.2: nhãn Sửa đơn không kèm tên');
  assert.match(PAGE, /lbl\.textContent = 'Sửa đơn';/);
  assert.doesNotMatch(PAGE.slice(PAGE.indexOf('<div class="note__foot">', PAGE.indexOf('id="remedyNote"')), PAGE.indexOf('id="nhapBox"')), /Tổng <b|id="remedyQty"/, '2.17.2: chân không còn dòng Tổng g / số vị');
  assert.match(PAGE, /<tfoot id="remedyNoteFoot" hidden><tr><td><\/td><td class="b">1 thang<\/td>[\s\S]*?id="remedyNoteTotal"/, '2.17.2: hàng tổng cuối bảng ghi');
  assert.match(btns, /data-action="save-preset" id="remedySavePreset"/);
  assert.match(btns, /data-action="save-remedy"/);
});

/* 2.15.0 (Removed): bỏ hẳn chức năng Gộp đơn thuốc lẻ cũ; dữ liệu cũ có oid/oname vẫn được đọc và hiển thị. */
test('2.15.0 Gộp đơn thuốc lẻ cũ đã bỏ: không còn #mergeBtn/#mergeDlg/merge-old/merge-do/close-merge và không còn hàm gộp', () => {
  assert.doesNotMatch(PAGE, /id="merge|data-action="(merge-old|merge-do|close-merge)"|mergeDo|openMerge|mergeCandidates|updateMergeBtn|closeMerge/);
  const c = loadClient({ document: { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(), querySelector() { return null; }, querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {} } });
  assert.equal(c.mergeDo, undefined);
});

test('2.15.0 dữ liệu cũ có oid/oname (đã gộp trước đây) vẫn qua sanitize và gom nhóm hiển thị với đúng tên đơn', () => {
  const raw = { products: [{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }], prescriptions: [], updatedAt: 0, moneyUnit: 'dong',
    transactions: [
      { id: 'a', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 100, total: 100, cost: 1, oid: 'OD1', oname: 'Đơn thuốc lẻ' },
      { id: 'b', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 100, total: 100, cost: 1, oid: 'OD1', oname: 'Đơn thuốc lẻ' }
    ] };
  const out = app.sanitize(raw);
  assert.ok(out.transactions.every(t => t.oid === 'OD1' && t.oname === 'Đơn thuốc lẻ'), 'sanitize làm mất oid/oname');
  app.setDb(out);
  const rows = app.historyData('exp', null).rows;
  const g = rows.filter(r => r.group);
  assert.equal(g.length, 1, 'hai dòng cùng oid phải gom một đơn');
  assert.equal(g[0].oname, 'Đơn thuốc lẻ');
});

/* 2.15.1: ràng buộc CSS (số đo thật ở trình duyệt nằm trong báo cáo; ở đây giữ quy tắc). */
test('2.15.1 Thuốc chén điện thoại: ô chọn đơn không hẹp hơn chữ "Đơn mới" (min-width >= 90px), ô ngày 118px (đủ dd/mm/yyyy 16px) ở <=400px', () => {
  const m = PAGE.match(/#remedyBox \.card__bar-preset\{order:1;flex:1 1 (\d+)px;min-width:(\d+)px\}/);
  assert.ok(m, 'thiếu quy tắc ô chọn đơn điện thoại');
  assert.ok(Number(m[2]) >= 90, 'min-width ô chọn đơn phải >= 90px');
  assert.ok(Number(m[1]) >= Number(m[2]), 'flex-basis không nhỏ hơn min-width');
  assert.match(PAGE, /@media \(max-width:400px\)\{[^@]*#remedyBox \.card__bar-date\{flex:0 0 118px\}/);
});

test('2.15.1 chú giải tháng cùng một hàng: chart-tip là hàng (row, wrap), không còn cột; chip <=12px ở <=400px', () => {
  assert.match(PAGE, /\.chart-tip\{flex-direction:row;flex-wrap:wrap;align-items:center;gap:4px 12px\}/);
  assert.ok(!/\.chart-tip\{flex-direction:column/.test(PAGE), 'không còn xếp cột');
  assert.match(PAGE, /@media \(max-width:400px\)\{[^@]*\.chart-chip\{font-size:12px;gap:4px\}/);
});

test('2.15.1 fmtMoneyInt (chú giải tháng): cắt phần lẻ nghìn, không làm tròn; fmtMoney nơi khác vẫn giữ số lẻ', () => {
  assert.equal(app.fmtMoneyInt(123456789), '123.456');
  assert.equal(app.fmtMoneyInt(123456999), '123.456', 'cắt, không làm tròn lên');
  assert.equal(app.fmtMoneyInt(400), '0');
  assert.equal(app.fmtMoneyInt(999), '0');
  assert.equal(app.fmtMoneyInt(1000), '1');
  assert.equal(app.fmtMoneyInt(0), '0');
  assert.equal(app.fmtMoneyInt(-1500), '-1');
  assert.equal(app.fmtMoneyInt(-400), '0', 'không hiện -0');
  assert.equal(app.fmtMoneyInt(1234567000), '1.234.567');
  assert.equal(app.fmtMoney(123456789), '123.456,789', 'fmtMoney không đổi');
  assert.equal(app.fmtMoney(400), '0,4');
});

/* 2.15.2: cắt phần lẻ CHỈ trong Thống kê; mục khác giữ cách hiển thị cũ. */
test('2.15.2 ngoài Thống kê: fmtMoney/fmtQty/fmtUnitPrice vẫn hiện số lẻ như 2.15.1', () => {
  assert.equal(app.fmtMoney(400), '0,4');
  assert.equal(app.fmtMoney(123456789), '123.456,789');
  assert.equal(app.fmtMoney(15088170), '15.088,17');
  assert.equal(app.fmtMoney(-2500), '-2,5');
  assert.equal(app.fmtQty(1.5), '1,5 kg');
  assert.equal(app.fmtQty(0.25), '2,5 lạng');
  assert.equal(app.fmtQty(0.005), '5 g');
  assert.equal(app.fmtUnitPrice(42600), '42,6/kg');
});

test('2.15.2 fmtQtyInt (Thống kê): chọn đơn vị theo giá trị thật rồi cắt lẻ, không làm tròn, không -0', () => {
  assert.equal(app.fmtQtyInt(0), '0g');
  assert.equal(app.fmtQtyInt(1.5), '1 kg');
  assert.equal(app.fmtQtyInt(97.999), '97 kg');
  assert.equal(app.fmtQtyInt(123456.789), '123.456 kg');
  assert.equal(app.fmtQtyInt(0.3), '3 lạng');
  assert.equal(app.fmtQtyInt(0.25), '2 lạng');
  assert.equal(app.fmtQtyInt(0.0045), '4 g');
  assert.equal(app.fmtQtyInt(0.0004), '0 g');
  assert.equal(app.fmtQtyInt(-1.5), '-1 kg');
  assert.ok(!app.fmtQtyInt(-0.0004).includes('-'), 'không hiện -0');
});

test('2.15.2 renderStats: mọi số tiền và tồn kg trong Thống kê hiện số tròn; dữ liệu và tính toán không đổi', () => {
  const els = {};
  const mk = () => ({ textContent: '', className: '', hidden: false });
  for (const id of ['statImport', 'statExport', 'statExportDay', 'statExportYear', 'statProfit', 'statProfitDay', 'statProfitYear', 'statStock']) els['#' + id] = mk();
  const doc = { readyState: 'loading', querySelector(s) { return els[s] || null; }, querySelectorAll() { return []; }, getElementById() { return null; }, createElement() { return mk(); }, addEventListener() {}, body: mk(), documentElement: mk() };
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {} });
  const iso = c.todayISO(); /* 2.41.12 S8-5: cùng đồng hồ với client */
  c.setDb({
    products: [{ id: 'p1', name: 'A', stock: 5.7, costPrice: 1000 }], prescriptions: [], updatedAt: 1, moneyUnit: 'dong',
    transactions: [
      { id: 'a', date: iso, type: 'NHAP', productId: 'p1', qty: 1, price: 123456789, total: 123456789 },
      { id: 'b', date: iso, type: 'BAN', productId: 'p1', qty: 1, price: 987654321, total: 987654321, cost: 400 }
    ]
  });
  c.renderStats();
  assert.equal(els['#statImport'].textContent, '123.456');
  assert.equal(els['#statExport'].textContent, '987.654');
  assert.equal(els['#statExportDay'].textContent, '987.654');
  assert.equal(els['#statExportYear'].textContent, '987.654');
  assert.ok(!/,/.test(els['#statProfit'].textContent + els['#statProfitDay'].textContent + els['#statProfitYear'].textContent + els['#statStock'].textContent), 'không còn dấu phẩy');
  assert.equal(els['#statStock'].textContent, '5 kg');
  assert.equal(c.fmtMoney(123456789), '123.456,789');
  assert.equal(c.kInput(123456789), '123456.789');
  assert.equal(c.kToDong(c.kInput(400)), 400);
  assert.equal(c.fmtKgExact(97.549), '97,549 kg', 'đối soát giữ số đầy đủ');
});

test('2.15.2 nguồn: chỉ renderStats và chú giải biểu đồ dùng hàm cắt; ô nhập/đối soát/xuất JSON không dùng', () => {
  const rs = PAGE.slice(PAGE.indexOf('function renderStats(){'), PAGE.indexOf('/* ================= PHÂN TRANG'));
  assert.ok(!/fmtMoney\(|fmtQty\(/.test(rs), 'renderStats không dùng hàm hiển thị đầy đủ');
  assert.ok(/fmtMoneyInt\(/.test(rs) && /fmtQtyInt\(/.test(rs));
  const rest = PAGE.replace(rs, '');
  const calls = (rest.match(/fmt(MoneyInt|QtyInt)\(/g) || []).length;
  assert.equal(calls, 2 + 3, 'ngoài renderStats: 2 định nghĩa + 3 lần ở chú giải biểu đồ (impTxt/expTxt/prfTxt)');
  assert.ok(!/\.value = [^;\n]*(fmtMoneyInt|fmtQtyInt|fmtMoney|fmtQty)\(/.test(PAGE), 'không đổ chuỗi hiển thị vào ô nhập');
  assert.ok(!/JSON\.stringify\([^)]*(fmtMoneyInt|fmtQtyInt)/.test(PAGE), 'xuất JSON không dùng hàm cắt');
  assert.ok(PAGE.includes("fmtKgExact(v){ return fmtNum(v) + ' kg'; }"), 'đối soát giữ đủ');
});

test('2.15.2 ô ngày Thuốc chén điện thoại: rộng 118px, đệm trái 6px (đủ dd/mm/yyyy cỡ 16px), thanh gọn đệm 10 khe 4', () => {
  assert.match(PAGE, /#remedyBox \.card__bar\{padding-left:10px;padding-right:10px;gap:4px\}/);
  assert.match(PAGE, /#remedyBox \.card__bar-date\{flex:0 0 118px\}/);
  assert.match(PAGE, /#remedyBox \.card__bar-date \.inp\{padding-left:6px;padding-right:6px\}/);
});


test('2.15.3 sau "+" focus quay về ô tìm (Thuốc chén và Bán lẻ); lỗi (thiếu số) thì ở ô số', () => {
  for (const kind of ['remedy', 'retail']) {
    let focused = '';
    const cls = kind === 'remedy' ? '.remedy-qty' : '.retail-qty';
    const qi = { value: '500', focus() { focused = 'qty'; }, select() {} };
    const mi = { value: '10', focus() { focused = 'money'; }, select() {} };
    const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === cls ? qi : (sel === '.retail-money' ? mi : null); } };
    const tb = { textContent: 'giu', querySelector(s) { return /data-pid/.test(s) ? row : null; }, appendChild() {}, children: [] };
    const els = {
      ['#' + kind + 'Body']: tb, ['#' + kind + 'Body tr[data-pid]']: row,
      ['#' + kind + 'Search']: { value: '', focus() { focused = 'search'; }, select() {}, setAttribute() {} },
      '#toast': makeEl(), '#toastMsg': makeEl()
    };
    const c = loadClient({ document: limitDoc(els) });
    c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1000, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
    (kind === 'remedy' ? c.addRemedyToNote : c.addRetailToNote)();
    assert.equal(focused, 'search', kind + ': focus phải về ô tìm sau "+"');
    qi.value = '0'; focused = '';
    (kind === 'remedy' ? c.addRemedyToNote : c.addRetailToNote)();
    assert.equal(focused, 'qty', kind + ': thiếu số thì ở ô số');
  }
});

test('2.15.3 nút "+" của dòng đang nhập có data-keep-focus (không làm ô số mất focus/bàn phím trước khi xử lý); CSS thanh fixed', () => {
  assert.ok(/data-action', isRetail \? 'note-add' : 'rnote-add'\);\s+b\.setAttribute\('data-keep-focus', ''\)/.test(PAGE), 'nút + Bán lẻ và Thuốc chén có data-keep-focus (2.37.0: một khối dùng chung)');
  assert.ok(!/note__foot,#remedyNote \.note__foot\{position:sticky/.test(PAGE), 'không còn sticky');
});

/* ===== 2.15.6 chế độ gọn khi nhập (điện thoại) ===== */
test('2.15.6 compactListHeight: tổng cao đúng 3 dòng cuối; <=3 dòng thì 0; bỏ dòng cao 0', () => {
  assert.equal(app.compactListHeight([50, 60, 70, 80, 90, 100], 3), 270);
  assert.equal(app.compactListHeight([50, 60, 70], 3), 0);
  assert.equal(app.compactListHeight([], 3), 0);
  assert.equal(app.compactListHeight([50, 0, 60, 70, 80, 90], 3), 240, 'dòng ẩn (cao 0) không tính');
  assert.equal(app.compactListHeight([40, 40, 40, 40, 40], 2), 80, 'đổi n');
  assert.equal(app.compactListHeight([40.2, 40, 40, 40.1], 3), Math.ceil(120.1));
  assert.equal(app.compactListHeight([10, 20, 30, 40]), 70, 'mặc định 2 dòng (COMPACT_ROWS)');
});
test('2.15.6 compactWanted: chỉ điện thoại và đang nhập', () => {
  assert.equal(app.compactWanted({ mobile: true, editing: true }), true);
  assert.equal(app.compactWanted({ mobile: true, editing: false }), false);
  assert.equal(app.compactWanted({ mobile: false, editing: true }), false);
  assert.equal(app.compactWanted(null), false);
});

function compactRig(nRows) {
  const timers = [];
  const cls = new Set();
  const heights = Array.from({ length: nRows }, (_, i) => 50 + i * 10);
  const rows = heights.map(h => ({ getBoundingClientRect() { return { height: h }; } }));
  const tb = { children: rows };
  const list = { style: { maxHeight: '' }, scrollTop: 0, scrollHeight: 999, querySelector: s => (s === 'tbody' ? tb : null) };
  const inBox = new Set();
  const box = { classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) }, contains: e => inBox.has(e) };
  const dom = { '#retailBox': box, '#retailNoteList': list };
  const doc = limitDoc(dom); doc.documentElement = { style: { setProperty() {} } };
  const c = loadClient({ document: doc, matchMedia: () => ({ matches: true }), innerHeight: 852,
    setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length; }, clearTimeout(id) { if (timers[id - 1]) timers[id - 1].dead = true; } });
  const inp = { tagName: 'INPUT', type: 'text' }; inBox.add(inp);
  const date = { tagName: 'INPUT', type: 'date' }; inBox.add(date);
  return { c, doc, box, list, cls, timers, inp, date, heights };
}
test('2.15.6 gọn bật khi đang nhập trong thẻ: max-height = 2 dòng cuối, cuộn xuống cuối; ô ngày không bật', () => {
  const k = compactRig(9);
  k.doc.activeElement = k.date; k.c.compactSync(false);
  assert.equal(k.cls.has('kb-compact'), false, 'ô ngày không bật gọn');
  k.doc.activeElement = k.inp; k.c.compactSync(false);
  assert.equal(k.cls.has('kb-compact'), true);
  const h = k.heights.slice(-2).reduce((a, b) => a + b, 0);
  assert.equal(k.list.style.maxHeight, h + 'px');
  assert.equal(k.list.scrollTop, 999, 'cuộn tới cuối');
});
test('2.15.6 gọn tắt trễ 250ms khi blur; chuyển ô trong thẻ (focus lại) thì giữ; ít dòng thì không giới hạn', () => {
  const k = compactRig(9);
  k.doc.activeElement = k.inp; k.c.compactSync(false);
  k.doc.activeElement = null; k.c.compactSync(false);
  assert.equal(k.cls.has('kb-compact'), true, 'chưa tắt ngay');
  assert.equal(k.timers.at(-1).ms, 250);
  k.doc.activeElement = k.inp; k.c.compactSync(false);
  k.timers.forEach(t => { if (!t.dead) t.fn(); });
  assert.equal(k.cls.has('kb-compact'), true, 'focus lại trong thẻ: giữ gọn');
  k.doc.activeElement = null; k.c.compactSync(false);
  k.timers.forEach(t => { if (!t.dead) t.fn(); });
  assert.equal(k.cls.has('kb-compact'), false, 'blur hẳn: bỏ gọn');
  assert.equal(k.list.style.maxHeight, '', 'hiện đủ dòng');
  const few = compactRig(2);
  few.doc.activeElement = few.inp; few.c.compactSync(false);
  assert.equal(few.list.style.maxHeight, '', 'chỉ 2 dòng: không giới hạn');
});
test('2.15.6 thêm dòng bằng "+" (compactSync(true)) đo lại và cuộn cuối', () => {
  const k = compactRig(9);
  k.doc.activeElement = k.inp; k.c.compactSync(false);
  k.list.scrollTop = 0;
  k.c.compactSync(true);
  assert.equal(k.list.scrollTop, 999);
  assert.ok(/refocusSearch[\s\S]{0,400}compactSync\(true\)/.test(PAGE), 'refocusSearch phải gọi compactSync(true)');
  assert.match(PAGE, /var COMPACT_ROWS = 2;/);
});

/* ===== 2.15.10 khóa cuộn trang khi nhập (body fixed) ===== */
function lockRig(opts = {}) {
  const timers = [], docL = {}, winL = {}, vvL = {}, boxL = {}, mm = { v: true };
  const st = { abs: opts.abs ?? 700, y: opts.y ?? 500, to: [], focusArgs: [] };
  const vv = { height: 695, offsetTop: opts.vvTop || 0, offsetLeft: 0, addEventListener(t, fn) { (vvL[t] ||= []).push(fn); } };
  const mkCls = () => { const s = new Set(); return { s, add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c), toggle() {} }; };
  const rows = [50, 60, 70, 80, 90, 100].map(h => ({ getBoundingClientRect() { return { height: h }; } }));
  const list = { style: { maxHeight: '' }, scrollTop: 0, scrollHeight: 999, querySelector: s => (s === 'tbody' ? { children: rows } : null), getBoundingClientRect() { return { top: st.abs - st.y + 101 }; } };
  const inBox = new Set(), bcls = mkCls();
  const box = { id: 'retailBox', classList: bcls, contains: e => inBox.has(e), getBoundingClientRect() { return { top: st.abs - st.y }; }, querySelector: sel => (sel === '.note__pending' && opts.pend > 0 ? { getBoundingClientRect() { return { height: opts.pend }; } } : null), addEventListener(t, fn) { (boxL[t] ||= []).push(fn); } };
  const input = { tagName: 'INPUT', type: 'text', closest: () => box, focus(o) { st.focusArgs.push(o); }, select() {}, setAttribute() {}, value: '' };
  inBox.add(input);
  const logoL = {}, logo = { addEventListener(t, fn) { (logoL[t] ||= []).push(fn); } };
  const els = { '#retailBox': box, '#retailNoteList': list, '#retailSearch': input, '#brandLogo': logo };
  const doc = limitDoc(els); doc.activeElement = input; doc.visibilityState = 'visible';
  doc.body = { style: {}, classList: mkCls(), children: [], appendChild() {} };
  doc.documentElement = { style: {}, classList: mkCls(), children: [], appendChild(ch) { this.children.push(ch); return ch; } };
  doc.addEventListener = (t, fn, o) => { (docL[t] ||= []).push({ fn, o }); };
  const c = loadClient({ ...(opts.nav ? { navigator: opts.nav } : {}), ...(opts.ls ? { localStorage: opts.ls } : {}), document: doc, innerHeight: 695, innerWidth: 393, get pageYOffset() { return st.y; }, visualViewport: vv,
    matchMedia: (q) => ({ matches: /display-mode/.test(q) ? !!opts.standalone : mm.v }), addEventListener(t, fn) { (winL[t] ||= []).push(fn); },
    scrollTo(x, y) { st.to.push(y); st.y = y; }, location: { search: opts.search || '', reload() { st.reloads = (st.reloads || 0) + 1; } },
    setTimeout(fn, ms) { timers.push({ fn, ms, dead: false }); return timers.length; }, clearTimeout(id) { if (timers[id - 1]) timers[id - 1].dead = true; } });
  const fire = () => { const t = timers.splice(0); t.forEach(x => { if (!x.dead) x.fn(); }); };
  const lock = () => { doc.activeElement = input; c.compactSync(false); };
  return { c, doc, box, list, input, st, vv, vvL, winL, boxL, docL, mm, timers, fire, lock, body: doc.body, html: doc.documentElement, els, bcls, logoL };
}

test('2.15.10 ngân sách chiều cao: compactAvail/compactFitHeight thuần (vv.height thật 357, không 459/379)', () => {
  assert.equal(app.compactAvail(357, 101, 0), 357 - 16 - 101, '2.15.18: dòng nhập trống (sau "+", đang gõ tên): KHÔNG chừa 104, tờ ghi giữ đủ 2 dòng');
  assert.ok(app.compactAvail(357, 101, 0) >= 2 * 41, '2.15.18: ví dụ iPhone: chỗ còn >= 2 dòng 41px khi ô tìm đang focus');
  assert.equal(app.compactAvail(357, 101, 60), 357 - 16 - 101 - 104, 'dòng nhập có thật nhưng thấp hơn 104: lấy ước lượng 104');
  assert.equal(app.compactAvail(357, 101, 130), 357 - 16 - 101 - 130, 'đo thật lớn hơn ước lượng: dùng đo thật');
  assert.ok(Number.isNaN(app.compactAvail(0, 101, 0)), 'vv không rõ: NaN');
  assert.equal(app.compactFitHeight([60, 70, 80, 90], 2, 200), 170, 'đủ chỗ: 2 dòng');
  assert.equal(app.compactFitHeight([60, 70, 80, 90], 2, 150), 90, 'không đủ 2: giảm còn 1 dòng');
  assert.equal(app.compactFitHeight([60, 70, 80, 90], 2, 80.7), 80, '1 dòng vẫn không vừa: cắt đúng chỗ còn');
  assert.equal(app.compactFitHeight([60, 70], 2, 200), 0, 'ít dòng và vừa: không giới hạn');
  assert.equal(app.compactFitHeight([60, 70], 2, 100), 70, 'ít dòng nhưng không vừa: còn 1 dòng');
  assert.equal(app.compactFitHeight([60, 70, 80, 90], 2, NaN), 170, 'avail không rõ: n dòng như cũ');
  assert.equal(app.compactFitHeight([40], 2, 50, 70), 50, 'ít dòng: cao tự nhiên 70 (gồm tiêu đề bảng) không vừa 50: cắt đúng chỗ còn');
  assert.equal(app.compactFitHeight([40], 2, 80, 70), 0, 'cao tự nhiên 70 vừa 80: không giới hạn');
});
test('2.15.10 compactFit theo vv thật: bàn phím mở (vv 357) rút danh sách còn 1 dòng, dòng nhập không vượt đáy vv - 8; vv resize đo lại', () => {
  const k = lockRig({ pend: 104 }); k.c.initFootBars();
  k.lock();
  assert.equal(k.list.style.maxHeight, '190px', 'chưa bàn phím (vv 695): 2 dòng cuối 90+100');
  k.vv.height = 357; k.vvL.resize.forEach(fn => fn());
  assert.equal(k.list.style.maxHeight, '100px', 'vv 357: avail 136 < 190 nên còn 1 dòng');
  assert.ok(8 + 101 + 100 + 104 <= 357 - 8, 'đáy dòng nhập <= vv.height - 8');
  k.vv.height = 695; k.vvL.resize.forEach(fn => fn());
  assert.equal(k.list.style.maxHeight, '190px', 'bàn phím hạ: lại 2 dòng');
  assert.equal(k.st.to.length, 0);
});

test('2.15.18 sau "+" / đang gõ tên (dòng nhập trống, cao 0): vv 357 vẫn giữ đủ 2 dòng; dòng nhập xuất hiện (104) thì rút còn 1; "+" xong lại 2', () => {
  const k = lockRig(); k.c.initFootBars();
  k.lock();
  k.vv.height = 357; k.vvL.resize.forEach(fn => fn());
  assert.equal(k.list.style.maxHeight, '190px', 'dòng nhập trống: 2 dòng cuối (90+100) vừa 357-16-101=240');
  const k2 = lockRig({ pend: 104 }); k2.c.initFootBars(); k2.lock();
  k2.vv.height = 357; k2.vvL.resize.forEach(fn => fn());
  assert.equal(k2.list.style.maxHeight, '100px', 'có dòng nhập 104: còn 1 dòng');
});

test('2.15.18 CSS: dòng nhập thẳng cột dòng ghi (cột STT 26 + đệm 5 + gap 10 = 41, STT giữa); khi gọn ẩn thead trong danh sách', () => {
  assert.ok(/#remedyBox\.kb-compact #remedyNote:has\(#remedyBody tr\[data-pid\]\)>\.note__list>table>thead[^{]*\{display:none\}/.test(PAGE));
});

test('2.15.10 sau "+" (refocusSearch): preventScroll, top bất biến, không cuộn trang', () => {
  const k = lockRig(); k.lock();
  k.st.abs += 50;
  k.c.refocusSearch('#retailSearch', 'retail');
  assert.ok(k.st.focusArgs.length >= 1 && k.st.focusArgs.every(a => a && a.preventScroll === true), 'focus preventScroll');
  assert.equal(k.st.to.length, 0);
});

test('2.38.11 nguồn: không scrollBy/scrollIntoView; window.scrollTo chỉ trong afterSaveDone; không còn khóa cuộn kb-lock; preventScroll còn', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  assert.ok(!/scrollBy\(|scrollIntoView/.test(PAGE), 'không scrollBy/scrollIntoView');
  assert.equal([...PAGE.matchAll(/window\.scrollTo\(/g)].length, 1, 'đúng một window.scrollTo');
  assert.match(fnBody('afterSaveDone'), /window\.scrollTo\(0, 0\)/);
  assert.ok(!/(^|[^.\w])scrollTo\(/.test(PAGE), 'không scrollTo trần');
  assert.ok(!/kb-lock|kbLock|kbUnlock|kbSavedY|kbLastY|kbRelease|kbTrackY/.test(PAGE), 'không còn khóa cuộn trang (ẩn .top, body fixed)');
  assert.ok(!/placeScrollDelta|kbSafeDelta|kbPadFixed|kbVisBottom|kbPlaceNow|kbOnFocus|kbUserStop|kbPlacedBox|kbSafeUsed|ENTRY_ROW_H|PLACE_GAP|KB_BAR|--kb-pad|kbMovedAt|kbSchedule|keepVisibleDelta|kbUserAt|searchScrollDelta|kbPadPx|keepPendingVisible/.test(PAGE), 'không còn mã định vị cũ');
  assert.match(PAGE, /doc\.addEventListener\('focusin', function\(\)\{ compactSync\(false\); \}\);/);
  for (const n of ['commitRetailRow', 'commitRemedyRow', 'addRetailToNote', 'addRemedyToNote', 'refocusSearch', 'pickSuggest']) {
    assert.ok(!/\.focus\(\)/.test(fnBody(n)), n + ' không được gọi .focus() trần');
  }
  assert.match(fnBody('focusNS'), /e\.focus\(\{ preventScroll: true \}\)/);
  assert.match(fnBody('refocusSearch'), /focusNS\(s\)/);
  assert.ok(!/afterSaveDone|scrollTo/.test(fnBody('refocusSearch')), 'refocusSearch không đụng cuộn');
  assert.match(PAGE, /body\{margin:0;[^}]*padding-bottom:48px;/);
});

test('2.38.11 Bán lẻ/Thuốc chén/Nhập hàng/Lưu đơn: afterSaveDone chạy ĐÚNG MỘT LẦN, sau commit() thành công, không ở đường lỗi', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  for (const n of ['saveRetail', 'saveRemedy', 'saveNhap', 'savePreset']) {
    const b = fnBody(n);
    assert.equal(b.split('afterSaveDone()').length - 1, 1, n + ': đúng một lần');
    assert.ok(b.lastIndexOf('commit(') < b.indexOf('afterSaveDone()'), n + ': sau commit');
    assert.ok(!/return;\s*afterSaveDone/.test(b), n + ': không ngay sau đường thoát lỗi');
  }
});

test('2.38.11 afterSaveDone: điện thoại blur ô đang gõ + cuộn về 0; desktop không đổi gì', () => {
  const k = lockRig(); let blurred = 0; k.input.blur = () => { blurred++; };
  k.doc.activeElement = k.input; k.st.y = 640;
  k.c.afterSaveDone();
  assert.equal(blurred, 1); assert.deepEqual(k.st.to, [0]);
  const d = lockRig(); d.mm.v = false; let b2 = 0; d.input.blur = () => { b2++; }; d.doc.activeElement = d.input;
  d.c.afterSaveDone();
  assert.equal(b2, 0); assert.equal(d.st.to.length, 0);
});

test('2.38.11 nhập trong Bán lẻ không còn khóa trang: không body fixed, không class kb-lock (.top không bị ẩn), không scrollTo', () => {
  const k = lockRig(); k.c.initFootBars(); k.lock(); k.c.compactSync(true);
  assert.ok(k.bcls.s.has('kb-compact'), 'vẫn gọn danh sách');
  assert.equal(k.body.style.position, undefined); assert.equal(k.body.style.top, undefined);
  assert.equal(k.html.classList.s.size, 0); assert.equal(k.body.classList.s.size, 0);
  assert.equal(k.st.to.length, 0);
});

test('2.15.10 focusNS: truyền preventScroll; trình duyệt cũ ném lỗi thì focus thường', () => {
  const calls = [];
  app.focusNS({ focus(o) { calls.push(o); } });
  assert.equal(calls.length, 1); assert.equal(calls[0].preventScroll, true);
  let plain = 0;
  app.focusNS({ focus(o) { if (o) throw new Error('old'); plain++; } });
  assert.equal(plain, 1);
  app.focusNS(null);
});

test('2.15.10 ?kbdebug=1: dòng gỡ lỗi gắn vào <html>, có vvH/vvTop/ih/compact và lý do; không bật thì không tạo DOM', () => {
  const k = lockRig({ search: '?kbdebug=1' });
  const made = [];
  k.doc.createElement = () => { const e = makeEl(); made.push(e); return e; };
  const q = k.doc.querySelector; k.doc.querySelector = (s) => (s === '#kbDbg' ? made[0] || null : q(s));
  k.c.initFootBars();
  assert.equal(made.length, 1); assert.equal(k.html.children[0], made[0], 'trong <html>');
  assert.equal(k.body.children.length, 0);
  assert.match(made[0].textContent, /vvH 695 vvTop 0 ih 695 compact 0 vv-top 0 y \d+ \| mo-trang/);
  k.lock(); k.vvL.resize.forEach(fn => fn());
  assert.match(made[0].textContent, /compact 1/);
  assert.match(made[0].style.cssText, /position:fixed/);
  const off = lockRig(); off.c.initFootBars();
  assert.equal(off.html.children.length, 0, 'không bật thì không tạo');
});

test('2.15.11 ?kbdebug=1: dòng 2 ghi 3 sự kiện vv gần nhất (nguồn pointerdown/focusin/next/vv)', () => {
  const k = lockRig({ search: '?kbdebug=1' });
  const made = [];
  k.doc.createElement = () => { const e = makeEl(); made.push(e); return e; };
  const q = k.doc.querySelector; k.doc.querySelector = (s) => (s === '#kbDbg' ? made[0] || null : q(s));
  k.c.initFootBars(); k.lock();
  const line2 = () => made[0].textContent.split('\n')[1];
  k.docL.touchstart.filter(l => l.fn.name === 'kbTouch')[0].fn({});
  assert.match(line2(), /pointerdown\)/);
  k.docL.focusin.map(l => l.fn).forEach(fn => fn());
  assert.match(line2(), /focusin\)/);
  k.vv.offsetTop = 134; k.vvL.scroll.forEach(fn => fn());
  assert.match(line2(), /vvTop 0→134 \(\+\d+ms, vv\)/);
  for (let i = 0; i < 3; i++) { k.vv.offsetTop = 10 * (i + 1); k.vvL.scroll.forEach(fn => fn()); }
  assert.equal(line2().split('  ').length, 3, 'chỉ giữ 3 sự kiện');
  const n = lockRig({ search: '?kbdebug=1' }); const nm = [];
  n.doc.createElement = () => { const e = makeEl(); nm.push(e); return e; };
  const nq = n.doc.querySelector; n.doc.querySelector = (s) => (s === '#kbDbg' ? nm[0] || null : nq(s));
  n.c.initFootBars(); n.docL.focusin.map(l => l.fn).forEach(fn => fn());
  assert.match(nm[0].textContent.split('\n')[1], /next\)/, 'focus không do chạm = Trước/Sau');
});
test('2.15.11 không bật kbdebug: vv không tạo DOM hay ghi sự kiện, không nghe chạm', () => {
  const k = lockRig(); k.c.initFootBars(); k.lock();
  assert.ok(!(k.docL.touchstart || []).some(l => l.fn.name === 'kbTouch'));
  k.vv.offsetTop = 50; k.vvL.scroll.forEach(fn => fn());
  assert.equal(k.html.children.length, 0);
});
test('2.38.18 kbdebug chỉ bật bằng ?kbdebug=1 hoặc chạm logo 5 lần ≤ 2 s (trong phiên); localStorage không có tác dụng; chạm 1 lần không làm gì', () => {
  const ls = { getItem: () => '1', setItem() {}, removeItem() {} };
  const off = lockRig({ ls }); off.c.initFootBars();
  assert.equal(off.html.children.length, 0, 'cờ localStorage không bật gỡ lỗi');
  assert.ok(!/localStorage\.getItem\('kbdebug'\)/.test(PAGE));
  assert.ok(lockRig({ search: '?kbdebug=1' }).c.initFootBars, 'khởi tạo với ?kbdebug=1 vẫn chạy');
  const hit = (ts) => { const taps = []; let r = false; for (const t of ts) r = app.logoTapsHit(taps, t); return r; };
  assert.equal(hit([0]), false, '1 lần: không làm gì');
  assert.equal(hit([0, 100, 200, 300]), false, '4 lần');
  assert.equal(hit([0, 100, 200, 300, 400]), true, '5 lần');
  assert.equal(hit([0, 500, 1000, 1500, 2000]), true, 'đúng 2000ms');
  assert.equal(hit([0, 500, 1000, 1500, 2001]), false, 'quá 2 s');
  assert.equal(hit([0, 1000, 2000, 3000, 4000]), false, 'rải đều');
  const taps = [0, 1, 2, 3].map(x => x); assert.equal(app.logoTapsHit(taps, 4), true); assert.equal(taps.length, 0, 'dãy xóa sau khi bật');
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  assert.match(fnBody('brandTap'), /logoTapsHit\(logoTaps, Date\.now\(\)\)\) kbDebugOn\(/);
  assert.ok(!/localStorage[^;]*kbdebug/i.test(fnBody('kbDebugOn')), 'không lưu');
  assert.ok(fnBody('kbDebugOn').includes("doc.addEventListener('input'"), 'ghi sự kiện input');
  assert.ok(!PAGE.includes('brandDevicesClick') && !PAGE.includes("location.href = '/auth/devices'; })") , 'logo không còn vào Thiết bị');
});
test('2.38.18 N.3b: gõ số không dựng lại tờ ghi (Bán lẻ, Thuốc chén); Thiết bị dựng cả điện thoại', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  const i0 = PAGE.indexOf("body.addEventListener('input', function(e){"); const seg = PAGE.slice(i0, i0 + 400);
  assert.ok(!/renderNote\(\)/.test(seg), 'input Bán lẻ không renderNote');
  assert.ok(!/renderRemedyNote/.test(fnBody('calcRemedyTyping')));
  assert.equal([...PAGE.matchAll(/addEventListener\('input', calcRemedyTyping\)/g)].length, 2);
  assert.ok(PAGE.includes("if (e.target.classList.contains('remedy-qty')) calcRemedyTyping();"));
  assert.ok(PAGE.includes('bb.appendChild(w); bakSeg(); return;'), 'điện thoại dựng viên Sao lưu | Thiết bị');
});

/* ===== 2.15.9 gợi ý tên: gõ trọn một từ (mọi thiết bị), khung tối đa 3 mục ===== */
test('2.15.9 wholeWordMatch: bốn ví dụ người dùng + tiền tố không hiện', () => {
  const w = app.wholeWordMatch;
  assert.equal(w('Cam Thảo', 'cam'), true);
  assert.equal(w('Đỗ Trọng', 'do'), true);
  assert.equal(w('Ích Trí Nhân', 'tri'), true, 'từ giữa');
  assert.equal(w('Kê Huyết Đằng', 'dang'), true, 'từ cuối');
  assert.equal(w('Cam Thảo', 'ca'), false, 'ca chưa trọn từ');
  assert.equal(w('Đỗ Trọng', 'd'), false);
  assert.equal(w('Ích Trí Nhân', 'tr'), false);
});
test('2.15.9 wholeWordMatch: dấu/đ/hoa-thường, nhiều từ liên tiếp, rỗng, thứ tự', () => {
  const w = app.wholeWordMatch;
  assert.equal(w('Cam Thảo', 'CAM THAO'), true);
  assert.equal(w('Cam Thảo', 'cam thao'), true);
  assert.equal(w('Cam Thảo', 'cam th'), false, 'th chưa trọn từ');
  assert.equal(w('Cam Thảo', 'thao cam'), false, 'sai thứ tự');
  assert.equal(w('Kê Huyết Đằng', 'huyet dang'), true, 'liên tiếp giữa-cuối');
  assert.equal(w('Kê Huyết Đằng', 'ke dang'), false, 'không liên tiếp');
  assert.equal(w('Đỗ Trọng', 'ĐỖ'), true, 'Đ hoa + dấu');
  assert.equal(w('Đỗ Trọng', 'đo'), true);
  assert.equal(w('Cam Thảo', ''), false);
  assert.equal(w('Cam Thảo', '   '), false);
  assert.equal(w('Cam', 'cam thao'), false, 'chữ gõ dài hơn tên');
  assert.equal(w('Cam  Thảo', 'cam'), true, 'nhiều khoảng trắng');
});
test('2.15.9 hộp gợi ý Bán lẻ/Thuốc chén/Nhập hàng dùng luật trọn từ ở MỌI cỡ màn hình; ô lọc Kho tồn/Lịch sử đổi sang cùng luật từ 2.27.0', () => {
  for (const mobile of [true, false]) {
    const c = loadClient({ matchMedia: () => ({ matches: mobile }) });
    c.setDb({ products: [{ id: '1', name: 'Cam Thảo' }, { id: '2', name: 'Đỗ Trọng' }, { id: '3', name: 'Ích Trí Nhân' }, { id: '4', name: 'Kê Huyết Đằng' }, { id: '5', name: 'Camphor' }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
    for (const key of ['retail', 'remedy', 'nhap']) {
      assert.equal(c.sugWhole(key), true, key + ' mobile=' + mobile);
      const ids = (q) => c.matchProducts(q, c.sugWhole(key)).map(p => p.id);
      assert.deepEqual(ids('cam'), ['1'], 'cam -> Cam Thảo (không Camphor)');
      assert.deepEqual(ids('do'), ['2']);
      assert.deepEqual(ids('tri'), ['3']);
      assert.deepEqual(ids('dang'), ['4']);
      assert.deepEqual(ids('ca'), [], 'ca không hiện');
      assert.equal(ids('').length, 5, 'rỗng: như cũ');
    }
    for (const key of ['inv', 'imph']) {
      assert.equal(c.sugWhole(key), false, 'sugWhole chỉ còn quyết định bố cục (2.27.0)');
      assert.deepEqual(c.matchProducts('ca', c.sugWhole(key)).map(p => p.id), [], '2.27.0: gợi ý Kho tồn/Lịch sử cũng trọn chữ');
    }
  }
  assert.ok(!/function sugWhole\(key\)\{[^}]*kbMobile/.test(PAGE), 'sugWhole không phụ thuộc cỡ màn hình');
});
test('2.15.9 sugListMaxHeight: cao đúng 3 mục + đệm; <=3 mục thì không giới hạn; áp dụng mọi cỡ màn hình', () => {
  assert.equal(app.sugListMaxHeight([37, 37, 37, 37, 37], 3, 10), 121);
  assert.equal(app.sugListMaxHeight([37.5, 37.5, 40, 50], 3, 10), 125);
  assert.equal(app.sugListMaxHeight([37, 37, 37], 3, 10), 0);
  assert.equal(app.sugListMaxHeight([], 3, 10), 0);
  assert.equal(app.sugListMaxHeight([0, 40, 40, 40, 40], 3, 0), 120, 'bỏ chiều cao 0');
  const body = PAGE.slice(PAGE.indexOf('function openSuggest('), PAGE.indexOf('function dupOrderRow'));
  assert.match(body, /sugListMaxHeight\(hs, SUG_ROWS, 10\)/);
  assert.match(body, /if \(sugWhole\(key\)( && !isDesk\(\))?\)/);
  assert.match(body, /list\.style\.maxHeight = mh \? mh \+ 'px' : '';/, 'áp max-height 3 mục vào khung');
  assert.ok(!/kbMobile/.test(body), 'không riêng điện thoại');
  assert.match(PAGE, /var SUG_ROWS = 3;/);
});
test('2.15.9 sugReveal cuộn mục vào tầm nhìn trong khung gợi ý', () => {
  const list = { scrollTop: 0, clientHeight: 111 };
  app.sugReveal(list, { offsetTop: 148, offsetHeight: 37 });
  assert.equal(list.scrollTop, 74, 'mục dưới: đáy khớp');
  app.sugReveal(list, { offsetTop: 0, offsetHeight: 37 });
  assert.equal(list.scrollTop, 0, 'mục trên: đỉnh khớp');
  app.sugReveal(list, { offsetTop: 10, offsetHeight: 37 });
  assert.equal(list.scrollTop, 0, 'đã trong tầm nhìn');
});

function smoothRig(reduce) {
  const k = compactRig(9);
  const calls = [];
  k.list.scrollTo = (o) => { calls.push(o); };
  const c = loadClient({ document: k.doc, matchMedia: (q) => ({ matches: /reduced-motion/.test(q) ? !!reduce : true }), innerHeight: 852,
    setTimeout() { return 0; }, clearTimeout() {} });
  return { k, c, calls };
}
test('2.15.8 guồng nước: vào gọn lần đầu nhảy thẳng; "+" khi đã gọn cuộn mượt xuống cuối; reduced-motion thì auto', () => {
  const { k, c, calls } = smoothRig(false);
  k.doc.activeElement = k.inp; c.compactSync(false);
  assert.equal(calls.length, 0, 'lần đầu không animation');
  assert.equal(k.list.scrollTop, 999);
  c.compactSync(true);
  assert.equal(calls.length, 1); assert.equal(calls[0].top, 999); assert.equal(calls[0].behavior, 'smooth');
  const r = smoothRig(true);
  r.k.doc.activeElement = r.k.inp; r.c.compactSync(false); r.c.compactSync(true);
  assert.equal(r.calls.length, 1); assert.equal(r.calls[0].behavior, 'auto', 'prefers-reduced-motion: auto');
  assert.ok(PAGE.includes('list.scrollTop = list.scrollHeight; }, 450);'), 'lưới an toàn 450ms');
});
test('2.15.8 CSS: mặt nạ mờ mép trên chỉ khi .kb-compact', () => {
  assert.match(PAGE, /\.kb-compact \.note__list\{overflow-y:auto;-webkit-mask-image:linear-gradient\(to bottom,transparent 0,black 12px\);mask-image:linear-gradient\(to bottom,transparent 0,black 12px\)\}/);
});

test('2.15.8 tab máy tính có icon: 8 nút mỗi nút 1 svg aria-hidden trỏ tới symbol có thật, cùng icon tiêu đề thẻ; điện thoại ẩn icon; id/data-tab giữ nguyên', () => {
  const nav = PAGE.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0];
  const btns = [...nav.matchAll(/<button [^>]*>[\s\S]*?<\/button>/g)].map(m => m[0]);
  assert.equal(btns.length, 8);
  const want = { retailBox: 'receipt', remedyBox: 'mortar', nhapBox: 'cart', invBox: 'warehouse', impBox: 'inbox', expBox: 'outbox', chartBox: 'chart-col', backupBox: 'drive' };
  for (const b of btns) {
    const id = b.match(/data-tab="(\w+)"/)[1];
    assert.equal((b.match(/<svg /g) || []).length, 1, id + ': đúng 1 icon');
    /* 2.15.13: mọi icon tab cùng một class/biến màu (không còn txt-*) */
    assert.match(b, /<svg class="ico tab__ic" aria-hidden="true"><use href="#i-([\w-]+)"\/><\/svg>/, id + ': icon tab không mang class màu riêng');
    const sym = b.match(/<use href="#(i-[\w-]+)"/)[1];
    assert.equal(sym, 'i-' + want[id], id + ': icon theo tiêu đề thẻ');
    assert.ok(PAGE.includes('<symbol id="' + sym + '"'), id + ': symbol ' + sym + ' phải tồn tại');
    assert.match(b, /role="tab"/); assert.match(b, /aria-selected="false"/);
  }
  assert.match(PAGE, /\.tab__ic\{color:var\(--tab-ico\);/, 'mọi icon tab dùng một biến màu --tab-ico');
  assert.equal((PAGE.match(/--tab-ico:#/g) || []).length, 1, '--tab-ico khai báo đúng 1 lần (2.17.0: một theme sáng)');
  assert.equal(PAGE.match(/--tab-ico:(#\w+)/)[1], PAGE.match(/:root\{[\s\S]*?--green-text:(#\w+)/)[1], 'sáng: --tab-ico = màu icon Bán lẻ');
  assert.match(PAGE, /\.tab\.is-active \.tab__ic\{background:var\(--brand-soft\);box-shadow:0 0 0 3px var\(--brand-soft\)\}/, 'tab đang chọn: icon xanh trên chip --brand-soft');
});

test('2.15.19 pushState 5xx và lỗi mạng KHÔNG hiện toast "Chưa lưu được:" (chỉ huy hiệu); trả false, không phải "bị từ chối"', async () => {
  const run = async (kind) => {
    const { doc } = toastDoc(false);
    const writes = [];
    const mEl = doc.querySelector('#toastMsg');
    Object.defineProperty(mEl, 'textContent', { get() { return writes[writes.length - 1] || ''; }, set(v) { writes.push(v); } });
    const fetchStub = kind === 'net'
      ? async () => { throw new TypeError('Failed to fetch'); }
      : async () => ({ status: kind, json: async () => ({ success: false, error: 'Lỗi máy chủ ' + kind }) });
    const client = loadClient({ document: doc, fetch: fetchStub, setTimeout() { return 0; }, clearTimeout() {} });
    client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
    client.setBase(1);
    const ok = await client.pushState(false, false);
    return { ok, writes, rejected: client.isSyncRejected(), failShown: client.isSyncErrorShown() };
  };
  for (const kind of [500, 502, 503, 'net']) {
    const r = await run(kind);
    assert.equal(r.ok, false, String(kind));
    assert.equal(r.writes.filter(t => /Chưa lưu được:/.test(t)).length, 0, 'không toast kiểu từ chối cho ' + kind);
    assert.equal(r.rejected, false, 'không phải bị máy chủ từ chối: ' + kind);
  }
  // đối chứng: 400 vẫn toast đúng một lần
  const r400 = await run(400);
  assert.equal(r400.writes.filter(t => /Chưa lưu được:/.test(t)).length, 1);
});
test('2.15.19 savePreset: đơn mới trùng tên (khác hoa/thường), bấm Hủy ở confirm → không đổi gì: không đơn thứ hai, không commit/toast, không dirty, không chọn đơn, tên và nội dung đơn cũ nguyên', () => {
  for (const typed of ['đơn cũ', 'ĐƠN CŨ', '  đƠn   cŨ  ']) {
    const r = runSave({ name: typed, ok: false });
    assert.equal(r.st.confirms.length, 1);
    assert.equal(r.rx.length, 1, 'không tạo đơn thứ hai');
    assert.equal(r.rx[0].id, 'RX1'); assert.equal(r.rx[0].name, 'Đơn Cũ'); assert.equal(r.rx[0].items[0].grams, 1);
    assert.equal(r.rx[0].updatedAt, undefined, 'đơn cũ không bị đóng dấu cập nhật');
    assert.equal(r.c.getDb().updatedAt, 1, 'không commit');
    assert.equal(r.c.isDirty(), false, 'không đánh dấu chưa lưu');
    assert.equal(r.els['#remedyPreset'].value, '', 'không tự chọn đơn');
    assert.ok(!r.els['#toastMsg'].textContent, 'không toast');
  }
});

/* ------------------------------------------------------------------ */
/* 2.15.20: BUG-01 delOrder cộng dồn, BUG-02 openOrder, BUG-03 saveLocal */
/* ------------------------------------------------------------------ */

test('2.15.20 delOrder: đơn NHAP hai dòng cùng sản phẩm cộng dồn khi kiểm tồn âm', () => {
  const mk = stock => {
    const dom = limitStock();
    const txs = [
      { id: 'n1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 8, price: 1000, total: 8000, ts: 1, oid: 'IM1' },
      { id: 'n2', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 8, price: 1000, total: 8000, ts: 2, oid: 'IM1' }
    ];
    return limitClient(dom, [{ id: 'p1', name: 'A', stock, costPrice: 1000 }], txs);
  };
  const a = mk(10);
  a.delOrder('IM1');
  assert.equal(a.getDb().products[0].stock, 10, 'tồn 10 < 16: không được xóa');
  assert.equal(a.getDb().transactions.length, 2, 'đơn vẫn còn');
  const b = mk(16);
  b.delOrder('IM1');
  assert.equal(b.getDb().products[0].stock, 0);
  assert.equal(b.getDb().transactions.length, 0);
});

test('2.15.20 openOrder: oid không còn giao dịch thì không mở hộp, không đổi orderCur', () => {
  const dom = limitStock();
  dom.set('orderDlg', '');
  let opened = 0;
  const d = dom.document.querySelector('#orderDlg');
  d.showModal = () => { opened++; };
  const c = limitClient(dom, [], [{ id: 'n1', type: 'NHAP', productId: 'p1', qty: 1, oid: 'IM1', ts: 1, date: '2026-11-01' }]);
  c.setOrderCur(null);
  c.openOrder('KHONG_CO');
  assert.equal(opened, 0);
  assert.equal(c.getOrderCur(), null);
  assert.match(toastText(dom), /Đơn không còn tồn tại/);
});

function saveLocalRun(failKey, dirty){
  const writes = [];
  const localStorage = {
    getItem() { return null; },
    setItem(k, v) {
      if (failKey && writes.length === 0 && !writes.failed) { writes.failed = true; const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
      writes.push([k, String(v)]);
    },
    removeItem() {}, clear() {}
  };
  const client = loadClient({ localStorage });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setDirty(dirty);
  client.setBase(77);
  client.saveLocal();
  return { writes, client };
}

test('2.15.20 saveLocal: KEY lỗi + dirty → DIRTY=1, KHÔNG ghi BASE (giữ base cũ)', () => {
  const { writes, client } = saveLocalRun(true, true);
  assert.equal(writes.length, 1, 'chỉ ghi DIRTY_KEY');
  assert.equal(writes[0][1], '1');
  assert.ok(!writes.some(w => w[1] === '77'), 'không được ghi base mới');
  assert.match(client.getQuotaNote(), /Bộ nhớ trình duyệt đầy/);
});

test('2.15.20 saveLocal: KEY lỗi + dirty=false → không ghi DIRTY/BASE', () => {
  const { writes } = saveLocalRun(true, false);
  assert.equal(writes.length, 0);
});

test('2.15.20 saveLocal: KEY ok → ghi cả DIRTY và BASE', () => {
  const { writes } = saveLocalRun(false, true);
  assert.equal(writes.length, 3);
  assert.equal(writes[1][1], '1');
  assert.equal(writes[2][1], '77');
});

/* ===== 2.15.21 (vòng 18, nhóm A) ===== */
test('2.15.21 A1 scheduleSyncRetry: đang bận nhập thì KHÔNG nhân đôi bước chờ; gửi thật mới nhân đôi', async () => {
  const dom = limitStock();
  const timers = [];
  const c = loadClient({
    document: dom.document,
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout() {},
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) })
  });
  c.setDb(A_DB([{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }]));
  c.setBase(1); c.setDirty(true);
  const d0 = c.getSyncRetryDelay();
  dom.document.activeElement = { tagName: 'INPUT' };
  c.scheduleSyncRetry();
  timers[0]();
  assert.equal(c.getSyncRetryDelay(), d0, 'bận nhập: chưa thử gửi nên không giãn');
  dom.document.activeElement = null;
  timers[1]();
  assert.equal(c.getSyncRetryDelay(), d0 * 2, 'gửi thật: nhân đôi');
});

test('2.15.21 A2 delOrder: đơn nhập làm tồn âm báo lỗi trước, KHÔNG hỏi confirm; hợp lệ thì hỏi 1 lần', () => {
  const dom = limitStock();
  let asked = 0;
  const c = loadClient({ document: dom.document, confirm: () => { asked++; return false; },
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  const nhap = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 5, price: 1000, total: 5000, ts: 2000, oid: 'OD1' };
  c.setDb(A_DB([{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1000 }], [nhap]));
  c.setBase(1);
  c.delOrder('OD1');
  assert.equal(asked, 0, 'tồn âm: không hỏi');
  assert.match(toastText(dom), /Không thể xóa/);
  c.getDb().products[0].stock = 5;
  c.delOrder('OD1');
  assert.equal(asked, 1, 'hợp lệ: hỏi đúng 1 lần');
});

test('2.15.21 A3 saveTxEdit: lỗi số lượng focus ô SL, lỗi giá focus ô giá', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  const q = dom.document.querySelector('#txEditQty'), p = dom.document.querySelector('#txEditPrice');
  let f = '';
  q.focus = () => { f = 'qty'; }; p.focus = () => { f = 'price'; };
  dom.set('txEditQty', '10000000'); dom.set('txEditPrice', '200');
  c.saveTxEdit();
  assert.equal(f, 'qty');
  f = '';
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '10000000000');
  c.saveTxEdit();
  assert.equal(f, 'price');
});

test('2.15.21 A4 historyData: đơn ghi lùi ngày xếp theo ngày; "gần nhất" = hàng đầu bảng', () => {
  const c = loadClient({ Date: fakeClock(2026, 10, 13, 12), setTimeout() { return 0; }, clearTimeout() {} });
  c.setDb(A_DB([{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }], [
    { id: 'x', date: '2026-11-10', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 1, ts: 2000 },
    { id: 'y', date: '2026-11-11', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 1, ts: 1000 }
  ]));
  const d = c.historyData('exp', null);
  assert.equal(d.rows[0].tx.id, 'y');
  assert.equal(d.rows[1].tx.id, 'x');
  assert.equal(d.latestDate, '2026-11-11');
  assert.equal(d.latestTs, 1000);
});

test('2.15.21 A5 latestImportMap: nhập ghi lùi ngày không thắng nhập ngày mới hơn (khớp lastImport)', () => {
  const c = loadClient({ Date: fakeClock(2026, 10, 13, 12), setTimeout() { return 0; }, clearTimeout() {} });
  c.setDb(A_DB([{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }], [
    { id: 'a', date: '2026-11-10', type: 'NHAP', productId: 'p1', qty: 1, price: 120000, total: 120000, ts: 2000 },
    { id: 'b', date: '2026-11-11', type: 'NHAP', productId: 'p1', qty: 1, price: 135000, total: 135000, ts: 1000 }
  ]));
  assert.equal(c.latestImportMap()['p1'], 135000);
});

/* ===== 2.15.21 B8: hai khối kiểm âm đã xóa (checkLimits chặn trước) ===== */
test('2.15.21 B8 commitRetailRow: thành tiền âm bị chặn, thông báo "Tiền không được âm", con trỏ ở ô thành tiền', () => {
  const qEl = { value: '1' }, mEl = { value: '-5' };
  const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === '.retail-qty' ? qEl : sel === '.retail-money' ? mEl : { value: '0' }; } };
  const ids = { '#retailBody': { querySelector() { return row; } }, '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(ids);
  doc.track(qEl); doc.track(mEl);
  doc.activeElement = mEl;
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  assert.equal(c.commitRetailRow(), false);
  assert.equal(ids['#toastMsg'].textContent, 'Tiền không được âm');
  assert.equal(c.getRetailItems().length, 0);
  assert.equal(doc.activeElement, mEl);
});

test('2.15.21 B8 saveTxEdit: đơn giá âm bị chặn, "Tiền không được âm", db không đổi, con trỏ ở ô giá', () => {
  const dom = limitStock();
  const tx = { id: 'n1', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000 };
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 200000 }], [tx]);
  c.openTxEdit('n1');
  let f = '';
  dom.document.querySelector('#txEditPrice').focus = () => { f = 'price'; };
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '-5');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(toastText(dom), 'Tiền không được âm');
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.equal(f, 'price');
});

/* ===== 2.16.0 PWA ===== */
test('2.16.0 PWA: head có manifest/apple-touch-icon/meta; đăng ký sw.js bọc try/catch và chỉ khi có serviceWorker', async () => {
  const { PAGE } = await import('../src/page.js');
  assert.match(PAGE, /<link rel="manifest" href="\/manifest\.webmanifest">/);
  assert.match(PAGE, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png\?v=\d+\.\d+\.\d+">/);
  assert.match(PAGE, /<meta name="apple-mobile-web-app-capable" content="yes">/);
  assert.match(PAGE, /name="apple-mobile-web-app-title"/);
  assert.match(PAGE, /name="apple-mobile-web-app-status-bar-style"/);
  assert.match(PAGE, /try \{ if \('serviceWorker' in navigator\) navigator\.serviceWorker\.register\('\/sw\.js'\)/);
});
test('2.16.0 PWA: manifest JSON hợp lệ; sw.js không cache, không nhắc /api; icon là PNG đúng cỡ', async () => {
  const { MANIFEST, SW_JS, mountPwa } = await import('../pwa.js');
  const m = JSON.parse(MANIFEST);
  assert.equal(m.name, 'Quản Lý Kho'); assert.equal(m.short_name, 'Kho'); assert.equal(m.scope, '/');
  assert.equal(m.background_color, '#142844');
  assert.ok(!/\/api|caches\.|respondWith/.test(SW_JS));
  const routes = {};
  mountPwa({ get(p, h) { routes[p] = h; } });
  const want = { '/icon-192.png': 192, '/icon-512.png': 512, '/apple-touch-icon.png': 180, '/icon-maskable-192.png': 192, '/icon-maskable-512.png': 512 };
  for (const [p, n] of Object.entries(want)) {
    const out = {}; const res = { set(h) { out.h = h; return res; }, type(x) { out.type = x; return res; }, send(b) { out.body = b; } };
    routes[p]({}, res);
    assert.equal(out.type, 'image/png', p); assert.equal(out.h, 'Cache-Control');
    assert.equal(out.body.subarray(1, 4).toString(), 'PNG', p);
    assert.equal(out.body.readUInt32BE(16), n, p + ' rộng'); assert.equal(out.body.readUInt32BE(20), n, p + ' cao');
  }
  for (const p of ['/favicon.ico', '/favicon.svg']) assert.ok(routes[p], p);
  for (const n of [192, 512]) {
    assert.ok(m.icons.some(i => i.src.split('?')[0] === '/icon-' + n + '.png' && i.purpose === 'any' && i.sizes === n + 'x' + n), 'any ' + n);
    assert.ok(m.icons.some(i => i.src.split('?')[0] === '/icon-maskable-' + n + '.png' && i.purpose === 'maskable'), 'maskable ' + n);
  }
  assert.match(PAGE, /<link id="favicon" rel="icon" type="image\/svg\+xml" href="\/favicon\.svg\?v=\d+\.\d+\.\d+">/);
});

/* 2.17.4: inRange cùng luật với isNonNegNumber ở server.js (chỉ number hữu hạn hoặc chuỗi số thập phân). */
test('2.17.4 inRange qua checkLimits/sanitize: boolean, chuỗi rỗng, khoảng trắng, null, mảng, 0x10 bị từ chối; số và chuỗi số được nhận', () => {
  const c = loadClient({ setTimeout() { return 0; }, clearTimeout() {} });
  for (const v of [true, false, '', ' ', null, [], [5], '0x10', 'abc', NaN, Infinity]) {
    assert.ok(c.checkLimits('q', v), 'phải từ chối ' + JSON.stringify(v));
    const out = c.sanitize({ products: [{ id: 'p1', name: 'A', stock: v, costPrice: 1 }], transactions: [], prescriptions: [], moneyUnit: 'dong' });
    assert.equal(out.products.length, 0, 'sanitize phải bỏ stock=' + JSON.stringify(v));
  }
  for (const v of [0, 5, '5', '5.5', ' 7 ', 1e6]) {
    assert.equal(c.checkLimits('q', v), null, 'phải nhận ' + JSON.stringify(v));
    const out = c.sanitize({ products: [{ id: 'p1', name: 'A', stock: v, costPrice: 1 }], transactions: [], prescriptions: [], moneyUnit: 'dong' });
    assert.equal(out.products.length, 1, 'sanitize phải giữ stock=' + JSON.stringify(v));
  }
});

/* 2.17.5: hàng Tổng (tfoot) nằm trong .note__pending không được làm dòng nhập trống bị coi là có dòng (compactAvail trừ ENTRY_BLOCK_H). */
test('2.17.5 pendEntryH: chỉ có tfoot (dòng nhập trống) = 0; có dòng nhập thì trừ đúng chiều cao tfoot', () => {
  const c = loadClient({ setTimeout() { return 0; }, clearTimeout() {} });
  const mkPend = (total, tfootH) => ({ getBoundingClientRect: () => ({ height: total }), querySelector: sel => (sel === 'tfoot' && tfootH != null ? { getBoundingClientRect: () => ({ height: tfootH }) } : null) });
  assert.equal(c.pendEntryH(mkPend(40, 40)), 0, 'chỉ tfoot -> 0');
  assert.equal(c.pendEntryH(mkPend(0, 0)), 0, 'tfoot ẩn, dòng nhập ẩn');
  assert.equal(c.pendEntryH(mkPend(100, 40)), 60, 'dòng nhập 60 + tfoot 40');
  assert.equal(c.pendEntryH(mkPend(60, null)), 60, 'không có tfoot');
  assert.equal(c.pendEntryH(null), 0);
});

/* 2.17.5: server từ chối thiếu moneyUnit, nên thân PUT của client phải luôn mang moneyUnit: 'dong'. */
test('2.17.5 pushState: thân PUT có moneyUnit "dong"', async () => {
  let sentBody = null;
  const fetchStub = async (url, opts) => { if (opts && opts.method === 'PUT') sentBody = opts.body; return { json: async () => ({ success: true, updatedAt: 9 }) }; };
  const client = loadClient({ fetch: fetchStub });
  client.setDb(client.sanitize({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 }));
  client.setBase(1);
  assert.equal(await client.pushState(false, false), true);
  assert.equal(JSON.parse(sentBody).moneyUnit, 'dong');
});

/* W1: bán lẻ thành tiền trống/0 bị chặn; giá bán <= giá nhập gần nhất thì hỏi confirm */
function w1Client(qty, money, confirmFn, withImport = true) {
  const mk = v => ({ value: v, focus() {}, select() {} });
  const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === '.retail-qty' ? mk(qty) : sel === '.retail-money' ? mk(money) : mk('0'); } };
  const tb = { textContent: 'giu', children: [], querySelector(s) { return s === 'tr[data-pid]' ? row : null; }, appendChild() {} };
  const els = { '#retailBody': tb, '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els), confirm: confirmFn,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  const transactions = withImport ? [{ id: 'T1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 5, price: 100000, total: 500000 }] : [];
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 100000 }], transactions, prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  return c;
}
test('W1 saveRetail: amount=0 không tạo giao dịch, tồn không đổi', () => {
  const dom = limitStock();
  const c = limitClient(dom, [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 1 }]);
  c.setRetailItems([{ pid: 'p1', kg: 1, amount: 0 }]);
  const before = JSON.stringify(c.getDb());
  c.saveRetail();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.match(toastText(dom), /thành tiền lớn hơn 0/);
});
test('W1 commitRetailRow: ô tiền trống hoặc 0 không thêm dòng', () => {
  for (const v of ['', '0']) {
    const c = w1Client('1', v, () => true);
    assert.equal(c.commitRetailRow(), false);
    assert.equal(c.getRetailItems().length, 0);
  }
});
test('W1 commitRetailRow: giá bán <= giá nhập gần nhất thì hỏi confirm', () => {
  let asked = 0;
  let c = w1Client('1', '100', () => { asked++; return false; });
  assert.equal(c.commitRetailRow(), false);
  assert.equal(asked, 1);
  assert.equal(c.getRetailItems().length, 0);
  asked = 0;
  c = w1Client('1', '100', () => { asked++; return true; });
  assert.equal(c.commitRetailRow(), true);
  assert.equal(asked, 1);
  assert.equal(c.getRetailItems().length, 1);
  asked = 0;
  c = w1Client('1', '101', () => { asked++; return false; });
  assert.equal(c.commitRetailRow(), true);
  assert.equal(asked, 0);
  c = w1Client('1', '50', () => { asked++; return false; }, false);
  assert.equal(c.commitRetailRow(), true);
  assert.equal(asked, 0);
});

/* W1b: noteSave / commitRetailRow / saveTxEdit(BAN) chặn thành tiền 0 và hỏi khi giá <= giá nhập */
function w1bClient(dom, confirmFn, tx = []) {
  const c = loadClient({ document: dom.document, confirm: confirmFn,
    fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  const imp = { id: 'T1', date: '2026-11-01', type: 'NHAP', productId: 'p1', qty: 5, price: 100000, total: 500000, ts: 1 };
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 5, costPrice: 100000 }], transactions: [imp].concat(tx), prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  return c;
}
test('W1b noteSave: thành tiền 0 hoặc 0.0004 bị chặn; giá <= nhập hỏi confirm', () => {
  for (const v of ['0', '0.0004']) {
    const dom = limitStock();
    const c = w1bClient(dom, () => true);
    c.setRetailItems([{ pid: 'p1', kg: 1, amount: 150000 }]);
    c.setNoteEditIdx(0);
    dom.set('noteEditQty', '1'); dom.set('noteEditMoney', v);
    c.noteSave();
    assert.equal(c.getRetailItems()[0].amount, 150000);
    assert.match(toastText(dom), /thành tiền lớn hơn 0/);
  }
  let asked = 0;
  let dom = limitStock();
  let c = w1bClient(dom, () => { asked++; return false; });
  c.setRetailItems([{ pid: 'p1', kg: 1, amount: 150000 }]);
  c.setNoteEditIdx(0);
  dom.set('noteEditQty', '1'); dom.set('noteEditMoney', '100');
  c.noteSave();
  assert.equal(asked, 1);
  assert.equal(c.getRetailItems()[0].amount, 150000);
  dom = limitStock();
  c = w1bClient(dom, () => { asked++; return true; });
  c.setRetailItems([{ pid: 'p1', kg: 1, amount: 150000 }]);
  c.setNoteEditIdx(0);
  dom.set('noteEditQty', '1'); dom.set('noteEditMoney', '100');
  c.noteSave();
  assert.equal(c.getRetailItems()[0].amount, 100000);
});
test('W1b commitRetailRow: ô tiền 0.0004 (ra 0 đồng) bị chặn', () => {
  const c = w1Client('1', '0.0004', () => true);
  assert.equal(c.commitRetailRow(), false);
  assert.equal(c.getRetailItems().length, 0);
});
test('W1b saveTxEdit BAN lẻ: giá 0 bị chặn; giá <= nhập hỏi confirm; NHAP giá 0 vẫn lưu', () => {
  const ban = { id: 'b1', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 150000, total: 150000, cost: 100000, ts: 2 };
  let dom = limitStock();
  let c = w1bClient(dom, () => true, [ban]);
  c.openTxEdit('b1');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '0');
  const before = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(JSON.stringify(c.getDb()), before);
  assert.match(toastText(dom), /thành tiền lớn hơn 0/);
  let asked = 0;
  dom = limitStock();
  c = w1bClient(dom, () => { asked++; return false; }, [ban]);
  c.openTxEdit('b1');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '100');
  const b2 = JSON.stringify(c.getDb());
  c.saveTxEdit();
  assert.equal(asked, 1);
  assert.equal(JSON.stringify(c.getDb()), b2);
  dom = limitStock();
  c = w1bClient(dom, () => true, [ban]);
  c.openTxEdit('b1');
  dom.set('txEditQty', '1'); dom.set('txEditPrice', '120');
  c.saveTxEdit();
  assert.equal(c.getDb().transactions.find(t => t.id === 'b1').price, 120000);
  dom = limitStock();
  c = w1bClient(dom, () => true);
  c.openTxEdit('T1');
  dom.set('txEditQty', '5'); dom.set('txEditPrice', '0');
  c.saveTxEdit();
  assert.equal(c.getDb().transactions.find(t => t.id === 'T1').price, 0);
});

test('W5 tsFromId: id cũ 13 số, id uid() base36, id rác', () => {
  const c = limitClient(limitStock(), []);
  assert.equal(c.tsFromId('TX_1793519408528_x'), 1793519408528);
  const ms = parseInt('mw77m3ci', 36);
  assert.ok(ms > 946684800000 && ms < 4102444800000);
  assert.equal(c.tsFromId('TX_mw77m3ci8nn9e'), ms);
  assert.equal(c.tsFromId('OD_mw77m3ci8nn9e'), ms);
  const t0 = Date.now(), id = c.uid('TX');
  assert.ok(Math.abs(c.tsFromId(id) - t0) < 5000, 'id sinh bằng uid thật phải ra mốc gần Date.now()');
  ['', null, 'abc', 'TX_zzz', 'TX_00000000x', 'n_a', 'TX_12345'].forEach(x => assert.equal(c.tsFromId(x), 0, String(x)));
});

test('W5 txStamp/lastImport: hai giao dịch cùng ngày thiếu ts xếp theo mốc từ id', () => {
  const dom = limitStock();
  const a = 'NH_' + (1790000000000).toString(36) + 'aaaaa', b = 'NH_' + (1790000100000).toString(36) + 'bbbbb';
  /* b nằm TRƯỚC a trong mảng: nếu chỉ theo date+index thì a thắng; theo id thì b mới hơn */
  const txs = [
    { id: b, date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 200000, total: 200000 },
    { id: a, date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 1, price: 150000, total: 150000 }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 2, costPrice: 1 }], txs);
  assert.equal(c.txStamp(txs[0]), 1790000100000);
  assert.ok(c.txStamp(txs[0]) > c.txStamp(txs[1]));
  const l = c.lastImport('p1');
  assert.equal(l.id, b);
  assert.equal(l.price, 200000);
  assert.equal(l.hasTime, true);
});

test('W6 downloadBackup: click ném lỗi thì không đóng dấu, trả false; thành công thì đóng dấu + lời báo mới', () => {
  const mk = (clickFn) => {
    const toastEl = makeEl(), msgEl = makeEl();
    const localStorage = { m: new Map(), getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }, setItem(k, v) { this.m.set(k, String(v)); }, removeItem() {} };
    const document = {
      readyState: 'loading', documentElement: makeEl(), body: makeEl(),
      querySelector(s) { return s === '#toast' ? toastEl : s === '#toastMsg' ? msgEl : null; },
      querySelectorAll() { return []; },
      createElement() { const e = makeEl(); e.click = clickFn; return e; },
      addEventListener() {}, removeEventListener() {}
    };
    const c = loadClient({ Blob: class {}, document, localStorage });
    c.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
    return { c, msgEl, localStorage };
  };
  const bad = mk(() => { throw new Error('blocked'); });
  assert.equal(bad.c.downloadBackup(true), false);
  assert.equal(bad.localStorage.m.size, 0);
  assert.equal(bad.msgEl.textContent, 'Không tạo được bản sao lưu');
  const ok = mk(() => {});
  assert.equal(ok.c.downloadBackup(true), true);
  assert.equal(ok.localStorage.m.size, 1);
  assert.equal(ok.msgEl.textContent, 'Đã tạo file sao lưu');
});

test('W6 restoreFromFile: 5 MB không bị từ chối ở client, > 48 MB bị từ chối', () => {
  const run = (size) => {
    let reads = 0;
    const c = loadClient({ FileReader: class { readAsText() { reads++; } } });
    c.restoreFromFile({ size });
    return reads;
  };
  assert.equal(run(5 * 1024 * 1024), 1);
  assert.equal(run(48 * 1024 * 1024), 1);
  assert.equal(run(48 * 1024 * 1024 + 1), 0);
});

test('W4b: header nhanh nhưng json() treo thì sau 15 s bị AbortError, pushing/GET nhả', async () => {
  const mk = (timers) => {
    const hangBody = (opts) => ({ status: 200, json: () => new Promise((res, rej) => {
      opts.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; rej(e); });
    }) });
    return loadClient({
      fetch: async (url, opts = {}) => hangBody(opts),
      setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length - 1; },
      clearTimeout(id) { if (timers[id]) timers[id].cleared = true; }
    });
  };
  const timers = [];
  const client = mk(timers);
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1);
  client.setDirty(true);
  const p = client.pushState(false, false);
  await new Promise(r => setImmediate(r));
  const t = timers.find(x => x.ms === 15000);
  assert.ok(t && !t.cleared, 'timer phải còn chạy khi thân chưa đọc xong');
  assert.equal(client.isPushing(), true);
  t.fn();
  assert.equal(await p, false);
  assert.equal(client.isPushing(), false);
  const t2 = [];
  const c2 = mk(t2);
  const g = c2.pullState(false);
  await new Promise(r => setImmediate(r));
  assert.ok(t2[0] && !t2[0].cleared);
  t2[0].fn();
  assert.equal(await g, false);
});

test('W5b tsFromId: khoảng 2025-2035 cả hai nhánh, id 13 số không gạch dưới', () => {
  const c = limitClient(limitStock(), []);
  assert.equal(c.tsFromId('OD_hoadon01'), 0);
  assert.equal(c.tsFromId('TX_nguyenvan'), 0);
  assert.equal(c.tsFromId('TX1731500000000'), 0);
  assert.equal(c.tsFromId('TX1793519408528'), 1793519408528);
  assert.equal(c.tsFromId('1793519408528'), 1793519408528);
  assert.equal(c.tsFromId('TX_1000000000000_x'), 0);
  assert.equal(c.tsFromId('TX_' + parseInt('00000001', 36).toString(36).padStart(8, '0') + 'x'), 0);
});

test('W6b restoreFromFile: JSON gọn > 32 MB bị từ chối trước xác nhận; thụt lề nhiều nhưng gọn < 32 MB vẫn qua', () => {
  const mkData = (n, pad) => ({ products: Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'Vi ' + i + ' ' + pad, stock: 1, costPrice: 1000 })), transactions: [], prescriptions: [], moneyUnit: 'dong' });
  const run = (text) => {
    let asked = 0;
    class FR { readAsText() { this.result = text; this.onload(); } }
    const c = loadClient({ FileReader: FR, confirm: () => { asked++; return false; } });
    c.restoreFromFile({ size: text.length });
    return asked;
  };
  const big = mkData(230000, 'x'.repeat(120));
  assert.ok(JSON.stringify(big).length > 32 * 1024 * 1024);
  assert.equal(run(JSON.stringify(big)), 0);
  const small = mkData(3000, 'x');
  const txt = JSON.stringify(small, null, 8);
  assert.ok(txt.length > 400 * 1024 && JSON.stringify(small).length < 32 * 1024 * 1024);
  assert.equal(run(txt), 1);
});

test('2.38.22 đã bỏ kính: không html.glass, --blur/--blurb/--glass-bar/--glass-dark, công tắc .glsw, khóa kho_glass_v2, ?glass=; backdrop-filter chỉ còn none', () => {
  assert.ok(!/html\.glass|--blurb?|--glass-(bar|dark)|glsw|kho_glass|[?&]glass=|classList\.add\('glass'\)|Hiệu ứng kính/.test(PAGE.replace(/\/\*[\s\S]*?\*\//g, '')), 'không còn mã kính');
  for (const m of PAGE.matchAll(/backdrop-filter:([^;}]*)/g)) assert.equal(m[1].trim(), 'none', 'backdrop-filter chỉ còn none: ' + m[1]);
  assert.ok(!/blur\(\d/.test(PAGE), 'không blur() cứng');
  for (const ls of [{}, { kho_glass_v2: '1' }, { glass: '1' }]) assert.ok(!runHead({ ls }).cls.has('glass'), 'phần đầu trang không thêm lớp glass ' + JSON.stringify(ls));
});

test('2.20.0 chế độ html.desktop: CSS chỉ dưới html.desktop, ≤8 KB, ≤6 backdrop, bảng/hộp thoại đục; JS nhớ ?desktop=1/0', () => {
  const a = PAGE.indexOf('/* 2.23.0 chế độ desktop'), b = PAGE.indexOf('@media (prefers-reduced-motion:reduce){\n*,*::before', a);
  assert.ok(a > 0 && b > a);
  const block = PAGE.slice(a, b).split('html:is(.desktop,.pt)').join('html.desktop'); // 2.20.13: selector dùng chung desktop + điện thoại
  const rules = block.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter(l => l.trim());
  assert.ok(rules.length >= 7 && rules.every(l => l.startsWith('html.desktop') || l.startsWith('html.glass:is(.desktop,.pt)')), 'mọi quy tắc phải bắt đầu bằng html.desktop (hoặc html.glass)');
  assert.ok(Buffer.byteLength(block) <= 20736, 'CSS desktop ≤ 20 KB');
  assert.ok(!/feDisplacementMap/.test(PAGE));
  assert.ok(block.includes('html.desktop .dlg__card{background:var(--bt);border:1px solid rgba(255,255,255,.14)}'), 'hộp thoại đục, bảng cùng độ trong với thẻ');
  assert.ok(block.includes('.card:not(.dlg__card)') && block.split(String.fromCharCode(10)).filter(x => x.includes('.note') && !x.includes(' .btn')).every(x => (x.startsWith('html.desktop .note') || x.startsWith('html.desktop :is(#retailNote') || x.startsWith('html.desktop :is(#retailBox,#remedyBox,#nhapBox) .note') || x.startsWith('html.desktop :is(.card__bar') || x.startsWith('html.desktop[data-bg]') || x.startsWith('html.desktop .dlg__card') || x.startsWith('html.desktop :is(.pager') || x.startsWith('html.desktop #remedyNote .note'))) && block.split('\n').filter(l => l.includes('.btn')).every(l => l.includes('.pager') || l.includes('.card__bar') || l.includes('.note__foot') || l.includes('.btn--primary') || l.startsWith('html.desktop .btn') || l.includes('.btn{') || l.includes('.btn--icon') || l.includes('.note td .btn--icon') || l.includes('.bgd') || l.includes('.note__row--btns') || l.startsWith('html.desktop[data-bg=navy]')));
  // 2.19.0: màu nhấn xanh lá (phân trang, nút chính, focus) và nút Bán đơn dính đáy khung
  assert.ok(block.includes('html.desktop :is(#retailNote,#remedyNote,#nhapListBox){overflow:clip}') && block.split('position:sticky').length === 2, '2.39.6: sticky duy nhất là đầu bảng tờ ghi');
  assert.ok(/\[\?&\]desktop=0\/\.test\(q\)\) localStorage\.setItem\('desktop', '0'\)/.test(PAGE));
  assert.ok(/\[\?&\]desktop=1\/\.test\(q\)\) localStorage\.setItem\('desktop', '1'\)/.test(PAGE));
  assert.ok(PAGE.includes("dk === '1' || (dk !== '0'"));
  // vòng 2: kính trong hơn (.50-.58), tab chọn xanh lá thay indigo, --muted đậm để giữ tương phản >= 4,5
  assert.ok(block.includes('--glass:rgba(255,255,255,.07)') && block.includes('--kb:rgba(255,255,255,.10)') && !block.includes('--spec') && !block.includes('--k3d'), '2.38.22: không còn token bóng/vệt sáng');
  assert.ok(block.includes('--muted:rgba(255,255,255,.58)') && block.includes('--red-text:#FF7676'));
  assert.ok(block.includes('--sel-fg:#f8fafc') && !block.includes('#4f46e5'), 'tab chọn: nền .14 viền .32, chữ sáng');
});

test('2.34.0 Thống kê desktop: bỏ hẳn 4 ô số (không data-s4/thk__n/.stats4), tồn kho nằm ở chip; renderStats vẫn khớp số điện thoại', () => {
  assert.ok(!PAGE.includes('stats4') && !/\.s4\b|class="s4/.test(PAGE), 'đã xóa .stats4/.s4');
  assert.ok(PAGE.includes('.thk{display:none}'));
  assert.ok(!/data-s4|tkExp|tkProfit|tkImp|tkStock|thk__n|thk__g/.test(PAGE), 'không còn ô số / khóa tk*');
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { doc, els } = dateDoc();
  for (const id of STAT_IDS) els['#' + id] = { id, textContent: '', className: '' };
  els['#chartStkVal'] = { textContent: '', className: '' };
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({
    products: [{ id: 'p1', name: 'A', stock: 1.5, costPrice: 100000 }, { id: 'p2', name: 'B', stock: 2, costPrice: 50000 }], prescriptions: [], updatedAt: 1, moneyUnit: 'dong',
    transactions: [
      { id: 't1', date: '2026-11-07', type: 'BAN', productId: 'p1', qty: 1, price: 300000, total: 300000, cost: 100000 },
      { id: 't4', date: '2026-11-02', type: 'NHAP', productId: 'p1', qty: 3, price: 70000, total: 210000 }
    ]
  });
  client.renderStats();
  assert.equal(els['#chartStkVal'].textContent, '3 kg', 'chip Tổng tồn kho = tồn hiện tại');
  assert.equal(els['#statStock'].textContent, '3 kg');
  assert.equal(els['#statImport'].textContent, '210'); assert.equal(els['#statProfitDay'].textContent, '200');
});

/* ===== 2.20.0 ===== */
function headScript() {
  const blocks = [...PAGE.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  return blocks.find(b => b.includes('__NEED_FETCH__') && b.includes("'desktop'"));
}
function runHead({ desktop = true, iw = 1920, ih = 1080, ls = {}, sw = 3840, sh = 2160, dpr = 1, tauri = true, els = {} } = {}) {
  const props = {}, attrs = {}, resize = [];
  const cls = new Set(); const R = { classList: { contains: k => (desktop && k === 'desktop') || cls.has(k), add(k) { if (k === 'glass' || k === 'tauri') cls.add(k); }, toggle(k, on) { if (on) cls.add(k); else cls.delete(k); } }, style: { setProperty(k, v) { props[k] = v; } }, setAttribute(k, v) { attrs[k] = v; } };
  const mk = () => { const s = new Set(); return { children: [], style: {}, classList: { add: k => s.add(k), remove: k => s.delete(k), contains: k => s.has(k), toggle: k => (s.has(k) ? (s.delete(k), false) : (s.add(k), true)) }, setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; }, appendChild(c) { this.children.push(c); return c; } }; };
  let ready = null;
  const wrapEl = { nextSibling: null, parentNode: null }; const bar = { children: [wrapEl], insertBefore(n, ref) { if (ref) this.children.splice(this.children.indexOf(ref), 0, n); else this.children.push(n); } }; wrapEl.parentNode = bar;
  const document = { documentElement: R, getElementById: (i) => els[i] || null, createElement: mk, body: mk(), querySelector: q => (q === '.top .brand-wrap' ? wrapEl : q === '.szpick' ? bar.children.find(c => c.className === 'szpick') || null : null), addEventListener(e, f) { if (e === 'DOMContentLoaded') ready = f; } };
  const store = { ...ls };
  const localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const win = tauri ? { __TAURI__: {} } : {};
  const ctx = { document, localStorage, location: { search: '?desktop=1' }, window: win, screen: { availWidth: sw, availHeight: sh }, devicePixelRatio: dpr, innerWidth: iw, innerHeight: ih, addEventListener(e, f) { if (e === 'resize') resize.push(f); } };
  vm.runInNewContext(headScript().replace(/%%BOOT%%/g, 'null').replace(/%%NEEDFETCH%%/g, 'false'), ctx);
  if (ready) ready();
  return { props, attrs, store, win, resize, ctx, body: document.body, bar, cls };
}
function deskBlock() {
  const a = PAGE.indexOf('/* 2.23.0 chế độ desktop'), b = PAGE.indexOf('@media (prefers-reduced-motion:reduce){', a);
  return PAGE.slice(a, b).split('html:is(.desktop,.pt)').join('html.desktop'); // 2.20.13: selector dùng chung desktop + điện thoại
}

test('2.31.0 một cỡ, bố cục co giãn: không zoom/--z/--vw/--vh/__dz, thân = 100% x 100vh, lề 10 trên + 16 ngang/dưới, thanh bên 180', () => {
  const block = deskBlock();
  assert.ok(block.includes('html.desktop{--sw:180px;--g:16px;--tab-h:30px;overflow:hidden}') && block.includes('width:100%;height:100vh;margin:0;box-sizing:border-box;overflow:hidden;padding:10px var(--g) var(--g)}'));
  assert.ok(!/__dz|--vw|--vh|--z\b|zoom:|\.zoom/.test(PAGE) && !/\bzoom\b/.test(PAGE.replace('không zoom', '')), 'không còn zoom/--z/--vw/--vh/__dz');
  const r = runHead({ iw: 920, ih: 578 });
  assert.deepEqual(Object.keys(r.props), [], 'JS không đặt biến cỡ');
  assert.equal(r.resize.length, 0, 'không nghe resize để phóng khung');
});

test('2.23.1 html.tauri chỉ khi desktop + __TAURI__; lề trên 34px (tránh nút thanh tiêu đề) chỉ dưới html.desktop.tauri', () => {
  assert.ok(runHead({ tauri: true }).cls.has('tauri'));
  assert.ok(!runHead({ tauri: false }).cls.has('tauri'), 'PWA không có __TAURI__');
  assert.ok(!runHead({ desktop: false, tauri: true }).cls.has('tauri'), 'không desktop thì không tauri');
  assert.ok(deskBlock().includes('\nhtml.desktop.tauri body{padding-top:34px}\n') && deskBlock().includes('html.desktop.tauri .bak-sec{padding:12px 16px}\nhtml.desktop.tauri .bak-row{padding:0}'), 'Sao lưu có dòng thư mục vẫn vừa 704px');
});

test('2.31.0 menu dòng: vị trí theo cửa sổ (không chia zoom), tự hiệu chỉnh theo vị trí thật', () => {
  assert.ok(PAGE.includes('var r = btn.getBoundingClientRect();') && PAGE.includes('var left = r.right - w;') && PAGE.includes('window.innerHeight - 8') && PAGE.includes('list.style.left = (2 * left - q.left)') && !PAGE.includes('__dz'));
});

test('2.20.10 7 nền tối (navy mặc định + prism/cyan/emerald/gold/rose/graphite): mỗi nền có --bt + chấm --dc; bấm lưu desktopBg; giá trị lạ (kể cả nền cũ) về navy', () => {
  const block = deskBlock();
  const ks = ['navy', 'prism', 'cyan', 'emerald', 'gold', 'rose', 'graphite'];
  for (const k of ks) assert.ok(block.includes('html.desktop[data-bg=' + k + '],html.desktop .bgd[data-bg=' + k + ']{--bt:linear-gradient(135deg,#'), k);
  for (const k of ['gpui', 'hong', 'dao', 'vang', 'duong', 'tim']) assert.ok(!block.includes('data-bg=' + k) && !PAGE.includes("'" + k + "'"), 'đã xóa nền cũ ' + k);
  assert.ok(block.includes('background:var(--bt)}'));
  let r = runHead();
  assert.equal(r.attrs['data-bg'], 'navy', 'nền mặc định navy');
  const wrap = r.body.children[0].children[0].children[2]; /* 2.31.0: .sbf > .sbr > bảng chấm nền (mở bằng nút bảng màu) */
  assert.deepEqual(wrap.children.map(c => c['data-bg']), ks);
  assert.deepEqual(wrap.children.map(c => c.textContent), ['Navy', 'Prism', 'Cyan', 'Emerald', 'Amber', 'Rose', 'Graphite']);
  assert.equal(wrap.children[0]['aria-pressed'], 'true', 'chấm navy được đánh dấu khi mặc định');
  wrap.children[2].onclick();
  assert.equal(r.attrs['data-bg'], 'cyan');
  assert.equal(r.store.desktopBg, 'cyan');
  assert.equal(wrap.children[2]['aria-pressed'], 'true');
  assert.equal(wrap.children[0]['aria-pressed'], 'false');
  r = runHead({ ls: { desktopBg: 'rose' } });
  assert.equal(r.attrs['data-bg'], 'rose');
  assert.equal(r.body.children[0].children[0].children[2].children[5]['aria-pressed'], 'true');
  assert.equal(runHead({ ls: { desktopBg: 'xyz' } }).attrs['data-bg'], 'navy');
  assert.equal(runHead({ ls: { desktopBg: 'gpui' } }).attrs['data-bg'], 'navy', 'nền đã xóa → navy');
  assert.equal(runHead({ desktop: false }).body.children.length, 0, 'không desktop: không dựng chấm màu');
});

test('2.30.0 thẻ nội dung desktop chiếm cả hai hàng lưới, không còn ô số riêng', () => {
  const block = deskBlock();
  assert.ok(!/--tint|\.s4/.test(block));
  assert.ok(block.includes('html.desktop .main details.card{grid-area:1/2/3/3;'), 'thẻ chiếm hàng 1-2');
  assert.equal((PAGE.match(/class="s4"/g) || []).length, 0);
});

test('2.20.1 không cuộn: thẻ overflow:hidden, không overflow:auto/scroll trong desktop; ngoại lệ: khung gợi ý (ẩn thanh cuộn), khung tờ ghi 2.39.6', () => {
  const block = deskBlock();
  assert.ok(block.includes('html.desktop .main details.card{grid-area:1/2/3/3;min-height:0;min-width:0;margin:0;overflow:hidden}'));
  assert.deepEqual(block.match(/[^\n]*overflow(-[xy])?:\s*(auto|scroll)/g), ['html.desktop :is(#retailNote,#remedyNote,#nhapListBox) .note__list{flex:1;min-height:0;overflow-y:auto', 'html.desktop #backupBox>.card__body{flex:1;min-height:0;overflow-y:auto'], '2.41.1: thêm tab Sao lưu cuộn trong khung');
  assert.ok(block.includes('html.desktop .sug__list{scrollbar-width:none') && block.includes('html.desktop .sug__list::-webkit-scrollbar{display:none}'));
  assert.ok(block.includes('html.desktop[data-bg] *{scrollbar-color:rgba(255,255,255,.3) transparent}'));
  assert.ok(/SUG_ROWS\s*=\s*3/.test(PAGE), 'khung gợi ý vẫn 3 dòng');
  assert.ok(block.includes('box-sizing:border-box;overflow:hidden;padding:10px var(--g) var(--g)}'), 'lề: trên 10, ngang/dưới 16 (2.31.0)');
  assert.ok(block.includes('html.desktop #tb{height:24px}') && block.includes('html.desktop #tb button{width:36px}'));
  assert.ok(block.includes('margin:calc(58px + var(--sth)) 10px 0') && PAGE.includes('html.desktop{--sth:216px}') && block.includes('grid-area:1/1/3/2') && block.includes('padding-top:10px}'));
  const low = PAGE.slice(PAGE.indexOf('@media (max-height:640px){'));
  assert.ok(low.slice(0, low.indexOf('\n}\n')).includes('--sth:76px') && low.includes('html.desktop .stat__sub{display:none}'), '2.38.3: cửa sổ thấp thu thẻ thống kê');
});

test('2.38.5 desktop: Bán lẻ/Thuốc chén/Nhập hàng cùng cấu trúc Kho tồn (khung = card, .note phẳng), thẻ thống kê 184 + đệm', () => {
  const block = deskBlock();
  assert.ok(block.includes('html.desktop .main details#backupBox{border-color:transparent;') && !PAGE.includes('details:is(#retailBox,#remedyBox,#nhapBox,#backupBox)'), 'chỉ #backupBox còn trong suốt');
  assert.ok(!PAGE.includes(':is(#retailBox,#remedyBox,#nhapBox) .card__bar{padding:0 0 12px}'), 'card__bar cùng đệm Kho tồn');
  assert.ok(block.includes('html.desktop :is(#retailBox,#remedyBox,#nhapBox) .note{border:0;border-radius:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none}'), '.note phẳng');
  assert.ok(block.indexOf('html.desktop .note{margin:0;') < block.indexOf('#nhapBox) .note{border:0'), '.note phẳng đứng sau luật .note chung');
  assert.ok(block.includes('html.desktop #remedyBox #remedyPresetBox{border-left:1px solid rgba(255,255,255,.10)}'), 'vạch ngăn Thuốc chén');
  assert.ok(!PAGE.includes('html.desktop .main .note{'), 'bỏ luật blur .main .note thừa');
  const at = (s) => PAGE.indexOf(s);
  assert.ok(PAGE.includes('html.desktop .stats__c{padding:12px 14px}') && PAGE.includes('html.desktop .stat__sub{margin-top:3px}'), 'đệm thẻ thống kê');
  assert.ok(at('html.desktop .stats__c{padding:12px 14px}') < at('@media (max-height:640px){') && at('html.desktop .stat__sub{margin-top:3px}') < at('@media (max-height:640px){'), 'khối gọn đứng sau để thắng');
});

test('2.20.2 khung phủ kín viewport: thẻ lấp đầy chiều cao (cả 3 danh sách), Sao lưu đầy khung (2.41.1, nội dung cuộn); vùng kéo cửa sổ quanh logo', () => {
  const block = deskBlock();
  assert.ok(block.includes('html.desktop .main details:not(#backupBox)[open]::details-content{display:flex;flex-direction:column;flex:1;min-height:0}'));
  assert.ok(block.includes('html.desktop :is(#retailBox,#remedyBox,#nhapBox,#chartBox,#invBox,#impBox,#expBox)>.card__body{flex:1;min-height:0;display:flex;flex-direction:column}'));
  assert.ok(block.includes('html.desktop :is(#retailNote,#remedyNote,#nhapListBox) .note__list{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin}'));
  assert.ok(block.includes('html.desktop #backupBox{align-self:stretch}'), '2.41.1: Sao lưu đầy khung, nội dung cuộn');
  assert.ok(PAGE.includes("['.top', '.top .bar'].forEach(function(q){ var e = document.querySelector(q); if (e) e.setAttribute('data-tauri-drag-region', ''); });"));
});

test('2.38.4 viên HD/FHD chân thanh bên: chỉ dựng khi có __TAURI__; bấm unmaximize rồi setSize LogicalSize 1280x720/1920x1080, kẹp 16:9 theo screen.avail*', async () => {
  const find = r => r.body.children[0].children.find(c => c.className === 'szpick');
  const g = find(runHead({}));
  assert.deepEqual(g.children.map(b => b.textContent), ['HD', 'FHD']);
  assert.equal(find(runHead({ tauri: false })), undefined, 'ngoài Tauri: không dựng');
  const calls = [];
  class LS { constructor(w, h) { this.w = w; this.h = h; } }
  const mk = () => ({ window: { LogicalSize: LS, getCurrentWindow: () => ({ unmaximize: async () => { calls.push('un'); }, setResizable: async v => { calls.push('rs' + v); }, setSize: async s => { calls.push(['set', s.w, s.h]); } }) } });
  let r = runHead({ sw: 3840, sh: 2160 }); r.ctx.window.__TAURI__ = mk();
  find(r).children[1].onclick(); await new Promise(x => setTimeout(x, 5));
  find(r).children[0].onclick(); await new Promise(x => setTimeout(x, 5));
  assert.deepEqual(calls, ['un', 'rstrue', ['set', 1920, 1080], 'un', 'rstrue', ['set', 1280, 720]]);
  calls.length = 0;
  r = runHead({ sw: 1600, sh: 860 }); r.ctx.window.__TAURI__ = mk();
  find(r).children[1].onclick(); await new Promise(x => setTimeout(x, 5));
  assert.deepEqual(calls, ['un', 'rstrue', ['set', 1529, 860]], 'FHD lớn hơn màn hình: kẹp 16:9');
  calls.length = 0;
  r = runHead({ sw: 0, sh: 0 }); r.ctx.window.__TAURI__ = mk();
  find(r).children[1].onclick(); await new Promise(x => setTimeout(x, 5));
  assert.deepEqual(calls, ['un', 'rstrue', ['set', 1920, 1080]], 'avail = 0: bỏ kẹp');
  calls.length = 0;
  r = runHead({ sw: 3840, sh: 2160 }); r.ctx.window.__TAURI__ = mk();
  r.ctx.window.__TAURI__.window.getCurrentWindow = () => ({ unmaximize: async () => {}, setResizable: async v => { calls.push('rs' + v); }, setSize: async () => { throw new Error('x'); } });
  assert.doesNotThrow(() => find(r).children[0].onclick()); await new Promise(x => setTimeout(x, 5));
  assert.deepEqual(calls, ['rstrue'], 'setSize ném lỗi: nuốt êm, không khóa lại (2.41.10)');
  const cap = 'G:/quan-ly-kho-tauri/src-tauri/capabilities/remote.json';
  if (fs.existsSync(cap)) { const j = fs.readFileSync(cap, 'utf8'); assert.ok(j.includes('core:window:allow-set-size') && j.includes('core:window:allow-unmaximize') && j.includes('core:window:allow-set-resizable')); }
});

test('2.20.0 titlebar.js (app Tauri) luôn chèn trong Tauri, không cần html.desktop; có 2 nút (bỏ qua nếu không có repo app)', t => {
  const f = 'G:/quan-ly-kho-tauri/src-tauri/titlebar.js';
  if (!fs.existsSync(f)) return t.skip('không có repo app Tauri');
  const js = fs.readFileSync(f, 'utf8');
  assert.ok(!/classList\.contains\('desktop'\)/.test(js), 'không được phụ thuộc html.desktop');
  assert.ok(js.includes('data-a="min"') && js.includes('data-a="close"') && !js.includes('data-a="max"') && !js.includes('toggleMaximize'), 'Thu nhỏ + Đóng, không còn Phóng to');
  assert.ok(js.includes("'body{padding-top:32px}") && !js.includes('html.desktop body{padding-top'));
});

function deskNoteClient(desktop, n) {
  const tb = { set textContent(v) { this.children.length = 0; }, get textContent() { return ''; }, children: [], appendChild(c) { this.children.push(c); return c; } };
  const tot = makeEl(), pager = makeEl(), pg = makeEl();
  const els = { '#retailNoteBody': tb, '#retailNotePg': pg, '#retailNotePager': pager, '#retailNote': makeEl(), '#retailNoteTotal': tot, '#retailNoteFoot': makeEl() };
  const doc = trackDoc(els);
  doc.createTextNode = () => makeEl();
  doc.documentElement.classList = { contains: k => desktop && k === 'desktop', add() {}, remove() {}, toggle() {} };
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 11, 12), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 1000, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  c.setRetailItems(Array.from({ length: n }, (_, i) => ({ pid: 'p1', kg: 1, amount: 1000 * (i + 1) })));
  const isBlank = r => String(r.className).includes('note__blank');
  return {
    c, tb, tot, pager, pg,
    page(p) { c.setNotePage(p); c.renderNote(); },
    stt: () => tb.children.filter(r => !isBlank(r)).map(r => r.children[0].textContent),
    rows: () => tb.children.length,
    blanks: () => tb.children.filter(isBlank).length
  };
}

test('2.39.6 tờ ghi desktop không phân trang: 30 dòng vẽ đủ 30 (không hàng trống), STT liên tục, không thanh trang; điện thoại vẫn trang 10', () => {
  const d = deskNoteClient(true, 30), n = deskNoteClient(false, 25);
  for (const p of [1, 3, 1e9]) {
    d.page(p);
    assert.equal(d.rows(), 30, 'trang ' + p + ': mọi dòng');
    assert.equal(d.blanks(), 0, 'không hàng trống vẽ giả');
    assert.deepEqual(d.stt(), Array.from({ length: 30 }, (_, i) => String(i + 1)));
    assert.equal(d.pager.hidden, true); assert.equal(d.pg.hidden, true);
    assert.equal(d.c.getNotePage(), 1);
  }
  n.page(3);
  assert.equal(n.rows(), 5); assert.equal(n.pg.textContent, 'Trang 3 / 3'); assert.equal(n.pager.hidden, false, 'điện thoại giữ phân trang');
  n.page(1e9); assert.equal(n.c.getNotePage(), 3);
  const one = deskNoteClient(false, 3); one.page(1); assert.equal(one.pager.hidden, true, 'điện thoại 1 trang: ẩn thanh trang'); assert.equal(one.pg.hidden, true);
  assert.equal(d.tot.textContent, d.c.fmtMoney ? d.c.fmtMoney(1000 * (30 * 31 / 2)) : d.tot.textContent);
  assert.ok(!PAGE.includes('pendPaging') && !/retailFill|remedyFill|nhapFill|nhapListPager|nhapNotePage|'nnote'/.test(PAGE), 'bỏ mã chỉ phục vụ phân trang tờ ghi desktop');
});

test('2.20.4 desktop: mọi khung gợi ý/lọc cao đúng 3 hàng x 38px, guồng, không nửa dòng; điện thoại giữ cách đo cũ', () => {
  const block = deskBlock();
  const m = /html\.desktop \.sug__list\{([^}]*)\}/.exec(block), r = /html\.desktop \.sug__item\{([^}]*)\}/.exec(block);
  assert.ok(m && r, 'có luật khung và hàng gợi ý');
  const hh = +/(?:^|;)height:(\d+)px/.exec(r[1])[1], border = 2;
  assert.equal(+/max-height:(\d+)px/.exec(m[1])[1], 3 * hh + border, 'cao khung = 3 hàng + viền, đệm 0');
  assert.ok(/padding:0/.test(m[1]) && /scroll-snap-type:y mandatory/.test(m[1]) && /scroll-snap-align:start/.test(r[1]));
  assert.ok(/if \(sugWhole\(key\) && !isDesk\(\)\)/.test(PAGE), 'desktop không để JS đo ghi đè chiều cao');
  assert.ok(/sugListMaxHeight\(hs, SUG_ROWS, 10\)/.test(PAGE), 'điện thoại giữ nguyên');
  assert.ok(!PAGE.slice(0, PAGE.indexOf('/* 2.23.0 chế độ desktop')).includes('scroll-snap-type'), 'snap chỉ trong desktop');
});

test('2.20.6 desktop: ô số ngắn 80px cao 28 căn phải trong cột; ô tên Thuốc chén lên thanh đầu (chỉ desktop, giữ id)', () => {
  const block = deskBlock();
  const m = /html\.desktop input\.inp\.inp--num\{width:(\d+)px;max-width:100%;height:(\d+)px;min-height:\2px;padding:2px 8px;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums\}/.exec(block);
  assert.ok(m && +m[1] === 80 && +m[2] === 28, 'mọi ô số 80x28');
  assert.ok(!block.includes('.chart-year__in'), '2.31.0: ô năm nằm trong summary ẩn, bỏ luật chết');
  // thanh đầu Thuốc chén: tiêu đề, ô nhập tên, chọn đơn, ngày; dời ở JS desktop, không đổi HTML gốc (điện thoại)
  assert.ok(/<span class="card__bar-title"[^>]*>[\s\S]{0,200}?Thuốc chén<\/span>\s*<select class="inp card__bar-preset" id="remedyPreset"/.test(PAGE), 'HTML gốc giữ nguyên thứ tự (iPhone)');
  assert.ok(PAGE.includes("rs = rs.parentNode; rs.className = 'sug card__bar-search'; bl.className = 'rbl'") && PAGE.includes('rb.insertBefore(bl, rp); rb.appendChild(br);') && /if \(rs && rb && rp\)/.test(PAGE));
  const head = PAGE.slice(PAGE.indexOf("document.addEventListener('DOMContentLoaded', function(){\n      var w = document.createElement('div'); w.className = 'bgdots'"));
  assert.ok(head.indexOf("getElementById('remedySearch')") > 0 && head.indexOf("getElementById('remedySearch')") > head.indexOf('if (!D) {'), 'dời nằm sau nhánh thoát của điện thoại (chỉ desktop)');
});

test('2.20.7 desktop: "+" chung một lớp 28x28 tròn cả 3 tờ ghi; ô gợi ý đơn vị riêng bên trái ô SL; số to đậm; nền navy token sáng', () => {
  const block = deskBlock();
  // "+" của Bán lẻ/Thuốc chén (.btn--icon) và Nhập hàng (.nhap-add) cùng một luật: tròn 28x28, padding 0, flex căn giữa
  assert.ok(block.includes('html.desktop .pend .nhap-add{display:inline-flex;width:22px;min-width:22px;height:22px;min-height:22px;padding:0}')); // 2.29.0: dòng gõ nằm trong bảng tờ ghi (.pend), "+" 22 như nút ⋯
  assert.ok(/class="btn btn--primary nhap-add"|nhap-add/.test(PAGE));
  // ô gợi ý đơn vị: vùng dành sẵn 86px bên trái ô SL (cột SL 176 = 86 + 80 + 10), chip tuyệt đối trong vùng đó, không chồng ô số
  assert.ok(block.includes('html.desktop td .qty-hint.qty-hint--label{left:auto;right:96px;top:50%;transform:translateY(-50%);width:max-content;max-width:72px'));
  assert.ok(/var maxW = isDesk\(\) \? 58 : Math\.max\(0, \(host\.offsetWidth \|\| cw\) - QTY_LABEL_W - 6\);/.test(PAGE), 'điện thoại giữ cách tính cũ');
  // nền navy: token chữ sáng, kính trắng ~.07-.12, không thêm backdrop-filter, màu mẫu thanh Safari #142844
  const nv = /html\.desktop\[data-bg]{([^}]*)\}/.exec(block);
  assert.ok(nv && /--text:#f8fafc/.test(nv[1]) && /--glass:rgba\(255,255,255,\.07\)/.test(nv[1]) && nv[1].includes('color-scheme:dark'), 'token sáng');
  assert.ok(block.includes('html.desktop[data-bg=navy],html.desktop .bgd[data-bg=navy]{--bt:linear-gradient(135deg,#0A1433,#12265C)'));
  assert.ok(!/backdrop-filter/.test(nv[1]));
});

test('2.20.8 desktop: số liệu/icon một màu chữ chung (không xanh lục/xanh dương), hộp thoại có lề trong', () => {
  const block = deskBlock();
  // token màu số/icon đi theo màu chữ chính; navy không ghi đè lại thành xanh
  assert.ok(PAGE.includes('--brand-text:var(--text);--green-text:var(--text);--blue-text:var(--text)'));
  const nv = /html\.desktop\[data-bg]{([^}]*)\}/.exec(block)[1];
  assert.ok(!/--brand-text|--green-text|--blue-text/.test(nv), 'navy không đặt lại màu xanh cho số');
  // nút đỏ/số âm giữ nghĩa cảnh báo (--red-text không bị đổi)
  assert.ok(!/--red-text/.test(nv) && !block.includes('--red-text:var(--text)'), '2.41.24: luật chung không đè đỏ riêng của theme');
  // hộp thoại: thân có lề 16px, tờ ghi trong hộp thoại không thụt thêm → dòng phụ, tờ ghi, tham số cùng lề
  assert.ok(block.includes('html.desktop .dlg__card .card__body{padding:0 16px 16px}') && block.includes('html.desktop .note{margin:0;'), '.note margin 0 chung (cả trong hộp thoại)');
  assert.ok(!PAGE.slice(0, PAGE.indexOf('/* 2.23.0 chế độ desktop')).includes('padding:0 16px 16px'));
});

test('2.20.9 desktop: Thuốc chén có nửa phải danh sách đơn đã lưu (ẩn ngoài desktop, hook từ updatePresetUI, bấm dòng qua remedyPresetPick)', () => {
  assert.ok(PAGE.includes('id="remedyPresetBox"') && PAGE.includes('id="remedyPresetRows"') && PAGE.includes('id="remedyPresetPager"'));
  assert.ok(PAGE.includes('#remedyPresetBox,#remedyFindBox{display:none}') && PAGE.includes('html.desktop #remedyPresetBox{display:flex'));
  assert.match(PAGE, /function updatePresetUI\(\)\{[\s\S]*?renderPresetList\(\);\n\}/);
  assert.match(PAGE, /function pickPresetRow\(id\)\{[\s\S]*?remedyPresetPick\(\)/);
  assert.ok(PAGE.includes("case 'pick-preset': pickPresetRow(id)") && PAGE.includes("kind === 'rpre'"));
  assert.ok(PAGE.includes('id="remedyPreset"'), 'select giữ nguyên');
});

test('2.20.11 nút Mở thư mục sao lưu: ẩn mặc định, chỉ hiện khi có __TAURI__, gọi mo_thu_muc_sao_luu', () => {
  assert.match(PAGE, /data-action="open-backup-dir" hidden/);
  assert.ok(PAGE.includes("case 'open-backup-dir'") && PAGE.includes("invoke('mo_thu_muc_sao_luu')"));
  assert.ok(PAGE.includes("[data-action=\"open-backup-dir\"]'); if (obd && window.__TAURI__) obd.hidden = false"));
});

function bakEnv(fetchImpl) {
  const els = new Map();
  for (const id of ['bakList', 'bakPager', 'bakStat', 'bakRefresh']) { const e = makeEl(); e.appendChild = function(c){ e.children.push(c); return c; }; els.set(id, e); }
  const doc = {
    readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(sel) { const m = /^#([\w-]+)$/.exec(String(sel)); return m && els.has(m[1]) ? els.get(m[1]) : null; },
    querySelectorAll() { return []; },
    createElement(tag) { const e = makeEl(); e.attrs = {}; e.setAttribute = (k, v) => { e.attrs[k] = v; }; e.tagName = String(tag || '').toUpperCase(); e.appendChild = function(c){ e.children.push(c); return c; }; return e; },
    createElementNS() { return makeEl(); }, createTextNode(s) { return { textContent: String(s) }; },
    addEventListener() {}, removeEventListener() {}
  };
  return { els, client: loadClient({ document: doc, fetch: fetchImpl }) };
}
const bakFiles = n => Array.from({ length: n }, (_, i) => ({ name: 'backup-2026-11-' + String(30 - i).padStart(2, '0') + '.db', size: 524288 + i * 1000, modified: '2026-11-17T12:30:00.000Z' }));
const bakOk = list => async () => ({ ok: true, status: 200, json: async () => ({ success: true, keepDays: 30, count: list.length, backups: list }) });

test('2.22.0 Sao lưu: danh sách máy chủ 10 dòng/trang, phân trang, kích thước KB/MB', async () => {
  const { els, client } = bakEnv(bakOk(bakFiles(23)));
  await client.loadBakList();
  assert.equal(els.get('bakList').children.length, 10, 'trang 1 đủ 10 dòng');
  assert.equal(els.get('bakList').children[0].children[0].textContent, 'backup-2026-11-30.db');
  assert.match(els.get('bakPager').children[0].textContent, /Trang 1 \/ 3/);
  assert.equal(client.bakSizeText(2048), '2 KB');
  assert.equal(client.bakSizeText(5.5 * 1048576), '5,5 MB');
});

test('2.22.0 Sao lưu: lỗi tải (401/mạng) chỉ hiện một dòng báo, trống thì báo chưa có', async () => {
  let t = bakEnv(async () => ({ ok: false, status: 401, json: async () => ({}) }));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakList').children.length, 1);
  assert.match(t.els.get('bakList').children[0].textContent, /^Không xem được danh sách bản sao lưu/);
  assert.equal(t.client.isAuthLost(), true, '401 phải gọi noteAuthLost');
  t = bakEnv(async () => ({ ok: false, status: 500, json: async () => ({}) }));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakList').children[0].textContent, 'Không tải được danh sách');
  assert.equal(t.client.isAuthLost(), false, '5xx không phải mất duyệt');
  t = bakEnv(async () => { throw new Error('mạng'); });
  await t.client.loadBakList();
  assert.equal(t.els.get('bakList').children[0].textContent, 'Không tải được danh sách');
  t = bakEnv(bakOk([]));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakList').children[0].textContent, 'Chưa có bản sao lưu trên máy chủ.');
});

test('2.41.11 Sao lưu: thành viên nhận 403 thì báo "Chỉ thiết bị Chủ xem", không gọi lại route', async () => {
  let calls = 0;
  const t = bakEnv(async () => { calls++; return { ok: false, status: 403, json: async () => ({ success: false }) }; });
  await t.client.loadBakList();
  assert.equal(t.els.get('bakList').children.length, 1);
  assert.equal(t.els.get('bakList').children[0].textContent, 'Chỉ thiết bị Chủ xem');
  assert.equal(t.client.isAuthLost(), false, '403 không phải mất duyệt');
  await t.client.loadBakList();
  assert.equal(calls, 1, 'đã biết là thành viên thì không gọi /api/backups nữa');
  assert.equal(t.els.get('bakList').children[0].textContent, 'Chỉ thiết bị Chủ xem');
});

test('2.22.3 Sao lưu: nhãn trước ghi đè, ẩn pager 1 trang, role list/listitem, ghi chú chỉ xem', async () => {
  const list = [{ name: 'backup-2026-11-17-truoc-ghi-de-123045678.db', size: 2048, modified: '2026-11-17T12:30:00.000Z' }, { name: 'backup-2026-11-17.db', size: 2048, modified: '2026-11-17T12:30:00.000Z' }];
  const { els, client } = bakEnv(bakOk(list));
  await client.loadBakList();
  const rows = els.get('bakList').children;
  assert.equal(rows[0].children[0].children.length, 1, 'có nhãn');
  assert.equal(rows[0].children[0].children[0].className, 'bak-row__tag');
  assert.equal(rows[1].children[0].children.length, 0, 'tên thường không nhãn');
  assert.equal(els.get('bakPager').children.length, 0, 'một trang: không pager');
  assert.ok(PAGE.includes('id="bakList" role="list">') && !PAGE.includes('id="bakList" role="list" aria-live'), 'aria-live không nằm trên list');
  assert.ok(PAGE.includes('id="bakStat" role="status"></p>') && !PAGE.includes('id="bakStat" role="status" aria-live'));
  assert.ok(PAGE.includes('Chỉ xem. Khôi phục: dừng máy chủ, chép đè data/app.db, xóa app.db-wal và app.db-shm nếu có, rồi khởi động lại (xem README).'));
  assert.equal(rows[0].attrs.role, 'listitem');
});

test('2.22.4 Sao lưu: dòng trạng thái role=none, bakStat báo số bản, lỗi vào bakStat', async () => {
  let t = bakEnv(bakOk(bakFiles(23)));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakStat').textContent, 'Trang 1/3 — 10/23 bản');
  t = bakEnv(async () => { throw new Error('x'); });
  await t.client.loadBakList();
  assert.equal(t.els.get('bakStat').textContent, 'Không tải được danh sách');
  assert.equal(t.els.get('bakList').children[0].attrs.role, 'none');
});

test('2.22.4 Sao lưu: nút làm mới khóa khi tải, mở lại khi xong; hai request chồng nhau theo request sau', async () => {
  const ctl = [];
  const { els, client } = bakEnv(() => new Promise(res => ctl.push(res)));
  const btn = els.get('bakRefresh'), host = els.get('bakList');
  const cls = new Set(); host.classList = { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle() {} };
  const mk = l => ({ ok: true, status: 200, json: async () => ({ success: true, backups: l }) });
  const p1 = client.loadBakList();
  assert.equal(btn.disabled, true); assert.ok(cls.has('bak-busy'));
  const p2 = client.loadBakList();
  ctl[1](mk(bakFiles(2))); await p2;
  assert.equal(btn.disabled, false); assert.equal(host.children.length, 2, 'danh sách theo request 2');
  ctl[0](mk(bakFiles(5))); await p1;
  assert.equal(host.children.length, 2, 'request 1 chậm không đè');
  assert.equal(btn.disabled, false); assert.ok(!cls.has('bak-busy'));
});

test('2.22.5 Sao lưu: 401 không đặt câu trùng toast vào bakStat; đổi trang cập nhật bakStat', async () => {
  let t = bakEnv(async () => ({ ok: false, status: 401, json: async () => ({}) }));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakStat').textContent, '');
  assert.equal(t.els.get('bakList').children[0].textContent, 'Không xem được danh sách bản sao lưu');
  assert.ok(PAGE.includes("kind === 'bak') { bakPage = page; renderBakList(); }"), 'đổi trang gọi renderBakList (cập nhật bakStat)');
  t = bakEnv(bakOk(bakFiles(4)));
  await t.client.loadBakList();
  assert.equal(t.els.get('bakStat').textContent, 'Đã tải 4/4 bản');
});

test('2.22.0 Sao lưu: dòng thư mục ẩn mặc định, chỉ hiện trong Tauri; không có nút Chọn thư mục', () => {
  assert.match(PAGE, /<div class="bak-dir" hidden>/);
  assert.ok(PAGE.includes('if (obd && window.__TAURI__) obd.hidden = false, obd.parentNode.hidden = false;'));
  assert.ok(!PAGE.includes('Chọn thư mục'));
  assert.match(PAGE, /\.bak-dir\[hidden\]\{display:none\}/);
});

test('2.41.7 (thay 2.20.12): desktop tự bật khi pointer:fine và rộng >= 900, không cần standalone; desktop=0 nhớ tắt', () => {
  assert.ok(PAGE.includes("setItem('desktop', '0')"));
  assert.ok(PAGE.includes("dk !== '0' && matchMedia('(pointer:fine)').matches && innerWidth >= 900") && !PAGE.includes("dk !== '0' && matchMedia('(display-mode"));
});

test('2.23.0 nền tối: chữ phụ (--muted) và chữ đỏ (--red-text) của MỖI theme đạt tương phản >= 4,5 trên c1/c2 trần và c1/c2 + 7% trắng', () => {
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const L = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixW = (c, t) => c.map(v => v * (1 - t) + 255 * t);
  const cr = (x, y) => (Math.max(L(x), L(y)) + .05) / (Math.min(L(x), L(y)) + .05);
  const rules = [...PAGE.matchAll(/\.bgd\[data-bg=(\w+)\]\{--bt:linear-gradient\(135deg,(#[0-9a-f]{6}),(#[0-9a-f]{6})\);--muted:rgba\(255,255,255,(\.\d+)\);--red-text:(#[0-9a-f]{6})\}/gi)];
  assert.equal(rules.length, 7, 'đủ 7 theme, mỗi theme có --muted và --red-text riêng');
  for (const [, k, c1, c2, al, red] of rules) for (const c of [hx(c1), hx(c2)]) for (const t of [0, .07]) {
    const bg = mixW(c, t);
    assert.ok(cr(hx(red), bg) >= 4.5, k + ' đỏ ' + cr(hx(red), bg).toFixed(2));
    assert.ok(cr(mixW(bg, +al), bg) >= 4.5, k + ' chữ phụ ' + cr(mixW(bg, +al), bg).toFixed(2));
  }
});

test('2.21.0 font: SF trước, Inter dự phòng nhúng woff2 nhỏ cùng nguồn; icon mới có symbol, stroke 1.75', () => {
  assert.match(PAGE, /font:15px\/1\.55 -apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Inter",system-ui,"Segoe UI",sans-serif/);
  assert.match(PAGE, /@font-face\{font-family:"Inter";[^}]*font-display:swap;src:url\(\/inter\.woff2\) format\("woff2"\)\}/);
  const f = fs.readFileSync(new URL('../src/inter-vi.woff2', import.meta.url));
  assert.equal(f.subarray(0, 4).toString(), 'wOF2');
  assert.ok(f.length < 60000, 'font nhỏ hơn 60KB: ' + f.length);
  assert.match(PAGE, /\.ico\{[^}]*stroke-width:1\.75/);
  for (const id of ['i-inbox', 'i-outbox', 'i-drive']) assert.ok(PAGE.includes('<symbol id="' + id + '"'), id);
});

/* ===== 2.21.1: soi ngoài 18/11 ===== */
function bakDoc(handlers, downloads) {
  const d = limitDoc({});
  d.addEventListener = (t, f) => { (handlers[t] = handlers[t] || []).push(f); };
  d.removeEventListener = (t, f) => { handlers[t] = (handlers[t] || []).filter(x => x !== f); };
  d.createElement = () => { const e = makeEl(); e.click = function () { if (this.download) downloads.push(this.download); }; return e; };
  d.createTextNode = (t) => ({ textContent: t });
  return d;
}

test('2.21.1 P1.1 restore: tải bản hiện tại, hỏi lại có thấy file; Hủy ở hỏi lần hai thì không ghi đè', () => {
  const raw = JSON.stringify({ app: 'quan-ly-kho', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'Mới', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [] } });
  const keep = { products: [{ id: 'keep', name: 'Giữ', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' };
  const run = (answers) => {
    const downloads = [], msgs = [];
    const c = loadClient({ document: bakDoc({}, downloads), Blob: class {}, FileReader: readerOf(raw), confirm: (m) => { msgs.push(m); return answers.shift(); },
      fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 2 }) }) });
    c.setDb(structuredClone(keep));
    c.restoreFromFile({ size: raw.length });
    return { c, downloads, msgs };
  };
  const no = run([true, false]);
  assert.equal(no.downloads.length, 1);
  assert.match(no.downloads[0], /^kho-backup-truoc-restore-/);
  assert.equal(no.msgs.length, 2);
  assert.ok(no.msgs[1].includes(no.downloads[0]), 'hỏi lần hai phải nêu đúng tên file vừa tải');
  assert.equal(no.c.getDb().products[0].name, 'Giữ');
  const yes = run([true, true]);
  assert.equal(yes.c.getDb().products[0].name, 'Mới');
});

test('2.21.1 P1.1 tự sao lưu ngày: chạy ngay trong cú bấm (không setTimeout), lời báo là "đã gửi lệnh tải"', () => {
  const handlers = {}, downloads = [], timers = [];
  const toastEl = makeEl(), msgEl = makeEl();
  const doc = bakDoc(handlers, downloads);
  doc.readyState = 'complete';
  doc.querySelector = (s) => s === '#toast' ? toastEl : s === '#toastMsg' ? msgEl : null;
  const store = new Map();
  const localStorage = { getItem: (k) => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem() {} };
  const c = loadClient({ document: doc, Blob: class {}, localStorage, setTimeout: (f) => { timers.push(f); return 0; }, setInterval() { return 0; }, clearInterval() {},
    fetch: async () => { throw new Error('offline'); } });
  c.getDb().products.push({ id: 'p1', name: 'A', stock: 1, costPrice: 1 });
  assert.equal(downloads.length, 0);
  assert.ok(handlers.click && handlers.click.length, 'firstUse nghe click (cử chỉ kích hoạt tải)');
  handlers.click[handlers.click.length - 1]({});
  assert.equal(downloads.length, 1, 'tải ngay trong cú bấm');
  assert.match(msgEl.textContent, /gửi lệnh tải/);
});

test('2.21.1 P2.2 delTx hoàn tác dòng NHAP (đơn có mates không cân được): tồn cộng lại đúng, không trừ hai lần', () => {
  const els = { '#toast': makeEl(), '#toastMsg': makeEl() };
  const c = loadClient({ document: limitDoc(els), confirm: () => true });
  const line = (id, type) => ({ id, date: '2026-11-08', type, productId: 'p1', qty: 1, price: 10, total: 10, cost: 100, oid: 'R1', oname: 'Đơn', rx: true, ts: 1 });
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 10, costPrice: 1 }], transactions: [line('n1', 'NHAP'), line('b1', 'BAN'), line('b2', 'BAN')], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.delTx('n1');
  assert.equal(c.getDb().products[0].stock, 10);
  assert.deepEqual(c.getDb().transactions.map(t => t.id), ['n1', 'b1', 'b2']);
});

test('2.21.1 P2.1 menu dòng: scroll/resize (nhận Event) không refocus nút; Esc thì có', () => {
  const handlers = {}, winH = {}, els = [];
  const doc = bakDoc(handlers, []);
  doc.createElement = () => {
    const e = makeEl(); e.focused = 0; e.on = {};
    e.focus = () => { e.focused++; };
    e.addEventListener = (t, f) => { e.on[t] = f; };
    els.push(e); return e;
  };
  const c = loadClient({ document: doc, addEventListener: (t, f) => { winH[t] = f; }, innerWidth: 1000, innerHeight: 800 });
  const wrap = c.rowMenu([{ action: 'del-tx', id: 'x', icon: 'x', label: 'Xóa' }]);
  const b = wrap.children[0];
  b.on.click({ stopPropagation() {} });
  handlers.scroll[0]({ type: 'scroll' });
  assert.equal(b.focused, 0, 'scroll không được refocus');
  b.on.click({ stopPropagation() {} });
  winH.resize({ type: 'resize' });
  assert.equal(b.focused, 0, 'resize không được refocus');
  b.on.click({ stopPropagation() {} });
  handlers.keydown[0]({ key: 'Escape' });
  assert.equal(b.focused, 1, 'Esc trả focus về nút');
});

test('2.21.1 P2.3 openTxEdit dòng thuốc chén cũ thiếu g: hiện gram quy đổi qty*1000/thang, không phải 0', () => {
  const els = { '#txEditName': makeEl(), '#txEditQty': makeEl(), '#txEditPrice': makeEl(), '#txEditQtyLbl': makeEl(), '#txEditPriceField': makeEl(), '#txEditMeta': makeEl(), '#txEditTotal': makeEl(), '#txDlg': makeEl() };
  const c = loadClient({ document: limitDoc(els) });
  const base = { date: '2026-11-08', type: 'BAN', productId: 'p1', price: 10, total: 10, oid: 'R1', oname: 'Đơn', rx: true, ts: 1 };
  c.setDb({ products: [{ id: 'p1', name: 'Cam', stock: 10, costPrice: 1 }], prescriptions: [], updatedAt: 0, moneyUnit: 'dong',
    transactions: [{ ...base, id: 'old', qty: 0.03, thang: 3 }, { ...base, id: 'new', qty: 0.03, thang: 3, g: 10 }] });
  c.openTxEdit('old');
  assert.equal(els['#txEditQty'].value, '10');
  c.openTxEdit('new');
  assert.equal(els['#txEditQty'].value, '10');
});

test('2.21.5 restoreFromFile: authLost hoặc đang refreshing thì chặn, không confirm, không tải, không đổi dữ liệu', () => {
  const raw = JSON.stringify({ app: 'quan-ly-kho', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'Mới', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [] } });
  const keep = { products: [{ id: 'keep', name: 'Giữ', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' };
  for (const set of ['setAuthLost', 'setRefreshing']) {
    const downloads = [], msgEl = makeEl(); let asked = 0;
    const doc = bakDoc({}, downloads);
    doc.querySelector = (q) => q === '#toast' ? makeEl() : q === '#toastMsg' ? msgEl : null;
    const c = loadClient({ document: doc, Blob: class {}, FileReader: readerOf(raw), confirm: () => { asked++; return true; },
      fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 2 }) }) });
    c.setDb(structuredClone(keep));
    c[set](true);
    c.restoreFromFile({ size: raw.length });
    assert.equal(asked, 0, set);
    assert.equal(downloads.length, 0, set);
    assert.equal(c.getDb().products[0].name, 'Giữ', set);
    assert.ok(msgEl.textContent, set + ' phải có toast lý do');
  }
});

test('2.21.5 firstUse: cử chỉ đầu là nút khôi phục thì KHÔNG tự sao lưu và giữ listener; cử chỉ khác thì có', () => {
  const handlers = {}, downloads = [];
  const doc = bakDoc(handlers, downloads);
  doc.readyState = 'complete';
  const store = new Map();
  const localStorage = { getItem: (k) => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem() {} };
  const c = loadClient({ document: doc, Blob: class {}, localStorage, setTimeout: () => 0, setInterval() { return 0; }, clearInterval() {}, fetch: async () => { throw new Error('offline'); } });
  c.getDb().products.push({ id: 'p1', name: 'A', stock: 1, costPrice: 1 });
  const fire = (target) => handlers.click[handlers.click.length - 1]({ target });
  fire({ closest: (q) => q === '[data-action=restore-file]' ? {} : null });
  assert.equal(downloads.length, 0, 'bấm nút khôi phục không được tự tải');
  assert.ok(handlers.click.length, 'listener còn');
  fire({ closest: () => null });
  assert.equal(downloads.length, 1);
});

test('2.21.5 tài liệu *.md không chứa ký tự điều khiển (vd \b, \a do gõ \ trong đường dẫn)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === 'node_modules' || e.name === '.git') continue; const q = d + '/' + e.name; if (e.isDirectory()) walk(q); else if (e.name.endsWith('.md')) files.push(q); } };
  walk(root);
  for (const f of files) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, f);
});

test('2.24.0 chartTicks: vạch đẹp 4-5 vạch, số nguyên, đỉnh >= giá trị lớn nhất', () => {
  const c = loadClient();
  assert.deepEqual(Array.from(c.chartTicks(5600)), [0, 2000, 4000, 6000]);
  assert.deepEqual(Array.from(c.chartTicks(2000)), [0, 500, 1000, 1500, 2000]);
  assert.deepEqual(Array.from(c.chartTicks(0)), [0, 1]);
  assert.deepEqual(Array.from(c.chartTicks(8340)), [0, 2500, 5000, 7500, 10000]);
  for (const v of [1, 7, 99, 1234, 87654, 4100000, 9e9]) {
    const t = c.chartTicks(v);
    assert.ok(t.length >= 2 && t.length <= 5, 'số vạch ' + v + ': ' + t.length);
    assert.ok(t[t.length - 1] >= v && t.every(Number.isInteger), 'đỉnh/nguyên ' + v);
  }
});

function deskChart(today, txs, hoverX) {
  const calls = [];
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, a, t.fillStyle, t.strokeStyle]); return { width: 0 }; }), set: (t, k, v) => { t[k] = v; return true; } });
  const mk = () => ({ value: '', textContent: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] || null; }, classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} }, focus() {}, select() {} });
  const cv = { offsetParent: {}, offsetLeft: 0, offsetTop: 0, clientWidth: 970, clientHeight: 400, parentNode: { clientWidth: 970 }, width: 0, height: 0, getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 970, height: 400 }) };
  const els = { '#syncLine': mk(), '#statsChart': cv, '#chartMonth': mk(), '#chartImpVal': mk(), '#chartExpVal': mk(), '#chartPrfVal': mk(), '#chartTipSr': mk(), '#chartTip': mk(), '#chartYrL': mk(), '#chartPrev': mk(), '#chartNext': mk() };
  const FakeDate = fakeClock(...today);
  const R = makeEl(); R.classList = { contains: k => k === 'desktop', add() {}, remove() {}, toggle() {} };
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: R, body: makeEl(), querySelector(s) { return els[s] || null; }, querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {} };
  const c = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH, getComputedStyle: () => ({ getPropertyValue: k => (k === '--chart-imp' ? '#44DAFE' : k === '--chart-exp' ? '#FFA33D' : '') }) });
  c.setDb({ products: [{ id: 'p1', name: 'A', stock: 9, costPrice: 1 }], prescriptions: [], updatedAt: 0, moneyUnit: 'dong', transactions: txs });
  c.renderChart();
  if (hoverX != null) { c.onChartMove({ type: 'mousemove', clientX: hoverX, clientY: 100 }); }
  return { c, calls, els };
}
const DESK_TX = [
  { id: 'a', date: '2025-12-03', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 4000000 },
  { id: 'b', date: '2025-12-20', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 1500000, cost: 1000000 },
  { id: 'c', date: '2025-11-30', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 9000000 },
  { id: 'd', date: '2026-11-18', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 2300000, cost: 1500000 },
  { id: 'e', date: '2026-12-01', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 7000000, cost: 1 }
];

test('2.25.0 chartYearStep kẹp 2000..2100', () => {
  const st = loadClient().chartYearStep;
  assert.equal(st(2026, -1), 2025); assert.equal(st(2026, 1), 2027);
  assert.equal(st(2000, -1), 2000, 'chặn ở 2000'); assert.equal(st(2100, 1), 2100, 'chặn ở 2100');
});

const DESK_TODAY = [2026, 10, 18, 12];
const dayX = i => (i + 0.5) * 970 / 30; // tâm cột ngày i (0-based) ở canvas 970 rộng, chế độ Ngày 30 ngày

test('2.34.0 desktop mặc định: chế độ Ngày, tháng này, CHỌN SẴN hôm nay (18/11/2026) với Nhập/Bán/Lợi nhuận; 30 nhãn 01..30; không nhãn trục Y; màu cột; giao dịch tháng khác không lẫn', () => {
  const { c, calls, els } = deskChart(DESK_TODAY, DESK_TX);
  assert.deepEqual(Array.from(c.getChartDay()), ['D', 2026, 11]);
  assert.equal(els['#chartMonth'].textContent, '18/11/2026');
  assert.equal(els['#chartImpVal'].textContent, c.fmtMoneyInt(0)); assert.equal(els['#chartExpVal'].textContent, c.fmtMoneyInt(2300000));
  assert.equal(els['#chartPrfVal'].textContent, c.fmtMoneyInt(800000), 'lợi nhuận = 2.300.000 - cost 1.500.000');
  assert.equal(els['#chartTip'].attrs['data-m'], 'D');
  const texts = calls.filter(x => x[0] === 'fillText').map(x => x[1][0]);
  assert.deepEqual(Array.from(texts), Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')), 'chỉ nhãn trục X 01..30, không số trục Y');
  const d = c.chartData();
  assert.equal(d.expK.reduce((x, y) => x + y, 0), 2300000); assert.equal(d.impK.reduce((x, y) => x + y, 0), 0);
  c.chartModeSet('Y'); // 2025 có cả Nhập lẫn Bán
  const fills = new Set(calls.filter(x => x[0] === 'fill').map(x => x[2]));
  assert.ok(fills.has('#44DAFE') && fills.has('#FFA33D'), 'Nhập cyan, Bán cam');
});

test('2.34.0 nhãn trục X trong viên tròn: 30 viên/lần vẽ, viền .25, mục chọn viền .6 + nền .18; năm: viên dài 40; vạch dọc .25 ở mục hiện', () => {
  const r = deskChart(DESK_TODAY, DESK_TX);
  assert.equal(r.calls.filter(x => x[0] === 'arc').length, 60, '2 cung/viên x 30');
  const strokes = r.calls.filter(x => x[0] === 'stroke').map(x => x[3]);
  assert.equal(strokes.filter(s => s === 'rgba(255,255,255,.6)').length, 1, 'đúng 1 viền .6 (hôm nay)');
  assert.equal(strokes.filter(s => s === 'rgba(255,255,255,.25)').length, 29);
  assert.equal(r.calls.filter(x => x[0] === 'fill' && x[2] === 'rgba(255,255,255,.18)').length, 1);
  const fr = r.calls.filter(x => x[0] === 'fillRect' && x[2] === 'rgba(255,255,255,.25)'); assert.equal(fr.length, 1, 'vạch dọc ở mục hiện');
  const arcs = r.calls.filter(x => x[0] === 'arc'); assert.equal(arcs[0][1][2], 10.5, 'bán kính 10.5 = viên cao 21');
  const w0 = arcs[1][1][0] - arcs[0][1][0]; assert.ok(Math.abs(w0) < 1e-9, 'ngày: hai cung cùng tâm (hình tròn 21)');
  r.c.chartModeSet('Y');
  const ar = r.calls.filter(x => x[0] === 'arc').slice(-4);
  assert.ok(Math.abs((ar[1][1][0] - ar[0][1][0]) - 19) < 1e-9, 'năm: viên dài 40 (tâm cách 40-21=19)');
});

test('2.34.0 rê = xem tạm, rời chuột trả về mục đang giữ; bấm = giữ, bấm cột/nhãn khác để đổi; đổi chế độ/tháng bỏ giữ', () => {
  const { c, els } = deskChart(DESK_TODAY, DESK_TX);
  c.onChartMove({ type: 'mousemove', clientX: dayX(2), clientY: 100 });
  assert.equal(els['#chartMonth'].textContent, '03/11/2026', 'rê = xem tạm');
  c.onChartMove({ type: 'mouseleave' });
  assert.equal(els['#chartMonth'].textContent, '18/11/2026', 'rời chuột về mặc định (chưa giữ)');
  c.onChartClick({ clientX: dayX(4), clientY: 100 }); assert.equal(c.getChartSel(), 4);
  c.onChartMove({ type: 'mousemove', clientX: dayX(9), clientY: 100 }); assert.equal(els['#chartMonth'].textContent, '10/11/2026');
  c.onChartMove({ type: 'mouseleave' }); assert.equal(els['#chartMonth'].textContent, '05/11/2026', 'rời chuột về mục đang giữ');
  c.onChartClick({ clientX: dayX(4), clientY: 100 }); assert.equal(c.getChartSel(), 4, 'bấm lại cùng cột vẫn giữ (không bỏ)');
  c.onChartClick({ clientX: dayX(6), clientY: 385 }); assert.equal(c.getChartSel(), 6, 'bấm vào nhãn trục (vùng viên) cũng giữ');
  c.chartYearGo(-1); assert.equal(c.getChartSel(), -1, 'đổi tháng bỏ giữ');
  assert.equal(els['#chartMonth'].textContent, '--/10/2026', 'kỳ không chứa hôm nay: không chọn gì');
  assert.equal(els['#chartPrfVal'].textContent, '—');
  c.onChartClick({ clientX: dayX(0), clientY: 100 }); c.chartModeSet('M'); assert.equal(c.getChartSel(), -1, 'đổi chế độ bỏ giữ');
});

test('2.34.0 mặc định mỗi chế độ: Tháng = tháng này (11/2026), Năm = năm nay; kỳ khác thì không chọn', () => {
  const { c, els } = deskChart(DESK_TODAY, DESK_TX);
  c.chartModeSet('M'); assert.equal(els['#chartMonth'].textContent, '11/2026'); assert.equal(els['#chartTip'].attrs['data-m'], 'M');
  assert.equal(els['#chartExpVal'].textContent, c.fmtMoneyInt(2300000), 'T11/2026 = 2.300.000 (T11/2025 và 12/2026 không lẫn)');
  c.chartYearGo(-1); assert.equal(els['#chartMonth'].textContent, '--/2025'); assert.equal(els['#chartYrL'].textContent, 2025);
  c.chartModeSet('Y'); assert.equal(els['#chartMonth'].textContent, '2026'); assert.equal(els['#chartTip'].attrs['data-m'], 'Y');
  assert.equal(els['#chartExpVal'].textContent, c.fmtMoneyInt(9300000)); assert.equal(els['#chartImpVal'].textContent, c.fmtMoneyInt(0));
  assert.equal(c.chartData().n, 2, 'năm: 2025..2026 (năm sớm nhất có giao dịch tới năm nay)');
  assert.deepEqual(Array.from(c.chartData().labels), ['2025', '2026']);
});

test('2.34.0 chartYears: từ năm có giao dịch sớm nhất tới năm nay; trống = chỉ năm nay; ngày rác/trước 2000 bỏ qua', () => {
  const c = loadClient();
  assert.deepEqual(Array.from(c.chartYears(DESK_TX, 2026)), [2025, 2026]);
  assert.deepEqual(Array.from(c.chartYears([], 2026)), [2026]);
  assert.deepEqual(Array.from(c.chartYears([{ date: '2022-01-05' }, { date: 'x' }, { date: '1999-01-01' }, { date: '2023-02-02' }, null], 2026)), [2022, 2023, 2024, 2025, 2026]);
  assert.deepEqual(Array.from(c.chartYears([{ date: '2028-01-01' }], 2026)), [2026, 2027, 2028], '2.37.0: có cột năm sau');
  assert.deepEqual(Array.from(c.chartYears([{ date: '2101-01-01' }], 2026)), [2026], 'trên 2100 bỏ qua');
});

test('2.34.0 lợi nhuận cột: có cost (kể cả 0) / thiếu cost = qty x costPrice hiện tại / vị đã xóa = 0 vốn / NHẬP không tính / ngày-tháng-năm khác không lẫn / cộng dồn', () => {
  const c = loadClient(), P = [{ id: 'p1', costPrice: 100 }];
  const tx = [
    { date: '2026-11-03', type: 'BAN', productId: 'p1', qty: 2, total: 1000, cost: 300 },
    { date: '2026-11-03T09:00:00', type: 'BAN', productId: 'p1', qty: 2, total: 500 },
    { date: '2026-11-03', type: 'BAN', productId: 'p1', qty: 5, total: 200, cost: 0 },
    { date: '2026-11-03', type: 'BAN', productId: 'gone', qty: 5, total: 40 },
    { date: '2026-11-03', type: 'NHAP', productId: 'p1', qty: 9, total: 99999 },
    { date: '2026-11-04', type: 'BAN', productId: 'p1', qty: 1, total: 7000, cost: 1 },
    { date: '2026-10-03', type: 'BAN', productId: 'p1', qty: 1, total: 6000, cost: 1 },
    { date: '2025-11-03', type: 'BAN', productId: 'p1', qty: 1, total: 5000, cost: 1 }
  ];
  const r = c.chartDayTotals(tx, 2026, 11, P);
  assert.equal(r.profK[2], (1000 - 300) + (500 - 200) + (200 - 0) + (40 - 0), 'cost / qty*costPrice / cost=0 / vị đã xóa');
  assert.equal(r.profK[3], 6999); assert.equal(r.profK[0], 0);
  assert.equal(r.impK[2], 99999, 'NHẬP chỉ vào cột Nhập'); assert.equal(r.expK[2], 1740, 'Bán = total, không trừ vốn');
  assert.equal(r.profK.reduce((a, b) => a + b, 0), 1240 + 6999, 'T10/2026 và T11/2025 không lẫn');
  const m = c.chartBuckets(tx, P, 12, k => (k.slice(0, 4) === '2026' ? parseInt(k.slice(5, 7), 10) - 1 : -1));
  assert.equal(m.profK[10], 1240 + 6999); assert.equal(m.profK[9], 5999);
  assert.equal(c.chartDayTotals(tx, 2026, 11).profK[2], 700 + 500 + 200 + 40, 'không truyền products: vốn thiếu cost = 0, không lỗi');
});

test('2.34.0 nghiệm thu: cột hôm nay = profitDay, tháng này = profitMonth, năm nay = profitYear của computeStats (cùng dữ liệu, 3 chế độ)', () => {
  const { c } = deskChart(DESK_TODAY, DESK_TX);
  const s = c.computeStats(DESK_TX, [{ id: 'p1', costPrice: 1 }], '2026-11-18');
  assert.equal(s.profitDay, 800000);
  assert.equal(c.chartData().profK[17], s.profitDay, 'ngày');
  c.chartModeSet('M'); assert.equal(c.chartData().profK[10], s.profitMonth, 'tháng');
  /* 2.40.0: ô Năm = năm sổ âm (từ Tết 17/02/2026); cột Năm của biểu đồ vẫn theo dương lịch → so với tổng tay. */
  assert.equal(s.profitYear, 800000, 'năm sổ âm 2026: chỉ đơn 18/11/2026 (đơn 12/2025 thuộc năm sổ 2025)');
  const sx = c.computeStats(DESK_TX, [{ id: 'p1', costPrice: 1 }], '2026-12-01');
  c.chartModeSet('M'); assert.equal(c.chartData().profK[11], sx.profitMonth, 'T12/2026 (cost = 1, vốn 1)');
});

test('2.34.0 phím ← →: bắt đầu từ mặc định (hôm nay), dừng ở hai đầu (không quay vòng); chưa có mặc định → → cột đầu, ← cột cuối; hàm thuần chartKeyStep', () => {
  const c0 = loadClient(), k = c0.chartKeyStep;
  assert.equal(k(-1, 17, 30, 1), 18); assert.equal(k(-1, 17, 30, -1), 16); assert.equal(k(5, 17, 30, 1), 6, 'đã giữ: đi từ cột giữ');
  assert.equal(k(29, 17, 30, 1), 29, 'dừng ở cuối'); assert.equal(k(0, 17, 30, -1), 0, 'dừng ở đầu');
  assert.equal(k(-1, -1, 30, 1), 0); assert.equal(k(-1, -1, 30, -1), 29);
  const { c, els } = deskChart(DESK_TODAY, DESK_TX);
  c.chartKey(1); assert.equal(els['#chartMonth'].textContent, '19/11/2026'); assert.equal(c.getChartSel(), 18);
  for (let i = 0; i < 40; i++) c.chartKey(1); assert.equal(els['#chartMonth'].textContent, '30/11/2026');
  for (let i = 0; i < 40; i++) c.chartKey(-1); assert.equal(els['#chartMonth'].textContent, '01/11/2026');
  c.chartYearGo(-1); c.chartKey(-1); assert.equal(els['#chartMonth'].textContent, '31/10/2026', 'kỳ không có hôm nay: ← từ cuối');
  assert.ok(/e\.key === 'ArrowLeft' \|\| e\.key === 'ArrowRight'/.test(PAGE) && /fb\.focus\(\{ preventScroll: true \}\)/.test(PAGE), 'có xử lý phím + tự focus vùng Thống kê khi mở tab');
  assert.ok(/<div class="card__body" tabindex="-1">\s*<div class="thk">/.test(PAGE));
});

test('2.34.0 bước kỳ: Ngày qua ranh giới năm (12/2026 → 01/2027), Tháng 2000..2100, Năm không có bước; ‹ › vô hiệu ở hai mốc', () => {
  const { c, els } = deskChart(DESK_TODAY, DESK_TX);
  c.chartYearGo(1); c.chartYearGo(1); assert.deepEqual(Array.from(c.getChartDay()), ['D', 2027, 1]); assert.equal(els['#chartYrL'].textContent, '01/2027');
  c.chartModeSet('M'); c.setChartYr(2001); c.chartYearGo(-1); assert.equal(els['#chartPrev'].disabled, true); c.chartYearGo(-1); assert.equal(c.getChartYr(), 2000);
  c.setChartYr(2099); c.chartYearGo(1); assert.equal(els['#chartNext'].disabled, true); c.chartYearGo(1); assert.equal(c.getChartYr(), 2100);
  assert.equal(c.chartData().impK.concat(c.chartData().expK).reduce((x, y) => x + y, 0), 0, 'năm trống vẫn 12 nhóm');
  c.setChartYr(2026); c.chartModeSet('Y'); c.chartYearGo(1); assert.equal(c.getChartYr(), 2026, 'chế độ Năm: không đổi kỳ');
  assert.ok(/if \(cb\.open\) \{ chartModeSet\('D'\)/.test(PAGE), 'mở tab Thống kê: về năm/tháng hiện tại + chế độ Ngày');
});

test('2.34.0 giao diện: 3 nút Năm|Tháng|Ngày (Ngày chọn sẵn), không còn 4 ô số, chip Lợi nhuận xanh lá + Tổng tồn kho tím sát phải (chỉ desktop), CSS ngoài khối desktop; trần 20736 còn nguyên', () => {
  assert.ok(/id="chartModeY" aria-pressed="false">Năm<\/button><button type="button" id="chartModeM" aria-pressed="false">Tháng<\/button><button type="button" id="chartModeD" class="on" aria-pressed="true">Ngày<\/button>/.test(PAGE));
  assert.ok(PAGE.includes('html.desktop .thk__m{display:inline-flex;height:26px;') && PAGE.includes('.thk__m button.on{background:rgba(255,255,255,.18)'));
  assert.ok(!deskBlock().includes('thk__m') && !/thk__n|thk__g/.test(PAGE));
  const tip = PAGE.slice(PAGE.indexOf('id="chartTip"'), PAGE.indexOf('id="chartTipSr"'));
  const ids = [...tip.matchAll(/chart-chip--(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, ['imp', 'exp', 'prf', 'stk'], 'Nhập · Bán · Lợi nhuận · (trống) · Tồn kho');
  assert.ok(/^\.chart-chip--prf,\.chart-chip--stk\{display:none\}$/m.test(PAGE), 'gốc ẩn 2 chip mới; 2.35.0 điện thoại bật lại bằng html:not(.desktop)');
  assert.ok(PAGE.includes('html.desktop #chartTip .chart-chip--stk{margin-left:auto}') && PAGE.includes('.chart-chip--prf .chart-chip__sw{background:#4ade80}') && PAGE.includes('.chart-chip--stk .chart-chip__sw{background:#a78bfa}'));
  assert.ok(!/chartMonths|data-s4/.test(PAGE));
  assert.ok(Buffer.byteLength(deskBlock()) <= 20736);
});

test('2.25.0 dòng đồng bộ thanh bên (#syncLine): ổn có giờ, mất mạng, bị từ chối; chấm đỏ khi lỗi, xanh khi ổn', () => {
  const { c, els } = deskChart([2026, 10, 18, 12], []);
  const L = els['#syncLine'];
  c.renderSyncLine(); assert.equal(L.textContent, 'Đang kết nối…'); assert.equal(L.attrs['data-st'], 'ok');
  c.setLastSyncOk(new Date(2026, 10, 18, 9, 5).getTime()); c.setLastFresh(c.nowMs()); c.renderSyncLine();
  assert.equal(L.textContent, 'Đã đồng bộ 09:05'); assert.equal(L.attrs['data-st'], 'ok');
  c.noteSyncFailure('x', true, true);
  assert.equal(L.textContent, 'Mất kết nối — đang thử lại…'); assert.equal(L.attrs['data-st'], 'err');
  c.noteSyncFailure('x', false);
  assert.equal(L.textContent, 'Chưa lưu được'); assert.equal(L.attrs['data-st'], 'err');
  c.noteSyncFailure('x', true);
  assert.equal(L.textContent, 'Chưa lưu được', '5xx không phải mất mạng');
  c.setSyncErrorShown(false); c.renderSyncLine();
  assert.equal(L.textContent, 'Đã đồng bộ 09:05'); assert.equal(L.attrs['data-st'], 'ok');
  assert.ok(/\.sbs\[data-st=err\]::before\{[^}]*background:#FF5F57\}/.test(PAGE) && /\.sbs::before\{[^}]*width:7px;height:7px/.test(PAGE));
});

test('2.25.1 #syncLine: dirty quá hạn không lỗi → Chưa đồng bộ; hết dirty → Đã đồng bộ; syncNet ưu tiên hơn', () => {
  const { c, els } = deskChart([2026, 10, 18, 12], []);
  const L = els['#syncLine'];
  c.setLastSyncOk(new Date(2026, 10, 18, 9, 5).getTime()); c.setLastFresh(c.nowMs());
  c.setDirty(true); c.setDirtySince(1); c.renderSyncLine();
  assert.equal(L.textContent, 'Chưa đồng bộ'); assert.equal(L.attrs['data-st'], 'err');
  c.noteSyncFailure('x', true, true);
  assert.equal(L.textContent, 'Mất kết nối — đang thử lại…');
  c.setSyncErrorShown(false); c.setDirty(false); c.setDirtySince(0); c.renderSyncLine();
  assert.equal(L.textContent, 'Đã đồng bộ 09:05'); assert.equal(L.attrs['data-st'], 'ok');
});

test('2.28.0 thanh bên: chân chỉ còn dòng đồng bộ + nút bảng màu (không Tải lại/Thoát); logo và chữ Quản Lý Kho = reload-app, title "Tải lại"; điện thoại không dựng gì', () => {
  const mk = () => ({ children: [], style: {}, setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; }, appendChild(c) { this.children.push(c); return c; } });
  const els = { brandBtn: mk(), brandLogo: mk() };
  const out = runHead({ tauri: true, els }), box = out.body.children[0];
  assert.deepEqual(box.children.map(x => x.className), ['sbr', 'szpick'], 'chân: hàng (đồng bộ + nút bảng màu), 2.38.4 viên HD/FHD (Tauri)');
  assert.deepEqual(box.children[0].children.map(x => x.className), ['sbs', 'sbp', 'bgdots'], '2.31.0: dòng đồng bộ, nút bảng màu ở phải, bảng 7 chấm');
  assert.ok(box.children[0].children.some(x => x.id === 'syncLine'));
  assert.ok(!box.children.some(x => x.className === 'bgdots'), '2.31.0: không còn hàng 7 chấm/chữ Nền ở chân');
  assert.ok(!box.children.some(x => x.className === 'sbb'), 'không còn hàng nút Tải lại/Thoát');
  for (const k of ['brandBtn', 'brandLogo']) { assert.equal(els[k]['data-action'], 'reload-app', k); assert.equal(els[k].title, 'Tải lại', k); }
  assert.ok(!PAGE.includes("'exit-app'") && !PAGE.includes('exitAppClick') && !PAGE.includes("textContent = 'Thoát'"), 'không còn Thoát/exit-app');
  const els2 = { brandBtn: mk(), brandLogo: mk() };
  assert.equal(runHead({ desktop: false, els: els2 }).body.children.length, 0, 'iPhone/pt: không dựng chân thanh bên');
  assert.equal(els2.brandBtn['data-action'], undefined, 'điện thoại giữ brand-tap');
  assert.ok(deskBlock().includes('html.desktop .brand{font-size:13px;font-weight:700;min-height:28px}') && deskBlock().includes('html.desktop .brand__yin{cursor:pointer}'), 'brand cao >= 28, con trỏ tay');
});

/* ===== 2.26.0 Thuốc chén desktop: ô "Tìm đơn đã lưu", ✕ bỏ đơn, dòng đang gõ trong tờ ghi ===== */
function findKit(presets, extra = {}) {
  const attrs = (e) => { e.attrs = {}; e.setAttribute = (k, v) => { e.attrs[k] = String(v); }; e.getAttribute = (k) => (k in e.attrs ? e.attrs[k] : null); return e; };
  const list = attrs(makeEl()); list.querySelectorAll = () => list.children; list.hidden = true;
  Object.defineProperty(list, 'textContent', { get() { return ''; }, set() { list.children.length = 0; } });
  const els = {
    '#remedyFind': attrs(makeEl()), '#remedyFindList': list, '#remedyPreset': makeEl(), '#remedySearch': makeEl(), '#remedyName': makeEl(), '#remedyBody': makeEl(),
    '#remedyThang': makeEl(), '#remedyUnitPrice': makeEl(), '#remedyFindBox': makeEl(), '#remedyOpenName': makeEl(), '#remedyDelPreset': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl()
  };
  const doc = trackDoc(els);
  doc.documentElement.classList.contains = (k) => k === 'desktop';
  doc.createElement = () => attrs(makeEl());
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH, ...extra });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: presets, updatedAt: 1, moneyUnit: 'dong' });
  c.setBase(1);
  const names = () => list.children.map(x => x.children[0].textContent);
  const type = (v) => { els['#remedyFind'].value = v; c.presetFindOpen(); };
  return { c, els, doc, list, names, type };
}
const FIND_RX = [
  { id: 'RX1', name: 'Nguyễn Thị Nga - Đơn Ông Phi', items: [{ productId: 'p1', grams: 46 }], total: 300000, thang: 3 },
  { id: 'RX2', name: 'Bạn Nga', items: [{ productId: 'p1', grams: 45 }], total: 100000, thang: 1 },
  { id: 'RX3', name: 'Đỗ Lan', items: [], total: 0, thang: 1 },
  { id: 'RX4', name: 'Anh Hùng', items: [{ productId: 'p1', grams: 47 }], total: 200000, thang: 2 }
];

test('2.26.0 Tìm đơn đã lưu: khớp trọn từ/cụm từ, không dấu/có dấu/đ; "nga" ra 2 đơn, "ng" không ra và không thả xuống', () => {
  const k = findKit(FIND_RX);
  k.type('nga');
  assert.deepEqual(k.names(), ['Bạn Nga', 'Nguyễn Thị Nga - Đơn Ông Phi'], 'sắp theo tên');
  assert.equal(k.list.hidden, false);
  assert.equal(k.list.children[0].children[1].textContent, '45 g', 'tổng gram mờ bên phải');
  k.type('ng');
  assert.equal(k.list.children.length, 0);
  assert.equal(k.list.hidden, true, 'không có kết quả thì không thả xuống');
  k.type('do lan'); assert.deepEqual(k.names(), ['Đỗ Lan'], 'đ = d, cụm từ');
  k.type('ĐỖ'); assert.deepEqual(k.names(), ['Đỗ Lan']);
  k.type('thi nga'); assert.deepEqual(k.names(), ['Nguyễn Thị Nga - Đơn Ông Phi'], 'cụm từ liên tiếp');
  k.type('  '); assert.equal(k.list.hidden, true, 'ô trống thì đóng');
});

test('2.26.0 Tìm đơn đã lưu: ↑/↓ xoay vòng, Enter chọn dòng sáng (chưa sáng = dòng đầu), chọn xong nạp đơn, xóa ô tìm, trỏ về Tìm vị thuốc; Esc xóa ô', () => {
  const k = findKit(FIND_RX);
  const key = (name) => { let prevented = false; k.c.presetFindKey({ key: name, preventDefault() { prevented = true; } }); return prevented; };
  const sel = () => k.list.children.findIndex(x => x.attrs['aria-selected'] === 'true');
  k.type('nga');
  key('ArrowDown'); assert.equal(sel(), 0);
  key('ArrowDown'); assert.equal(sel(), 1);
  key('ArrowDown'); assert.equal(sel(), 0, 'xoay vòng xuống');
  key('ArrowUp'); assert.equal(sel(), 1, 'xoay vòng lên');
  key('Escape');
  assert.equal(k.els['#remedyFind'].value, '', 'Esc xóa ô');
  assert.equal(k.list.hidden, true);
  k.type('nga');
  assert.equal(key('Enter'), true);
  assert.equal(k.els['#remedyPreset'].value, 'RX2', 'chưa có dòng sáng: chọn dòng đầu (Bạn Nga)');
  assert.equal(k.els['#remedyThang'].value, '1');
  assert.equal(k.els['#remedyFind'].value, '', 'xóa ô tìm sau khi chọn');
  assert.equal(k.list.hidden, true);
  assert.equal(k.doc.activeElement, k.els['#remedySearch'], 'trỏ về ô Tìm vị thuốc');
  assert.equal(k.c.getRemedyItems().length, 1);
  k.type('nga'); key('ArrowDown'); key('ArrowDown'); key('Enter');
  assert.equal(k.els['#remedyPreset'].value, 'RX1', 'dòng thứ 2 đang sáng');
  assert.equal(k.els['#remedyThang'].value, '3');
  assert.equal(k.els['#remedyOpenName'].textContent, 'Nguyễn Thị Nga - Đơn Ông Phi', 'ô phải hiện tên đơn đang mở');
  k.type('zzz');
  assert.equal(key('Enter'), false, 'không có kết quả: Enter không làm gì');
  assert.equal(k.els['#remedyPreset'].value, 'RX1');
});

test('2.26.0 ✕ bỏ đơn đang mở: tờ ghi về trống, giá/thang về mặc định, trỏ về Tìm vị thuốc; không đụng danh sách đơn đã lưu', () => {
  const k = findKit(FIND_RX);
  k.c.pickPresetRow('RX1');
  assert.equal(k.c.getRemedyItems().length, 1);
  const before = JSON.stringify(k.c.getDb().prescriptions);
  k.doc.activeElement = null;
  k.c.closePreset();
  assert.equal(k.els['#remedyPreset'].value, '');
  assert.equal(k.c.getRemedyItems().length, 0);
  assert.equal(k.els['#remedyThang'].value, '1');
  assert.equal(k.els['#remedyUnitPrice'].value, '');
  assert.equal(k.els['#remedyOpenName'].textContent, '');
  assert.equal(k.doc.activeElement, k.els['#remedySearch']);
  assert.equal(JSON.stringify(k.c.getDb().prescriptions), before, 'không xóa/sửa đơn đã lưu');
});

test('2.39.6 Thuốc chén desktop: mọi dòng ghi rồi dòng đang gõ (luôn hiện, cuối), không hàng trống/trang; điện thoại không đổi', () => {
  const mk = (desk) => {
    const tb = makeEl(), pend = makeEl(), pg = makeEl();
    const els = { '#remedyNoteBody': tb, '#remedyBody': pend, '#remedyNotePg': pg };
    const doc = trackDoc(els);
    doc.documentElement.classList.contains = (k) => desk && k === 'desktop';
    doc.createTextNode = () => makeEl();
    Object.defineProperty(tb, 'textContent', { get() { return ''; }, set() { tb.children.length = 0; } });
    const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
    c.setDb({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
    return { c, tb, pend, pg };
  };
  const rows = (n) => Array.from({ length: n }, () => ({ productId: 'p1', grams: 5 }));
  const d = mk(true);
  for (const n of [0, 9, 10, 30]) {
    d.c.setRemedyItems(rows(n)); d.c.setRemedyNotePage(1e9); d.c.renderRemedyNote();
    assert.equal(d.tb.children.length, n, n + ' dòng ghi đủ');
    assert.notEqual(d.pend.hidden, true, 'dòng đang gõ luôn hiện');
    assert.equal(d.pg.hidden, true, 'không số trang');
    assert.equal(d.c.getRemedyNotePage ? d.c.getRemedyNotePage() : 1, 1);
  }
  const m = mk(false);
  m.c.setRemedyItems(rows(25)); m.c.setRemedyNotePage(1e9); m.c.renderRemedyNote();
  assert.equal(m.pg.textContent, 'Trang 3 / 3', 'điện thoại giữ trang 10'); assert.equal(m.tb.children.length, 5);
});

test('2.26.0 gợi ý số lượng: desktop viết "lạng", điện thoại giữ "l"; placeholder Gram chỉ desktop', () => {
  const mk = (desk) => { const doc = trackDoc({}); doc.documentElement.classList.contains = (k) => desk && k === 'desktop'; return loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH }); };
  assert.equal(mk(true).qtyHintText('450', 'g'), '(4,5 lạng)');
  assert.equal(mk(false).qtyHintText('450', 'g'), '(4,5 l)');
  assert.ok(PAGE.includes("qi.placeholder = isDesk() ? (isRetail ? 'SL' : 'Gram') : '0'"));
});

test('2.26.0 cấu trúc: hàng A chỉ 2 ô + ngày ở desktop, #remedyPreset ẩn (không xóa) và còn cho điện thoại; ô tìm đơn ẩn ngoài desktop; không ô tên ở thanh đầu', () => {
  const bar = PAGE.match(/<div class="card__bar">[\s\S]*?<div class="note" id="remedyNote">/)[0];
  assert.match(bar, /id="remedyPreset"/);
  assert.match(bar, /id="remedyFind"[^>]*placeholder="Tìm đơn đã lưu"/);
  assert.doesNotMatch(bar, /id="remedyName"|id="remedySearch"/, 'ô tên đơn không đặt ở thanh đầu');
  assert.ok(PAGE.includes('#remedyPresetBox,#remedyFindBox{display:none}'), 'ngoài desktop ô tìm đơn ẩn');
  const block = PAGE.slice(PAGE.indexOf('/* 2.23.0 chế độ desktop'));
  assert.ok(block.includes('html.desktop #remedyPreset{display:none}') && block.includes('html.desktop #remedyFindBox{position:relative;display:flex'));
  assert.ok(block.includes('html.desktop #remedyBox .card__bar{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}'), 'hai nửa bằng nhau');
  assert.ok(block.includes('html.desktop #remedyFindList{top:38px;max-height:182px}') && block.includes('html.desktop #remedyFindList .sug__item{height:36px}'), 'thả xuống lệch 38, 5 dòng x 36');
  assert.ok(block.includes('html.desktop #remedyList{top:30px;right:auto;width:380px}'), 'gợi ý vị thuốc lệch 30, rộng 380');
  assert.ok(block.includes('html.desktop #remedyBody input.inp.inp--num{width:52px}'), 'ô Gram rộng 52');
  assert.ok(block.includes('html.desktop #remedyNote #remedyThang{width:44px}') && block.includes('html.desktop #remedyNote #remedyUnitPrice{width:58px}'), 'chân tờ ghi: ô thang 44, ô giá 58');
  assert.match(PAGE, /html:not\(\.desktop\) #remedyNote>\.note__list>table:has\(#remedyNoteBody:empty\)>thead\{display:none\}/, 'luật ẩn thead khi rỗng chỉ cho điện thoại');
  assert.ok(!PAGE.includes("rs.placeholder =") && PAGE.includes('placeholder="Nhập tên" aria-label="Tìm vị thuốc cho đơn thuốc chén"'), 'Thuốc chén: ô tìm tên là Nhập tên, JS không đổi chữ');
  assert.ok(PAGE.includes("window.prompt(isDesk() ? 'Tên đơn mới' : 'Tên đơn', '')") && PAGE.includes('if (isDesk() || (window.matchMedia'), 'Lưu đơn chưa có tên: desktop hỏi bằng hộp thoại, không mở ô tên');
});

/* ===== 2.26.1 Thuốc chén desktop: nút "Đơn mới", dòng đang gõ đủ ô, ⋯ trong thẻ; Bán lẻ/Nhập hàng: nút "Xóa hết" ===== */
const act = (name) => ({ getAttribute: (k) => (k === 'data-action' ? name : null) });
function confirmSpy(ans) { const log = []; return { log, fn: (m) => { log.push(m); return ans; } }; }

test('2.26.1 Đơn mới: đang mở đơn có sẵn thì về tờ ghi trống ngay, không hỏi', () => {
  const sp = confirmSpy(false);
  const k = findKit(FIND_RX, { confirm: sp.fn });
  k.c.pickPresetRow('RX1');
  assert.equal(k.c.getRemedyItems().length, 1);
  k.doc.activeElement = null;
  k.c.handleAction(act('new-remedy'));
  assert.deepEqual(sp.log, [], 'không hỏi');
  assert.equal(k.els['#remedyPreset'].value, '');
  assert.equal(k.c.getRemedyItems().length, 0);
  assert.equal(k.doc.activeElement, k.els['#remedySearch']);
});

test('2.28.0 Đơn mới: một tác dụng, KHÔNG hỏi: bỏ dòng đang ghi/ô tìm/ô tìm đơn, thang/giá về mặc định, trang đơn đã lưu về 1, trỏ về Tìm vị thuốc; không xóa đơn đã lưu', () => {
  const sp = confirmSpy(false);
  const rows = [{ productId: 'p1', grams: 5 }, { productId: 'p1', grams: 7 }];
  const b = findKit(FIND_RX, { confirm: sp.fn });
  b.c.setRemedyItems(rows.slice()); b.c.setPresetPage(3);
  b.els['#remedySearch'].value = 'cam'; b.els['#remedyThang'].value = '4'; b.els['#remedyUnitPrice'].value = '90'; b.els['#remedyFind'].value = 'ab';
  b.doc.activeElement = null;
  b.c.handleAction(act('new-remedy'));
  assert.deepEqual(sp.log, [], 'không hỏi xác nhận');
  assert.equal(b.c.getRemedyItems().length, 0);
  assert.equal(b.els['#remedySearch'].value, ''); assert.equal(b.els['#remedyThang'].value, '1'); assert.equal(b.els['#remedyUnitPrice'].value, ''); assert.equal(b.els['#remedyFind'].value, '');
  assert.equal(b.c.getPresetPage(), 1);
  assert.equal(b.doc.activeElement, b.els['#remedySearch']);
  assert.equal(b.c.getDb().prescriptions.length, 4, 'không xóa đơn đã lưu');
});

test('2.26.1 Đơn mới: không có gì để bỏ thì không hỏi, chỉ đưa trỏ về Tìm vị thuốc', () => {
  const sp = confirmSpy(true);
  const k = findKit(FIND_RX, { confirm: sp.fn });
  k.els['#remedyThang'].value = '1';
  k.c.handleAction(act('new-remedy'));
  assert.deepEqual(sp.log, []);
  assert.equal(k.doc.activeElement, k.els['#remedySearch']);
  assert.equal(k.c.getDb().prescriptions.length, 4, 'không đụng đơn đã lưu');
});

test('2.28.0 Xóa đơn luôn hiện ở desktop (điện thoại chỉ khi mở đơn có sẵn); 3 nhánh: đơn đã lưu hỏi rồi xóa; chưa lưu có dòng hỏi "Xóa đơn đang ghi (N dòng)..." rồi sạch; trống không làm gì', () => {
  const rows = [{ productId: 'p1', grams: 5 }, { productId: 'p1', grams: 7 }];
  const d = findKit(FIND_RX); d.c.remedyPresetPick(); assert.equal(d.els['#remedyDelPreset'].hidden, false, 'desktop: hiện dù chưa mở đơn');
  const ph = findKit(FIND_RX); ph.doc.documentElement.classList.contains = () => false; ph.c.remedyPresetPick(); assert.equal(ph.els['#remedyDelPreset'].hidden, true, 'điện thoại: ẩn khi chưa mở đơn');
  const sp = confirmSpy(true); const a = findKit(FIND_RX, { confirm: sp.fn });
  a.c.pickPresetRow('RX2'); a.c.setPresetPage(2);
  a.c.handleAction(act('del-preset'));
  assert.deepEqual(sp.log, ['Xóa đơn "Bạn Nga"? Các giao dịch đã bán vẫn được giữ lại.']);
  assert.deepEqual(a.c.getDb().prescriptions.map(x => x.id), ['RX1', 'RX3', 'RX4']); assert.equal(a.c.getPresetPage(), 1, 'sau xóa về trang 1');
  const no = confirmSpy(false), yes = confirmSpy(true);
  const b = findKit(FIND_RX, { confirm: no.fn }); b.c.setRemedyItems(rows.slice()); b.c.handleAction(act('del-preset'));
  assert.deepEqual(no.log, ['Xóa đơn đang ghi (2 dòng) và ghi lại từ đầu?']); assert.equal(b.c.getRemedyItems().length, 2, 'Hủy giữ nguyên');
  const c2 = findKit(FIND_RX, { confirm: yes.fn }); c2.c.setRemedyItems(rows.slice()); c2.c.handleAction(act('del-preset'));
  assert.equal(c2.c.getRemedyItems().length, 0, 'đồng ý: sạch'); assert.equal(c2.c.getDb().prescriptions.length, 4, 'không đụng đơn đã lưu');
  const e = findKit(FIND_RX, { confirm: yes.fn }); e.c.handleAction(act('del-preset')); assert.equal(yes.log.length, 1, 'không có gì: không hỏi (log cũ vẫn 1 từ ca trên)');
});

test('2.28.0 nạp đơn 12 dòng về TRANG 1 (2 trang), không nhảy trang cuối; ĐƠN ĐÃ LƯU mở ở trang 1 khi vào tab Thuốc chén', () => {
  const big = { id: 'RX9', name: 'Đơn Dài', items: Array.from({ length: 12 }, (_, i) => ({ productId: 'p1', grams: 10 + i })), total: 100000, thang: 1 };
  const k = findKit([big, ...FIND_RX]);
  k.c.setRemedyNotePage(1e9);
  k.c.pickPresetRow('RX9');
  assert.equal(k.c.getRemedyItems().length, 12);
  assert.equal(k.c.getRemedyNotePage(), 1, 'trang 1 / 2');
  assert.ok(PAGE.includes("rbx.addEventListener('toggle', function(){ if (rbx.open) { presetPage = 1; renderPresetList(); } })"), 'vào tab: danh sách đơn về trang 1');
});

test('2.28.0 viên Sao lưu | Thiết bị: chủ (fetch 200) → nút mở /auth/devices; thiết bị khác → lời báo; chờ → "Đang kiểm tra…"; Sao lưu = mặc định; điện thoại (không có viên) không làm gì', async () => {
  const mkb = (v) => { const b = makeEl(); b.attrs = { 'data-view': v }; b.setAttribute = (k, x) => { b.attrs[k] = String(x); }; b.getAttribute = (k) => (k in b.attrs ? b.attrs[k] : null); b.removeAttribute = (k) => { delete b.attrs[k]; }; return b; };
  const bb = [mkb('bak'), mkb('dev')], s1 = makeEl(), s2 = makeEl(), sd = makeEl(); sd.id = 'devSec';
  const bx = makeEl(); bx.querySelectorAll = (q) => (q === '.bakseg .btn' ? bb : [s1, s2, sd]);
  const msg = makeEl(), open = makeEl(), ids = { '#backupBox': bx, '.bakseg': makeEl(), '#devMsg': msg, '#devOpen': open };
  const run = (fetch) => loadClient({ document: trackDoc(ids), fetch, setTimeout() { return 0; }, clearTimeout() {} });
  let c = run(() => Promise.resolve({ status: 200 }));
  const p = c.bakView('dev');
  assert.equal(msg.textContent, 'Đang kiểm tra…'); assert.equal(open.hidden, true); assert.equal(sd.hidden, false); assert.equal(s1.hidden, true, 'ẩn phần Sao lưu');
  assert.equal(bb[1].attrs['aria-current'], 'true'); assert.equal(bb[0].attrs['aria-current'], undefined);
  await p; assert.equal(open.hidden, false, 'chủ: có nút mở quản lý'); assert.match(msg.textContent, /thiết bị chủ/);
  c = run(() => Promise.resolve({ status: 403 }));
  await c.bakView('dev'); assert.equal(msg.textContent, 'Chỉ thiết bị chủ mới quản lý được thiết bị khác.'); assert.equal(open.hidden, true);
  c = run(() => Promise.reject(new Error('mạng')));
  await c.bakView('dev'); assert.equal(open.hidden, true, 'lỗi mạng: không phải chủ');
  await c.bakView('bak'); assert.equal(s1.hidden, false); assert.equal(sd.hidden, true); assert.equal(bb[0].attrs['aria-current'], 'true');
  const ph = loadClient({ document: trackDoc({ '#backupBox': bx }), fetch: () => { throw new Error('không gọi'); } });
  await ph.bakView('dev');
  assert.ok(PAGE.includes("case 'open-devices': location.href = '/auth/devices'") && PAGE.includes("if (bbx.open) { loadBakList(); loadArchives(); bakView('bak'); }"), 'nút mở trang thiết bị; mỗi lần vào tab = Sao lưu');
});

test('2.26.1 dòng đang gõ trống ở desktop có đủ 4 ô: "+", chữ mờ, ô Gram và nút + (vô hiệu); điện thoại vẫn một ô gộp', () => {
  const mk = (desk) => { const k = findKit(FIND_RX); k.doc.documentElement.classList.contains = (c) => desk && c === 'desktop'; k.els['#remedyBody'].id = 'remedyBody'; k.c.resetDrafts(); return k.els['#remedyBody'].children[0]; };
  const d = mk(true);
  assert.equal(d.children.length, 4);
  const inp = d.children[2].children[0], btn = d.children[3].children[0];
  assert.equal(inp.disabled, true); assert.equal(inp.placeholder, 'Gram');
  assert.equal(btn.disabled, true); assert.equal(btn.attrs['data-action'], undefined, 'nút vô hiệu không có data-action');
  const m = mk(false);
  assert.equal(m.children.length, 4, '2.38.28: điện thoại Thuốc chén cũng đủ 4 ô (ô tên vào dòng nhập)');
});

function drKit(extra) {
  const attrs = (e) => { e.attrs = {}; e.setAttribute = (k, v) => { e.attrs[k] = String(v); }; e.getAttribute = (k) => (k in e.attrs ? e.attrs[k] : null); return e; };
  const els = { '#retailSearch': makeEl(), '#retailDate': makeEl(), '#retailBody': makeEl(), '#nhapSearch': makeEl(), '#nhapQty': makeEl(), '#nhapPrice': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl() };
  const doc = trackDoc(els); doc.createElement = () => attrs(makeEl());
  els['#retailDate'].value = '05/11/2026';
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH, ...extra });
  c.setDb({ products: [{ id: 'p1', name: 'Cam thảo', stock: 100, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  return { els, doc, c };
}

test('2.26.1 Xóa hết (Bán lẻ): có dòng nháp thì hỏi "Xóa hết N dòng đang ghi và làm lại từ đầu?"; Hủy giữ nguyên; đồng ý xóa nháp, GIỮ ngày, trỏ về ô tìm vị', () => {
  const no = confirmSpy(false), yes = confirmSpy(true);
  const rows = [{ productId: 'p1', qty: 1, money: 2 }, { productId: 'p1', qty: 2, money: 3 }, { productId: 'p1', qty: 3, money: 4 }];
  const a = drKit({ confirm: no.fn });
  a.c.setRetailItems(rows.slice());
  a.c.handleAction(act('clear-retail'));
  assert.deepEqual(no.log, ['Xóa hết 3 dòng đang ghi và làm lại từ đầu?']);
  assert.equal(a.c.getRetailItems().length, 3);
  const b = drKit({ confirm: yes.fn });
  b.c.setRetailItems(rows.slice()); b.els['#retailSearch'].value = 'ca';
  b.c.handleAction(act('clear-retail'));
  assert.equal(b.c.getRetailItems().length, 0);
  assert.equal(b.els['#retailSearch'].value, '');
  assert.equal(b.els['#retailDate'].value, '05/11/2026', 'giữ ngày đang chọn');
  assert.equal(b.doc.activeElement, b.els['#retailSearch']);
});

test('2.26.1 Xóa hết: không có gì thì không hỏi, không làm gì; chỉ có chữ đang gõ (0 dòng) thì hỏi bản không đếm dòng; Nhập hàng cùng cách', () => {
  const sp = confirmSpy(true);
  const k = drKit({ confirm: sp.fn });
  k.c.handleAction(act('clear-retail')); k.c.handleAction(act('clear-nhap'));
  assert.deepEqual(sp.log, []); assert.equal(k.doc.activeElement, null, 'không làm gì cả, kể cả con trỏ');
  k.els['#retailSearch'].value = 'cam';
  k.c.handleAction(act('clear-retail'));
  assert.deepEqual(sp.log, ['Xóa chữ đang gõ và làm lại từ đầu?']);
  assert.equal(k.els['#retailSearch'].value, '');
  k.els['#nhapQty'].value = '5';
  k.c.setNhapList([{ name: 'A', qty: 1, price: 1 }, { name: 'B', qty: 2, price: 1 }]);
  k.c.handleAction(act('clear-nhap'));
  assert.equal(sp.log[1], 'Xóa hết 2 dòng đang ghi và làm lại từ đầu?');
  assert.equal(k.c.getNhapList().length, 0); assert.equal(k.els['#nhapQty'].value, '');
  assert.equal(k.doc.activeElement, k.els['#nhapSearch']);
});

test('2.26.1 cấu trúc: nút Đơn mới/Xóa hết chỉ do JS desktop tạo (điện thoại không có trong DOM/CSS); ⋯ và + nằm trong thẻ (cột thao tác 34, đệm phải 10); ô Gram không bị cắt chữ', () => {
  assert.ok(PAGE.includes("bx('new-remedy', 'plus', '')") && PAGE.includes("bx('clear-retail', 'trash', 'Xóa hết')") && PAGE.includes("bx('clear-nhap', 'trash', 'Xóa hết')"));
  assert.ok(!PAGE.includes('data-action="new-remedy"') && !PAGE.includes('data-action="clear-retail"') && !PAGE.includes('data-action="clear-nhap"'), 'không có nút trong HTML tĩnh');
  assert.equal(PAGE.split('.bx{').length - 1, 1, 'CSS .bx chỉ một chỗ');
  const block = deskBlock();
  assert.ok(block.includes('html.desktop .bx{height:32px;white-space:nowrap}'), 'nút viên cao 32');
  assert.ok(block.includes('html.desktop .note td .btn--icon{min-height:22px;height:22px;width:22px;min-width:22px}'), '⋯ 22 tròn, không còn 32 tràn mép');
  assert.ok(2 + 22 + 10 <= 34 && 10 >= 8, 'cột 34 = đệm trái 2 + nút 22 + đệm phải 10: nút cách mép thẻ >= 8');
  assert.ok(block.includes('html.desktop .pend input.inp.inp--num{display:block;height:22px;min-height:22px;padding:2px 5px;margin:0 -6px 0 auto}') && block.includes('#remedyBody input.inp.inp--num{width:52px}'), 'Gram rộng 52, đệm 5 để chữ Gram không cụt');
  assert.ok(!block.includes('#remedyBody .empty-cell::before'), 'dấu + dòng trống do ô STT, không đặt hai lần');
});

/* ===== 2.27.0 một luật tìm chung (trọn chữ) + Tải lại/Thoát hỏi nháp ===== */
const LAW_NAMES = ['Cam Thảo', 'Hoàng Cầm', 'Cam Thảo Chích', 'Kỳ chế', 'Hoàng Kỳ', 'Kỷ Tử', 'Đảng Sâm'];
const LAW_CASES = [['cam', ['Cam Thảo', 'Cam Thảo Chích', 'Hoàng Cầm']], ['ky', ['Hoàng Kỳ', 'Kỳ chế', 'Kỷ Tử']], ['ca', []], ['dang', ['Đảng Sâm']], ['', LAW_NAMES.slice().sort()], ['  CAM thao ', ['Cam Thảo', 'Cam Thảo Chích']]];
const lawDb = () => ({
  products: LAW_NAMES.map((name, i) => ({ id: 'p' + i, name, stock: 10, costPrice: 1000 })),
  transactions: [
    { id: 'b1', date: '2026-11-08', type: 'BAN', productId: 'p3', qty: 1, price: 2000, total: 2000, ts: 3000 },
    { id: 'g1', date: '2026-11-05', type: 'BAN', productId: 'p0', qty: 1, price: 2000, total: 2000, ts: 500, oid: 'O1', oname: 'Đơn Ông Phi' },
    { id: 'g2', date: '2026-11-05', type: 'BAN', productId: 'p6', qty: 1, price: 2000, total: 2000, ts: 501, oid: 'O1', oname: 'Đơn Ông Phi' },
    { id: 'n1', date: '2026-11-08', type: 'NHAP', productId: 'p4', qty: 1, price: 1000, total: 1000, ts: 3000 },
    { id: 'n2', date: '2026-11-05', type: 'NHAP', productId: 'p0', qty: 1, price: 1000, total: 1000, ts: 500, oid: 'IM1' },
    { id: 'n3', date: '2026-11-05', type: 'NHAP', productId: 'p5', qty: 1, price: 1000, total: 1000, ts: 501, oid: 'IM1' }
  ], prescriptions: [], updatedAt: 1, moneyUnit: 'dong'
});
test('2.27.0 Kho tồn: ô lọc #invSearch trọn chữ (cam/ky/ca/dang)', () => {
  const inv = makeEl(), cnt = makeEl(), body = makeEl();
  const doc = trackDoc({ '#invSearch': inv, '#invCount': cnt, '#invBody': body });
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc });
  c.setDb(lawDb());
  for (const [q, want] of LAW_CASES) {
    inv.value = q; c.renderInventory();
    assert.equal(cnt.textContent, want.length + ' vị thuốc', 'invSearch "' + q + '"');
  }
});
test('2.27.0 Lịch sử nhập/bán: trọn chữ theo tên vị VÀ tên đơn; hàng gộp khớp qua vị trong đơn', () => {
  const c = loadClient();
  c.setDb(lawDb());
  const n = (kind, q) => c.historyData(kind, null, q).rows.length;
  assert.equal(n('imp', 'cam'), 1, 'nhập: cam -> chỉ hàng gộp IM1 (có Cam Thảo)');
  assert.equal(n('imp', 'ca'), 0, 'nhập: ca không ra');
  assert.equal(n('imp', 'ky'), 2, 'nhập: ky -> Hoàng Kỳ + gộp (Kỷ Tử)');
  assert.equal(n('imp', ''), 2);
  assert.equal(n('exp', 'cam'), 1, 'bán: cam -> đơn gộp qua vị Cam Thảo');
  assert.equal(n('exp', 'ca'), 0, 'bán: ca không ra');
  assert.equal(n('exp', 'dang'), 1, 'bán: dang -> đơn gộp qua vị Đảng Sâm');
  assert.equal(n('exp', 'ky'), 1, 'bán: ky -> Kỳ chế lẻ');
  assert.equal(n('exp', 'ong phi'), 1, 'bán: tên đơn "Đơn Ông Phi" cụm từ');
  assert.equal(n('exp', 'ch'), 0, 'bán lẻ: "ch" chưa trọn chữ của Kỳ chế');
  assert.equal(n('imp', 'oa'), 0, 'nhập lẻ: "oa" chưa trọn chữ của Hoàng Kỳ');
  assert.equal(n('exp', 'on'), 0, 'bán: "on" chưa trọn chữ');
});
test('2.27.0 ô tìm vị thuốc cùng bộ ví dụ', () => {
  const c = loadClient();
  c.setDb(lawDb());
  for (const [q, want] of LAW_CASES) assert.deepEqual(c.matchProducts(q).map(p => p.name).sort(), want, 'matchProducts "' + q + '"');
});
test('2.28.0 Tải lại: hỏi đúng chữ khi có nháp, không hỏi khi sạch; đồng ý thì tải lại (không đăng xuất)', () => {
  const msgs = []; let reloads = 0, ans = false;
  const c = loadClient({ confirm(m) { msgs.push(m); return ans; }, location: { href: 'x', reload() { reloads++; } } });
  c.setDirty(false); c.setRetailItems([]); c.setRemedyItems([]); c.setNhapList([]);
  c.reloadAppClick(); assert.equal(reloads, 1); assert.equal(msgs.length, 0, 'sạch: không hỏi');
  c.setDirty(true); c.reloadAppClick(); assert.equal(reloads, 2); assert.equal(msgs.length, 0, 'chỉ dirty (đã lưu trên máy): không hỏi'); reloads = 1; c.setDirty(false);
  c.setRemedyItems([{ id: 1 }]);
  c.reloadAppClick(); assert.match(msgs.pop(), /^Còn đơn đang soạn chưa lưu\. Tải lại sẽ mất đơn đang soạn \(các thay đổi đã lưu trên máy vẫn giữ/); assert.equal(reloads, 1, 'từ chối: không tải lại');
  ans = true; c.reloadAppClick(); assert.equal(reloads, 2, 'đồng ý: tải lại');
  const sb0 = PAGE.indexOf('var sbf = document.createElement'); assert.ok(sb0 > 0);
  assert.doesNotMatch(PAGE.slice(sb0, sb0 + 1200), /logout|đăng xuất|cookie/i, 'thanh bên không có đường đăng xuất/xóa cookie');
});
/* ---------- 2.29.0: Bán lẻ + Nhập hàng desktop giống app Mac (dòng đang gõ = dòng n+1, ô phẳng, Enter đổi ô) ---------- */
function deskKit29(desk, els) {
  els['#toast'] = els['#toast'] || makeEl(); els['#toastMsg'] = els['#toastMsg'] || makeEl();
  const doc = trackDoc(els);
  doc.documentElement.classList.contains = (k) => desk && k === 'desktop';
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH });
  c.setDb({ products: [{ id: 'p1', name: 'A', stock: 1000, costPrice: 1000, updatedAt: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  return { c, doc, els };
}
const clearKids29 = (e) => { Object.defineProperty(e, 'textContent', { get() { return ''; }, set() { e.children.length = 0; } }); return e; };
const listen29 = (e) => { e.ls = {}; e.addEventListener = (t, f) => { (e.ls[t] = e.ls[t] || []).push(f); }; return e; };
const key29 = (host, target) => { let pd = false; for (const f of host.ls.keydown) f({ key: 'Enter', defaultPrevented: false, target, preventDefault() { pd = true; } }); return pd; };

test('2.29.0 Bán lẻ desktop: dòng gõ trống đủ 5 ô, ô tiền chữ mờ "Tiền (nghìn)" không số 0, ô SL "SL"; điện thoại một ô trống như cũ', () => {
  const pend = makeEl(); pend.id = 'retailBody';
  const d = deskKit29(true, { '#retailBody': pend });
  d.c.orderEmpty(pend, 5, '');
  const tr = pend.children[0];
  assert.equal(tr.children.length, 5, 'STT, tên, SL, tiền, nút +');
  const qi = tr.children[2].children[0], mi = tr.children[3].children[0];
  assert.equal(mi.placeholder, 'Tiền (nghìn)'); assert.equal(mi.value, ''); assert.equal(mi.disabled, true);
  assert.equal(qi.placeholder, 'SL'); assert.equal(tr.children[4].children[0].disabled, true);
  const p2 = makeEl(); p2.id = 'retailBody';
  const m = deskKit29(false, { '#retailBody': p2 });
  m.c.orderEmpty(p2, 5, '');
  assert.equal(p2.children[0].children.length, 5, 'điện thoại (2.38.20): dòng nhập trống đủ 5 ô, ô tên chứa ô nhập tên');
  assert.equal(p2.children[0].children[2].children[0].placeholder, 'SL'); assert.equal(p2.children[0].children[3].children[0].placeholder, 'Giá');
  assert.ok(PAGE.includes("mi.placeholder = isDesk() ? 'Tiền (nghìn)' : '0'"));
});

/* 2.39.6: khung cuộn giả cho noteTo: dòng (rect top/bottom) nằm trong .note__list (rect 100..600, đầu bảng 28px). */
function fakeList39(rowTop, rowBottom) {
  const list = { scrollTop: 50, getBoundingClientRect: () => ({ top: 100, bottom: 600 }), querySelector: () => ({ offsetHeight: 28 }) };
  const row = makeEl(); row.closest = (q) => q === '.note__list' ? list : null; row.getBoundingClientRect = () => ({ top: rowTop, bottom: rowBottom });
  return { list, row };
}

test('2.39.6 Nhập hàng desktop: mọi dòng + dòng gõ cuối, không hàng trống/trang; chọn vị hoặc thêm dòng cuộn khung tới dòng gõ; điện thoại không đổi', () => {
  const mk = (desk, f) => {
    const tb = clearKids29(makeEl()), pend = f ? f.row : makeEl(), box = makeEl();
    if (!f) pend.children.push(makeEl()); else pend.children = [makeEl()];
    const k = deskKit29(desk, { '#nhapListBox': box, '#nhapListBody': tb, '#nhapPendingBody': pend });
    return { ...k, tb, pend };
  };
  const rows = (n) => Array.from({ length: n }, () => ({ pid: 'p0', name: 'X', qty: 1, price: 1000 }));
  const d = mk(true);
  for (const n of [0, 9, 30]) { d.c.setNhapList(rows(n)); d.c.renderNhapList(); assert.equal(d.tb.children.length, n); assert.notEqual(d.pend.hidden, true); }
  const f = fakeList39(900, 930), e = mk(true, f);
  e.c.setNhapList(rows(30)); e.c.nhapPick({ id: 'p1', name: 'A', costPrice: 0 });
  assert.equal(f.list.scrollTop, 50 + 330, 'cuộn đúng tới đáy dòng gõ');
  const g = fakeList39(300, 330), h = mk(true, g); h.c.nhapPick({ id: 'p1', name: 'A', costPrice: 0 });
  assert.equal(g.list.scrollTop, 50, 'dòng gõ đã thấy: không cuộn');
  const m = mk(false, fakeList39(900, 930));
  m.c.setNhapList(rows(30)); m.c.renderNhapList(); m.c.nhapPick({ id: 'p1', name: 'A', costPrice: 0 });
  assert.equal(m.tb.children.length, 30, 'điện thoại: danh sách đủ như cũ');
});

test('2.29.0 Nhập hàng Enter: desktop SL -> ô tiền (không thêm), ô tiền -> thêm dòng + trỏ ô tìm; dòng sai báo lỗi trỏ ở ô lỗi; điện thoại giữ cũ (Enter ở SL có giá thì thêm)', () => {
  const mk = (desk) => {
    const form = listen29(makeEl()), q = makeEl(), p = makeEl(), s = makeEl();
    q.tagName = p.tagName = 'INPUT'; q.id = 'nhapQty'; p.id = 'nhapPrice';
    s.value = 'A'; q.value = '2'; p.value = '5';
    const k = deskKit29(desk, { '#nhapForm': form, '#nhapQty': q, '#nhapPrice': p, '#nhapSearch': s });
    k.c.bindEvents();
    return { ...k, form, q, p, s };
  };
  const d = mk(true);
  assert.equal(key29(d.form, d.q), true);
  assert.equal(d.doc.activeElement, d.p, 'SL -> ô tiền'); assert.equal(d.c.getNhapList().length, 0, 'chưa thêm');
  key29(d.form, d.p);
  assert.equal(d.c.getNhapList().length, 1, 'Enter ở ô tiền thêm dòng'); assert.equal(d.doc.activeElement, d.s, 'trỏ về ô tìm vị');
  d.q.value = ''; d.s.value = 'A'; d.p.value = '5'; d.doc.activeElement = d.p;
  key29(d.form, d.p);
  assert.equal(d.c.getNhapList().length, 1, 'dòng sai không thêm'); assert.equal(d.doc.activeElement, d.q, 'trỏ ở ô SL (ô lỗi), không nhảy sang ô tìm');
  assert.equal(d.els['#toastMsg'].textContent, 'Nhập số lượng lớn hơn 0');
  const m = mk(false);
  key29(m.form, m.q);
  assert.equal(m.c.getNhapList().length, 1, 'điện thoại: Enter ở SL (đã có giá) thêm luôn');
});

test('2.29.0 Bán lẻ Enter: desktop SL -> ô tiền; ô tiền trống báo lỗi, trỏ ở ô tiền, không thêm; đủ thì thêm; điện thoại Enter ở SL vẫn thử thêm', () => {
  const mk = (desk) => {
    const body = listen29(makeEl()), qe = makeEl(), me = makeEl();
    qe.tagName = me.tagName = 'INPUT'; qe.value = '3'; me.value = '';
    qe.classList = { contains: (c) => c === 'retail-qty', add() {}, remove() {}, toggle() {} };
    me.classList = { contains: (c) => c === 'retail-money', add() {}, remove() {}, toggle() {} };
    const row = { getAttribute() { return 'p1'; }, querySelector(sel) { return sel === '.retail-qty' ? qe : sel === '.retail-money' ? me : null; } };
    body.id = 'retailBody'; body.querySelector = (sel) => sel === 'tr[data-pid]' ? row : null;
    const k = deskKit29(desk, { '#retailBody': body, '#retailBody tr[data-pid]': row, '.retail-money': me, '.retail-qty': qe });
    k.c.bindEvents();
    return { ...k, body, qe, me };
  };
  const d = mk(true);
  key29(d.body, d.qe);
  assert.equal(d.doc.activeElement, d.me, 'SL -> ô tiền'); assert.equal(d.c.getRetailItems().length, 0); assert.equal(d.els['#toastMsg'].textContent, '');
  key29(d.body, d.me);
  assert.equal(d.c.getRetailItems().length, 0, 'tiền trống: không thêm'); assert.equal(d.doc.activeElement, d.me, 'trỏ ở ô tiền');
  assert.equal(d.els['#toastMsg'].textContent, 'Nhập thành tiền lớn hơn 0');
  d.me.value = '500'; key29(d.body, d.me);
  assert.equal(d.c.getRetailItems().length, 1); assert.equal(d.c.getRetailItems()[0].amount, 500000);
  const m = mk(false);
  key29(m.body, m.qe);
  assert.equal(m.els['#toastMsg'].textContent, 'Nhập thành tiền lớn hơn 0', 'điện thoại: Enter ở SL vẫn thử thêm dòng (như cũ)');
});

test('2.39.6 Bán lẻ desktop: chọn vị mới cuộn khung tới dòng gõ; chọn vị trùng cuộn tới dòng đang sửa (nằm trên đầu bảng ghim)', () => {
  const tb = clearKids29(makeEl()), f = fakeList39(900, 930), pend = clearKids29(f.row);
  pend.id = 'retailBody';
  const d = deskKit29(true, { '#retailNoteBody': tb, '#retailBody': pend, '#retailNotePg': makeEl(), '#retailNotePager': makeEl() });
  d.c.setRetailItems(Array.from({ length: 30 }, () => ({ pid: 'p0', kg: 1, amount: 1000 })));
  d.c.setNotePage(1);
  d.c.pickSuggest('retail', 'p1');
  assert.equal(d.c.getNotePage(), 1); assert.equal(tb.children.length, 30);
  assert.equal(f.list.scrollTop, 50 + 330, 'cuộn tới dòng gõ');
  assert.ok(PAGE.includes("if (eq2) { focusNS(eq2); eq2.select(); noteTo(eq2.closest('tr')); }"), 'vị trùng: cuộn tới dòng sửa');
  const g = fakeList39(80, 110); g.list.scrollTop = 200;
  d.c.noteTo(g.row);
  assert.equal(g.list.scrollTop, 200 - (100 + 28 - 80), 'dòng khuất trên đầu bảng: cuộn lên vừa đủ');
});

test('2.29.0 cấu trúc: 3 tờ ghi gộp dòng gõ + dòng trống vào bảng tờ ghi; tiêu đề SL (kg)/Giá bán; ô phẳng không viền, gợi ý đổi nằm trái ô SL không đè', () => {
  assert.ok(PAGE.includes("[['remedyNoteBody', 'remedyBody'], ['retailNoteBody', 'retailBody'], ['nhapListBody', 'nhapPendingBody']]"));
  assert.match(PAGE, /<th class="num" scope="col">SL \(kg\)<\/th>\s*<th scope="col" class="num">Giá bán<\/th>/);
  for (const id of ['retailBody', 'remedyBody', 'nhapPendingBody']) assert.ok(PAGE.includes('<tbody id="' + id + '" class="pend">'), id + ' có class pend');
  const b = deskBlock();
  assert.ok(b.includes('html.desktop :is(#retailBody,#remedyBody,#nhapPendingBody) .inp{background:none;border-color:transparent;box-shadow:none}'), 'ô phẳng không viền');
  assert.ok(b.includes('html.desktop .pend input.inp.inp--num{display:block;height:22px;min-height:22px;padding:2px 5px;margin:0 -6px 0 auto}'), 'ô SL căn phải trong cột: chip gợi ý (right:96px) nằm trái ô');
  assert.ok(b.includes('html.desktop .pend td .qty-hint--label{padding:0;border:0;background:none}'), 'gợi ý đổi là chữ mờ, không viên');
  assert.ok(b.includes('html.desktop .pend .c-num::before{content:"+";font-size:13px}') && b.includes('html.desktop .pend .empty-cell::after{content:"Tên vị thuốc"}'));
  assert.ok(b.includes('html.desktop .pend .c-money input:placeholder-shown{padding-inline:0;font-size:13px;margin-right:-1px}'), '2.31.0b: "Tiền (nghìn)" 13px vừa ô (bỏ đệm khi còn chữ mờ)');
  assert.ok(Buffer.byteLength(b) <= 20736);
});

test('2.30.3 Nhập hàng desktop: nút "Lưu đơn", dòng "Tổng tiền nhập (nghìn)" theo tổng các dòng; "Giá nhập gần nhất" ẩn ở desktop nhưng còn ở title; điện thoại giữ nhãn cũ', () => {
  const mk = (desk) => {
    const lbl = makeEl(), ft = makeEl(), pn = makeEl(), hint = makeEl(), tot = makeEl();
    const k = deskKit29(desk, { '#nhapListBox': makeEl(), '#nhapListBody': makeEl(), '#nhapSaveLabel': lbl, '#nhapFootTot': ft, '#nhapPendName': pn, '#nhapHint': hint, '#nhapSearch': { value: 'A' }, '#nhapTotal': tot });
    return { ...k, lbl, ft, pn, hint };
  };
  const rows = [{ pid: 'p0', name: 'X', qty: 2, price: 5000 }, { pid: 'p1', name: 'Y', qty: 1.5, price: 100000 }];
  const d = mk(true);
  d.c.setNhapList(rows); d.c.renderNhapList();
  assert.equal(d.lbl.textContent, 'Lưu đơn');
  assert.equal(d.ft.textContent, '160'); // 2*5 + 1,5*100 = 160 nghìn
  d.c.setNhapList([]); d.c.renderNhapList();
  assert.equal(d.ft.textContent, '0'); assert.equal(d.lbl.textContent, 'Lưu đơn');
  d.hint.textContent = 'Giá nhập gần nhất: 85/kg'; d.hint.hidden = false; d.c.calcNhap();
  assert.equal(d.pn.title, 'Giá nhập gần nhất: 85/kg');
  d.hint.hidden = true; d.c.calcNhap(); assert.equal(d.pn.title, '');
  const m = mk(false);
  m.c.setNhapList(rows); m.c.renderNhapList();
  assert.equal(m.lbl.textContent, 'Lưu nhập hàng (2)', 'điện thoại: nhãn cũ');
  assert.equal(m.ft.textContent, '160');
  const css = PAGE;
  assert.ok(css.includes('.nhap-foot__tot{display:none}'), 'điện thoại ẩn dòng tổng chân');
  assert.ok(css.includes('html.desktop :is(.nhap-pend__tot,.nhap-hint){display:none}'), 'desktop ẩn chữ giá nhập gần nhất');
  assert.ok(css.includes('html.desktop .nhap-foot__tot{display:block;'), 'desktop hiện tổng chân');
  assert.ok(!css.includes('html.desktop .nhap-hint:not([hidden])'));
});

test('2.30.4 desktop theo Mac: tên mờ dòng gõ Nhập hàng/Bán lẻ "Chọn vị thuốc ở ô trên" (Thuốc chén giữ "Tên vị thuốc"); placeholder desktop Nhập tên/SL/Giá (nghìn); điện thoại giữ nguyên', () => {
  for (const desk of [true, false]) {
    const pn = makeEl();
    const k = deskKit29(desk, { '#nhapPendName': pn, '#nhapSearch': { value: '' }, '#nhapTotal': makeEl(), '#nhapHint': makeEl() });
    k.c.calcNhap();
    assert.equal(pn.textContent, 'Chọn vị thuốc ở ô trên', 'desk=' + desk);
  }
  assert.ok(PAGE.includes('html.desktop #retailBody .empty-cell::after{content:"Chọn vị thuốc ở ô trên"}'), 'Bán lẻ desktop');
  assert.ok(PAGE.includes('html.desktop .pend .empty-cell::after{content:"Tên vị thuốc"}'), 'Thuốc chén giữ chữ cũ');
  assert.ok(PAGE.includes("if (D) [['retailSearch', 'Nhập tên'], ['nhapSearch', 'Nhập tên'], ['nhapQty', 'SL'], ['nhapPrice', 'Giá (nghìn)']]"), 'placeholder chỉ khi desktop');
  assert.ok(PAGE.includes('id="nhapSearch" type="text" autocomplete="off" placeholder="Nhập tên"') && PAGE.includes('id="nhapQty" type="number" step="any" min="0" max="1000000" inputmode="decimal" placeholder="0"'), 'điện thoại giữ placeholder HTML');
});

test('2.30.4b desktop: ô tìm tên Nhập hàng/Bán lẻ "Nhập tên"; dòng gõ không cao hơn dòng dữ liệu (c-del không đệm dọc); dòng gõ Thuốc chén phẳng như Bán lẻ/Nhập hàng', () => {
  assert.ok(!PAGE.includes("['retailSearch', 'Tìm vị thuốc']") && !PAGE.includes("['nhapSearch', 'Tìm vị thuốc']"), 'không còn Tìm vị thuốc ở Nhập hàng/Bán lẻ');
  assert.ok(PAGE.includes('html.desktop .note :is(td,th):is(.c-act,.c-del){text-align:left;padding:0 10px 0 2px}'), 'ô nút cuối không đệm dọc (dòng gõ = dòng dữ liệu)');
  assert.ok(PAGE.includes('html.desktop :is(#retailBody,#remedyBody,#nhapPendingBody) .inp{background:none;border-color:transparent;box-shadow:none}'), 'dòng gõ Thuốc chén phẳng');
});

test('2.30.4c desktop: 4 ô tìm tên (Bán lẻ, Nhập hàng, Kho tồn, Thuốc chén) đều "Nhập tên", không JS nào đổi thành Tìm vị thuốc; Tìm đơn đã lưu giữ nguyên', () => {
  ['retailSearch', 'nhapSearch', 'invSearch', 'remedySearch'].forEach((id) => {
    assert.match(PAGE, new RegExp('id="' + id + '"[^>]*placeholder="Nhập tên"'), id + ' là Nhập tên');
  });
  assert.ok(!PAGE.includes("placeholder = 'Tìm vị thuốc'") && !/rs\.placeholder/.test(PAGE), 'không gán Tìm vị thuốc');
  assert.ok(PAGE.includes('id="remedyFind" type="search" autocomplete="off" placeholder="Tìm đơn đã lưu"'), 'Tìm đơn đã lưu giữ nguyên');
});

test('2.30.5 desktop chỉ hai tông chữ (--text, --muted) + đỏ: không xanh/tím, text2 = chính, liên kết đậm + gạch chân mờ không đổi màu khi rê', () => {
  const b = deskBlock();
  assert.ok(b.includes('html.desktop[data-bg]{--text2:var(--text);--brand-text:var(--text);--green-text:var(--text);--blue-text:var(--text)}'), 'token xanh/tím/text2 về chữ chính');
  const colors = [...b.matchAll(/[^-\w]color:([^;}]+)/g)].map(m => m[1]);
  assert.ok(colors.length > 0 && colors.every(c => ['var(--text)', 'var(--muted)', 'var(--sel-fg)', '#fff'].includes(c)), 'màu chữ desktop chỉ chính/phụ/chữ trên nút: ' + colors.join());
  assert.ok(!/#e2e8f0|--blue-text:#|--brand-text:#/.test(b), 'không còn màu lẻ/xanh/tím/mờ thứ ba');
  assert.ok(b.includes('html.desktop .linkbtn{text-decoration-color:rgba(255,255,255,.3)}') && b.includes('html.desktop .linkbtn:hover{color:var(--text)}'));
  assert.match(PAGE, /\.linkbtn\{[^}]*font-weight:700;[^}]*text-decoration:underline/, 'liên kết đậm + gạch chân');
});

/* ===== 2.31.0 thu gọn khung desktop theo app Mac ===== */
test('2.31.0 thanh bên 180: nút tab cao tối thiểu 30 (nhãn dài xuống 2 dòng, không cắt …), chữ 12,5 đậm, icon 18 cách chữ 6, đệm ngang 10; bỏ hàng Nền, nút bảng màu cùng dòng đồng bộ', () => {
  const b = deskBlock();
  assert.ok(b.includes('html.desktop{--sw:180px;') && b.includes('margin:calc(58px + var(--sth)) 10px 0') && PAGE.includes('html.desktop{--sth:216px}'), 'thanh bên rộng 180, đệm trong 10');
  const tab = /html\.desktop \.tab\{([^}]*)\}/.exec(b)[1];
  assert.ok(tab.includes('min-height:var(--tab-h)') && b.includes('--tab-h:30px;') && tab.includes('padding:6px 10px 6px 34px') && tab.includes('font-size:12.5px;font-weight:700') && tab.includes('display:block') && !/white-space:nowrap|text-overflow|overflow:hidden|height:\d+px;min-height/.test(tab), 'không height cố định, không nowrap/ellipsis (34 = đệm 10 + icon 18 + cách 6)');
  assert.ok(b.includes('html.desktop .tab__ic{position:absolute;left:10px;') && b.includes('width:18px;height:18px'));
  assert.ok(b.includes('html.desktop .tab__l2{display:inline-block}'), '"khôi phục" xuống dòng cả cụm');
  assert.ok(b.includes('html.desktop .sbr{position:relative;display:flex;') && b.includes('html.desktop .sbp .ico{width:22px;height:22px}') && b.includes('html.desktop .bgdots{display:none;') && b.includes('html.desktop .bgdots.is-open{display:flex}'));
  assert.ok(!/html[^{]*\.bgdots::before/.test(b), 'desktop không còn chữ "Nền"');
  assert.ok(PAGE.includes('<symbol id="i-palette"'));
  // JS: bấm nút mở/đóng bảng; chọn chấm xong đóng + lưu như cũ
  const out = runHead({ tauri: true }), sr = out.body.children[0].children[0], [sy, pb, w] = sr.children;
  assert.equal(sy.id, 'syncLine'); assert.equal(pb.getAttribute('aria-label'), 'Màu nền'); assert.equal(pb.title, 'Màu nền');
  pb.onclick({ stopPropagation() {} });
  assert.ok(w.classList.contains('is-open') && pb['aria-expanded'] === 'true', 'bấm nút: mở');
  w.children[3].onclick();
  assert.ok(!w.classList.contains('is-open') && out.store.desktopBg === 'emerald' && out.attrs['data-bg'] === 'emerald', 'chọn xong: đóng, vẫn lưu desktopBg');
});

/* 2.39.7: bộ đo giả: khung (box) cao h, thead 30, --tab-h 30px; đổi h rồi vẽ lại như khi đổi cỡ cửa sổ. */
function fitKit39(desk, els, h) {
  els['#toast'] = makeEl(); els['#toastMsg'] = makeEl();
  const doc = trackDoc(els);
  doc.documentElement.classList.contains = (k) => desk && k === 'desktop';
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc, setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH, getComputedStyle: () => ({ getPropertyValue: (v) => v === '--tab-h' ? ' 30px' : '' }) });
  const d = { c, doc, els };
  const g = { h };
  for (const k of Object.keys(els)) if (/^#\w+Box \.tw$|^#remedyPresetRows$/.test(k)) Object.defineProperty(els[k], 'clientHeight', { get: () => g.h });
  for (const k of Object.keys(els)) if (/ \.tw$/.test(k)) els[k].querySelector = (q) => q === 'thead' ? { offsetHeight: 30 } : null;
  return { ...d, g };
}
function fitClient39(desk, kind, h, n) {
  const body = clearKids29(makeEl()), pager = clearKids29(makeEl()), tw = makeEl();
  const box = kind === 'rpre' ? body : tw;
  const els = kind === 'inv' ? { '#invBody': body, '#invPager': pager, '#invBox .tw': tw } : kind === 'rpre' ? { '#remedyPresetRows': body, '#remedyPresetPager': pager } : { ['#' + kind + 'Body']: body, ['#' + kind + 'Pager']: pager, ['#' + kind + 'Box .tw']: tw };
  const k = fitKit39(desk, els, h);
  k.c.setDb({ products: Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'V' + String(i).padStart(3, '0'), stock: 1, costPrice: 1000 })),
    transactions: Array.from({ length: n }, (_, i) => ({ id: 't' + i, date: '2026-11-' + String(1 + i % 20).padStart(2, '0'), type: kind === 'exp' ? 'BAN' : 'NHAP', productId: 'p0', qty: 1, price: 1000, total: 1000, cost: 500, ts: i + 1, retail: true })),
    prescriptions: Array.from({ length: n }, (_, i) => ({ id: 'd' + i, name: 'Đơn ' + String(i).padStart(3, '0'), items: [{ productId: 'p0', grams: 10 }] })), updatedAt: 1, moneyUnit: 'dong' });
  const render = () => kind === 'inv' ? k.c.renderInventory() : kind === 'rpre' ? k.c.renderPresetList() : k.c.renderHistory(kind);
  const rows = () => body.children.filter(r => !r.disabled);
  return { ...k, body, pager, box, render, rows };
}

test('2.39.7 Kho tồn / Lịch sử nhập / Lịch sử bán / đơn đã lưu desktop: dòng = --tab-h; số dòng/trang = số dòng vừa khung, đổi cỡ thì tính lại và giữ bản ghi đang xem; điện thoại giữ 10', () => {
  const b = deskBlock();
  assert.ok(b.includes('html.desktop :is(#invBox,#impBox,#expBox) .tw{flex:1;min-height:0;overflow:hidden}') && !b.includes('html.desktop table:is(.inv,.his){height:100%}'), 'khung không cuộn, bảng không kéo giãn');
  assert.ok(b.includes('html.desktop table:is(.inv,.his) td{height:var(--tab-h);'), 'dòng bảng = biến tab');
  assert.ok(/html\.desktop \.rp-row\{[^}]*flex:none;height:var\(--tab-h\);/.test(b), 'dòng đơn đã lưu = biến tab');
  assert.ok(b.includes('html.desktop :is(#invPager,#impPager,#expPager){flex:none;'), 'phân trang ghim đáy thẻ');
  assert.ok(!/blankRow|note__blank/.test(PAGE), 'không hàng trống vẽ giả');
  const th = /html\.desktop table:is\(\.inv,\.his\) th\{([^}]*)\}/.exec(b)[1];
  assert.ok(th.includes('text-transform:none') && th.includes('font-size:13px') && th.includes('color:var(--muted)') && !/uppercase/.test(th), 'tiêu đề chữ thường, cỡ thân, màu phụ');
  assert.ok(/\.note th\{[^}]*letter-spacing:\.06em/.test(b) && /th\{text-align:left;font-size:11px;letter-spacing:\.05em;text-transform:uppercase/.test(PAGE), 'tờ ghi giữ IN HOA');
  assert.ok(b.includes('td.c-act .btn--icon{min-height:calc(var(--tab-h) - 6px);height:calc(var(--tab-h) - 6px)}'), 'nút hàng theo biến tab, dòng không cao hơn --tab-h');
  assert.ok(/aria-selected', on \? 'true' : 'false'\);\s*\}\s*refitLists\(\);/.test(PAGE), 'đổi tab: đo lại số dòng');
  assert.ok(/addEventListener\('resize', function\(\)\{ clearTimeout\(rft\); rft = setTimeout\(refitLists, 100\); \}\)/.test(PAGE), 'đổi cỡ cửa sổ: đo lại số dòng');
  for (const kind of ['inv', 'imp', 'exp', 'rpre']) {
    const head = kind === 'rpre' ? 0 : 30;
    /* HD: khung 590 (trừ đầu 30) → 18 dòng; FHD: khung 950 → 30 dòng (số đo Edge) */
    const d = fitClient39(true, kind, kind === 'rpre' ? 568 : 590, 100);
    d.render();
    assert.equal(d.rows().length, Math.floor(((kind === 'rpre' ? 568 : 590) - head) / 30), kind + ' HD: số dòng vừa khung');
    assert.equal(d.pager.children[0].textContent, 'Trang 1 / ' + Math.ceil(100 / 18), kind + ' HD: số trang');
    if (kind === 'inv') d.c.setInvPage(4); else if (kind === 'rpre') d.c.setPresetPage(4); else d.c[kind === 'imp' ? 'setImpPage' : 'setExpPage'](4);
    d.render();
    const first = d.rows()[0].children.map ? d.rows()[0].children.map(x => x.textContent).join('|') : String(d.rows()[0].textContent);
    d.g.h = kind === 'rpre' ? 928 : 950; d.render();
    const rows2 = d.rows().map(r => r.children.map ? r.children.map(x => x.textContent).join('|') : String(r.textContent));
    assert.equal(rows2.length, 30, kind + ' FHD: 30 dòng');
    assert.ok(rows2.includes(first), kind + ': đổi cỡ vẫn thấy dòng đầu đang xem (trang ' + (54 / 30 + 1 | 0) + ')');
    d.g.h = 0; d.render(); assert.equal(d.rows().length, 30, kind + ': khung ẩn (đo 0) giữ số dòng lần trước');
    const m = fitClient39(false, kind, 590, 100); m.render();
    assert.equal(m.rows().length, 10, kind + ' điện thoại: 10');
  }
});

test('2.31.0 Thống kê desktop: biểu đồ nhận phần cao còn lại (4 ô số đã bỏ từ 2.34.0)', () => {
  assert.ok(deskBlock().includes('html.desktop .chart{flex:1;min-height:0;height:auto}'));
});

test('2.31.0 Thuốc chén: nút "Đơn mới" thay bằng nút + tròn 32 bên phải ô Nhập tên (cùng nền/viền ô viên), đúng data-action new-remedy; ô ngày luôn 1 dòng', () => {
  assert.ok(!PAGE.includes("bx('new-remedy', 'plus', 'Đơn mới')"), 'không còn nút chữ Đơn mới');
  assert.ok(PAGE.includes("var nw = bx('new-remedy', 'plus', ''); nw.className += ' btn--icon bx--o'; nw.title = 'Đơn mới'; nw.setAttribute('aria-label', 'Đơn mới'); bl.appendChild(nw);"), 'nút + nằm trong nửa trái, sau ô Nhập tên');
  assert.ok(!/br\.appendChild\(nw\)/.test(PAGE));
  const b = deskBlock();
  assert.ok(!b.includes('bx--o{'), '2.38.22: nút + Đơn mới dùng chung token (viền --border, nền trong suốt)');
  assert.ok(b.includes('html.desktop .btn--icon{min-width:32px;padding:3px}') && b.includes('html.desktop .bx{height:32px;white-space:nowrap}'), '32x32 + bo 999 = tròn');
  assert.ok(b.includes('html.desktop :is(input,select).inp,html.desktop .btn{border-radius:999px}'));
  assert.ok(/html:is\(\.desktop,\.pt\)\[data-bg\] \.inp\{background-color:rgba\(255,255,255,\.10\);border-color:rgba\(255,255,255,\.14\)\}/.test(PAGE), 'ô viên .10/.14');
  assert.ok(PAGE.includes("rb.insertBefore(bl, rp); rb.appendChild(br);") && PAGE.includes("br.appendChild(document.getElementById('remedyFindBox')); br.appendChild(rb.querySelector('.card__bar-date'));"), 'hàng: Thuốc chén | Nhập tên | + | Tìm đơn đã lưu | ngày');
  assert.ok(b.includes('html.desktop .card__bar-title{font-size:15px;font-weight:700;white-space:nowrap}'), 'tiêu đề không gãy dòng');
});

test('2.31.0b cỡ chữ desktop không nhỏ hơn app Mac (px CSS = pt Mac): token chính đạt chuẩn; không zoom/scale/vw/rem/clamp co chữ', () => {
  const block = deskBlock();
  const fsz = sel => { const i = block.indexOf('\n' + sel + '{'); assert.ok(i >= 0, 'thiếu quy tắc ' + sel); const m = /font-size:([\d.]+)px/.exec(block.slice(i, block.indexOf('}', i))); assert.ok(m, 'thiếu font-size ' + sel); return +m[1]; };
  const MIN = { 'html.desktop .tab': 12.5, 'html.desktop .card__bar-title': 15, 'html.desktop .note td': 13, 'html.desktop .note th': 10, 'html.desktop .note__head': 10, 'html.desktop table:is(.inv,.his) th': 13, 'html.desktop .thk__t': 15, 'html.desktop .btn': 13, 'html.desktop #chartTip': 13, 'html.desktop #chartTip .chart-chip': 13, 'html.desktop :is(.sug__meta,table.his .muted:not(.num))': 13, 'html.desktop .rp-row': 13, 'html.desktop .sbs': 10, 'html.desktop .pend .c-money input:placeholder-shown': 13, 'html.desktop .note .inp': 13, 'html.desktop input.inp.inp--num': 15 };
  for (const [sel, min] of Object.entries(MIN)) assert.ok(fsz(sel) >= min, sel + ' >= ' + min + 'px');
  assert.ok(!/zoom|scale\(|\dvw|clamp\(|\drem\b|calc\([^)]*v[wh]/.test(block.replace(/translateY\(-50%\)/g, '').replace(/100vh/g, '')), 'chữ không co theo cửa sổ');
  assert.ok(!/(^|\n)html\s*\{[^}]*font-size/.test(PAGE), 'không đặt font-size gốc html');
});

/* ===== 2.31.1 sửa nhỏ desktop ===== */
test('2.31.1 dòng danh sách Kho tồn / Lịch sử nhập / Lịch sử bán: mọi ô nowrap 1 dòng, cột tên chiếm phần còn lại và cắt "…" (không cỡ chữ nhỏ hơn), Lịch sử bán: ô tìm co để dòng đếm cùng hàng tiêu đề', () => {
  const b = deskBlock();
  assert.ok(b.includes('html.desktop table:is(.inv,.his) td{height:var(--tab-h);padding:1px 8px;white-space:nowrap}'), 'mọi ô nowrap');
  assert.ok(b.includes('html.desktop :is(.inv td:first-child,.his td:nth-child(2)){width:100%;max-width:0;overflow:hidden;text-overflow:ellipsis}'), 'tên/đơn gộp chiếm phần còn lại, cắt "…"');
  assert.ok(b.includes('html.desktop #expBox .card__bar-search{flex-basis:80px}'), 'Lịch sử bán: dòng "n giao dịch · bán gần nhất" cùng hàng tiêu đề');
  assert.ok(!/\.his td:first-child\{[^}]*white-space:normal/.test(b) && !/table:is\(\.inv,\.his\) td\{[^}]*font-size/.test(b), 'không thu nhỏ chữ, không cho xuống dòng lại');
});

/* ===== 2.32.0 Kho tồn: lọc Gần hết / Hết hàng ===== */
const STOCK_NAMES = [['Cam Thảo', 0, 'out'], ['Bạch Chỉ', 1e-9, 'out'], ['Đảng Sâm', 0.5, 'low'], ['Hoàng Kỳ', 1.0, 'low'], ['Kỷ Tử', 1.001, ''], ['Đương Quy', -2, 'out']];
function stockFixture() {
  const els = {};
  for (const k of ['#invSearch', '#invCount', '#invBody', '#invLowN', '#invOutN', '#invLowBtn', '#invOutBtn', '#invRecN', '#invRecBtn']) els[k] = makeEl();
  const doc = trackDoc(els);
  doc.createTextNode = () => makeEl();
  const c = loadClient({ document: doc });
  c.setDb({ products: STOCK_NAMES.map(([name, stock], i) => ({ id: 'p' + i, name, stock, costPrice: 1000 })), transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const act = a => c.handleAction({ getAttribute: k => (k === 'data-action' ? a : null) });
  return { els, c, act, rows: () => els['#invBody'].children.filter(r => r.className === 'is-row').length };
}
test('2.32.0 Kho tồn: ngưỡng gần hết/hết hàng theo ca biên 0 / 1e-9 / 0,5 / 1,0 / 1,001 / -2; số đếm trên toàn kho', () => {
  const f = stockFixture();
  f.c.renderInventory();
  assert.equal(f.els['#invLowN'].textContent, 2, 'gần hết: 0,5 và 1,0 (1 kg tính là gần hết; 1,001 thì không)');
  assert.equal(f.els['#invOutN'].textContent, 3, 'hết hàng: 0, 1e-9, -2');
  assert.equal(f.els['#invCount'].textContent, '6 vị thuốc');
  f.act('inv-low'); assert.equal(f.c.getInvFilter(), 'low'); assert.equal(f.els['#invCount'].textContent, '2 vị thuốc');
  f.act('inv-out'); assert.equal(f.c.getInvFilter(), 'out', 'chỉ một lọc một lúc'); assert.equal(f.els['#invCount'].textContent, '3 vị thuốc');
  assert.equal(f.els['#invLowN'].textContent, 2, 'số đếm không đổi khi lọc');
  f.act('inv-out'); assert.equal(f.c.getInvFilter(), ''); assert.equal(f.els['#invCount'].textContent, '6 vị thuốc', 'bấm lại bỏ lọc');
});
test('2.32.0 Kho tồn: lọc AND ô Nhập tên, đổi lọc về trang 1, danh sách rỗng báo không tìm thấy', () => {
  const f = stockFixture();
  f.c.renderInventory();
  f.act('inv-low'); f.els['#invSearch'].value = 'ky'; f.c.renderInventory();
  assert.equal(f.els['#invCount'].textContent, '1 vị thuốc', 'low + "ky" -> Hoàng Kỳ (Kỷ Tử là 1,001 nên không)');
  assert.equal(f.els['#invLowN'].textContent, 2, 'số đếm không phụ thuộc ô tìm');
  f.act('inv-out'); assert.equal(f.els['#invCount'].textContent, '0 vị thuốc');
  assert.ok(f.els['#invBody'].children.some(r => r.className === 'is-empty'));
  f.els['#invSearch'].value = '';
  f.c.setInvPage(3); f.act('inv-low'); assert.equal(f.c.getInvPage(), 1, 'đổi lọc -> trang 1');
});
test('2.32.0 Kho tồn: HTML có 3 nút (Gần hết, Hết hàng, Đối chiếu chỉ icon + chấm số lệch), CSS desktop vẫn trong trần', () => {
  const inv = PAGE.slice(PAGE.indexOf('id="invBox"'), PAGE.indexOf('<div class="tw">', PAGE.indexOf('id="invBox"')));
  for (const id of ['invLowBtn', 'invOutBtn', 'invLowN', 'invOutN', 'invRecBtn', 'invRecN']) assert.equal((PAGE.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id);
  assert.match(inv, /data-action="inv-low"[^>]*aria-label="Gần hết"/); assert.match(inv, /data-action="inv-out"[^>]*aria-label="Hết hàng"/);
  assert.doesNotMatch(inv.slice(inv.indexOf('data-action="reconcile"')), /card__bar-lbl|>Đối chiếu tồn kho</, 'Đối chiếu chỉ còn icon');
  assert.ok(deskBlock().length <= 20736);
});

// ===== 2.33.0: Thống kê theo NGÀY =====
const DAY_TX = [
  { id: '1', date: '2026-11-03', type: 'NHAP', total: 1000000 },
  { id: '2', date: '2026-11-03T09:00:00', type: 'NHAP', total: 250000 },
  { id: '3', date: '2026-11-03', type: 'BAN', total: 700000, cost: 1 },
  { id: '4', date: '2026-11-30', type: 'BAN', total: 50000 },
  { id: '5', date: '2026-10-31', type: 'NHAP', total: 9e6 },
  { id: '6', date: '2026-12-01', type: 'BAN', total: 8e6 },
  { id: '7', date: '2025-11-03', type: 'NHAP', total: 7e6 }
];

test('2.33.0 chartDaysIn: 28/29/30/31 ngày, năm nhuận (chia 100 không, chia 400 có)', () => {
  const c = loadClient();
  assert.equal(c.chartDaysIn(2026, 2), 28); assert.equal(c.chartDaysIn(2028, 2), 29);
  assert.equal(c.chartDaysIn(2100, 2), 28); assert.equal(c.chartDaysIn(2000, 2), 29);
  for (const m of [4, 6, 9, 11]) assert.equal(c.chartDaysIn(2026, m), 30);
  for (const m of [1, 3, 5, 7, 8, 10, 12]) assert.equal(c.chartDaysIn(2026, m), 31);
});

test('2.33.0 chartDayTotals: cộng dồn cùng ngày, Nhập/Bán tách riêng (không trừ vốn), tháng/năm khác không lọt, ngày trống = 0, đủ số ngày', () => {
  const c = loadClient(), r = c.chartDayTotals(DAY_TX, 2026, 11);
  assert.equal(r.n, 30); assert.equal(r.impK.length, 30); assert.equal(r.expK.length, 30);
  assert.equal(r.impK[2], 1250000, 'cộng dồn 2 phiếu nhập cùng ngày (date có giờ vẫn tính)');
  assert.equal(r.expK[2], 700000, 'Bán = total, không trừ vốn');
  assert.equal(r.expK[29], 50000);
  assert.equal(r.impK.reduce((a, b) => a + b, 0), 1250000, 'T10/T12/2025 không lọt');
  assert.equal(r.expK.reduce((a, b) => a + b, 0), 750000);
  assert.equal(r.impK[0], 0);
  assert.equal(c.chartDayTotals(DAY_TX, 2026, 10).impK[30], 9e6, 'tháng 31 ngày: ngày 31');
  assert.equal(c.chartDayTotals([], 2028, 2).impK.length, 29); assert.equal(c.chartDayTotals([], 2026, 2).impK.length, 28);
  assert.equal(c.chartDayTotals([{ date: '2026-02-29', type: 'NHAP', total: 5 }], 2026, 2).impK.reduce((a, b) => a + b, 0), 0, '29/02 không có ở năm thường');
});

test('2.33.0 chartMonthStep qua ranh giới năm, kẹp 01/2000..12/2100', () => {
  const c = loadClient(), s = c.chartMonthStep;
  assert.deepEqual({ ...s(2026, 12, 1) }, { y: 2027, m: 1 }); assert.deepEqual({ ...s(2026, 1, -1) }, { y: 2025, m: 12 });
  assert.deepEqual({ ...s(2026, 5, 1) }, { y: 2026, m: 6 });
  assert.deepEqual({ ...s(2000, 1, -1) }, { y: 2000, m: 1 }); assert.deepEqual({ ...s(2100, 12, 1) }, { y: 2100, m: 12 });
});


test('2.34.1 Thống kê Năm: cột 36px ở GIỮA ô chia đều (không dồn trái), nhiều năm không chồng; hàng tiêu đề cao cố định 32px', () => {
  const f = loadClient().chartYearBw;
  assert.equal(f(600), 36); assert.equal(f(74), 33);
  for (const g of [40, 60, 80, 150, 600]) assert.ok(2 * f(g) + 2 <= g, 'cặp cột không vượt ô ' + g);
  const m = PAGE.match(/function drawChartDesk[\s\S]*?\n\}\n/)[0];
  assert.ok(m.includes('groupW = cssW / n, W = groupW * n') && !/Math\.min\(60/.test(m), 'ô năm chiếm đều chiều rộng');
  assert.ok(m.includes('var cx = groupW * i + groupW / 2') && m.includes('chartYearBw(groupW)'), 'cặp cột quanh tâm ô');
  assert.ok(PAGE.includes('margin-bottom:12px;height:32px}'), 'hàng tiêu đề .thk__h cao cố định 32px mọi chế độ');
});

/* ===== 2.35.0 Thống kê điện thoại ===== */
function phoneChart(today, txs, W) {
  const calls = [];
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, a]); return { width: 0 }; }), set: (t, k, v) => { t[k] = v; return true; } });
  const mk = () => ({ value: '', textContent: '', style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] || null; }, classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} }, focus() {}, select() {} });
  const host = { clientWidth: W, scrollLeft: 0 }; /* khung cuộn; canvas rộng = style.width đặt bởi renderChart */
  const cv = { offsetParent: {}, style: {}, get clientWidth() { return this.style.width ? parseFloat(this.style.width) : W; }, clientHeight: 260, parentNode: host, width: 0, height: 0, getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: cv.clientWidth, height: 260 }) };
  const els = { '#statsChart': cv, '#chartMonth': mk(), '#chartImpVal': mk(), '#chartExpVal': mk(), '#chartPrfVal': mk(), '#chartTipSr': mk(), '#chartTip': mk(), '#chartYrL': mk(), '#chartPrev': mk(), '#chartNext': mk() };
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(), querySelector(s) { return els[s] || null; }, querySelectorAll() { return []; }, createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {} };
  const c = loadClient({ document: doc, Date: fakeClock(...today), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH, getComputedStyle: () => ({ getPropertyValue: () => '' }) });
  c.setDb({ products: [{ id: 'p1', name: 'A', stock: 9, costPrice: 1 }], prescriptions: [], updatedAt: 0, moneyUnit: 'dong', transactions: txs });
  c.renderChart();
  return { c, calls, els, host, cv };
}

test('2.35.0 điện thoại: Thống kê mặc định Ngày + chọn sẵn hôm nay; lợi nhuận cột bằng desktop; chạm chọn/đổi cột; đổi chế độ bỏ giữ', () => {
  const { c, els } = phoneChart(DESK_TODAY, DESK_TX, 320);
  assert.equal(els['#chartMonth'].textContent, '18/11/2026');
  assert.equal(els['#chartExpVal'].textContent, c.fmtMoneyInt(2300000));
  assert.equal(els['#chartPrfVal'].textContent, c.fmtMoneyInt(800000), 'lợi nhuận = bán - vốn');
  const x = i => (i + 0.5) * 800 / 30; /* 2.36.0: canvas rộng = 30/12 x khung 320 */
  c.onChartClick({ clientX: x(4), clientY: 100 }); assert.equal(c.getChartSel(), 4);
  c.onChartClick({ clientX: x(4), clientY: 100 }); assert.equal(c.getChartSel(), 4, 'chạm lại vẫn giữ');
  c.onChartClick({ clientX: x(6), clientY: 100 }); assert.equal(c.getChartSel(), 6, 'chạm cột khác đổi');
  assert.equal(els['#chartMonth'].textContent, '07/11/2026');
  c.chartModeSet('M'); assert.equal(c.getChartSel(), -1, 'đổi chế độ bỏ giữ');
});

test('2.35.0 điện thoại: nhãn trục thưa khi ô hẹp (hàm thuần), cột vẫn đủ 30; desktop không thưa', () => {
  const { calls } = phoneChart(DESK_TODAY, DESK_TX, 320);
  const ls = loadClient().chartLabelStep;
  assert.equal(ls(320 / 31, 'D'), 3); assert.equal(ls(320 / 12, 'M'), 1); assert.equal(ls(40, 'Y'), 2); assert.equal(ls(970 / 31, 'D'), 1);
  const labels = calls.filter(k => k[0] === 'fillText').map(k => k[1][0]);
  assert.deepEqual(labels, Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')), '2.36.0: Ngày điện thoại đủ 30 nhãn (canvas rộng)');
  const m = phoneChart(DESK_TODAY, DESK_TX, 320); m.c.chartModeSet('M');
  assert.deepEqual(m.calls.filter(k => k[0] === 'fillText').slice(-12).map(k => k[1][0]), Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')), 'Tháng 12 nhãn đủ');
  assert.equal(calls.filter(k => k[0] === 'quadraticCurveTo').length > 0, true);
});

test('2.35.0 điện thoại: CSS công tắc cao >= 32, chip wrap, canvas pan-y, ngoài khối cap desktop', () => {
  assert.ok(PAGE.includes('html:not(.desktop) .thk{display:block}'));
  assert.ok(/html:not\(\.desktop\) \.thk__m\{[^}]*height:36px/.test(PAGE) && /html:not\(\.desktop\) \.thk__m button\{[^}]*min-height:32px/.test(PAGE));
  assert.ok(/html:not\(\.desktop\) \.thk__r\{[^}]*flex-wrap:wrap/.test(PAGE) && /\.chart-tip\{flex-direction:row;flex-wrap:wrap/.test(PAGE));
  assert.ok(PAGE.includes('html:not(.desktop) .chart-chip--prf,html:not(.desktop) .chart-chip--stk{display:inline-flex}'));
  assert.ok(PAGE.includes('html:not(.desktop) #statsChart{touch-action:pan-x pan-y}'));
  assert.ok(!deskBlock().includes('html:not(.desktop)'));
  assert.ok(Buffer.byteLength(deskBlock()) <= 20736);
});

test('2.35.1 nhãn cuối trục X nằm trọn canvas (điện thoại/desktop, 28/30/31 ngày, tháng 12, năm)', () => {
  const { chartLabelPlan: plan, chartLabelStep: step } = loadClient();
  const cases = [[28, 375, 'D', 21, true], [30, 375, 'D', 21, true], [31, 375, 'D', 21, true], [30, 320, 'D', 21, true], [31, 320, 'D', 21, true], [12, 375, 'M', 21, true], [12, 320, 'M', 21, true], [30, 920, 'D', 21, false], [31, 920, 'D', 21, false], [10, 375, 'Y', 40, true]];
  for (const [n, W, mode, rw, ph] of cases) {
    const g = W / n, lst = ph ? step(g, mode) : 1, m = plan(n, g, W, rw, lst), xs = Object.keys(m).map(Number).sort((a, b) => a - b);
    assert.ok(m[n - 1] != null, 'nhãn cuối có: ' + n + '/' + W);
    for (const i of xs) assert.ok(m[i] + rw / 2 <= W && m[i] - rw / 2 >= 0, 'trong canvas ' + n + '/' + W + ' i=' + i);
    for (let k = 1; k < xs.length; k++) assert.ok(m[xs[k]] - m[xs[k - 1]] >= rw + 3 - 1e-9, 'không chồng ' + n + '/' + W);
  }
});

/* ===== 2.36.1 ===== */
test('2.36.1 desktop đủ chỗ: nhãn hiện ĐỦ 1..n, đúng tâm nhóm (cssW 868 và 660 = lỗi ảnh Tauri 920); hẹp thật vẫn không chồng/không cắt', () => {
  const { chartLabelPlan: plan } = loadClient();
  for (const W of [868, 660]) for (const n of [28, 30, 31]) {
    const g = W / n, rw = Math.min(21, g - 1), m = plan(n, g, W, rw, 1);
    assert.equal(Object.keys(m).length, n, 'đủ nhãn ' + n + '/' + W);
    for (let i = 0; i < n; i++) assert.ok(Math.abs(m[i] - (g * i + g / 2)) < 1e-9, 'đúng tâm nhóm ' + n + '/' + W + ' i=' + i);
  }
  { const m = plan(20, 32.6, 652, 40, 1), xs = Object.keys(m).map(Number); xs.sort((a, b) => a - b); assert.ok(m[19] - m[xs[xs.length - 2]] >= 43 - 1e-9, 'năm: nhãn cuối không chồng nhãn trước (như 2.35.1)'); }
  for (const [n, W] of [[31, 300], [31, 200], [30, 150]]) {
    const g = W / n, rw = Math.min(21, g - 1), m = plan(n, g, W, rw, 1), xs = Object.keys(m).map(Number).sort((a, b) => a - b);
    assert.ok(m[n - 1] != null);
    for (const i of xs) assert.ok(m[i] + rw / 2 <= W && m[i] - rw / 2 >= 0);
    for (let k = 1; k < xs.length; k++) assert.ok(m[xs[k]] - m[xs[k - 1]] >= rw + 1 - 1e-9, 'không chồng ' + n + '/' + W);
  }
});

/* ===== 2.36.0 ===== */
test('2.36.0 chartWideW / chartScrollLeft (hàm thuần): canvas = n/12 khung; hôm nay vào giữa khung, kẹp hai đầu', () => {
  const { chartWideW: w, chartScrollLeft: s } = loadClient();
  assert.equal(w(360, 30), 900); assert.equal(w(360, 28), 840); assert.equal(w(360, 31), 930);
  const g = 900 / 30;
  assert.equal(s(-1, g, 360, 900), 0); assert.equal(s(0, g, 360, 900), 0, 'đầu tháng kẹp 0');
  assert.equal(s(17, g, 360, 900), 17 * 30 + 15 - 180, 'giữa khung');
  assert.equal(s(29, g, 360, 900), 540, 'cuối tháng kẹp totalW - frame');
});

test('2.36.0 điện thoại Ngày: canvas rộng n/12 khung, vẽ đủ cột, scrollLeft đưa hôm nay vào khung; đổi công tắc về kỳ hiện tại; Tháng/Năm vừa khung', () => {
  const { c, host, cv, els } = phoneChart(DESK_TODAY, DESK_TX, 360);
  assert.equal(cv.style.width, '900px');
  const g = 30, left = host.scrollLeft; // hôm nay = 18 -> idx 17
  assert.ok(17 * g + g / 2 >= left && 17 * g + g / 2 <= left + 360, 'hôm nay nằm trong khung');
  assert.equal(left, 17 * g + g / 2 - 180);
  host.scrollLeft = 7; c.onChartClick({ clientX: 5.5 * g, clientY: 100 }); assert.equal(host.scrollLeft, 7, 'chạm không tự cuộn');
  c.chartYearGo(-1); assert.equal(cv.style.width, '930px', 'tháng 10 có 31 ngày'); assert.equal(host.scrollLeft, 0, 'đổi tháng (không có hôm nay) cuộn về đầu');
  c.chartYearGo(1); assert.equal(host.scrollLeft, 17 * g + g / 2 - 180, 'về tháng này cuộn tới hôm nay');
  c.chartModeSet('M'); assert.equal(cv.style.width, ''); c.chartModeSet('Y'); assert.equal(cv.style.width, '');
  c.chartYearGo(1); c.chartModeSet('D'); assert.deepEqual(Array.from(c.getChartDay()), ['D', 2026, 11]);
  assert.equal(els['#chartMonth'].textContent, '18/11/2026');
});

test('2.36.0 công tắc đổi chế độ luôn về kỳ hiện tại (không giữ kỳ đã lùi/tiến) và chọn mục hiện tại', () => {
  const { c, els } = deskChart(DESK_TODAY, DESK_TX);
  c.chartYearGo(-3); c.chartModeSet('M'); assert.equal(els['#chartMonth'].textContent, '11/2026');
  c.chartYearGo(-1); assert.equal(els['#chartMonth'].textContent, '--/2025'); c.chartModeSet('Y'); assert.equal(els['#chartMonth'].textContent, '2026');
  c.chartYearGo(-1); c.chartModeSet('D'); assert.equal(els['#chartMonth'].textContent, '18/11/2026');
  assert.deepEqual(Array.from(c.getChartDay()), ['D', 2026, 11]); assert.equal(c.getChartYr(), 2026);
});

test('2.36.2 client: ts true/\'\'/[] bị bỏ giao dịch; thang lẻ làm tròn (1.5 → 2); kInput làm tròn đồng nguyên rồi chia 1000', () => {
  const c = loadClient({ setTimeout() { return 0; }, clearTimeout() {} });
  const mk = extra => c.sanitize({ products: [{ id: 'p1', name: 'A', stock: 1, costPrice: 1 }], prescriptions: [], moneyUnit: 'dong',
    transactions: [{ id: 't1', date: '2026-11-06', type: 'NHAP', productId: 'p1', qty: 1, price: 1, total: 1, ...extra }] });
  for (const v of [true, '', [], '0x10']) assert.equal(mk({ ts: v }).transactions.length, 0, 'ts=' + JSON.stringify(v));
  assert.equal(mk({ ts: 5 }).transactions.length, 1);
  assert.equal(mk({ ts: 5, thang: 1.5 }).transactions[0].thang, 2);
  assert.equal(mk({ ts: 5, thang: '2.4' }).transactions[0].thang, 2);
  assert.equal(c.kInput(1234500), '1234.5');
  assert.equal(c.kInput(1234.6), '1.235');
  assert.equal(c.kInput(NaN), '0');
  assert.equal(c.kInput(0.1 + 0.2), '0');
});

test('2.37.0 saveTxEdit: dòng BÁN cost 0 sửa SL vẫn cost 0; cost null mới lấy giá nhập hiện tại', () => {
  const run = (txExtra, expectCost) => {
    const dom = stockDom();
    const client = loadClient({ document: dom.document, Date: fakeClock(2026, 10, 8, 12), confirm: () => true,
      fetch: () => Promise.resolve({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
    client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 135000 }], transactions: [{ id: 'b1', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 200000, total: 200000, ts: 2000, ...txExtra }], prescriptions: [], updatedAt: 1 });
    client.setBase(1);
    client.openTxEdit('b1');
    dom.set('txEditQty', '2');
    client.saveTxEdit();
    const t = client.getDb().transactions.find(x => x.id === 'b1');
    assert.equal(t.qty, 2);
    assert.equal(t.cost, expectCost);
  };
  run({ cost: 0 }, 0);
  run({}, 270000);
});

test('2.37.0 pickSuggest: vị đã có trong tờ ghi thì mở sửa dòng đó (retail theo pid, remedy theo productId)', () => {
  const prods = [{ id: 'p1', name: 'A', stock: 5, costPrice: 1 }, { id: 'p2', name: 'B', stock: 5, costPrice: 1 }];
  const c = limitClient(limitStock(), prods);
  c.setRemedyItems([{ productId: 'p1', grams: 5 }, { productId: 'p2', grams: 7 }]);
  c.pickSuggest('remedy', 'p2');
  assert.equal(c.getRemedyEditIdx(), 1);
  assert.equal(c.getRemedyItems().length, 2, 'không thêm dòng trùng');
  const c2 = limitClient(limitStock(), prods);
  c2.setRetailItems([{ pid: 'p1', kg: 1, amount: 1000 }, { pid: 'p2', kg: 2, amount: 2000 }]);
  c2.pickSuggest('retail', 'p2');
  assert.equal(c2.getNoteEditIdx(), 1);
  assert.equal(c2.getRetailItems().length, 2);
});

test('2.37.1/2.40.7 xung đột: trong lúc gộp chờ GET, pushState (poll/retry) không gửi PUT thứ hai và không gộp lần 2', async () => {
  const remote = { products: [{ id: 'p1', name: 'Remote', stock: 2, costPrice: 2 }], transactions: [], prescriptions: [], updatedAt: 20, moneyUnit: 'dong' };
  let puts = 0, gets = 0, confirms = 0, releaseGet;
  const getGate = new Promise(r => { releaseGet = r; });
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') {
      puts++;
      if (opts.headers['X-Base-Updated'] === '20') return { status: 200, json: async () => ({ success: true, updatedAt: 21 }) };
      return { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 20 }) };
    }
    if (String(url).startsWith('/api/state')) gets++;
    await getGate;
    return { status: 200, json: async () => ({ success: true, data: remote }) };
  };
  const client = loadClient({ fetch: fetchStub, confirm: () => { confirms++; return true; }, setTimeout() { return 1; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10, moneyUnit: 'dong' });
  client.setBase(10);
  client.setDirty(true);
  const first = client.pushState(true, false);
  for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)); /* PUT 409 -> gộp đang chờ GET */
  assert.equal(puts, 1);
  const second = client.pushState(false, false);
  for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
  assert.equal(puts, 1, 'không PUT thứ hai khi đang gộp');
  releaseGet();
  await first; await second;
  assert.equal(gets, 1, 'không gộp lần 2');
  assert.equal(puts, 2);
  assert.equal(confirms, 0);
  assert.equal(client.getDb().products[0].name, 'Remote');
});
test('2.37.1 GET khởi động đang chờ: người dùng ghi (dirty bật) trong lúc chờ thì pullState KHÔNG thay db và không đổi cloudBase', async () => {
  const remote = { products: [{ id: 'p1', name: 'Remote', stock: 2, costPrice: 2 }], transactions: [], prescriptions: [], updatedAt: 20 };
  let release;
  const gate = new Promise(r => { release = r; });
  const fetchStub = async () => { await gate; return { status: 200, json: async () => ({ success: true, data: remote }) }; };
  const client = loadClient({ fetch: fetchStub });
  client.setDb({ products: [{ id: 'p1', name: 'Old', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10 });
  client.setBase(10);
  client.setDirty(false);
  const p = client.pullState(false);
  await new Promise(r => setImmediate(r));
  client.setDb({ products: [{ id: 'p1', name: 'Edited', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 15 });
  client.setDirty(true); /* như commit() lúc GET còn chờ */
  release();
  await p;
  assert.equal(client.getDb().products[0].name, 'Edited', 'không được mất thay đổi vừa ghi');
  assert.equal(client.isDirty(), true);
  assert.equal(client.getBase(), 10, 'base giữ nguyên để PUT của bản vừa ghi gặp 409 nếu máy khác đã đổi');
});

test('2.37.2 xung đột: chọn OK nhưng GET lỗi mạng thì dirty còn và có hẹn thử lại (không im lặng)', async () => {
  const timers = []; let puts = 0;
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') { puts++; return { status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 20 }) }; }
    throw new Error('mất mạng');
  };
  const client = loadClient({ fetch: fetchStub, confirm: () => true, setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p1', name: 'Local', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 10 });
  client.setBase(10);
  client.setDirty(true);
  await client.pushState(true, false);
  assert.equal(client.isDirty(), true);
  assert.equal(client.getDb().products[0].name, 'Local');
  assert.equal(puts, 1);
  timers.filter(t => t.ms === 4000).forEach(t => t.fn()); /* gồm timer thử lại; huy hiệu dirty không gửi gì */
  for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
  assert.equal(puts, 2, 'timer thử lại đã gửi lại PUT');
});

test('2.38.6 thẻ Bán/Lợi nhuận tháng desktop: nhãn 12, số 22, phụ 13, --sth 216, chỉ khi cao >640, tiền tố .stats; chế độ gọn giữ nguyên', () => {
  const i = PAGE.indexOf('@media (min-height:641px){\nhtml.desktop .stats .stats__c');
  assert.ok(i > 0);
  const m = PAGE.slice(i, PAGE.indexOf('\n}\n', i));
  assert.ok(m.includes('html.desktop .stats .stat__k{font-size:12px;') && m.includes('html.desktop .stats .stat__v{font-size:22px;') && m.includes('html.desktop .stats .stat__sub{font-size:13px;'));
  assert.ok(!/html\.desktop \.stat__[kv]\{/.test(m), 'mọi rule có tiền tố .stats');
  assert.ok(PAGE.includes('html.desktop{--sth:216px}') && PAGE.includes('html.desktop{--sth:76px;--tab-h:26px}'));
});

test('H.1 chân tờ ghi nằm trong luồng ở điện thoại: không còn thanh fixed/JS đo thanh; .note__foot không position:fixed', () => {
  assert.ok(!/foot-fixed|foot-off|footBarShow|updateFootBars|scheduleFootBars|--foot-h/.test(PAGE), 'không còn mã thanh chân fixed');
  const css = PAGE.split('\n').filter(l => /\.note__foot/.test(l) && !/html\.desktop/.test(l));
  assert.ok(css.length > 0 && !css.some(l => /position:\s*fixed/.test(l)), '.note__foot ngoài html.desktop không position:fixed');
});

test('H.2 thanh đầu điện thoại: nền đặc không backdrop-filter, hàng 1 thẻ Bán/Lợi nhuận + đồng bộ, hàng 2 tám tab chỉ icon ≥44px; nhãn "Bán tháng", ẩn "Năm"; desktop không đổi', () => {
  assert.ok(PAGE.includes('html:not(.desktop) .top{background:var(--surface);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;border-bottom:1px solid var(--text)}'), 'nền đặc');
  assert.ok(PAGE.includes('html:not(.desktop) .top .tabs{grid-template-columns:repeat(8,minmax(0,1fr));gap:0;'), '8 tab 1 hàng');
  assert.ok(PAGE.includes('html:not(.desktop) .top .tabs .tab{display:flex;min-height:44px;'), 'ô tab >=44px');
  assert.ok(PAGE.includes('html:not(.desktop) .top .tabs .tab__l1,html:not(.desktop) .top .tabs .tab__l2{display:none}'), 'tab chỉ icon');
  assert.ok(PAGE.includes('html:not(.desktop) .top .tabs .tab:not(.is-active){border-color:transparent;background:none;box-shadow:none}') && PAGE.includes('html:not(.desktop) .top .tabs .tab__ic{display:block;width:22px;height:22px;color:var(--text)}'), 'tab thường phẳng, icon màu chữ như desktop');
  assert.ok(PAGE.includes('html:not(.desktop) .top .tabs .tab.is-active .tab__ic{background:none;box-shadow:none}') && !PAGE.includes('.tab.is-active .tab__ic{color:#fff}'), 'tab chọn: icon màu chữ (--text) cả nền sáng lẫn .pt; 2.41.13 S10g-1: bỏ icon trắng trên nền sáng');
  assert.ok(PAGE.includes('html:not(.desktop) .top .stat__sub span+span{display:none}') && !PAGE.includes('stat__in'), 'ẩn dòng Năm; nhãn "Bán trong tháng" không bị ẩn chữ nào');
  assert.ok(PAGE.includes('html:not(.desktop) #brandBtn{font-size:0;') && PAGE.includes('min-height:44px}'), 'logo là nút vào Thiết bị, >=44px');
  assert.ok(PAGE.includes('<p class="stat__k">Bán trong tháng</p>'));
  assert.ok(!/html.desktop[^{]*.(stat__in|syncm|top__r)/.test(PAGE), 'không đụng CSS desktop');
});

test('H.2 renderSyncLine cập nhật #syncLineM (chấm + HH:MM); phoneTop chuyển logo/thẻ số/tab vào .top; desktop không chuyển', () => {
  const mkA = () => { const o = makeEl(); o.attrs = {}; o.setAttribute = (k, v) => { o.attrs[k] = v; }; return o; };
  const m = mkA(), t = mkA(); m.querySelector = (q) => (q === '.syncm__t' ? t : null);
  const c = loadClient({ document: limitDoc({ '#syncLineM': m }) });
  c.setLastSyncOk(new Date(2026, 10, 18, 9, 5).getTime()); c.setLastFresh(c.nowMs()); c.renderSyncLine();
  assert.equal(t.textContent, '09:05'); assert.equal(m.attrs['data-st'], 'ok'); assert.equal(m.attrs['aria-label'], 'Đã đồng bộ 09:05');
  c.noteSyncFailure('x', true, true); assert.equal(m.attrs['data-st'], 'err'); assert.equal(t.textContent, '09:05');
  const mv = []; const mkN = () => { const o = mkA(); o.insertBefore = (a, b) => { mv.push([a, b]); }; return o; };
  const run = (desk) => { mv.length = 0; const top = mkN(), btn = mkN(), logo = mkA(), st = mkA(), tabs = mkA(), bar = mkA();
    const d = limitDoc({ '.top': top, '#brandBtn': btn, '#brandLogo': logo, '.stats': st, '#tabs': tabs, '.top .bar': bar });
    d.documentElement.classList.contains = (k) => desk && k === 'desktop';
    loadClient({ document: d }).phoneTop(); return { top, btn, logo, st, tabs, bar }; };
  let e = run(false);
  assert.ok(mv.some(([a]) => a === e.logo), 'logo vào #brandBtn'); assert.ok(mv.some(([a, b]) => a === e.tabs && b === e.bar), 'tab vào .top trước .bar');
  assert.equal(e.btn.attrs['aria-label'], 'Quản Lý Kho');
  run(true); assert.equal(mv.length, 0, 'desktop không chuyển gì');
});

test('H.2 cuộn: scroll-padding-top chừa thanh đầu (chỉ không-desktop); desktop quyết lúc nạp, không đổi khi resize; chấm đồng bộ dùng màu #syncLine', () => {
  assert.ok(PAGE.includes('html:not(.desktop){scroll-padding-top:110px}'));
  assert.ok(!/classList\.(remove|toggle)\('desktop'/.test(PAGE) && (PAGE.match(/classList\.add\('desktop'\)/g) || []).length === 1, 'html.desktop chỉ được đặt một lần lúc nạp');
  assert.ok(PAGE.includes('.syncm__d{width:9px;height:9px;border-radius:50%;background:#34C759}') && PAGE.includes('.syncm[data-st=err] .syncm__d{background:#FF5F57}'));
});

/* ===== Chưa đọc của Lịch sử bán/nhập (số đỏ trên tab, chấm đỏ ở dòng, Đọc hết) ===== */
function unreadRig(fetchImpl) {
  const mkE = () => {
    const e = makeEl(); e.attrs = {};
    e.setAttribute = (k, v) => { e.attrs[k] = String(v); }; e.getAttribute = (k) => (k in e.attrs ? e.attrs[k] : null);
    e.appendChild = (c) => { e.children.push(c); c.parentNode = e; return c; };
    e.insertBefore = (c) => { e.children.unshift(c); c.parentNode = e; return c; };
    e.removeChild = (c) => { e.children = e.children.filter(x => x !== c); };
    const find = (n, cls) => { for (const ch of n.children) { if (ch.className === cls) return ch; const d = ch.children && find(ch, cls); if (d) return d; } return null; };
    e.querySelector = (q) => (q === '.udot' || q === '.tab__bd' ? find(e, q.slice(1)) : null);
    return e;
  };
  const els = { '#expBody': mkE(), '#expReadAll': mkE(), '#impReadAll': mkE(), '.tab[data-tab="expBox"]': mkE(), '.tab[data-tab="impBox"]': mkE() };
  const body = els['#expBody'];
  Object.defineProperty(body, 'textContent', { get() { return ''; }, set() { body.children = []; } });
  body.querySelectorAll = () => body.children;
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector: (s) => els[s] || null, querySelectorAll: () => [], createElement: () => mkE(), createElementNS: () => makeEl(),
    createTextNode: (s) => ({ textContent: String(s) }), addEventListener() {}, removeEventListener() {} };
  const calls = [];
  const c = loadClient({ document: doc, Date: fakeClock(2026, 10, 8, 12), setTimeout() { return 0; }, clearTimeout() {},
    fetch: async (url, o) => { calls.push({ url, body: o && o.body ? JSON.parse(o.body) : null }); return fetchImpl(url, o); } });
  c.setDb({ products: [{ id: 'p1', name: 'A', stock: 100, costPrice: 1000 }], updatedAt: 1, moneyUnit: 'dong', prescriptions: [],
    transactions: [{ id: 'p0', date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 5000, oid: 'OD_0', oname: 'Bán lẻ' },
      { id: 'S1', date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 4000 }] });
  return { c, els, body, calls };
}
const okJson = (data) => async () => ({ status: 200, json: async () => ({ success: true, data }) });

test('chưa đọc: số đỏ 1-4, từ 5 "5+", ẩn khi 0, aria-label có số; Đọc hết chỉ hiện khi còn chưa đọc của loại đó', () => {
  const { c, els } = unreadRig(okJson({}));
  const tab = els['.tab[data-tab="expBox"]'], bd = () => tab.children.find(x => x.className === 'tab__bd');
  c.renderUnread(); assert.equal(bd(), undefined, '0: chưa tạo'); assert.equal(els['#expReadAll'].hidden, true);
  assert.equal(tab.attrs['aria-label'], 'Lịch sử bán hàng');
  for (const [n, want] of [[1, '1'], [4, '4'], [5, '5+'], [12, '5+']]) {
    c.setUnread({ BAN: Array.from({ length: n }, (_, i) => 'k' + i), NHAP: [] }); c.renderUnread();
    assert.equal(bd().textContent, want, 'n=' + n); assert.equal(bd().hidden, false); assert.match(tab.attrs['aria-label'], new RegExp(n + ' chưa đọc'));
  }
  assert.equal(els['#expReadAll'].hidden, false); assert.equal(els['#impReadAll'].hidden, true, 'nhập không có chưa đọc');
  c.setUnread({ BAN: [], NHAP: [] }); c.renderUnread();
  assert.equal(bd().hidden, true, 'về 0 thì ẩn'); assert.equal(els['#expReadAll'].hidden, true);
});

test('chưa đọc: dòng/nhóm chưa đọc có chấm; chạm xóa chấm, giảm số ngay, POST nền; lỗi mạng xếp hàng thử lại nhịp sau; Đọc hết gửi {all}', async () => {
  let fail = true;
  const { c, body, calls } = unreadRig(async (url) => {
    if (url === '/api/unread/read') { if (fail) throw new Error('net'); return { status: 200, json: async () => ({ success: true }) }; }
    return { status: 200, json: async () => ({ success: true, data: { BAN: ['OD_0', 'S1'], NHAP: [] } }) };
  });
  c.setUnread({ BAN: ['OD_0', 'S1'], NHAP: [] });
  c.renderHistory('exp');
  const cell = (i) => body.children[i].children[1];
  const dots = () => body.children.filter(r => r.children[1].children.some(x => x.className === 'udot')).length;
  assert.equal(dots(), 2, 'nhóm OD_0 và dòng lẻ S1 đều có chấm');
  c.markRead('exp', 'OD_0');
  assert.equal(JSON.stringify(c.getUnread().BAN), JSON.stringify(['S1']), 'giảm ngay (lạc quan)');
  assert.equal(dots(), 1, 'chấm của dòng vừa chạm biến mất');
  await new Promise(r => setImmediate(r));
  assert.deepEqual(calls.filter(x => x.url === '/api/unread/read')[0].body, { kind: 'BAN', keys: ['OD_0'] });
  assert.equal(JSON.stringify(c.getUnread().BAN), JSON.stringify(['S1']), 'POST lỗi: không hoàn lại, không ném');
  fail = false; calls.length = 0;
  await c.refreshUnread();
  assert.deepEqual(calls.map(x => x.url), ['/api/unread/read', '/api/unread'], 'nhịp sau gửi lại rồi mới lấy danh sách');
  c.unreadAll('exp'); await new Promise(r => setImmediate(r));
  assert.deepEqual(calls.filter(x => x.url === '/api/unread/read').pop().body, { all: 'BAN' });
  assert.equal(JSON.stringify(c.getUnread().BAN), JSON.stringify([])); assert.equal(dots(), 0);
  void cell;
});

test('chưa đọc: lấy /api/unread; lỗi mạng giữ số cũ; việc đã đọc đang chờ không bị máy chủ báo lại', async () => {
  let mode = 'ok';
  const { c } = unreadRig(async (url) => {
    if (mode === 'net') throw new Error('net');
    if (url === '/api/unread/read') return { status: 500, json: async () => ({}) };
    return { status: 200, json: async () => ({ success: true, data: { BAN: ['A', 'B'], NHAP: ['N'] } }) };
  });
  await c.refreshUnread();
  assert.equal(JSON.stringify(c.getUnread()), JSON.stringify({ BAN: ['A', 'B'], NHAP: ['N'] }));
  mode = 'net'; await c.refreshUnread();
  assert.equal(JSON.stringify(c.getUnread()), JSON.stringify({ BAN: ['A', 'B'], NHAP: ['N'] }), 'lỗi mạng giữ số cũ');
  mode = 'ok'; c.markRead('exp', 'A'); await new Promise(r => setImmediate(r));
  await c.refreshUnread();
  assert.equal(JSON.stringify(c.getUnread().BAN), JSON.stringify(['B']), 'A đã đọc nhưng POST 500 còn chờ: máy chủ báo lại A vẫn bị loại');
  assert.ok(PAGE.includes('.tab__bd{') && PAGE.includes('#FF5F57;color:#fff') && PAGE.includes('html.desktop .tab__bd{') && PAGE.includes('data-action="unread-all" data-kind="BAN" hidden>Đọc hết'), 'CSS/nút tĩnh');
});

test('chưa đọc: GET đang bay + markRead (POST đang bay) → GET về bản cũ không làm chấm hiện lại', async () => {
  let releaseGet, releasePost; const server = { BAN: ['A', 'B'], NHAP: [] };
  const { c } = unreadRig(async (url) => {
    if (url === '/api/unread/read') { await new Promise(r => { releasePost = r; }); server.BAN = server.BAN.filter(k => k !== 'A'); return { status: 200, json: async () => ({ success: true }) }; }
    const snap = { BAN: server.BAN.slice(), NHAP: [] };
    await new Promise(r => { releaseGet = r; });
    return { status: 200, json: async () => ({ success: true, data: snap }) };
  });
  c.setUnread({ BAN: ['A', 'B'], NHAP: [] });
  const p = c.refreshUnread();
  await new Promise(r => setImmediate(r));
  c.markRead('exp', 'A');
  assert.equal(JSON.stringify(c.getUnread().BAN), '["B"]');
  releaseGet(); await p;
  assert.equal(JSON.stringify(c.getUnread().BAN), '["B"]', 'A không hiện lại khi POST còn bay');
  releasePost();
});

test('pushState gọi refreshUnread sau PUT thành công; lỗi của nó không đổi kết quả; 409 thì không gọi', async () => {
  const run = async (putRes, opts = {}) => {
    const calls = [];
    const doc = { readyState: 'loading', get hidden() { if (opts.throwSync) throw new Error('boom'); return false; }, activeElement: null,
      documentElement: makeEl(), body: makeEl(), querySelector() { return null; }, querySelectorAll() { return []; },
      createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, addEventListener() {}, removeEventListener() {} };
    const client = loadClient({ document: doc, confirm: () => true, setTimeout(fn, ms) { return ms || 1; }, clearTimeout() {},
      fetch: async (url, o = {}) => {
        calls.push((o.method || 'GET') + ' ' + url);
        if (o.method === 'PUT') return putRes;
        if (url === '/api/unread') { if (opts.rejectGet) throw new Error('net'); return { status: 200, json: async () => ({ success: true, data: { BAN: [], NHAP: [] } }) }; }
        return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 50, moneyUnit: 'dong' } }) };
      } });
    client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 }); client.setBase(1); client.setDirty(true);
    const ok = await client.pushState(false, false);
    await new Promise(r => setImmediate(r));
    return { ok, calls, client };
  };
  const good = { status: 200, json: async () => ({ success: true, updatedAt: 9 }) };
  let r = await run(good);
  assert.equal(r.ok, true); assert.equal(r.client.isDirty(), false);
  assert.deepEqual(r.calls.slice(0, 2), ['PUT /api/state', 'GET /api/unread'], 'PUT xong mới lấy chưa đọc');
  r = await run(good, { rejectGet: true });
  assert.equal(r.ok, true, 'fetch chưa đọc hỏng không đổi kết quả'); assert.equal(r.client.isDirty(), false); assert.equal(r.client.isSyncErrorShown(), false);
  r = await run(good, { throwSync: true });
  assert.equal(r.ok, true, 'refreshUnread ném đồng bộ cũng không đổi kết quả'); assert.equal(r.client.isSyncErrorShown(), false);
  r = await run({ status: 409, json: async () => ({ success: false, conflict: true, updatedAt: 50 }) });
  assert.ok(!r.calls.includes('GET /api/unread'), 'PUT 409 không gọi chưa đọc');
});

test('2.38.10 "Đọc hết" điện thoại: sau dòng thông tin, canh phải, chạm >=44px, chỉ html:not(.desktop) trong khối <=600px; không đổi hàng tiêu đề', () => {
  const rule = 'html:not(.desktop) .card__bar>.btn[data-action=unread-all]{order:5;margin-left:auto;min-height:44px;';
  const i = PAGE.indexOf(rule); assert.ok(i > 0, 'có luật điện thoại');
  const open = PAGE.lastIndexOf('@media', i), close = PAGE.indexOf('\n}\n', i);
  assert.match(PAGE.slice(open, open + 30), /@media \(max-width:600px\)/, 'nằm trong khối điện thoại');
  const ord = +/\.card__bar-count\{order:(\d+);margin-left:0\}/.exec(PAGE.slice(open, close))[1];
  assert.ok(5 > ord, 'nút order sau .card__bar-count');
  assert.ok(PAGE.slice(open, close).includes('html:not(.desktop) :is(#expCount,#impCount){flex:1 1 200px;min-width:0;white-space:normal}'), 'dòng thông tin co giãn để nút cùng hàng');
  assert.ok(!/html\.desktop[^{]*unread-all/.test(PAGE), 'không đụng desktop');
});

test('2.38.12 điện thoại: một bộ biến --ctl-* theo ô "Đơn mới" (cao 40, bo 10, đệm dọc 7, ô nhập >=16px, chữ 14); nút kiểu tab, Xóa đơn đỏ; desktop không bị chạm', () => {
  const a = PAGE.indexOf('/* 2.38.12 (điện thoại)'); assert.ok(a > 0, 'có khối');
  const blk = PAGE.slice(a, PAGE.indexOf('\n/* 2.38.14:', a));
  assert.match(blk, /html:not\(\.desktop\)\{--ctl-h:40px;--ctl-r:10px;--ctl-py:7px;--ctl-fs:16px;--ctl-tx:14px\}/);
  assert.ok(parseInt(blk.match(/--ctl-fs:(\d+)px/)[1], 10) >= 16, 'ô nhập iOS >= 16px');
  assert.ok(parseInt(blk.match(/--ctl-h:(\d+)px/)[1], 10) === 40, 'cao đúng 40 (người dùng chấp nhận <44)');
  assert.match(blk, /\.btn:not\(\.pager__num\)\{height:var\(--ctl-h\);min-height:var\(--ctl-h\);border-radius:var\(--ctl-r\);font-size:var\(--ctl-tx\)\}/);
  assert.ok(PAGE.includes(':root:root .btn.btn--danger{background:transparent;border-color:var(--red-text);color:var(--red-text);box-shadow:none}'), 'Xóa đơn viền + chữ đỏ (2.41.23, một nguồn)');
  assert.match(blk, /:is\(input,select\)\.inp\{height:var\(--ctl-h\);padding-top:var\(--ctl-py\);padding-bottom:var\(--ctl-py\);border-radius:var\(--ctl-r\)\}/);
  assert.ok(!/#[0-9a-f]{3,6}|rgba?\(/i.test(blk.replace(/^\/\*[\s\S]*?\*\/\n/, '')), 'không màu mới');
  assert.ok(!deskBlock().includes('--ctl-') && !/html\.desktop[^{]*--ctl-/.test(PAGE), 'khối desktop không dùng --ctl-');
  assert.ok(a > PAGE.indexOf('html:is(.desktop,.pt) :is(.btn--green,.btn--primary,.btn--dark)'), 'đứng sau luật màu nút của .pt để thắng thứ tự');
  assert.match(PAGE, /\.btn\{min-height:var\(--ctl-h,44px\)\}/); assert.match(PAGE, /\.inp\{min-height:var\(--ctl-h,44px\);font-size:var\(--ctl-fs,16px\)\}/);
});

test('2.38.14 điện thoại: tờ ghi phẳng — .note của 3 tab bỏ nền/viền/bo/bóng/blur (chỉ card có nền), đường kẻ mảnh --border 1px; desktop không bị chạm', () => {
  const a = PAGE.indexOf('/* 2.38.14: tờ ghi phẳng'); assert.ok(a > 0, 'có khối');
  assert.match(PAGE.slice(a), /^[^\n]*\nhtml:not\(\.desktop\) :is\(#retailBox,#remedyBox,#nhapBox\) \.note\{border:0;border-radius:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none\}/);
  assert.ok(a > PAGE.indexOf('/* 2.38.12 (điện thoại)'), 'sau khối --ctl-*');
  assert.ok(!deskBlock().includes('2.38.14'), 'không nằm trong khối desktop');
  assert.ok(!/\.note\{[^}]*border-top:2px/.test(PAGE) && !/\.note tfoot td\{[^}]*2px solid/.test(PAGE) && !/\.note__pending tfoot td\{[^}]*2px solid/.test(PAGE), 'đường kẻ Tổng 1px, không 2px');
  assert.ok(!/\.note__foot\{[^}]*border-top:1px solid var\(--border2\)/.test(PAGE), 'đường kẻ chân dùng --border');
});

test('2.38.15 điện thoại tối giản: 1 nét phân cách dưới thanh đầu, bỏ khung card, ô/nút trong suốt viền 1px --text, placeholder trắng mờ, tab chọn chỉ viền; không màu cứng mới; desktop không bị chạm', () => {
  const a = PAGE.indexOf('/* 2.38.15:'); assert.ok(a > 0, 'có khối');
  const blk = PAGE.slice(a, PAGE.indexOf('/* 2.38.3: cửa sổ thấp', a));
  assert.ok(a > PAGE.indexOf('/* 2.38.14: tờ ghi phẳng'), 'sau khối tờ ghi phẳng (thắng thứ tự)');
  assert.ok(PAGE.includes('box-shadow:none;border-bottom:1px solid var(--text)}'), '.top: một nét phân cách, không bóng');
  assert.ok(blk.includes('html:not(.desktop) .card:not(.dlg__card){border:0;border-radius:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}'), 'bỏ khung card');
  assert.ok(blk.includes('html:not(.desktop) :is(input,select,textarea).inp:not([hidden]){background:transparent;border:1px solid var(--border);color:var(--text);box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}'), 'ô nhập');
  assert.ok(blk.includes('html.pt:not(.desktop) .inp::placeholder{color:rgba(255,255,255,.5);opacity:1}') && !blk.includes('html:not(.desktop) .inp::placeholder'), 'placeholder trắng mờ chỉ cho .pt (tối); nền sáng dùng --muted (2.41.13 S10g-2)');
  assert.ok(blk.includes('html:not(.desktop) .btn:not([data-action=unread-all],[aria-current],[aria-pressed=true],.on){background:transparent;border:1px solid var(--border);color:var(--ctl-c,var(--text));box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}'), 'nút');
  assert.ok(blk.includes('.tab.is-active{background:none;border-color:var(--text);box-shadow:none}'), 'tab chọn chỉ viền');
  assert.ok(!/#fff|#000/.test(blk), 'không màu cứng');
  assert.ok(!deskBlock().includes('2.38.15'), 'ngoài khối desktop');
});

test('2.38.16 N.4 swipeDir: |dx|>=60, |dy|<|dx|/2, dt<600, bắt đầu cách mép >16px, không bị chặn; trái = +1 (tab kế), phải = -1', () => {
  const ok = { dx: -80, dy: 10, dt: 300, x0: 200, vw: 390, ok: true };
  assert.equal(app.swipeDir(ok), 1);
  assert.equal(app.swipeDir({ ...ok, dx: 80 }), -1);
  assert.equal(app.swipeDir({ ...ok, dx: -59 }), 0, 'ngắn');
  assert.equal(app.swipeDir({ ...ok, dx: -60 }), 1, 'đúng 60');
  assert.equal(app.swipeDir({ ...ok, dy: 40 }), 0, '|dy| = |dx|/2');
  assert.equal(app.swipeDir({ ...ok, dy: -39 }), 1, 'dọc nhẹ vẫn nhận');
  assert.equal(app.swipeDir({ ...ok, dt: 600 }), 0, 'chậm');
  assert.equal(app.swipeDir({ ...ok, dt: 599 }), 1);
  assert.equal(app.swipeDir({ ...ok, x0: 16 }), 0, 'sát mép trái');
  assert.equal(app.swipeDir({ ...ok, x0: 17 }), 1);
  assert.equal(app.swipeDir({ ...ok, x0: 374 }), 0, 'sát mép phải (vw-16)');
  assert.equal(app.swipeDir({ ...ok, x0: 373 }), 1);
  assert.equal(app.swipeDir({ ...ok, ok: false }), 0, 'bị chặn');
  assert.equal(app.swipeDir(null), 0);
});

test('2.38.16 N.4 nguồn: listener passive, không preventDefault; đổi tab qua activate + dừng 2 đầu; chặn ô nhập/bàn phím/hộp thoại/gợi ý/cuộn ngang/desktop', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  const sw = fnBody('initSwipeTabs');
  assert.equal([...sw.matchAll(/\{ passive: true \}/g)].length, 3, '3 listener passive');
  assert.ok(!/preventDefault/.test(sw), 'không chặn cuộn dọc');
  const bl = fnBody('swipeBlocked');
  for (const k of ['kbMobile()', 'isDesk()', 'INPUT|TEXTAREA|SELECT', 'visualViewport', "dialog[open]", '.sug__list:not([hidden])', 'scrollWidth > e.clientWidth', 'overflowX']) assert.ok(bl.includes(k), k);
  const tabs = fnBody('initTabs');
  assert.match(tabs, /initSwipeTabs\(function\(dir\)\{[\s\S]*nx < 0 \|\| nx >= ids\.length\) return;[\s\S]*bx2\.open = true; activate\(bx2\.id\);/);
});

test('2.38.16 N.1/N.2 tờ ghi: tiêu đề "Tờ ghi" + nhãn cột trên hàng tiêu đề (điện thoại), desktop giữ chữ đủ và ẩn nhãn cột; trang chỉ hiện khi >1; dòng nhập 1 hàng cùng lưới --cols', () => {
  for (const full of ['đơn bán lẻ', 'đơn thuốc chén', 'nhập hàng']) assert.ok(PAGE.includes('<span>Tờ ghi<span class="nh-d"> ' + full + '</span></span>'), full);
  assert.ok(PAGE.includes('<span class="nh-q">SL (kg)</span><span class="nh-m">Giá bán</span>') && PAGE.includes('<span class="nh-q">SL (gram)</span></div>') && PAGE.includes('<span class="nh-q">SL (kg)</span><span class="nh-m">Giá nhập</span>'));
  assert.ok(PAGE.includes('.nh-q,.nh-m{display:none}'), 'nhãn cột ẩn ngoài điện thoại');
  assert.ok(!deskBlock().includes('nh-q'), 'khối desktop không đụng');
  assert.equal([...PAGE.matchAll(/pg\.hidden = pages <= 1;/g)].length, 2, 'Trang x / y chỉ hiện khi >1 (desktop 2.39.6 luôn 1 trang)');
  const a = PAGE.indexOf('/* 2.38.16 (điện thoại)'); const blk = PAGE.slice(a, PAGE.indexOf('/* 2.38.3: cửa sổ thấp', a));
  assert.ok(blk.includes('html:not(.desktop){--cn:26px;--cq:80px;--cm:70px;--ca:44px}'));
  assert.ok(blk.includes('.note__head{display:grid;grid-template-columns:var(--cols);column-gap:0;'));
  assert.ok(blk.includes('.note__pending tr.is-row{grid-template-columns:var(--cols);gap:0;'), 'dòng nhập 1 hàng');
  assert.ok(blk.includes('td:nth-child(2){grid-column:2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'), 'tên dài cắt …');
  assert.ok(a > PAGE.indexOf('/* 2.38.15:'), 'sau khối tối giản');
  assert.ok(!deskBlock().includes('2.38.16'));
});

test('2.38.19 N.3c vvTopPx: bàn phím mở (vvH < ih−120) → offsetTop làm tròn; đóng/không dịch → 0; .top dịch theo --vv-top (ngoài khối desktop); không còn kb-num', () => {
  assert.equal(app.vvTopPx(389, 716, 141), 141);
  assert.equal(app.vvTopPx(389, 716, 140.6), 141, 'làm tròn');
  assert.equal(app.vvTopPx(596, 716, 141), 0, 'vvH = ih−120: chưa coi là bàn phím');
  assert.equal(app.vvTopPx(595, 716, 50), 50, 'ngay dưới ngưỡng');
  assert.equal(app.vvTopPx(716, 716, 30), 0, 'bàn phím đóng, rubber-band');
  assert.equal(app.vvTopPx(389, 716, 0), 0);
  assert.equal(app.vvTopPx(389, 716, -20), 0, 'âm');
  assert.equal(app.vvTopPx(0, 716, 141), 0); assert.equal(app.vvTopPx(389, 0, 141), 0);
  assert.ok(PAGE.includes('html:not(.desktop) .top{transform:translateY(var(--vv-top,0px))}'));
  assert.ok(!deskBlock().includes('--vv-top'));
  const i = PAGE.indexOf('function onVvChange('); assert.match(PAGE.slice(i, i + 120), /kbVvApply\(\); compactRefit\(\)/);
  assert.ok(PAGE.includes("' vv-top ' + kbVvPin + ' y '"), 'kbdebug ghi --vv-top và y');
  assert.ok(!/kbNum|kb-num/.test(PAGE), 'kb-num đã gỡ (0 tham chiếu)');
  assert.ok(PAGE.includes('kbMobile() && vv ? vvTopPx(vv.height, window.innerHeight, vv.offsetTop) : 0'), 'chỉ điện thoại');
  assert.ok(PAGE.includes('html:not(.desktop) td .qty-hint.qty-hint--label{display:none}'));
});

test('2.38.20 P: Bán lẻ/Nhập hàng điện thoại — ô tên (.sug) vào dòng nhập, cất lại khi dòng bị thay, chạm tên đã chọn → về ô tên, nút lưu lên hàng đầu; desktop không đổi', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  assert.match(fnBody('entryMount'), /if \(isDesk\(\)\) return;[\s\S]*tr\[data-empty="1"\][\s\S]*td\.appendChild\(b\)/);
  assert.match(fnBody('entryPark'), /bar\.appendChild\(b\)/);
  assert.match(fnBody('clearEmpty'), /if \(tb\.id === 'retailBody'\) entryPark\(\);\s*else if \(tb\.id === 'remedyBody'\) entryPark\('remedy'\);/);
  assert.match(fnBody('resetRetail'), /entryPark\(\);\s*tb\.textContent = '';/);
  assert.match(fnBody('orderEmpty'), /tb\.appendChild\(tr\);\s*entryMount\(rt \? 'retail' : 'remedy'\);\s*return;/);
  assert.ok(!PAGE.includes("(isDesk() || tb.id === 'retailBody')"), '2.38.28: dòng nhập trống đủ ô cả điện thoại (Bán lẻ + Thuốc chén)');
  const pe = fnBody('phoneEntry');
  assert.ok(pe.startsWith('function phoneEntry(){\n  if (isDesk()) return;') || pe.includes('if (isDesk()) return;'));
  for (const k of ["'#retailBox', '.btn--green'", "'#nhapBox', 'button[type=\"submit\"]'", 'bar.appendChild(b)', 'td.insertBefore(ns.parentNode']) assert.ok(pe.includes(k), k);
  assert.ok(PAGE.includes('  phoneTop();\n  phoneEntry();') || PAGE.includes('  phoneTop();\r\n  phoneEntry();'));
  const i = PAGE.indexOf("body.addEventListener('click', function(e){ /* 2.38.20"); const seg = PAGE.slice(i, i + 420);
  assert.ok(/isDesk\(\) \|\| !tr \|\| !tr\.getAttribute\('data-pid'\) \|\| td !== tr\.children\[1\]\) return;/.test(seg) && /tr\.remove\(\); orderEmpty\(body, 5, ''\);/.test(seg) && /focusNS\(s\)/.test(seg));
  const a = PAGE.indexOf('/* 2.38.20 (điện thoại)'); const blk = PAGE.slice(a, PAGE.indexOf('/* 2.38.3: cửa sổ thấp', a));
  for (const k of ['html:not(.desktop) :is(#retailBox,#nhapBox) .card__bar>.card__bar-search{display:none}', 'html:not(.desktop) .note{overflow:visible}', 'html:not(.desktop) :is(#retailBody,#remedyBody,#nhapPendingBody) td>.sug{position:static}', 'html:not(.desktop) :is(#retailBody,#remedyBody,#nhapPendingBody) .sug__list{left:0;right:0;top:100%}', ':is(#retailBody,#remedyBody) tr.is-empty{display:grid;grid-template-columns:var(--cols);']) assert.ok(blk.includes(k), k);
  assert.ok(!deskBlock().includes('2.38.20') && !deskBlock().includes('entryMount'));
});

test('2.38.21 Q: điện thoại chỉ viền (var(--border)), không nền mờ: thẻ Bán/Lợi nhuận trong suốt; focus viền --sel-bd; vô hiệu opacity .5; hover dòng chỉ desktop; ô dòng nhập display:block (vạch chân dưới đáy ô)', () => {
  assert.ok(PAGE.includes('padding:3px 6px;border:1px solid var(--border);border-radius:var(--r-sm);background:none}'), 'thẻ Bán/Lợi nhuận');
  assert.ok(PAGE.includes('html:not(.desktop) :is(input,select,textarea).inp:focus{border-color:var(--sel-bd)}'));
  assert.ok(PAGE.includes('html:not(.desktop) :is(input,select,textarea,.btn):disabled{opacity:.5}'));
  assert.ok(PAGE.includes('html.desktop[data-bg] tbody tr:hover{background:none}') && !PAGE.includes('html:is(.desktop,.pt)[data-bg] tbody tr:hover'), 'hover dòng không áp cho .pt');
  assert.ok(PAGE.includes('>td :is(.inp,.qty-host){display:block}') && PAGE.includes('>td>.btn{display:flex}'), 'ô cao đủ trong ô bảng');
  assert.ok(PAGE.includes('html:not(.desktop) .top{background:var(--surface)'), '.top giữ nền đặc');
  const i15 = PAGE.indexOf('/* 2.38.15:'), i16 = PAGE.indexOf('/* 2.38.16 (điện thoại)');
  assert.ok(i15 >= 0 && i16 > i15, '2.41.13 (10d-10): còn mốc chú thích 2.38.15/2.38.16');
  assert.ok(!/border:1px solid var\(--text\);color/.test(PAGE.slice(i15, i16)), 'ô/nút không còn viền trắng đặc');
});

test('2.38.21 P: dòng nhập trống — ô td height:auto (luật .note td{height:34px} làm ô 40px tràn khỏi vạch chân)', () => {
  assert.ok(PAGE.includes('html:not(.desktop) :is(#retailBody,#remedyBody) tr.is-empty>td{grid-row:1;padding:0 5px;height:auto;align-self:stretch}'));
});

test('2.38.22 R.1 desktop tối giản: nền trong suốt, chỉ viền var(--border); focus --sel-bd; vô hiệu .5; nút chính/Đơn mới không nền xanh; hover chỉ đổi viền; phần dùng chung với điện thoại không bị đụng', () => {
  const a = PAGE.indexOf('/* 2.38.22 (desktop)'); assert.ok(a > 0);
  const blk = PAGE.slice(a, PAGE.indexOf('/* 2.38.3: cửa sổ thấp', a));
  for (const k of ['html.desktop[data-bg]{--nb:transparent;--kb:var(--border)}', 'html.desktop .tab,html.desktop #invBox .inv-chip:not(.on){--nb:transparent;--kb:var(--border)}',
    'html.desktop :is(.btn--green,.btn--primary,.btn--dark){color:var(--text);border-color:var(--border);background-color:transparent;box-shadow:none}',
    'html.desktop :is(.btn--green,.btn--primary,.btn--dark):hover{border-color:var(--sel-bd);background-color:transparent}',
    'html.desktop[data-bg] .inp{background-color:transparent;border-color:var(--border)}', 'html.desktop[data-bg] .inp:focus{background-color:transparent;border-color:var(--sel-bd)}',
    'html.desktop :is(input,select,textarea,.btn):disabled{opacity:.5}', 'html.desktop .stats{background:none;box-shadow:none}', 'html.desktop .bak-sec{background:none;border-color:var(--border)}']) assert.ok(blk.includes(k), k);
  assert.ok(!/rgba\(|#[0-9a-f]{3,6}/i.test(blk), 'không màu mới');
  const d = deskBlock();
  assert.ok(d.includes('html.desktop body::after{content:"";grid-area:1/1/3/2;border:1px solid var(--border);border-radius:24px;z-index:-1}'), 'khung thanh bên');
  assert.ok(d.includes('html.desktop .card:not(.dlg__card){border-radius:20px;border:1px solid var(--border);background:none;box-shadow:none}'));
  assert.ok(d.includes('html.desktop .btn:not(.btn--primary,.btn--green,.btn--dark,.btn--danger,[aria-current]):hover{border-color:var(--sel-bd)}'));
  assert.ok(d.includes('html.desktop .szpick button{flex:1;min-height:26px;border-radius:999px;border:1px solid var(--border);background:none;'));
  assert.ok(!/html\.desktop \.(tab|btn:not[^{]*):hover\{[^}]*background/.test(d), 'hover tab/nút không còn nền');
  assert.ok(PAGE.includes('html:is(.desktop,.pt) :is(.btn--green,.btn--primary,.btn--dark){color:#fff;font-weight:600;border-color:transparent;background-color:rgba(64,128,242,.5)}'), 'luật dùng chung với điện thoại giữ nguyên (bị đè ở desktop)');
});

test('2.38.23 R.1b desktop: hover dòng bảng không nền, chỉ chữ sáng; số trang chọn giữ nền --sel-*; Thuốc chén 3 nút rời (không còn viên chung)', () => {
  const d = deskBlock();
  assert.ok(PAGE.includes('html.desktop[data-bg] tbody tr:hover{background:none}'), 'hover dòng không nền');
  assert.ok(PAGE.includes('html.desktop[data-bg] tbody tr:hover :is(td,th){color:var(--text)}'), 'hover dòng: chữ sáng hơn, không màu mới');
  assert.ok(PAGE.includes('html.desktop .pager .btn[aria-current]{color:var(--sel-fg);border-color:var(--sel-bd);background-color:var(--sel-bg)}'), 'số trang chọn như tab chọn');
  assert.ok(!/note__row--btns\)/.test(d) && !d.includes('#remedyNote .note__row--btns .btn{min-height:26px}'), 'Thuốc chén không còn trong viên chung');
  assert.ok(!/html\.desktop[^{]*#remedyNote \.note__row--btns[^{]*\{[^}]*border-radius:999px/.test(PAGE), 'không còn viên 999px quanh 3 nút');
  assert.ok(PAGE.includes('html.desktop #remedyNote .note__row--btns .btn{padding:3px 8px}'), 'nút rời còn đệm');
});

test('2.38.25 S: Kho tồn/Lịch sử nhập/bán desktop — bảng không height:100%, dòng cố định 50px (không giãn theo cửa sổ)', () => {
  assert.ok(!/html\.desktop table:is\(\.inv,\.his\)\{[^}]*height:\s*100%/.test(PAGE), 'không kéo giãn bảng');
  assert.ok(PAGE.includes('html.desktop table:is(.inv,.his) td{height:var(--tab-h);padding:1px 8px;white-space:nowrap}'), 'dòng cao 26px');
  assert.ok(PAGE.includes('html.desktop :is(#invBox,#impBox,#expBox) .tw{flex:1;min-height:0;overflow:hidden}'));
});

test('2.38.26 U: Thống kê desktop — .chart-scroll giãn hết thân thẻ (flex:1, cột) để canvas flex:1 lấp kín; ResizeObserver vẽ lại khi cỡ khung đổi, chặn vẽ lặp, chỉ desktop', () => {
  const d = deskBlock();
  assert.ok(d.includes('html.desktop .chart-scroll{flex:1;min-height:0;display:flex;flex-direction:column}'), 'khung chứa canvas giãn');
  assert.ok(d.includes('html.desktop .chart{flex:1;min-height:0;height:auto}'));
  assert.ok(!/^\.chart-scroll\{[^}]*flex/m.test(PAGE), 'điện thoại: không đổi luật chung');
  const i = PAGE.indexOf("var chHost = $('.chart-scroll')");
  assert.ok(i > 0, 'có ResizeObserver cho khung biểu đồ');
  const blk = PAGE.slice(i, i + 520);
  assert.ok(blk.includes('new window.ResizeObserver') && blk.includes('if (w === chLw && h === chLh) return;') && blk.includes('if (isDesk() && cb && cb.open) renderChart();'), 'chặn vẽ lặp + chỉ desktop');
});

test('2.38.27 V0: điện thoại — gợi ý Thuốc chén phải neo vào ô tìm (.note__search position:relative): từ 2.38.11 không còn khối chứa nên .sug__list top:calc(100%+2px) rơi theo cửa sổ (y=846 ở màn 844), gõ không thấy gợi ý', () => {
  const rule = 'html:not(.desktop) #remedyNote .note__search{position:relative}';
  assert.ok(PAGE.includes(rule), 'luật neo');
  // .sug{position:static} (<=600px) đứng trước, luật neo (đặc hiệu hơn) thắng
  assert.ok(PAGE.includes('@media (max-width:600px){.sug{position:static}'), 'luật static gốc còn đó');
  assert.ok(!/html\.desktop #remedyNote \.note__search\{position:relative/.test(PAGE), 'không đụng desktop');
  // mọi ô tìm có .sug__list phải có tổ tiên định vị: remedy dùng luật neo, Bán lẻ/Nhập hàng neo vào .card__bar (position:relative) hoặc dòng nhập
  assert.ok(PAGE.includes('.card__bar{position:relative}'), 'Bán lẻ neo ở thanh đầu');
});

test('2.38.28 V: Thuốc chén điện thoại — ô tên (#remedySearch trong .sug) vào dòng nhập trống, cất lại trước khi xóa dòng, chạm tên đã chọn → về ô tên, STT dòng nhập = n+1; Bán lẻ dùng chung cơ chế; desktop không đổi', () => {
  const fnBody = (name) => { const i = PAGE.indexOf('function ' + name + '('); assert.ok(i >= 0, name); const j = PAGE.indexOf('\nfunction ', i + 10); return PAGE.slice(i, j); };
  const ep = fnBody('entryPark'), em = fnBody('entryMount');
  assert.ok(ep.includes("if (k === 'remedy') { if (isDesk()) return;") && ep.includes('n.insertBefore(b, l)') && ep.includes('bar.appendChild(b)'), 'cất lại đúng chỗ theo từng tờ');
  assert.ok(em.includes("if (isDesk()) return;") && em.includes("'#remedyBody'") && em.includes('td.appendChild(b)'), 'gắn vào ô tên dòng nhập, chỉ điện thoại');
  for (const f of ['commitRemedyRow', 'resetRemedy', 'loadPreset', 'onPresetChange']) assert.ok(/entryPark\('remedy'\);\s*tb\.textContent = '';/.test(fnBody(f)), f + ' cất ô tên trước khi xóa dòng nhập');
  assert.ok(fnBody('renderRemedyNote').includes("$('#remedyBody tr[data-empty=\"1\"] .c-num')") && fnBody('renderRemedyNote').includes('String(remedyItems.length + 1)'), 'STT dòng nhập');
  const i = PAGE.indexOf("rbody.addEventListener('click', function(e){ /* 2.38.28"); const seg = PAGE.slice(i, i + 460);
  assert.ok(/isDesk\(\) \|\| !tr \|\| !tr\.getAttribute\('data-pid'\) \|\| td !== tr\.children\[1\]\) return;/.test(seg) && /tr\.remove\(\); orderEmpty\(rbody, 4, ''\); renderRemedyNote\(\);/.test(seg) && /focusNS\(s\)/.test(seg), 'chạm tên → chọn lại');
  assert.ok(PAGE.includes('html:not(.desktop) #remedyNote>.note__search{display:none}'), 'ô tên đang cất thì ẩn');
  assert.ok(PAGE.includes('html:not(.desktop) #remedyBody .note__search{padding:0;border:0}'), 'ô tên trong dòng nhập không mang đệm/viền của khung tìm cũ');
  assert.ok(PAGE.includes('html:not(.desktop) #remedyBody tr.is-empty>td:nth-child(4){grid-column:4;padding:0;justify-self:end}'), 'cột + của dòng nhập');
  assert.ok(!deskBlock().includes('entryMount') && !deskBlock().includes('#remedyBody tr.is-empty'), 'khối desktop không đụng');
});

test('2.38.29 V: điện thoại — vạch chân dòng nhập (Bán lẻ + Thuốc chén, dòng trống và dòng đã chọn vị) cách đáy ô 3px: td padding-bottom 3px (đặc hiệu hơn luật cột + riêng), STT bù padding-top 3px; chỉ điện thoại', () => {
  const sel = 'html:not(.desktop) :is(#retailNote,#remedyNote) :is(#retailBody,#remedyBody) :is(tr.is-empty,tr.is-row)>td:nth-child';
  assert.ok(PAGE.includes(sel + '(n){padding-bottom:3px}'), 'đệm dưới mọi ô của dòng nhập');
  assert.ok(PAGE.includes(sel + '(1){padding-top:3px}'), 'STT căn giữa theo ô');
  assert.ok(!deskBlock().includes(sel), 'khối desktop không đụng');
});

test('2.38.30 W: mỗi ranh giới một vạch liền — vạch ngăn dòng nằm trên tr+tr, không có border-bottom trên td/dòng, vạch trên Tổng ở tr, không còn vạch đứt dashed', () => {
  assert.ok(PAGE.includes('tbody tr+tr{border-top:1px solid var(--border2)}'));
  assert.ok(PAGE.includes('td{padding:5px 8px;vertical-align:middle}') && !PAGE.includes('tbody tr:last-child td{border-bottom:0}'));
  assert.ok(PAGE.includes('.note tfoot tr{border-top:1px solid var(--border)}') && PAGE.includes('.note tfoot td{height:40px;font-weight:800}'));
  assert.ok(PAGE.includes('.bak-row+.bak-row{border-top:1px solid var(--border)}'));
  assert.ok(!/.note td{[^}]*border-bottom/.test(PAGE) && !/html.desktop .note td{[^}]*border-bottom/.test(PAGE), 'td của tờ ghi không có vạch chân');
  assert.ok(!PAGE.includes('border-bottom:1px dashed') && !PAGE.includes('1px dashed var(--border)'), 'không còn vạch đứt');
  assert.ok(!/table.(ord|inv|his) tr.is-row[^{]*{[^}]*border-bottom/.test(PAGE), 'dòng điện thoại không có vạch chân');
  assert.ok(!/is-empty td{[^}]*border-bottom/.test(PAGE) && !PAGE.includes('padding:8px 16px;border-top:0}'));
  assert.ok(!PAGE.includes('.note__pending tfoot td{display:block;padding:4px 5px;border-top'));
});

test('2.38.31 X (5)(8): checkLimits báo đúng nghĩa — không phải số → "không hợp lệ", dưới min → "phải lớn hơn…", money dùng isNumLike', () => {
  const { checkLimits } = loadClient().__test || loadClient();
  const c = checkLimits;
  for (const k of ['q', 'grams', 'thang', 'money']) for (const bad of ['abc', '', ' ', null, undefined, NaN, Infinity, '0x10', true, []]) assert.match(c(k, bad), /không hợp lệ/, k + ' ' + String(bad));
  assert.match(c('thang', 0), /phải lớn hơn hoặc bằng 1/); assert.match(c('thang', 0.5), /phải lớn hơn hoặc bằng 1/);
  assert.match(c('thang', -1), /không được âm/); assert.match(c('q', -1), /không được âm/); assert.match(c('money', -1), /không được âm/);
  assert.match(c('q', 1e12), /vượt giới hạn/); assert.match(c('money', 1e13), /vượt giới hạn/);
  assert.equal(c('thang', 1), null); assert.equal(c('q', '2.5'), null); assert.equal(c('money', 1e12), null); assert.equal(c('money', '150000'), null); assert.equal(c('grams', 0), null);
});

test('2.38.31 X (2): khôi phục kiểm cỡ theo BYTE UTF-8 (tiếng Việt có dấu), cùng ngưỡng 32 MB của server', () => {
  const run = (text) => { let asked = 0; class FR { readAsText() { this.result = text; this.onload(); } } const c = loadClient({ FileReader: FR, confirm: () => { asked++; return false; } }); c.restoreFromFile({ size: 1 }); return asked; };
  const mk = (n, pad) => JSON.stringify({ products: Array.from({ length: n }, (_, i) => ({ id: 'P' + i, name: 'Vị ' + i + ' ' + pad, stock: 1, costPrice: 1000 })), transactions: [], prescriptions: [], moneyUnit: 'dong' });
  // 'ệ' = 1 đơn vị UTF-16 nhưng 3 byte: chuỗi < 32 MB ký tự mà > 32 MB byte phải bị từ chối
  const dense = mk(100000, 'ệ'.repeat(100));
  assert.ok(dense.length < 32 * 1024 * 1024 && Buffer.byteLength(dense) > 32 * 1024 * 1024, 'dữ kiện: ký tự < 32 MB < byte');
  assert.equal(run(dense), 0, 'quá 32 MB byte: từ chối trước xác nhận');
  const ok = mk(100000, 'ệ'.repeat(40));
  assert.ok(Buffer.byteLength(ok) < 32 * 1024 * 1024);
  assert.equal(run(ok), 1, 'dưới 32 MB byte: qua tới xác nhận');
});

test('2.38.31 X (17): pushState serialize db 1 lần — thân PUT parse ra đúng db (kèm updatedAt, tên tiếng Việt), opId đổi theo nội dung', async () => {
  const bodies = [], ops = [];
  const fetchStub = async (url, opts = {}) => {
    if ((opts.method || 'GET') === 'PUT') { bodies.push(opts.body); ops.push(opts.headers['X-Op-Id']); return { status: 200, json: async () => ({ success: true, updatedAt: 500 }) }; }
    return { status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' } }) };
  };
  const client = loadClient({ fetch: fetchStub, setTimeout(fn, ms) { return ms || 1; }, clearTimeout() {} });
  const mk = (n) => ({ products: [{ id: 'P1', name: 'Bạch thược ' + n, stock: 2, costPrice: 1000 }], transactions: [], prescriptions: [{ id: 'R', name: 'Bát vị', items: [], total: 1, thang: 1, updatedAt: 7 }], updatedAt: 1, moneyUnit: 'dong' });
  client.setDb(mk(1)); client.setBase(1);
  await client.pushState(false, false);
  const sent = JSON.parse(bodies[0]);
  assert.equal(sent.products[0].name, 'Bạch thược 1'); assert.equal(sent.prescriptions[0].updatedAt, 7, 'updatedAt lồng không bị đụng');
  assert.equal(typeof sent.updatedAt, 'number'); assert.ok(sent.updatedAt >= 1);
  assert.deepEqual(Object.keys(sent).sort(), ['moneyUnit', 'prescriptions', 'products', 'transactions', 'updatedAt']);
  client.setDb(mk(2)); await client.pushState(false, false);
  assert.notEqual(ops[1], ops[0], 'nội dung đổi → opId mới');
});

test('2.38.31 X (16): historyData dựng Map vị thuốc 1 lần; tên hiển thị y như findProduct (kể cả id trùng: giữ vị đầu, id lạ: null)', () => {
  assert.match(PAGE, /function productMap\(\)/);
  assert.match(PAGE, /function txName\(t, pm\)/);
  const hd = PAGE.slice(PAGE.indexOf('function historyData('), PAGE.indexOf('function historyData(') + 3000);
  assert.ok(hd.includes('var pm = productMap();') && !/txName\(t\)/.test(hd), 'historyData chỉ dùng txName(t, pm)');
});

test('2.38.32 X (13)(14): chia lãi đều chỉ còn một đường — balanceRemedyMoney/applyRemedyBalance/allocateRemedyProfitEvenly cho tiền y hệt công thức gốc trên 600 ca ngẫu nhiên', () => {
  assert.ok(!PAGE.includes('allocateRemedyByCost'), 'tên cũ đã đổi');
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  // công thức gốc (độc lập): lãi = grand - tổng vốn; mỗi dòng nhận floor(lãi/n), dòng cuối nhận phần dư
  const ref = (grand, costs) => { const n = costs.length, tc = costs.reduce((a, c) => a + c, 0), lai = grand - tc, base = Math.floor(lai / n); let al = 0; return costs.map((c, i) => { const sh = i === n - 1 ? lai - al : base; al += sh; return c + sh; }); };
  for (let t = 0; t < 600; t++) {
    const n = 1 + Math.floor(rnd() * 12);
    const costs = Array.from({ length: n }, () => Math.round(rnd() * 5e5));
    const tc = costs.reduce((a, c) => a + c, 0);
    const grand = Math.round(tc * (0.5 + rnd()) + rnd() * 1000);
    const want = ref(grand, costs);
    assert.deepEqual(app.allocateRemedyProfitEvenly(grand, costs.map(c => ({ cost: c }))), want);
    const bal = app.balanceRemedyMoney(grand, costs.map(c => ({ exactCost: c })));
    if (grand < tc) { assert.equal(bal, null); } else {
      assert.deepEqual(bal.map(b => b.total), want); assert.deepEqual(bal.map(b => b.cost), costs);
      assert.equal(bal.reduce((a, b) => a + b.total, 0), grand);
      // applyRemedyBalance: cùng kết quả, giữ vốn lưu của từng dòng
      app.setDb({ products: costs.map((c, i) => ({ id: 'P' + i, name: 'V' + i, stock: 5, costPrice: 1 })), transactions: [], prescriptions: [], updatedAt: 0 });
      const lines = costs.map((c, i) => ({ id: 'L' + i, productId: 'P' + i, qty: 0.5 + i, cost: c, total: c, price: 1 }));
      assert.equal(app.applyRemedyBalance(lines, grand), true);
      assert.deepEqual(lines.map(l => l.total), want); assert.deepEqual(lines.map(l => l.cost), costs);
    }
    if (grand < tc) { const lines = costs.map((c, i) => ({ id: 'L' + i, productId: 'P' + i, qty: 1, cost: c, total: c, price: c })); const before = JSON.stringify(lines); assert.equal(app.applyRemedyBalance(lines, grand), false); assert.equal(JSON.stringify(lines), before, 'false thì không đổi gì'); }
  }
});

test('2.38.32 X (4): tên đơn thuốc chống trùng bằng cùng khóa chuẩn hóa với tên vị thuốc (hoa/thường, khoảng trắng, NFC)', () => {
  const rx = (id, name) => ({ id, name, items: [{ productId: 'A', grams: 5 }], total: 10, thang: 1 });
  const drops = [];
  const out = app.sanitize({ moneyUnit: 'dong', products: [{ id: 'A', name: 'A', stock: 1, costPrice: 1 }], transactions: [], updatedAt: 1,
    prescriptions: [rx('R1', 'Bát Vị'), rx('R2', '  bát   vị '), rx('R3', 'B'+String.fromCharCode(97,0x301)+'t Vi'+String.fromCharCode(0x323)), rx('R4', 'Bát Vị 2')] }, drops);
  assert.deepEqual([...out.prescriptions.map(r => r.id)], ['R1', 'R4']);
  assert.equal(drops.filter(d => d.startsWith('Đơn thuốc trùng')).length, 2);
  // vị thuốc: cùng khóa, không đổi hành vi
  const p = app.sanitize({ moneyUnit: 'dong', products: [{ id: 'A', name: 'Cam Thảo', stock: 1, costPrice: 1 }, { id: 'B', name: ' cam  thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 }, []);
  assert.deepEqual([...p.products.map(x => x.id)], ['A']);
  assert.match(PAGE, /function nameKey\(s\)/); assert.ok(!PAGE.includes("var rnameKey = rname;"));
});

test('2.38.32 X (13)(14): biên — khách trả đúng bằng vốn thì lãi 0; thiếu 1 đồng thì balanceRemedyMoney trả null và applyRemedyBalance trả false', () => {
  const costs = [1000, 2000, 3001], tc = 6001;
  assert.deepEqual([...app.balanceRemedyMoney(tc, costs.map(c => ({ exactCost: c }))).map(b => b.total)], costs);
  assert.equal(app.balanceRemedyMoney(tc - 1, costs.map(c => ({ exactCost: c }))), null);
  app.setDb({ products: costs.map((c, i) => ({ id: 'P' + i, name: 'V' + i, stock: 5, costPrice: 1 })), transactions: [], prescriptions: [], updatedAt: 0 });
  const lines = costs.map((c, i) => ({ id: 'L' + i, productId: 'P' + i, qty: 1, cost: c, total: c, price: c }));
  assert.equal(app.applyRemedyBalance(lines, tc - 1), false);
  assert.equal(app.applyRemedyBalance(lines, tc), true);
});

test('2.38.33: Lịch sử bán/nhập điện thoại — chấm + tên + "· N vị" cùng 1 dòng (flex, tên cắt …, "· N vị" không co), dòng lẻ cắt … cả ô; desktop không đổi', () => {
  assert.match(PAGE, /var tn = el\('td', 'b his-ord'\);/);
  assert.ok(PAGE.includes(`el('span', 'muted small', ' · ' + r.n + ' vị')`), 'chữ "· N vị" giữ nguyên (desktop không đổi)');
  assert.ok(PAGE.includes('html:not(.desktop) table.his td.his-ord{display:flex;align-items:center;white-space:nowrap}'));
  assert.ok(PAGE.includes('html:not(.desktop) table.his td.his-ord .linkbtn{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}'));
  assert.ok(PAGE.includes('html:not(.desktop) table.his td.his-ord :is(.udot,.muted){flex:none}'), 'chấm và "· N vị" không co');
  assert.ok(PAGE.includes('html:not(.desktop) table.his tr.is-row>td:nth-child(2):not(.his-ord){overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'));
  // mọi luật his-ord chỉ dưới html:not(.desktop)
  for (const m of PAGE.matchAll(/^[^\n{]*his-ord[^\n{]*\{/gm)) if (!m[0].includes('<td') && !m[0].includes('el(')) assert.ok(m[0].startsWith('html:not(.desktop) '), m[0]);
  assert.ok(!deskBlock().includes('his-ord'));
});

/* Z.1 P2-1: utf8Bytes đếm đúng byte UTF-8 (TextEncoder), không còn regex/byte hỏng; page.js không chứa U+FFFD. */
test('Z.1 utf8Bytes: "thuốc chén 🚀" = 18 byte; ASCII, rỗng, ký tự 2/3/4 byte; page.js không có U+FFFD', () => {
  const m = PAGE.match(/function utf8Bytes\(s\){[^\n]*}/);
  assert.ok(m, 'thiếu utf8Bytes');
  const u8 = new Function(m[0] + '; return utf8Bytes;')();
  assert.equal(u8('thuốc chén 🚀'), 18);
  assert.equal(u8(''), 0); assert.equal(u8('abc'), 3); assert.equal(u8('é'), 2); assert.equal(u8('€'), 3); assert.equal(u8('🚀'), 4);
  assert.equal(u8('thuốc chén 🚀'), Buffer.byteLength('thuốc chén 🚀'));
  assert.ok(!PAGE.includes(String.fromCharCode(0xFFFD)), 'src/page.js chứa U+FFFD');
});

/* Z.1 P1-1 (AA: ngưỡng 24 MB = 75% trần 32 MB): cảnh báo khi thân PUT > 24 MB (theo BYTE), một lần mỗi lần vượt ngưỡng. */
test('Z.1 pushState: thân > 24 MB byte (ký tự < 24M) toast "sắp đầy" đúng một lần; dưới ngưỡng không toast, vượt lại sau khi xuống thì cảnh báo lại', async () => {
  const { doc } = toastDoc(false);
  const writes = [];
  const mEl = doc.querySelector('#toastMsg');
  Object.defineProperty(mEl, 'textContent', { get() { return writes[writes.length - 1] || ''; }, set(v) { writes.push(v); } });
  const client = loadClient({ document: doc, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 9 }) }), setTimeout() { return 0; }, clearTimeout() {} });
  const mk = n => ({ products: [], transactions: [], prescriptions: [], updatedAt: 1, pad: 'ế'.repeat(n) });
  const big = () => writes.filter(w => /sắp đầy/.test(w)).length;
  client.setDb(mk(10)); client.setBase(1);
  await client.pushState(false, false);
  assert.equal(big(), 0, 'nhỏ: không cảnh báo');
  client.setDb(mk(6e6)); client.setBase(1);
  await client.pushState(false, false);
  assert.equal(big(), 0, '18 MB byte: chưa cảnh báo (dưới 24 MB)');
  client.setDb(mk(8.6e6)); client.setBase(1);
  assert.ok(JSON.stringify(client.getDb()).length < 24 * 1024 * 1024, 'dữ kiện: số ký tự < 24 MB nhưng byte 25,8 MB');
  await client.pushState(false, false);
  assert.equal(big(), 1, 'lớn theo byte: cảnh báo');
  client.setDb(mk(8.6e6 + 1)); client.setBase(1);
  await client.pushState(false, false);
  assert.equal(big(), 1, 'vẫn lớn: không lặp');
  client.setDb(mk(10)); client.setBase(1);
  await client.pushState(false, false);
  client.setDb(mk(8.6e6)); client.setBase(1);
  await client.pushState(false, false);
  assert.equal(big(), 2, 'xuống rồi vượt lại: cảnh báo lại');
});

/* Z.1 P3-1/P3-2/P3-9: khóa bằng dữ liệu không đụng thuộc tính Object.prototype; oid rỗng không xóa/mở đơn; commit() đặt lại chỉ mục giao dịch. */
test('Z.1 historyData: oid trùng tên thuộc tính Object (toString) vẫn gộp thành đúng 1 đơn', () => {
  const client = loadClient();
  const mk = (i) => ({ id: 'g' + i, date: '2026-11-08', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 100 + i, oid: 'toString', oname: 'Đơn X' });
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 500 }], transactions: [mk(1), mk(2)], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  const d = client.historyData('exp', null);
  assert.equal(d.rows.length, 1);
  assert.equal(d.rows[0].group, true);
  assert.equal(d.rows[0].oid, 'toString');
});

test('Z.1 delOrder/openOrder với oid rỗng/undefined: không xóa giao dịch không có oid', () => {
  const dom = limitStock();
  const txs = [
    { id: 'a', date: '2026-11-01', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 1000, retail: true },
    { id: 'b', date: '2026-11-02', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 2000, retail: true },
    { id: 'c', date: '2026-11-03', type: 'BAN', productId: 'p1', qty: 1, price: 1000, total: 1000, cost: 500, ts: 3000, retail: true, oid: 'o1' }
  ];
  const c = limitClient(dom, [{ id: 'p1', name: 'A', stock: 5, costPrice: 500 }], txs);
  c.delOrder(undefined); c.delOrder(''); c.delOrder(null);
  assert.equal(c.getDb().transactions.length, 3);
  /* 2.41.13 (10d-12): mở đơn hợp lệ trước để phân biệt "bỏ qua" với trạng thái ban đầu */
  c.openOrder('o1');
  assert.equal(c.getOrderCur(), 'o1');
  c.openOrder(undefined); c.openOrder('');
  assert.equal(c.getOrderCur(), 'o1', 'oid rỗng: không đổi đơn đang mở');
});

test('Z.1 nguồn: 6 chỗ khóa bằng dữ liệu dùng Object.create(null); commit() đặt txIndex = null', () => {
  assert.ok(PAGE.includes('txIndex = Object.create(null);'));
  assert.equal(PAGE.split('var need = Object.create(null);').length - 1, 2);
  assert.ok(PAGE.includes('var oidCount = Object.create(null);') && PAGE.includes('var map = Object.create(null), rows = [];') && PAGE.includes('var needOut = Object.create(null);'));
  assert.equal(PAGE.split('var byId = Object.create(null)').length - 1, 2);
  assert.match(PAGE, /function commit\(msg, force\)\{\n  touch\(\);\n  txIndex = null;/);
});

/* Z.2 P2-6: bản máy chủ bị sanitize bỏ dòng → không áp, không PUT, giữ nguyên máy; toast một lần. */
test('Z.2 pullState + autoRefresh: bản máy chủ có tên vị thuốc trùng (drops > 0) KHÔNG được áp, KHÔNG PUT, giữ db/base/dirty', async () => {
  const bad = { products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }, { id: 'p2', name: 'cam', stock: 2, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  const calls = [];
  const fetchStub = async (url, opts = {}) => { calls.push(opts.method || 'GET'); return { status: 200, json: async () => ({ success: true, data: bad, updatedAt: 999 }) }; };
  const { doc } = toastDoc(false);
  const writes = [];
  const mEl = doc.querySelector('#toastMsg');
  Object.defineProperty(mEl, 'textContent', { get() { return writes[writes.length - 1] || ''; }, set(v) { writes.push(v); } });
  const client = loadClient({ document: doc, fetch: fetchStub, setTimeout() { return 0; }, clearTimeout() {} });
  const local = { products: [{ id: 'p9', name: 'Local', stock: 3, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' };
  client.setDb(local); client.setBase(100); client.setDirty(false);
  assert.equal(await client.pullState(true), false);
  assert.equal(client.getDb().products[0].name, 'Local');
  assert.equal(client.getBase(), 100);
  assert.equal(client.isDirty(), false);
  assert.equal(await client.autoRefresh(), false);
  assert.equal(client.getDb().products[0].name, 'Local');
  assert.equal(client.getBase(), 100);
  assert.deepEqual([...calls], ['GET', 'GET'], 'không PUT');
  const w = writes.filter(x => /không hợp lệ nên chưa tải về/.test(x));
  assert.equal(w.length, 1, 'toast cảnh báo đúng một lần');
  assert.ok(!writes.includes('Không tải được dữ liệu'), 'không toast lỗi tải chung chung');
});

test('Z.2 pullState: bản máy chủ sạch (không drops) vẫn áp dụng bình thường', async () => {
  const ok = { products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  const client = loadClient({ fetch: async () => ({ status: 200, json: async () => ({ success: true, data: ok }) }) });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' }); client.setBase(100);
  assert.equal(await client.pullState(true), true);
  assert.equal(client.getDb().products[0].name, 'Cam');
  assert.equal(client.getBase(), 500);
});

/* Z.2 P2-4: Dockerfile phải đặt HOST=0.0.0.0 (server mặc định chỉ nghe 127.0.0.1). Kiểm trên host vì image CI không chứa Dockerfile. (2.41.20: docker-compose.yml đã bỏ.) */
test('Z.2 Dockerfile đặt HOST=0.0.0.0', async () => {
  const fs = await import('node:fs');
  assert.match(fs.readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8'), /^ENV HOST=0\.0\.0\.0\s*$/m);
  assert.ok(!fs.existsSync(new URL('../docker-compose.yml', import.meta.url)) && !fs.existsSync(new URL('../Caddyfile', import.meta.url)), 'bản Docker cũ đã bỏ');
});

/* Z.2 P2-6 (init): dữ liệu nhúng sẵn có drops thì init không áp, dùng bản máy. */
test('Z.2 init: window.__DB__ có tên vị thuốc trùng → không áp, giữ bản local', () => {
  const m = PAGE.match(/function init\(boot\)\{\n  var rchk = window\.__DB__ \? checkServerData\(window\.__DB__, 'init'\) : null;[^\n]*\n  var remote = rchk && rchk\.ok \? rchk\.state : null;/);
  assert.ok(m, 'init phải đi qua checkServerData');
});

/* Z.2 R1: bản máy chủ bị từ chối (drops) → pushState không gửi PUT (trừ X-Force); bản máy chủ sạch lần sau thì gửi lại được. */
test('Z.2 R1 pushState: sau khi bản máy chủ bị từ chối thì không PUT (trừ force); tải được bản sạch thì PUT lại bình thường', async () => {
  let serverData = { products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }, { id: 'p2', name: 'cam', stock: 2, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 500, moneyUnit: 'dong' };
  const calls = [];
  const fetchStub = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push(method + (opts.headers && opts.headers['X-Force'] ? ':force' : ''));
    if (method === 'PUT') return { status: 200, json: async () => ({ success: true, updatedAt: 700 }) };
    return { status: 200, json: async () => ({ success: true, data: serverData }) };
  };
  const client = loadClient({ fetch: fetchStub, setTimeout() { return 0; }, clearTimeout() {} });
  client.setDb({ products: [{ id: 'p9', name: 'Local', stock: 3, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 100, moneyUnit: 'dong' });
  client.setBase(100); client.setDirty(true);
  assert.equal(await client.pullState(false), false);
  assert.equal(await client.pushState(false, false), false);
  assert.deepEqual([...calls], ['GET'], 'bị từ chối: không PUT');
  assert.equal(client.isSyncErrorShown(), true);
  assert.match(client.getSyncDetail(), /không hợp lệ/);
  assert.equal(client.getDb().products[0].name, 'Local');
  assert.equal(await client.pushState(true, true), true);
  assert.ok(calls.includes('PUT:force') && !calls.includes('PUT'), 'X-Force vẫn là quyết định chủ động của người dùng');
  serverData = { products: [{ id: 'p1', name: 'Cam', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 800, moneyUnit: 'dong' };
  assert.equal(await client.pullState(false), true);
  client.setDirty(true); client.setBase(800);
  assert.equal(await client.pushState(false, false), true);
  assert.ok(calls.includes('PUT'), 'bản sạch: PUT thường đi lại được');
});

/* AA: gửi nén gzip khi có CompressionStream; không có / lỗi thì gửi thường. */
test('AA pushState: có CompressionStream → body gzip + Content-Encoding, giải nén khớp từng byte với thân gửi thường', async () => {
  const zlib = await import('node:zlib');
  const run = async (extra) => {
    const sent = [];
    const fetchStub = async (url, opts = {}) => { if ((opts.method || 'GET') === 'PUT') sent.push(opts); return { status: 200, json: async () => ({ success: true, updatedAt: 9 }) }; };
    const c = loadClient({ fetch: fetchStub, setTimeout() { return 0; }, clearTimeout() {}, ...extra });
    c.setDb({ products: [{ id: 'p1', name: 'Thuốc tiếng Việt ệ'.repeat(50), stock: 1, costPrice: 5 }], transactions: [], prescriptions: [], updatedAt: 3 });
    c.setBase(3);
    assert.equal(await c.pushState(false, false), true);
    return sent[0];
  };
  const plain = await run({});
  assert.equal(typeof plain.body, 'string');
  assert.equal(plain.headers['Content-Encoding'], undefined);
  const gz = await run({ Blob, Response, CompressionStream });
  assert.equal(gz.headers['Content-Encoding'], 'gzip');
  assert.equal(gz.headers['Content-Type'], 'application/json');
  assert.ok(ArrayBuffer.isView(gz.body), 'thân nhị phân');
  assert.ok(gz.body.length < Buffer.byteLength(plain.body), 'nén nhỏ hơn');
  const norm = t => t.replace(/"updatedAt":\d+/, '"updatedAt":0'); /* touch() đổi updatedAt theo giờ giữa hai lần chạy */
  assert.equal(norm(zlib.gunzipSync(Buffer.from(gz.body.buffer, gz.body.byteOffset, gz.body.byteLength)).toString('utf8')), norm(plain.body), 'giải nén khớp byte thân thường');
});

test('AA pushState: CompressionStream lỗi (ném/ reject) → vẫn gửi thân thường, không mất lần ghi', async () => {
  const sent = [];
  const fetchStub = async (url, opts = {}) => { if ((opts.method || 'GET') === 'PUT') sent.push(opts); return { status: 200, json: async () => ({ success: true, updatedAt: 9 }) }; };
  const Bad = function () { throw new Error('không hỗ trợ'); };
  const c = loadClient({ fetch: fetchStub, setTimeout() { return 0; }, clearTimeout() {}, Blob, Response, CompressionStream: Bad });
  c.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 3 }); c.setBase(3);
  assert.equal(await c.pushState(false, false), true);
  assert.equal(typeof sent[0].body, 'string');
  assert.equal(sent[0].headers['Content-Encoding'], undefined);
});

/* ------------------------------------------------------------------ */
/* AA: lưu bản db trên máy bằng IndexedDB (fake) + di trú từ localStorage */
/* ------------------------------------------------------------------ */
function fakeIdb(state) {
  const defer = (f) => Promise.resolve().then(f);
  return {
    open() {
      const rq = { result: null, error: null };
      defer(() => {
        if (state.failOpen) { rq.error = new Error('open'); if (rq.onerror) rq.onerror(); return; }
        const dbh = {
          createObjectStore() {}, close() {},
          transaction() {
            const tx = { error: null };
            tx.objectStore = () => ({
              get(k) { const r = {}; defer(() => { r.result = state.data.get(k); if (r.onsuccess) r.onsuccess(); }); return r; },
              put(v, k) {
                state.puts++;
                if (state.failPut) { tx.failed = true; defer(() => { tx.error = new Error('quota'); if (tx.onerror) tx.onerror(); if (tx.onabort) tx.onabort(); }); return {}; }
                defer(() => defer(() => { state.data.set(k, state.corrupt ? v + 'X' : v); }));
                return {};
              }
            });
            defer(() => defer(() => defer(() => defer(() => { if (!tx.failed && tx.oncomplete) tx.oncomplete(); }))));
            return tx;
          }
        };
        rq.result = dbh;
        if (rq.onupgradeneeded) rq.onupgradeneeded();
        if (rq.onsuccess) rq.onsuccess();
      });
      return rq;
    }
  };
}
function idbEnv(extraState = {}, lsInit = {}, throwSet = [], throwRemove = false) {
  const state = { data: new Map(), puts: 0, failPut: false, failOpen: false, corrupt: false, ...extraState };
  const store = new Map(Object.entries(lsInit));
  const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { if (throwSet.includes(k)) throw new Error('quota'); store.set(k, String(v)); }, removeItem: k => { if (throwRemove) throw new Error('rm'); store.delete(k); }, clear: () => store.clear() };
  const client = loadClient({ localStorage, indexedDB: fakeIdb(state), setTimeout() { return 0; }, clearTimeout() {} });
  return { state, store, client };
}
const IDB_DB = (name, up) => ({ products: [{ id: 'p1', name, stock: 1, costPrice: 5 }], transactions: [], prescriptions: [], updatedAt: up, moneyUnit: 'dong' });

test('AA IndexedDB: di trú localStorage → IDB: chép, đọc lại khớp mới xóa KEY; dữ liệu và cờ dirty/base nguyên vẹn', async () => {
  const raw = JSON.stringify(IDB_DB('Cam thảo', 50));
  const { state, store, client } = idbEnv({}, { kho_db_local_v1: raw, kho_db_dirty_v1: '1', kho_cloud_base_v1: '40' });
  const b = await client.loadLocalBundle();
  assert.equal(b.local.products[0].name, 'Cam thảo');
  assert.equal(b.wasDirty, true); assert.equal(b.savedBase, 40);
  assert.equal(state.data.get('db'), raw, 'IDB giữ đúng chuỗi');
  assert.equal(store.has('kho_db_local_v1'), false, 'KEY localStorage đã xóa sau khi khớp');
  assert.equal(client.getIdbMode(), true);
});

test('AA IndexedDB: di trú thất bại (ghi lỗi / đọc lại lệch / mở lỗi) → KHÔNG xóa localStorage, dùng localStorage, không mất dữ liệu', async () => {
  const raw = JSON.stringify(IDB_DB('Đương quy', 60));
  for (const st of [{ failPut: true }, { corrupt: true }, { failOpen: true }]) {
    const { store, client } = idbEnv(st, { kho_db_local_v1: raw });
    const b = await client.loadLocalBundle();
    assert.equal(b.local.products[0].name, 'Đương quy', JSON.stringify(st));
    assert.equal(store.get('kho_db_local_v1'), raw, 'localStorage còn nguyên: ' + JSON.stringify(st));
    assert.equal(client.getIdbMode(), false, JSON.stringify(st));
  }
});

test('AA IndexedDB: lưu qua IDB (bản mới nhất thắng, cờ dirty/base vào localStorage SAU commit, không ghi KEY localStorage); không có IndexedDB → như cũ', async () => {
  const { state, store, client } = idbEnv();
  await client.loadLocalBundle();
  assert.equal(client.getIdbMode(), true);
  client.setDb(IDB_DB('A', 1)); client.setBase(7); client.setDirty(true);
  client.saveLocalFn(); client.setDb(IDB_DB('B', 2)); client.setBase(8); client.setDirty(true);
  client.saveLocalFn();
  assert.equal(store.has('kho_cloud_base_v1'), false, 'cờ chưa ghi trước khi IDB commit');
  await client.getIdbChain();
  assert.equal(JSON.parse(state.data.get('db')).products[0].name, 'B');
  assert.equal(store.get('kho_cloud_base_v1'), '8'); assert.equal(store.get('kho_db_dirty_v1'), '1');
  assert.equal(store.has('kho_db_local_v1'), false);
  const plain = loadClient({ localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } });
  assert.equal(plain.loadLocalBundle(), null, 'không có indexedDB: init chạy đồng bộ như cũ');
});

test('AA IndexedDB: ghi IDB lỗi giữa chừng → rớt về localStorage với đúng bản đó (không mất dữ liệu); lần khởi động sau lấy bản mới hơn và di trú lại', async () => {
  const { state, store, client } = idbEnv();
  await client.loadLocalBundle();
  state.failPut = true;
  client.setDb(IDB_DB('Mới', 99)); client.setBase(5); client.setDirty(true);
  client.saveLocalFn();
  await client.getIdbChain();
  assert.equal(client.getIdbMode(), false);
  assert.equal(JSON.parse(store.get('kho_db_local_v1')).products[0].name, 'Mới');
  assert.equal(store.get('kho_cloud_base_v1'), '5');
  state.failPut = false; state.data.set('db', JSON.stringify(IDB_DB('Cũ', 10)));
  const again = idbEnv({ data: state.data }, Object.fromEntries(store));
  const b = await again.client.loadLocalBundle();
  assert.equal(b.local.products[0].name, 'Mới', 'bản localStorage mới hơn thắng');
  assert.equal(JSON.parse(again.state.data.get('db')).products[0].name, 'Mới', 'đã di trú lại sang IDB');
  assert.equal(again.store.has('kho_db_local_v1'), false);
});

test('AA init: gọi loadLocalBundle trước init (bất đồng bộ) và init nhận bản đã nạp; không có IDB thì init() đồng bộ', () => {
  assert.match(PAGE, /var bootP = loadLocalBundle\(\);\nfunction startApp\(\)\{\n  if \(!bootP\) \{ init\(\); return; \}\n  bootP\.then\(init, function\(\)\{ init\(\); \}\);/);
  assert.match(PAGE, /boot = boot \|\| localBundleLS\(\);\n  idbLost = !!boot\.idbLost;\n  var local = boot\.local;/);
});

test('AA IndexedDB: đã di trú rồi IDB hỏng ở lần mở sau (KEY không còn, dirty=1) → idbLost: không ghi KEY/cờ dirty, bản nháp trong IDB còn nguyên', async () => {
  const raw = JSON.stringify(IDB_DB('Nháp chưa gửi', 70));
  const a = idbEnv({}, { kho_db_local_v1: raw, kho_db_dirty_v1: '1', kho_cloud_base_v1: '40' });
  await a.client.loadLocalBundle();
  assert.equal(a.store.has('kho_db_local_v1'), false); assert.equal(a.store.get('kho_idb_v1'), '1');
  const b = idbEnv({ failOpen: true, data: a.state.data }, Object.fromEntries(a.store));
  const bun = await b.client.loadLocalBundle();
  assert.equal(bun.local, null); assert.equal(bun.idbLost, true); assert.equal(bun.wasDirty, true);
  b.client.setIdbLost(true);
  b.client.setDb(IDB_DB('Máy chủ', 80)); b.client.setDirty(false);
  b.client.saveLocalFn();
  assert.equal(b.store.has('kho_db_local_v1'), false, 'không ghi KEY');
  assert.equal(b.store.get('kho_db_dirty_v1'), '1', 'cờ dirty giữ nguyên');
  assert.equal(JSON.parse(a.state.data.get('db')).products[0].name, 'Nháp chưa gửi');
  assert.ok(PAGE.includes('idbLost = !!boot.idbLost;'), 'init đặt idbLost từ bundle');
});

test('AA IndexedDB: cả KEY localStorage lẫn IDB cùng có → localStorage thắng dù updatedAt nhỏ hơn (lệch giờ máy); idbDrain không kẹt khi callback ném lỗi', async () => {
  const { store, state, client } = idbEnv({}, { kho_db_local_v1: JSON.stringify(IDB_DB('LS', 5)) });
  state.data.set('db', JSON.stringify(IDB_DB('IDB', 500)));
  const b = await client.loadLocalBundle();
  assert.equal(b.local.products[0].name, 'LS');
  assert.ok(PAGE.includes('.then(idbDrain, idbDrain);'));
  assert.equal(store.has('kho_db_local_v1'), false);
});

test('AA IndexedDB: localStorage đầy lúc di trú: ghi cờ lỗi vẫn xóa KEY (idbMode=true, không còn bản cũ đè lần sau); xóa KEY lỗi → idbMode=false, dùng localStorage', async () => {
  const raw = JSON.stringify(IDB_DB('Cũ', 50));
  const a = idbEnv({}, { kho_db_local_v1: raw }, ['kho_idb_v1']);
  await a.client.loadLocalBundle();
  assert.equal(a.store.has('kho_db_local_v1'), false); assert.equal(a.client.getIdbMode(), true);
  a.client.setDb(IDB_DB('Mới', 90)); a.client.setBase(90); a.client.saveLocalFn(); await a.client.getIdbChain();
  const again = idbEnv({ data: a.state.data }, Object.fromEntries(a.store));
  const b = await again.client.loadLocalBundle();
  assert.equal(b.local.products[0].name, 'Mới', 'bản mới nhất còn');
  const c = idbEnv({}, { kho_db_local_v1: raw }, [], true);
  const bc = await c.client.loadLocalBundle();
  assert.equal(c.client.getIdbMode(), false); assert.equal(bc.local.products[0].name, 'Cũ'); assert.equal(c.store.get('kho_db_local_v1'), raw);
});

test('2.39.6: dòng tờ ghi desktop cao = biến tab thanh bên (--tab-h, kể cả cửa sổ thấp); 30 dòng không tràn chân (khung cuộn, đầu bảng ghim, Tổng/chân không co)', () => {
  const b = deskBlock(), N = '(#retailNote,#remedyNote,#nhapListBox)';
  const tabH = +/html\.desktop\{--sw:180px;--g:16px;--tab-h:(\d+)px;/.exec(b)[1];
  assert.equal(tabH, 30);
  assert.ok(/html\.desktop \.tab\{[^}]*min-height:var\(--tab-h\);/.test(b), 'tab dùng biến');
  assert.ok(b.includes('html.desktop :is' + N + ' .note__list td{height:var(--tab-h)}'), 'dòng dùng CHUNG biến tab');
  assert.ok(PAGE.includes('html.desktop{--sth:76px;--tab-h:26px}') && !/html\.desktop \.tab\{[^}]*min-height:\d+px/.test(PAGE), 'cửa sổ thấp: đổi biến, không số cứng');
  /* Mô hình bố cục đo trên Edge 1280x720 (Bán lẻ): hộp tờ ghi 67..703 = 636px; phần không cuộn = tiêu đề 32 + Tổng 25 + chân 39 (flex:none); 30 dòng + dòng gõ + đầu 28 = 958px */
  const list = /html\.desktop :is\(#retailNote,#remedyNote,#nhapListBox\) \.note__list\{([^}]*)\}/.exec(b);
  const scrolls = !!list && /flex:1/.test(list[1]) && /min-height:0/.test(list[1]) && /overflow-y:auto/.test(list[1]);
  const fixedSibs = b.includes('html.desktop :is' + N + '>:not(.note__list){flex:none}');
  const box = 636, fixed = 32 + 25 + 39, content = 28 + 31 * tabH;
  const footBottom = scrolls && fixedSibs ? box : fixed + content; /* không cuộn: chân bị đẩy xuống theo nội dung */
  assert.ok(footBottom <= box, '30 dòng: chân tràn ' + (footBottom - box) + 'px');
  assert.ok(!/note__list>table\{height:100%\}|flex:0 1 528px/.test(b), 'bỏ chia đều khung 2.39.5');
  assert.ok(b.includes('html.desktop :is' + N + ' .note__list th{position:sticky;top:0;z-index:1;background:var(--bt) fixed}'), 'đầu bảng ghim, nền = nền cửa sổ');
  assert.ok(Buffer.byteLength(b) <= 20736);
});

test('AC xóa vị: còn tồn / có giao dịch / nằm trong đơn thuốc → chặn (không hỏi, báo ngắn); vị trống xóa được', () => {
  const toasts = [], asks = [];
  const { doc } = toastDoc(false);
  Object.defineProperty(doc.querySelector('#toastMsg'), 'textContent', { get() { return toasts[toasts.length - 1] || ''; }, set(v) { toasts.push(v); } });
  const c = loadClient({ document: doc, confirm(m) { asks.push(m); return true; }, setTimeout() { return 0; }, clearTimeout() {}, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  const mk = () => ({ products: [{ id: 'a', name: 'Còn tồn', stock: 5, costPrice: 1 }, { id: 'b', name: 'Có giao dịch', stock: 0, costPrice: 1 }, { id: 'c', name: 'Trong đơn', stock: 0, costPrice: 1 }, { id: 'd', name: 'Trống', stock: 0, costPrice: 1 }],
    transactions: [{ id: 't1', date: '2026-11-01', type: 'BAN', productId: 'b', qty: 1, price: 1, total: 1 }],
    prescriptions: [{ id: 'r1', name: 'Bài', items: [{ productId: 'c', grams: 10 }] }], updatedAt: 1, moneyUnit: 'dong' });
  c.setDb(mk()); c.setBase(1);
  for (const id of ['a', 'b', 'c']) { c.delProduct(id); assert.ok(c.getDb().products.some(p => p.id === id), 'bị chặn: ' + id); }
  assert.equal(asks.length, 0, 'bị chặn thì không hỏi xác nhận');
  const MSG_DEL = 'Vị này còn tồn, đã có giao dịch hoặc nằm trong đơn thuốc, không xóa được.';
  assert.deepEqual(toasts, [MSG_DEL, MSG_DEL, MSG_DEL], 'mỗi vị bị chặn báo đúng một câu ngắn');
  c.delProduct('d');
  assert.equal(toasts.filter(t => t === MSG_DEL).length, 3, 'vị trống xóa được thì không báo chặn');
  assert.equal(asks.length, 1); assert.ok(!c.getDb().products.some(p => p.id === 'd'), 'vị trống xóa được');
  assert.ok(PAGE.includes('Vị này còn tồn, đã có giao dịch hoặc nằm trong đơn thuốc, không xóa được.'));
});

test('AC ngày bán luôn là hôm nay: sửa ô ngày thành ngày khác vẫn ghi hôm nay (Bán lẻ + Thuốc chén); Nhập hàng cũng hôm nay', () => {
  const FakeDate = fakeClock(2026, 10, 7, 12);
  const { doc, els } = dateDoc();
  const client = loadClient({ document: doc, Date: FakeDate, setTimeout() { return 0; }, clearTimeout() {}, fetch: async () => ({ status: 200, json: async () => ({ success: true, updatedAt: 1 }) }) });
  client.initDates();
  client.setDb({ products: [{ id: 'p1', name: 'A', stock: 10, costPrice: 1000 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setBase(1);
  els['#retailDate'].value = '01/01/2026'; els['#retailDate'].setAttribute('data-iso', '2026-01-01');
  client.setRetailItems([{ pid: 'p1', kg: 1, amount: 2000 }]);
  client.saveRetail();
  assert.equal(client.getDb().transactions.at(-1).date, '2026-11-07');
  assert.ok(!PAGE.includes('retailDateNative') && !PAGE.includes('remedyDateNative'), 'bỏ ô lịch gốc');
  assert.ok(!/function (bindDateInput|userPickedDate|autoDateInput|resetDateToday)\b/.test(PAGE), 'bỏ mã chọn ngày');
});

test('AC hai map dùng Object.create(null): sales / inn / out', () => {
  assert.ok(PAGE.includes('var sales = Object.create(null);'));
  assert.ok(PAGE.includes('var inn = Object.create(null), out = Object.create(null);'));
});

test('2.39.8 Kho tồn: cột Tồn kho – Đã bán – Giá nhập (mọi nền tảng); mọi cột số căn phải bằng một luật chung, tiêu đề theo; desktop cột số đệm 24px', () => {
  assert.match(PAGE, /<th scope="col">Tên<\/th>\s*<th class="num" scope="col">Tồn kho<\/th>\s*<th class="num" scope="col">Đã bán<\/th>\s*<th class="num" scope="col">Giá nhập<\/th>/, 'tiêu đề Kho tồn đúng thứ tự');
  for (const desk of [true, false]) {
    const d = fitClient39(desk, 'inv', 590, 3);
    d.render();
    const c = d.rows()[0].children;
    assert.deepEqual(c.slice(1, 4).map(x => x.className), ['num', 'num muted', 'num muted'], (desk ? 'desktop' : 'điện thoại') + ': Tồn kho (đậm) – Đã bán (mờ) – Giá nhập (mờ)');
    assert.equal(c[1].textContent, '1 kg', 'ô thứ 2 là tồn (1 kg), không phải đã bán');
  }
  assert.ok(PAGE.includes(':is(td,th).num:not(.c-num){text-align:right}'), 'một luật chung căn phải cột số');
  assert.ok(deskBlock().includes('html.desktop :is(td,th).num:not(.c-num){padding-left:24px;white-space:nowrap}'), 'desktop: cột số đệm 24px');
  const numHead = /^(SL( \((kg|gram)\))?|Giá bán|Giá nhập( \(k\/kg\))?|Đơn giá|Thành tiền|Tồn kho|Đã bán|Tồn hiện tại|Theo lịch sử|Chênh)$/;
  const heads = [...PAGE.matchAll(/<th([^>]*)>([^<]*)<\/th>/g)].filter(m => numHead.test(m[2].trim()));
  assert.ok(heads.length >= 20, 'tìm thấy các tiêu đề cột số');
  for (const m of heads) assert.match(m[1], /class="[^"]*\bnum\b/, 'tiêu đề cột số căn phải: ' + m[2]);
  assert.ok(!/table\.his (td|th):nth-child\(4\),table\.his (td|th):nth-child\(5\)\{text-align:right\}/.test(PAGE), 'bỏ luật lẻ của Lịch sử');
});

/* ============================ 2.40.0 CHỐT SỔ (client) ============================ */
const CLOSED_DB = () => ({
  moneyUnit: 'dong', updatedAt: 5, prescriptions: [],
  products: [{ id: 'A', name: 'Hoàng kỳ', stock: 9, costPrice: 120 }],
  closed: { cutoff: '2025-01-29', months: [{ m: '2024-12', imp: 1000, rev: 600, cost: 300 }] },
  transactions: [
    { id: 'open-2025-01-29-A', date: '2025-01-29', type: 'NHAP', productId: 'A', qty: 7, price: 100, total: 0, cost: null, open: true },
    { id: 't5', date: '2025-03-01', type: 'NHAP', productId: 'A', qty: 5, price: 90, total: 450 },
    { id: 't6', date: '2025-03-05', type: 'BAN', productId: 'A', qty: 2, price: 250, total: 500, cost: 240 },
    { id: 't7', date: '2026-03-01', type: 'BAN', productId: 'A', qty: 1, price: 300, total: 300, cost: 120 }
  ]
});

test('2.40.0 chốt sổ: bảng Tết client trùng close.js; lunarStart/bookStart; D = Tết 2028 − 1 → C = Tết 2027', async () => {
  const c = loadClient();
  const srv = await import('../close.js');
  assert.deepEqual(Array.from(c.TET), srv.TET, 'bảng Tết client = server');
  for (const d of ['2025-01-28', '2025-01-29', '2026-02-16', '2026-02-17', '2026-11-26', '2028-01-25', '2028-01-26', '2035-02-07', '2035-02-08', '2040-02-11', '2045-02-16', '2045-02-17']) assert.equal(c.lunarStart(d), srv.lunarStart(d), d);
  assert.equal(c.lunarStart('2028-01-25'), '2027-02-06');
  assert.equal(c.bookStart('2026-11-26'), '2026-02-17');
  assert.equal(c.bookStart('2030-02-02'), '2030-02-02', '2030-02-02 thuộc năm sổ 2030'); assert.equal(c.bookStart('2030-02-01'), '2029-02-13');
  assert.equal(c.bookStart('2024-06-01'), '2024-01-01', 'ngoài bảng → 01/01');
});

test('2.40.0 chốt sổ: sanitize giữ cờ open (chỉ NHAP) và closed hợp lệ; closed hỏng bị bỏ, giao dịch không rơi', () => {
  const c = loadClient();
  const drops = [];
  const o = c.sanitize(CLOSED_DB(), drops);
  assert.deepEqual(drops, []);
  assert.equal(o.transactions[0].open, true);
  assert.equal(o.transactions.filter(t => t.open).length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(o.closed)), CLOSED_DB().closed);
  const bad = CLOSED_DB(); bad.transactions[2].open = true;
  const d2 = []; const o2 = c.sanitize(bad, d2);
  assert.equal(d2.length, 1, 'open trên BAN bị bỏ'); assert.equal(o2.transactions.length, 3);
  const bc = CLOSED_DB(); bc.closed.months[0].m = '2024-13';
  assert.equal(c.sanitize(bc).closed, undefined);
  assert.equal(c.sanitize(bc).transactions.length, 4);
});

test('2.40.0 chốt sổ: dòng open ẩn ở Lịch sử nhập, không vào Nhập tháng/Thống kê; vẫn vào Đối chiếu và lastImport; không sửa/xóa được', () => {
  const c = loadClient();
  c.setDb(CLOSED_DB());
  assert.deepEqual(Array.from(c.historyData('imp', '', '').rows, r => r.tx && r.tx.id), ['t5']);
  assert.equal(c.reconcileList().length, 0, 'tồn 9 = 7 + 5 − 2 − 1');
  assert.equal(c.lastImport('A').price, 90);
  c.setDb({ ...CLOSED_DB(), transactions: CLOSED_DB().transactions.filter(t => t.id !== 't5') });
  assert.equal(c.lastImport('A').price, 100, 'giá vốn tại mốc khi không còn lần nhập nào khác');
  /* Nhập trong tháng: dòng open có total 0 nhưng vẫn phải bị bỏ dù total lạ. */
  const tx = CLOSED_DB().transactions.map(t => t.open ? { ...t, date: '2026-03-02', total: 777 } : t);
  const s = c.computeStats(tx, CLOSED_DB().products, '2026-03-10');
  assert.equal(s.mImp, 0); assert.equal(s.yExp, 300, 'năm sổ 2026 từ 17/02/2026');
  assert.equal(c.computeStats(tx, CLOSED_DB().products, '2026-02-10').yExp, 500, '10/02/2026 vẫn thuộc năm sổ 2025 (đơn 05/03/2025), không phải năm dương 2026');
  c.setDb(CLOSED_DB());
  const before = JSON.stringify(c.getDb());
  const cur = { id: 'dang-sua' }; c.setTxEditCur(cur); /* 2.41.13 (10d-12): khác trạng thái ban đầu */
  c.delTx('open-2025-01-29-A'); c.openTxEdit('open-2025-01-29-A');
  assert.equal(JSON.stringify(c.getDb()), before, 'không xóa/sửa');
  assert.equal(c.getTxEdit(), cur, 'không mở hộp sửa dòng tồn đầu kỳ');
});

test('2.40.0 chốt sổ: biểu đồ Tháng/Năm cộng closed.months; Ngày không cộng', () => {
  const { c } = deskChart(DESK_TODAY, CLOSED_DB().transactions);
  c.setDb(CLOSED_DB());
  c.chartModeSet('Y');
  const y = c.chartData(), i24 = y.labels.indexOf('2024'), i25 = y.labels.indexOf('2025');
  assert.ok(i24 >= 0, 'năm 2024 chỉ có trong bảng tóm tắt vẫn hiện');
  assert.equal(y.impK[i24], 1000); assert.equal(y.expK[i24], 600); assert.equal(y.profK[i24], 300);
  assert.equal(y.impK[i25], 450, 'dòng open không vào Nhập');
  c.chartModeSet('D');
  assert.equal(c.statTxs(false).length, 3);
});

test('2.40.0 chốt sổ: PUT 409 "sổ đã chốt" không mở hộp xung đột, báo lỗi và giữ thay đổi', async () => {
  let confirms = 0;
  const { doc } = toastDoc(false);
  const writes = [];
  Object.defineProperty(doc.querySelector('#toastMsg'), 'textContent', { get() { return writes[writes.length - 1] || ''; }, set(v) { writes.push(v); } });
  const client = loadClient({
    document: doc,
    fetch: async () => ({ status: 409, json: async () => ({ success: false, closed: true, cutoff: '2025-01-29', error: 'Sổ đã chốt đến 2025-01-29: có giao dịch trước mốc, hãy Tải lại' }) }),
    confirm() { confirms++; return true; }, setTimeout() { return 0; }, clearTimeout() {}
  });
  client.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  client.setBase(1); client.setDirty(true);
  assert.equal(await client.pushState(false, false), false);
  assert.equal(confirms, 0, 'không hỏi Ghi đè (cũng bị chặn)');
  assert.ok(writes.some(w => /Sổ đã chốt đến 2025-01-29/.test(w)));
  assert.equal(client.isDirty(), true);
  assert.equal(client.hasSyncRetry(), false);
});

const CLOSE_PV = (count) => ({ success: true, dryRun: true, cutoff: '2026-02-17', updatedAt: 77, opening: [], months: count ? [{ m: '2026-01', imp: 0, rev: 5000, cost: 2000 }] : [],
  totals: { count, imp: 0, rev: count ? 5000 : 0, cost: count ? 2000 : 0, profit: count ? 3000 : 0 }, blocks: count ? [] : ['Không có giao dịch nào trước mốc 2026-02-17'] });
function closeKit({ desktop = true, archive = 200, confirmOk = true } = {}) {
  const ids = { '#closeBox': makeEl(), '#arcList': makeEl(), '#closeBtn': makeEl(), '#closeGuideBtn': makeEl(), '#closeOut': makeEl(), '#closeConfirm': makeEl() };
  ids['#closeBox'].hidden = ids['#closeBtn'].hidden = ids['#closeGuideBtn'].hidden = true;
  const doc = trackDoc(ids);
  doc.documentElement.classList = { add() {}, remove() {}, toggle() {}, contains: (k) => desktop && k === 'desktop' };
  const calls = [], confirms = [];
  const fetch = async (url, o = {}) => {
    calls.push({ url, method: o.method || 'GET', headers: o.headers || {}, body: o.body });
    if (url === '/api/close-archive') return { ok: archive === 200, status: archive, json: async () => ({ success: archive === 200, archives: [] }) };
    if (url === '/api/close-year') return { ok: true, status: 200, json: async () => ({ success: true, updatedAt: 78 }) };
    return { ok: true, status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 78 } }) };
  };
  const c = loadClient({ document: doc, fetch, confirm: (m) => { confirms.push(m); return confirmOk; }, setTimeout() { return 0; }, clearTimeout() {} });
  return { c, ids, calls, confirms };
}
const texts = (el) => el.children.map(x => x.textContent);

test('2.40.1 chốt sổ: nút chỉ hiện cho thiết bị chủ trên desktop (điện thoại, thiết bị khác: ẩn)', async () => {
  assert.ok(PAGE.includes('var CLOSE_UI = true'));
  for (const [desktop, archive, shown] of [[true, 200, true], [false, 200, false], [true, 403, false]]) {
    const k = closeKit({ desktop, archive });
    await k.c.loadArchives();
    assert.equal(k.ids['#closeBtn'].hidden, !shown, 'desktop=' + desktop + ' archive=' + archive);
    assert.equal(k.ids['#closeGuideBtn'].hidden, !shown, '2.40.2 nút Hướng dẫn cùng điều kiện: desktop=' + desktop + ' archive=' + archive);
    assert.equal(k.ids['#closeBox'].hidden, !shown);
  }
});

test('2.40.1 chốt sổ: 0 giao dịch bị gỡ → "Chưa có gì để chốt", nút chạy khóa, không có ô gõ; bấm vẫn không gọi', async () => {
  const k = closeKit();
  const pv = CLOSE_PV(0);
  k.c.setClosePv(pv); k.c.renderClosePreview(pv);
  const out = k.ids['#closeOut'];
  assert.ok(texts(out).includes('Chưa có gì để chốt'));
  assert.ok(!texts(out).some(t => /Không có giao dịch nào/.test(t)), 'không lặp lý do của server');
  const btn = out.children[out.children.length - 1];
  assert.equal(btn.textContent, 'Chốt sổ'); assert.equal(btn.disabled, true);
  assert.ok(!out.children.some(x => x.id === 'closeConfirm'));
  k.ids['#closeConfirm'].value = 'CHOT 2025';
  await k.c.closeRun();
  assert.equal(k.calls.filter(x => x.url === '/api/close-year').length, 0);
});

test('2.40.1 chốt sổ: bắt buộc xem trước, gõ đúng CHOT <năm>, hộp xác nhận nhắc máy khác; rồi mới gửi với X-Base-Updated của bản xem trước', async () => {
  let k = closeKit();
  k.ids['#closeConfirm'].value = 'CHOT 2025';
  await k.c.closeRun();
  assert.equal(k.calls.length, 0, 'chưa xem trước thì không gửi');
  const pv = CLOSE_PV(3);
  k.c.setClosePv(pv); k.c.renderClosePreview(pv);
  const out = k.ids['#closeOut'];
  assert.equal(out.children[out.children.length - 1].disabled, false);
  assert.ok(texts(out).some(t => /Nên chốt khi các máy khác không đang nhập dở\. Gõ CHOT 2025/.test(t)));
  k.ids['#closeConfirm'].value = 'CHOT 2026';
  await k.c.closeRun();
  assert.equal(k.calls.length, 0, 'gõ sai năm');
  k = closeKit({ confirmOk: false });
  k.c.setClosePv(pv); k.c.renderClosePreview(pv); k.ids['#closeConfirm'].value = 'CHOT 2025';
  await k.c.closeRun();
  assert.equal(k.calls.length, 0, 'bỏ ở hộp xác nhận');
  assert.match(k.confirms[0], /Nên chốt khi các máy khác không đang nhập dở/);
  k = closeKit();
  k.c.setClosePv(pv); k.c.renderClosePreview(pv); k.ids['#closeConfirm'].value = ' CHOT 2025 ';
  await k.c.closeRun();
  const post = k.calls.find(x => x.url === '/api/close-year');
  assert.ok(post, 'đã gửi');
  assert.equal(post.headers['X-Base-Updated'], '77');
  assert.deepEqual(JSON.parse(post.body), { cutoff: '2026-02-17', dryRun: false });
});

test('2.40.0 Kho tồn: "Đã bán" chỉ tính từ Tết năm sổ hiện tại (bán năm trước không đẩy vị lên đầu)', () => {
  const body = makeEl();
  const doc = { readyState: 'loading', hidden: false, activeElement: null, documentElement: makeEl(), body: makeEl(),
    querySelector(s) { return s === '#invBody' ? body : null; }, querySelectorAll() { return []; },
    createElement() { return makeEl(); }, createElementNS() { return makeEl(); }, createTextNode(t) { return { textContent: String(t) }; },
    addEventListener() {}, removeEventListener() {} };
  const c = loadClient({ document: doc });
  const ys = c.bookStart(c.todayISO());
  const before = new Date(Date.UTC(+ys.slice(0, 4), +ys.slice(5, 7) - 1, +ys.slice(8, 10) - 1)).toISOString().slice(0, 10);
  c.setDb({ products: [{ id: 'a', name: 'Atiso', stock: 9, costPrice: 1 }, { id: 'b', name: 'Bạch chỉ', stock: 5, costPrice: 1 }],
    transactions: [
      { id: 't1', date: before, type: 'BAN', productId: 'a', qty: 30, price: 1, total: 3 },
      { id: 't2', date: ys, type: 'BAN', productId: 'b', qty: 1, price: 1, total: 1 }
    ], prescriptions: [], updatedAt: 0, moneyUnit: 'dong' });
  c.renderInventory();
  assert.deepEqual(body.children.map(tr => tr.children[0].textContent), ['Bạch chỉ', 'Atiso']);
});

test('2.40.2 Hướng dẫn chốt sổ: nút cạnh "Chốt sổ…", mở hộp dlg có sẵn, nội dung đúng hành vi app', () => {
  assert.match(PAGE, /id="closeBtn" hidden>Chốt sổ…<\/button>\s*<button class="btn" type="button" data-action="guide-open" id="closeGuideBtn" hidden>Hướng dẫn chốt sổ<\/button>/);
  const dlg = PAGE.slice(PAGE.indexOf('<dialog class="dlg dlg--wide" id="guideDlg"'), PAGE.indexOf('</dialog>', PAGE.indexOf('id="guideDlg"')));
  for (const t of ['Lần đầu có dữ liệu để gỡ là sau Tết 06/02/2027', 'tiền đang nằm trong kho', 'tính theo giá vốn', 'CHOT kèm năm', 'Chưa có gì để chốt', 'Tải luu-tru-truoc-', '"truoc-chot"', 'data-action="guide-close"']) assert.ok(dlg.includes(t), t);
  assert.ok(PAGE.includes('Tải luu-tru-truoc-') && PAGE.includes("el('a', 'btn btn--sm', 'Tải ' + f.name)"), 'tên nút tải khớp');
  assert.ok(PAGE.includes("'Chưa có gì để chốt'") && PAGE.includes("'CHOT ' + closeYearOf(pv.cutoff)"), 'chữ phải gõ / dòng khóa khớp');
});

test('P2-1 touch() tăng chặt: đồng hồ đứng yên, PUT treo, đổi db trong lúc chờ → sau 200 vẫn dirty, lần gửi sau mang giao dịch mới', async () => {
  const bodies = []; let release;
  const fetch = (url, o = {}) => {
    if ((o.method || 'GET') !== 'PUT') return Promise.resolve({ status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 1 } }) });
    bodies.push(String(o.body));
    if (bodies.length === 1) return new Promise(r => { release = () => r({ status: 200, json: async () => ({ success: true, updatedAt: 500 }) }); });
    return Promise.resolve({ status: 200, json: async () => ({ success: true, updatedAt: 600 }) });
  };
  const c = loadClient({ Date: fakeClock(2026, 10, 26, 12), fetch, setTimeout() { return 0; }, clearTimeout() {} });
  c.setDb({ moneyUnit: 'dong', products: [{ id: 'P', name: 'Cam thảo', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 });
  c.setBase(1); c.setDirty(true);
  const p = c.pushState(false, false);
  await new Promise(r => setImmediate(r));
  assert.equal(bodies.length, 1, 'PUT đầu đang treo');
  c.getDb().transactions.push({ id: 'TX_MOI', date: '2026-11-26', type: 'NHAP', productId: 'P', qty: 1, price: 1, total: 1, cost: null });
  c.touch();
  release(); await p;
  assert.equal(c.isDirty(), true, 'thay đổi trong lúc chờ không bị coi là đã gửi');
  assert.ok(!bodies[0].includes('TX_MOI'));
  await c.pushState(false, false);
  assert.ok(bodies[1] && bodies[1].includes('TX_MOI'), 'lần gửi sau mang giao dịch mới');
  assert.equal(c.isDirty(), false);
});

test('2.40.4 P3-1: tên "Bán lẻ" (mọi hoa thường, sau capWords) bị chặn khi lưu đơn thuốc chén và đơn mẫu; nhánh oname cũ giữ', () => {
  const c = loadClient();
  for (const n of ['Bán lẻ', 'bán LẺ', 'BÁN LẺ']) assert.equal(c.isRetailName(c.capWords(n)), true, n);
  assert.equal(c.isRetailName(c.capWords('Bán lẻ 2')), false);
  assert.equal(c.isRetailName(c.capWords('Ban le')), false);
  assert.ok(PAGE.includes("if (isRetailName(oname)) { toast(RETAIL_NAME_MSG, 'error'); return; }"), 'saveRemedy chặn trước khi ghi');
  assert.ok(PAGE.includes("if (!cur && isRetailName(name)) { toast(RETAIL_NAME_MSG, 'error'); return; }"), 'savePreset chặn tên mới');
  assert.ok(PAGE.includes("|| oname === 'Bán lẻ');"), 'nhánh oname cho dữ liệu cũ còn nguyên');
});

test('2.40.4 P3-1: savePreset tên mới "bán lẻ" không tạo đơn mẫu, báo lỗi', () => {
  const ids = { '#remedyName': makeEl(), '#remedyPreset': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl() };
  ids['#remedyName'].value = 'bán lẻ';
  const c = loadClient({ document: trackDoc(ids), setTimeout() { return 0; }, clearTimeout() {} });
  c.setDb({ moneyUnit: 'dong', products: [{ id: 'P', name: 'Cam thảo', stock: 9, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1 });
  c.setRemedyItems([{ productId: 'P', grams: 10 }]);
  c.savePreset();
  assert.equal(c.getDb().prescriptions.length, 0);
  assert.match(ids['#toastMsg'].textContent, /dành cho đơn bán lẻ/);
});

test('2.40.4 P3-2: ngày chốt phải là YYYY-MM-DD thật; sai thì báo, không gọi máy chủ', async () => {
  for (const [d, ok] of [['2026-02-30', false], ['16/02/2026', false], ['2026-2-16', false], ['abc', false], ['2026-02-16', true]]) {
    const ids = { '#toast': makeEl(), '#toastMsg': makeEl(), '#closeOut': makeEl() };
    const calls = [];
    const c = loadClient({ document: trackDoc(ids), prompt: () => d, fetch: async (u) => { calls.push(u); return { ok: true, status: 200, json: async () => ({ success: true, dryRun: true, cutoff: '2025-01-29', updatedAt: 1, opening: [], months: [], totals: { count: 0, imp: 0, rev: 0, cost: 0, profit: 0 }, blocks: [] }) }; }, setTimeout() { return 0; }, clearTimeout() {} });
    await c.closePreview();
    assert.equal(calls.length, ok ? 1 : 0, d);
    if (!ok) assert.equal(ids['#toastMsg'].textContent, 'Ngày không hợp lệ (YYYY-MM-DD)', d);
  }
});

test('2.40.4 P3-3: chốt xong có warning thì báo cảnh báo; tải lại thất bại thì báo "Đã chốt, hãy tải lại app"', async () => {
  const run = async (reply, stateOk) => {
    const ids = { '#closeBox': makeEl(), '#arcList': makeEl(), '#closeBtn': makeEl(), '#closeGuideBtn': makeEl(), '#closeOut': makeEl(), '#closeConfirm': makeEl(), '#toast': makeEl(), '#toastMsg': makeEl() };
    const msgs = [];
    Object.defineProperty(ids['#toastMsg'], 'textContent', { get() { return msgs[msgs.length - 1] || ''; }, set(v) { msgs.push(v); } });
    const doc = trackDoc(ids);
    doc.documentElement.classList = { add() {}, remove() {}, toggle() {}, contains: (k) => k === 'desktop' };
    const fetch = async (url) => {
      if (url === '/api/close-year') return { ok: true, status: 200, json: async () => reply };
      if (String(url).startsWith('/api/state')) return stateOk ? { ok: true, status: 200, json: async () => ({ success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 78 } }) } : { ok: false, status: 500, json: async () => ({ success: false }) };
      return { ok: true, status: 200, json: async () => ({ success: true, archives: [] }) };
    };
    const c = loadClient({ document: doc, fetch, confirm: () => true, setTimeout() { return 0; }, clearTimeout() {} });
    const pv = CLOSE_PV(3);
    c.setClosePv(pv); c.renderClosePreview(pv); ids['#closeConfirm'].value = 'CHOT 2025';
    await c.closeRun();
    return msgs;
  };
  let m = await run({ success: true, updatedAt: 78, warning: 'Đã chốt nhưng file lưu trữ còn tên x.json.tmp trên hub' }, true);
  assert.ok(m.some(t => /Cảnh báo: Đã chốt nhưng file lưu trữ còn tên x\.json\.tmp/.test(t)), m.join(' | '));
  m = await run({ success: true, updatedAt: 78 }, false);
  assert.equal(m[m.length - 1], 'Đã chốt, hãy tải lại app');
  m = await run({ success: true, updatedAt: 78 }, true);
  assert.ok(!m.some(t => /Cảnh báo|hãy tải lại/.test(t)), m.join(' | '));
});

test('2.41.0 chốt sổ: nhập D = ngày cuối năm âm; C = D + 1 phải là Tết, D phải đã qua; bảng tổng kết hiện và dòng kiểm lệch khóa nút', async () => {
  const mk = (ans) => {
    const calls = [], asked = [];
    const c = loadClient({ Date: fakeClock(2026, 10, 26, 12), prompt: (m, d) => { asked.push(d); return ans; },
      fetch: async (url, o = {}) => { calls.push({ url, body: o.body }); return { ok: true, status: 200, json: async () => CLOSE_PV(3) }; }, setTimeout() { return 0; }, clearTimeout() {} });
    return { c, calls, asked };
  };
  let r = mk('2026-02-16'); await r.c.closePreview();
  assert.equal(r.asked[0], '2026-02-16', 'đề xuất D = Tết năm nay − 1');
  assert.deepEqual(JSON.parse(r.calls.find(x => x.url === '/api/close-year').body), { cutoff: '2026-02-17', dryRun: true });
  for (const bad of ['2026-02-17', '2025-12-31', '2027-02-05']) { r = mk(bad); await r.c.closePreview(); assert.equal(r.calls.filter(x => x.url === '/api/close-year').length, 0, bad + ': không gọi server'); }
  const k = closeKit();
  const pv = { ...CLOSE_PV(3), summary: { revenue: 900, cost: 600, profit: 300, imports: 1000, cash: -100, openValue: 0, closeValue: 400, diff: 100, priceDiff: -100, orphanDiff: -30, priceTop: [{ name: 'Hoàng kỳ', diff: -100 }], residual: 0, tol: 5, reasons: [] }, orphans: [{ productId: 'PROD_X', count: 2 }] };
  k.c.setClosePv(pv); k.c.renderClosePreview(pv);
  const out = k.ids['#closeOut'];
  const all = JSON.stringify(out.children.map(function f(x) { return [x.textContent, (x.children || []).map(f)]; }));
  for (const t of ['Doanh thu', 'Giá vốn hàng đã bán', 'Tiền nhập hàng trong năm', 'Tiền mặt chênh lệch', 'Giá trị tồn đầu năm', 'Giá trị tồn cuối năm', 'Chênh lệch do giá nhập thay đổi', 'Hoàng kỳ', 'tính lại theo giá nhập mới nhất', 'Giao dịch của vị đã xóa', 'PROD_X', 'Dòng kiểm khớp']) assert.ok(all.includes(t), t);
  assert.equal(out.children[out.children.length - 1].disabled, false, 'chênh lệch giá nhập lớn không khóa nút');
  const bad = { ...pv, summary: { ...pv.summary, residual: 6, reasons: ['Dòng kiểm lệch 6 đồng'] } };
  const k2 = closeKit(); k2.c.setClosePv(bad); k2.c.renderClosePreview(bad);
  const o2 = k2.ids['#closeOut'];
  assert.equal(o2.children[o2.children.length - 1].disabled, true, 'phần còn lại > làm tròn khóa nút chạy');
});

test('2.41.1 desktop: tab Sao lưu (cả viên Thiết bị) cuộn dọc trong khung, thanh tiêu đề đứng yên; các tab vừa khung giữ nguyên', () => {
  const css = PAGE;
  const rule = (sel) => { const i = css.indexOf(sel + '{'); assert.ok(i >= 0, sel); return css.slice(i, css.indexOf('}', i)); };
  assert.match(rule('html.desktop #backupBox>.card__body'), /flex:1;min-height:0;overflow-y:auto/, 'phần nội dung cuộn');
  assert.match(rule('html.desktop #backupBox[open]'), /display:flex;flex-direction:column/);
  assert.match(rule('html.desktop #backupBox[open]::details-content'), /flex:1;min-height:0/);
  assert.match(rule('html.desktop #backupBox'), /align-self:stretch/, 'thẻ đầy khung, không cao theo nội dung');
  assert.ok(!css.includes('html.desktop #backupBox{align-self:start}'));
  /* Khung vừa của Kho tồn/Lịch sử/tờ ghi (2.39.6–2.39.7) không đổi */
  assert.ok(css.includes('html.desktop .main details:not(#backupBox)[open]{display:flex;flex-direction:column}'));
  assert.ok(css.includes('html.desktop :is(#invBox,#impBox,#expBox) .tw{flex:1;min-height:0;overflow:hidden}'));
});

test('2.41.2 desktop: ô nhập/tab/nút đặt rõ mặc định cho WebKit (không dựa mặc định trình duyệt)', () => {
  const css = PAGE;
  assert.ok(css.includes('html.desktop :is(input,textarea).inp{-webkit-appearance:none;appearance:none;line-height:normal}'), 'ô nhập: chữ không cắt/lệch trong WebKit');
  assert.ok(css.includes('html.desktop .tab{-webkit-appearance:none;appearance:none;flex-direction:row;align-items:flex-start;justify-content:flex-start;text-align:left}'), 'tab thanh bên căn trái');
  assert.ok(css.includes('html.desktop .btn{-webkit-appearance:none;appearance:none;text-align:center}'));
  assert.ok(css.indexOf('html.desktop .tab{-webkit-appearance') > css.indexOf('html.desktop .tab{position:relative;display:block'), 'đứng sau luật gốc của tab');
});

/* 2.41.6: icon app xuất từ một nguồn (tools/xuat-icon.mjs); đường dẫn kèm ?v= để Safari lấy lại (kích cỡ PNG đã kiểm ở test PWA 2.16.0) */
test('2.41.6 icon: manifest kèm ?v=, có icon-1024 nguồn chung với Tauri', async () => {
  const { MANIFEST } = await import('../pwa.js');
  for (const i of JSON.parse(MANIFEST).icons) assert.match(i.src, /\.png\?v=\d+\.\d+\.\d+$/);
  /* 2.41.15: apple-touch-icon (iPhone màn hình chính) và favicon cùng ?v= với manifest — đổi icon thì đổi cả 6 chỗ (docs/handover.md) */
  const vs = new Set([...JSON.parse(MANIFEST).icons.map(i => i.src), ...[...PAGE.matchAll(/href="\/(?:apple-touch-icon\.png|favicon\.svg)(\?v=[^"]*)"/g)].map(m => m[1])].map(x => x.slice(x.indexOf('?v='))));
  assert.equal(PAGE.match(/href="\/(?:apple-touch-icon\.png|favicon\.svg)\?v=/g).length, 2, 'apple-touch-icon và favicon có ?v=');
  assert.equal(vs.size, 1, 'mọi ?v= của icon trùng nhau: ' + [...vs].join(', '));
  const b = fs.readFileSync(new URL('../src/icons/icon-1024.png', import.meta.url));
  assert.equal(b.readUInt32BE(16), 1024); assert.equal(b.readUInt32BE(20), 1024);
});

/* 2.41.7: bố cục desktop tự nhận (pointer:fine + >=900px), không cần cờ/standalone; coarse giữ bố cục điện thoại; cờ desktop=0/1 vẫn ghi đè */
function headLayout({ w, fine, ls = {}, search = '', tauri = false, standalone = false }) {
  const cls = new Set(), store = { ...ls };
  const R = { classList: { contains: k => cls.has(k), add: k => cls.add(k), remove: k => cls.delete(k), toggle: k => (cls.has(k) ? cls.delete(k) : cls.add(k)) }, style: { setProperty() {} }, setAttribute() {}, getAttribute() { return null; } };
  const el = () => ({ children: [], style: {}, classList: { add() {}, remove() {}, contains() { return false; }, toggle() {} }, setAttribute() {}, getAttribute() { return null; }, addEventListener() {}, appendChild() {}, insertBefore() {} });
  const document = { documentElement: R, getElementById: () => null, createElement: el, body: el(), querySelector: () => null, addEventListener() {} };
  const mm = q => ({ matches: /pointer:\s*fine/.test(q) ? fine : /pointer:\s*coarse/.test(q) ? !fine : /display-mode/.test(q) ? standalone : false, addEventListener() {} });
  const ctx = { document, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, location: { search }, window: tauri ? { __TAURI__: {} } : {}, matchMedia: mm, innerWidth: w, innerHeight: 800, screen: { availWidth: 3840, availHeight: 2160 }, devicePixelRatio: 1, addEventListener() {} };
  let err = null;
  try { vm.runInNewContext(headScript().replace(/%%BOOT%%/g, 'null').replace(/%%NEEDFETCH%%/g, 'false'), ctx); } catch (e) { err = e; /* phần sau (khung/nền) không cần cho kiểm lớp */ }
  /* 2.41.13 (10d-8): lỗi chỉ được phép SAU khi đã xếp lớp (desktop hoặc pt); lỗi sớm hơn làm các assert phủ định qua oan */
  if (err && !cls.has('desktop') && !cls.has('pt')) throw new Error('script đầu trang lỗi trước khi xếp lớp: ' + err.message);
  return { cls, store, err };
}
test('2.41.7 bố cục desktop tự nhận: Tauri 1280, Chromium 1100, Safari 1113 (localStorage trống, không standalone) = desktop; iPad dọc 820 và iPhone 390 = điện thoại', () => {
  assert.ok(headLayout({ w: 1280, fine: true, tauri: true }).cls.has('tauri'), 'Tauri 1280x720');
  for (const w of [1280, 1113, 1100, 900]) { const r = headLayout({ w, fine: true }); assert.ok(r.cls.has('desktop') && !r.cls.has('pt'), 'desktop ' + w); }
  const safari = headLayout({ w: 1113, fine: true, standalone: false }); assert.ok(safari.cls.has('desktop'), 'Safari Kho.app mới, không cờ, không standalone');
  for (const [w, name] of [[820, 'iPad dọc'], [390, 'iPhone']]) { const r = headLayout({ w, fine: false }); assert.ok(!r.cls.has('desktop') && r.cls.has('pt'), name + ' giữ bố cục điện thoại'); }
  assert.ok(!headLayout({ w: 820, fine: true }).cls.has('desktop'), 'chuột nhưng hẹp < 900 px: không desktop');
  assert.ok(!headLayout({ w: 1280, fine: false }).cls.has('desktop'), 'cảm ứng chính dù rộng (iPad ngang): không desktop');
  assert.ok(!headLayout({ w: 1280, fine: true, ls: { desktop: '0' } }).cls.has('desktop'), "cờ '0' ghi đè tắt");
  assert.ok(headLayout({ w: 820, fine: false, ls: { desktop: '1' } }).cls.has('desktop'), "cờ '1' ghi đè bật");
  assert.ok(headLayout({ w: 1280, fine: true, search: '?desktop=0' }).store.desktop === '0', '?desktop=0 vẫn ghi cờ');
});

/* 2.41.8: dòng ĐÃ LƯU đang sửa (Bán lẻ) đo trên trình duyệt thật (Edge headless; bỏ qua khi máy không có Edge): cùng lưới với dòng thường, tổng rộng ≤ khung, số căn phải thẳng, chip không đè ô nhập. */
test('2.41.8 dòng sửa Bán lẻ: không tràn ngang, cùng lưới, số căn phải, chip không đè', { skip: !EDGE_TEST && 'không có Edge' }, () => {
  const probe = `(function(){
    document.documentElement.classList.add('desktop'); var box = document.querySelector('#retailBox'); box.open = true;
    var tb = document.querySelector('#retailNoteBody');
    function td(c, h){ var e = document.createElement('td'); e.className = c; if (h) e.innerHTML = h; return e; }
    function row(edit){
      var tr = document.createElement('tr');
      tr.appendChild(td('c-num num muted', '1')); tr.appendChild(td('b', 'Cam thảo'));
      var q, m, a = td('c-act', '<div class="inline-row"></div>'), w = a.firstChild;
      function btn(x){ var b = document.createElement('button'); b.className = 'btn btn--icon' + (x ? ' btn--danger' : ''); b.type = 'button'; b.innerHTML = '<svg class="ico"></svg>'; return b; }
      if (edit) {
        q = td('c-qty', '<span class="qty-host qty-host--lbl"><input class="inp inp--sm inp--num" type="number" value="1"><span class="qty-hint qty-hint--label">(1 kg)</span></span>');
        m = td('c-money', '<input class="inp inp--sm inp--num" type="number" value="1111">');
        w.appendChild(btn()); w.appendChild(btn(1));
      } else { q = td('num', '1 kg <span class="muted small">(130)</span>'); m = td('num r', '1.111'); w.appendChild(btn()); }
      tr.appendChild(q); tr.appendChild(m); tr.appendChild(a); tb.appendChild(tr); return tr;
    }
    var n = row(0), e = row(1), list = document.querySelector('#retailNoteList');
    var R = function(x){ var b = x.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; };
    var inQ = e.querySelector('.c-qty input'), inM = e.querySelector('.c-money input'), hint = e.querySelector('.qty-hint');
    var out = { cls: document.documentElement.className, sw: list.scrollWidth, cw: list.clientWidth, listR: R(list)[1],
      btnR: [].map.call(e.querySelectorAll('button'), function(b){ return R(b)[1]; }),
      cellsN: [].map.call(n.children, function(c){ return R(c)[0]; }), cellsE: [].map.call(e.children, function(c){ return R(c)[0]; }),
      txtN: [R(n.children[2])[1] - parseFloat(getComputedStyle(n.children[2]).paddingRight), R(n.children[3])[1] - parseFloat(getComputedStyle(n.children[3]).paddingRight)],
      txtE: [R(inQ)[1] - parseFloat(getComputedStyle(inQ).paddingRight) - parseFloat(getComputedStyle(inQ).borderRightWidth), R(inM)[1] - parseFloat(getComputedStyle(inM).paddingRight) - parseFloat(getComputedStyle(inM).borderRightWidth)],
      hint: R(hint), inQ: R(inQ), inM: R(inM), actTd: R(e.children[4]) };
    var pre = document.createElement('pre'); pre.id = 'res'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
  })();`;
  const html = PAGE.replace(APP, '').replace('</body>', () => '<script>window.addEventListener("load",function(){setTimeout(function(){' + probe + '},50)})</script></body>');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dong-sua-'));
  try {
    fs.writeFileSync(path.join(dir, 'p.html'), html);
    const dom = execFileSync(EDGE_TEST, ['--headless=new', '--disable-gpu', '--window-size=1113,800', '--virtual-time-budget=3000', '--dump-dom', pathToFileURL(path.join(dir, 'p.html')).href], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const o = JSON.parse(/<pre id="res">([^<]*)<\/pre>/.exec(dom)[1]);
    assert.match(o.cls, /desktop/);
    assert.ok(o.sw <= o.cw + 0.5, 'thanh cuộn ngang: ' + o.sw + ' > ' + o.cw);
    for (const r of o.btnR) assert.ok(r <= o.listR + 0.5, 'nút tràn mép phải ' + r + ' > ' + o.listR);
    o.cellsN.forEach((x, i) => assert.ok(Math.abs(x - o.cellsE[i]) < 0.5, 'cột ' + i + ' lệch lưới'));
    o.txtN.forEach((x, i) => assert.ok(Math.abs(x - o.txtE[i]) < 1.5, 'số không căn phải thẳng dòng thường (cột ' + i + '): ' + x + ' vs ' + o.txtE[i]));
    assert.ok(o.hint[1] <= o.inQ[0] + 0.5, 'chip đè ô SL: ' + JSON.stringify([o.hint, o.inQ])); /* 2.41.13 (10d-9): bỏ nhánh || chấp nhận chip nằm trong ô */
    assert.ok(o.inQ[1] <= o.inM[0] && o.inM[1] <= o.actTd[0] + 0.5, 'ô nhập chạm nhau/ô thao tác');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* 2.41.9: Nhập hàng, dòng ĐANG GÕ cùng lưới và căn phải thẳng dòng thường (đo Edge headless ở 1113 và 1280). */
test('2.41.9 Nhập hàng dòng đang gõ: số căn phải thẳng dòng thường', { skip: !EDGE_TEST && 'không có Edge' }, () => {
  const probe = `(function(){
    document.documentElement.classList.add('desktop'); document.querySelector('#nhapBox').open = true;
    function td(c, h){ var e = document.createElement('td'); e.className = c; e.innerHTML = h; return e; }
    var tr = document.createElement('tr'); tr.className = 'is-row';
    tr.appendChild(td('c-num num muted', '1')); tr.appendChild(td('b', 'Cam thảo')); tr.appendChild(td('num', '1 kg')); tr.appendChild(td('num muted r', '1.111')); tr.appendChild(td('c-act', ''));
    document.querySelector('#nhapListBody').appendChild(tr);
    var q = document.querySelector('#nhapQty'), m = document.querySelector('#nhapPrice'), h = document.createElement('span'); h.className = 'qty-host'; q.parentNode.insertBefore(h, q); h.appendChild(q);
    q.value = '1'; m.value = '1111';
    var R = function(x){ return x.getBoundingClientRect(); }, P = function(x, p){ return parseFloat(getComputedStyle(x)[p]) || 0; };
    var edge = function(x){ return R(x).right - P(x, 'paddingRight') - P(x, 'borderRightWidth'); };
    var out = { txtN: [R(tr.children[2]).right - P(tr.children[2], 'paddingRight'), R(tr.children[3]).right - P(tr.children[3], 'paddingRight')], txtE: [edge(q), edge(m)],
      cellsN: [].map.call(tr.children, function(c){ return R(c).right; }), cellsE: [].map.call(document.querySelector('#nhapPendingBody tr').children, function(c){ return R(c).right; }) };
    var pre = document.createElement('pre'); pre.id = 'res'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
  })();`;
  const html = PAGE.replace(APP, '').replace('</body>', () => '<script>window.addEventListener("load",function(){setTimeout(function(){' + probe + '},50)})</script></body>');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nhap-go-'));
  try {
    fs.writeFileSync(path.join(dir, 'p.html'), html);
    for (const [w, h] of [[1113, 800], [1280, 720]]) {
      const dom = execFileSync(EDGE_TEST, ['--headless=new', '--disable-gpu', '--window-size=' + w + ',' + h, '--virtual-time-budget=3000', '--dump-dom', pathToFileURL(path.join(dir, 'p.html')).href], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
      const o = JSON.parse(/<pre id="res">([^<]*)<\/pre>/.exec(dom)[1]);
      o.cellsN.forEach((x, i) => assert.ok(Math.abs(x - o.cellsE[i]) < 0.5, w + ': cột ' + i + ' lệch lưới'));
      o.txtN.forEach((x, i) => assert.ok(Math.abs(x - o.txtE[i]) < 1.5, w + ': số dòng gõ lệch căn phải (cột ' + i + '): ' + x + ' vs ' + o.txtE[i]));
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* 2.41.9 (việc BM-A2): chuyển tab nhiều lần không được làm nút DOM/listener/heap phình (Edge + CDP, ép GC; DB thử 600 giao dịch). Đo Chromium: 50 vòng × 7 tab, sau vòng khởi động heap +0,09 MB, nút/listener +0. Bỏ qua khi không có Edge. */
test('2.41.9 chuyển tab 20 vòng × 7 tab: nút DOM, listener, heap không phình', { skip: !EDGE_TEST && 'không có Edge', timeout: 120000 }, async () => {
  const { createServer } = await import('node:http');
  const { spawn } = await import('node:child_process');
  const products = Array.from({ length: 60 }, (_, i) => ({ id: 'P' + i, name: 'Vị thuốc ' + i, stock: 50 + i, costPrice: 120000 + i * 1000 }));
  const transactions = Array.from({ length: 600 }, (_, d) => { const p = products[d % 60], day = '2026-' + String(1 + (d % 11)).padStart(2, '0') + '-' + String(1 + (d % 27)).padStart(2, '0');
    return d % 3 === 0 ? { id: 'TN' + d, date: day, type: 'NHAP', productId: p.id, qty: 5, price: p.costPrice, total: 5 * p.costPrice } : { id: 'TB' + d, date: day, type: 'BAN', productId: p.id, qty: 0.5, price: p.costPrice * 2, total: p.costPrice, retail: true, oid: 'OD' + (d % 200) }; });
  const data = { moneyUnit: 'dong', updatedAt: Date.now(), products, transactions, prescriptions: [] };
  const srv = createServer((q, r) => {
    const J = o => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (q.url.startsWith('/api/backups')) return J({ success: true, keepDays: 30, count: 0, backups: [] });
    if (q.url.startsWith('/api/unread')) return J({ success: true, ids: [] });
    if (q.url.startsWith('/api/state')) return J({ success: true, data });
    if (q.url === '/' || q.url.startsWith('/?')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(PAGE.replace('%%BOOT%%', JSON.stringify(data)).replace('%%NEEDFETCH%%', 'false')); }
    r.writeHead(404); r.end();
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  /* 2.41.13 (10d-5..7): cổng gỡ lỗi do Edge tự chọn (=0, đọc DevToolsActivePort), mọi bước CDP có hạn chờ, lỗi JS trong trang làm test rớt, chờ theo điều kiện; dọn profile sau khi Edge thoát hẳn. */
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ram-tab-'));
  const edge = spawn(EDGE_TEST, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise(r => edge.once('exit', r));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const within = (pr, ms, what) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('quá hạn chờ: ' + what)), ms).unref())]);
  const until = async (fn, ms, what) => { const t0 = Date.now(); for (;;) { const v = await fn().catch(() => null); if (v) return v; if (Date.now() - t0 > ms) throw new Error('quá hạn chờ: ' + what); await sleep(100); } };
  let ws;
  try {
    const port = await until(async () => { const f = path.join(dir, 'DevToolsActivePort'); return fs.existsSync(f) && Number(fs.readFileSync(f, 'utf8').split('\n')[0]) || null; }, 20000, 'Edge mở cổng gỡ lỗi');
    const list = await until(async () => { const l = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); return l.some(t => t.type === 'page') && l; }, 15000, 'tab Edge');
    ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
    await within(new Promise((r, rej) => { ws.onopen = r; ws.onerror = () => rej(new Error('ws lỗi')); }), 10000, 'ws mở');
    let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
    const send = (method, params = {}) => within(new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }), 20000, method);
    const ev = async x => { const m = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (m.error || m.result.exceptionDetails) throw new Error('lỗi JS trong trang: ' + JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300)); return m.result.result.value; };
    const snap = async () => { for (let i = 0; i < 3; i++) { await send('HeapProfiler.collectGarbage'); await sleep(150); } const h = (await send('Runtime.getHeapUsage')).result, d = (await send('Memory.getDOMCounters')).result; return { mb: h.usedSize / 1048576, nodes: d.nodes, ls: d.jsEventListeners }; };
    await send('Runtime.enable'); await send('HeapProfiler.enable'); await send('Page.enable');
    await send('Page.navigate', { url: 'http://127.0.0.1:' + srv.address().port + '/' });
    const tabs = ['retailBox', 'remedyBox', 'nhapBox', 'invBox', 'impBox', 'expBox', 'chartBox'];
    await until(() => ev(`document.readyState === 'complete' && ${JSON.stringify(tabs)}.every(t => document.querySelector('[data-tab=' + t + ']') && document.getElementById(t))`), 15000, 'trang app tải xong');
    /* 2.41.14: readyState 'complete' chưa chắc app đã gắn listener (máy tải nặng): chờ tới khi bấm tab đầu mở được tab */
    await until(() => ev(`document.querySelector('[data-tab=${tabs[0]}]').click(); document.getElementById('${tabs[0]}').open === true && document.querySelector('[data-tab=${tabs[0]}]').getAttribute('aria-selected') === 'true'`), 15000, 'app gắn sự kiện tab');
    const cycle = async n => { for (let i = 0; i < n; i++) for (const t of tabs) {
      const on = await ev(`document.querySelector('[data-tab=${t}]').click(); new Promise(r => setTimeout(r, 40)).then(() => document.getElementById('${t}').open === true && document.querySelector('[data-tab=${t}]').getAttribute('aria-selected') === 'true')`);
      assert.equal(on, true, 'bấm tab ' + t + ' không mở tab'); } };
    await cycle(3); await sleep(1500);
    const a = await snap(); await cycle(20); const b = await snap();
    assert.ok(b.nodes - a.nodes <= 20, 'nút DOM phình: ' + a.nodes + ' → ' + b.nodes);
    assert.ok(b.ls - a.ls <= 10, 'listener phình: ' + a.ls + ' → ' + b.ls);
    assert.ok(b.mb - a.mb <= 0.5, 'heap phình: ' + a.mb.toFixed(2) + ' → ' + b.mb.toFixed(2) + ' MB');
  } finally {
    try { ws && ws.close(); } catch { /* đã đóng */ }
    srv.close();
    if (edge.exitCode === null && edge.signalCode === null) edge.kill();
    await within(exited, 10000, 'Edge thoát').catch(() => { try { edge.kill('SIGKILL'); } catch { /* đã thoát */ } });
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  }
});

/* ============================ 2.41.22 (BZ11): tự đồng bộ lại khi mạng/hub có lại ============================ */
function syncEnv(opts = {}) {
  const timers = []; let mode = opts.mode || 'err'; const puts = []; const aborts = []; let gets = 0;
  const fetchStub = (url, o) => {
    const isPut = o && o.method === 'PUT';
    if (isPut) puts.push(mode);
    else gets++;
    if (mode === 'hang') return new Promise((res, rej) => { if (o && o.signal) o.signal.addEventListener('abort', () => { aborts.push(1); const e = new Error('abort'); e.name = 'AbortError'; rej(e); }); });
    if (mode === 'err') return Promise.reject(new TypeError('Failed to fetch'));
    return Promise.resolve({ status: 200, json: async () => isPut ? { success: true, updatedAt: 100 + puts.length } : { success: true, data: { moneyUnit: 'dong', products: [], transactions: [], prescriptions: [], updatedAt: 100 + puts.length } } });
  };
  const c = loadClient({ fetch: fetchStub, setTimeout(fn, ms) { timers.push({ fn, ms }); return timers.length; }, clearTimeout() {} });
  c.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  c.setBase(1);
  return { c, timers, puts, aborts, setMode(m) { mode = m; }, gets: () => gets };
}
const tickN = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };

test('2.41.22 B1: hẹn lùi có trần 30 s (không còn 60 s)', async () => {
  const e = syncEnv();
  assert.equal(e.c.getSyncRetryMax(), 30000);
  await e.c.pushState(false, false);
  for (let i = 0; i < 8; i++) { const t = e.timers.filter(x => x.ms >= 4000 && x.ms <= 30000).pop(); assert.ok(t); e.timers.length = 0; t.fn(); await tickN(); }
  assert.equal(e.c.getSyncRetryDelay(), 30000, 'sau nhiều lần lỗi, hẹn lùi dừng ở 30 s');
  assert.ok(e.timers.every(x => x.ms <= 30000 || x.ms === 15000), 'không có hẹn nào > 30 s: ' + e.timers.map(x => x.ms));
});

test('2.41.22 B2: online/visible/focus/khoảng trống: syncKick đặt lại hẹn lùi và gửi NGAY phần chưa gửi (không chờ hẹn)', async () => {
  const e = syncEnv();
  e.c.setDirty(true);
  await e.c.pushState(false, false);
  for (let i = 0; i < 4; i++) { const t = e.timers.filter(x => x.ms >= 4000).pop(); e.timers.length = 0; t.fn(); await tickN(); }
  assert.ok(e.c.getSyncRetryDelay() >= 16000);
  e.setMode('ok');
  const before = e.puts.length;
  e.c.syncKick(); await tickN();
  assert.equal(e.puts.length, before + 1, 'gửi ngay khi có sự kiện');
  assert.equal(e.c.isDirty(), false);
  assert.equal(e.c.getSyncRetryDelay(), 4000);
  assert.equal(e.c.getSyncErrorShown(), false);
});

test('2.41.22 B3: kết nối chết (yêu cầu treo): syncKick ngắt yêu cầu đã treo >= 5 s rồi gửi lại, không chờ 15 s', async () => {
  const e = syncEnv({ mode: 'hang' });
  e.c.setDirty(true);
  const p = e.c.pushState(false, false);
  await tickN();
  assert.equal(e.c.isPushing(), true);
  assert.equal(e.c.inflightCount(), 1);
  const t0 = Date.now(); const realNow = Date.now;
  Date.now = () => t0 + 6000; /* yêu cầu đã treo 6 s */
  try {
    e.setMode('ok');
    e.c.syncKick();
    assert.equal(e.aborts.length, 1, 'đã ngắt yêu cầu treo');
    await p; await tickN();
    const kick = e.timers.filter(x => x.ms === 50).pop();
    assert.ok(kick, 'hẹn kickAll sau 50 ms');
    kick.fn(); await tickN();
  } finally { Date.now = realNow; }
  assert.equal(e.puts.filter(m => m === 'ok').length, 1, 'gửi lại ngay sau khi ngắt');
  assert.equal(e.c.isDirty(), false);
  assert.equal(e.c.inflightCount(), 0, 'không rò yêu cầu đang bay');
});

test('2.41.22 B4: yêu cầu mới (< 5 s) không bị syncKick ngắt', async () => {
  const e = syncEnv({ mode: 'hang' });
  e.c.setDirty(true);
  e.c.pushState(false, false);
  await tickN();
  e.c.syncKick();
  assert.equal(e.aborts.length, 0);
  assert.equal(e.c.inflightCount(), 1);
});

test('2.41.22 B5: nhịp 5 s phát hiện máy vừa tỉnh (lệch > 20 s) và đẩy ngay; lệch nhỏ thì không', async () => {
  const e = syncEnv({ mode: 'ok' });
  e.c.setDirty(true);
  const realNow = Date.now; const t0 = realNow.call(Date);
  try {
    Date.now = () => t0; e.c.setLastBeat(t0);
    Date.now = () => t0 + 5000; e.c.beatCheck(); await tickN();
    assert.equal(e.puts.length, 0, 'nhịp bình thường: không đẩy');
    Date.now = () => t0 + 5000 + 3 * 3600 * 1000; e.c.beatCheck(); await tickN(); /* ngủ 3 giờ */
    assert.equal(e.puts.length, 1, 'tỉnh dậy: đẩy ngay');
  } finally { Date.now = realNow; }
});

test('2.41.22 B6: đơn chờ gửi không mất: lỗi nhiều lần rồi có mạng thì vẫn gửi đủ', async () => {
  const e = syncEnv();
  e.c.setDb({ products: [{ id: 'A', name: 'A', stock: 5, costPrice: 1000 }], transactions: [{ id: 'tx1', date: '2026-12-03', type: 'BAN', productId: 'A', qty: 1, price: 2000, total: 2000, cost: 1000 }], prescriptions: [], updatedAt: 1 });
  e.c.setDirty(true);
  for (let i = 0; i < 5; i++) { await e.c.pushState(false, false); }
  assert.equal(e.c.isDirty(), true);
  assert.equal(e.c.getDb().transactions.length, 1, 'đơn vẫn nằm trên máy');
  e.setMode('ok');
  e.c.syncKick(); await tickN();
  assert.equal(e.c.isDirty(), false);
  assert.equal(e.puts.filter(m => m === 'ok').length, 1);
  assert.equal(e.c.getDb().transactions.length, 1);
});

test('2.41.22 B7: chỉ còn lỗi đang hiện (dirty đã tắt): sự kiện mạng vẫn thử lại và xóa chấm đỏ', async () => {
  const e = syncEnv();
  await e.c.pushState(false, false);
  e.c.setDirty(false);
  assert.equal(e.c.getSyncErrorShown(), true);
  e.setMode('ok');
  e.c.syncKick(); await tickN();
  assert.equal(e.c.getSyncErrorShown(), false);
});

test('2.41.22 B8: syncKick đặt lại hẹn lùi về 4 s: kick lúc hub vẫn chết thì lần hẹn kế tiếp chỉ ~4 s, không phải 30 s', async () => {
  const e = syncEnv();
  e.c.setDirty(true);
  await e.c.pushState(false, false);
  for (let i = 0; i < 6; i++) { const t = e.timers.filter(x => x.ms >= 4000).pop(); e.timers.length = 0; t.fn(); await tickN(); }
  assert.equal(e.c.getSyncRetryDelay(), 30000);
  e.timers.length = 0;
  e.c.syncKick(); await tickN();
  const next = e.timers.filter(x => x.ms >= 4000 && x.ms <= 30000).pop();
  assert.ok(next && next.ms <= 8000, 'hẹn sau kick: ' + (next && next.ms));
});

test('2.41.22 B9: phản hồi không đọc thân (304) không làm rò inflightReq; syncKick không ngắt yêu cầu ngoài /api/state|unread', async () => {
  const e = syncEnv({ mode: 'ok' });
  const c2 = loadClient({ fetch: (u) => String(u).includes('close-year') ? new Promise(() => {}) : Promise.resolve({ status: 304, json: async () => ({}) }), setTimeout() { return 1; }, clearTimeout() {} });
  c2.setDb({ products: [], transactions: [], prescriptions: [], updatedAt: 1 });
  c2.apiFetch('/api/state'); await tickN();
  assert.equal(c2.inflightCount(), 0, '304 không để lại mục');
  c2.apiFetch('/api/close-year', { method: 'POST' }); await tickN();
  assert.equal(c2.inflightCount(), 1);
  const realNow = Date.now; Date.now = () => realNow() + 9000;
  try { assert.equal(c2.abortStale(5000), 0, 'không ngắt chốt sổ'); } finally { Date.now = realNow; }
});

test('2.41.23 màu nút: Bán đơn xanh lá đặc (btn--green) ở Bán lẻ + Thuốc chén; Lưu/Sửa đơn viền xanh dương (btn--blue); mọi nút xóa dùng MỘT class btn--danger', () => {
  assert.ok(/<button class="btn btn--green" type="button" data-action="save-retail"/.test(PAGE));
  assert.ok(/<button class="btn btn--green" type="button" data-action="save-remedy"/.test(PAGE));
  assert.ok(/<button class="btn btn--sm btn--blue" type="button" data-action="save-preset"/.test(PAGE));
  assert.ok(/<button class="btn btn--blue" type="submit" data-keep-focus>/.test(PAGE), 'Lưu nhập hàng/Lưu đơn Nhập');
  assert.ok(PAGE.includes("b.className = 'btn bx' + (ico === 'trash' ? ' btn--danger' : '');"), 'Xóa hết Bán lẻ/Nhập dùng btn--danger');
  assert.ok(/del-preset" id="remedyDelPreset"/.test(PAGE) && /btn--sm btn--danger" type="button" data-action="del-preset"/.test(PAGE));
  assert.ok(!PAGE.includes('html:not(.desktop) .btn--danger{--ctl-c'), 'bỏ luật --ctl-c đỏ lặp');
  for (const r of [
    ':root:root .btn.btn--green{background:#047857;border-color:#047857;color:#fff;font-weight:700;box-shadow:none}',
    ':root:root .btn.btn--blue{background:transparent;border-color:var(--act-b);color:var(--act-b);box-shadow:none}',
    ':root:root .btn.btn--danger{background:transparent;border-color:var(--red-text);color:var(--red-text);box-shadow:none}',
    'html:is(.desktop,.pt)[data-bg]{--act-b:#7AA7FF;--act-hv:rgba(0,0,0,.2)}', 'html{--act-b:#1E40AF;--act-hv:rgba(255,255,255,.5)}'
  ]) assert.ok(PAGE.includes(r), r);
  assert.ok(!/\.btn\.btn--(green|blue|danger)[^{]*\{[^}]*opacity/.test(PAGE), 'disabled vẫn do .btn[disabled] làm mờ');
});

test('2.41.23: beatCheck nằm trong nhịp 15 s sẵn có (không thêm setInterval 5 s làm chậm sim: 115 s → 64 s)', () => {
  assert.ok(PAGE.includes('setInterval(function(){ beatCheck(); autoRefresh(); }, 15000);'));
  assert.ok(!PAGE.includes('setInterval(beatCheck'));
});

test('2.41.24: xanh Lưu/Sửa đơn đạt tương phản >= 4,5 trên MỌI nền (đầu sáng nhất của gradient; nền sáng: điểm xấu nhất đo được #dbbabf)', () => {
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cr = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  const all = PAGE.match(/html:is\(\.desktop,\.pt\)\[data-bg\]\{--act-b:(#[0-9A-F]{6});/)[1];
  const bgs = [...PAGE.matchAll(/html:is\(\.desktop,\.pt\)\[data-bg=(\w+)\],[^{]*\{--bt:linear-gradient\(135deg,(#[0-9A-F]{6}),(#[0-9A-F]{6})\)/g)];
  assert.equal(bgs.length, 7);
  for (const [, k, a, b] of bgs) {
    const own = PAGE.match(new RegExp('html:is\\(\\.desktop,\\.pt\\)\\[data-bg=' + k + '\\]\\{--act-b:(#[0-9A-F]{6})\\}'));
    const fg = own ? own[1] : all;
    if (own) assert.ok(PAGE.indexOf(own[0]) > PAGE.indexOf('{--act-b:' + all + ';'), k + ': luật riêng phải đứng sau luật chung');
    for (const bg of [a, b]) assert.ok(cr(fg, bg) >= 4.5, k + ' ' + fg + ' trên ' + bg + ' = ' + cr(fg, bg).toFixed(2));
  }
  const light = PAGE.match(/html\{--act-b:(#[0-9A-F]{6});/)[1];
  assert.ok(cr(light, '#DBBABF') >= 4.5, 'sáng ' + cr(light, '#DBBABF').toFixed(2));
  /* đỏ: mỗi theme một --red-text, không luật chung nào đứng sau đè lên */
  const reds = [...PAGE.matchAll(/\.bgd\[data-bg=(\w+)\]\{--bt:linear-gradient\(135deg,(#[0-9A-F]{6}),(#[0-9A-F]{6})\);--muted:[^;]*;--red-text:(#[0-9A-F]{6})\}/g)];
  assert.equal(reds.length, 7);
  assert.equal(new Set(reds.map(r => r[4])).size, 7, 'bảy mã đỏ riêng');
  for (const [, k, a, b, red] of reds) for (const bg of [a, b]) assert.ok(cr(red, bg) >= 4.5, k + ' đỏ ' + cr(red, bg).toFixed(2));
  assert.ok(!/\[data-bg\]\{[^}]*--red-text:/.test(PAGE), 'luật chung [data-bg] không đặt --red-text');
  const lr = PAGE.match(/html:not\(\[data-bg\]\)\{--red-text:(#[0-9A-F]{6})\}/)[1];
  assert.ok(cr(lr, '#DBBABF') >= 4.5, 'sáng đỏ ' + cr(lr, '#DBBABF').toFixed(2));
  assert.ok(PAGE.includes(':root:root :is(.btn.btn--blue,.btn.btn--danger):hover:not(:disabled){background:var(--act-hv)}'), 'hover tối đi (nền tối) / sáng lên (nền sáng): không giảm tương phản');
});

test('2.41.25 chip trạng thái Kho tồn: .st-chip dùng chung, 7 nền + sáng đủ màu, chữ/nền >= 4,5 cả khi chọn; số 0 trung tính; không dùng btn--danger', () => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = c => { const v = c.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cr = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  /* color-mix(fg 16%, base) rồi đè lên nền: nền tối base đen .35, nền sáng base trắng .6 */
  const sel = (f, bg, light) => f.map((v, i) => v * .16 + (light ? 255 * .504 + bg[i] * .336 : bg[i] * .546));
  const bgs = [...PAGE.matchAll(/\.bgd\[data-bg=(\w+)\]\{--bt:linear-gradient\(135deg,(#[0-9A-F]{6}),(#[0-9A-F]{6})\);--muted:[^;]*;--red-text:(#[0-9A-F]{6})\}/g)];
  const own = [...PAGE.matchAll(/\[data-bg=(\w+)\]\{--st-low:(#[0-9A-F]{6});--st-out:(#[0-9A-F]{6})\}/g)];
  assert.equal(bgs.length, 7); assert.equal(own.length, 7);
  const check = (name, fg, list, light) => { for (const bg of list) for (const c of [rgb(bg), sel(rgb(fg), rgb(bg), light)]) assert.ok(cr(rgb(fg), c) >= 4.5, name + ' ' + fg + ' trên ' + bg + ' = ' + cr(rgb(fg), c).toFixed(2)); };
  for (const [, k, low, out] of own) {
    const [, , a, b, del] = bgs.find(x => x[1] === k);
    check(k + ' vàng', low, [a, b]); check(k + ' đỏ', out, [a, b]);
    assert.notEqual(out, del, k + ': đỏ hết hàng khác đỏ xóa'); assert.notEqual(low.toUpperCase(), b);
  }
  const m = PAGE.match(/html\{--st-low:(#[0-9A-F]{6});--st-out:(#[0-9A-F]{6});/);
  check('sáng vàng', m[1], ['#DBBABF', '#B4C8B4'], true); check('sáng đỏ', m[2], ['#DBBABF', '#B4C8B4'], true);
  assert.ok(/inv-chip st-chip" data-st="low" data-n="0"/.test(PAGE) && /inv-chip st-chip" data-st="out" data-n="0"/.test(PAGE));
  assert.ok(PAGE.includes("b.setAttribute('data-n', nk[f[0]]); }"));
  assert.ok(PAGE.includes(':root:root #invBox .btn.st-chip[data-n="0"]{color:var(--muted)}'));
  for (const m of PAGE.matchAll(/class="([^"]*)"/g)) assert.ok(!(m[1].includes('st-chip') && m[1].includes('btn--danger')), m[1]);
});

test('2.41.25 chấm chip Kho tồn: chấm/nền >= 3:1 mọi nền, cả khi chọn; số 0 chấm theo màu chữ mờ; dùng ::before, không thêm DOM', () => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = c => { const v = c.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const cr = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  const sel = (f, bg, light) => f.map((v, i) => v * .16 + (light ? 255 * .504 + bg[i] * .336 : bg[i] * .546));
  const one = re => { const m = PAGE.match(re); assert.ok(m, String(re)); return m.slice(1); };
  const [ll, lo] = one(/html\{--dot-low:(#[0-9A-F]{6});--dot-out:(#[0-9A-F]{6})\}/);
  const [dl, dout] = one(/\[data-bg\]\{--dot-low:(#[0-9A-F]{6});--dot-out:(#[0-9A-F]{6})\}/);
  const [sl, so] = one(/html\{--st-low:(#[0-9A-F]{6});--st-out:(#[0-9A-F]{6});/);
  const check = (name, dot, text, bgs, light) => { for (const bg of bgs) for (const c of [rgb(bg), sel(rgb(text), rgb(bg), light)]) assert.ok(cr(rgb(dot), c) >= 3, name + ' ' + dot + ' trên ' + bg + ' = ' + cr(rgb(dot), c).toFixed(2)); };
  const bgs = [...PAGE.matchAll(/\.bgd\[data-bg=(\w+)\]\{--bt:linear-gradient\(135deg,(#[0-9A-F]{6}),(#[0-9A-F]{6})\)/g)];
  assert.equal(bgs.length, 7);
  for (const [, k, a, b] of bgs) {
    const [low, out] = one(new RegExp('\\[data-bg=' + k + '\\]\\{--st-low:(#[0-9A-F]{6});--st-out:(#[0-9A-F]{6})\\}'));
    const own = PAGE.match(new RegExp('\\[data-bg=' + k + '\\]\\{--dot-out:(#[0-9A-F]{6})\\}'));
    check(k + ' vàng', dl, low, [a, b]); check(k + ' đỏ', own ? own[1] : dout, out, [a, b]);
  }
  check('sáng vàng', ll, sl, ['#DBBABF', '#B4C8B4'], true); check('sáng đỏ', lo, so, ['#DBBABF', '#B4C8B4'], true);
  assert.ok(PAGE.includes('.st-chip::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:currentColor}'));
  assert.ok(PAGE.includes('.st-chip:not([data-n="0"])::before{background:var(--dot)}'));
  assert.ok(PAGE.includes('.st-chip::before{position:absolute;left:3px;top:3px}'), 'điện thoại: chấm không làm nút rộng thêm');
});

/* F1: tiến trình chết sau khi IDB commit, trước khi ghi cờ dirty/base vào localStorage */
const F1_BOOT = async (data, lsEntries) => {
  const b = idbEnv({ data }, lsEntries);
  return b.client.loadLocalBundle();
};
async function f1Crash() {
  const a = idbEnv({}, {}, []);
  await a.client.loadLocalBundle();
  a.client.setDb(IDB_DB('Đã đồng bộ', 40)); a.client.setBase(40); a.client.setDirty(false);
  a.client.saveLocalFn(); await a.client.getIdbChain();
  const before = Object.fromEntries(a.store); /* localStorage còn dirty=0, base cũ */
  a.client.setDb(IDB_DB('Chưa gửi', 41)); a.client.setBase(40); a.client.setDirty(true);
  a.client.saveLocalFn(); await a.client.getIdbChain();
  return { data: a.state.data, before };
}

test('F1: chết giữa IDB commit và ghi cờ → mở lại vẫn thấy thay đổi chưa gửi (dirty + base đúng), init không lấy hub đè', async () => {
  const { data, before } = await f1Crash();
  assert.equal(before.kho_db_dirty_v1, '0');
  const bun = await F1_BOOT(data, before);
  assert.equal(bun.local.products[0].name, 'Chưa gửi');
  assert.equal(bun.wasDirty, true); assert.equal(bun.savedBase, 40);
  const e = bootEnv({ ...before, kho_fix_upd_2408: '1' }, { indexedDB: fakeIdb({ data, puts: 0 }), __DB__: IDB_DB('Hub mới', 50) });
  await tick();
  assert.equal(JSON.parse(data.get('db')).products[0].name, 'Chưa gửi', 'bản chưa gửi không bị bản hub đè');
  assert.ok(e.calls.includes('PUT'), 'gửi thay đổi lên (hub tự trả 409 nếu lệch base)');
});

test('F1: bản sạch không bị nhận nhầm là dirty; bản do bản app cũ ghi (không cập nhật cờ IDB) theo cờ localStorage', async () => {
  const { data, before } = await f1Crash();
  const c = idbEnv({ data }, before);
  await c.client.loadLocalBundle();
  c.client.setDb(IDB_DB('Đã gửi', 41)); c.client.setBase(41); c.client.setDirty(false);
  c.client.saveLocalFn(); await c.client.getIdbChain();
  const clean = await F1_BOOT(data, { ...before, kho_db_dirty_v1: '1' }); /* chết trước khi ghi cờ sạch */
  assert.equal(clean.wasDirty, false); assert.equal(clean.savedBase, 41);
  data.set('db', JSON.stringify(IDB_DB('Bản cũ ghi', 77))); /* lùi về bản app trước rồi nâng lại */
  const old = await F1_BOOT(data, { kho_db_dirty_v1: '1', kho_cloud_base_v1: '60' });
  assert.equal(old.wasDirty, true); assert.equal(old.savedBase, 60);
});

test('F1: di trú lại từ localStorage ghi cờ IDB theo localStorage (không giữ cờ IDB cũ)', async () => {
  const { data } = await f1Crash();
  const m = await F1_BOOT(data, { kho_db_local_v1: JSON.stringify(IDB_DB('Từ LS', 41)), kho_db_dirty_v1: '0', kho_cloud_base_v1: '45' });
  assert.equal(m.wasDirty, false); assert.equal(m.savedBase, 45);
  const again = await F1_BOOT(data, {});
  assert.equal(again.wasDirty, false); assert.equal(again.savedBase, 45);
  await F1_BOOT(data, { kho_db_local_v1: JSON.stringify(IDB_DB('LS bẩn', 46)), kho_db_dirty_v1: '1', kho_cloud_base_v1: '45' });
  assert.equal((await F1_BOOT(data, {})).wasDirty, true, 'di trú giữ cờ dirty');
});

/* Luật trước đây chỉ viết bằng chữ cho agent. */
const repoText = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const PKG = () => JSON.parse(repoText('package.json'));

test('luật: `npm run kiem` và CI chạy đủ 6 bộ test', () => {
  const { kiem, ...scripts } = PKG().scripts, ci = repoText('.github/workflows/ci.yml');
  for (const name of ['lint', 'lint:client', 'test:client', 'test', 'test:auth', 'test:sim']) {
    const cmd = name === 'test' ? 'npm test' : 'npm run ' + name;
    assert.ok(kiem.split(' && ').includes(cmd), 'kiem thiếu ' + cmd);
    assert.ok(ci.split(/\r?\n/).some(l => l.endsWith(' ' + cmd) || l.endsWith(' ' + scripts[name])), 'CI thiếu ' + cmd);
  }
});

test('luật: không thêm thư viện khi chưa được duyệt', () => {
  assert.deepEqual(Object.keys(PKG().dependencies).sort(), ['better-sqlite3', 'express']);
  assert.deepEqual(Object.keys(PKG().devDependencies), ['eslint']);
});

test('luật: trang và manifest không tải tài nguyên ngoài', async () => {
  const { MANIFEST } = await import('../pwa.js');
  assert.deepEqual((PAGE + MANIFEST).match(/(?:\b(?:src|href)\s*=\s*|url\(\s*|@import\s+|"src"\s*:\s*)["']?(?:https?:)?\/\/[^\s"')>]+/gi) || [], []);
});

test('luật: phiên bản khớp ở package.json, package-lock, README, CHANGELOG', () => {
  const v = PKG().version, lock = JSON.parse(repoText('package-lock.json'));
  assert.deepEqual([lock.version, lock.packages[''].version, repoText('README.md').match(/Phiên bản mã: \*\*([\d.]+)\*\*/)[1], repoText('CHANGELOG.md').match(/^## \[([\d.]+)\]/m)[1]], [v, v, v, v]);
});

/* ===== 2.41.27: Sửa tên / Lưu đơn trong hộp đơn thuốc chén ĐÃ BÁN ===== */
const soldRow = (id, pid, total, extra = {}) => ({ id, date: '2026-11-20', type: 'BAN', productId: pid, qty: 0.1, price: total * 10, total, cost: 100, rx: true, g: 50, thang: 2, unitPrice: 5000, ts: 5, oid: 'OD1', oname: 'Đơn Chú Bảo', ...extra });
const soldDb = (extra = {}) => ({ moneyUnit: 'dong', updatedAt: 1, prescriptions: [],
  products: [{ id: 'p1', name: 'Cam thảo', stock: 10, costPrice: 1000 }, { id: 'p2', name: 'Bạch truật', stock: 20, costPrice: 1000 }],
  transactions: [soldRow('t1', 'p1', 6000), soldRow('t2', 'p2', 4000, { g: 20, qty: 0.04 })], ...extra });
const soldAct = (c, a) => c.handleAction({ getAttribute: k => (k === 'data-action' ? a : null) });
const idle = async c => { for (let i = 0; i < 50; i++) { await new Promise(r => setImmediate(r)); if (!c.isPushing()) await new Promise(r => setImmediate(r)); } };
function soldClient(o = {}) {
  const st = { confirms: [], prompts: [] };
  const answers = (o.answers || []).slice(), oks = (o.oks || []).slice();
  const els = { '#toast': makeEl(), '#toastMsg': makeEl(), '#orderRename': makeEl(), '#orderSave': makeEl(), '#orderBody': makeEl() };
  const c = loadClient({ document: Object.assign(trackDoc(els), { createTextNode: () => makeEl() }), setTimeout() { return 0; }, clearTimeout() {}, fetch: N1_FAKE_FETCH,
    prompt: (m, d) => { st.prompts.push([m, d]); return answers.length ? answers.shift() : null; },
    confirm: m => { st.confirms.push(m); return oks.length ? oks.shift() : true; } });
  c.setDb(soldDb(o.db)); c.setBase(1); c.setOrderCur('OD1');
  return { c, st, els, toast: () => els['#toastMsg'].textContent, tx: () => c.getDb().transactions, rx: () => c.getDb().prescriptions };
}

test('2.41.27 Sửa tên: chỉ đổi oname của mọi dòng cùng đơn, viết hoa; tiền/tồn/vốn/ngày/thứ tự giữ nguyên; trống/hủy/"bán lẻ" không đổi', () => {
  const other = soldRow('x', 'p1', 1, { oid: 'OD2', oname: 'Khác' });
  const base = soldDb(); base.transactions.push(other);
  const r = soldClient({ answers: ['  đơn   cô lan '], db: { transactions: base.transactions } });
  const before = JSON.parse(JSON.stringify(r.c.getDb()));
  soldAct(r.c, 'order-rename');
  assert.deepEqual(r.st.prompts[0], ['Tên đơn', 'Đơn Chú Bảo']);
  assert.deepEqual(Array.from(r.tx(), t => t.oname), ['Đơn Cô Lan', 'Đơn Cô Lan', 'Khác']);
  const strip = a => JSON.parse(JSON.stringify(a)).map(t => { delete t.oname; return t; });
  assert.deepEqual(strip(r.tx()), strip(before.transactions));
  assert.deepEqual(JSON.parse(JSON.stringify(r.c.getDb().products)), before.products);
  assert.equal(r.c.isDirty(), true);
  for (const a of [null, '', '   ', 'đơn chú bảo', 'bán lẻ', 'a'.repeat(201)]) {
    const s = soldClient({ answers: [a] });
    soldAct(s.c, 'order-rename');
    assert.deepEqual(Array.from(s.tx(), t => t.oname), ['Đơn Chú Bảo', 'Đơn Chú Bảo'], String(a));
    assert.equal(s.c.isDirty(), false, String(a));
  }
});

test('2.41.27 Sửa tên / Lưu đơn: đơn trước mốc chốt sổ không đổi tên; bán lẻ không có hai nút; đơn thuốc chén có', () => {
  const r = soldClient({ answers: ['Tên Mới'], db: { closed: { cutoff: '2026-12-01', months: [] } } });
  soldAct(r.c, 'order-rename');
  assert.equal(r.st.prompts.length, 0);
  assert.match(r.toast(), /sổ đã chốt/);
  assert.equal(r.tx()[0].oname, 'Đơn Chú Bảo');
  r.c.openOrder('OD1');
  assert.equal(r.els['#orderRename'].hidden, false); assert.equal(r.els['#orderSave'].hidden, false);
  const retail = soldClient({ answers: ['Tên Mới'], db: { transactions: [{ id: 'a', date: '2026-11-20', type: 'BAN', productId: 'p1', qty: 1, price: 1, total: 1, retail: true, oid: 'OD1', oname: 'Bán lẻ' }] } });
  retail.c.openOrder('OD1');
  assert.equal(retail.els['#orderRename'].hidden, true); assert.equal(retail.els['#orderSave'].hidden, true);
  soldAct(retail.c, 'order-rename'); soldAct(retail.c, 'order-save');
  assert.equal(retail.st.prompts.length, 0); assert.equal(retail.rx().length, 0);
});

test('2.41.27 Lưu đơn: lấy vị, gram mỗi thang, số thang, tổng tiền như đơn đã bán; không đụng giao dịch/tồn', () => {
  const r = soldClient();
  const before = JSON.stringify([r.tx(), r.c.getDb().products]);
  soldAct(r.c, 'order-save');
  const [p] = r.rx();
  assert.equal(r.rx().length, 1);
  assert.equal(p.name, 'Đơn Chú Bảo'); assert.equal(p.thang, 2); assert.equal(p.total, 10000);
  assert.deepEqual(JSON.parse(JSON.stringify(p.items)), [{ productId: 'p1', grams: 50 }, { productId: 'p2', grams: 20 }]);
  assert.equal(JSON.stringify([r.tx(), r.c.getDb().products]), before);
  assert.equal(r.c.getOrderCur(), null, 'đóng hộp để thấy thông báo');
  assert.match(r.toast(), /Đã lưu đơn "Đơn Chú Bảo"/);
});

test('2.41.27 Lưu đơn trùng tên: đồng ý thì ghi đè đúng ID; từ chối thì nhập tên khác; hủy thì không đổi gì', () => {
  const old = () => ({ prescriptions: [{ id: 'RX1', name: 'Đơn Chú Bảo', items: [{ productId: 'p1', grams: 1 }], total: 1, thang: 1 }] });
  let r = soldClient({ db: old(), oks: [true] });
  soldAct(r.c, 'order-save');
  assert.equal(r.rx().length, 1); assert.equal(r.rx()[0].id, 'RX1'); assert.equal(r.rx()[0].total, 10000); assert.equal(r.rx()[0].items.length, 2);
  r = soldClient({ db: old(), oks: [false], answers: ['bảo mới'] });
  soldAct(r.c, 'order-save');
  assert.equal(r.rx().length, 2); assert.equal(r.rx()[0].total, 1, 'đơn cũ nguyên'); assert.equal(r.rx()[1].name, 'Bảo Mới');
  assert.equal(r.tx()[0].oname, 'Đơn Chú Bảo', 'không đổi tên đơn đã bán');
  r = soldClient({ db: old(), oks: [false], answers: [null] });
  soldAct(r.c, 'order-save');
  assert.equal(r.rx().length, 1); assert.equal(r.rx()[0].total, 1); assert.equal(r.c.isDirty(), false);
});

test('2.41.27 Lưu đơn: vị đã xóa khỏi kho thì không lưu, báo rõ; đơn không đặt tên thì hỏi tên; một vị hai dòng thì cộng gram', () => {
  let r = soldClient({ db: { products: [{ id: 'p1', name: 'Cam thảo', stock: 10, costPrice: 1000 }] } });
  soldAct(r.c, 'order-save');
  assert.equal(r.rx().length, 0); assert.match(r.toast(), /1 vị đã bị xóa/);
  r = soldClient({ answers: ['thuốc ho'], db: { transactions: [soldRow('t1', 'p1', 6000, { oname: 'Đơn thuốc lẻ' }), soldRow('t2', 'p1', 4000, { g: 20, oname: 'Đơn thuốc lẻ' })] } });
  soldAct(r.c, 'order-save');
  assert.deepEqual(r.st.prompts[0], ['Tên đơn', '']);
  assert.equal(r.rx()[0].name, 'Thuốc Ho');
  assert.deepEqual(JSON.parse(JSON.stringify(r.rx()[0].items)), [{ productId: 'p1', grams: 70 }]);
});

async function twoSold(answer) {
  const hub = fakeHub();
  const s = soldDb(); hub.state = { moneyUnit: 'dong', products: s.products, transactions: s.transactions, prescriptions: [] };
  const a = auDevice(hub), b = auDevice(hub, { prompt: () => answer });
  await a.c.pullState(false); await b.c.pullState(false);
  return { hub, a, b };
}
const hubRows = hub => hub.state.transactions.map(t => [t.id, t.oname, t.total]);

test('2.41.27 đồng bộ: đổi tên rồi gửi, máy khác tải về thấy tên mới', async () => {
  const { hub, a, b } = await twoSold('tên mới');
  b.c.setOrderCur('OD1'); soldAct(b.c, 'order-rename'); await idle(b.c);
  assert.deepEqual(hubRows(hub), [['t1', 'Tên Mới', 6000], ['t2', 'Tên Mới', 4000]]);
  await a.c.pullState(false);
  assert.deepEqual(Array.from(a.c.getDb().transactions, t => t.oname), ['Tên Mới', 'Tên Mới']);
});

test('2.41.27 đồng bộ: máy khác đã sửa tiền/xóa dòng cùng đơn, máy này đổi tên ⇒ tiền theo máy kia, tên mới, không hỏi, không hồi sinh dòng', async () => {
  let t = await twoSold('tên mới');
  t.a.c.delTx('t2'); await idle(t.a.c);
  assert.deepEqual(hubRows(t.hub), [['t1', 'Đơn Chú Bảo', 10000]]);
  t.b.c.setOrderCur('OD1'); soldAct(t.b.c, 'order-rename'); await idle(t.b.c);
  assert.deepEqual(hubRows(t.hub), [['t1', 'Tên Mới', 10000]]);
  assert.equal(t.hub.state.products[1].stock, 20.04, 'tồn hoàn đúng một lần');
  assert.equal(t.b.confirms(), 0);
  /* chiều ngược: đổi tên tới hub trước, máy giữ bản cũ mới xóa dòng */
  t = await twoSold('tên mới');
  t.b.c.setOrderCur('OD1'); soldAct(t.b.c, 'order-rename'); await idle(t.b.c);
  t.a.c.delTx('t2'); await idle(t.a.c);
  assert.deepEqual(hubRows(t.hub), [['t1', 'Tên Mới', 10000]]);
  assert.equal(t.hub.state.products[1].stock, 20.04);
  assert.equal(t.a.confirms(), 1, 'chỉ câu xác nhận xóa dòng, không hỏi xung đột');
});

test('2.41.27 gộp: hai máy đặt hai tên khác nhau thì hỏi; dòng không phải thuốc chén vẫn gộp như cũ', () => {
  const c = loadClient({});
  const S = (mut) => { const d = soldDb(); mut(d); return c.sanitize(d, []); };
  let asks = 0;
  const r = c.mergeState(S(() => {}), S(d => d.transactions.forEach(x => { x.oname = 'H'; })), S(d => d.transactions.forEach(x => { x.oname = 'L'; })), () => { asks++; return 'L'; });
  assert.equal(asks, 2); assert.deepEqual(Array.from(r.state.transactions, x => x.oname), ['L', 'L']);
  const R = f => S(d => { d.transactions.forEach(x => { delete x.rx; x.retail = true; }); f(d); });
  const k = c.mergeState(R(() => {}), R(d => { d.transactions.pop(); }), R(d => { d.transactions[1].oname = 'L'; }), () => 'L');
  assert.equal(k.state.transactions.length, 2); assert.equal(k.kept, 1);
});

test('2.41.28 D: khôi phục từ file khi đang gửi → chặn, giữ db (trước đây thay db rồi pushState bỏ cờ X-Force vì pushing)', async () => {
  const raw = JSON.stringify({ app: 'quan-ly-kho', data: { moneyUnit: 'dong', products: [{ id: 'p1', name: 'A Giao', stock: 1, costPrice: 85 }], transactions: [], prescriptions: [] } });
  const heads = [];
  const client = loadClient({
    confirm: () => true, FileReader: readerOf(raw), Blob: class { constructor() {} },
    fetch: (url, o) => { heads.push((o && o.headers) || {}); return new Promise(() => {}); } /* PUT đang bay, chưa về */
  });
  client.setDb({ products: [{ id: 'keep', name: 'Giữ', stock: 1, costPrice: 1 }], transactions: [], prescriptions: [], updatedAt: 1, moneyUnit: 'dong' });
  client.setDirty(true);
  client.pushState(false);
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  assert.equal(client.isPushing(), true, 'dữ kiện: đang gửi');
  client.restoreFromFile({ size: raw.length });
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  assert.equal(client.getDb().products[0].name, 'Giữ', 'không thay db khi chưa gửi được X-Force');
  assert.ok(!heads.some(h => h['X-Force'] === '1'));
});

test('2.41.28: mỗi lần mở ghi số đo khởi động (tối đa 20) vào localStorage kho_boot_v1', async () => {
  const nav = { workerStart: 0, fetchStart: 5, connectStart: 6, connectEnd: 9, requestStart: 10, responseEnd: 40, domContentLoadedEventEnd: 120 };
  const performance = { now: () => 300, getEntriesByType: k => k === 'navigation' ? [nav] : k === 'paint' ? [{ startTime: 150 }] : [] };
  const store = {}, localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, clear() {} };
  const client = loadClient({ performance, localStorage });
  client.bootRec(); /* init gọi bootRec() ở cuối; DOM giả không chạy hết init */
  const raw = localStorage.getItem('kho_boot_v1');
  assert.ok(raw, 'đã ghi');
  const last = JSON.parse(raw).pop();
  assert.deepEqual(last.slice(1), [0, 5, 6, 9, 10, 40, 120, 150, 300, 0]);
});
