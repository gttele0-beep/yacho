(function () {
'use strict';
const DMG_NAMES = ['腐食', '亀裂', 'ゆるみ・脱落', '破断', '防食機能の劣化', 'ひびわれ', '剥離・鉄筋露出', '漏水・遊離石灰', '抜け落ち', '補修・補強材の損傷',
  '床版ひびわれ', 'うき', '遊間の異常', '路面の凹凸', '舗装の異常', '支承部の機能障害', 'その他', '定着部の異常', '変色・劣化', '漏水・滞水',
  '異常な音・振動', '異常なたわみ', '変形・欠損', '土砂詰まり', '沈下・移動・傾斜', '洗掘'];
const PED = (function () {
  // [歩道橋の記号, 名称, 工種, 材料, 中の記号]
  const TABLE = [
    // 上部構造(SP)
    ['SPmg', '主桁', 'SP', 'S', 'Mg'], ['SPgb', 'ゲルバー部', 'SP', 'S', 'Gb'], ['SPcr', '横桁', 'SP', 'S', 'Cr'], ['SPst', '縦桁', 'SP', 'S', 'St'],
    ['SPds', '床版', 'SP', 'S', 'Ds'], ['SPcf', '対傾構', 'SP', 'S', 'Cf'], ['SPlu', '上横構', 'SP', 'S', 'Lu'], ['SPli', '下横構', 'SP', 'S', 'Ll'], ['SPll', '下横構', 'SP', 'S', 'Ll'],
    ['SPwg', '地覆', 'SP', 'S', 'Fg'], ['SPpl', '添接板', 'SP', 'S', 'Yp'], ['SPvs', '垂直補剛材', 'SP', 'S', 'Yv'], ['SPsa', '補剛材', 'SP', 'S', 'Ys'], ['SPtx', '上部構造その他', 'SP', 'S', 'Sx'], ['SPsx', '上部構造その他', 'SP', 'S', 'Sx'],
    // 下部構造(SB 橋脚・SA 橋台・FP 基礎)
    ['SBbp', '柱部・壁部', 'SB', 'S', 'Pw'], ['SBco', '根巻きコンクリート', 'SB', 'C', 'Yc'], ['SBpb', '梁部', 'SB', 'S', 'Pb'], ['SBpc', '隅角部・接合部', 'SB', 'S', 'Pc'], ['SBpx', '橋脚その他', 'SB', 'S', 'Px'],
    ['SAap', '胸壁', 'SA', 'C', 'Ap'], ['SAac', '竪壁', 'SA', 'C', 'Ac'], ['SAaw', '翼壁', 'SA', 'C', 'Aw'], ['SAax', '橋台その他', 'SA', 'C', 'Ax'],
    ['FPff', 'フーチング', 'FP', 'C', 'Ff'], ['FPfx', '基礎その他', 'FP', 'C', 'Fx'],
    // 上下部接続部(BP)
    ['BPsh', '支承本体', 'BP', 'S', 'Bh'], ['BPsa', 'アンカーボルト', 'BP', 'S', 'Ba'], ['BPsm', '沓座モルタル', 'BP', 'C', 'Bm'], ['BPsc', '台座コンクリート', 'BP', 'C', 'Bc'], ['BPbx', '支承部その他', 'BP', 'S', 'Bx'],
    // 階段部(ST)
    ['STmg', '主桁', 'STs', 'S', 'Qm'], ['STwg', '地覆(階段)', 'STs', 'S', 'Qw'], ['STri', '蹴上げ', 'STs', 'S', 'Qr'], ['STtr', '踏み板', 'STs', 'S', 'Qt'], ['STsl', '斜路部', 'STs', 'C', 'Qs'], ['STtx', 'その他', 'STs', 'S', 'Qx'],
    ['STbp', '柱部・壁部', 'STp', 'S', 'Qp'], ['STco', '根巻きコンクリート', 'STp', 'C', 'Qc'], ['STpb', '梁部', 'STp', 'S', 'Qb'], ['STpc', '隅角部・接合部', 'STp', 'S', 'Qj'], ['STpx', '橋脚その他(階段)', 'STp', 'S', 'Qq'],
    ['STab', '橋台', 'STa', 'C', 'Qa'], ['STff', 'フーチング', 'STf', 'C', 'Qf'], ['STfx', '基礎その他(階段)', 'STf', 'C', 'Qy'],
    ['STsh', '支承本体', 'STb', 'S', 'Qh'], ['STsa', 'アンカーボルト', 'STb', 'S', 'Qn'], ['STsm', '沓座モルタル', 'STb', 'C', 'Qo'], ['STsc', '台座コンクリート', 'STb', 'C', 'Qk'], ['STbx', '支承部その他(階段)', 'STb', 'S', 'Qz'],
    ['STjp', '階段部の接続部', 'STs', 'S', 'Qg'],
    // その他の接続部(SC)
    ['SCjp', 'フック・ボルト', 'SC', 'S', 'Kj'], ['SCjr', '剛結部', 'SC', 'S', 'Kr'], ['SCcx', 'その他', 'SC', 'S', 'Kx'],
    // その他(E)
    ['Epr', '落橋防止システム', 'E', 'S', 'Ss'], ['Eej', '伸縮装置', 'E', 'S', 'Ej'], ['Epa', '舗装', 'E', 'C', 'Pm'], ['Ebr', '高欄', 'E', 'S', 'Ra'], ['Eba', '手すり', 'E', 'S', 'Zb'],
    ['Ebb', '目隠し板', 'E', 'S', 'Zm'], ['Esb', '裾隠し板', 'E', 'S', 'Zs'], ['Efe', '落下物防止柵', 'E', 'S', 'Zf'], ['Ewpa', '排水受け', 'E', 'S', 'Dr'], ['Ews', '排水樋', 'E', 'S', 'Zw'],
    ['Ewpi', '排水管', 'E', 'S', 'Dp'], ['Eil', '照明施設', 'E', 'S', 'Zi'], ['Esi', '道路標識', 'E', 'S', 'Zg'], ['Eut', '添架物', 'E', 'S', 'Ut'], ['Epx', 'その他', 'E', 'S', 'Zx'],
  ];
  const BY_PED = new Map(), BY_ALIAS = new Map();
  TABLE.forEach((r) => { const o = { ped: r[0], name: r[1], kousyu: r[2], zairyo: r[3], alias: r[4] }; BY_PED.set(r[0], o); if (!BY_ALIAS.has(r[4])) BY_ALIAS.set(r[4], o); });
  // 歩道橋の記号を探す(長いものから)。後ろに4桁の要素番号が続くものだけ
  const PEDS = TABLE.map((r) => r[0]).sort((a, b) => b.length - a.length);
  const IN_RE = new RegExp('(' + PEDS.join('|') + ')(?=\\s*\\d{4})', 'g');
  const st = { on: false, seen: 0 };

  // 文字の中の歩道橋の記号を中の記号に置き換える。colors(1文字ずつの色)があれば、それも合わせて詰める
  function toAlias(text, colors) {
    if (!text || !/[A-Z]{1,2}[a-z]{2,3}\s*\d{4}/.test(text)) return colors ? { text, colors } : text;
    let out = '', oc = colors ? [] : null, last = 0, m; IN_RE.lastIndex = 0;
    while ((m = IN_RE.exec(text))) {
      const o = BY_PED.get(m[1]); if (!o) continue;
      out += text.slice(last, m.index) + o.alias;
      if (oc) { oc.push(...colors.slice(last, m.index)); const c = colors[m.index] || 'black'; oc.push(c, c); }
      last = m.index + m[1].length; st.seen++;
    }
    if (!last) return colors ? { text, colors } : text;
    out += text.slice(last); if (oc) oc.push(...colors.slice(last));
    st.on = true;
    return colors ? { text: out, colors: oc } : out;
  }
  // 中の記号 → 歩道橋の記号(歩道橋のときだけ)
  function symOut(sym) { if (!st.on) return sym; const o = BY_ALIAS.get(sym); return o ? o.ped : sym; }
  // 文字の中の「記号+4桁」を歩道橋の記号に戻す
  const OUT_RE = /(^|[^A-Za-z])([A-Z][a-z])(?=\s*\d{4})/g;
  function toPed(text) {
    if (!st.on || text == null) return text;
    return String(text).replace(OUT_RE, (all, pre, s) => { const o = BY_ALIAS.get(s); return o ? pre + o.ped : all; });
  }
  // 道路橋にない中の記号は、似た部材の決まり(損傷の種類など)を借りる
  const ANALOG = { Yp: 'Mg', Yv: 'Mg', Ys: 'Mg', Yc: 'Pw', Qm: 'Mg', Qw: 'Fg', Qr: 'Mg', Qt: 'Mg', Qs: 'Ds', Qx: 'Mg', Qp: 'Pw', Qc: 'Pw', Qb: 'Pb', Qj: 'Pc', Qq: 'Px', Qa: 'Ac', Qf: 'Ff', Qy: 'Fx',
    Qh: 'Bh', Qn: 'Ba', Qo: 'Bm', Qk: 'Bc', Qz: 'Bx', Qg: 'Mg', Kj: 'Mg', Kr: 'Mg', Kx: 'Mg', Zb: 'Ra', Zm: 'Ra', Zs: 'Ra', Zf: 'Gf', Zw: 'Dp', Zi: 'Ut', Zg: 'Ut', Zx: 'Ut' };
  function analog(sym) { return ANALOG[sym] || sym; }
  // 1つの記号:歩道橋の記号なら中の記号に(見つけたら歩道橋として扱う)
  function aliasOf(sym) { const o = BY_PED.get(String(sym || '').trim()); if (!o) return sym; st.on = true; return o.alias; }
  function info(sym) { return BY_ALIAS.get(sym) || BY_PED.get(sym) || null; }
  function members() { const o = {}; TABLE.forEach((r) => { if (!o[r[4]]) o[r[4]] = [r[2], r[3], r[1]]; }); return o; }
  function setOn(v) { st.on = !!v; }
  return { TABLE, analog, aliasOf, toAlias, toPed, symOut, info, members, setOn, get on() { return st.on; }, get seen() { return st.seen; } };
})();
const ELEM = (function () {
  // 定期点検要領(付属表)の部材記号ごとの工種。工種が決まっていない部材に使う(歩道橋は別の決まりなので使わない)
  const STD_KOUSYU = (function () { const o = {}, G = { A: 'Ac Ap Aw Ax', B: 'Ba Bc Bh Bm Bx', C: 'Cb Ct Cx Eg Iw Jo Lj Rd Sg Sw', D: 'Dp Dr Dx', E: 'Sd Se Ss', F: 'Ff Fx', I: 'Ip', P: 'Pb Pc Pw Px', R: 'Cu Ej Fg Gf Me Pm Ra Si', S: 'Ar Bt Ca Cf Cn Co Cr Ds Dt Em Gb Ha Ll Lu Mg Pa Pp Pt Rg Rp Sa Sc St Sx Td Th Ts', U: 'Ut', W: 'Ww' }; Object.keys(G).forEach((k) => G[k].split(' ').forEach((sy) => { o[sy] = k; })); return o; })();
  const stdKousyu = (sym) => ((typeof PED !== 'undefined' && PED.on) ? '' : (sym === 'Aw' && curKind === 'culvert') ? 'C' : (STD_KOUSYU[sym] || ''));
  // 構造の種類:溝橋(ボックスカルバート)か橋梁か。橋ごとの指定(st.basic.kyokyo)があればそれ、なければ部材記号から自動で決める
  //   自動:頂版・側壁・底版・隔壁(Ct・Sw・Cb・Iw)があって、上部構造の部材(主桁・横桁・縦桁・床版など)がなければ溝橋
  //   溝橋では翼壁(Aw)の工種が C(溝橋)、橋梁では A(橋台)(カルテ入力システムの溝橋の実データで確かめた)
  const BOX_SYMS = ['Ct', 'Sw', 'Cb', 'Iw'], SUP_SYMS = ['Mg', 'Cr', 'St', 'Ds', 'Gb', 'Bt', 'Dt', 'Pt', 'Ar', 'Sa', 'Rg', 'Rp', 'Lu', 'Ll', 'Cf'];
  function autoKind(prev, analysis) {
    const sy = new Set();
    ((analysis && analysis.rows) || []).forEach((r) => sy.add(r.symbol));
    if (prev) { (prev.elements || []).forEach((e) => sy.add(e.sym)); if (prev.members && prev.members.forEach) prev.members.forEach((m) => sy.add(m.sym)); }
    return BOX_SYMS.some((x) => sy.has(x)) && !SUP_SYMS.some((x) => sy.has(x)) ? 'culvert' : 'bridge';
  }
  function kindSet() { try { const b = window.__state && window.__state.basic; return b && (b.kyokyo === 'culvert' || b.kyokyo === 'bridge') ? b.kyokyo : ''; } catch (e) { return ''; } }
  function kindOf(prev, analysis) { return kindSet() || autoKind(prev, analysis); }
  let curKind = 'bridge';
  // 部材ごとの既定値(日栄橋のデータ記録様式から取り出したもの)。工種・材料・名称と、評価記入表に並べる損傷の種類
  const DEFAULT_MEMBERS = {"Mg": ["S", "S", "主桁"], "Cr": ["S", "S", "横桁"], "St": ["S", "S", "縦桁"], "Ds": ["S", "C", "床版"], "Cf": ["S", "S", "対傾構"], "Ll": ["S", "S", "下横構"], "Ap": ["A", "C", "胸壁"], "Ac": ["A", "C", "竪壁"], "Ff": ["F", "C", "フーチング"], "Bh": ["B", "S", "支承本体"], "Ba": ["B", "S", "アンカーボルト"], "Bc": ["B", "C", "台座コンクリート"], "Ss": ["E", "C", "落橋防止構造"], "Gf": ["R", "S", "防護柵"], "Fg": ["R", "C", "地覆"], "Ej": ["R", "C", "伸縮装置"], "Pm": ["R", "A", "舗装"], "Dr": ["D", "S", "排水ます"], "Dp": ["D", "S", "排水管"], "Dx": ["D", "S", "その他"], "Ct": ["C", "C", "頂版"], "Sw": ["C", "C", "側壁"], "Cb": ["C", "C", "底版"], "Eg": ["C", "X", "目地部"], "Aw": ["C", "C", "翼壁"], "Cx": ["C", "S", "その他(照明施設)"], "Si": ["R", "S", "遮音施設"], "Cu": ["R", "C", "縁石"], "Ut": ["U", "S", "添架物"]};
  const DEFAULT_TYPES = {"Mg": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Cr": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "St": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ds": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "抜け落ち", "補修・補強材の損傷", "床版ひびわれ", "うき", "遊間の異常", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Cf": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ll": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ac": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Bh": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "遊間の異常", "支承部の機能障害", "その他", "漏水・滞水", "異常な音・振動", "変形・欠損", "土砂詰まり", "沈下・移動・傾斜"], "Ss": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "うき", "遊間の異常", "その他", "変色・劣化", "変形・欠損", "土砂詰まり"], "Gf": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "変形・欠損", "腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "ひびわれ", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変形・欠損"], "Fg": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "変形・欠損"], "Ej": ["ひびわれ", "うき", "その他", "異常な音・振動", "変形・欠損", "腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "ひびわれ", "遊間の異常", "路面の凹凸", "その他", "漏水・滞水", "異常な音・振動", "変形・欠損", "土砂詰まり"], "Pm": ["路面の凹凸", "舗装の異常", "その他", "土砂詰まり"], "Dr": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Dp": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Dx": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Ap": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ff": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ba": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "遊間の異常", "支承部の機能障害", "その他", "漏水・滞水", "異常な音・振動", "変形・欠損", "土砂詰まり", "沈下・移動・傾斜"], "Bc": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"]};
  // 記号が既定にないときの、材料ごとの並べ方
  // 記号+材料ごとの並べ方(日栄橋・カルバート・コンクリート橋のタテログ出力から取り出したもの)。こちらを優先する
  const TYPES_SM = {"Ct|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "抜け落ち", "補修・補強材の損傷", "床版ひびわれ", "うき", "その他", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Sw|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Eg|X": ["ゆるみ・脱落", "遊間の異常", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Aw|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Pm|A": ["路面の凹凸", "舗装の異常", "その他", "土砂詰まり"], "Mg|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "抜け落ち", "補修・補強材の損傷", "床版ひびわれ", "うき", "遊間の異常", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ac|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Gf|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "その他", "変形・欠損"], "Ut|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "その他", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Mg|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Cr|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "St|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ds|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "抜け落ち", "補修・補強材の損傷", "床版ひびわれ", "うき", "遊間の異常", "その他", "定着部の異常", "変色・劣化", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Cf|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Ll|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "補修・補強材の損傷", "遊間の異常", "その他", "定着部の異常", "漏水・滞水", "異常な音・振動", "異常なたわみ", "変形・欠損"], "Bh|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "遊間の異常", "支承部の機能障害", "その他", "漏水・滞水", "異常な音・振動", "変形・欠損", "土砂詰まり", "沈下・移動・傾斜"], "Ss|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "うき", "遊間の異常", "その他", "変色・劣化", "変形・欠損", "土砂詰まり"], "Gf|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "変形・欠損"], "Fg|C": ["ひびわれ", "剥離・鉄筋露出", "漏水・遊離石灰", "補修・補強材の損傷", "うき", "その他", "変色・劣化", "変形・欠損"], "Ej|C": ["ひびわれ", "うき", "その他", "異常な音・振動", "変形・欠損"], "Ej|S": ["腐食", "亀裂", "ゆるみ・脱落", "破断", "防食機能の劣化", "ひびわれ", "遊間の異常", "路面の凹凸", "その他", "漏水・滞水", "異常な音・振動", "変形・欠損", "土砂詰まり"], "Dr|S": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Dp|S": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"], "Dx|S": ["腐食", "破断", "防食機能の劣化", "その他", "変色・劣化", "漏水・滞水", "変形・欠損", "土砂詰まり"]};
  const TYPES_BY_MATERIAL = { S: TYPES_SM['Mg|S'], C: TYPES_SM['Ac|C'], A: TYPES_SM['Pm|A'], X: TYPES_SM['Eg|X'] };
  // 部材の並び順:定期点検要領の付属表-1.2「各部材の名称と記号」(路上は表-4.1.1)の順
  //   上部構造 → (溝橋の本体) → 下部構造 → 支承部 → 落橋防止システム → 路上 → 排水施設 → 点検施設 → 添架物 → 袖擁壁。ここにない記号は後ろ
  const ORDER = [
    'Mg', 'Gb', 'Cr', 'St', 'Ds', 'Cf', 'Lu', 'Ll', 'Bt', 'Dt', 'Pt', 'Ar', 'Sa', 'Ha', 'Ca', 'Pa', 'Rg', 'Rp', 'Sc', 'Ts', 'Th', 'Td', 'Co', 'Cn', 'Pp', 'Em', 'Sx',
    'Ct', 'Sw', 'Cb', 'Iw', 'Jo', 'Lj', 'Eg',
    'Pw', 'Pb', 'Pc', 'Px', 'Ap', 'Ac', 'Aw', 'Ax', 'Ff', 'Fx',
    'Bh', 'Ba', 'Bm', 'Bc', 'Bx',
    'Ss', 'Sd', 'Se', 'Sf', 'Cx',
    'Ra', 'Gf', 'Fg', 'Me', 'Ej', 'Si', 'Cu', 'Pm',
    'Dr', 'Dp', 'Dx', 'Ip', 'Ut', 'Ww', 'Sg', 'Rd']
    .concat(Object.keys(DEFAULT_MEMBERS)).filter((v, i, a) => a.indexOf(v) === i);

  // 並び順:歩道橋のときは歩道橋の要領の部材の順(上部構造→下部構造→上下部接続部→階段部→その他の接続部→その他)
  const ordOf = (sym) => {
    if (typeof PED !== 'undefined' && PED.on) { const i = PED.TABLE.findIndex((r) => r[4] === sym); if (i >= 0) return i; return 900 + Math.max(0, ORDER.indexOf(sym)); }
    return ORDER.indexOf(sym);
  };
  const key = (sym, el) => sym + el;
  const prevAllOn = () => { try { return typeof localStorage !== 'undefined' && localStorage.getItem('el.prevAllOn') === '1'; } catch (e) { return false; } };
  const normDmg = (s) => String(s || '').normalize('NFKC').replace(/[（(].*?[）)]/g, '').replace(/[\s　]/g, '').replace(/･/g, '・');

  // 材料は「S,C」のように複数(最大4つ)。材料ごとの並びをつなげる
  const mats = (z) => String(z || '').split(/[,、・\/\s]+/).map((x) => x.trim().toUpperCase()).filter((x) => /^[A-Z]$/.test(x)).slice(0, 4);
  // 材料が2つ以上のとき、両方の材料にある損傷(⑰その他など)は1行だけにする。
  //   どちらの材料の行にするかは e.dmgPick['記号|損傷'](部材材料のページで選ぶ)。選んでいなければ先の材料
  function typesForMat(e) {
    const ms = mats(e.zairyo);
    if (ms.length <= 1) return typesOne(e.sym, ms[0] || '').map((t) => ({ t, m: ms[0] || '' }));
    const all = [], at = {};
    ms.forEach((m) => typesOne(e.sym, m).forEach((t) => { const n = normDmg(t); at[n] = at[n] || []; if (at[n].indexOf(m) >= 0) return; all.push({ t, m, n }); at[n].push(m); }));
    // 要素ごとの選択(記号+番号|損傷)→ 部材ごとの選択(記号|損傷)→ 先の材料
    const pick = (n) => { const P = e.dmgPick || {}; const p = P[e.sym + e.el + '|' + n] || P[e.sym + '|' + n]; return p && at[n].indexOf(p) >= 0 ? p : at[n][0]; };
    return all.filter((x) => at[x.n].length < 2 || pick(x.n) === x.m).map((x) => ({ t: x.t, m: x.m }));
  }
  // 部材の要素で、材料が2つ以上ある組み合わせから「両方の材料にある損傷」:[{ n: 損傷, ms: [材料…] }]
  function dupTypes(sym, zairyoList) {
    const res = {}, order = [];
    zairyoList.forEach((z) => {
      const ms = mats(z); if (ms.length < 2) return;
      const at = {};
      ms.forEach((m) => typesOne(sym, m).forEach((t) => { const n = normDmg(t); (at[n] = at[n] || []).indexOf(m) < 0 && at[n].push(m); }));
      Object.keys(at).forEach((n) => { if (at[n].length < 2) return; if (!res[n]) { res[n] = []; order.push(n); } at[n].forEach((m) => { if (res[n].indexOf(m) < 0) res[n].push(m); }); });
    });
    return order.map((n) => ({ n, ms: res[n] }));
  }
  function typesFor(e) {
    const seen = {}, out = [];
    typesForMat(e).forEach((x) => { if (!seen[x.t]) { seen[x.t] = 1; out.push(x.t); } });
    return out;
  }
  function typesOne(sym, m) {
    if (typeof PED !== 'undefined' && !DEFAULT_MEMBERS[sym] && PED.analog(sym) !== sym) sym = PED.analog(sym);   // 歩道橋の部材:似た部材の並び
    const e = { sym };
    if (TYPES_SM[e.sym + '|' + m]) return TYPES_SM[e.sym + '|' + m];
    const d = DEFAULT_MEMBERS[e.sym];
    if (DEFAULT_TYPES[e.sym] && (!m || (d && d[1] === m))) return DEFAULT_TYPES[e.sym];   // 材料が既定と同じとき
    return TYPES_BY_MATERIAL[m] || DEFAULT_TYPES[e.sym] || TYPES_SM['Mg|S'];
  }

  // 「横桁Cr0104,0105」→ [Cr0104, Cr0105]
  function parseRef(s) {
    const m = /([A-Z][a-z])(\d{4})((?:[,、]\d{4})*)/.exec(s || '');
    if (!m) return [];
    return [m[1] + m[2]].concat((m[3] || '').split(/[,、]/).filter(Boolean).map((x) => m[1] + x));
  }

  // 前回→今回の対応(矢印の旗揚げから自動で作る)
  function autoMap(analysis) {
    const out = [];
    const seen = {};
    analysis.flags.forEach((f) => {
      if (!f.frame) return;
      f.blk.groups.forEach((g) => {
        if (!g.from) return;
        const from = parseRef(g.from);
        const to = g.elements.map((el) => g.symbol + el);
        from.forEach((fk, i) => {
          const tk = to[Math.min(i, to.length - 1)];
          if (!seen[fk + '>' + tk]) { seen[fk + '>' + tk] = 1; out.push({ from: fk, to: tk, auto: true }); }
        });
      });
    });
    return out;
  }

  // edits: { added:[{sym,el,name,kousyu,zairyo}], removed:{key:1}, vis:{key:'不可視'|'一部不可視'|''}, attrs:{sym:{kousyu,zairyo,name}}, map:[{from,to}], mapOff:{'from>to':1} }
  // inferFrom: 材料の推定に使う読み取り結果(径間に分けたときも、橋全体の損傷から推定する)
  // ---- 「特記なき主桁は①腐食-b」(要素番号を書かない特記なき損傷)----
  //   その枠(の径間)で、要素番号の画面に出ている主桁の要素全部に①腐食-bを付ける。旗揚げのある要素は外す(旗揚げと重なるので)
  //   同じ要素に同じ損傷の行がもうあるとき(番号つきの特記なき損傷など)も外す
  function resetGeneric(a) {
    if (!a || !Array.isArray(a.rows)) return;
    if (a.rows.some((r) => r.generic)) { const keep = a.rows.filter((r) => !r.generic); a.rows.length = 0; keep.forEach((r) => a.rows.push(r)); }
    if (a.__genNon && a.__genNon.length) { a.__genNon.sort((x, y) => x.i - y.i).forEach((x) => a.rows.splice(Math.min(x.i, a.rows.length), 0, x.r)); }
    a.__genNon = []; a.genericInfo = [];
  }
  function symOfName(name, sym, members) {
    if (sym && members[sym]) return sym;
    const n = String(name || '').replace(/\s/g, '');
    const keys = Object.keys(members);
    const bare = (x) => String(x || '').replace(/\s/g, '');
    let hit = keys.filter((k) => bare(members[k].name) === n);
    if (!hit.length) hit = keys.filter((k) => { const m = /[\[［(（]([^\]］)）]+)[\]］)）]/.exec(members[k].name || ''); return m && bare(m[1]) === n; });
    return hit.length === 1 ? hit[0] : (sym || null);
  }
  function expandGeneric(a, els, members) {
    const G = a.generic || []; if (!G.length || !Array.isArray(a.rows)) return;
    const flagged = new Set(a.rows.filter((r) => r.kind === '旗揚げ' && r.dmgName !== 'NON').map((r) => r.symbol + r.element));
    const has = new Set(a.rows.filter((r) => r.dmgName !== 'NON').map((r) => r.symbol + r.element + '|' + r.dmgName));
    const added = new Set();
    // 確認の窓(tokki_confirm)で直した内容:basic.tokkiFix[文|部材名] = { sym: 記号を決め直す, now: 程度を決め直す, off: この文は使わない }
    const FX = (typeof window !== 'undefined' && window.__state && window.__state.basic && window.__state.basic.tokkiFix) || {};
    G.forEach((g0) => {
      const key = String(g0.text || '') + '|' + g0.name, fx = FX[key] || {};
      const g = fx.now ? Object.assign({}, g0, { items: g0.items.map((it) => Object.assign({}, it, { now: fx.now })) }) : g0;
      const sym = (fx.sym && members[fx.sym]) ? fx.sym : symOfName(g.name, g.symbol, members);
      const info = { key, text: g.text, frameNo: g.frameNo, name: g.name, sym, n: 0, skipFlag: 0, skipDup: 0, miss: !sym, off: !!fx.off, fixed: !!(fx.sym || fx.now), items: g.items.map((it) => ({ no: it.no, name: it.name, now: it.now, detail: it.detail || '' })) };
      a.genericInfo.push(info);
      if (!sym || fx.off) return;
      const targets = [...els.values()].filter((e) => e.sym === sym && e.include !== false).sort((x, y) => (x.el < y.el ? -1 : 1));
      targets.forEach((e) => {
        if (flagged.has(e.sym + e.el)) { info.skipFlag++; return; }
        if (g.items.every((it) => has.has(e.sym + e.el + '|' + it.name))) { info.skipDup++; return; }
        let any = false;
        g.items.forEach((it) => {
          const k = e.sym + e.el + '|' + it.name; if (has.has(k)) return; has.add(k); any = true;
          a.rows.push({ flagId: g.flagId, kind: '特記なき', generic: true, frameNo: g.frameNo, view: g.view, name: e.name || g.name, symbol: e.sym, element: e.el, from: '', memo: '',
            dmgNo: it.no, dmgName: it.name, prev: it.prev, prevFromChange: it.prevFromChange, now: it.now, detail: it.detail, color: it.color,
            reportPhotos: '', photoIds: '', pairs: '', warn: [], raw: g.text });
        });
        if (any) { info.n++; added.add(e.sym + e.el); e.damaged = true; e.non = false; }
      });
    });
    // 「①腐食は⑤防食機能の劣化-e(分類1)を伴う。」は、足した行にも付ける
    (a.accomp || []).forEach((ac) => {
      a.rows.filter((r) => r.generic && r.dmgName === ac.from && (ac.frameNo == null || r.frameNo === ac.frameNo)).forEach((r) => {
        const k = r.symbol + r.element + '|' + ac.name; if (has.has(k)) return; has.add(k);
        a.rows.push(Object.assign({}, r, { dmgNo: ac.no, dmgName: ac.name, prev: null, prevFromChange: false, now: ac.grade, detail: ac.detail, warn: [], accomp: ac.text }));
      });
    });
    // 損傷を足した要素の「損傷なし(NON)」の行は出さない(作り直すときに戻せるように、場所ごと覚えておく)
    if (added.size) {
      for (let i = a.rows.length - 1; i >= 0; i--) { const r = a.rows[i]; if (r.dmgName === 'NON' && added.has(r.symbol + r.element)) { a.__genNon.push({ i, r }); a.rows.splice(i, 1); } }
    }
  }

  function build(prev, analysis, edits, inferFrom) {
    edits = edits || {};
    resetGeneric(analysis);   // 前に足した「特記なき主桁は①腐食-b」の行を外してから作り直す
    curKind = kindOf(prev, inferFrom || analysis);
    const members = {};       // sym -> {kousyu, zairyo, name}
    Object.keys(DEFAULT_MEMBERS).forEach((s) => { const d = DEFAULT_MEMBERS[s]; members[s] = { kousyu: d[0], zairyo: d[1], name: d[2], src: '既定' }; });
    if (members.Aw) members.Aw.kousyu = curKind === 'culvert' ? 'C' : 'A';   // 翼壁:溝橋は C、橋梁は A
    // 歩道橋:工種(SP・STs など)・名称は歩道橋の要領の呼び方
    if (typeof PED !== 'undefined' && PED.on) { const pm = PED.members(); Object.keys(pm).forEach((s) => { const d = pm[s]; members[s] = { kousyu: d[0], zairyo: d[1], name: d[2], src: '既定' }; }); }
    // 前回調書の値:工種・材料は1文字の記号のときだけ使う。名称は新様式の呼び方(既定)を優先
    const okCode = (x) => /^[A-Z]$/.test(x || '') || (typeof PED !== 'undefined' && PED.on && /^(SP|SB|SA|FP|BP|ST[spafb]|SC|E)$/.test(x || ''));
    const okMat = (x) => mats(x).length > 0 && String(x).replace(/[,、・\/\s]/g, '').length === mats(x).length;
    if (prev) prev.members.forEach((m) => {
      const d = members[m.sym];
      members[m.sym] = {
        kousyu: okCode(m.kousyu) ? m.kousyu : (d ? d.kousyu : ''),
        zairyo: okMat(m.zairyo) ? mats(m.zairyo).join(',') : (d ? d.zairyo : ''),
        name: (function () {
          var pn = String(m.name || '').replace(/^.*[（(](.*)[)）]$/, '$1').trim();
          // 「その他(○○)」の部材は、前回調書に書いてある名前を使う(照明施設・道路標識などは橋によって違う)
          if (d && /^その他[(（]/.test(d.name) && pn && pn !== 'その他') return /^その他/.test(pn) ? pn : 'その他(' + pn + ')';
          return d ? d.name : pn;
        })(),
        src: '前回',
      };
    });
    Object.keys(edits.attrs || {}).forEach((s) => { members[s] = Object.assign({}, members[s] || {}, edits.attrs[s], { src: '手入力' }); });
    // 工種がまだ決まっていない部材(既定の一覧・前回調書・手入力のどれにもない)は、定期点検要領の部材の一覧の工種にする(その３-３・転記で工種が空にならないように)
    Object.keys(members).forEach((s) => { if (!members[s].kousyu && stdKousyu(s)) members[s] = Object.assign({}, members[s], { kousyu: stdKousyu(s) }); });

    // 前回調書も手入力もない部材は、損傷の種類から材料を推定する(例:主桁に「ひびわれ」「うき」があればコンクリート)
    if (analysis) {
      const dm = {};
      (inferFrom || analysis).rows.forEach((r) => { if (r.dmgName !== 'NON') (dm[r.symbol] = dm[r.symbol] || new Set()).add(normDmg(r.dmgName)); });
      Object.keys(dm).forEach((sym) => {
        const m = members[sym];
        if (!m || (m.src !== '既定' && m.src)) return;
        const covers = (z) => { const ts = typesOne(sym, z).map(normDmg); return [...dm[sym]].every((d) => ts.includes(d)); };
        if (covers(mats(m.zairyo)[0] || '')) return;
        const alt = ['C', 'S', 'A', 'X'].find((z) => covers(z));
        if (alt) members[sym] = Object.assign({}, m, { zairyo: alt, src: '推定' });
      });
    }
    const map = (analysis ? autoMap(analysis) : []).filter((m) => !(edits.mapOff || {})[m.from + '>' + m.to]).concat((edits.map || []).map((m) => ({ from: m.from, to: m.to, auto: false })));
    const renamedFrom = new Set(map.map((m) => m.from));

    const els = new Map();
    const add = (sym, el, name, src) => {
      if (!/^[A-Z][a-z]$/.test(sym) || !/^\d{4}$/.test(el)) return;
      const k = key(sym, el);
      let e = els.get(k);
      if (!e) {
        const mm = members[sym] || {};
        e = { key: k, sym, el, name: mm.name || name || '', kousyu: mm.kousyu || '', zairyo: mm.zairyo || '', src: {}, vis: '', non: false };
        if (!mm.name && name) members[sym] = { kousyu: '', zairyo: '', name, src: '損傷図' };
        els.set(k, e);
      }
      e.src[src] = true;
      return e;
    };
    if (prev) prev.elements.forEach((p) => { if (!renamedFrom.has(key(p.sym, p.el)) || map.some((m) => m.to === key(p.sym, p.el))) add(p.sym, p.el, p.name, 'prev'); });
    if (analysis) analysis.rows.forEach((r) => {
      const e = add(r.symbol, r.element, r.name, 'dxf');
      if (e && r.dmgName === 'NON') e.non = true;
    });
    if (analysis) analysis.rows.forEach((r) => { if (r.dmgName !== 'NON') { const e = els.get(key(r.symbol, r.element)); if (e) e.damaged = true; } });
    (edits.added || []).forEach((a) => { const e = add(a.sym, a.el, a.name, 'user'); });
    Object.keys(edits.removed || {}).forEach((k) => els.delete(k));
    // 「前回調書の要素も最初から出力する」:橋のデータに覚える(ほかのパソコンで開いても同じ出力になるように)。まだなければこのパソコンの設定
    if (edits.prevAllOn == null && prevAllOn()) edits.prevAllOn = true;
    const pAll = !!edits.prevAllOn;
    els.forEach((e) => {
      const mm = members[e.sym] || {};
      e.name = mm.name || e.name; e.kousyu = mm.kousyu || stdKousyu(e.sym) || '';
      // 材料は要素ごとにも選べる(edits.elMat[要素]。なければ部材の材料)
      const om = (edits.elMat || {})[e.key];
      e.zairyo = om && okMat(om) ? mats(om).join(',') : (mm.zairyo || ''); e.matOwn = !!(om && okMat(om)); e.dmgPick = edits.dmgMat || null;
      if (e.damaged) e.non = false;
      e.vis = (edits.vis || {})[e.key] != null ? edits.vis[e.key] : (e.kousyu === 'F' && !e.src.dxf ? '不可視' : '');
      // 前回調書にしかない要素は、番号の振り直しで使わなくなった可能性が高いので、初期状態では出力しない(基礎は除く)
      //   設定「前回調書の要素も最初から出力する」(この端末に保存)がオンなら、前回調書の要素も最初から出力する
      e.include = (edits.include || {})[e.key] != null ? edits.include[e.key] : !!(e.src.dxf || e.src.user || e.kousyu === 'F' || pAll);
    });
    if (analysis) expandGeneric(analysis, els, members);
    const list = [...els.values()].sort((a, b) => {
      const oa = ordOf(a.sym), ob = ordOf(b.sym);
      return ((oa < 0 ? 999 : oa) - (ob < 0 ? 999 : ob)) || (a.sym < b.sym ? -1 : a.sym > b.sym ? 1 : 0) || (a.el < b.el ? -1 : 1);
    });
    return { list, members, map };
  }

  // 今回の要素の前回の番号
  function prevKeysOf(map, k) {
    const from = map.filter((m) => m.to === k).map((m) => m.from);
    return from.length ? from : [k];
  }
  function prevGrade(prev, map, sym, el, dmg) {
    if (!prev || !prev.grades || typeof prev.grades.get !== 'function') return null;
    let best = null;
    prevKeysOf(map, sym + el).forEach((pk) => {
      const g = prev.grades.get(pk + '|' + normDmg(dmg));
      if (g && (!best || g > best)) best = g;
    });
    // 埼玉県様式 別表5の前回(調査結果):部材×番号の程度から探す(番号の付け方は出力と同じ決まり)
    if (!best && prev.units && typeof SAITAMA !== 'undefined') {
      const u = unitOfEl(sym, el), d = normDmg(dmg);
      prev.units.forEach((x) => { if (x.label === u.label && x.no === u.no) { const g = x.g[d]; if (g && (!best || (g !== '不可視' && g > best))) best = g; } });
    }
    return best;
  }
  function unitOfEl(sym, el) {
    const R = (typeof window !== 'undefined' && window.__state && window.__state.basic && window.__state.basic.saitamaRules) || {};
    const ru = R[sym] || SAITAMA.defaultRule(sym, '');
    return { label: ru.label, no: SAITAMA.unitNo(ru.rule, String(el || '')) };
  }

  // ---- 定期点検要領(R6・直轄)表-4.1.1「対象とする損傷の種類の標準」:部材ごと・材料(鋼/コンクリート/その他)ごとに使える損傷 ----
  // 損傷は番号(①=1 … ㉖=26)。⑰その他はどの部材でも使える(表では省略されている)。null は「制限なし」(その他の部材など)
  const DN = ['', '腐食', '亀裂', 'ゆるみ・脱落', '破断', '防食機能の劣化', 'ひびわれ', '剥離・鉄筋露出', '漏水・遊離石灰', '抜け落ち', '補修・補強材の損傷',
    '床版ひびわれ', 'うき', '遊間の異常', '路面の凹凸', '舗装の異常', '支承部の機能障害', 'その他', '定着部の異常', '変色・劣化', '漏水・滞水',
    '異常な音・振動', '異常なたわみ', '変形・欠損', '土砂詰まり', '沈下・移動・傾斜', '洗掘'];
  const STEEL_SUP = [1, 2, 3, 4, 5, 10, 13, 18, 20, 21, 22, 23], CONC_SUP = [6, 7, 8, 9, 10, 11, 12, 13, 18, 19, 20, 21, 22, 23];
  const PIER_S = [1, 2, 3, 4, 5, 10, 20, 21, 22, 23], PIER_C = [6, 7, 8, 10, 12, 18, 19, 20, 21, 22, 23];
  const ROAD_S = [1, 2, 3, 4, 5, 10, 23], ROAD_C = [6, 7, 8, 10, 12, 19, 23];
  const FALL_S = [1, 2, 3, 4, 5, 13, 21, 22, 23, 24], FALL_C = [6, 7, 8, 12, 13, 19, 23, 24];
  const JOINT = { S: [1, 2, 3, 4, 5, 13, 20, 21, 23, 24], C: [6, 7, 8, 10, 12, 13, 18, 19, 20, 21, 22, 23], X: [3, 13, 18, 19, 20, 23, 24] };
  const CULV_W = [6, 7, 8, 10, 12, 19, 20, 21, 22, 23];
  const Y = {};
  const set = (syms, S, C, X) => syms.split(' ').forEach((k) => { Y[k] = { S: S || [], C: C || [], X: X || [] }; });
  set('Mg Gb Cr St Ds', STEEL_SUP, CONC_SUP);
  set('Cf Lu Ll Bt Dt Pt Pa Pp', STEEL_SUP, []);
  set('Ar Sa Ha Ca Rg Rp Sc Ts Th Td Em', STEEL_SUP, CONC_SUP);
  set('Co', STEEL_SUP, []);
  set('Cn', [1, 5, 23], [6, 7, 8, 12, 18, 19, 23]);
  set('Pw Pb Pc', PIER_S, PIER_C);
  set('Ap Ac Aw', [], PIER_C);
  set('Ff', [1, 2, 5, 25, 26], [6, 7, 25, 26]);
  set('Bh', [1, 2, 3, 4, 5, 13, 16, 20, 21, 23, 24, 25], [], [4, 13, 16, 19, 20, 21, 23, 24]);
  set('Ba', [1, 2, 3, 4, 5, 16, 23]);
  set('Bm Bc', [], [6, 7, 12, 16, 20, 23]);
  set('Ss', FALL_S, FALL_C, [4, 13, 19, 21, 22, 23, 24]);
  set('Sd', FALL_S, FALL_C);
  set('Ra Gf Fg Me', ROAD_S, ROAD_C);
  set('Ej', [1, 2, 3, 4, 5, 13, 14, 20, 21, 23, 24], [6, 12, 21, 23], [13, 14, 19, 20, 21, 23, 24]);
  set('Si', [1, 2, 3, 4, 5, 19, 23], [], [3, 19, 23]);
  set('Cu', [], [6, 7, 8, 12, 19, 23]);
  set('Pm', [], [14, 15, 24], [14, 15, 24]);
  set('Dr Dp', [1, 4, 5, 19, 20, 23, 24], [], [4, 19, 20, 23, 24]);
  set('Ip Ut', [1, 2, 3, 4, 5, 21, 22, 23], [], [1, 2, 3, 4, 5, 21, 22, 23]);
  set('Ww', [], [6, 7, 8, 19, 23, 25]);
  set('Ct', [], [6, 7, 8, 9, 10, 11, 12, 19, 20, 21, 22, 23]);
  set('Sw Iw', [], CULV_W);
  set('Cb', [], CULV_W, [25]);
  set('Jo Lj Eg', JOINT.S, JOINT.C, JOINT.X);
  set('Sg', [], [], [25]);
  set('Rd', [], [], [15]);
  const colOf = (m) => m === 'S' ? 'S' : m === 'C' ? 'C' : 'X';   // ゴム・塩ビ・アスファルト・その他の材料は「その他」の列
  // 使える損傷の名前の一覧(⑰その他を含む)。表にない部材は null
  function youryou(sym, zairyo) {
    if (typeof PED !== 'undefined' && !Y[sym]) sym = PED.analog(sym);
    const y = Y[sym]; if (!y) return null;
    const ms = mats(zairyo); if (!ms.length) return null;
    const set2 = new Set([17]);
    ms.forEach((m) => y[colOf(m)].forEach((n) => set2.add(n)));
    return [...set2].sort((a, b) => a - b).map((n) => DN[n]);
  }

  // その部材・材料で使える損傷:要領の表にあればそれ、なければ評価記入表(タテログ)の行
  function allowed(sym, zairyo) { return youryou(sym, zairyo) || typesFor({ sym, zairyo }); }

  return { kindOf, autoKind, youryou, allowed, YOURYOU_NAMES: DN, mats, typesOne, typesForMat, dupTypes, order: ordOf, build, typesFor, prevGrade, unitOfEl, prevKeysOf, autoMap, parseRef, DEFAULT_MEMBERS, normDmg };
})();
const BNORULE = (function () {
  const HEAD = ['Mg', 'Gb', 'St', 'Bt', 'Ar', 'Sa', 'Rg', 'Cn', 'Qm', 'Yp', 'Yv', 'Ys'];
  const TAIL = ['Cr', 'Ap', 'Ac', 'Aw', 'Ax', 'Pw', 'Pb', 'Pc', 'Px', 'Ff', 'Fx', 'Qp', 'Qb', 'Qj', 'Qq', 'Qa', 'Qf', 'Qy', 'Kj', 'Kr', 'Kx', 'Ct', 'Sw', 'Cb'];   // Q・K・Y は歩道橋の部材(ped.js)
  const MORE = {
    // その3-4・要素番号のページ:支承・落橋防止システムは 00(まとめて1つ)
    mlit: { tail: [], full: [] },
    // 部材群の設定(その5):支承・落橋防止システムは支点(下2桁)ごとに部材群を分ける(支承の表示は 00)
    sono5: { tail: ['Yc', 'Qc', 'Bh', 'Ba', 'Bm', 'Bc', 'Bx', 'Ss', 'Sd', 'Se', 'Qh', 'Qn', 'Qo', 'Qk', 'Qz'], full: [] },
    // 埼玉県様式の調査結果:対傾構は下2桁、支承は1基ごと(4桁)
    saitama: { tail: ['Cf', 'Qc', 'Yc'], full: ['Bh', 'Ba', 'Bm', 'Bc', 'Qh', 'Qn'] },
  };
  function def(sym, use) {
    const m = MORE[use] || MORE.mlit;
    return HEAD.indexOf(sym) >= 0 ? 'head' : (TAIL.indexOf(sym) >= 0 || m.tail.indexOf(sym) >= 0) ? 'tail' : m.full.indexOf(sym) >= 0 ? 'full' : '00';
  }
  const apply = (rule, el) => { el = String(el || ''); return rule === 'head' ? el.slice(0, 2) : rule === 'tail' ? el.slice(2, 4) : rule === 'full' ? el : '00'; };
  // 部材番号の取り方(行・列・00・要素番号)を1か所で決める(その２・その３-４・カルテ・要素番号のページが同じものを使う。試作510)
  //   ① 要素番号のページの「部材番号の設定」で選んであれば、それ
  //   ② 要素番号のページで「主要」を切りかえてあれば:主要でない → 00、主要 → 番号を付ける(もとが 00 の部材は下2桁)
  //   ③ どちらもなければ、点検要領の決まり(HEAD=上2桁、TAIL=下2桁、ほかは 00)
  function modeOf(sym, basic, mainOv) {
    const b = basic || {};
    const m = (b.bnoAll && b.bnoAll[sym]) || (b.bnoMode && b.bnoMode[sym]); if (m) return m;
    const d = HEAD.indexOf(sym) >= 0 ? '行' : TAIL.indexOf(sym) >= 0 ? '列' : '00';
    const ov = mainOv != null ? mainOv : (b.mainSym && b.mainSym[sym] != null ? !!b.mainSym[sym] : null);
    if (ov === false) return '00';
    if (ov === true && d === '00') return '列';
    return d;
  }
  const applyMode = (mode, el) => { el = String(el || ''); return mode === '行' ? el.slice(0, 2) : mode === '列' ? el.slice(2, 4) : mode === '要素番号' ? el : '00'; };
  return { HEAD, TAIL, MORE, def, apply, modeOf, applyMode };
})();
const XOUT = (function () {
  // ---- 既定のメモテンプレート(画面で編集できる) ----------------------------
  // NON-a のメモ。写真の欄に出る部材(最初の要素)は書かず、同じ旗揚げのほかの要素だけ「※他対象NON-a」に並べる
  const NON_TEXT = '損傷無し\n[他対象あり]\n[他対象あり]※他対象NON-a\n{他対象}';
  const NON_TEXT_OLD = '損傷なし\n{部材名}{記号}{要素番号}';
  const DEFAULT_MEMO = {
    // 1行目: 損傷の種類ごとの文。* はそれ以外すべて
    sentences: [
      { dmg: '*', text: '{部材名}に{損傷名}{定量値}が見られる。' },
      { dmg: 'NON', text: '損傷なし' },
    ],
    listItems: true,                       // 旗揚げの損傷行(①腐食-b(小小)など)を並べる
    newText: '新規損傷',                    // 赤字・前回なし
    progText: '【進行有り】',               // 赤字・前回あり(【進行なし】と対。集めた40橋のメモで、手で書かれていた形)
    repairText: '補修済み',                 // 青字(集めたメモで「補修済」に「み」を足す手直しが多かった)
    nonSuffix: '{部材名}{記号}{要素番号}',     // 損傷なしの2行目
    secondPhoto: '{部材名}{記号}{要素番号}の{損傷名}状況', // 同じ旗揚げの2枚目以降({最初の写真番号} も使える)
    secondPhotoMeas: '{部材名}{記号}{要素番号}の{損傷名}計測状況\n{定量値}', // 寸法(定量値)のある損傷の2枚目=計測の写真(試作503)。空にすると上の文を使う
    // 自由な型:条件(損傷・部材・状態)ごとに、メモ全体を何行でも書ける。上から順に最初に合ったものを使う
    sameText: '【進行なし】',   // 黒字(変化なし)。集めた24橋のメモで、いちばん多く書き直されていた形
    full: { on: true, rules: [
      { dmg: 'NON', mem: '*', state: '*', text: NON_TEXT },
      { dmg: '舗装の異常', mem: '*', state: '補修', text: '{部材名}に見られた{損傷名}は補修済みである。\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n※{状態文}' },
      { dmg: '*', mem: '*', state: '*', text: '{部材名}に{損傷名}が見られる。\n{定量値}\n{パターン}\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n※{状態文}' },
    ] },
    // 程度で意味が変わる損傷は、文の中の損傷名を程度で選ぶ(例: ⑦剥離・鉄筋露出 c → 剥離、d・e → 鉄筋露出)
    gradeNames: [
      { dmg: '剥離・鉄筋露出', c: '剥離', d: '鉄筋露出', e: '鉄筋露出' },
      { dmg: '漏水・遊離石灰', c: '漏水', d: '遊離石灰', e: '遊離石灰' },
    ],
  };
  // 会社の標準(過去の調書 10 橋・355 件の書き方から作った型。手直しした書き方を重めに見ている)
  const COMPANY_MEMO = Object.assign({}, DEFAULT_MEMO, {
    newText: '※新規損傷',
    progText: '【進行有り】',
    sameText: '【進行なし】',
    repairText: '補修済み',
    full: { on: true, rules: [
      { dmg: 'NON', mem: '*', state: '*', text: NON_TEXT },
      { dmg: '舗装の異常', mem: '*', state: '補修', text: '{部材名}に見られた{損傷名}は補修済みである。\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n{状態文}\n[変更あり]\n{変更}' },
      { dmg: '*', mem: '*', state: '補修', text: '{部材名}の{損傷名}に補修が見られる。\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n{状態文}\n[変更あり]\n{変更}' },
      { dmg: '漏水・遊離石灰', mem: '*', state: '*', text: '{部材名}に{損傷名}が見られる。\n{補足}\n{定量値}\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n{状態文}\n[変更あり]\n{変更}' },
      { dmg: '*', mem: '*', state: '*', text: '{部材名}に{損傷名}が見られる。\n{定量値}\n{パターン}\n[関連損傷あり]\n[関連損傷あり]【関連損傷】\n{関連損傷}\n\n{状態文}\n[変更あり]\n{変更}' },
    ] },
  });

  // 自由な型の文を作る。[新規] などで始まる行は、その条件のときだけ残す
  const MEMO_COND = { 他対象あり: (v) => !!v.他対象, 新規: (v) => v.状態 === '新規', 進行: (v) => v.状態 === '進行', 変化なし: (v) => v.状態 === '変化なし', 補修: (v) => v.状態 === '補修', 健全: (v) => v.状態 === '健全',
    前回あり: (v) => !!v.前回程度 && v.前回程度 !== '-', 前回なし: (v) => !v.前回程度 || v.前回程度 === '-', 定量値あり: (v) => !!v.寸法, 関連損傷あり: (v) => !!v.関連損傷, パターンあり: (v) => !!v.パターン, 複数損傷: (v) => v.損傷数 > 1, 変更あり: (v) => !!v.変更 };
  function renderFull(text, v) {
    const out = [];
    String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach((line) => {
      let m, ok = true;
      while ((m = /^\[(!?)([^\]]+)\]/.exec(line))) {
        const f = MEMO_COND[m[2].trim()]; if (!f) break;
        if (!!f(v) === !!m[1]) ok = false;
        line = line.slice(m[0].length);
      }
      if (!ok) return;
      let nPh = 0, nFull = 0;
      const t = line.replace(/\{([^}]+)\}/g, (x, k) => { nPh++; const val = v[k] != null ? String(v[k]) : ''; if (val) nFull++; return val; });
      if (nPh && !nFull) return;   // 差し込みが全部空の行(「※{状態文}」で状態がないときなど)は出さない
      out.push(t);
    });
    // 空行が続いたり、最後が空行になったりしないように
    return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n+$/, '');
  }
  // list:型の並び(省略で1枚目の型。2枚目以降の型は cfg.full.rules2)
  function fullRuleFor(cfg, v, sym, list) {
    const R = list || (cfg.full && cfg.full.rules) || [];
    const hit = (rule) => (rule.dmg === '*' || !rule.dmg || normDmg(rule.dmg) === normDmg(v.損傷種類 || v.損傷名)) &&
      (rule.mem === '*' || !rule.mem || rule.mem === sym || normDmg(rule.mem) === normDmg(v.部材名)) &&
      (rule.state === '*' || !rule.state || rule.state === v.状態);
    return R.find(hit) || null;
  }

  const FIRST_TOK = '\u0002最初の写真番号\u0002';   // 2枚目以降のメモの {最初の写真番号}(番号を振ったあとで入れる)
  const GRADE_ORDER = { a: 0, b: 1, c: 2, d: 3, e: 4 };
  const DMG_LIST = ['腐食', '亀裂', 'ゆるみ・脱落', '破断', '防食機能の劣化', 'ひびわれ', '剥離・鉄筋露出', '漏水・遊離石灰', '抜け落ち', '補修・補強材の損傷', '床版ひびわれ', 'うき', '遊間の異常', '路面の凹凸', '舗装の異常', '支承部の機能障害', 'その他', '定着部の異常', '変色・劣化', '漏水・滞水', '異常な音・振動', '異常なたわみ', '変形・欠損', '土砂詰まり', '沈下・移動・傾斜', '洗掘'];
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟';

  // ---- 小さな道具 ----------------------------------------------------------
  const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const colNum = (c) => { let n = 0; for (const ch of c) n = n * 26 + (ch.charCodeAt(0) - 64); return n; };
  const colName = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const normDmg = (s) => String(s || '').replace(/[（(].*?[）)]/g, '').replace(/[\s　]/g, '');

  // ---- その3-3 の定量的な値の書き方 ----
  //   1つの要素に同じ損傷が複数あるとき:初めは「最大値,他」(例 200×100,他)。亀裂は全部並べる(例 30,45,60)
  //   画面で直した値(その3-3の確認ページ・写真一覧)があれば、それを使う(st.basic.q33.over[記号|要素番号|損傷])
  function q33cfg() { const s = typeof window !== 'undefined' && window.__state; const c = (s && s.basic && s.basic.q33) || {}; return c; }
  function q33mode(dmg) { const c = q33cfg(), n = normDmg(dmg); if (c.byDmg && c.byDmg[n]) return c.byDmg[n]; if (n === '亀裂') return c.crack || 'all'; if (/ひびわれ$/.test(n)) return c.hibi || 'wl'; return c.mode || 'max'; }
  // 大きさ:数字のかけ算(100×150 なら 15000)。「0.15→0.25」のような前回からの変化は、今の値(右)だけで比べる
  // 「300×50→500×50」「W=0.15→0.25」の前回の値(矢印の左)を取って、今の値にする
  const q33now = (t) => String(t).replace(/(^|[^\d.×xX*])([\d.]+(?:\s*[×xX*]\s*[\d.]+)*)\s*→\s*/g, '$1');
  function q33size(q) { const ns = (String(q || '').normalize('NFKC').replace(/(^|[^\d.×xX*])([\d.]+(?:\s*[×xX*]\s*[\d.]+)*)\s*→\s*/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number); return ns.length ? ns.reduce((a, b) => a * b, 1) : -1; }
  // quants: [{q, flag}] → 書く値(単位つきの元の書き方のまま)。1つの旗揚げに「100×100,200×100」と複数書いてあるときも、それぞれを1つの損傷として数える
  function q33join(dmg, quants) {
    // 進行した値「200×200→200×300」は、今回の値(200×300)だけにする(設定で「前回→今回」の両方も選べる)
    const arrowNow = q33cfg().arrow !== 'both';
    const L = []; (quants || []).forEach((x) => { let q = String(x.q || '').trim(); if (q && arrowNow) q = q33now(q).trim(); if (q) L.push(q); });
    if (!L.length) return '';
    const sp = (q) => (typeof UNIT !== 'undefined' ? UNIT.split(q) : { v: q, u: '' });
    const pieces = [];   // [{v, u}]
    L.forEach((q) => {
      const x = sp(q), P = [];
      String(x.v).split(/[,，、]/).map((t) => q33now(t).trim()).filter(Boolean).forEach((t) => {
        // 「W=0.3/L=1000,間隔:500以下」の「間隔」は、その前のひびわれの続き(別の損傷として数えない)
        if (/^間隔/.test(t.normalize('NFKC')) && P.length) P[P.length - 1].v += ',' + t; else P.push({ v: t, u: x.u });
      });
      P.forEach((y) => pieces.push(y));
    });
    const u0 = (pieces.find((x) => x.u) || {}).u || '';
    const m = q33mode(dmg);
    // ひびわれ:幅(W)と長さ(L)をそれぞれの最大値で「W=0.3/L=1400,他」
    if (m === 'wl' && pieces.length >= 1 && (pieces.length > 1 || /間隔/.test(pieces[0].v))) {
      let w = -1, l = -1, ws = '', ls = '', g = 1e18, gs = '';
      pieces.forEach((x) => {
        const t = q33now(x.v).normalize('NFKC'); const a = /W\s*=\s*([\d.]+)/i.exec(t), b = /L\s*=\s*([\d.]+)/i.exec(t);
        if (a && +a[1] > w) { w = +a[1]; ws = a[1]; } if (b && +b[1] > l) { l = +b[1]; ls = b[1]; }
        // ひびわれ間隔は一番せまいもの(「500以下」のような書き方はそのまま)
        const c = /間隔\s*[:=]?\s*([\d.]+)\s*(以下|以上|未満|程度|超)?/.exec(t); if (c && +c[1] < g) { g = +c[1]; gs = c[1] + (c[2] || ''); }
      });
      if (ws || ls) { const uq = new Set(pieces.map((x) => x.v)); return [ws ? 'W=' + ws : '', ls ? 'L=' + ls : '', gs ? '間隔:' + gs : ''].filter(Boolean).join('/') + (uq.size > 1 ? ',他' : '') + u0; }
    }
    if (L.length === 1 && (pieces.length <= 1 || m === 'all' || m === 'first')) return L[0];
    if (m === 'first') return L[0];
    const uniq = []; pieces.forEach((x) => { if (!uniq.some((y) => y.v === x.v)) uniq.push(x); });
    if (uniq.length === 1) return uniq[0].v + (pieces.length > 1 && m === 'max' ? ',他' : '') + uniq[0].u;
    if (m === 'all') return uniq.map((x) => x.v).join(',') + u0;
    let best = pieces[0]; pieces.forEach((x) => { if (q33size(x.v) > q33size(best.v)) best = x; });
    return best.v + ',他' + (best.u || u0);
  }
  // その3-3の確認ページで、マスの文字をそのまま書きかえたもの(st.basic.q33.cell[記号|要素番号|損傷][列])
  function q33cell(sym, el, t) { const o = q33cfg().cell || {}; return o[sym + '|' + el + '|' + (t == null ? '不可視' : t)] || null; }
  function q33over(sym, el, dmg) { const o = q33cfg().over || {}; return o[sym + '|' + el + '|' + normDmg(dmg)] || null; }
  const fill = (tpl, v) => tpl.replace(/\{([^}]+)\}/g, (m, k) => (v[k] != null ? v[k] : ''));

  // かっこの中の言葉:(欠損)(乾燥)など。分類・パターンは除く
  function parenWords(detail) {
    const out = [];
    String(detail || '').replace(/[(（]([^()（）]+)[)）]/g, (m0, w) => { w = w.trim(); if (w && !/分類|[ﾊパ][ﾟ]?[ﾀタ][ｰー]?[ﾝン]/.test(w)) out.push(w); return m0; });
    return out;
  }
  // 文に使う損傷名(2枚目の写真の文にも使う)
  //   ㉓変形・欠損-c(欠損) のように、かっこに損傷名の片方が書いてあれば、それだけを使う → 主桁に欠損が見られる。
  //   程度で意味が変わる損傷は程度で選ぶ(⑦剥離・鉄筋露出 c → 剥離)。⑰その他(分類6:土砂堆積)は分類の中身
  let gradeNamesCfg = [];
  function nameOf(x) {
    const parts = String(x.name || '').split(/[・･]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1) { const w = parenWords(x.detail).find((p) => parts.includes(p)); if (w) return w; }
    // ⑮舗装の異常・⑳漏水・滞水は、かっこの言葉をそのまま損傷名に使う(ひびわれ・轍掘れ/漏水跡・漏水。試作506で漏水・滞水も)
    if (/舗装の異常|漏水[・･]滞水/.test(String(x.name || ''))) {
      const pw = parenWords(x.detail).filter((p) => !/^補修済み?$/.test(p) && !/再劣化/.test(p) && !/^[大中小][大小]$/.test(p)); if (pw.length) return pw.join('、').replace(/[,，]/g, '、');
      // 舗装の異常で、かっこの言葉がなく寸法が W=(ひびわれ幅)のときは「ひびわれ」(70橋のメモで一番多い手直し)
      if (/舗装の異常/.test(String(x.name || '')) && /^\s*[WwＷｗ]\s*[=＝]/.test(detailParts(x.detail).quant)) return 'ひびわれ';
    }
    const gn = gradeNamesCfg.find((r) => normDmg(r.dmg) === normDmg(x.name));
    if (gn && gn[x.now]) return gn[x.now];
    const m = /分類\s*[:：]?\s*[0-9０-９]+\s*[:：]\s*([^,，)）\]]+)/.exec(x.detail || '');
    if (m && /その他/.test(x.name)) return m[1].trim();
    return x.name;
  }
  // 文のあとに添える、かっこの言葉((乾燥)など)。損傷名に使った言葉は除く
  //   (いまは ⑧漏水・遊離石灰 だけ。腐食の(小小)などは文に入れない)
  const PAREN_AFTER = ['漏水・遊離石灰'];
  function extraParen(x) {
    if (!PAREN_AFTER.some((d) => normDmg(d) === normDmg(x.name))) return '';
    const parts = String(x.name || '').split(/[・･]/).map((p) => p.trim());
    const w = parenWords(x.detail).filter((p) => !parts.includes(p) && !/^補修済み?$/.test(p));
    return w.map((p) => '(' + p + ')').join('');
  }

  function detailParts(detail) {
    const d = String(detail || '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));   // 全角の数字(パターン１)も読む
    const bunrui = (/分類\s*[:：]?\s*([0-9,，]+)/.exec(d) || [])[1] || '';
    // 数字のほか、「パターンその他」もそのまま読む(損傷メモ・その３-３に「その他」と出す)
    //   試作506:70橋の旗揚げにあった書き方も読む。〈1〉〈その他〉<その他>(「パターン」を書かない形)・<パタ-ンその他>(長音がハイフン)・<パターン1,その他>
    const PV = '([0-9,，①-⑳]+(?:その他)?|その他)';
    const pm = new RegExp('[ﾊパ][ﾟ]?[ﾀタ][ｰー\\-－‐―]?[ﾝン]\\s*[:：]?\\s*' + PV).exec(d) || new RegExp('[<＜〈《]\\s*' + PV + '\\s*[>＞〉》]').exec(d);
    const pattern = ((pm || [])[1] || '').replace(/[①-⑳]/g, (c) => String(c.charCodeAt(0) - 0x245F)).replace(/[,，]$/, '');
    // 定量的な値:[800x200]。タテログの例の【L=400】も定量的な値として扱う
    //   [W=0.2/L=300][W=0.3/L=500] のように [ ] が2つ以上あるときは「,」でつなぐ(前は2つ目から落としていた)
    const qs = []; d.replace(/[\[［]([^\]］]+)[\]］]/g, (m0, q) => { q = q.trim(); if (q && !/^補修済み?$/.test(q)) qs.push(q); return m0; });
    const quant = qs.length ? qs.join(',') : ((/【([^】]+)】/.exec(d) || [])[1] || '').replace(/^補修済み?$/, '');
    return { bunrui: bunrui.replace(/，/g, ','), pattern: pattern.replace(/，/g, ','), quant };
  }

  // 写真番号をふる順番(タテログの入力設定)。dir: asc/desc、健全部材は back(後ろ)/front(前)、出現位置は cw(右回り)/ccw(左回り)
  const SORT_KEYS = [
    { key: 'span', label: '径間枝番' }, { key: 'health', label: '健全部材' }, { key: 'member', label: '部材' }, { key: 'element', label: '要素番号' },
    { key: 'dmgno', label: '損傷番号' }, { key: 'view', label: '視点' }, { key: 'photono', label: '写真番号' }, { key: 'grade', label: '損傷程度' },
    { key: 'date', label: '撮影日付' }, { key: 'pos', label: '出現位置' }, { key: 'lr', label: '左右位置' },
  ];
  const DEFAULT_SORT = [{ key: 'span', dir: 'asc' }, { key: 'health', dir: 'back' }, { key: 'member', dir: 'asc' }, { key: 'element', dir: 'asc' }, { key: 'dmgno', dir: 'asc' }];

  // Excelの日付シリアル → {y,m,d}
  function serialToDate(n) {
    const ms = Math.round((n - 25569) * 86400000);
    const dt = new Date(ms);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  // 写真ID 0202H014 の撮影年月日(年度をまたぐ点検に対応:4〜12月は年度の年、1〜3月は翌年)
  // 撮影日:写真の撮影情報(EXIF)があればそれを使い、なければ写真IDの日付(0202H014 → 2月2日)
  let dateResolver = null;
  function setDateResolver(fn) { dateResolver = fn; }
  function dateFor(key, inspect) {
    const d = dateResolver ? dateResolver(key) : null;
    if (d) return d;
    return photoDate(String(key || '').replace(/^rel:.*\//, ''), inspect);
  }
  function photoDate(id, inspect) {
    const m = /^(\d{2})(\d{2})/.exec(id);
    if (!m || !inspect) return '';
    const mo = parseInt(m[1], 10), d = parseInt(m[2], 10);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    const fy = inspect.m >= 4 ? inspect.y : inspect.y - 1;
    const y = mo >= 4 ? fy : fy + 1;
    return y + '年' + mo + '月' + d + '日';
  }

  // JPEG/PNGの縦横の大きさ(画像を枠に収めるため)
  function imageSize(u8) {
    if (u8[0] === 0x89 && u8[1] === 0x50) return { w: (u8[16] << 24 | u8[17] << 16 | u8[18] << 8 | u8[19]) >>> 0, h: (u8[20] << 24 | u8[21] << 16 | u8[22] << 8 | u8[23]) >>> 0, ext: 'png' };
    if (u8[0] === 0xFF && u8[1] === 0xD8) {
      let i = 2;
      while (i + 9 < u8.length) {
        if (u8[i] !== 0xFF) { i++; continue; }
        const mk = u8[i + 1];
        const len = u8[i + 2] << 8 | u8[i + 3];
        if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) {
          let h = u8[i + 5] << 8 | u8[i + 6], w = u8[i + 7] << 8 | u8[i + 8];
          return { w, h, ext: 'jpeg', orient: jpegOrientation(u8) };
        }
        i += 2 + len;
      }
    }
    return null;
  }
  function jpegOrientation(u8) {   // EXIFの回転情報(縦向き写真の判定)
    for (let i = 2; i + 12 < Math.min(u8.length, 65536); i++) {
      if (u8[i] === 0x45 && u8[i + 1] === 0x78 && u8[i + 2] === 0x69 && u8[i + 3] === 0x66) {
        const t = i + 6, le = u8[t] === 0x49;
        const r16 = (p) => le ? u8[p] | u8[p + 1] << 8 : u8[p] << 8 | u8[p + 1];
        const r32 = (p) => le ? (u8[p] | u8[p + 1] << 8 | u8[p + 2] << 16 | u8[p + 3] << 24) : (u8[p] << 24 | u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3]);
        const ifd = t + r32(t + 4), n = r16(ifd);
        for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (r16(e) === 0x0112) return r16(e + 8); }
        return 1;
      }
    }
    return 1;
  }

  // ---- シートXMLの行単位の書き換え -----------------------------------------
  function SheetDoc(xml) {
    const start = xml.indexOf('<sheetData');
    const open = xml.indexOf('>', start) + 1;
    const end = xml.indexOf('</sheetData>');
    this.head = xml.slice(0, open);
    this.tail = xml.slice(end);
    this.rows = new Map();   // 行番号 -> {attrs, cells: Map(col -> xml)}
    this.order = [];
    const body = xml.slice(open, end);
    const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
    let m;
    while ((m = rowRe.exec(body))) {
      const r = parseInt(/\br="(\d+)"/.exec(m[1])[1], 10);
      const cells = new Map();
      const cellRe = /<c\b[^>]*?r="([A-Z]+)\d+"[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g;
      let c;
      while ((c = cellRe.exec(m[2] || ''))) cells.set(c[1], c[0]);
      this.rows.set(r, { attrs: m[1], cells });
      this.order.push(r);
    }
  }
  SheetDoc.prototype.styleOf = function (r, col) {
    const row = this.rows.get(r); if (!row) return null;
    const x = row.cells.get(col); if (!x) return null;
    const s = /\bs="(\d+)"/.exec(x); return s ? s[1] : null;
  };
  SheetDoc.prototype.get = function (r, col, sst) {
    const row = this.rows.get(r); if (!row) return null;
    const x = row.cells.get(col); if (!x) return null;
    if (/t="inlineStr"/.test(x)) return (x.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('');
    const v = /<v>([^<]*)<\/v>/.exec(x); if (!v) return null;
    if (/t="s"/.test(x)) return sst ? sst[parseInt(v[1], 10)] : null;
    return v[1];
  };
  SheetDoc.prototype.set = function (r, col, value) {
    let row = this.rows.get(r);
    if (!row) { row = { attrs: ' r="' + r + '"', cells: new Map() }; this.rows.set(r, row); this.order.push(r); this.order.sort((a, b) => a - b); }
    const old = row.cells.get(col);
    const s = old ? /\bs="(\d+)"/.exec(old) : null;
    const sAttr = s ? ' s="' + s[1] + '"' : '';
    const ref = col + r;
    // グレーで塗った欄(対象外)には NA・無・- を書かない(グレーだけにする)
    if (s && curSB && typeof value === 'string' && /^(NA|N\/A|無|-|－|―)$/.test(value.trim()) && curSB.isGrey(+s[1])) value = null;
    if (value === null || value === undefined || value === '') {
      row.cells.set(col, '<c r="' + ref + '"' + sAttr + '/>');
    } else if (typeof value === 'number') {
      row.cells.set(col, '<c r="' + ref + '"' + sAttr + '><v>' + value + '</v></c>');
    } else {
      row.cells.set(col, '<c r="' + ref + '"' + sAttr + ' t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(value) + '</t></is></c>');
    }
  };
  // ---- 書式(styles.xml)を足す:文字の大きさ・色・左揃え・縮小して全体を表示 など ----
  //   出力のあいだだけ curSB に入れておき、finishZip で styles.xml に書き戻す
  let curSB = null;
  function StyleBook(xml) {
    this.xml = xml || ''; this.cache = {}; this.dirty = false;
    const sec = (tag) => { const m = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)</' + tag + '>').exec(this.xml); return m ? m[1] : ''; };
    this.fonts = sec('fonts').match(/<font\b[^>]*\/>|<font\b[^>]*>[\s\S]*?<\/font>/g) || [];
    this.fills = sec('fills').match(/<fill\b[^>]*\/>|<fill\b[^>]*>[\s\S]*?<\/fill>/g) || [];
    this.xfs = sec('cellXfs').match(/<xf\b[^>]*\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g) || [];
    this.nFonts0 = this.fonts.length; this.nXfs0 = this.xfs.length;
  }
  StyleBook.prototype.derive = function (s, pr) {
    const key = s + '|' + JSON.stringify(pr);
    if (this.cache[key] != null) return this.cache[key];
    let xf = this.xfs[s] || this.xfs[0]; if (!xf) return s;
    const fid = +((/fontId="(\d+)"/.exec(xf) || [0, 0])[1]);
    let nf = fid;
    if (pr.sz != null || pr.color != null || pr.bold != null) {
      let f = this.fonts[fid] || this.fonts[0] || '<font><sz val="11"/></font>';
      if (/^<font\b[^>]*\/>$/.test(f)) f = f.replace(/\/>$/, '></font>');
      if (pr.sz != null) f = /<sz\b/.test(f) ? f.replace(/<sz val="[^"]*"\s*\/>/, '<sz val="' + pr.sz + '"/>') : f.replace(/<font\b([^>]*)>/, '<font$1><sz val="' + pr.sz + '"/>');
      if (pr.color != null) { f = f.replace(/<color\b[^>]*\/>/, ''); f = f.replace(/(<sz val="[^"]*"\s*\/>)/, '$1<color rgb="' + pr.color + '"/>'); if (!/<color /.test(f)) f = f.replace(/<\/font>$/, '<color rgb="' + pr.color + '"/></font>'); }
      if (pr.bold === false) f = f.replace(/<b\/>|<b val="[^"]*"\/>/, '');
      this.fonts.push(f); nf = this.fonts.length - 1;
    }
    if (/^<xf\b[^>]*\/>$/.test(xf)) xf = xf.replace(/\/>$/, '></xf>');
    xf = xf.replace(/fontId="\d+"/, 'fontId="' + nf + '"');
    if (pr.fillId != null) {   // 塗りつぶし(様式の中にある塗りの番号を使う)
      xf = /fillId="\d+"/.test(xf) ? xf.replace(/fillId="\d+"/, 'fillId="' + pr.fillId + '"') : xf.replace(/<xf\b/, '<xf fillId="' + pr.fillId + '"');
      xf = /applyFill="[^"]*"/.test(xf) ? xf.replace(/applyFill="[^"]*"/, 'applyFill="1"') : xf.replace(/<xf\b/, '<xf applyFill="1"');
    }
    if (nf !== fid && !/applyFont=/.test(xf)) xf = xf.replace(/<xf\b/, '<xf applyFont="1"');
    if (pr.h != null || pr.v != null || pr.shrink != null || pr.wrap != null) {
      const am = /<alignment\b([^>]*)\/>/.exec(xf), at = {};
      if (am) am[1].replace(/(\w+)="([^"]*)"/g, (m, k, v) => { at[k] = v; });
      if (pr.h != null) at.horizontal = pr.h;
      if (pr.v != null) at.vertical = pr.v;
      if (pr.shrink) { at.shrinkToFit = '1'; delete at.wrapText; }
      if (pr.wrap) { at.wrapText = '1'; delete at.shrinkToFit; }
      const a = '<alignment' + Object.keys(at).map((k) => ' ' + k + '="' + at[k] + '"').join('') + '/>';
      xf = am ? xf.replace(am[0], a) : xf.replace(/<xf\b([^>]*)>/, '<xf$1>' + a);
      if (!/applyAlignment=/.test(xf)) xf = xf.replace(/<xf\b/, '<xf applyAlignment="1"');
    }
    this.xfs.push(xf); this.dirty = true;
    return (this.cache[key] = this.xfs.length - 1);
  };
  // グレーの塗りつぶし(「対象外」の欄)
  StyleBook.prototype.isGrey = function (s) {
    const xf = this.xfs[s]; if (!xf) return false;
    const fl = this.fills[+((/fillId="(\d+)"/.exec(xf) || [0, 0])[1])] || '';
    if (!/patternType="solid"/.test(fl)) return false;
    const fg = /<fgColor\b([^>]*)\/>/.exec(fl); if (!fg) return false;
    const rgb = /rgb="(?:[0-9A-F]{2})?([0-9A-F]{6})"/i.exec(fg[1]), th = /theme="(\d+)"/.exec(fg[1]), tn = parseFloat((/tint="([-\d.]+)"/.exec(fg[1]) || [0, 0])[1]), ix = /indexed="(\d+)"/.exec(fg[1]);
    if (rgb) { const h = rgb[1]; const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r < 240 && r > 60; }
    if (th) return (+th[1] === 0 && tn < -0.04) || (+th[1] === 1 && tn > 0.3) || ((+th[1] === 2) && tn < -0.04);
    if (ix) return [22, 23, 55].indexOf(+ix[1]) >= 0;
    return false;
  };
  StyleBook.prototype.toXML = function () {
    let x = this.xml;
    x = x.replace(/<fonts\b([^>]*)>[\s\S]*?<\/fonts>/, (m, a) => '<fonts' + a.replace(/count="\d+"/, 'count="' + this.fonts.length + '"') + '>' + this.fonts.join('') + '</fonts>');
    x = x.replace(/<cellXfs\b([^>]*)>[\s\S]*?<\/cellXfs>/, (m, a) => '<cellXfs' + a.replace(/count="\d+"/, 'count="' + this.xfs.length + '"') + '>' + this.xfs.join('') + '</cellXfs>');
    return x;
  };
  // マスの書式を変える(なければマスを作る)
  SheetDoc.prototype.restyle = function (r, col, pr) {
    if (!curSB) return;
    let row = this.rows.get(r);
    if (!row) { row = { attrs: ' r="' + r + '"', cells: new Map() }; this.rows.set(r, row); this.order.push(r); this.order.sort((a, b) => a - b); }
    const old = row.cells.get(col) || '<c r="' + col + r + '"/>';
    const s = +((/\bs="(\d+)"/.exec(old) || [0, 0])[1]);
    const ns = curSB.derive(s, pr);
    row.cells.set(col, /\bs="\d+"/.test(old) ? old.replace(/\bs="\d+"/, 's="' + ns + '"') : old.replace(/^<c\b/, '<c s="' + ns + '"'));
  };
  // マスの塗りつぶしの番号(0 = 塗りなし)
  SheetDoc.prototype.fillIdOf = function (r, col) {
    if (!curSB) return 0;
    const row = this.rows.get(r), c = row && row.cells.get(col); if (!c) return 0;
    const xf = curSB.xfs[+((/\bs="(\d+)"/.exec(c) || [0, 0])[1])] || '';
    return +((/fillId="(\d+)"/.exec(xf) || [0, 0])[1]);
  };
  // マスの文字の大きさ(pt)。分からなければ null
  SheetDoc.prototype.fontSz = function (r, col) {
    if (!curSB) return null;
    const row = this.rows.get(r), c = row && row.cells.get(col); if (!c) return null;
    const xf = curSB.xfs[+((/\bs="(\d+)"/.exec(c) || [0, 0])[1])] || ''; const f = curSB.fonts[+((/fontId="(\d+)"/.exec(xf) || [0, 0])[1])] || '';
    const m = /<sz val="([\d.]+)"/.exec(f); return m ? +m[1] : null;
  };
  // ---- 長い文字(損傷のメモなど)が欄に入りきらないときは、文字を小さくする ----
  //   印刷したときに見切れないように、欄の実寸(列の幅・行の高さ、pt)と文字の大きさから行数を見積もる。
  //   入るものはそのまま。入らないときだけ 0.5pt ずつ小さくする(いちばん小さくて 6pt)。折り返しの欄(wrapText)だけが対象
  let fitLog = [], fitOn = true;
  function textFits(text, sz, W, H) { return textLines(text, sz, W) * sz * 1.2 <= H; }   // ＭＳ ゴシック系の行の高さ(文字の約1.2倍)
  // 欄の幅 W(pt)に、sz(pt)の文字で書いたときの行数(Excel の折り返しの見積もり)
  function textLines(text, sz, W) {
    const lim = W * 0.92;   // 印刷では画面より少し文字が太く出ることがあるので、幅に余裕を見る
    let lines = 0;
    String(text).replace(/\r/g, '').split('\n').forEach((para) => {
      let w = 0, n = 1;
      for (const ch of para) {
        const code = ch.codePointAt(0), cw = code > 0x7f && !(code >= 0xff61 && code <= 0xff9f) ? sz : sz * 0.55;   // ×・°なども日本語の字の幅
        if (w > 0 && w + cw > lim) { n++; w = cw; } else w += cw;
      }
      lines += n;
    });
    return lines;
  }
  // メモの文字数の目安(画面用):その3-2 のメモの欄(幅 約61pt・高さ 約107pt・8pt。アプリの様式の大きさ)に入るか
  //   { lines: 今の行数(8pt), cap: 欄に入る行数(8pt), sz: 収めるのに要る大きさ(入らなければ 6 未満を返さず ok=false) }
  const FIT_MIN = 3;   // 小さくする下限(pt)。6pt までは読める大きさ、そこから先は入れることを優先(読みにくいことは知らせる)
  function memoGauge(text, box) {
    const b = Object.assign({ W: 60.75, H: 107.4, sz: 8 }, box || {}), t = String(text || '').replace(/\s+$/, '');
    const lines = t ? textLines(t, b.sz, b.W) : 0, cap = Math.floor(b.H / (b.sz * 1.2));
    let sz = b.sz; while (sz > FIT_MIN && t && !textFits(t, sz, b.W, b.H)) sz = Math.max(FIT_MIN, Math.round((sz - 0.5) * 2) / 2);
    const ok = !t || textFits(t, sz, b.W, b.H);
    return { lines, cap, sz, ok, cap6: Math.floor(b.H / (6 * 1.2)), lines6: t ? textLines(t, 6, b.W) : 0, chars: t.length };
  }
  function fitCells(doc) {
    if (!curSB || doc.noFit || !fitOn) return;
    let geo = null;
    for (const r of doc.order) {
      const row = doc.rows.get(r); if (!row || /hidden="1"/.test(row.attrs)) continue;
      for (const col of [...row.cells.keys()]) {
        const x = row.cells.get(col);
        if (!/t="inlineStr"/.test(x)) continue;
        const text = (doc.get(r, col) || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
        if (text.length < 8) continue;
        const xf = curSB.xfs[+((/\bs="(\d+)"/.exec(x) || [0, 0])[1])] || '';
        if (!/wrapText="1"/.test(xf) || /shrinkToFit="1"/.test(xf)) continue;
        geo = geo || sheetGeo(doc);
        const bx = geo.box(r - 1, colNum(col) - 1); if (!bx) continue;
        const W = bx.w / 12700 - 3, H = bx.h / 12700 - 2; if (W < 10 || H < 6) continue;
        const sz0 = doc.fontSz(r, col) || 11;
        if (textFits(text, sz0, W, H)) continue;
        let sz = sz0; while (sz > FIT_MIN && !textFits(text, sz, W, H)) sz = Math.max(FIT_MIN, Math.round((sz - 0.5) * 2) / 2);
        if (sz === sz0) continue;
        doc.restyle(r, col, { sz });
        fitLog.push({ ref: col + r, from: sz0, to: sz, ok: textFits(text, sz, W, H) });
      }
    }
  }
  function fitReport(report) {
    if (!fitLog.length) return;
    const ng = fitLog.filter((f) => !f.ok), min = Math.min(...fitLog.map((f) => f.to));
    report.fit = { n: fitLog.length, ng: ng.length };
    report.warn.push('(お知らせ)欄に入りきらない長い文字(損傷のメモなど) ' + fitLog.length + ' か所を、印刷で見切れないように小さくしました(いちばん小さいもので ' + min + 'pt)');
    const tiny = fitLog.filter((f) => f.ok && f.to < 6);
    if (tiny.length) report.warn.push('そのうち ' + tiny.length + ' か所は、6pt では入りきらないので、さらに小さくして入れました(' + tiny.slice(0, 6).map((f) => f.ref + ' ' + f.to + 'pt').join('・') + ')。字が小さくて読みにくいので、できれば文を短くしてください');
    if (ng.length) report.warn.push(FIT_MIN + 'pt まで小さくしても欄に入りきらない文字が ' + ng.length + ' か所あります(' + ng.slice(0, 6).map((f) => f.ref).join('・') + ')。印刷で見切れるので、文を短くしてください');
    fitLog = [];
  }
  SheetDoc.prototype.toXML = function () {
    try { fitCells(this); } catch (e) { if (typeof console !== 'undefined') console.warn('文字の大きさの調整', e); }
    let out = '';
    for (const r of this.order) {
      const row = this.rows.get(r);
      const cols = [...row.cells.keys()].sort((a, b) => colNum(a) - colNum(b));
      out += '<row' + row.attrs + '>' + cols.map((c) => row.cells.get(c)).join('') + '</row>';
    }
    return this.head + out + this.tail;
  };

  function readSST(xml) {
    if (!xml) return [];
    return (xml.match(/<si>[\s\S]*?<\/si>/g) || []).map((si) =>
      (si.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').match(/<t[^>]*>[\s\S]*?<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')
        .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
  }

  // 「<x:row>」のように名前空間の接頭辞が付いた書き方のXMLを、普通の書き方にそろえる(白紙の様式などで使われている)
  function unprefix(xml) {
    const m = /<(\w+):(workbook|worksheet|sst|styleSheet)\b/.exec(xml.slice(0, 2000));   // styleSheet:接頭辞つきの書式でも文字の大きさなどを変えられるように
    if (!m) return xml;
    const p = m[1];
    return xml.replace(new RegExp('<(/?)' + p + ':', 'g'), '<$1').replace(new RegExp('xmlns:' + p + '="', 'g'), 'xmlns="');
  }
  async function readXml(zip, path) { const f = zip.file(path); return f ? unprefix(await f.async('string')) : null; }

  // ---- ブック内のシートの場所を探す -----------------------------------------
  async function locateSheets(zip) {
    const wb = await readXml(zip, 'xl/workbook.xml');
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const target = {};
    (rels.match(/<Relationship\b[^>]*>/g) || []).forEach((r) => {
      const id = /Id="([^"]+)"/.exec(r)[1], t = /Target="([^"]+)"/.exec(r)[1];
      target[id] = t.replace(/^\/?xl\//, '').replace(/^\//, '');
    });
    const map = {};
    (wb.match(/<sheet\b[^>]*>/g) || []).forEach((s) => {
      const name = /name="([^"]+)"/.exec(s)[1];
      const rid = /r:id="([^"]+)"/.exec(s)[1];
      map[name.normalize('NFKC').replace(/\s/g, '')] = 'xl/' + target[rid];
    });
    return map;
  }
  const findSheet = (map, key) => map[key.normalize('NFKC')] || null;

  // ---- 損傷の行をまとめる ---------------------------------------------------
  // 要素×損傷ごとに最も悪い程度
  // 要素×損傷ごとの程度・定量的な値(その３-３・その３-４)
  //   程度は最悪のもの。定量的な値・パターン・分類も、最悪の程度の損傷から書く(程度の小さい損傷の値は入れない)
  //   分類がちがう損傷(⑤の分類1と分類2、⑰その他の植生と落書き など)は、g.splits に分けて持つ(その３-３で行を分ける)
  function gradeTable(rows) {
    const by = new Map();
    for (const r of rows) {
      if (r.dmgName === 'NON') continue;
      const k = r.symbol + '|' + r.element + '|' + normDmg(r.dmgName);
      const dp = detailParts(r.detail);
      // ⑰その他は、分類の欄に中身(「分類6:植生」なら「植生」)を書く
      //   分類1〜5(不法占用・落書き・鳥のふん害・目地材のずれ脱落・火災)は、うしろの説明の書き方にかかわらず番号を書く
      if (normDmg(r.dmgName) === 'その他') { const m = /分類\s*([0-9０-９]*)\s*[:：]\s*([^,，)）\]］]+)/.exec(r.detail || ''); if (m) { const n17 = m[1].normalize('NFKC'); dp.bunrui = /^[1-5]$/.test(n17) ? n17 : m[2].trim(); } }
      if (!by.has(k)) by.set(k, []);
      by.get(k).push({ r, dp });
    }
    const sum = (L, d0) => {
      let top = null; L.forEach((x) => { if (!top || GRADE_ORDER[x.r.now] > GRADE_ORDER[top.r.now]) top = x; });
      const W = L.filter((x) => x.r.now === top.r.now);
      const c = { now: top.r.now, detail: top.r.detail, row: top.r, quants: [], flags: [] };
      // パターン:同じ要素・同じ損傷の旗揚げに書いてあるものを全部(「1」と「その他」など)。数字の小さい順、その他は最後(国交省システムへの転記と同じ)
      const pats = [];
      L.forEach((x) => String(x.dp.pattern || '').split(',').map((q) => q.trim()).filter(Boolean).forEach((q) => { if (pats.indexOf(q) < 0) pats.push(q); }));
      pats.sort((a, b) => (a === 'その他') - (b === 'その他') || (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));
      c.pattern = pats.join(',');
      W.forEach((x) => {
        c.bunrui = c.bunrui || x.dp.bunrui; c.quant = c.quant || x.dp.quant;
        const fk = (x.r.flagId != null ? x.r.flagId : '') + '|' + (x.r.detail || '');
        if (c.flags.indexOf(fk) < 0) { c.flags.push(fk); if (x.dp.quant) c.quants.push({ q: x.dp.quant, flag: x.r.flagId }); }
      });
      c.quantRaw = c.quant;
      if (c.quants.length) c.quant = q33join(d0, c.quants) || c.quant;
      return c;
    };
    const t = new Map();
    by.forEach((L, k) => {
      const [s0, e0, d0] = k.split('|');
      const c = sum(L, d0);
      // 分類ごとに分ける(分類が2つ以上あるとき)
      const grp = new Map(); L.forEach((x) => { const b = x.dp.bunrui || ''; if (!grp.has(b)) grp.set(b, []); grp.get(b).push(x); });
      if ([...grp.keys()].filter(Boolean).length >= 2) c.splits = [...grp.values()].map((G) => sum(G, d0));
      // 画面で直した値(その３-３の確認)があれば使う
      const o = q33over(s0, e0, d0);
      if (o) { if (o.quant != null) c.quant = o.quant; if (o.pattern != null) c.pattern = o.pattern; if (o.bunrui != null) c.bunrui = o.bunrui; c.over = true; }
      t.set(k, c);
    });
    return t;
  }

  // 損傷写真の枠(1枚ごと)を旗揚げから作る
  // 撮り忘れの写真ID(旗揚げごとに決まる):撮り忘れ+旗揚げの目印から作った短い文字
  function missedId(f) { const s = String(f.fk || f.id); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return '撮り忘れ' + h.toString(36); }
  // 写真番号の付け方(基本データ。なければ並び順で振る)
  function photoNoMode(basic) {
    const b = basic || (typeof window !== 'undefined' && window.__state && window.__state.basic) || {};
    return b.photoNoMode === 'dxf' ? 'dxf' : 'auto';
  }
  // 型(自由な型の1つ)でメモを作る:差し込み・補足・番号の変更のコメント
  function ruleMemo(rule, v, chg) {
    let text0 = rule.text;
    if (v.まとめ文 && !/\{まとめ文\}/.test(text0)) text0 = String(text0 || '').replace(/^\{部材名(一覧)?\}に\{損傷名\}が[見み]られる。[^\n]*/, '{まとめ文}');
    let m0 = renderFull(text0, v).replace(/※\s*【/g, '【');   // 「※【進行なし】」にならないように
    if (v.補足 && !/\{補足\}/.test(rule.text)) m0 = m0.replace(/^([^\n]*?。)/, '$1' + v.補足);
    if (chg && !/\{変更\}/.test(rule.text)) m0 += '\n\n' + chg;
    return m0;
  }
  // 損傷入力で「この写真は この型で」:写真の枠(photoSlots の1つ)を、選んだ型で書き直したメモ
  function memoWithRule(slot, rule) {
    if (!slot || !slot.memoVars || !rule) return null;
    let memo = ruleMemo(rule, slot.memoVars, slot.memoChg || '');
    const others = slot.memoOthers || '';
    if (others && memo.indexOf(others.split('\n')[0]) < 0) memo = (memo ? memo.replace(/\s+$/, '') + '\n' : '') + '※他対象NON-a\n' + others;
    if (slot.prevUnposted) memo = addUnposted(memo);
    return memo;
  }
  // 前回は旗揚げだけで写真がなかった損傷に、今回写真を貼ったとき、メモの最後に書く
  const UNPOSTED = '※前回未掲載箇所';
  function addUnposted(memo) { memo = String(memo || ''); return memo.indexOf(UNPOSTED) >= 0 ? memo : (memo ? memo.replace(/\s+$/, '') + '\n\n' : '') + UNPOSTED; }
  function photoSlots(analysis, memoCfg, inspect, ctx) {
    // 前の初期の NON-a の型は、新しい型(※他対象NON-a)に置きかえる
    const normCfg = (m) => { const c = Object.assign({}, DEFAULT_MEMO, m || {}); if (c.full && c.full.rules) c.full = Object.assign({}, c.full, { rules: c.full.rules.map((r) => r.text === NON_TEXT_OLD ? Object.assign({}, r, { text: NON_TEXT }) : r) }); return c; };
    const cfgBase = normCfg(memoCfg);
    let cfg = cfgBase;
    gradeNamesCfg = cfg.gradeNames || [];
    // 損傷カードごとに選んだメモのテンプレート(損傷入力の「テンプレート」):その旗揚げだけ、選んだ設定でメモを書く。画面も出力も転記もここを通る
    const memoBy = (ctx && ctx.memoBy) || (ctx && typeof window !== 'undefined' && window.__memoByFlag ? window.__memoByFlag(ctx.basic) : null) || {};
    const memoByC = {};
    // 初回点検(基本データのチェック):メモの最後の一言(状態文)を、新規損傷・【進行なし】などの代わりに「初回点検」にする
    const firstInsp = !!((ctx && ctx.basic) || (typeof window !== 'undefined' && window.__state && window.__state.basic) || {}).firstInsp;
    const slots = [];
    // 写真番号の付け方:'auto'(並び順で振る。図面の番号は使わない・タテログと同じ)/'dxf'(図面に書いてある番号を使う。前に保存した橋)
    const renum = photoNoMode(ctx && ctx.basic) === 'auto';
    const mainPh = (ctx && ctx.basic && ctx.basic.mainPhoto) || {};
    // 撮り忘れ(損傷入力のボタン):写真がない旗揚げに黒い画像の枠を作る(写真番号も振る)
    const missedM = (ctx && ctx.basic && ctx.basic.missedPhoto) || (typeof window !== 'undefined' && window.__state && window.__state.basic && window.__state.basic.missedPhoto) || {};
    const missedOf = (f) => !f.photoIds.length && !!missedM[f.fk || f.id];
    const flags = analysis.flags.filter((f) => f.frame && (f.photoIds.length || f.placeholder || missedOf(f)));
    // 報告書の写真番号の順に並べる
    const firstNo = (f) => { const n = parseInt(f.blk.reportPhotos[0], 10); return isNaN(n) ? 1e9 : n; };
    // 写真番号がない旗揚げは、視点の枠の順 → 上から下 → 左から右。損傷なし(健全)は後ろ
    const isNon = (f) => f.blk.groups.some((g) => g.items.some((x) => x.name === 'NON'));
    // タイトルのない枠は、直前のタイトルのある枠と同じ視点として扱う
    const grp = new Map(); let gi = 0;
    analysis.frames.slice().sort((a, b) => a.no - b.no).forEach((fr) => { if (fr.title || !grp.size) gi++; grp.set(fr, gi); });
    // メインの損傷を選んだ旗揚げ(損傷入力の「メインにする」):並べ替えも、その損傷の部材・要素・損傷番号・程度で(写真・メモの主役と同じ)
    //   例:主桁Mg と 地覆Fg の旗揚げで地覆の損傷をメインにしたら、地覆の写真の並びに入る
    const MD = (ctx && ctx.mainDmg) || {};
    // 前回の調書に合わせて自動で決めたメイン(buildSlots の autoMain。試作504)。手で「メインにする」を押した旗揚げは MD が先
    const MA = (ctx && ctx.mainAuto) || {};
    const mainCache = new Map();
    const mainSel = (f) => {
      if (mainCache.has(f)) return mainCache.get(f);
      let r = null; const md = MD[f.fk] || MA[f.fk];
      if (md) {
        const [ms, mn, mname, mk] = String(md).split('|'); const want = Math.max(1, parseInt(mk, 10) || 1); const seen = [];
        for (const gg of f.blk.groups) {
          if (gg.arrowFrom || gg.symbol !== ms) continue;
          let hit = null;
          for (const y of gg.items) { if (y.skip || String(y.no || '') !== mn || y.name !== mname) continue; if (seen.indexOf(y) < 0) seen.push(y); if (seen.indexOf(y) === want - 1) { hit = y; break; } }
          if (hit) { r = { g: gg, it: hit }; break; }
        }
      }
      mainCache.set(f, r); return r;
    };
    const grpOf = (f) => { const m = mainSel(f); return m ? m.g : (f.blk.groups.find((x) => !x.arrowFrom) || f.blk.groups[0]); };
    const itemOf = (f) => { const m = mainSel(f); if (m) return m.it; const g = grpOf(f); return g && g.items.find((x) => !x.skip); };
    const memOrder = (f) => { const g = grpOf(f); const k = g && typeof ELEM !== 'undefined' ? ELEM.order(g.symbol) : 999; return k < 0 ? 999 : k; };
    const itNo = (f) => { const it = itemOf(f); return it && it.no ? it.no : 99; };
    const elOf = (f) => { const g = grpOf(f); return g ? g.elements[0] : ''; };
    // 並べ替え(タテログの「入力設定」と同じ項目。左が優先)。図面に写真番号が書いてある旗揚げは、その番号を優先する
    const keys = (ctx && ctx.sortKeys && ctx.sortKeys.length) ? ctx.sortKeys : DEFAULT_SORT;
    const gradeOf = (f) => { const it = itemOf(f); return it ? (GRADE_ORDER[it.now] || 0) : 0; };
    // 撮影日付:写真ID(0202H014)の月日。年度の順(4月〜翌3月)に並べる
    const dateOf = (f) => { const m = /^(\d{2})(\d{2})[A-Za-z]+(\d+)/.exec(f.photoIds[0] || ''); if (!m) return 1e9; const mo = +m[1]; return ((mo >= 4 ? mo : mo + 12) * 100 + +m[2]) * 10000 + +m[3]; };
    // 出現位置:視点の枠の中心から左上の角へ向かう線を起点に、右回り(または左回り)の角度
    const angleOf = (f) => {
      const fr = f.frame; if (!fr || fr.noFrame) return 0;
      const cx = (fr.x0 + fr.x1) / 2, cy = (fr.y0 + fr.y1) / 2;
      const a0 = Math.atan2(fr.y1 - cy, fr.x0 - cx), a = Math.atan2(f.y - cy, f.x - cx);
      let d = a0 - a; while (d < 0) d += Math.PI * 2; while (d >= Math.PI * 2) d -= Math.PI * 2;
      return d;
    };
    const cmpStr = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
    const KEYF = {
      health: (a, b) => isNon(a) - isNon(b),
      view: (a, b) => (grp.get(a.frame) || 0) - (grp.get(b.frame) || 0),
      member: (a, b) => memOrder(a) - memOrder(b),
      element: (a, b) => cmpStr(elOf(a), elOf(b)),
      dmgno: (a, b) => itNo(a) - itNo(b),
      photono: (a, b) => firstNo(a) - firstNo(b),
      grade: (a, b) => gradeOf(a) - gradeOf(b),
      date: (a, b) => dateOf(a) - dateOf(b),
      pos: (a, b) => angleOf(a) - angleOf(b),
      lr: (a, b) => a.x - b.x,
    };
    flags.sort((a, b) => {
      const n = renum ? 0 : firstNo(a) - firstNo(b);
      if (n) return n;
      for (const k of keys) {
        const fn = KEYF[k.key]; if (!fn) continue;
        let c = fn(a, b);
        if (k.dir === 'desc' || k.dir === 'front' || k.dir === 'ccw') c = -c;
        if (c) return c;
      }
      return a.id - b.id;
    });
    for (const f of flags) {
      cfg = cfgBase;
      if (f.fk && memoBy[f.fk]) { if (!memoByC[f.fk]) memoByC[f.fk] = normCfg(memoBy[f.fk]); cfg = memoByC[f.fk]; }
      gradeNamesCfg = cfg.gradeNames || [];
      let g = f.blk.groups.find((x) => x.items.length && !x.arrowFrom) || f.blk.groups[0];
      if (!g) continue;
      let it = g.items.find((x) => !x.skip) || g.items[0];
      // メインの損傷を選んでいるとき(損傷入力の「メインにする」):その損傷を写真・メモの主役にする
      let g0 = g, it0 = it;   // メインを選ぶ前の主役(前回写真はこちらで決める。メインを変えても前回写真が変わらないように)
      const md = MD[f.fk] || MA[f.fk], mdAuto = !MD[f.fk] && !!MA[f.fk];
      if (md) {
        // 「記号|損傷番号|損傷名」+(同じ損傷が2つ以上あるとき)「|何番目か」。ひびわれ-b と ひびわれ-c が同じ旗揚げにあっても、選んだほうを主役にする
        const [ms, mn, mname, mk] = String(md).split('|'); const want = Math.max(1, parseInt(mk, 10) || 1); const seen = [];
        for (const gg of f.blk.groups) {
          if (gg.arrowFrom || gg.symbol !== ms) continue;
          let hit = null;
          for (const y of gg.items) { if (y.skip || String(y.no || '') !== mn || y.name !== mname) continue; if (seen.indexOf(y) < 0) seen.push(y); if (seen.indexOf(y) === want - 1) { hit = y; break; } }
          if (hit) { g = gg; it = hit; break; }
        }
      }
      // 前回の調書に合わせた自動のメインは、前回写真もその損傷で探す(元の主役にもどさない)
      if (mdAuto) { g0 = g; it0 = it; }
      const gs = f.blk.groups.filter((x) => x.items.includes(it) && !x.arrowFrom);   // 同じ損傷を共有する部材だけまとめる
      const names = [], elsBy = [];
      gs.forEach((x) => { const k = names.indexOf(x.name); if (k < 0) { names.push(x.name); elsBy.push(x.elements.slice()); } else elsBy[k].push(...x.elements); });
      let el = elsBy.map(compressEls).join('/');
      // 同じ部材の要素がいくつも入った旗揚げ(主桁Mg0101,0102 など):要素番号の欄は代表の1つだけにして、ほかの要素は関連損傷に書く。
      //   「0101,0102」のまま欄に入れると、Excel などで1つの数字に化けたり、要素番号として読めなくなる(NON-a は前から代表の1つ)
      //   出力前の確認でチェックを外した橋(basic.elMulti)は、今までどおり並べて書く
      let restEls = [];
      if (!(ctx && ctx.basic && ctx.basic.elMulti) && names.length === 1 && elsBy[0].length > 1 && it.name !== 'NON') { el = elsBy[0][0]; restEls = elsBy[0].slice(1); }
      const memberText = names.map(kanaFull).join('/');
      const v = { 部材名: g.name, 記号: g.symbol, 要素番号: g.elements.join(','), 損傷名: it.name, 定量値: '' };
      const ov0 = q33over(g.symbol, g.elements[0], it.name);
      const q = ov0 && ov0.quant != null ? ov0.quant : detailParts(it.detail).quant;
      if (q) v.定量値 = '[' + q + ']';
      // メモ本文
      const lines = [];
      let memoVars = null, memoChg = '', memoRule = -1;
      // 写真の欄に出さない要素(同じ部材のほかの要素)の見出しと、その下に書く損傷
      let restHead = '', restText = '';
      if (restEls.length) {
        restHead = g.name + g.symbol + compressEls(restEls);
        restText = [restHead].concat(g.items.filter((x) => !x.skip && x.name !== 'NON').map((x) => (x.no ? CIRC[x.no - 1] || '' : '') + x.name + '-' + (x.prev && x.prev !== x.now && x.prev !== '-' ? x.prev + '→' : '') + x.now + String(x.detail || '').replace(/\s*【[^】]*】/g, '').trim())).join('\n');
      }
      const isNon = it.name === 'NON';
      const sayName = isNon ? '' : nameOf(it);
      if (cfg.full && cfg.full.on) {
        const rs0 = redState(g.items);
        const st0 = isNon ? '健全' : rs0 === '新規' || rs0 === '進行' || rs0 === '補修' ? rs0 : g.items.some((x) => x.color === 'blue') ? '補修' : '変化なし';
        const chg = g.from ? ((g.fromSymbol && g.fromSymbol !== g.symbol ? '※損傷部材の変更' : '※要素番号の変更') + '\n' + g.from + '→' + g.name + g.symbol + g.elements.join(',')) : '';
        const items = g.items.filter((x) => x.name !== 'NON');
        // 定量的な値は「50×20×10mm」のように、最後だけ単位を付ける(もう単位があればそのまま)
        const withUnit = (qq, nm) => {
          if (!qq) return '';
          let u = 'mm'; try { if (typeof UNIT !== 'undefined' && UNIT.of) u = UNIT.of(g.symbol, g.elements[0], nm, qq); } catch (e) { u = 'mm'; }
          return /(mm|cm|m|㎜|㎝|㎡|m2|m²|%|本|箇所|個|枚|度|°)\s*$/i.test(qq) ? qq : qq + u;
        };
        // ⑰その他で分類の中身を文に使ったときは、(分類6) の行は出さない
        const patOf = (x) => { const dp = detailParts(x.detail); const ovp = q33over(g.symbol, g.elements[0], x.name); if (ovp) { if (ovp.pattern != null) dp.pattern = ovp.pattern; if (ovp.bunrui != null) dp.bunrui = ovp.bunrui; } const used = /その他/.test(x.name) && /分類\s*[:：]?\s*[0-9０-９]+\s*[:：]\s*[^,，)）\]]/.test(x.detail || ''); const pb = (/[(（]前回分類([0-9,，]+)[)）]/.exec(x.detail || '') || [])[1], pp = (/[(（]前回パターン(その他|[0-9,，①-⑳]+)[)）]/.exec(x.detail || '') || [])[1]; return [dp.bunrui && !used ? '(分類' + (pb && pb !== dp.bunrui ? pb + '→' : '') + dp.bunrui + ')' : '', dp.pattern ? '<パターン' + (pp && pp !== dp.pattern ? pp + '→' : '') + dp.pattern + '>' : ''].filter(Boolean).join(''); };   // 分類は旗揚げと同じ丸かっこ(集めた40橋のメモでいちばん多く手直しされていた形)
        Object.assign(v, { 損傷種類: it.name, 損傷名: isNon ? 'NON' : sayName, 補足: isNon ? '' : extraParen(it), パターン: isNon ? '' : patOf(it), 寸法: q || '', 定量値: withUnit(q, it.name), 程度: it.now || '', 前回程度: it.prev || (ctx && ctx.prevGrade ? ctx.prevGrade(g.symbol, g.elements[0], it.name) : '') || '', 状態: st0, 損傷数: items.length,
          損傷一覧: isNon ? '' : items.map((x) => (x.no ? CIRC[x.no - 1] || '' : '') + x.name + '-' + (x.prev && x.prev !== x.now ? x.prev + '→' : '') + x.now + (x.detail || '').replace(/\s*\[[^\]]*\]/g, '')).join('\n'),
          損傷名一覧: items.map((x) => x.name).join('、'), 詳細: (it.detail || '').trim(), 変更: chg, 部材名一覧: memberText, 要素番号まとめ: el });
        // ひびわれと漏水・遊離石灰が同じ部材にあるときは「遊離石灰を伴うひびわれ」と書く(集めたメモ25件中19件がこの言い方)
        if (!isNon && !(cfg.full && cfg.full.combo === false)) {
          const nm0 = (x) => String(x.name || '').replace(/･/g, '・');
          const isCrack = (x) => nm0(x) === 'ひびわれ' || nm0(x) === '床版ひびわれ', isLime = (x) => nm0(x) === '漏水・遊離石灰';
          const mates = g.items.filter((x) => x !== it && !x.skip && x.name !== 'NON');
          if (isCrack(it)) { const p8 = mates.find(isLime); if (p8) v.損傷名 = nameOf(p8) + 'を伴うひびわれ'; }
          else if (isLime(it) && mates.some(isCrack)) v.損傷名 = sayName + 'を伴うひびわれ';
        }
        // 損傷名のあとに大きさの区分を付ける(メモの設定「大きさの区分を付ける」。例: ひびわれ(大小)・腐食(小小)。試作506)
        if (!isNon && cfg.sizeWord) { const sw = parenWords(it.detail).find((p) => /^[大中小][大小]$/.test(p)); if (sw && v.損傷名) v.損傷名 += '(' + sw + ')'; }
        // 関連損傷:メインの損傷(最初の損傷)以外。同じ旗揚げのほかの部材の損傷も入れる
        // 書き方: 部材名+記号+要素番号 / ⑫うき-e / <パターン> / 定量値(部材が同じなら部材の行は1回)
        const rel = [], heads = new Set();
        const relLine = (x) => (x.no ? CIRC[x.no - 1] || '' : '') + x.name + '-' + (x.prev && x.prev !== x.now && x.prev !== '-' ? x.prev + '→' : '') + x.now + String(x.detail || '').replace(/\s*[\[［][^\]］]*[\]］]/g, '').replace(/\s*【[^】]*】/g, '').trim();
        f.blk.groups.filter((x) => !x.arrowFrom).forEach((gg) => {
          const its = gg.items.filter((x) => x !== it && !x.skip && x.name !== 'NON');
          if (!its.length) return;
          if (gg !== g) { rel.push(gg.name + gg.symbol + compressEls(gg.elements)); heads.add(gg.name + gg.symbol + compressEls(gg.elements)); }   // 写真と同じ部材のときは、部材の行は書かない
          its.forEach((x) => {
            // ⑰その他-e(分類6:析出物) のように、程度とかっこの中身まで書く。定量値は次の行
            const qq = detailParts(x.detail).quant;
            rel.push((x.no ? CIRC[x.no - 1] || '' : '') + x.name + '-' + (x.prev && x.prev !== x.now && x.prev !== '-' ? x.prev + '→' : '') + x.now + String(x.detail || '').replace(/\s*[\[［][^\]］]*[\]］]/g, '').replace(/\s*【[^】]*】/g, '').trim());
            if (qq) rel.push(withUnit(qq, x.name));
          });
        });
        // 写真の欄に出した要素いがいの、同じ部材の要素(主桁Mg0102 など)。写真の損傷と同じ損傷を書く
        if (restEls.length) {
          const hd = g.name + g.symbol + compressEls(restEls);
          rel.push(hd); heads.add(hd);
          g.items.filter((x) => !x.skip && x.name !== 'NON').forEach((x) => { rel.push(relLine(x)); const qq = detailParts(x.detail).quant; if (qq) rel.push(withUnit(qq, x.name)); });
        }
        // 特記なき損傷の「①腐食は⑤防食機能の劣化-e(分類1)を伴う。」で足した損傷も、関連損傷に入れる
        const acc = (analysis.rows || []).filter((r) => r.accomp && r.flagId === f.id);
        if (acc.length) {
          const byD = [], dm = {};
          acc.forEach((r) => {
            const dt = (r.dmgNo ? CIRC[r.dmgNo - 1] || '' : '') + r.dmgName + '-' + (r.now || '') + String(r.detail || '').replace(/\s*[\[［][^\]］]*[\]］]/g, '').trim();
            if (!dm[dt]) { dm[dt] = { syms: [], els: {}, names: {} }; byD.push(dt); }
            const o = dm[dt]; if (!o.els[r.symbol]) { o.els[r.symbol] = []; o.syms.push(r.symbol); o.names[r.symbol] = r.name || ''; }
            if (o.els[r.symbol].indexOf(r.element) < 0) o.els[r.symbol].push(r.element);
          });
          // 同じ部材の行がもうあれば、その部材の損傷の下に足す(部材の行は1回)
          byD.forEach((dt) => { const o = dm[dt]; o.syms.forEach((sy) => {
            const head = o.names[sy] + sy + compressEls(o.els[sy]), at = rel.indexOf(head);
            if (head === g.name + g.symbol + compressEls(g.elements)) { let k0 = 0; while (k0 < rel.length && !heads.has(rel[k0])) k0++; rel.splice(k0, 0, dt); return; }   // 写真と同じ部材:部材の行なしで、先頭のかたまりに足す
            if (at < 0) { rel.push(head, dt); heads.add(head); return; }
            let k = at + 1; while (k < rel.length && !heads.has(rel[k])) k++;
            rel.splice(k, 0, dt);
          }); });
        }
        v.関連損傷 = rel.join('\n');
        // ---- まとめ文:部材がいくつもあり、同じ損傷が重なっている旗揚げ ----
        //   「伸縮装置と胸壁に漏水が見られる。／また、伸縮装置には腐食が見られる。」のように、同じ損傷の部材を並べて書く
        //   ⑰その他(分類6:漏水)と⑳漏水・滞水のように、分類の言葉がほかの損傷の名前と合えば、同じ損傷としてまとめる
        if (!isNon && !(cfg.full && cfg.full.merge === false)) {
          const comp = [];
          f.blk.groups.filter((x) => !x.arrowFrom).forEach((gg) => {
            const nm = kanaFull(gg.name); let c = comp.find((y) => y.name === nm);
            if (!c) { c = { name: nm, ds: [] }; comp.push(c); }
            gg.items.filter((x) => !x.skip && x.name !== 'NON').forEach((x) => { if (!c.ds.some((y) => y.d === x.name && y.w === nameOf(x))) c.ds.push({ d: x.name, w: nameOf(x), main: x === it }); });
          });
          const members = comp.filter((c) => c.ds.length);
          // 分類の言葉(⑰その他の中身)が、ほかの損傷の名前の一部と同じなら、その言葉にそろえる
          const bun = []; members.forEach((c) => c.ds.forEach((x) => { if (/その他/.test(x.d) && x.w !== x.d && bun.indexOf(x.w) < 0) bun.push(x.w); }));
          members.forEach((c) => c.ds.forEach((x) => { const hit = bun.find((b) => String(x.w).split(/[・･]/).map((q) => q.trim()).includes(b)); if (hit) x.w = hit; }));
          v.構成 = members.map((c) => ({ name: c.name, ds: c.ds.map((x) => ({ d: x.d, w: x.w, main: x.main ? 1 : 0 })) }));
          const whoHas = (w) => members.filter((c) => c.ds.some((x) => x.w === w)).map((c) => c.name);
          const shared = []; members.forEach((c) => c.ds.forEach((x) => { if (shared.indexOf(x.w) < 0 && whoHas(x.w).length >= 2) shared.push(x.w); }));
          if (members.length >= 2 && shared.length) {
            const OM = [{ d: '防食機能の劣化', c: '腐食' }].concat((cfg.full && cfg.full.omit) || []);   // 決まり(腐食と一緒の防食機能の劣化は書かない)+過去のメモから覚えた分
            const omitted = (c, x) => !x.main && OM.some((o) => normDmg(o.d) === normDmg(x.d) && (o.c === '*' || c.ds.some((y) => y !== x && normDmg(y.d) === normDmg(o.c))));
            const sent = [], bySet = [];
            shared.forEach((w) => { const key = whoHas(w).join('と'); let b = bySet.find((y) => y.key === key); if (!b) { b = { key: key, ws: [] }; bySet.push(b); } b.ws.push(w); });
            bySet.forEach((b) => sent.push(b.key + 'に' + b.ws.join('、') + 'が見られる。'));
            let first = true;
            members.forEach((c) => {
              const ws = []; c.ds.forEach((x) => { if (shared.indexOf(x.w) >= 0 || omitted(c, x) || ws.indexOf(x.w) >= 0) return; ws.push(x.w); });
              if (!ws.length) return;
              sent.push((first ? 'また、' : '') + c.name + 'には' + ws.join('、') + 'が見られる。'); first = false;
            });
            v.まとめ文 = sent.join('\n');
            // 関連損傷は、写真の部材いがいの部材だけにする(写真の部材の損傷は、上の文に書いてあるため)
            const mainHeads = new Set(); f.blk.groups.filter((x) => !x.arrowFrom && kanaFull(x.name) === kanaFull(g.name)).forEach((gg) => mainHeads.add(gg.name + gg.symbol + compressEls(gg.elements)));
            const rel2 = []; let skipB = true;   // 先頭の(部材の行のない)かたまりは、写真の部材の損傷
            rel.forEach((ln) => { if (heads.has(ln)) skipB = mainHeads.has(ln); if (!skipB) rel2.push(ln); });
            v.関連損傷 = rel2.join('\n');
          }
        }
        // NON-a:写真の欄に出る要素(最初の部材の最初の要素)以外を、記号ごとに1行で(連番は 0101～0103 にまとめる)
        if (isNon) {
          const first = g.symbol + g.elements[0], bySym = [], els = {};
          f.blk.groups.filter((x) => !x.arrowFrom).forEach((gg) => gg.elements.forEach((e) => {
            if (gg.symbol + e === first) return;
            if (!els[gg.symbol]) { els[gg.symbol] = []; bySym.push(gg.symbol); }
            els[gg.symbol].push(e);
          }));
          v.他対象 = bySym.map((s) => s + compressEls(els[s])).join('\n');
        }
        v.状態文 = firstInsp && !isNon ? '初回点検' : st0 === '新規' ? cfg.newText : st0 === '進行' ? cfg.progText : st0 === '補修' ? cfg.repairText : st0 === '変化なし' ? (cfg.sameText || '') : '';
        const rule = fullRuleFor(cfg, v, g.symbol);
        memoVars = v; memoChg = chg; memoRule = rule ? cfg.full.rules.indexOf(rule) : -1;
        if (rule) lines.push(ruleMemo(rule, v, chg));
      }
      if (lines.length) { /* 自由な型で作った */ } else {
      const sent = cfg.sentences.find((s) => s.dmg !== '*' && normDmg(s.dmg) === normDmg(it.name)) || cfg.sentences.find((s) => s.dmg === '*');
      if (sent) lines.push(fill(sent.text, v));
      if (isNon) { if (cfg.nonSuffix) lines.push(fill(cfg.nonSuffix, v)); }
      else if (cfg.listItems) {
        g.items.forEach((x) => {
          const c = x.no ? CIRC[x.no - 1] || '' : '';
          lines.push(c + x.name + '-' + x.now + (x.detail || '').replace(/\s*\[[^\]]*\]/g, '') + (x.skip ? '→' : ''));
        });
      }
      // 赤字の損傷:前回がない(または a)なら新規、前回より悪化なら進行
      const rs1 = redState(g.items);
      let status = '';
      if (firstInsp && !isNon) status = '※初回点検';
      else if (rs1 === '新規') status = cfg.newText;
      else if (rs1 === '進行') status = cfg.progText;
      else if (rs1 === '補修' || g.items.some((x) => x.color === 'blue')) status = cfg.repairText;
      if (!isNon) lines.push('');
      if (status) lines.push(status);
      if (g.from) {
        lines.push('');
        lines.push((g.fromSymbol && g.fromSymbol !== g.symbol ? '※損傷部材の変更' : '※要素番号の変更'));
        lines.push(g.from + '→' + g.name + g.symbol + g.elements.join(','));
      }
      }
      let memo = lines.join('\n'), memoOthers = '';
      // メモの型に「関連損傷」がなくても、写真の欄に出していない要素は必ずメモに残す
      if (restHead && memo.indexOf(restHead) < 0) memo = (memo ? memo.replace(/\s+$/, '') + '\n\n' : '') + '【関連損傷】\n' + restText;
      // NON-a:その3-2の要素番号の欄は代表の1要素だけ。同じ旗揚げのほかの要素は、メモに「※他対象NON-a」で書く(型に書いてなくても)
      let nonMem = memberText, nonEl = el;
      if (isNon) {
        nonMem = g.name; nonEl = g.elements[0] || '';
        const first = g.symbol + g.elements[0], bySym = [], els = {};
        f.blk.groups.filter((x) => !x.arrowFrom).forEach((gg) => gg.elements.forEach((e) => { if (gg.symbol + e === first) return; if (!els[gg.symbol]) { els[gg.symbol] = []; bySym.push(gg.symbol); } els[gg.symbol].push(e); }));
        const others = bySym.map((sy) => sy + compressEls(els[sy])).join('\n');
        memoOthers = others;
        if (others && memo.indexOf(others.split('\n')[0]) < 0) memo = (memo ? memo.replace(/\s+$/, '') + '\n' : '') + '※他対象NON-a\n' + others;
      }
      const rp = f.added ? [] : f.blk.reportPhotos;   // 画面で追加した旗揚げは、写真番号を自動で振る
      // 「この写真をメインにする」で選んだ写真を1枚目(メモが付く写真)にする
      let ids = f.photoIds.length ? f.photoIds.slice() : [missedOf(f) ? missedId(f) : '写真なし' + f.id];
      const mp = f.fk && mainPh[f.fk]; if (mp && ids.indexOf(mp) > 0) ids = [mp].concat(ids.filter((x) => x !== mp));
      // 2枚目以降の写真のメモ:「2枚目以降の型」(自由な型を使っているとき)に合うものがあればそれ、なければ「同じ旗揚げの2枚目以降」の文
      const R2 = (cfg.full && cfg.full.on && Array.isArray(cfg.full.rules2)) ? cfg.full.rules2 : [];
      // 写真番号を並び順で振るときは、ここではまだ番号がないので印を入れておき、番号を振ったあとで入れる(FIRST_TOK)
      const vars2 = (i) => Object.assign({}, memoVars, { 最初の写真番号: rp[0] || FIRST_TOK, 何枚目: String(i + 1) });
      const rule2Of = (i) => (memoVars && R2.length ? fullRuleFor(cfg, vars2(i), g.symbol, R2) : null);
      const rule2Ix = (i) => { const r = rule2Of(i); return r ? R2.indexOf(r) : -1; };
      const memo2 = (i) => {
        const r = rule2Of(i);
        if (r) return ruleMemo(r, vars2(i), memoChg);
        // 寸法のある損傷(計測する損傷)の2枚目は計測の写真:「主桁Mg0101の鉄筋露出計測状況/400×400×20mm」
        //   寸法は今回の値だけ(「前回→今回」と書いてあれば → の後ろ)。本数・箇所数など、長さでない値は計測の写真にしない
        let qv = !isNon && memoVars && memoVars.定量値 ? String(memoVars.定量値).trim() : '';
        if (qv.indexOf('→') >= 0) qv = qv.slice(qv.lastIndexOf('→') + 1).trim();
        if (!/[0-9０-９]/.test(qv) || !/(mm|cm|m|㎜|㎝)\s*$/i.test(qv)) qv = '';
        const tm = cfg.secondPhotoMeas != null ? cfg.secondPhotoMeas : DEFAULT_MEMO.secondPhotoMeas;
        const tpl = i === 1 && qv && tm ? tm : cfg.secondPhoto;
        return fill(tpl, { 最初の写真番号: rp[0] || FIRST_TOK, 部材名: g.name, 記号: g.symbol, 要素番号: compressEls(g.elements), 損傷名: isNon ? '健全' : sayName, 定量値: qv });
      };
      ids.forEach((id, i) => {
        // 図面の番号を使うとき:写真の枚数より番号が少なければ、足りない写真は自動の番号(前は1つ目の番号を使い回していて、同じ番号が2枚に付いていた)
        const no = renum ? '' : (rp[i] || (f.blk.photoUnset || i > 0 ? '' : rp[0] || ''));
        slots.push({
          no: (/^0+$/.test(no) ? '' : no), id,
          date: /^9999/.test(id) && inspect ? inspect.y + '年' + inspect.m + '月' + inspect.d + '日' : dateFor(id, inspect),
          member: isNon ? nonMem : memberText, element: isNon ? nonEl : el, dmg: it.name, grade: it.now,
          prev: isNon ? 'a' : (it.prev || (ctx && ctx.prevGrade ? ctx.prevGrade(g.symbol, g.elements[0], it.name) : null) || '-'),
          key: g.symbol + g.elements[0], els: g.elements.map((e) => g.symbol + e), first: i === 0,
          memo: i === 0 ? memo : memo2(i).split(FIRST_TOK).join(''), memo2Tok: i > 0 && memo2(i).indexOf(FIRST_TOK) >= 0 ? memo2(i) : null,
          flagId: f.id, fk: f.fk || null, nPhotos: ids.length, color: it.color, mainAuto: mdAuto && (g !== (f.blk.groups.find((x) => x.items.length && !x.arrowFrom) || f.blk.groups[0]) || it !== ((f.blk.groups.find((x) => x.items.length && !x.arrowFrom) || f.blk.groups[0]).items.find((x) => !x.skip))),
          memoVars: i === 0 ? memoVars : null, memoChg: memoChg, memoRule: memoRule, memoOthers: memoOthers,   // 損傷入力で型を選び直すとき(XOUT.memoWithRule)
          memoVars2: i > 0 && memoVars ? vars2(i) : null, memoRule2: i > 0 ? rule2Ix(i) : -1,   // 2枚目以降の型(メモの型の画面の見本)
          items: g.items.filter((x) => !x.skip && x.name !== 'NON').map((x) => ({ no: x.no, name: x.name, now: x.now, prev: x.prev || (ctx && ctx.prevGrade ? ctx.prevGrade(g.symbol, g.elements[0], x.name) : null), color: x.color, detail: x.detail || '' })),
          prevPhotoNo: (f.blk.prevPhotos || [])[i] || '',   // 旗揚げに書いた前回写真番号「写真-5(12)」の12
          fromKeys: g.from && typeof ELEM !== 'undefined' ? ELEM.parseRef(g.from) : [],   // 「Sf0601→Ss0601」の Sf0601(前回の要素)
          // メインの損傷を変えたとき:前回写真は元の主役(メインを選ぶ前)で決める
          pBase: (g0 !== g || it0 !== it) ? (() => {
            const gs0 = f.blk.groups.filter((x) => x.items.includes(it0) && !x.arrowFrom), nm0 = [], eb0 = [];
            gs0.forEach((x) => { const k = nm0.indexOf(x.name); if (k < 0) { nm0.push(x.name); eb0.push(x.elements.slice()); } else eb0[k].push(...x.elements); });
            return { key: g0.symbol + g0.elements[0], dmg: it0.name, member: nm0.map(kanaFull).join('/'), element: eb0.map(compressEls).join('/'),
              items: g0.items.filter((x) => !x.skip && x.name !== 'NON').map((x) => ({ no: x.no, name: x.name, now: x.now, prev: x.prev || (ctx && ctx.prevGrade ? ctx.prevGrade(g0.symbol, g0.elements[0], x.name) : null), color: x.color, detail: x.detail || '' })),
              fromKeys: g0.from && typeof ELEM !== 'undefined' ? ELEM.parseRef(g0.from) : [] };
          })() : null,
        });
      });
    }
    cfg = cfgBase; gradeNamesCfg = cfgBase.gradeNames || [];
    return slots;
  }

  // 半角カナ → 全角カナ(ｱﾝｶｰﾎﾞﾙﾄ → アンカーボルト)
  const kanaFull = (s) => String(s).replace(/[\uFF61-\uFF9F]+/g, (m) => m.normalize('NFKC'));

  // 0202,0203,0204 → 0202～0204(3つ以上の連番だけまとめる)
  function compressEls(list) {
    const u = [...new Set(list)];
    const out = [];
    for (let i = 0; i < u.length;) {
      let j = i;
      while (j + 1 < u.length && /^\d{4}$/.test(u[j + 1]) && /^\d{4}$/.test(u[j]) && parseInt(u[j + 1], 10) === parseInt(u[j], 10) + 1 && u[j + 1].slice(0, 2) === u[i].slice(0, 2)) j++;
      out.push(j - i >= 2 ? u[i] + '～' + u[j] : u.slice(i, j + 1).join(','));
      i = j + 1;
    }
    return out.join(',');
  }

  // ---- 前回写真を並べる損傷(定期点検要領 R6 データ記録様式(その３－２)の留意事項４)----
  //   「前回点検との比較において，損傷程度が大きい損傷，進行がある損傷，又は補修済みの損傷については，今回と前回の写真を並べて貼り付け」
  //   程度が大きいの目安は要領に数値がないので、損傷の種類ごとに設定(初めは c 以上)
  //   初めの目安は、定期点検要領の「表-3.3.6 損傷程度が大きいと判断される損傷程度評価区分」(赤字の区分)。前回の程度がこの区分なら、比較のため前回写真を並べる
  //   ⑤防食機能の劣化は、分類1・2は損傷の進行性を考えて判断(※)、分類3(耐候性鋼材)は c 以上
  const TH_336 = { 1: 'c', 2: 'e', 3: 'e', 4: 'e', 5: 'none', '5-3': 'c', 6: 'c', 7: 'e', 8: 'd', 9: 'e', 10: 'e', 11: 'd', 12: 'e', 13: 'e', 14: 'e', 15: 'e', 16: 'e', 17: 'e', 18: 'e', 19: 'e', 20: 'e', 21: 'e', 22: 'e', 23: 'e', 24: 'e', 25: 'e', 26: 'e' };
  const PREV_RULE_DEFAULT = { ver: 3, on: true, by: 'prev', red: true, newToo: false, blue: true, th: TH_336 };
  const GRADE_RANK = { a: 1, b: 2, c: 3, d: 4, e: 5 };
  // 赤字の損傷の状態(新規・進行・変化なし)。国交省の描き方は「赤=新規・進行」なので、赤で前回があれば進行。
  //   埼玉県様式(era あり)は「赤=今回の点検で書いた損傷」で、進行とはかぎらない。前回より程度が悪くなったものだけ進行にする
  function redState(items) {
    // 種類が変わった損傷の「変わる前」(skip)は、今回の損傷ではないので数えない(「⑰その他-e→⑳漏水・滞水-e」を新規にしない)
    const reds = (items || []).filter((x) => x.color === 'red' && !x.skip);
    if (!reds.length) return '';
    if (reds.some((x) => !x.prev || x.prev === 'a')) return '新規';
    if (reds.some((x) => x.era)) {
      const rk = (v) => GRADE_RANK[String(v || '').toLowerCase()] || 0;
      if (reds.some((x) => rk(x.now) > rk(x.prev))) return '進行';
      return reds.some((x) => rk(x.prev) > 1 && rk(x.now) === 1) ? '補修' : '変化なし';   // 「d→a(補修済み)」:矢印から先が赤の a
    }
    return '進行';
  }
  function prevRuleOf(opts) {
    const w = typeof window !== 'undefined' && window.__state ? window.__state : null;
    if (w && w.basic && (w.basic.gyomu === 'saitama' || w.basic.gyomu === 'ibaraki' || w.basic.gyomu === 'r77')) return null;
    let r = opts.prevRule || (w && w.basic && w.basic.prevRule) || PREV_RULE_DEFAULT;
    if (r && r.ver === 2) r = Object.assign({}, r, { ver: 3, red: true });   // 進行した損傷も並べる(初めの設定を変えた)
    else if (r && r.ver !== 3) r = PREV_RULE_DEFAULT;   // 前の形の設定は、表-3.3.6 の目安に置き換える
    return r && r.on ? r : null;
  }
  // 理由(並べるとき)か null(並べないとき)
  // 程度が大きい・進行がある損傷で前回写真を並べる部材(R8留意事項):上部構造・上下部接続部(支承部)・下部構造・伸縮装置・フェールセーフ(落橋防止システム)。
  //   溝橋は本体(頂版・側壁・底版など)を入れる。補修済みの損傷は部材を問わない
  const PREV_KOUSYU = { S: 1, P: 1, A: 1, F: 1, B: 1, E: 1 };
  function prevTargetSym(sym) {
    if (sym === 'Ej') return true;
    if (/^(Ct|Sw|Cb|Iw|Jo|Lj|Eg|Cx)$/.test(sym)) return true;
    const m = typeof ELEM !== 'undefined' && ELEM.DEFAULT_MEMBERS ? ELEM.DEFAULT_MEMBERS[sym] : null;
    return !!(m && PREV_KOUSYU[m[0]]);
  }
  // 前回写真を決めるときの主役:メインの損傷を変えていれば、変える前の主役(pBase)。なければその写真のまま
  function baseOf(s) { return s.pBase ? Object.assign({}, s, s.pBase) : s; }
  // 前回写真を並べるか(1か所で決める)。国交省:はじめから並べる(出力設定で外せる)。埼玉県:別表5のチェックか出力設定のどちらかがオン。ほかの自治体:出力設定でオンにしたとき
  function prevShowOf(b) {
    const g = (b && b.gyomu) || 'mlit';
    if (g === 'saitama') return !!(b.saiPrev || b.prevPhotoShow === true);
    return b && b.prevPhotoShow != null ? !!b.prevPhotoShow : g === 'mlit';
  }
  if (typeof window !== 'undefined') window.__prevShowOf = prevShowOf;
  function prevReason(s, rule) {
    const its = s.items || [];
    if (rule.blue && its.some((x) => x.color === 'blue')) return '補修済み';
    if (rule.grp !== false && s.key && !prevTargetSym(String(s.key).slice(0, 2))) return null;
    if (rule.red && its.some((x) => x.color === 'red' && x.prev && x.prev !== 'a' && x.prev !== '-' && (GRADE_RANK[x.now] || 0) > (GRADE_RANK[x.prev] || 0))) return '進行';
    if (rule.red && its.some((x) => x.color === 'red' && (!x.prev || x.prev === 'a' || x.prev === '-'))) {
      // 新しく出た損傷も「進行がある」に入れるか(設定)
      if (rule.newToo !== false) return '新規';
    }
    const thOf = (x) => { const th = rule.th || {}; if (+x.no === 5 && /(^|,)3(,|$)/.test(detailParts(x.detail).bunrui) && th['5-3']) return th['5-3']; return th[x.no] || rule.thAll || 'c'; };
    const byPrev = rule.by === 'prev';
    const big = its.find((x) => { const t = thOf(x), g = byPrev ? x.prev : x.now; return t !== 'none' && (GRADE_RANK[g] || 0) >= (GRADE_RANK[t] || 9); });
    if (big) return byPrev ? '前回の程度が大きい(' + big.name + '-' + big.prev + ')' : '程度が大きい(' + big.name + '-' + big.now + ')';
    return null;
  }

  // ---- 今回の写真と前回の写真を並べた、その3-2 の枠の一覧(画面の編集にも使う) ----
  function buildSlots(opts, inspect) {
    const rule = prevRuleOf(opts);
    const map = opts.elements ? opts.elements.map : [];
    const prevGradeFn = opts.prev ? (sym, el, dmg) => ELEM.prevGrade(opts.prev, map, sym, el, dmg) : null;
    const renum = photoNoMode(opts.basic) === 'auto';
    // ---- 前回の調書に合わせたメインの損傷(試作504) ----
    //   旗揚げに損傷が2つ以上あり(例:⑥ひびわれ+⑧漏水・遊離石灰)、前回の調書のその要素の写真が、旗揚げの最初の損傷(⑥)でなく
    //   別の損傷(⑧)で載っているとき → 今回も⑧をメインにする。前回に⑥の写真もあれば変えない。手で「メインにする」を押した旗揚げは触らない
    const mainAuto = {};
    try {
      const PV0 = opts.prevPh || opts.prev, userMD = (opts.basic && opts.basic.mainDmg) || {};
      const PP = PV0 && Array.isArray(PV0.photos) ? PV0.photos.filter((p) => p && p.dmg && p.dmg !== 'NON') : [];
      if (PP.length && !(opts.basic && opts.basic.mainPrevOff)) (opts.analysis.flags || []).forEach((f) => {
        if (!f.fk || userMD[f.fk] || !f.blk) return;
        const g = f.blk.groups.find((x) => x.items.length && !x.arrowFrom) || f.blk.groups[0]; if (!g || g.arrowFrom) return;
        const its = g.items.filter((x) => !x.skip && x.name !== 'NON'); if (its.length < 2) return;
        const it = g.items.find((x) => !x.skip); if (!it || it.name === 'NON') return;
        const key = g.symbol + g.elements[0];
        const keys = ELEM.prevKeysOf(map, key).concat(g.from && ELEM.parseRef ? ELEM.parseRef(g.from) : []);
        const cs = PP.filter((p) => keys.includes((p.sym || '') + (p.el || ''))); if (!cs.length) return;
        if (cs.some((p) => normDmg(p.dmg) === normDmg(it.name))) return;   // 前回も最初の損傷で載っている
        for (const p of cs) {
          const y = its.find((x) => x !== it && normDmg(x.name) === normDmg(p.dmg));
          if (y) { mainAuto[f.fk] = g.symbol + '|' + (y.no || '') + '|' + y.name; break; }
        }
      });
    } catch (e) { }
    if (typeof window !== 'undefined') { const W = window.__mainAuto = window.__mainAuto || {}; (opts.analysis.flags || []).forEach((f) => { if (!f.fk) return; if (mainAuto[f.fk]) W[f.fk] = mainAuto[f.fk]; else delete W[f.fk]; }); }
    const cur = photoSlots(opts.analysis, opts.memoCfg, inspect, { basic: opts.basic || null, prevGrade: prevGradeFn, sortKeys: opts.sortKeys || (opts.basic && opts.basic.sortKeys), mainDmg: (opts.basic && opts.basic.mainDmg) || null, mainAuto: mainAuto });
    // 前回写真に使う前回データ(径間を分けた橋で、前回調書が径間に分かれていないときは前回調書全体:opts.prevPh)
    const PVP = opts.prevPh || opts.prev;
    // 前回写真:今回の旗揚げの1枚目の隣に、同じ要素(番号の対応を考慮)の前回写真を置く
    const slots = [];
    const usedPrev = new Set();
    let prevCount = 0;
    const bp = opts.basic && parseYmd(opts.basic.datePrev);
    const pd = bp || (PVP && PVP.date ? PVP.date : null);
    const pfy = pd ? (pd.m >= 4 ? pd.y : pd.y - 1) : null;
    const prevNote = pfy ? '前回点検年度：' + (pfy >= 2019 ? 'R' + (pfy - 2018) : 'H' + (pfy - 1988)) + '年度' : '';
    const _unused = opts.prev && opts.prev.fy ? '前回点検年度：' + (opts.prev.fy >= 2019 ? 'R' + (opts.prev.fy - 2018) : 'H' + (opts.prev.fy - 1988)) + '年度' : '';
    // 前回写真を並べるか(初期は並べない。システム側で足すことが多いため)。出力設定でオンにできる
    const ws = typeof window !== 'undefined' && window.__state ? window.__state : null;
    // 前回写真を並べるか:国交省の業務は初めから並べる(出力設定で外せる)。自治体は初めは並べない
    //   埼玉県様式は、別表5の「前回写真も貼る」(saiPrev)と、出力設定の「前回写真を並べる」(prevPhotoShow)のどちらかがオンなら並べる。
    //   (前は別々の設定で、別表5のチェックを入れても前回の枠ができず、前回写真が貼れなかった)
    const showPrev = opts.prevPhotos != null ? !!opts.prevPhotos : !!(ws && ws.basic && prevShowOf(ws.basic));
    // 前回写真の割り当て:①旗揚げに書いた前回写真番号 ②同じ要素で同じ損傷の写真 ③同じ要素のほかの写真、の順に、全部の枠を通して決める
    //   (先の枠が別の損傷の前回写真を使ってしまい、あとの枠で同じ損傷の写真が見つからない、ということがないように)
    const hitOf = new Map(), cand = new Map();
    // 埼玉県様式:全体の「前回写真も貼る」がオフでも、損傷入力で1枚ずつ「前回写真も貼る」にした写真には貼る
    //   (前はチェックを入れても何も起きなかった。国交省は出力設定のスイッチで全部止めるので、今までどおり)
    const SE0 = opts.slotEdits || {};
    const oneByOne = !showPrev && opts.prevPhotos == null && !!(ws && ws.basic && ws.basic.gyomu === 'saitama') && Object.keys(SE0).some((k) => SE0[k] && SE0[k].prevOn === true);
    const usePrev = !!PVP && (showPrev || oneByOne);
    if (usePrev) {
      const SE = opts.slotEdits || {};
      // 1. 画面の一覧から選んだ前回写真(「写真番号|記号要素番号|#並びの番号」)を、ほかより先に決める
      //    (前は枠の順に決めていたので、先の枠が同じ写真を使っていると、選んだのと別の写真が貼られていた。
      //     写真番号のない前回写真が同じ要素に何枚もあるときも、いつも最初の1枚になっていた)
      const PH = PVP.photos || [];
      cur.forEach((s) => {
        const e0 = SE[s.id + '#' + s.no] || {};
        if (e0.prevOn === false || !e0.prevPick) return;
        if (!showPrev && e0.prevOn !== true) return;
        const [pno, pkey, pix] = String(e0.prevPick).split('|');
        const ok = (p) => p && p.image && String(p.no) === pno && (!pkey || (p.sym || '') + (p.el || '') === pkey);
        let h = null;
        if (pix && /^#\d+$/.test(pix) && ok(PH[+pix.slice(1)])) h = PH[+pix.slice(1)];
        if (!h) h = PH.find((p) => ok(p) && !usedPrev.has(p)) || PH.find(ok) || null;
        if (h) { usedPrev.add(h); hitOf.set(s, h); s.__why = '一覧から選んだ'; }
      });
      cur.forEach((s) => {
        // 枠ごとに「前回写真も貼る/貼らない」を選んでいれば、それにしたがう(損傷入力のページのチェック)
        const force = (SE[s.id + '#' + s.no] || {}).prevOn;
        if (force === false) { s.prevOff = true; return; }
        if (!showPrev && force !== true) return;   // 1枚ずつ選んだものだけ
        if (hitOf.has(s)) return;   // 一覧から選んだ写真(上で決めた)
        const pn = parseInt(s.prevPhotoNo, 10);
        if (pn > 0) { const h = (PVP.photos || []).find((p) => p.image && !usedPrev.has(p) && parseInt(p.no, 10) === pn); if (h) { usedPrev.add(h); hitOf.set(s, h); return; } }
        const sb = baseOf(s);
        if (sb.dmg === 'NON' || (!s.first && force !== true)) return;
        if (force === true) s.__why = '手で選んだ';
        else if (rule) { const why = prevReason(sb, rule); if (!why) { s.prevSkipped = true; return; } s.__why = why; }
        const keys = ELEM.prevKeysOf(map, sb.key).concat(sb.fromKeys || []);   // 要素番号の対応・旗揚げの「前回の部材→今回の部材」
        cand.set(s, (PVP.photos || []).filter((p) => p.image && keys.includes(p.sym + p.el)));
      });
      [true, false].forEach((same) => cand.forEach((cs, s) => {
        if (hitOf.has(s)) return;
        const h = cs.find((p) => !usedPrev.has(p) && (!same || normDmg(p.dmg) === normDmg(baseOf(s).dmg)));
        if (h) { usedPrev.add(h); hitOf.set(s, h); }
      }));
    }
    // 前回未掲載箇所:前回の程度(b〜e)があるのに、前回調書に同じ要素・同じ損傷の写真が1枚もない損傷に、今回写真を貼ったもの
    //   (前回写真を並べるかどうかとは別。前回調書の写真が読めていないとき(PDF・写真なし)は判断できないので付けない)
    if (PVP && (PVP.photos || []).length) cur.forEach((s) => {
      const sb = baseOf(s);
      if (!s.first || sb.dmg === 'NON' || /^(写真なし|撮り忘れ)/.test(String(s.id || ''))) return;
      const sym = String(sb.key || '').slice(0, 2), el = String(sb.key || '').slice(2);
      const it = (sb.items || []).find((x) => normDmg(x.name) === normDmg(sb.dmg)) || {};
      const pg = String((prevGradeFn && prevGradeFn(sym, el, sb.dmg)) || it.prev || '').toLowerCase();
      if (!GRADE_RANK[pg] || pg === 'a') return;
      const keys = ELEM.prevKeysOf(map, sb.key).concat(sb.fromKeys || []);
      if (hitOf.has(s)) return;   // 前回写真を隣に並べる枠には書かない(前回写真があるのに「未掲載」とならないように)
      // 同じ要素の前回写真で、同じ損傷のもの、または損傷名が読めていないものがあれば「掲載あり」とする
      if ((PVP.photos || []).some((p) => keys.includes((p.sym || '') + (p.el || '')) && (!p.dmg || normDmg(p.dmg) === normDmg(sb.dmg)))) return;
      s.prevUnposted = true; s.memo = addUnposted(s.memo);
    });
    cur.forEach((s) => {
      slots.push(s);
      if (!usePrev) return;
      const hit = hitOf.get(s) || null;
      if (!hit) { if (s.__why) s.prevMissing = s.__why; delete s.__why; return; }
      if (s.__why) { s.prevWhy = s.__why; delete s.__why; }
      prevCount++;
      const sb = baseOf(s);
      // 前回写真の枠の 部材名・要素番号・損傷・程度:
      //   一覧から選び直した写真 → その前回写真のもの(選び直したのに前の値のまま、ということがないように)
      //   それ以外 → 今の写真(メインの損傷を変えていれば変えたあと)のもの。前回写真を探すのは変える前の主役(sb)のまま
      const picked = s.prevWhy === '一覧から選んだ' && hit.el;
      let shown = picked ? { member: hit.name || s.member, element: hit.el, dmg: hit.dmg || s.dmg, key: (hit.sym || '') + hit.el } : s;
      // 前回は固定(試作505):前回写真の枠の損傷と程度は、前回の調書に載っていたもの。今回のメインを変えても(自動でも手でも)変えない
      //   前回の調書の損傷が読めていないとき(PDFの読み取りなど)だけ、今までどおり今回のメインの損傷を書く。部材名・要素番号は今までどおり
      let fixedPrev = false;
      if (!picked && hit.dmg && hit.dmg !== 'NON' && normDmg(hit.dmg) !== normDmg(s.dmg)) {
        const same = (sb.items || []).concat(s.items || []).find((x) => normDmg(x.name) === normDmg(hit.dmg));
        const nm = same ? same.name : ((typeof DMG_NAMES !== 'undefined' && DMG_NAMES.find((x) => normDmg(x) === normDmg(hit.dmg))) || hit.dmg);
        shown = Object.assign({}, s, { dmg: nm }); fixedPrev = true;
      }
      const sym = String(shown.key || sb.key).slice(0, 2), el = String(shown.key || sb.key).slice(2);
      const pg0 = picked || fixedPrev ? (hit.grade || (prevGradeFn && prevGradeFn(sym, el, shown.dmg))) : ((prevGradeFn && prevGradeFn(sym, el, shown.dmg)) || (normDmg(hit.dmg) === normDmg(shown.dmg) ? hit.grade : ''));
      slots.push({ isPrev: true, flagId: s.flagId, no: '前回 ' + (hit.no != null && hit.no !== '' ? hit.no : s.no), curNo: s.no, id: 'prev:' + hit.no, bytes: hit.image.bytes,
        date: pd ? pd.y + '年' + pd.m + '月' + pd.d + '日' : '', member: shown.member, element: shown.element, dmg: shown.dmg,
        grade: pg0 || '-', prev: (hit.pprev && normDmg(hit.dmg) === normDmg(shown.dmg) ? hit.pprev : '-'), memo: (opts.prevMemo === false ? '' : (hit.memo || '')) });
      // 前回写真のメモ:「損傷種類番号・損傷名－評価区分」(R8留意事項。例 ⑥ひびわれ－c)
      const ps = slots[slots.length - 1];
      if (rule && rule.memoR8 === true && opts.prevMemo !== false && shown.dmg && shown.dmg !== 'NON') {
        const it0 = (sb.items || []).find((x) => normDmg(x.name) === normDmg(shown.dmg));
        let no0 = it0 && it0.no;
        if (!no0 && typeof DMG_NAMES !== 'undefined') { const k = DMG_NAMES.findIndex((x) => normDmg(x) === normDmg(shown.dmg)); if (k >= 0) no0 = k + 1; }
        ps.memo = (no0 ? CIRC[no0 - 1] || '' : '') + shown.dmg + '－' + (ps.grade && ps.grade !== '-' ? ps.grade : '');
      }
    });
    // 画面で直した内容を反映する
    const ed = opts.slotEdits || {};
    // 写真の目印(uid):写真ID#図面の写真番号。並び順で振るときは番号を入れない(番号が変わっても直した内容が外れないように)
    const seenUid = {};
    slots.forEach((s) => {
      let u = s.isPrev ? 'prev:' + s.id.slice(5) + '>' + (s.curNo != null ? s.curNo : s.no.replace(/^前回\s*/, '')) : s.id + '#' + s.no;   // 前回写真の目印は今回の番号で(前回写真番号を前回のままにしても、直した内容が外れないように)
      if (seenUid[u]) { seenUid[u]++; u += '~' + seenUid[u]; } else seenUid[u] = 1;   // 同じ写真IDが2つの旗揚げにあるとき
      s.uid = u;
    });
    migrateEdits(slots, ed);
    const out = [];
    slots.forEach((s) => {
      const e = ed[s.uid];
      // 出力しない写真:出力では除く。画面(keepSkipped)では残すが、写真番号は付けない(画面と出力の番号をそろえる)
      if (e && e.skip) { if (!opts.keepSkipped) return; s.skip = true; if (!s.isPrev) { s.noOrig = s.no; s.no = ''; } out.push(s); return; }
      if (e) Object.keys(e).forEach((k) => { if (k !== 'skip' && e[k] != null && !(renum && k === 'no')) s[k] = e[k]; });
      // 写真を差し替えたときは、撮影日も差し替えた写真のものにする(撮影日を直していなければ)
      if (e && e.photo && e.date == null && !s.isPrev) { const d2 = dateFor(e.photo, inspect); if (d2) s.date = d2; }
      out.push(s);
    });
    // 写真番号の自動採番(図面に写真番号がないとき):損傷写真から通し番号
    if (opts.autoNumber !== false) {
      let max = (parseInt(opts.noStart, 10) || 1) - 1;   // 径間が複数のときは、前の径間の続きから
      // 損傷写真の続きの番号:健全写真(1001〜など別の連番)の番号には引っぱられないようにする
      // 図面に書いてある写真番号(全部の径間)は使わずに飛ばす。書いてある番号の後ろから始めないので、番号に穴があかない
      const rsv = renum ? null : (opts.reserved || (typeof window !== 'undefined' && window.__reservedPhotoNos ? window.__reservedPhotoNos() : null));
      // 並び順で振るとき:自分で動かした順番(st.photoOrder)を当てはめてから、1から通しで振る
      if (renum) applyOrder(out, opts.photoOrder || (typeof window !== 'undefined' && window.__state ? window.__state.photoOrder : null));
      const used = new Set(rsv || []);
      let maxNon = -1;
      out.forEach((s) => { if (!s.isPrev && !s.skip && /^\d+$/.test(s.no)) { used.add(+s.no); if (s.dmg === 'NON') maxNon = Math.max(maxNon, +s.no); else if (!rsv) max = Math.max(max, +s.no); } });
      const nextFree = () => { do { max++; } while (used.has(max)); used.add(max); return max; };
      // 健全写真(損傷なし)の開始番号が決まっていれば、そこから別の連番にする(例: 1001〜)
      const hs = parseInt(opts.healthStart, 10);
      let hmax = hs > 0 ? hs - 1 : null;
      if (hmax != null && parseInt(opts.healthNext, 10) > 0) hmax = parseInt(opts.healthNext, 10) - 1;
      out.forEach((s) => {
        if (s.isPrev || s.skip || s.no || (!renum && ed[s.uid] && ed[s.uid].no != null)) return;
        if (hmax != null && s.dmg === 'NON') s.no = String(++hmax);
        else if (s.dmg === 'NON' && maxNon > max) { do { maxNon++; } while (used.has(maxNon)); used.add(maxNon); s.no = String(maxNon); }
        else s.no = String(nextFree());
        s.autoNo = true;
      });
      out.forEach((s, i) => { if (s.isPrev && /^前回\s*$/.test(s.no) && out[i - 1]) s.no = '前回 ' + out[i - 1].no; });
      out.maxNo = max; out.healthMax = hmax;
      // 図面に書いてある番号があるとき・画面で写真番号を手で変えたときは、写真番号の順に並べ直す(前回写真は今回の写真のすぐ後ろのまま)
      const handNo = !renum && out.some((s) => !s.isPrev && ed[s.uid] && ed[s.uid].no != null);
      if (!renum && ((rsv && rsv.size) || handNo)) {
        const groups = []; out.forEach((s) => { if (s.isPrev && groups.length) groups[groups.length - 1].push(s); else groups.push([s]); });
        const numOf = (g) => { const n = parseInt(g[0].no, 10); return String(n) === String(g[0].no).trim() ? n : null; };
        const idx = groups.map((g, i) => i).filter((i) => numOf(groups[i]) != null);
        const sorted = idx.map((i) => groups[i]).sort((a, b) => numOf(a) - numOf(b));
        idx.forEach((i, j) => { groups[i] = sorted[j]; });
        const flat = [].concat(...groups); flat.forEach((s, i) => { out[i] = s; });
      }
    }
    // 2枚目以降のメモの {最初の写真番号}:番号を振ったあとで、同じ旗揚げの1枚目の写真番号を入れる(画面でメモを直した写真はそのまま)
    out.forEach((s) => {
      if (!s.memo2Tok || (ed && ed[s.uid] && ed[s.uid].memo != null)) return;
      const f1 = out.find((x) => x.flagId === s.flagId && x.first && !x.isPrev);
      s.memo = s.memo2Tok.split(FIRST_TOK).join((f1 && f1.no) || '');
    });
    out.prevCount = prevCount; out.prevNote = prevNote;
    return out;
  }

  // 写真番号を書き込んだ損傷図を読み込み直したとき:前の読み込み(写真番号なし)で直した内容を引き継ぐ
  function migrateEdits(slots, ed) {
    if (!ed) return;
    const mine = new Set(slots.map((s) => s.uid));
    slots.forEach((s) => {
      if (!s.uid || ed[s.uid]) return;
      const alt = s.isPrev ? s.uid.replace(/>.*$/, '>') : s.uid.replace(/#.*$/, '#');
      if (alt !== s.uid && ed[alt] && !/^写真なし/.test(s.id)) { ed[s.uid] = ed[alt]; delete ed[alt]; return; }
      // 並び順で振るようにしたとき(目印から番号がなくなった):前の「写真ID#番号」の直した内容を引き継ぐ(同じ写真IDが1つだけのとき)
      if (/[#>]$/.test(s.uid) && !/^写真なし/.test(s.id)) {
        const ks = Object.keys(ed).filter((k) => k.indexOf(s.uid) === 0 && k !== s.uid && !mine.has(k) && !/~\d+$/.test(k));
        if (ks.length === 1) { ed[s.uid] = ed[ks[0]]; delete ed[ks[0]]; }
      }
    });
  }
  // 自分で動かした順番を当てはめる。order にある写真はその順に、ない写真(新しい旗揚げなど)は並び順で前にある写真のすぐ後ろへ
  //   前回写真は、今回の写真のすぐ後ろのまま
  function applyOrder(out, order) {
    if (!order || !order.length) return;
    const groups = []; out.forEach((s) => { if (s.isPrev && groups.length) groups[groups.length - 1].push(s); else groups.push([s]); });
    const pos = new Map(); order.forEach((u, i) => { if (!pos.has(u)) pos.set(u, i); });
    const listed = groups.filter((g) => pos.has(g[0].uid)).sort((a, b) => pos.get(a[0].uid) - pos.get(b[0].uid));
    if (!listed.length) return;
    const res = listed.slice();
    let prev = null;
    groups.forEach((g) => {
      if (pos.has(g[0].uid)) { prev = g; return; }
      const at = prev ? res.indexOf(prev) + 1 : 0;
      res.splice(at, 0, g); prev = g;
    });
    const flat = [].concat(...res); flat.forEach((s, i) => { out[i] = s; });
  }

  // ---- 基本データ(橋梁名など)を見出しに書く ------------------------------------
  function parseYmd(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
  }
  function writeHeader(d, sst, b, maxRow) {
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const now = parseYmd(b.dateNow);
    // 橋梁診断員(所属、氏名)・橋梁検査員:基本データの点検会社+検査員
    const insp = [b.company, b.inspector].map((x) => String(x || '').trim()).filter(Boolean).join('　') || null;
    // 橋梁診断員は、基本データの「橋梁診断員」(空なら検査員と同じ)
    const diag = [b.company, (typeof b.diagName === 'string' && b.diagName) || b.inspector].map((x) => String(x || '').trim()).filter(Boolean).join('　') || null;
    b = Object.assign({}, b, { inspector: insp, diag: diag });
    const want = {
      '橋梁名': b.name, 'フリガナ': (typeof window !== 'undefined' && window.__toHankana) ? window.__toHankana(b.kana || '') : b.kana, '路線名': b.route, '橋梁検査員': b.inspector, '橋梁診断員': b.diag, '橋梁診断員(所属、氏名)': b.diag,
      '歩道橋名': b.name, '歩道橋検査員': b.inspector, '歩道橋診断員': b.diag, '歩道橋診断員(所属、氏名)': b.diag,   // 歩道橋の様式
      '現地確認年月日': now ? now.y + '年' + now.m + '月' + now.d + '日' : null,   // 白紙の様式は日付の書式がないため文字で書く
    };
    // 管理者(その1の管轄と同じ)。見出しの「管理者」の右に入れる
    if (b.s1 && b.s1.kankatsu) want['管理者'] = b.s1.kankatsu;
    const merges = {};
    (d.tail.match(/<mergeCell ref="[A-Z]+\d+:[A-Z]+\d+"\s*\/>/g) || []).forEach((m) => {
      const x = /ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/.exec(m);
      merges[x[1] + x[2]] = x[3];
    });
    for (let r = 1; r <= (maxRow || 10); r++) {
      const row = d.rows.get(r); if (!row) continue;
      for (const col of [...row.cells.keys()]) {
        const lab = nk(d.get(r, col, sst));
        const v = want[lab];
        if (v == null || v === '') continue;
        const endCol = merges[col + r] || col;
        const target = colName(colNum(endCol) + 1);
        d.set(r, target, v);
      }
    }
  }

  // ---- その3-2 の最後のページ(24行=6枚分)を写して、ページを増やす --------------
  function addPages(d, pages, PAGE0, makeBreaks) {
    const PAGE = PAGE0 || 24;
    const last = Math.max(...d.order), start = last - PAGE + 1;
    const merges = [];
    (d.tail.match(/<mergeCell ref="[A-Z]+\d+:[A-Z]+\d+"\s*\/>/g) || []).forEach((m) => {
      const x = /ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/.exec(m);
      if (+x[2] >= start && +x[2] <= last) merges.push(x);
    });
    let addM = '', addB = '';
    for (let p = 1; p <= pages; p++) {
      const off = p * PAGE;
      for (let r = start; r <= last; r++) {
        const src = d.rows.get(r); if (!src) continue;
        const nr = r + off;
        const cells = new Map();
        src.cells.forEach((x, col) => cells.set(col, x.replace(/r="([A-Z]+)\d+"/, 'r="$1' + nr + '"')));
        d.rows.set(nr, { attrs: src.attrs.replace(/\br="\d+"/, 'r="' + nr + '"'), cells });
        d.order.push(nr);
      }
      merges.forEach((x) => { addM += '<mergeCell ref="' + x[1] + (+x[2] + off) + ':' + x[3] + (+x[4] + off) + '"/>'; });
      addB += '<brk id="' + (last + off) + '" max="16383" man="1"/>';
    }
    d.order.sort((a, b) => a - b);
    d.tail = d.tail.replace('</mergeCells>', addM + '</mergeCells>');
    d.tail = d.tail.replace(/<mergeCells count="\d+"/, () => '<mergeCells count="' + (d.tail.match(/<mergeCell ref=/g) || []).length + '"');
    if (!/<rowBreaks/.test(d.tail) && makeBreaks) {
      // 改ページがない様式(白紙の様式):ページの区切りを作る(最初のページの終わりにも入れる)
      const first = '<brk id="' + last + '" max="16383" man="1"/>';
      const tag = '<rowBreaks count="0" manualBreakCount="0">' + first + addB + '</rowBreaks>';
      const after = /<(colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b/.exec(d.tail);
      d.tail = after ? d.tail.slice(0, after.index) + tag + d.tail.slice(after.index) : d.tail.replace('</worksheet>', tag + '</worksheet>');
      addB = '';
      const n = (d.tail.match(/<brk /g) || []).length;
      d.tail = d.tail.replace(/<rowBreaks count="\d+" manualBreakCount="\d+"/, '<rowBreaks count="' + n + '" manualBreakCount="' + n + '"');
    }
    if (/<rowBreaks/.test(d.tail)) {
      // 元の最後のページの終わりに改ページがなければ足す
      if (!new RegExp('<brk id="' + last + '"').test(d.tail)) addB = '<brk id="' + last + '" max="16383" man="1"/>' + addB;
      d.tail = d.tail.replace('</rowBreaks>', addB + '</rowBreaks>');
      const n = (d.tail.match(/<brk /g) || []).length;
      d.tail = d.tail.replace(/<rowBreaks count="\d+" manualBreakCount="\d+"/, '<rowBreaks count="' + n + '" manualBreakCount="' + n + '"');
    }
    const nl = Math.max(...d.order);
    d.head = d.head.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)\d+"/, '$1' + nl + '"');
  }

  // ---- その3-3 を要素一覧から作り直す ---------------------------------------
  // その3-3 の行(要素×損傷)を作る:出力と、画面の確認ページで同じ行になるように
  //   [{e(要素), t(損傷の種類), mat, grade, g(旗揚げのまとめ・ないときは null), k(記号|要素番号|損傷)}]
  function rows33(list, gt) {
    const out = [];
    for (const e of list || []) {
      if (e.include === false) continue;
      let types;
      if (e.vis === '不可視') types = [null];
      else if (e.non) types = ['NON'];
      else {
        types = ELEM.typesForMat(e);
        // 評価記入表に行がなくても、要領で使える損傷が実際にあれば行を足す(調書から抜け落ちないように)
        const have = new Set(types.map((x) => normDmg(x.t)));
        const ok = ELEM.youryou ? ELEM.youryou(e.sym, e.zairyo) : null;
        const pre = e.sym + '|' + e.el + '|';
        for (const k of gt.keys()) {
          if (k.indexOf(pre) !== 0) continue;
          const dn = k.slice(pre.length);
          if (have.has(dn) || dn === 'NON') continue;
          if (ok && ok.map(normDmg).indexOf(dn) < 0) continue;
          types.push({ t: dn, m: ELEM.mats(e.zairyo)[0] || '' }); have.add(dn);
        }
      }
      for (const tt of types) {
        const t = tt && typeof tt === 'object' ? tt.t : tt;
        const mat = tt && typeof tt === 'object' && tt.m ? tt.m : (ELEM.mats(e.zairyo)[0] || e.zairyo || null);
        let grade = 'a', g = null, k = null;
        if (t === null) grade = '不可視';
        else if (t !== 'NON') { k = e.sym + '|' + e.el + '|' + normDmg(t); g = gt.get(k) || null; if (g) grade = g.now; }
        // 分類がちがう損傷は、分類ごとに行を分ける
        if (g && g.splits && !g.over) { g.splits.forEach((sg) => out.push({ e, t, mat, grade: sg.now, g: sg, k })); continue; }
        out.push({ e, t, mat, grade, g, k });
      }
    }
    return out;
  }
  function rebuild33(d, list, gt, used, hideA, aText, hideNon, invText) {
    const AT = aText == null ? 'a' : aText;   // 程度 a(損傷なし)の書き方(a・NON・N/a など)
    const IT = invText == null ? '不可視' : invText;   // 不可視の要素の程度の書き方(不可視・－・x・a)
    const FIRST = 12;
    const tpl = d.rows.get(FIRST);
    if (!tpl) throw new Error('その３-３の12行目(1行目のデータ行)が見つかりません。');
    const tplCells = new Map();
    tpl.cells.forEach((x, col) => tplCells.set(col, x.replace(/\s*t="[^"]*"/, '').replace(/>[\s\S]*<\/c>$/, '/>').replace(/\/?>$/, '/>')));
    // 12行目以降を消す
    d.order = d.order.filter((r) => r < FIRST);
    [...d.rows.keys()].forEach((r) => { if (r >= FIRST) d.rows.delete(r); });
    let r = FIRST, damaged = 0;
    const els = new Set(), hiddenRows = new Set();
    const newRow = () => {
      const cells = new Map();
      tplCells.forEach((x, col) => cells.set(col, x.replace(/r="[A-Z]+\d+"/, 'r="' + col + r + '"')));
      d.rows.set(r, { attrs: tpl.attrs.replace(/\br="\d+"/, 'r="' + r + '"'), cells });
      d.order.push(r);
    };
    let R33 = rows33(list, gt);
    // a の行を隠すとき:損傷のない要素(NON-a の旗揚げがない・不可視でもない)は、a の行の代わりに NON-a の1行にする(部材が抜け落ちないように)
    if (hideA) {
      const by = new Map(); R33.forEach((x) => { const k = x.e.sym + '|' + x.e.el; if (!by.has(k)) by.set(k, []); by.get(k).push(x); });
      const out = [];
      // 損傷を入れたが程度が全部 a の要素(補修済みなど)も、隠れる a の行のほかに NON-a の行を1行足す
      by.forEach((L) => {
        const allA = L.every((x) => x.t && x.t !== 'NON' && x.grade === 'a');
        if (allA && !L.some((x) => x.g)) out.push({ e: L[0].e, t: 'NON', mat: L[0].mat, grade: 'a', g: null, k: null });
        else if (allA) out.push({ e: L[0].e, t: 'NON', mat: L[0].mat, grade: 'a', g: null, k: null }, ...L);
        else out.push(...L);
      });
      R33 = out;
    }
    for (const x of R33) {
      const e = x.e, t = x.t, g = x.g, grade = x.grade;
      els.add(e.sym + '|' + e.el);
      if (g) { used.add(x.k); damaged++; }
      newRow();
      d.set(r, 'B', e.kousyu || null); d.set(r, 'E', x.mat); d.set(r, 'H', e.name || null);
      d.set(r, 'R', e.sym); d.set(r, 'V', e.el); d.set(r, 'BA', t);
      // 健全な要素の「NON」の行は、元の様式どおり a のまま(NON・NON と重ならないように)
      d.set(r, 'AA', grade === '不可視' ? (IT || null) : grade === 'a' && t !== 'NON' ? (AT || null) : grade);
      d.set(r, 'AG', g && g.quant ? UNIT.split(g.quant).v : null);
      d.set(r, 'AR', g && g.quant ? UNIT.of(e.sym, e.el, t, g.quant) || null : null);
      d.set(r, 'AV', g && g.pattern ? g.pattern : null);
      d.set(r, 'BM', g && g.bunrui ? g.bunrui : null);
      { const co = q33cell(e.sym, e.el, t); if (co) Object.keys(co).forEach((c) => { if (/^[A-Z]{1,2}$/.test(c)) d.set(r, c, co[c] === '' ? null : co[c]); }); }
      if (t === 'NON' ? hideNon : (hideA && grade === 'a')) { const row = d.rows.get(r); row.attrs = row.attrs.replace(/\s+hidden="[^"]*"/, '') + ' hidden="1"'; hiddenRows.add(r); }
      r++;
    }
    list.forEach((e) => { if (e.include !== false) els.add(e.sym + '|' + e.el); });
    const last = r - 1;
    // セルの結合・改ページ・範囲を作り直す
    const mergeTpl = [];
    d.tail = d.tail.replace(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"\s*\/>/g, (m, a, r1, b, r2) => {
      if (+r1 === FIRST && r1 === r2) mergeTpl.push([a, b]);
      return +r1 >= FIRST ? '' : m;
    });
    let add = '';
    for (let rr = FIRST; rr <= last; rr++) mergeTpl.forEach(([a, b]) => { add += '<mergeCell ref="' + a + rr + ':' + b + rr + '"/>'; });
    d.tail = d.tail.replace(/<mergeCells[^>]*>/, (m) => m).replace('</mergeCells>', add + '</mergeCells>');
    d.tail = d.tail.replace(/<mergeCells count="\d+"/, () => '<mergeCells count="' + (d.tail.match(/<mergeCell ref=/g) || []).length + '"');
    const PER = 19;
    let brks = '', n = 0;
    // 改ページは表示している行で数える(損傷程度aの行を隠したとき)
    let vis = 0;
    for (let rr = FIRST; rr < last; rr++) { if (hiddenRows.has(rr)) continue; vis++; if (vis % PER === 0) { brks += '<brk id="' + rr + '" max="16383" man="1"/>'; n++; } }
    d.tail = d.tail.replace(/<rowBreaks[^>]*>[\s\S]*?<\/rowBreaks>/, n ? '<rowBreaks count="' + n + '" manualBreakCount="' + n + '">' + brks + '</rowBreaks>' : '');
    d.head = d.head.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)\d+"/, '$1' + last + '"');
    return { rows: last - FIRST + 1, damaged, els, lastRow: last, hidden: hiddenRows.size };
  }

  // ---- 本体:様式ファイルに書き込む ------------------------------------------
  // opts: { analysis, templateBuf, getPhoto(id) -> Promise<Uint8Array|null>, memoCfg, onProgress }
  // ---- シートを写す/名前を変える(径間ごとのシート用) --------------------------
  async function dupSheet(zip, srcPath, newName) {
    let wb = await readXml(zip, 'xl/workbook.xml');
    let rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    let ct = await zip.file('[Content_Types].xml').async('string');
    let n = 1; while (zip.file('xl/worksheets/sheet' + n + '.xml')) n++;
    const newPath = 'xl/worksheets/sheet' + n + '.xml';
    let xml = await readXml(zip, srcPath);
    xml = xml.replace(/<legacyDrawing\b[^>]*\/>/g, '').replace(/\stabSelected="1"/g, '');
    const srcRelsPath = srcPath.replace(/worksheets\//, 'worksheets/_rels/') + '.rels';
    if (zip.file(srcRelsPath)) {
      let r = await zip.file(srcRelsPath).async('string');
      const out = [];
      for (const tag of (r.match(/<Relationship\b[^>]*\/>/g) || [])) {
        const type = /Type="([^"]+)"/.exec(tag)[1];
        if (/vmlDrawing|comments|threadedComment/.test(type)) continue;
        if (/\/drawing$/.test(type)) {
          const tgt = /Target="([^"]+)"/.exec(tag)[1];
          const src = 'xl/' + tgt.replace(/^\.\.\//, '');
          let m = 1; while (zip.file('xl/drawings/drawing' + m + '.xml')) m++;
          const dst = 'xl/drawings/drawing' + m + '.xml';
          zip.file(dst, await zip.file(src).async('string'));
          const srel = src.replace(/drawings\//, 'drawings/_rels/') + '.rels';
          if (zip.file(srel)) zip.file(dst.replace(/drawings\//, 'drawings/_rels/') + '.rels', await zip.file(srel).async('string'));
          ct = ct.replace('</Types>', '<Override PartName="/' + dst + '" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>');
          out.push(tag.replace(/Target="[^"]+"/, 'Target="../drawings/drawing' + m + '.xml"'));
        } else out.push(tag);
      }
      zip.file(newPath.replace(/worksheets\//, 'worksheets/_rels/') + '.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + out.join('') + '</Relationships>');
    }
    zip.file(newPath, xml);
    ct = ct.replace('</Types>', '<Override PartName="/' + newPath + '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');
    zip.file('[Content_Types].xml', ct);
    let rid = 1; while (rels.indexOf('Id="rIdS' + rid + '"') >= 0) rid++;
    rels = rels.replace('</Relationships>', '<Relationship Id="rIdS' + rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + n + '.xml"/></Relationships>');
    zip.file('xl/_rels/workbook.xml.rels', rels);
    // ブックのシート一覧:元のシートのすぐ後ろに入れる
    const relTags = rels.match(/<Relationship\b[^>]*>/g) || [];
    const srcRid = (/Id="([^"]+)"/.exec(relTags.find((t) => srcPath.endsWith(/Target="([^"]+)"/.exec(t)[1].replace(/^\/?xl\//, ''))) || '') || [])[1];
    const tags = wb.match(/<sheet\b[^>]*\/>/g) || [];
    const idx = tags.findIndex((t) => t.indexOf('r:id="' + srcRid + '"') >= 0);
    const srcName = /name="([^"]+)"/.exec(tags[idx])[1];
    const maxId = Math.max(...tags.map((t) => +/sheetId="(\d+)"/.exec(t)[1]));
    const newTag = '<sheet name="' + xmlEsc(newName) + '" sheetId="' + (maxId + 1) + '" r:id="rIdS' + rid + '"/>';
    wb = wb.replace(tags[idx], tags[idx] + newTag);
    // openpyxl で作った様式は、r: の名前空間を <sheet> ごとにしか書いていない。足したシートの r:id が読めなくなるので、ブックの頭に書いておく
    if (!/<workbook\b[^>]*\sxmlns:r=/.test(wb)) wb = wb.replace(/<workbook\b/, '<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"');
    // 印刷範囲などの名前:後ろのシートの番号をずらし、元のシートの分を写す
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    wb = wb.replace(/<definedName\b([^>]*)>([^<]*)<\/definedName>/g, (m, attrs, val) => {
      const ls = /localSheetId="(\d+)"/.exec(attrs);
      if (!ls) return m;
      const li = +ls[1];
      if (li > idx) return '<definedName' + attrs.replace(/localSheetId="\d+"/, 'localSheetId="' + (li + 1) + '"') + '>' + val + '</definedName>';
      if (li === idx) {
        const nv = val.replace(new RegExp("'?" + esc(srcName) + "'?!", 'g'), "'" + newName + "'!");
        return m + '<definedName' + attrs.replace(/localSheetId="\d+"/, 'localSheetId="' + (idx + 1) + '"') + '>' + nv + '</definedName>';
      }
      return m;
    });
    zip.file('xl/workbook.xml', wb);
    return newPath;
  }
  async function renameSheet(zip, oldName, newName) {
    let wb = await readXml(zip, 'xl/workbook.xml');
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    wb = wb.replace(new RegExp('(<sheet\\b[^>]*name=")' + esc(oldName) + '"'), '$1' + xmlEsc(newName) + '"');
    wb = wb.replace(/(<definedName\b[^>]*>)([^<]*)(<\/definedName>)/g, (m, a, v, c) => a + v.replace(new RegExp("'?" + esc(oldName) + "'?!", 'g'), "'" + newName + "'!") + c);
    zip.file('xl/workbook.xml', wb);
  }

  // 改ページの要素は、決まった順番(pageMargins・pageSetup・headerFooter の後、drawing などの前)に入れないと Excel が修復してしまう
  function insertRowBreaks(tail, xml) {
    for (const tag of ['headerFooter', 'pageSetup', 'pageMargins', 'printOptions']) {
      const m = new RegExp('<' + tag + '\\b[^>]*?(\\/>|>[\\s\\S]*?<\\/' + tag + '>)').exec(tail);
      if (m) { const i = m.index + m[0].length; return tail.slice(0, i) + xml + tail.slice(i); }
    }
    const m = /<(colBreaks|customProperties|cellWatches|ignoredErrors|smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b/.exec(tail);
    if (m) return tail.slice(0, m.index) + xml + tail.slice(m.index);
    return tail.replace('</worksheet>', xml + '</worksheet>');
  }

  // ---- その3-4(損傷程度の評価結果総括):部材ごとに、今回と前回の損傷の種類と程度 ----
  // 部材番号:主桁・縦桁などは要素番号の上2桁、横桁・下部構造・基礎は下2桁、それ以外は 00(まとめて1つ)
  const MNO_FIRST = BNORULE.HEAD, MNO_LAST = BNORULE.TAIL;   // 決まりは BNORULE(1か所)
  // 要素番号のページの「部材番号の設定」(行・列・00)で変えられる
  const memberNo34 = (sym, el) => {
    const md = typeof window !== 'undefined' && window.__bnoModeOf ? window.__bnoModeOf(sym) : BNORULE.modeOf(sym, null, null);
    return BNORULE.applyMode(md, el);
  };
  // その3-4の部材ごとの集計(Excel出力とカルテ入力システムへの転記で共通)
  function summary34(opts) {
    const dmgIdx = (n) => { const i = DMG_LIST.indexOf(n); return i < 0 ? 99 : i; };
    const clean = (n) => String(n || '').replace(/[（(].*?[）)]/g, '').trim();
    // 部材ごとに集める
    const list = (opts.elements && opts.elements.list || []).filter((e) => e.include !== false);
    const gt = gradeTable(opts.analysis.rows);
    const members = [], byKey = new Map();
    list.forEach((e) => {
      const no = memberNo34(e.sym, e.el), k = e.sym + no;
      let m = byKey.get(k);
      if (!m) { m = { sym: e.sym, no, kousyu: e.kousyu || '', zairyo: e.zairyo || '', name: e.name || '', els: [], cur: new Map(), prev: new Map(), allInv: true, prevInv: null }; byKey.set(k, m); members.push(m); }
      m.els.push(e);
      if (e.vis !== '不可視') m.allInv = false;
    });
    gt.forEach((g, key) => {
      const [sym, el] = key.split('|'), m = byKey.get(sym + memberNo34(sym, el)); if (!m) return;
      const n = clean(g.row.dmgName), c = m.cur.get(n);
      // その３-３と同じく、部材の材料で使わない損傷は載せない(その３-３とその３-４が食い違わないように)
      if (n !== 'NON') {
        const e = m.els.find((x) => x.el === el);
        if (e && e.vis === '不可視') return;   // 不可視の要素はその３-３に損傷の行がないので、その３-４にも載せない
        if (e && e.vis !== '不可視' && !e.non) {
          const okT = new Set((ELEM.typesForMat(e) || []).map((x) => normDmg(x && typeof x === 'object' ? x.t : x)));
          const yy = ELEM.youryou ? ELEM.youryou(e.sym, e.zairyo) : null;
          if (yy) { yy.forEach((x) => okT.add(normDmg(x))); if (!okT.has(normDmg(n))) return; }
        }
      }
      // 程度 a の損傷(補修済みの ㉓変形・欠損-c→a など)は、損傷の種類として載せない。ほかに損傷がなければ NON(a) になる
      //   (カルテ入力システムの「データ記録様式(3-3)のデータから作成」と同じ。前回の欄は前からこの決まり。試作508)
      if (n !== 'NON' && g.now === 'a') return;
      if (!c || GRADE_ORDER[g.now] > GRADE_ORDER[c]) m.cur.set(n, g.now);
    });
    if (opts.prev && opts.prev.grades) {
      opts.prev.grades.forEach((gr, key) => {
        const i = key.indexOf('|'), ek = key.slice(0, i), dmg = clean(key.slice(i + 1));
        const sym = ek.slice(0, 2), el = ek.slice(2), m = byKey.get(sym + memberNo34(sym, el)); if (!m) return;
        if (gr === '不可視') { if (m.prevInv === null) m.prevInv = true; return; }
        m.prevInv = false;
        if (gr === 'a' || !GRADE_ORDER[gr]) return;   // 程度 a(損傷なし)の行は載せない
        const c = m.prev.get(dmg);
        if (!c || GRADE_ORDER[gr] > GRADE_ORDER[c]) m.prev.set(dmg, gr);
      });
    }
    const entries = (map, inv, invFlag) => {
      const out = [];
      if (inv) out.push(['不可視', '']);
      [...map.entries()].filter(([n]) => n !== 'NON').sort((a, b) => dmgIdx(a[0]) - dmgIdx(b[0])).forEach(([n, g]) => out.push([n, g]));
      if (!out.length && invFlag !== 'none') out.push(['NON', 'a']);
      return out;
    };
    // 健全な部材(今回は損傷なし、不可視でもなく、前回も損傷なし)
    const nonOnly = (m) => !m.allInv && ![...m.cur.keys()].some((n) => n !== 'NON') && !m.prev.size && m.prevInv !== true;
    return { members, entries, nonOnly };
  }
  function fill34(d, opts, sst) {
    const FIRST = 12, PER = 18;
    const tpl = d.rows.get(FIRST);
    const nk0 = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    if (!tpl || nk0(d.get(11, 'O', sst)) !== '記号' || nk0(d.get(11, 'R', sst)) !== '部材番号') return 0;   // 様式の並びが違うときは書かない
    const tplCells = new Map();
    tpl.cells.forEach((x, col) => tplCells.set(col, x.replace(/\s*t="[^"]*"/, '').replace(/>[\s\S]*<\/c>$/, '/>').replace(/\/?>$/, '/>')));
    const mergeTpl = [];
    d.tail = d.tail.replace(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"\s*\/>/g, (m, a, r1, b, r2) => { if (+r1 === FIRST && r1 === r2) mergeTpl.push([a, b]); return +r1 >= FIRST ? '' : m; });
    d.order = d.order.filter((r) => r < FIRST);
    [...d.rows.keys()].forEach((r) => { if (r >= FIRST) d.rows.delete(r); });
    const { members: mAll, entries, nonOnly } = summary34(opts);
    const members = opts.s34non === false ? mAll.filter((m) => !nonOnly(m)) : mAll;   // 健全(NON-a)の部材を書かない設定
    const CUR = [['V', 'AA'], ['AB', 'AG'], ['AH', 'AM'], ['AN', 'AS']], PRV = [['AT', 'AY'], ['AZ', 'BE'], ['BF', 'BK'], ['BL', 'BQ']];
    let r = FIRST;
    members.forEach((m) => {
      const cur = entries(m.cur, m.allInv), hasPrev = opts.prev && (m.prev.size || m.prevInv !== null);
      const prv = hasPrev ? entries(m.prev, m.prevInv === true) : [];
      const n = Math.max(1, Math.ceil(cur.length / 4), Math.ceil(prv.length / 4));
      for (let k = 0; k < n; k++) {
        const cells = new Map();
        tplCells.forEach((x, col) => cells.set(col, x.replace(/r="[A-Z]+\d+"/, 'r="' + col + r + '"')));
        d.rows.set(r, { attrs: tpl.attrs.replace(/\br="\d+"/, 'r="' + r + '"'), cells }); d.order.push(r);
        d.set(r, 'B', m.kousyu || null); d.set(r, 'E', m.zairyo || null); d.set(r, 'H', m.name || null); d.set(r, 'O', m.sym); d.set(r, 'R', m.no);
        // その３-４の健全な部材は、元の様式どおり「NON」「a」(a の書き方の設定は使わない)
        CUR.forEach(([a, b], j) => { const x = cur[k * 4 + j]; d.set(r, a, x ? x[0] : null); d.set(r, b, x ? x[1] || null : null); });
        PRV.forEach(([a, b], j) => { const x = prv[k * 4 + j]; d.set(r, a, x ? x[0] : null); d.set(r, b, x ? x[1] || null : null); });
        if (k === 0 && m.allInv && m.cur.size) d.set(r, 'BS', '不可視と損傷が両方設定されています。');
        r++;
      }
    });
    const last = Math.max(FIRST, r - 1);
    let add = '';
    for (let rr = FIRST; rr <= last; rr++) mergeTpl.forEach(([a, b]) => { add += '<mergeCell ref="' + a + rr + ':' + b + rr + '"/>'; });
    if (add) {
      if (/<mergeCells/.test(d.tail)) d.tail = d.tail.replace('</mergeCells>', add + '</mergeCells>');
      d.tail = d.tail.replace(/<mergeCells count="\d+"/, () => '<mergeCells count="' + (d.tail.match(/<mergeCell ref=/g) || []).length + '"');
    }
    let brks = '', nb = 0;
    for (let b = FIRST - 1 + PER; b < last; b += PER) { brks += '<brk id="' + b + '" max="16383" man="1"/>'; nb++; }
    if (/<rowBreaks/.test(d.tail)) d.tail = d.tail.replace(/<rowBreaks[^>]*>[\s\S]*?<\/rowBreaks>/, nb ? '<rowBreaks count="' + nb + '" manualBreakCount="' + nb + '">' + brks + '</rowBreaks>' : '');
    else if (nb) d.tail = insertRowBreaks(d.tail, '<rowBreaks count="' + nb + '" manualBreakCount="' + nb + '">' + brks + '</rowBreaks>');
    d.head = d.head.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)\d+"/, '$1' + last + '"');
    // 点検日(今回・前回)
    const now = parseYmd(opts.basic && opts.basic.dateNow), pd = opts.prev && opts.prev.date ? opts.prev.date : parseYmd(opts.basic && opts.basic.datePrev);
    const ymd = (x) => x.y + '年' + String(x.m).padStart(2, '0') + '月' + String(x.d).padStart(2, '0') + '日';
    if (now) d.set(10, 'AM', ymd(now));
    if (pd) d.set(10, 'BK', ymd(pd));
    return members.length;
  }

  // ---- その3-2・3-3 の1組(1径間分)に書き込む ----
  async function fillPair(zip, sst, p33, p32, opts, report, prog) {
    // ===== その3-3 =====
    prog('その３-３を書き込み中…');
    const d33 = new SheetDoc(await readXml(zip, p33));
    const gt = gradeTable(opts.analysis.rows);
    const used = new Set();
    const nonEls = new Set(opts.analysis.rows.filter((r) => r.dmgName === 'NON').map((r) => r.symbol + '|' + r.element));
    let written = 0, changed = 0, kept = 0, total = 0, hiddenCount = 0;
    const tplEls = new Set();
    if (opts.elements) {
      const res = rebuild33(d33, opts.elements.list, gt, used, !!opts.hide33a, opts.aText, !!opts.hide33non, opts.invText);
      total = res.rows; written = res.damaged; hiddenCount = res.hidden || 0; res.els.forEach((k) => tplEls.add(k));
      report.s33.rebuilt = true;
    } else for (const r of d33.order) {
      if (r < 12) continue;
      const sym = d33.get(r, 'R', sst), el = d33.get(r, 'V', sst), dmg = d33.get(r, 'BA', sst);
      if (!sym || !el || !/^\d{4}$/.test(el) || !dmg) continue;
      total++;
      tplEls.add(sym + '|' + el);
      const before = d33.get(r, 'AA', sst);
      if (normDmg(dmg) === 'NON') {             // 損傷なしの行:そのまま
        if (nonEls.has(sym + '|' + el)) used.add('NON|' + sym + '|' + el);
        continue;
      }
      const k = sym + '|' + el + '|' + normDmg(dmg);
      const g = gt.get(k);
      let grade = 'a', bunrui = '', pattern = '', quant = '';
      if (g) { grade = g.now; bunrui = g.bunrui; pattern = g.pattern; quant = g.quant; used.add(k); written++; }
      else if (before === '不可視') { grade = '不可視'; kept++; }
      if (before !== grade) changed++;
      d33.set(r, 'AA', grade === '不可視' && opts.invText != null ? (opts.invText || null) : grade === 'a' && opts.aText != null ? (opts.aText || null) : grade);
      d33.set(r, 'AG', quant ? UNIT.split(quant).v : null);
      d33.set(r, 'AR', quant ? UNIT.of(sym, el, dmg, quant) || null : null);
      d33.set(r, 'AV', pattern || null);
      d33.set(r, 'BM', bunrui || null);
    }
    const notPlaced = [...gt.keys()].filter((k) => !used.has(k));
    const rebuilt = report.s33.rebuilt;
    report.s33 = { rebuilt, rows: total, damaged: written, changed, keptInvisible: kept, hiddenA: hiddenCount, notPlaced: notPlaced.map((k) => { const [s, e, d] = k.split('|'); const g = gt.get(k); const el = opts.elements ? opts.elements.list.find((x) => x.sym === s && x.el === e) : null; return { symbol: s, element: e, dmg: d, grade: g.now, member: g.row.name, elementMissing: !tplEls.has(s + '|' + e), invisible: !!(el && el.vis === '不可視' && el.include !== false), excluded: !!(el && el.include === false) }; }) };
    if (opts.basic) writeHeader(d33, sst, opts.basic);
    zip.file(p33, d33.toXML());

    // ===== その3-2 =====
    prog('その３-２を書き込み中…');
    const d32 = new SheetDoc(await readXml(zip, p32));
    const amRaw = d32.get(9, 'AM', sst);
    let inspect = (opts.basic && parseYmd(opts.basic.dateNow)) || (amRaw && /^\d+(\.\d+)?$/.test(amRaw) ? serialToDate(parseFloat(amRaw)) : null);
    if (opts.basic) writeHeader(d32, sst, opts.basic);
    if (!inspect) {
      const t = new Date();
      inspect = { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
      report.warn.push('基本データの点検年月日(今回)が空欄のため、写真の撮影年は今日の日付から決めました。基本データに入れると確実です。');
    }
    const slots = buildSlots(opts, inspect);
    const prevCount = slots.prevCount, prevNote = slots.prevNote;
    const lastRow = Math.max(...d32.order);
    const blocks = [];
    for (let r = 11; r + 11 <= lastRow + 1; r += 12) blocks.push(r);
    const capacity = blocks.length * 3;  // (前回写真の組で空く枠があるため、下で数え直す)
    const COLS = [   // [写真番号, 撮影日, メモ/前回, 画像の列(0始まり)]
      { lab: 'D', val: 'H', dlab: 'O', dval: 'S', memo: 'U', img: 3 },
      { lab: 'Z', val: 'AD', dlab: 'AK', dval: 'AO', memo: 'AQ', img: 25 },
      { lab: 'AV', val: 'AZ', dlab: 'BG', dval: 'BK', memo: 'BM', img: 47 },
    ];
    // 枠への割り当て:今回と前回の組は、同じ段(3枚の横並び)に並べる(段やページをまたがない)。それ以外は詰めて並べる
    const grid = [];
    let gi = 0, seenDmg = false, nonPad = false;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      const pair = slots[i + 1] && slots[i + 1].isPrev;
      // NON-a(損傷なし)の写真が始まるときは、損傷写真の横に続けず次の段から(空いた枠は空白・写真番号「0」)
      if (!s.isPrev && s.dmg === 'NON' && seenDmg && !nonPad) { while (gi % 3) grid[gi++] = { blank: true }; nonPad = true; }
      if (!s.isPrev && s.dmg !== 'NON') seenDmg = true;
      if (pair && gi % 3 === 2) grid[gi++] = { blank: true };   // 段の3枚目からは始めない(空白にして次の段へ。空白の写真番号は「0」)
      grid[gi++] = s;
      if (pair) { grid[gi++] = slots[i + 1]; i++; }
    }
    if (grid.length > blocks.length * 3) {
      addPages(d32, Math.ceil((grid.length - blocks.length * 3) / 6), 24, true);   // 改ページも入れる(写真の段がページをまたがないように)
      const lr = Math.max(...d32.order);
      blocks.length = 0;
      for (let r = 11; r + 11 <= lr + 1; r += 12) blocks.push(r);
      report.s32.addedPages = true;
    }
    if (grid.length > blocks.length * 3) report.warn.push('写真の枠が ' + grid.length + ' 枚分必要ですが、様式には ' + capacity + ' 枚分しかありません。入りきらない分は出力していません(様式の枠を増やす機能は今後追加します)。');
    const placed = [];
    blocks.forEach((r0, bi) => {
      let hasPrev = [];
      COLS.forEach((c, ci) => {
        const s0 = grid[bi * 3 + ci];
        if (s0 && s0.blank) { d32.set(r0, c.val, 0); [[r0, c.dval], [r0 + 1, c.val], [r0 + 1, c.dval], [r0 + 2, c.val], [r0 + 2, c.dval], [r0 + 4, c.memo], [r0 + 6, c.memo]].forEach((rc) => d32.set(rc[0], rc[1], null)); return; }
        const s = s0;
        if (s && s.isPrev) hasPrev.push(c.lab);
        d32.set(r0, c.val, s ? s.no : null);
        d32.set(r0, c.dval, s ? s.date : null);
        d32.set(r0 + 1, c.val, s ? s.member : null);
        d32.set(r0 + 1, c.dval, s ? s.element : null);
        d32.set(r0 + 2, c.val, s ? s.dmg : null);
        d32.set(r0 + 2, c.dval, s ? s.grade : null);
        // 前回損傷程度:新規の損傷(前回がない・前回 a)とNON-aは空欄(前回写真の行はそのまま)
        d32.set(r0 + 4, c.memo, s ? (!s.isPrev && s.dmg === 'NON' && (window.__state && window.__state.basic && window.__state.basic.nonPrevA) ? 'a' : (!s.isPrev && (s.dmg === 'NON' || !s.prev || s.prev === '-' || s.prev === 'a') ? null : s.prev)) : null);
        d32.set(r0 + 6, c.memo, s ? s.memo : null);
        if (s) placed.push({ slot: s, row0: r0 + 2, col0: c.img });
        // 調書プレビュー用:どのマスがどの写真の何か(画面で直せるように)
        if (s && opts.cellMap) [[r0, c.val, 'no'], [r0, c.dval, 'date'], [r0 + 1, c.val, 'member'], [r0 + 1, c.dval, 'element'], [r0 + 2, c.val, 'dmg'], [r0 + 2, c.dval, 'grade'], [r0 + 4, c.memo, 'prev'], [r0 + 6, c.memo, 'memo']].forEach((x) => {
          if (s.isPrev && x[2] === 'no') return;
          opts.cellMap.push({ path: p32, r: x[0], col: x[1], kind: 'slot', uid: s.uid, f: x[2], v: s[x[2]] == null ? '' : String(s[x[2]]) });
        });
      });
      ['D', 'Z', 'AV'].forEach((col) => d32.set(r0 + 11, col, hasPrev.includes(col) ? prevNote : null));   // 前回写真の下の注記
    });

    const ins = await insertImages(zip, p32, d32, placed, opts, prog, { boxW: 2531533, boxH: 1898650, colOff: 110596, rowOff: 31750, picName: '損傷写真', mediaTag: '' });
    const missing = ins.missing, cannot = ins.cannot, exts = ins.exts;
    zip.file(p32, d32.toXML());

    report.s32 = { addedPages: report.s32.addedPages, prevPhotos: prevCount, slots: slots.length, placed: placed.length, capacity, images: placed.length - missing.length - cannot.length, missing, cannot, inspect };
    return { slots, exts };
  }

  // ---- シートに写真を差し込む(placed: [{slot, row0, col0}]、行・列は0始まり) ----
  // ---- シートの列の幅・行の高さ(EMU)。写真をマスの位置で置くため ----
  //   列の幅は「数字1文字の幅」8px(ＭＳ Ｐゴシック 11pt)として計算する。1px = 9525 EMU、1pt = 12700 EMU
  const EMU_MARGIN = 38100;   // 枠の内側に残すすき間(4px)
  function sheetGeo(doc) {
    const fmt = /<sheetFormatPr\b[^>]*>/.exec(doc.head) || [''];
    const dW = /defaultColWidth="([\d.]+)"/.exec(fmt[0]), bW = /baseColWidth="(\d+)"/.exec(fmt[0]);
    const defW = dW ? +dW[1] : (bW ? +bW[1] + 0.71 : 8.43);
    const dH = /defaultRowHeight="([\d.]+)"/.exec(fmt[0]); const defH = dH ? +dH[1] : 13.5;
    const MDW = 8, wpx = (w) => Math.floor(((256 * w + Math.floor(128 / MDW)) / 256) * MDW);
    const cw = {};
    (doc.head.match(/<col\b[^>]*>/g) || []).forEach((c) => {
      const mn = +/min="(\d+)"/.exec(c)[1], mx = +/max="(\d+)"/.exec(c)[1], wd = /width="([\d.]+)"/.exec(c), hid = /hidden="1"/.test(c);
      for (let i = mn; i <= Math.min(mx, 400); i++) cw[i - 1] = hid ? 0 : wpx(wd ? +wd[1] : defW) * 9525;
    });
    const rh = (i) => { const row = doc.rows.get(i + 1); if (!row) return Math.round(defH * 12700); if (/hidden="1"/.test(row.attrs)) return 0; const h = /\bht="([\d.]+)"/.exec(row.attrs); return Math.round((h ? +h[1] : defH) * 12700); };
    const sz = (k, i) => (k === 'c' ? (cw[i] != null ? cw[i] : wpx(defW) * 9525) : rh(i));
    const merges = (doc.tail.match(/<mergeCell ref="[A-Z]+\d+:[A-Z]+\d+"\s*\/>/g) || []).map((m) => { const x = /ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/.exec(m); return { c0: colNum(x[1]) - 1, r0: +x[2] - 1, c1: colNum(x[3]) - 1, r1: +x[4] - 1 }; });
    return {
      // オフセットが列・行の幅を超えていたら次の列・行に送る
      norm(k, i, off) { let n = 0; while (off >= sz(k, i) && sz(k, i) > 0 && n++ < 500) { off -= sz(k, i); i++; } return { i, off: Math.max(0, Math.round(off)) }; },
      // (i, off) から len だけ進んだ位置
      walk(k, i, off, len) { let rest = off + len, n = 0; while (rest > sz(k, i) && n++ < 2000) { rest -= sz(k, i); i++; } return { i, off: Math.max(0, Math.round(rest)) }; },
      // (行, 列)のマスの大きさ。結合しているときは結合全体(左上のマスだけ。結合の途中のマスは null)
      box(r, c) {
        const m = merges.find((x) => r >= x.r0 && r <= x.r1 && c >= x.c0 && c <= x.c1);
        if (m && (m.r0 !== r || m.c0 !== c)) return null;
        if (m) return this.frame(r, c);
        return { w: sz('c', c), h: sz('r', r) };
      },
      // (行, 列)を左上にする結合したマスの大きさ
      frame(r, c) {
        const m = merges.find((x) => x.r0 === r && x.c0 === c); if (!m) return null;
        let w = 0, h = 0; for (let i = m.c0; i <= m.c1; i++) w += sz('c', i); for (let i = m.r0; i <= m.r1; i++) h += sz('r', i);
        return { w, h };
      },
    };
  }

  async function insertImages(zip, sheetPath, doc, placed, opts, prog, cfg) {
    // ---- 画像の差し込み ----
    const sheetRelsPath = sheetPath.replace(/worksheets\//, 'worksheets/_rels/') + '.rels';
    let sheetRels = zip.file(sheetRelsPath) ? await zip.file(sheetRelsPath).async('string') : null;
    let drawingPath = null;
    if (sheetRels) {
      const m = /<Relationship\b[^>]*Type="[^"]*\/drawing"[^>]*>/.exec(sheetRels);
      if (m) drawingPath = 'xl/' + /Target="([^"]+)"/.exec(m[0])[1].replace(/^\.\.\//, '');
    }
    if (!drawingPath) {
      // 白紙の様式など、写真の図形がまだないとき:新しく作る
      let n = 1; while (zip.file('xl/drawings/drawing' + n + '.xml')) n++;
      drawingPath = 'xl/drawings/drawing' + n + '.xml';
      zip.file(drawingPath, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"></xdr:wsDr>');
      if (!sheetRels) sheetRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
      let rid = 1; while (sheetRels.indexOf('Id="rIdD' + rid + '"') >= 0) rid++;
      sheetRels = sheetRels.replace('</Relationships>', '<Relationship Id="rIdD' + rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + n + '.xml"/></Relationships>');
      zip.file(sheetRelsPath, sheetRels);
      const tag = '<drawing r:id="rIdD' + rid + '"/>';
      const after = /<(legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b/.exec(doc.tail);
      doc.tail = after ? doc.tail.slice(0, after.index) + tag + doc.tail.slice(after.index) : doc.tail.replace('</worksheet>', tag + '</worksheet>');
      if (!/xmlns:r=/.test(doc.head)) doc.head = doc.head.replace('<worksheet', '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"');
      let ct0 = await zip.file('[Content_Types].xml').async('string');
      if (ct0.indexOf('/' + drawingPath + '"') < 0) ct0 = ct0.replace('</Types>', '<Override PartName="/' + drawingPath + '" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>');
      zip.file('[Content_Types].xml', ct0);
    }
    const drRelsPath = drawingPath.replace(/drawings\//, 'drawings/_rels/') + '.rels';
    let drawing = await zip.file(drawingPath).async('string');
    let drRels = zip.file(drRelsPath) ? await zip.file(drRelsPath).async('string') : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';

    // 既存の写真(pic)を消す。他の図形は残す
    const removedImgs = new Set();
    drawing = drawing.replace(/<xdr:(twoCellAnchor|oneCellAnchor|absoluteAnchor)\b[^>]*>[\s\S]*?<\/xdr:\1>/g, (a) => {
      if (/<xdr:pic>/.test(a) && (!cfg.keepPic || !cfg.keepPic(a))) { const e = /r:embed="([^"]+)"/.exec(a); if (e) removedImgs.add(e[1]); return ''; }
      return a;
    });
    const oldTargets = [];
    drRels = drRels.replace(/<Relationship\b[^>]*\/>/g, (r) => {
      const id = /Id="([^"]+)"/.exec(r)[1];
      if (removedImgs.has(id)) { oldTargets.push('xl/' + /Target="([^"]+)"/.exec(r)[1].replace(/^\.\.\//, '')); return ''; }
      return r;
    });
    // 他から参照されていない古い画像はファイルからも消す
    const allRels = await Promise.all(Object.keys(zip.files).filter((n) => /\.rels$/.test(n) && n !== drRelsPath).map((n) => zip.file(n).async('string')));
    const stillUsed = new Set();
    allRels.concat([drRels]).forEach((x) => (x.match(/Target="[^"]*media\/[^"]+"/g) || []).forEach((t) => stillUsed.add(t.replace(/.*media\//, '').replace(/"$/, ''))));
    oldTargets.forEach((t) => { if (!stillUsed.has(t.replace(/.*media\//, ''))) zip.remove(t); });

    let maxId = 0;
    (drRels.match(/Id="rId(\d+)"/g) || []).forEach((x) => { maxId = Math.max(maxId, parseInt(x.replace(/\D/g, ''), 10)); });
    let shapeId = 0;
    (drawing.match(/<xdr:cNvPr id="(\d+)"/g) || []).forEach((x) => { shapeId = Math.max(shapeId, parseInt(x.replace(/\D/g, ''), 10)); });

    const BOX_W = cfg.boxW, BOX_H = cfg.boxH;
    const geo = sheetGeo(doc);
    let anchors = '', newRels = '', missing = [], cannot = [], k = 0;
    const exts = new Set();
    for (const p of placed) {
      k++;
      if (k % 5 === 0) prog('写真を差し込み中… ' + k + ' / ' + placed.length);
      if (/^9999/.test(p.slot.id)) {
        // 損傷なし用のダミーIDでも、写真があれば入れる
      }
      let u8 = p.slot.photo ? await opts.getPhoto(p.slot.photo) : (p.slot.bytes || await opts.getPhoto(p.slot.id));
      if (!u8) { missing.push(p.slot.id); continue; }
      // 写真の黒塗り(「写真の黒塗り」ページで塗ったもの。設定で元の写真にもできる)
      // 写真の明るさ・コントラスト(損傷入力の ☀ で変えたもの)
      if (typeof window !== 'undefined' && window.__adjBytes) u8 = await window.__adjBytes(u8, [p.slot.photo, p.slot.src, p.slot.id, p.slot.uid]);
      if (typeof window !== 'undefined' && window.__maskBytes && !opts.noMask) u8 = await window.__maskBytes(u8, [p.slot.photo, p.slot.src, p.slot.id, p.slot.uid]);
      const sz = imageSize(u8);
      if (!sz) { cannot.push(p.slot.id); continue; }
      let w = sz.w, h = sz.h;
      if (sz.orient >= 5 && sz.orient <= 8) { const t = w; w = h; h = t; }
      // 写真の枠(結合したマス)からはみ出さない大きさにする(列の幅・行の高さから計算)
      const fr = geo.frame(p.row0, p.col0);
      let bw = p.boxW || BOX_W, bh = p.boxH || BOX_H;
      if (fr) {
        const ox = (p.colOff != null ? p.colOff : cfg.colOff) || 0, oy = (p.rowOff != null ? p.rowOff : cfg.rowOff) || 0;
        bw = Math.min(bw, Math.max(0, fr.w - ox - EMU_MARGIN)); bh = Math.min(bh, Math.max(0, fr.h - oy - EMU_MARGIN));
      }
      let scale = Math.min(bw / w, bh / h);
      if (p.maxEmuPerPx || cfg.maxEmuPerPx) scale = Math.min(scale, p.maxEmuPerPx || cfg.maxEmuPerPx);   // 画素の少ない(粗い)絵を、枠いっぱいまで引きのばさない
      const cx = Math.round(w * scale), cy = Math.round(h * scale);
      // 枠の真ん中に置く(cfg.center のとき)。ずれ幅が列・行をまたぐときは、次の列・行に送る
      let col0 = p.col0, row0 = p.row0, offX = 0, offY = 0;
      if (cfg.center) { offX = Math.round((bw - cx) / 2); offY = Math.round((bh - cy) / 2); }
      maxId++; shapeId++;
      const ext = sz.ext === 'png' ? 'png' : 'jpeg';
      exts.add(ext);
      const media = 'xl/media/kensa_' + (opts.mediaTag || '') + (cfg.mediaTag || '') + k + '.' + (ext === 'png' ? 'png' : 'jpg');
      zip.file(media, u8);
      newRels += '<Relationship Id="rId' + maxId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/' + media.split('/').pop() + '"/>';
      let colOff = (p.colOff != null ? p.colOff : cfg.colOff) + offX, rowOff = (p.rowOff != null ? p.rowOff : cfg.rowOff) + offY;
      if (cfg.colEMU) { col0 += Math.floor(colOff / cfg.colEMU); colOff = colOff % cfg.colEMU; }
      if (cfg.rowEMU) { row0 += Math.floor(rowOff / cfg.rowEMU); rowOff = rowOff % cfg.rowEMU; }
      // 「セルに合わせて移動やサイズ変更をする」(twoCellAnchor editAs="twoCell"):列の幅が変わっても枠の中に収まる
      const fromC = geo.norm('c', col0, colOff), fromR = geo.norm('r', row0, rowOff);
      const toC = geo.walk('c', fromC.i, fromC.off, cx), toR = geo.walk('r', fromR.i, fromR.off, cy);
      // 図(損傷図・要素番号図など)は oneCellAnchor:大きさを cx×cy でそのまま指定する。
      //   twoCellAnchor は「左上のマス〜右下のマス」で大きさが決まるため、列の幅・行の高さの読み取りが
      //   わずかにずれると、そのぶん図が横(縦)に伸び縮みしてしまう
      const oneCell = cfg.anchor === 'one';
      anchors += (oneCell
        ? '<xdr:oneCellAnchor><xdr:from><xdr:col>' + fromC.i + '</xdr:col><xdr:colOff>' + fromC.off + '</xdr:colOff><xdr:row>' + fromR.i + '</xdr:row><xdr:rowOff>' + fromR.off + '</xdr:rowOff></xdr:from>' +
          '<xdr:ext cx="' + cx + '" cy="' + cy + '"/>'
        : '<xdr:twoCellAnchor editAs="twoCell"><xdr:from><xdr:col>' + fromC.i + '</xdr:col><xdr:colOff>' + fromC.off + '</xdr:colOff><xdr:row>' + fromR.i + '</xdr:row><xdr:rowOff>' + fromR.off + '</xdr:rowOff></xdr:from>' +
          '<xdr:to><xdr:col>' + toC.i + '</xdr:col><xdr:colOff>' + toC.off + '</xdr:colOff><xdr:row>' + toR.i + '</xdr:row><xdr:rowOff>' + toR.off + '</xdr:rowOff></xdr:to>') + '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + shapeId + '" name="' + cfg.picName + ' ' + xmlEsc(p.slot.id) + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
        '<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId' + maxId + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
        '<xdr:spPr><a:xfrm' + rot(sz.orient) + '><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/>' + (oneCell ? '</xdr:oneCellAnchor>' : '</xdr:twoCellAnchor>');
    }
    function rot(o) {   // EXIFで横倒しの写真は回して表示
      if (o === 6) return ' rot="5400000"';
      if (o === 8) return ' rot="16200000"';
      if (o === 3) return ' rot="10800000"';
      return '';
    }
    if (!/xmlns:a=/.test(drawing.slice(0, 600))) drawing = drawing.replace('<xdr:wsDr', '<xdr:wsDr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"');
    drawing = drawing.replace('</xdr:wsDr>', anchors + '</xdr:wsDr>');
    drRels = drRels.replace('</Relationships>', newRels + '</Relationships>');
    zip.file(drawingPath, drawing);
    zip.file(drRelsPath, drRels);
    return { missing, cannot, exts };
  }

  // ---- データ記録その1(現地状況写真):8行(写真6枚=横3枚×2段)ごとのページ ----
  async function fillGeneral(zip, sst, p1, opts, report, prog, skipHeader) {
    prog('現地状況写真を書き込み中…');
    const d = new SheetDoc(await readXml(zip, p1));
    if (opts.basic && !skipHeader) { writeHeader(d, sst, opts.basic); if (typeof SONO1 !== 'undefined') SONO1.write(d, sst, opts.basic.s1, opts.basic); }
    // 出力先ごとに「出す・出さない」を選べる(現地状況写真の out.insp / out.data)。写真番号も出力先ごとの番号
    const ok = skipHeader ? 'insp' : 'data';
    const photos = (opts.genPhotos || []).filter((g) => !g.skip && !(g.out && g.out[ok] === false)).map((g) => { const n = skipHeader ? g.noInsp : g.noData; return n ? Object.assign({}, g, { no: n }) : g; });
    const FIRST = 10, PAGE = 8;
    let last = Math.max(...d.order);
    const nBlocks = () => Math.max(0, Math.floor((last - FIRST + 1) / PAGE));
    if (nBlocks() < 1) throw new Error('その１の現地状況写真の枠(10〜17行目)が見つかりません。');
    const need = Math.ceil(photos.length / 6);
    if (need > nBlocks()) { addPages(d, need - nBlocks(), PAGE, true); last = Math.max(...d.order); report.s1.addedPages = true; }
    const COLS = [{ no: 'H', span: 'R', img: 5 }, { no: 'AD', span: 'AN', img: 27 }, { no: 'AZ', span: 'BJ', img: 49 }];
    const placed = [];
    for (let b = 0; b < nBlocks(); b++) {
      for (let line = 0; line < 2; line++) {
        const r0 = FIRST + b * PAGE + line * 4;
        COLS.forEach((c, ci) => {
          const g = photos[b * 6 + line * 3 + ci];
          d.set(r0, c.no, g ? (g.no || null) : null);
          d.set(r0, c.span, g ? (g.span || null) : null);
          d.set(r0 + 1, c.no, g ? (g.memo || null) : null);
          if (g && g.photo) placed.push({ slot: { photo: g.photo, id: g.name || g.photo.replace(/^rel:.*\//, '') }, row0: r0 + 2, col0: c.img });
        });
      }
    }
    // 写真の図形のうち、写真の枠の場所(10行目より下)のものだけを入れ替える(上の方にある図形はそのまま)
    const ins = await insertImages(zip, p1, d, placed, opts, prog, { boxW: 2696633, boxH: 2022475, colOff: 109008, rowOff: 31750, picName: '現地状況写真', mediaTag: 'g',
      keepPic: (a) => { const m = /<xdr:from><xdr:col>\d+<\/xdr:col><xdr:colOff>-?\d+<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row>/.exec(a); return m ? +m[1] < FIRST - 1 : true; } });
    zip.file(p1, d.toXML());
    report.s1 = Object.assign(report.s1, { photos: photos.length, images: placed.length - ins.missing.length - ins.cannot.length, missing: ins.missing, cannot: ins.cannot });
    return ins.exts;
  }

  // ---- データの収集・記録の方法(データ記録その2・点検記録その7):見出しの行から列を探して、1行に1部材 ----
  async function fillSono2(zip, sst, p2, opts, report, skipHeader) {
    if (!p2 || typeof KARTE === 'undefined' || !opts.elements) return;
    const d = new SheetDoc(await readXml(zip, p2));
    if (opts.basic && !skipHeader) writeHeader(d, sst, opts.basic);
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    let hr = 0; const cols = {};
    for (let r = 8; r <= 14 && !hr; r++) {
      const row = d.rows.get(r); if (!row) continue;
      for (const c of row.cells.keys()) {
        const t = nk(d.get(r, c, sst));
        if (t === '部材名') { hr = r; cols.name = c; }
      }
      if (hr) for (const c of row.cells.keys()) {
        const t = nk(d.get(r, c, sst));
        if (t === '部材番号') cols.no = c; else if (t === '要素番号') cols.el = c; else if (t === '点検方法') cols.method = c; else if (/^機器等/.test(t)) cols.note = c;
      }
    }
    if (!hr) { report.warn.push('「データの収集・記録の方法」のシートで、見出し(部材名)の行が見つかりませんでした。'); return; }
    // 「部材名」の右の見出しが空欄(点検記録様式その7)のときは「要素番号」と書き、そこに要素番号を入れる
    if (!cols.el && !cols.no) {
      const mm = new RegExp('<mergeCell ref="' + cols.name + hr + ':([A-Z]+)\\d+"').exec(d.tail);
      const nx = colName(colNum(mm ? mm[1] : cols.name) + 1);
      if (!nk(d.get(hr, nx, sst))) { d.set(hr, nx, '要素番号'); cols.el = nx; }
    }
    const rows = KARTE.sono2Rows(opts.elements.list, opts.visNote || {}, !(opts.basic && opts.basic.s2Full), !(opts.basic && opts.basic.visSym === false));
    let last = hr + 1;
    for (let r = hr + 1; r <= hr + 40; r++) { if (/近接目視以外|記載する/.test(d.get(r, cols.name, sst) || '')) break; if (d.rows.get(r)) last = r; }
    const cap = last - hr;
    for (let i = 0; i < cap; i++) {
      const v = rows[i] || [];
      d.set(hr + 1 + i, cols.name, v[0] || null);
      if (cols.no) d.set(hr + 1 + i, cols.no, v[1] || null);
      if (cols.el) d.set(hr + 1 + i, cols.el, v[2] || null);
      if (cols.method) d.set(hr + 1 + i, cols.method, v[3] || null);
      if (cols.note) d.set(hr + 1 + i, cols.note, v[4] || null);
    }
    // 特記事項の欄:様式によって行ごとに文字の大きさが違う(9pt と 8pt)ので、最初の行の大きさにそろえ、改行が出るように折り返す
    if (cols.note) { const sz0 = d.fontSz(hr + 1, cols.note); for (let i = 0; i < Math.min(rows.length, cap); i++) d.restyle(hr + 1 + i, cols.note, sz0 ? { sz: sz0, wrap: true } : { wrap: true }); }
    if (rows.length > cap) report.warn.push('データの収集・記録の方法の行が足りないため、' + (rows.length - cap) + ' 部材分を書き込めませんでした。');
    report.s2 = (report.s2 || 0) + Math.min(rows.length, cap);
    zip.file(p2, d.toXML());
  }

  // ---- データ記録その3-1(損傷図):22行(1ページ)に1枚、視点ごとの損傷図の画像 ----
  async function fillSono31(zip, sst, p31, images, label, opts, report, prog) {
    if (!p31 || !images || !images.length) return [];
    prog('その３-１(損傷図)を書き込み中…');
    const d = new SheetDoc(await readXml(zip, p31));
    if (opts.basic) writeHeader(d, sst, opts.basic);
    // 径間番号
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const r2 = d.rows.get(2);
    if (r2 && label) for (const c of r2.cells.keys()) if (nk(d.get(2, c, sst)) === '径間番号') { d.set(2, colName(colNum(c) + 5), String(label)); break; }
    const FIRST = 10, PAGE = 22;
    let last = Math.max(...d.order);
    const nb = () => Math.max(1, Math.floor((last - FIRST + 1) / PAGE));
    if (images.length > nb()) { addPages(d, images.length - nb(), PAGE, true); last = Math.max(...d.order); }
    // 枠(D〜BQ列、22行)の内側に少し余白をとって、真ん中に置く(枠の線にかからないように)
    const placed = images.map((im, i) => ({ slot: { bytes: im, id: '損傷図' + (i + 1) }, row0: FIRST - 1 + i * PAGE, col0: 3 }));
    // 枠 D10:BQ31 = 幅 66列 × 17px(列幅 2.125 = 17px ÷ 8。1列 161925EMU)= 10,687,050、高さ 22.35pt×21行+23.25pt = 6,256,020。
    //   前は1列を15pxと見ていたので、図が枠より1割以上小さく、右に余白が残っていた。
    //   余白があると「もっと大きく」と言われるので、枠の線にかからないぎりぎり(まわり約1.2%)まで大きく置く
    const ins = await insertImages(zip, p31, d, placed, opts, prog, { anchor: 'one', boxW: 10440000, boxH: 6100000, colOff: 123525, rowOff: 78000, center: true, colEMU: 161925, rowEMU: 283845, picName: '損傷図', mediaTag: 'd' + String(label || '').replace(/[^0-9A-Za-z]/g, ''),
      keepPic: (a) => { const m = /<xdr:from><xdr:col>\d+<\/xdr:col><xdr:colOff>-?\d+<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row>/.exec(a); return m ? +m[1] < FIRST - 1 : true; } });
    zip.file(p31, d.toXML());
    report.s31 = (report.s31 || 0) + placed.length - ins.missing.length - ins.cannot.length;
    return ins.exts;
  }


  // ---- 答え合わせ:書き込んだシート(その３-３・その３-４)を読み直して、損傷図の旗揚げと食い違いがないか確かめる ----
  // 書いた処理とは別に、できあがったシートの中身だけを見て比べる
  async function verifyWorkbook(zip, opts) {
    const out = { s33ok: 0, s33bad: [], s33extra: [], s34ok: 0, s34bad: [], sheets33: 0, sheets34: 0 };
    const sh = await locateSheets(zip);
    const sstFile = zip.file('xl/sharedStrings.xml');
    const sst = readSST(sstFile ? await readXml(zip, 'xl/sharedStrings.xml') : '');
    const G = { a: 1, b: 2, c: 3, d: 4, e: 5 };
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const spanList = (opts.spans && opts.spans.length > 1) ? opts.spans.map((sp) => ({ label: sp.label, rows: sp.analysis.rows })) : [{ label: null, rows: opts.analysis.rows }];
    const names = Object.keys(sh);
    const pick = (base, label) => {
      const want = nk(base).replace(/[-－]/g, '');
      return names.filter((n) => { const m = nk(n).replace(/[-－]/g, ''); return m.indexOf(want) === 0 && (label == null || m.endsWith('径間' + nk(label))); }).map((n) => sh[n]);
    };
    for (const sp of spanList) {
      // 損傷図の旗揚げ:要素・損傷ごとの一番悪い程度
      const truth = new Map();
      sp.rows.forEach((r) => {
        if (!r.symbol || !/^\d{4}$/.test(String(r.element || '')) || r.dmgName === 'NON' || !G[r.now]) return;
        const k = r.symbol + '|' + r.element + '|' + normDmg(r.dmgName);
        if (!truth.has(k) || G[r.now] > G[truth.get(k)]) truth.set(k, r.now);
      });
      // その３-３を読む
      const p33 = pick('その3-3', sp.label)[0];
      if (!p33) continue;
      out.sheets33++;
      const d = new SheetDoc(await readXml(zip, p33));
      const got = new Map();
      d.order.forEach((r) => {
        if (r < 12) return;
        const sym = nk(d.get(r, 'R', sst)), el = nk(d.get(r, 'V', sst)), dmg = d.get(r, 'BA', sst), g = nk(d.get(r, 'AA', sst));
        if (!sym || !/^\d{4}$/.test(el) || !dmg) return;
        const k = sym + '|' + el + '|' + normDmg(dmg);
        if (!got.has(k) || (G[g] || 0) > (G[got.get(k)] || 0)) got.set(k, g);
      });
      const tag = sp.label != null ? '径間' + sp.label + ' ' : '';
      truth.forEach((g, k) => {
        const [sym, el, dmg] = k.split('|');
        if (!got.has(k)) out.s33bad.push(tag + sym + el + ' ' + dmg + '-' + g + ':その３-３に行がありません(部材の材料では使わない損傷のときは行を作りません。「部材材料」で材料を確かめてください)');
        else if (got.get(k) !== g) out.s33bad.push(tag + sym + el + ' ' + dmg + ':損傷図は ' + g + '、その３-３は ' + (got.get(k) || '空欄'));
        else out.s33ok++;
      });
      got.forEach((g, k) => { if (G[g] >= 2 && !truth.has(k)) { const [sym, el, dmg] = k.split('|'); out.s33extra.push(tag + sym + el + ' ' + dmg + '-' + g); } });
      // その３-４:部材ごとに、その３-３の損傷の種類ごとの一番悪い程度と同じか
      const p34 = pick('その3-4', sp.label)[0];
      if (!p34) continue;
      out.sheets34++;
      const want = new Map();
      got.forEach((g, k) => {
        if (!(G[g] >= 2)) return;
        const [sym, el, dmg] = k.split('|'), mk = sym + '|' + nk(memberNo34(sym, el));
        const m = want.get(mk) || new Map(); want.set(mk, m);
        if (!m.has(dmg) || G[g] > G[m.get(dmg)]) m.set(dmg, g);
      });
      const d4 = new SheetDoc(await readXml(zip, p34));
      const have = new Map(); let curKey = null;
      d4.order.forEach((r) => {
        if (r < 12) return;
        const sym = nk(d4.get(r, 'O', sst)), no = nk(d4.get(r, 'R', sst));
        if (sym) curKey = sym + '|' + no;
        if (!curKey) return;
        const m = have.get(curKey) || new Map(); have.set(curKey, m);
        [['V', 'AA'], ['AB', 'AG'], ['AH', 'AM'], ['AN', 'AS']].forEach(([a, b]) => { const n = d4.get(r, a, sst), g = nk(d4.get(r, b, sst)); if (n && G[g] >= 2) m.set(normDmg(n), g); });
      });
      want.forEach((m, mk) => {
        const h = have.get(mk) || new Map(), [sym, no] = mk.split('|');
        m.forEach((g, dmg) => {
          if (h.get(dmg) === g) out.s34ok++;
          else out.s34bad.push(tag + sym + no + ' ' + dmg + ':その３-３では ' + g + '、その３-４は ' + (h.get(dmg) || 'なし'));
        });
        h.forEach((g, dmg) => { if (!m.has(dmg)) out.s34bad.push(tag + sym + no + ' ' + dmg + '-' + g + ':その３-４にあるが、その３-３にはありません'); });
      });
      have.forEach((h, mk) => { if (!want.has(mk) && h.size) { const [sym, no] = mk.split('|'); h.forEach((g, dmg) => out.s34bad.push(tag + sym + no + ' ' + dmg + '-' + g + ':その３-４にあるが、その３-３にはありません')); } });
    }
    return out;
  }

  async function exportWorkbook(opts) {
    const JSZipC = (typeof JSZip !== 'undefined') ? JSZip : require('jszip');
    const zip = await JSZipC.loadAsync(opts.templateBuf);
    curSB = zip.file('xl/styles.xml') ? new StyleBook(await readXml(zip, 'xl/styles.xml')) : null; fitLog = []; fitOn = opts.fitText !== false;
    const sheets = await locateSheets(zip);
    let p33 = findSheet(sheets, 'その3-3'), p32 = findSheet(sheets, 'その3-2');
    if (!p33 || !p32) throw new Error('様式ファイルに「その３-２」「その３-３」のシートが見つかりません。データ記録様式のファイルを選んでください。');
    const sstFile = zip.file('xl/sharedStrings.xml');
    const sst = readSST(sstFile ? await readXml(zip, 'xl/sharedStrings.xml') : '');
    const report = { warn: [], s33: {}, s32: {}, s1: null };
    const prog = opts.onProgress || (() => {});

    let exts = new Set(), slots = [];
    const spans = (opts.spans && opts.spans.length > 1) ? opts.spans : null;
    if (!spans) {
      const r = await fillPair(zip, sst, p33, p32, opts, report, prog);
      exts = r.exts; slots = r.slots;
      const p34 = findSheet(sheets, 'その3-4');
      if (p34 && opts.elements) { prog('その３-４を書き込み中…'); const d = new SheetDoc(await readXml(zip, p34)); report.s34 = fill34(d, opts, sst); if (opts.basic) writeHeader(d, sst, opts.basic); zip.file(p34, d.toXML()); }
      await fillSono2(zip, sst, findSheet(sheets, 'その2'), opts, report);
      const dr = opts.drawings ? (opts.drawings['*'] || Object.values(opts.drawings)[0]) : null;
      if (!findSheet(sheets, 'その3-1')) report.warn.push('損傷図を貼れませんでした:様式ファイルに「その３-１」のシートがありません');
      else if (!dr || !dr.length) report.warn.push('損傷図を貼れませんでした:' + (opts.drawingsError || '損傷図の画像ができていません'));
      (await fillSono31(zip, sst, findSheet(sheets, 'その3-1'), dr, opts.spanLabel || '', opts, report, prog)).forEach((x) => exts.add(x));
    } else {
      // 径間ごとにシートを分ける:元のシートを写して「その３-２_径間1-1」のように名前を付ける
      prog('径間ごとのシートを作成中…');
      const n33 = Object.keys(sheets).find((k) => sheets[k] === p33), n32 = Object.keys(sheets).find((k) => sheets[k] === p32);
      const nameOf = async (path) => {
        const wb = await readXml(zip, 'xl/workbook.xml');
        const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
        const rid = ((rels.match(/<Relationship\b[^>]*>/g) || []).find((r) => path.endsWith(/Target="([^"]+)"/.exec(r)[1].replace(/^\/?xl\//, ''))) || '');
        const id = (/Id="([^"]+)"/.exec(rid) || [])[1];
        const tag = (wb.match(/<sheet\b[^>]*>/g) || []).find((t) => t.indexOf('r:id="' + id + '"') >= 0);
        return tag ? /name="([^"]+)"/.exec(tag)[1] : null;
      };
      const p2 = findSheet(sheets, 'その2'), p31 = opts.drawings ? findSheet(sheets, 'その3-1') : null, p34 = findSheet(sheets, 'その3-4');
      const base33 = await nameOf(p33), base32 = await nameOf(p32), base2 = p2 ? await nameOf(p2) : null, base31 = p31 ? await nameOf(p31) : null, base34 = p34 ? await nameOf(p34) : null;
      const lab = (sp) => '_径間' + sp.label;
      for (let i = spans.length - 1; i >= 1; i--) {
        await dupSheet(zip, p32, base32 + lab(spans[i]));
        await dupSheet(zip, p33, base33 + lab(spans[i]));
        if (base2) await dupSheet(zip, p2, base2 + lab(spans[i]));
        if (base31) await dupSheet(zip, p31, base31 + lab(spans[i]));
        if (base34) await dupSheet(zip, p34, base34 + lab(spans[i]));
      }
      if (base34) await renameSheet(zip, base34, base34 + lab(spans[0]));
      if (base2) await renameSheet(zip, base2, base2 + lab(spans[0]));
      if (base31) await renameSheet(zip, base31, base31 + lab(spans[0]));
      await renameSheet(zip, base32, base32 + lab(spans[0]));
      await renameSheet(zip, base33, base33 + lab(spans[0]));
      const sh = await locateSheets(zip);
      report.spans = [];
      let nextNo = 1, nextHealth = null;
      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i];
        const q33 = findSheet(sh, base33 + lab(sp)), q32 = findSheet(sh, base32 + lab(sp));
        const rep = { warn: [], s33: {}, s32: {} };
        const o = Object.assign({}, opts, { analysis: sp.analysis, elements: sp.elements, prev: sp.prev || null, prevPh: sp.prevPh || null, mediaTag: 's' + (i + 1) + '_', noStart: nextNo, healthNext: nextHealth });
        const r = await fillPair(zip, sst, q33, q32, o, rep, (m) => prog('径間' + sp.label + ': ' + m));
        if (base2) await fillSono2(zip, sst, findSheet(sh, base2 + lab(sp)), Object.assign({}, o, { visNote: sp.visNote || {} }), report);
        // 写したシートは元の「1」のままなので、その２・その３-２・その３-３の径間番号もこの径間にする
        for (const q of [q33, q32, base2 ? findSheet(sh, base2 + lab(sp)) : null]) if (q) await setSpanNo(zip, q, sp.label, sst);
        if (base34) { const q34 = findSheet(sh, base34 + lab(sp)); if (q34) { const d = new SheetDoc(await readXml(zip, q34)); report.s34 = (report.s34 || 0) + fill34(d, o, sst); if (opts.basic) writeHeader(d, sst, opts.basic); await (async () => zip.file(q34, d.toXML()))(); await setSpanNo(zip, q34, sp.label, sst); } }
        if (!base31) { if (i === 0) report.warn.push('損傷図を貼れませんでした:' + (opts.drawings ? '様式ファイルに「その３-１」のシートがありません' : (opts.drawingsError || '損傷図の画像ができていません'))); }
        else if (!(opts.drawings[sp.label] || []).length) report.warn.push('径間' + sp.label + ' の損傷図を貼れませんでした(できた損傷図: ' + (Object.keys(opts.drawings).map((k) => k === '*' ? '径間なし' : '径間' + k).join('・') || 'なし') + ')');
        if (base31) (await fillSono31(zip, sst, findSheet(sh, base31 + lab(sp)), opts.drawings[sp.label], sp.label, o, report, (m) => prog('径間' + sp.label + ': ' + m))).forEach((x) => exts.add(x));
        r.exts.forEach((x) => exts.add(x));
        slots = slots.concat(r.slots);
        if (r.slots.maxNo != null) nextNo = r.slots.maxNo + 1;
        if (opts.basic && opts.basic.healthSpan) nextHealth = (i + 2) * 1000 + 1;   // 健全写真を径間ごとの番号に(2径間 2001〜)
        else if (r.slots.healthMax != null) nextHealth = r.slots.healthMax + 1;
        rep.label = sp.label;
        report.spans.push(rep);
      }
      // 画面に出す集計
      const S = report.spans;
      report.s33 = { rebuilt: true, rows: S.reduce((a, x) => a + (x.s33.rows || 0), 0), damaged: S.reduce((a, x) => a + (x.s33.damaged || 0), 0), notPlaced: [].concat(...S.map((x) => (x.s33.notPlaced || []).map((y) => Object.assign({ span: x.label }, y)))) };
      report.s32 = { addedPages: S.some((x) => x.s32.addedPages), prevPhotos: S.reduce((a, x) => a + (x.s32.prevPhotos || 0), 0), slots: S.reduce((a, x) => a + (x.s32.slots || 0), 0), placed: S.reduce((a, x) => a + (x.s32.placed || 0), 0), images: S.reduce((a, x) => a + (x.s32.images || 0), 0), missing: [].concat(...S.map((x) => x.s32.missing || [])), cannot: [].concat(...S.map((x) => x.s32.cannot || [])) };
      S.forEach((x) => x.warn.forEach((w) => { if (report.warn.indexOf(w) < 0) report.warn.push(w); }));
    }

    // データ記録その1(現地状況写真)
    if (opts.genPhotos && opts.genPhotos.length) {
      const p1 = findSheet(await locateSheets(zip), 'その1');
      if (!p1) report.warn.push('様式ファイルに「その１」のシートがないため、現地状況写真は出力していません。');
      else { report.s1 = {}; (await fillGeneral(zip, sst, p1, opts, report, prog)).forEach((x) => exts.add(x)); }
    }

    // 洗掘(その4-1・その4-2)
    if (opts.senkutsu && typeof SENK !== 'undefined') { try { (await SENK.writeData(zip, sst, opts.senkutsu, opts, report, prog)).forEach((x) => exts.add(x)); } catch (e) { report.warn.push('洗掘の書き込みでエラー: ' + e.message); } }

    try { prog('答え合わせ中…'); report.verify = await verifyWorkbook(zip, opts); } catch (e) { report.verify = { error: e.message }; }
    fitReport(report);
    const fz = await finishZip(zip, exts, opts, prog);
    return { out: fz.out, report, ext: fz.ext, slots };
  }


  // ---- 点検記録様式:その１の見出し、その４(現地状況写真)、その７(状態把握の方法、径間ごと) ----
  // ---- 記入済みの点検記録様式から、橋ごとの文字と写真・図を消す ----
  // 空白の様式(refBuf)と同じ場所に同じ文字があるものは見出しとして残し、それ以外の入力は消す。
  // 式は残して計算結果だけ消す。写真・図(画像)はすべて外す(ボタンなどの図形は残す)
  async function blankInspection(zip, refBuf) {
    const JSZipC = (typeof JSZip !== 'undefined') ? JSZip : require('jszip');
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const base = (k) => nk(k).replace(/_?径間[\d-]+$/, '').replace(/^(その\d+(-\d+)?).*$/, '$1');
    const ref = await JSZipC.loadAsync(refBuf);
    const rs = await locateSheets(ref), rsf = ref.file('xl/sharedStrings.xml');
    const rsst = readSST(rsf ? await readXml(ref, 'xl/sharedStrings.xml') : '');
    const labels = {};
    for (const name of Object.keys(rs)) {
      const d = new SheetDoc(await readXml(ref, rs[name]));
      const at = new Map(), byCol = new Map();
      for (const r of d.order) for (const col of d.rows.get(r).cells.keys()) {
        const x = d.rows.get(r).cells.get(col); if (/<f[ >]/.test(x)) continue;
        const v = d.get(r, col, rsst); if (v == null || nk(v) === '') continue;
        at.set(col + r, nk(v));
        if (!byCol.has(col)) byCol.set(col, new Set()); byCol.get(col).add(nk(v));
      }
      labels[base(name)] = { at, byCol };
    }
    const INPUT = /^(A|B|C|D|有|無|-|NON|\d+(\.\d+)?|○|×)$/;
    const sheets = await locateSheets(zip), sf = zip.file('xl/sharedStrings.xml');
    const sst = readSST(sf ? await readXml(zip, 'xl/sharedStrings.xml') : '');
    let cleared = 0; const unknown = [];
    for (const name of Object.keys(sheets)) {
      const L = labels[base(name)];
      const d = new SheetDoc(await readXml(zip, sheets[name]));
      for (const r of d.order) {
        const row = d.rows.get(r);
        for (const col of [...row.cells.keys()]) {
          const x = row.cells.get(col);
          if (/<f[ >]/.test(x)) { if (/<v>/.test(x)) row.cells.set(col, x.replace(/<v>[\s\S]*?<\/v>/, '').replace(/\s+t="(str|e|n|b)"/, '')); continue; }
          const v = d.get(r, col, sst); if (v == null || nk(v) === '') continue;
          if (!L) continue;
          const n = nk(v);
          if (L.at.get(col + r) === n) continue;                                  // 同じ場所に同じ見出し
          if (r > 3 && !INPUT.test(n) && L.byCol.has(col) && L.byCol.get(col).has(n)) continue;   // ページが増えた分の見出し
          d.set(r, col, null); cleared++;
        }
      }
      if (!L) unknown.push(name);
      zip.file(sheets[name], d.toXML());
    }
    // 写真・図を外す
    for (const path of Object.keys(zip.files)) {
      if (!/^xl\/drawings\/drawing\d+\.xml$/.test(path)) continue;
      let dx = await zip.file(path).async('string');
      dx = dx.replace(/<xdr:(twoCellAnchor|oneCellAnchor|absoluteAnchor)\b[\s\S]*?<\/xdr:\1>/g, (a) => (a.indexOf('<xdr:pic>') >= 0 ? '' : a));
      zip.file(path, dx);
      // 使わなくなった画像の参照を外す
      const rp = path.replace(/drawings\//, 'drawings/_rels/') + '.rels';
      if (zip.file(rp)) {
        const used = new Set((dx.match(/r:(?:embed|id|link)="(rId\d+)"/g) || []).map((x) => x.replace(/.*"(rId\d+)"/, '$1')));
        let rx = await zip.file(rp).async('string');
        rx = rx.replace(/<Relationship\b[^>]*\bId="(rId\d+)"[^>]*\/>/g, (m, id) => (used.has(id) || !/\/image"/.test(m) ? m : ''));
        zip.file(rp, rx);
      }
    }
    // どこからも参照されない画像ファイルを消す(ファイルが大きくならないように)
    let relsAll = '';
    for (const path of Object.keys(zip.files)) if (/\.rels$/.test(path)) relsAll += await zip.file(path).async('string');
    for (const path of Object.keys(zip.files)) {
      if (!/^xl\/media\//.test(path)) continue;
      if (relsAll.indexOf('media/' + path.split('/').pop()) < 0) zip.remove(path);
    }
    return { cleared, unknown };
  }

  // その8〜10の写真・評価をまとめるときの材料(径間ごとの写真の枠・部材群・現地状況写真・損傷入力で選んだ写真・設置の有無)
  function ctx8base(opts, parts, g8) {
    const slotsBy = {}, s5By = {};
    parts.forEach((pt) => {
      slotsBy[pt.label] = (opts.photoSlots && (opts.photoSlots[pt.label] || (parts.length === 1 ? Object.values(opts.photoSlots)[0] : null))) || [];
      const s5 = opts.sono5 && (opts.sono5[pt.label] || (parts.length === 1 ? Object.values(opts.sono5)[0] : null));
      if (s5) s5By[pt.label] = s5.data;
    });
    const syms = new Set(); parts.forEach((pt) => ((pt.elements && pt.elements.list) || []).forEach((e) => syms.add(e.sym || String(e.key || '').slice(0, 2))));
    const all = [].concat(...Object.values(slotsBy)); all.forEach((x) => { if (x.key) syms.add(x.key.slice(0, 2)); });
    if (typeof DIAG !== 'undefined' && DIAG.relink8) DIAG.relink8(g8, all);
    return { slotsBy, s5By, all, gens: opts.genPhotos || [], data: (g8 && (g8.blocks || (g8.blocks = {}))) || {}, sel: (g8 && g8.sel) || {}, auto8: !!(g8 && g8.auto8 === true), noOrder8: (g8 && g8.noOrder8) || '', sort8: g8 && g8.sort8 != null ? g8.sort8 : (photoNoMode(opts.basic) === 'auto' ? 'dmg' : ''), installed: (bl) => (bl.syms ? bl.syms.some((x) => syms.has(x)) : true) };
  }
  // 様式の順の欄(径間ごとに 8-1・8-2、そのあと 9-1・9-2・10)
  function blocks8All(opts, parts, g8, s5By) {
    const out = [];
    parts.forEach((pt) => { if (s5By[pt.label]) { const bl = DIAG.blocks8(s5By[pt.label], pt.label, g8.merge !== false); ['8-1', '8-2'].forEach((pg) => bl.filter((x) => x.page === pg).forEach((x) => out.push(x))); } });
    if (typeof PED !== 'undefined' && PED.on) { const a = out.filter((x) => x.page === '8-1'), b = out.filter((x) => x.page === '8-2'); out.length = 0; a.concat(b).forEach((x) => out.push(x)); }
    DIAG.BRIDGE8.forEach((x) => out.push(x));
    return out;
  }
  function deriveFor(opts, parts) {
    const g8 = (opts.diag && opts.diag.g8) || {}, ctx = ctx8base(opts, parts, g8), blocks = blocks8All(opts, parts, g8, ctx.s5By);
    blocks.forEach((bl) => { const b = ctx.data[bl.key] || (ctx.data[bl.key] = {}); DIAG.def8(bl, b, ctx.installed(bl)); });
    const b = opts.basic || {}, s1 = b.s1 || {}, pd = opts.prev && opts.prev.date ? opts.prev.date : parseYmd(b.datePrev), now = parseYmd(b.dateNow);
    const third = opts.third && opts.third.photos && opts.third.photos.length ? '第三者被害の可能性がある箇所がある(第三者被害予防措置の実施記録を参照)。' : '';
    return DIAG.derive8(opts.diag, blocks, ctx, { openYear: s1.openYear, superType: s1.superType, prevY: pd && pd.y, prevM: pd && pd.m, yearNow: now ? now.y : null, prevHealth: opts.prevHealth || '', third });
  }
  // 診断の入力で空いているところだけ、その8〜10から作ったもので埋める(手で入れたものはそのまま)
  function mergeDerived(d, v) {
    const o = JSON.parse(JSON.stringify(d || {}));
    const fill = (dst, src, keys) => keys.forEach((k) => { if ((dst[k] == null || dst[k] === '') && src[k] != null && src[k] !== '') dst[k] = src[k]; });
    o.sys = o.sys || {}; Object.keys(v.sys || {}).forEach((k) => { o.sys[k] = o.sys[k] || {}; fill(o.sys[k], v.sys[k], ['live', 'quake', 'flood', 'event', 'aid']); });
    o.comp = o.comp || {}; Object.keys(v.comp || {}).forEach((k) => { const c = o.comp[k] = o.comp[k] || {}; fill(c, v.comp[k], ['live', 'quake', 'flood', 'other']); c.photo = c.photo || {}; fill(c.photo, v.comp[k].photo || {}, ['live', 'quake', 'flood', 'other']); });
    fill(o, v, ['E', 'M', 'S1', 'S2', 'summary', 'finding']);
    if (!(o.others || []).some((x) => x && (x.need || x.dmg))) o.others = v.others || [];
    return o;
  }
  async function exportInspection(opts) {
    const JSZipC = (typeof JSZip !== 'undefined') ? JSZip : require('jszip');
    const zip = await JSZipC.loadAsync(opts.templateBuf);
    curSB = zip.file('xl/styles.xml') ? new StyleBook(await readXml(zip, 'xl/styles.xml')) : null; fitLog = []; fitOn = opts.fitText !== false;
    if (opts.blankRef) {
      (opts.onProgress || (() => {}))('点検記録様式の記入済みの文字・写真を消しています…');
      const bl = await blankInspection(zip, opts.blankRef);
      opts._blank = bl;
    }
    let sheets = await locateSheets(zip);
    // 記入しないページ(opts.inspPages:{ '5': false } など)。書き込む前の様式を覚えておき、最後に戻す(空の様式のまま残る)
    const pgOf = (name) => { const m = /^その(\d+)/.exec(String(name).normalize('NFKC').replace(/[\s　]/g, '')); return m ? m[1] : null; };
    const offPg = opts.inspPages ? Object.keys(opts.inspPages).filter((k) => opts.inspPages[k] === false) : [];
    const relsOf = (path) => path.replace(/([^/]+)$/, '_rels/$1.rels');
    const baseNm = (name) => String(name).normalize('NFKC').replace(/[\s　]/g, '').replace(/_.*$/, '');
    const rd = async (path) => (zip.file(path) ? zip.file(path).async('string') : null);
    const snapPg = {};
    for (const [name, path] of Object.entries(sheets)) {
      const pg = pgOf(name); if (!pg || offPg.indexOf(pg) < 0) continue;
      const one = { path, xml: await rd(path), rels: await rd(relsOf(path)), parts: {} };
      // 図(drawing)も書き込みで変わるので覚えておく
      (one.rels || '').replace(/Target="([^"]+)"/g, (m, t) => { const full = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\.\//, ''); if (/drawings\//.test(full)) one.parts[full] = null; return m; });
      for (const dp of Object.keys(one.parts)) one.parts[dp] = { xml: await rd(dp), rels: await rd(relsOf(dp)) };
      snapPg['p:' + path] = one; if (!snapPg['n:' + baseNm(name)]) snapPg['n:' + baseNm(name)] = one;
    }
    const sstFile = zip.file('xl/sharedStrings.xml');
    const sst = readSST(sstFile ? await readXml(zip, 'xl/sharedStrings.xml') : '');
    const report = { warn: [], s1: null, s2: 0 };
    if (opts._blank) { report.blank = opts._blank.cleared; if (opts._blank.unknown.length) report.warn.push('点検記録様式の「' + opts._blank.unknown.join('」「') + '」は見本にないシートなので、文字を消していません。'); }
    const prog = opts.onProgress || (() => {});
    const exts = new Set();
    const nk = (x) => String(x).normalize('NFKC').replace(/[\s　]/g, '');
    if (!Object.keys(sheets).some((k) => /^その4/.test(nk(k))) && !Object.keys(sheets).some((k) => /^その7/.test(nk(k)))) throw new Error('点検記録様式のファイルではないようです(「その４」「その７」のシートが見つかりません)。');
    const p1 = findSheet(sheets, 'その1');
    if (p1 && opts.basic) { const d = new SheetDoc(await readXml(zip, p1)); writeHeader(d, sst, opts.basic, 60); if (typeof SONO1 !== 'undefined') SONO1.write(d, sst, opts.basic.s1, opts.basic); zip.file(p1, d.toXML()); }
    const isPed = typeof PED !== 'undefined' && PED.on;   // 歩道橋:その２・その５・その８などは様式の形が違うので、今は書き込まない(径間ごとのシートだけ作る)
    // その8〜10の内容を、その2・その1(2/2)・総合結果の補足・所見に入れる(診断の入力で空いているところだけ)
    let diagOut = opts.diag;
    if (opts.diag && opts.sono5 && typeof DIAG !== 'undefined' && DIAG.derive8) { try { diagOut = mergeDerived(opts.diag, deriveFor(opts, (opts.spans && opts.spans.length) ? opts.spans : [{ label: '1', elements: opts.elements, visNote: opts.visNote }])); } catch (e) { report.warn.push('その8〜10からの転記でエラー: ' + e.message); } }
    if (diagOut && typeof DIAG !== 'undefined') { try { report.diag = isPed ? await DIAG.writePed2(zip, diagOut) : await DIAG.writeInspection(zip, diagOut); } catch (e) { report.warn.push('診断の書き込みでエラー: ' + e.message); } }
    const p4 = Object.keys(sheets).filter((k) => /^その4/.test(nk(k))).map((k) => sheets[k])[0];
    if (p4 && opts.genPhotos && opts.genPhotos.length) { report.s1 = {}; (await fillGeneral(zip, sst, p4, opts, report, prog, true)).forEach((x) => exts.add(x)); }
    // その7:径間ごとのシート(「その７_径間1」など)
    const parts = (opts.spans && opts.spans.length) ? opts.spans : [{ label: '1', elements: opts.elements, visNote: opts.visNote }];
    const s7 = Object.keys(sheets).filter((k) => /^その7/.test(nk(k)));
    if (s7.length) {
      const base = s7[0].replace(/径間.*$/, '').replace(/_?$/, '_') ;
      if (s7.length === 1 && parts.length > 1) await splitBySpan(zip, sheets[s7[0]], parts);
      else for (let i = 0; i < parts.length; i++) {
        const want = base + '径間' + parts[i].label;
        if (!s7.some((k) => nk(k) === nk(want)) && !s7[i]) { await dupSheet(zip, sheets[s7[0]], want); }
      }
      sheets = await locateSheets(zip);
      const all = Object.keys(sheets).filter((k) => /^その7/.test(nk(k)));
      const used = new Set();
      for (let i = 0; i < parts.length; i++) {
        const want = base + '径間' + parts[i].label;
        const name = all.find((k) => nk(k) === nk(want) && !used.has(k)) || all.find((k) => !used.has(k));
        if (!name) continue;
        used.add(name);
        await fillSono2(zip, sst, sheets[name], Object.assign({}, opts, { elements: parts[i].elements, visNote: parts[i].visNote || {} }), report, true);
        if (parts.length > 1) await setSpanNo(zip, sheets[name], parts[i].label, sst);
      }
      // 使わなかった径間のシートは中身を空にする
      for (const k of all) if (!used.has(k)) await fillSono2(zip, sst, sheets[k], Object.assign({}, opts, { elements: { list: [] }, visNote: {} }), report, true);
    }
    // その３(全体図・一般図)とその６(要素番号図):登録した図だけ差し替える(登録がなければ様式の図をそのまま残す)
    // その５:部材群の区分の表と、耐荷機構の整理図
    if (isPed && parts.length > 1) {
      for (const re of [/^その5-1/, /^その8-1/]) { const mp = await spanSheets(zip, re, parts); for (const pt of parts) if (mp[pt.label]) await setSpanNo(zip, mp[pt.label], pt.label, sst); }
    }
    if (opts.sono5 && typeof SONO5 !== 'undefined') {
      SONO5.sync();
      const map5 = await spanSheets(zip, isPed ? /^その5-1/ : /^その5/, parts);
      let fig52 = false;
      report.s5 = 0;
      for (const pt of parts) {
        const p5 = map5[pt.label], s5 = opts.sono5[pt.label] || (parts.length === 1 ? Object.values(opts.sono5)[0] : null);
        if (!p5 || !s5) continue;
        if (!s5.png && report.warn) report.warn.push('点検記録その５:径間' + pt.label + 'の耐荷機構の整理図が描けなかったため、貼れていません(パソコンのメモリ不足の可能性があります。ほかのアプリやタブを閉じて、もう一度出力してください)。');
        prog('点検記録その５(部材群・耐荷機構の整理図)を書き込み中…');
        const d = new SheetDoc(await readXml(zip, p5));
        SONO5.writeTable(d, s5.data);
        if (isPed) {   // 歩道橋:表はその5-1(径間ごと)、整理図はその5-2(1枚目の径間の図)
          zip.file(p5, d.toXML());
          if (parts.length > 1) await setSpanNo(zip, p5, pt.label, sst);
          const s52 = Object.entries(await locateSheets(zip)).filter(([k]) => nk(k).replace(/_.*$/, '') === 'その5-2').map(([, v]) => v)[0];
          if (s52 && s5.png && !fig52) {
            const d2 = new SheetDoc(await readXml(zip, s52));
            const i2 = await insertImages(zip, s52, d2, [{ slot: { bytes: s5.png, id: '耐荷機構の整理図' }, row0: 12, col0: 3, colOff: 76200 }], opts, prog,
              { anchor: 'one', boxW: 8953500, boxH: 4800000, colOff: 76200, rowOff: 47625, picName: '耐荷機構の整理図', mediaTag: 'k' + String(pt.label).replace(/[^0-9A-Za-z]/g, ''), keepPic: () => false });
            i2.exts.forEach((x) => exts.add(x)); zip.file(s52, d2.toXML()); fig52 = true;
          }
          report.s5++;
          continue;
        }
        const rowOf = (a) => { const m = /<xdr:from><xdr:col>\d+<\/xdr:col><xdr:colOff>-?\d+<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row>/.exec(a); return m ? +m[1] : -1; };
        const ins = await insertImages(zip, p5, d, [{ slot: { bytes: s5.png, id: '耐荷機構の整理図' }, row0: 24, col0: 6, colOff: 76200 }], opts, prog,
          { anchor: 'one', boxW: 8953500, boxH: 3553420, colOff: 76200, rowOff: 47625, picName: '耐荷機構の整理図', mediaTag: 'k' + String(pt.label).replace(/[^0-9A-Za-z]/g, ''), keepPic: (a) => rowOf(a) < 23 });
        ins.exts.forEach((x) => exts.add(x));
        zip.file(p5, d.toXML());
        if (parts.length > 1) await setSpanNo(zip, p5, pt.label, sst);
        report.s5++;
      }
    }
    // その８-１・８-２:部材群ごとの欄(構成要素名・部材群名・部材群番号・属するシステム・評価・代表の写真)、その９-１・９-２・１０(橋で1つの欄)
    if (opts.sono5 && typeof SONO5 !== 'undefined' && typeof DIAG !== 'undefined') {
      const m81 = await spanSheets(zip, /^その8-1/, parts), m82 = isPed ? {} : await spanSheets(zip, /^その8-2/, parts);
      const g8 = (opts.diag && opts.diag.g8) || {};
      const slotsBy = {}, s5By = {};
      parts.forEach((pt) => {
        slotsBy[pt.label] = (opts.photoSlots && (opts.photoSlots[pt.label] || (parts.length === 1 ? Object.values(opts.photoSlots)[0] : null))) || [];
        const s5 = opts.sono5[pt.label] || (parts.length === 1 ? Object.values(opts.sono5)[0] : null);
        if (s5) s5By[pt.label] = s5.data;
      });
      const ctx = Object.assign(ctx8base(opts, parts, g8), { seq: { n: 0 } });
      // 写真番号を様式ごと(8-1 の全部の径間 → 8-2 の全部の径間 → 9-1…)に振るとき:先に番号を決めておく(画面と同じ振り方)
      if (ctx.noOrder8 === 'sheet') {
        const allB = []; parts.forEach((pt) => { if (s5By[pt.label]) DIAG.blocks8(s5By[pt.label], pt.label, g8.merge !== false).forEach((b) => allB.push(b)); });
        (DIAG.BRIDGE8 || []).forEach((b) => allB.push(b));
        allB.forEach((bl) => { if (ctx.installed && DIAG.def8) DIAG.def8(bl, ctx.data[bl.key] || (ctx.data[bl.key] = {}), ctx.installed(bl)); });
        ctx.preNo = DIAG.number8(allB, ctx.data, ctx).refNo;
      }
      report.s8 = 0;
      for (const pt of parts) {
        if (!s5By[pt.label]) continue;
        const bl = DIAG.blocks8(s5By[pt.label], pt.label, g8.merge !== false);
        for (const [path, page] of [[m81[pt.label], '8-1'], [m82[pt.label], '8-2']]) {
          if (!path) continue;
          prog('点検記録その８(部材群ごとの性能の評価)を書き込み中…');
          const d = new SheetDoc(await readXml(zip, path));
          const n = await fill8(zip, path, d, bl.filter((x) => x.page === page), ctx, pt.label, opts, sst, prog, exts, false);
          zip.file(path, d.toXML());
          if (parts.length > 1) await setSpanNo(zip, path, pt.label, sst);
          report.s8 += n;
        }
      }
      // 歩道橋のその8-2(下部構造・上下部接続部・階段部・その他の接続部)は、径間番号の欄がある1枚のシートに全部の径間の欄を入れる
      if (isPed) {
        const sh0 = await locateSheets(zip);
        const p82 = Object.keys(sh0).filter((k) => nk(k).replace(/_.*$/, '') === 'その8-2').map((k) => sh0[k])[0];
        const bl82 = [];
        parts.forEach((pt) => { if (s5By[pt.label]) DIAG.blocks8(s5By[pt.label], pt.label, g8.merge !== false).filter((x) => x.page === '8-2').forEach((x) => bl82.push(x)); });
        if (p82 && bl82.length) {
          const d = new SheetDoc(await readXml(zip, p82));
          report.s8 += await fill8(zip, p82, d, bl82, ctx, parts[0].label, opts, sst, prog, exts, false);
          zip.file(p82, d.toXML());
        }
      }
      const sh = await locateSheets(zip);
      for (const bb of DIAG.BRIDGE8) {
        const path = Object.keys(sh).filter((k) => nk(k).replace(/_.*$/, '') === 'その' + bb.page).map((k) => sh[k])[0];
        if (!path) continue;
        prog('点検記録その' + bb.page + 'を書き込み中…');
        const d = new SheetDoc(await readXml(zip, path));
        const n = await fill8(zip, path, d, [bb], ctx, parts[0].label, opts, sst, prog, exts, bb.page === '10');
        zip.file(path, d.toXML());
        report.s8 += n;
      }
      // その11:維持工事等の対応が必要な部材等の一覧(その8〜10で M を「有」にした欄)
      const p11 = Object.keys(sh).filter((k) => nk(k).replace(/_.*$/, '') === 'その11').map((k) => sh[k])[0];
      if (p11) {
        const all8 = [];
        for (const pt of parts) if (s5By[pt.label]) DIAG.blocks8(s5By[pt.label], pt.label, g8.merge !== false).forEach((b) => all8.push(b));
        const d = new SheetDoc(await readXml(zip, p11));
        report.s11 = fill11(d, sst, DIAG.list11(all8, ctx.data, ctx.nos || {}, ctx), opts.cellMap ? (r, c, x, f) => opts.cellMap.push({ path: p11, r, col: c, kind: 'm11', key: x.key, rkey: x.rkey, f, v: x[f] == null ? '' : String(x[f]) }) : null);
        if (opts.cellMap) opts.cellMap.push({ path: p11, sheetOnly: true });
        zip.file(p11, d.toXML());
      }
    }
    // 複数径間:その３・その６も径間ごとのシートにして、径間番号を入れる
    let map3 = null, map6 = null;
    if (parts.length > 1) {
      map3 = await spanSheets(zip, /^その3/, parts); map6 = await spanSheets(zip, /^その6/, parts);
      for (const pt of parts) { if (map3[pt.label]) await setSpanNo(zip, map3[pt.label], pt.label, sst); if (map6[pt.label]) await setSpanNo(zip, map6[pt.label], pt.label, sst); }
    }
    if (opts.figures) {
      report.fig = { s3: 0, s6: 0 };
      const rowOf = (a) => { const m = /<xdr:from><xdr:col>\d+<\/xdr:col><xdr:colOff>-?\d+<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row>/.exec(a); return m ? +m[1] : -1; };
      if (!map3) { map3 = await spanSheets(zip, /^その3/, parts); map6 = await spanSheets(zip, /^その6/, parts); }
      for (const pt of parts) {
        const f = opts.figures[pt.label] || (parts.length === 1 ? Object.values(opts.figures)[0] : null);
        if (!f) continue;
        const p3 = map3[pt.label];
        if (p3 && ((f.whole && f.whole.length) || (f.general && f.general.length))) {
          prog('点検記録その３(全体図・一般図)を書き込み中…');
          const d = new SheetDoc(await readXml(zip, p3));
          const placed = [];
          if (f.whole && f.whole[0]) placed.push({ slot: { bytes: f.whole[0], id: '全体図' }, row0: 12, col0: 21, colOff: 80433 });
          (f.general || []).slice(0, 2).forEach((b, i) => placed.push({ slot: { bytes: b, id: '一般図' + (i + 1) }, row0: 14, col0: i ? 35 : 7, colOff: i ? 88524 : 62747 }));
          const repW = !!(f.whole && f.whole.length), repG = !!(f.general && f.general.length);
          const ins = await insertImages(zip, p3, d, placed, opts, prog, { anchor: 'one', boxW: 3730000, boxH: 2798000, colOff: 0, rowOff: 31750, picName: '図', mediaTag: 'z' + String(pt.label).replace(/[^0-9A-Za-z]/g, ''),
            keepPic: (a) => { const r = rowOf(a); return !((r === 12 && repW) || (r === 14 && repG)); } });
          ins.exts.forEach((x) => exts.add(x));
          zip.file(p3, d.toXML());
          report.fig.s3 += placed.length - ins.missing.length - ins.cannot.length;
        } else if (!p3 && ((f.whole && f.whole.length) || (f.general && f.general.length))) report.warn.push('点検記録様式に「その３」のシートが見つからないため、全体図・一般図を入れられませんでした(径間' + pt.label + ')。');
        const p6 = map6[pt.label];
        if (p6 && f.elem && f.elem.length) {
          prog('点検記録その６(要素番号図)を書き込み中…');
          const d = new SheetDoc(await readXml(zip, p6));
          const FIRST = 11, PAGE = isPed ? 21 : 20;   // 歩道橋の様式は1ページ21行
          let last = Math.max(...d.order);
          const nb = () => Math.max(1, Math.floor((last - FIRST) / PAGE));
          if (f.elem.length > nb()) { addPages(d, f.elem.length - nb(), PAGE, true); last = Math.max(...d.order); }
          const placed = f.elem.map((b, i) => ({ slot: { bytes: b, id: '要素番号図' + (i + 1) }, row0: FIRST + i * PAGE, col0: 9 }));
          const ins = await insertImages(zip, p6, d, placed, opts, prog, { anchor: 'one', boxW: 8989483, boxH: 6147435, colOff: 29633, rowOff: 31750, picName: '要素番号図', mediaTag: 'e' + String(pt.label).replace(/[^0-9A-Za-z]/g, ''),
            keepPic: (a) => rowOf(a) < FIRST });
          ins.exts.forEach((x) => exts.add(x));
          zip.file(p6, d.toXML());
          report.fig.s6 += placed.length - ins.missing.length - ins.cannot.length;
        } else if (!p6 && f.elem && f.elem.length) report.warn.push('点検記録様式に「その６」のシートが見つからないため、要素番号図を入れられませんでした(径間' + pt.label + ')。');
      }
    }
    if (offPg.length) {
      const sh2 = await locateSheets(zip), done = new Set();
      for (const [name, path] of Object.entries(sh2)) {
        const pg = pgOf(name); if (!pg || offPg.indexOf(pg) < 0) continue;
        const own = snapPg['p:' + path], one = own || snapPg['n:' + baseNm(name)]; if (!one) continue;
        if (own) {
          zip.file(path, one.xml);
          if (one.rels != null) zip.file(relsOf(path), one.rels); else if (zip.file(relsOf(path))) zip.remove(relsOf(path));
          for (const [dp, v] of Object.entries(one.parts)) { if (v.xml != null) zip.file(dp, v.xml); if (v.rels != null) zip.file(relsOf(dp), v.rels); else if (zip.file(relsOf(dp))) zip.remove(relsOf(dp)); }
        } else {
          // 径間ごとに増やしたシート:空の様式の中身にする(図は持たない)
          zip.file(path, one.xml.replace(/<(?:drawing|legacyDrawing)\b[^>]*\/>/g, ''));
          if (zip.file(relsOf(path))) zip.remove(relsOf(path));
        }
        done.add(pg);
      }
      report.skipped = offPg.filter((pg) => done.has(pg)).sort((a, b) => a - b);
    }
    fitReport(report);
    const fz = await finishZip(zip, exts, opts, prog);
    return { out: fz.out, report, ext: fz.ext };
  }

  // 行を差し込む(at の行の前に n 行。at-1 の行の形を写す)。下の行・結合・改ページはずらす
  function insertRows(d, at, n) {
    if (n <= 0) return;
    const tpl = d.rows.get(at - 1);
    const shift = (x, r) => x.replace(/r="([A-Z]+)\d+"/, 'r="$1' + r + '"');
    const keys = [...d.rows.keys()].filter((r) => r >= at).sort((a, b) => b - a);
    keys.forEach((r) => { const row = d.rows.get(r); d.rows.delete(r); const cells = new Map(); row.cells.forEach((x, c) => cells.set(c, shift(x, r + n))); d.rows.set(r + n, { attrs: row.attrs.replace(/\br="\d+"/, 'r="' + (r + n) + '"'), cells }); });
    d.order = d.order.map((r) => (r >= at ? r + n : r));
    const tm = [];
    d.tail = d.tail.replace(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"\s*\/>/g, (m, a, r1, b, r2) => {
      if (+r1 === at - 1 && +r2 === at - 1) tm.push([a, b]);
      return +r1 >= at ? '<mergeCell ref="' + a + (+r1 + n) + ':' + b + (+r2 + n) + '"/>' : m;
    });
    let add = '';
    for (let k = 0; k < n; k++) {
      const r = at + k, cells = new Map();
      if (tpl) tpl.cells.forEach((x, c) => cells.set(c, shift(x.replace(/\s*t="[^"]*"/, '').replace(/>[\s\S]*<\/c>$/, '/>').replace(/\/?>$/, '/>'), r)));
      d.rows.set(r, { attrs: (tpl ? tpl.attrs : '').replace(/\br="\d+"/, 'r="' + r + '"') || ' r="' + r + '"', cells }); d.order.push(r);
      tm.forEach(([a, b]) => { add += '<mergeCell ref="' + a + r + ':' + b + r + '"/>'; });
    }
    d.order.sort((a, b) => a - b);
    d.tail = d.tail.replace('</mergeCells>', add + '</mergeCells>');
    d.tail = d.tail.replace(/<mergeCells count="\d+"/, () => '<mergeCells count="' + (d.tail.match(/<mergeCell ref=/g) || []).length + '"');
    d.tail = d.tail.replace(/<brk id="(\d+)"/g, (m, id) => (+id >= at - 1 ? '<brk id="' + (+id + n) + '"' : m));
    d.head = d.head.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)(\d+)"/, (m, a, b) => a + (+b + n) + '"');
  }
  // その11:4つの表(部材等・フェールセーフ・伸縮装置・それ以外)。見出しの「径間番号」の行の2行下から3行ずつ。足りなければ行を足す
  function fill11(d, sst, L, mark) {
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const heads = [];
    d.order.forEach((r) => { if (nk(d.get(r, 'B', sst)) === '径間番号') heads.push(r); });
    if (heads.length < 3) return 0;
    let n = 0, off = 0;
    // 歩道橋の様式は表が3つ(部材等・フェールセーフ・フェールセーフ以外)。伸縮装置は「以外」に入れる
    const kinds = heads.length >= 4 ? ['part', 'fs', 'ej', 'oth'] : ['part', 'fs', 'oth'];
    kinds.forEach((kind, ti) => {
      const rows = L.filter((x) => x.kind === kind || (kinds.length === 3 && kind === 'oth' && x.kind === 'ej'));
      const first = heads[ti] + off + 2, cap = 3;
      if (rows.length > cap) { insertRows(d, first + cap, rows.length - cap); off += rows.length - cap; }
      rows.forEach((x, i) => {
        const r = first + i;
        d.set(r, 'B', x.span ? (/^\d+$/.test(String(x.span)) ? +x.span : String(x.span)) : null);
        d.set(r, 'H', x.place || null); d.set(r, 'U', x.text || null); d.set(r, 'BF', x.nos || null);
        if (mark && x.rkey) { mark(r, 'B', x, 'span'); mark(r, 'H', x, 'place'); mark(r, 'U', x, 'text'); mark(r, 'BF', x, 'nos'); }
        n++;
      });
    });
    // その11の文字はすべて 9pt
    d.order.forEach((r) => { const row = d.rows.get(r); [...row.cells.keys()].forEach((c) => { if (/\bs="\d+"/.test(row.cells.get(c))) d.restyle(r, c, { sz: 9 }); }); });
    return n;
  }

  // その８:部材群ごとに40行の欄。足りなければ増やし、余れば消す
  //   blocks = DIAG.blocks8 の欄(このシートの分)。評価(想定する状況・特定事象・E/M/S・所見)と写真4枚を書く
  //   その9-1・9-2・10 も同じ形(橋で1つの欄)。その10は評価の欄の位置が違う
  // その8〜10の写真の欄の見出し(写真番号・部材名・要素番号・損傷の種類・径間番号)を、4枚の欄・全部の欄でそろえる
  //   様式の欄によって「要素番号」などの見出しが抜けているため
  function fixLabels8(d, FIRST, BLOCK, n, sst) {
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const LAB = ['写真番号', '部材名', '要素番号', '損傷の種類', '径間番号'];
    const POS = [[3, 0], [3, 17], [21, 0], [21, 17]];   // 4枚の欄の位置(行のずれ, 列のずれ)
    const found = {};   // 'dr|col(左の欄の列番号)' -> 見出し
    for (let k = 0; k < n; k++) {
      const r0 = FIRST + k * BLOCK;
      POS.forEach(([pr, pc]) => {
        for (let dr = 0; dr <= 2; dr++) for (let c = 2 + pc; c <= 18 + pc; c++) {
          const v = nk(d.get(r0 + pr + dr, colName(c), sst));
          if (LAB.indexOf(v) >= 0) found[dr + '|' + (c - pc)] = d.get(r0 + pr + dr, colName(c), sst);
        }
      });
    }
    for (let k = 0; k < n; k++) {
      const r0 = FIRST + k * BLOCK;
      POS.forEach(([pr, pc]) => Object.keys(found).forEach((key) => {
        const [dr, c] = key.split('|').map(Number), col = colName(c + pc);
        if (!nk(d.get(r0 + pr + dr, col, sst))) d.set(r0 + pr + dr, col, found[key]);
      }));
    }
  }
  async function fill8(zip, path, d, blocks, ctx, label, opts, sst, prog, exts, isTen) {
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const FIRST = 10, BLOCK = 40;
    if (nk(d.get(FIRST, 'B', sst)) !== '構成要素名') return 0;
    if (!blocks.length) return 0;
    const data = ctx.data || {};
    // 「ページを追加」した欄は、同じ見出し・評価で写真4枚と所見の欄をもう1つ作る
    const items = []; blocks.forEach((bl) => { const b0 = data[bl.key] || (data[bl.key] = {}); if (ctx.installed) DIAG.def8(bl, b0, ctx.installed(bl)); const L = DIAG.list8(bl, b0, ctx); DIAG.pages8n(b0, L).forEach((pb, j) => items.push({ bl, b: pb, j })); });
    let last = Math.max(...d.order);
    const have = () => Math.max(1, Math.floor((last - FIRST + 1) / BLOCK));
    if (items.length > have()) { addPages(d, items.length - have(), BLOCK, true); last = Math.max(...d.order); }
    if (items.length < have()) {   // 余った欄の行を消す
      const end = FIRST + items.length * BLOCK - 1;
      d.order = d.order.filter((r) => r <= end); [...d.rows.keys()].forEach((r) => { if (r > end) d.rows.delete(r); });
      d.tail = d.tail.replace(/<mergeCell ref="[A-Z]+(\d+):[A-Z]+(\d+)"\s*\/>/g, (m, a, b) => (+a > end ? '' : m));
      d.tail = d.tail.replace(/<mergeCells count="\d+"/, () => '<mergeCells count="' + (d.tail.match(/<mergeCell ref=/g) || []).length + '"');
      d.tail = d.tail.replace(/<brk id="(\d+)"[^>]*\/>/g, (m, id) => (+id >= end ? '' : m));
      d.tail = d.tail.replace(/<rowBreaks count="\d+" manualBreakCount="\d+">/, () => { const n = (d.tail.match(/<brk /g) || []).length; return '<rowBreaks count="' + n + '" manualBreakCount="' + n + '">'; });
      d.head = d.head.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)\d+"/, '$1' + end + '"');
    }
    // 様式の2つ目からの欄で見出しが抜けているとき(「活荷重」が空欄の様式があった):1つ目の欄の見出しの文字を入れる(書き込む前に)
    for (let k = 1; k < items.length; k++) {
      const r1 = FIRST + k * BLOCK;
      for (let dr = 0; dr < BLOCK; dr++) {
        const row = d.rows.get(FIRST + dr); if (!row) continue;
        row.cells.forEach((x, col) => {
          if (!/\bt="(s|inlineStr)"/.test(x)) return;
          const t = d.get(FIRST + dr, col, sst); if (!nk(t) || /^\d+$/.test(nk(t))) return;
          if (nk(d.get(r1 + dr, col, sst))) return;
          // 文字はそのまま写す(共有文字列の番号ごと。ふりがなの付いた文字も崩れないように)。書式は写す先のまま
          let tr = d.rows.get(r1 + dr); if (!tr) { d.set(r1 + dr, col, null); tr = d.rows.get(r1 + dr); }
          const old = tr.cells.get(col), sm = old ? /\bs="(\d+)"/.exec(old) : /\bs="(\d+)"/.exec(x);
          const body = x.replace(/^<c\b[^>]*?(\/?)>/, ''), tt = /\bt="(s|inlineStr)"/.exec(x)[1];
          tr.cells.set(col, '<c r="' + col + (r1 + dr) + '"' + (sm ? ' s="' + sm[1] + '"' : '') + ' t="' + tt + '">' + body);
        });
      }
    }
    const placed = [];
    items.forEach(({ bl, b, j: j8 }, k) => {
      const r0 = FIRST + k * BLOCK;
      if (bl.ids) {   // その8:構成要素名・部材群名・部材群番号・属するシステム
        d.set(r0, 'G', bl.part);
        d.set(r0, 'AA', bl.name); d.set(r0, 'AT', bl.nos.join(', '));
        d.set(r0, 'BE', bl.sysText);
      }
      const getF = (o, f) => f.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
      const mark = opts.cellMap ? (r, c, f) => { if (f !== 'note' && j8 > 0) return; const vv = getF(b, f); opts.cellMap.push({ path, r, col: c, kind: 'g8', key: bl.key, j: j8, f, v: vv == null ? '' : String(vv) }); } : null;
      if (typeof DIAG !== 'undefined') DIAG.write8(d, r0, b, isTen, mark);
      // 写真4枚(このページの分。自動で選んだもの+損傷入力で選んだもの)
      const picks = [0, 1, 2, 3].map((i) => (b.items[i] ? b.items[i].x : null));
      const spanType = nk(d.get(r0 + 3, 'N', sst)) === '径間番号';
      [[3, 'L'], [3, 'R'], [21, 'L'], [21, 'R']].forEach(([dr, side], p) => {
        const r = r0 + dr, x = DIAG.photoText8(picks[p], (b.ptxt || [])[p], bl.span || label);
        const C = side === 'L' ? { no: 'E', mem: 'J', a: 'Q', dmg: 'G', cap: 'B', col: 1 } : { no: 'V', mem: 'AA', a: 'AH', dmg: 'X', cap: 'S', col: 18 };
        const no = x ? ((ctx.preNo && ctx.preNo[bl.key + '|' + b.items[p].ref]) || ++ctx.seq.n) : null;   // 写真番号は その8〜10 を通しての番号(下の説明に元の写真番号)
        if (no) { ctx.nos = ctx.nos || {}; (ctx.nos[bl.key] = ctx.nos[bl.key] || []).push(no); ctx.refNo = ctx.refNo || {}; ctx.refNo[bl.key + '|' + b.items[p].ref] = no; }
        d.set(r, C.no, no);
        d.set(r, C.mem, x ? x.mem || null : null);
        if (spanType) { const sp = x ? String(x.span || label || '') : ''; d.set(r, C.a, x ? (/^\d+$/.test(sp) ? +sp : sp || null) : null); d.set(r + 1, C.a, x ? x.el || null : null); }
        else d.set(r, C.a, x ? x.el || null : null);
        d.set(r + 1, C.dmg, x ? x.dmg || null : null);
        d.set(r0 + dr + 17, C.cap, x ? x.cap : null);
        // 写真の欄の2行(写真番号・部材名・要素番号・損傷の種類の見出しと中身)は、文字を 8pt にそろえる
        //   中身は、縮小して全体を表示(長い文字が欄からはみ出して見切れないように)
        for (let rr = r; rr <= r + 1; rr++) { const rw = d.rows.get(rr); if (rw) for (let cc = C.col + 1; cc <= C.col + 17; cc++) { const cn8 = colName(cc); if (/\bs="\d+"/.test(rw.cells.get(cn8) || '')) d.restyle(rr, cn8, { sz: 8 }); } }
        [[r, C.no], [r, C.mem], [r, C.a], [r + 1, C.dmg]].concat(spanType ? [[r + 1, C.a]] : []).forEach((q) => d.restyle(q[0], q[1], { sz: 8, shrink: true }));
        if (x && opts.cellMap) {   // 調書プレビュー用:写真の部材名・要素番号・損傷の種類のマス
          const ref8 = b.items[p].ref;
          [[r, C.mem, 'mem', x.mem], [spanType ? r + 1 : r, C.a, 'el', x.el], [r + 1, C.dmg, 'dmg', x.dmg]].forEach((q) => opts.cellMap.push({ path, r: q[0], col: q[1], kind: 'g8p', key: bl.key, ref: ref8, f: q[2], v: q[3] == null ? '' : String(q[3]) }));
        }
        if (x) placed.push({ slot: x.src, row0: r0 + dr + 1, col0: C.col, rowOff: dr === 3 ? 136137 : 145662 });
      });
    });
    fixLabels8(d, FIRST, BLOCK, items.length, sst);
    const ins = await insertImages(zip, path, d, placed, opts, prog, { boxW: 2697670, boxH: 2023253, colOff: 27528, rowOff: 136137, picName: '代表写真', mediaTag: 'p8' + String(label).replace(/[^0-9A-Za-z]/g, '') + path.replace(/\D/g, ''), keepPic: () => false });
    ins.exts.forEach((x) => exts.add(x));
    return blocks.length;
  }

  // シート上の「径間番号」の欄に径間の名前を入れる
  async function setSpanNo(zip, path, label, sst) {
    const nk = (x) => String(x == null ? '' : x).normalize('NFKC').replace(/[\s　]/g, '');
    const d = new SheetDoc(await readXml(zip, path));
    for (const r of d.order) {
      if (r > 4) break;
      const cols = [...d.rows.get(r).cells.keys()].sort((a, b) => colNum(a) - colNum(b));
      const i = cols.findIndex((c) => nk(d.get(r, c, sst)) === '径間番号');
      if (i < 0) continue;
      const tgt = cols.slice(i + 1).find((c) => /^\d+(-\d+)?$/.test(nk(d.get(r, c, sst)))) || cols.slice(i + 1).find((c) => /\bs="/.test(d.rows.get(r).cells.get(c)));
      if (tgt) { d.set(r, tgt, /^\d+$/.test(label) ? +label : String(label)); zip.file(path, d.toXML()); }
      return;
    }
  }
  // 径間ごとのシート(「その３_径間1」など)を径間の名前に対応させる。足りなければ最初のシートを写して作る
  // ブックの中の本当のシート名(locateSheets の名前は全角→半角にそろえてあるので、新しいシート名にはこちらを使う)
  async function sheetNameOf(zip, path) {
    const wb = await readXml(zip, 'xl/workbook.xml');
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const rid = ((rels.match(/<Relationship\b[^>]*>/g) || []).find((r) => path.endsWith(/Target="([^"]+)"/.exec(r)[1].replace(/^\/?xl\//, ''))) || '');
    const id = (/Id="([^"]+)"/.exec(rid) || [])[1];
    const tag = (wb.match(/<sheet\b[^>]*>/g) || []).find((t) => t.indexOf('r:id="' + id + '"') >= 0);
    return tag ? /name="([^"]+)"/.exec(tag)[1] : null;
  }
  // 様式にシートが1枚だけのとき:径間の順(1-1・1-2・2-1…)に並ぶよう後ろの径間から写し、元のシートは最初の径間の名前にする
  async function splitBySpan(zip, path, parts) {
    const real = await sheetNameOf(zip, path); if (!real) return;
    const nk = (x) => String(x).normalize('NFKC').replace(/[\s　]/g, '');
    const base = real.replace(/_?径間.*$/, '') + '_';
    for (let i = parts.length - 1; i >= 1; i--) await dupSheet(zip, path, base + '径間' + parts[i].label);
    const w0 = base + '径間' + parts[0].label;
    if (nk(real) !== nk(w0)) await renameSheet(zip, real, w0);
  }
  async function spanSheets(zip, re, parts) {
    const nk = (x) => String(x).normalize('NFKC').replace(/[\s　]/g, '');
    let sheets = await locateSheets(zip);
    let names = Object.keys(sheets).filter((k) => re.test(nk(k)));
    if (!names.length) return {};
    const base = names[0].replace(/_?径間.*$/, '') + '_';
    if (names.length === 1 && parts.length > 1) await splitBySpan(zip, sheets[names[0]], parts);
    else for (let i = 0; i < parts.length; i++) {
      const want = base + '径間' + parts[i].label;
      if (!names.some((k) => nk(k) === nk(want)) && !names[i]) await dupSheet(zip, sheets[names[0]], want);
    }
    sheets = await locateSheets(zip);
    names = Object.keys(sheets).filter((k) => re.test(nk(k)));
    const used = new Set(), out = {};
    for (const pt of parts) {
      const want = base + '径間' + pt.label;
      const name = names.find((k) => nk(k) === nk(want) && !used.has(k)) || names.find((k) => !used.has(k));
      if (name) { used.add(name); out[pt.label] = sheets[name]; }
    }
    return out;
  }

  // 歩道橋:中の記号(Mg など)を歩道橋の記号(SPmg など)に戻し、見出しの「橋梁名」などを歩道橋の呼び方にする
  async function pedFix(zip) {
    if (typeof PED === 'undefined' || !PED.on) return;
    const ALIAS = {}; PED.TABLE.forEach((r) => { if (!ALIAS[r[4]]) ALIAS[r[4]] = r[0]; });
    const LAB = [[/橋(\s*)梁(\s*)名/g, '歩$1道$1橋$2名'], [/橋梁コード/g, '管理番号'], [/橋梁検査員/g, '歩道橋検査員'], [/橋梁診断員/g, '歩道橋診断員']];
    const fixT = (t) => {
      if (ALIAS[t]) return ALIAS[t];
      let u = PED.toPed(t);
      LAB.forEach(([re, to]) => { u = u.replace(re, to); });
      return u;
    };
    for (const path of Object.keys(zip.files)) {
      if (!(path === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/.test(path))) continue;
      const x = await zip.file(path).async('string');
      const y = x.replace(/(<t(?:\s[^>]*)?>)([^<]*)(<\/t>)/g, (a, o, t, c) => { const u = fixT(t); return u === t ? a : o + u + c; });
      if (y !== x) zip.file(path, y);
    }
  }
  // ---- ほかのシートを指すだけの式(=その１!H6 など)に、計算した値も入れておく ----
  //   開いたときに計算し直す設定にしてあるが、保護ビューなどで計算されないと空欄に見えるため
  async function fillFormulaValues(zip) {
    const wb = await readXml(zip, 'xl/workbook.xml');
    const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const tgt = {}; (rels.match(/<Relationship\b[^>]*>/g) || []).forEach((r) => { tgt[/Id="([^"]+)"/.exec(r)[1]] = 'xl/' + /Target="([^"]+)"/.exec(r)[1].replace(/^\/?xl\//, '').replace(/^\//, ''); });
    const byName = {}; (wb.match(/<sheet\b[^>]*>/g) || []).forEach((x) => { byName[/name="([^"]+)"/.exec(x)[1]] = tgt[/r:id="([^"]+)"/.exec(x)[1]]; });
    const sstX = zip.file('xl/sharedStrings.xml') ? await readXml(zip, 'xl/sharedStrings.xml') : '';
    const sst = readSST(sstX);
    const xml = {}, vals = {};
    for (const n of Object.keys(byName)) { const p = byName[n]; if (p && zip.file(p)) xml[p] = await zip.file(p).async('string'); }
    const pre = (x) => { const m = /<(\w+):worksheet\b/.exec(x.slice(0, 1500)); return m ? m[1] + ':' : ''; };
    const cellVals = (p) => {
      if (vals[p]) return vals[p];
      const x = xml[p], P = pre(x), o = {};
      const re = new RegExp('<' + P + 'c\\b([^>]*?)r="([A-Z]+\\d+)"([^>]*?)(?:/>|>([\\s\\S]*?)</' + P + 'c>)', 'g');
      let m; while ((m = re.exec(x))) {
        const at = m[1] + m[3], body = m[4] || '';
        const v = new RegExp('<' + P + 'v>([^<]*)</' + P + 'v>').exec(body);
        if (/t="inlineStr"/.test(at)) o[m[2]] = { s: (body.match(/<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('') };
        else if (v && /t="s"/.test(at)) o[m[2]] = { s: xmlEsc(sst[+v[1]] || '') };
        else if (v && /t="(str|e|b)"/.test(at)) o[m[2]] = { s: v[1] };
        else if (v) o[m[2]] = { n: v[1] };
      }
      return (vals[p] = o);
    };
    const changed = {};
    for (let pass = 0; pass < 2; pass++) {
      for (const p of Object.keys(xml)) {
        const P = pre(xml[p]);
        const re = new RegExp('<' + P + 'c\\b([^>]*?)>\\s*<' + P + 'f>([^<]+)</' + P + 'f>\\s*(?:<' + P + 'v>[^<]*</' + P + 'v>|<' + P + 'v/>)?\\s*</' + P + 'c>', 'g');
        xml[p] = xml[p].replace(re, (all, at, f) => {
          const m = /^(?:'([^']+)'|([^'!]+))!\$?([A-Z]+)\$?(\d+)$/.exec(f.trim()) || /^()()\$?([A-Z]+)\$?(\d+)$/.exec(f.trim());
          if (!m) return all;
          const sp = (m[1] || m[2]) ? byName[(m[1] || m[2])] : p; if (!sp || !xml[sp]) return all;
          const cv = cellVals(sp)[m[3] + m[4]];
          const at2 = at.replace(/\s*t="[^"]*"/, '');
          changed[p] = 1;
          if (!cv) return '<' + P + 'c' + at2 + ' t="str"><' + P + 'f>' + f + '</' + P + 'f><' + P + 'v></' + P + 'v></' + P + 'c>';
          if (cv.n != null) return '<' + P + 'c' + at2 + '><' + P + 'f>' + f + '</' + P + 'f><' + P + 'v>' + cv.n + '</' + P + 'v></' + P + 'c>';
          return '<' + P + 'c' + at2 + ' t="str"><' + P + 'f>' + f + '</' + P + 'f><' + P + 'v>' + cv.s + '</' + P + 'v></' + P + 'c>';
        });
        vals[p] = null;
      }
    }
    Object.keys(changed).forEach((p) => zip.file(p, xml[p]));
  }

  async function finishZip(zip, exts, opts, prog) {
    await pedFix(zip);
    if (curSB && curSB.dirty) zip.file('xl/styles.xml', curSB.toXML());
    curSB = null;
    try { await fillFormulaValues(zip); } catch (e) { if (typeof console !== 'undefined') console.warn('式の値の書き込み', e); }
    // 画像の種類をContent_Typesに登録
    let ct = await zip.file('[Content_Types].xml').async('string');
    if (exts.has('jpeg') && !/Extension="jpg"/i.test(ct)) ct = ct.replace('<Default ', '<Default Extension="jpg" ContentType="image/jpeg"/><Default ');
    if (exts.has('png') && !/Extension="png"/i.test(ct)) ct = ct.replace('<Default ', '<Default Extension="png" ContentType="image/png"/><Default ');
    zip.file('[Content_Types].xml', ct);

    // 計算チェーンは古いセル位置を指すことがあるので外す(Excelが開くときに作り直す)
    if (zip.file('xl/calcChain.xml')) {
      zip.remove('xl/calcChain.xml');
      zip.file('[Content_Types].xml', ct.replace(/<Override[^>]*calcChain[^>]*\/>/, ''));
      const wr = await zip.file('xl/_rels/workbook.xml.rels').async('string');
      zip.file('xl/_rels/workbook.xml.rels', wr.replace(/<Relationship\b[^>]*calcChain[^>]*\/>/, ''));
    }

    // 開いたときに式を計算し直す(その１に書いた橋梁名などを、他のシートの式にも反映させる)
    if (zip.file('xl/workbook.xml')) {
      let wb = await zip.file('xl/workbook.xml').async('string');
      if (/<calcPr\b/.test(wb)) { if (!/fullCalcOnLoad=/.test(wb)) wb = wb.replace(/<calcPr\b/, '<calcPr fullCalcOnLoad="1"'); }
      else wb = wb.replace(/(<\/sheets>(?:\s*<definedNames>[\s\S]*?<\/definedNames>)?)/, '$1<calcPr fullCalcOnLoad="1"/>');
      zip.file('xl/workbook.xml', wb);
    }
    prog('ファイルを作成中…');
    const isXlsm = !!zip.file('xl/vbaProject.bin');
    const out = await zip.generateAsync({ type: opts.outType || 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 },
      mimeType: isXlsm ? 'application/vnd.ms-excel.sheet.macroEnabled.12' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    return { out, ext: isXlsm ? 'xlsm' : 'xlsx' };
  }

  return { sheetGeo, memoGauge, photoNoMode, memoWithRule, renderFull, COMPANY_MEMO, MEMO_CONDS: Object.keys(MEMO_COND), PREV_RULE_DEFAULT, prevReason, addPages, writeHeader, findSheet, insertImages, finishZip, dupSheet, summary34, memberNo34, blankInspection, setDateResolver, dateFor, exportInspection, SORT_KEYS, DEFAULT_SORT, migrateEdits, readXml, unprefix, buildSlots, SheetDoc, readSST, locateSheets, imageSize, serialToDate, StyleBook, exportWorkbook, photoSlots, gradeTable, q33join, q33mode, q33over, rows33, normDmg, ctx8base, blocks8All, deriveFor, mergeDerived, DEFAULT_MEMO, photoDate, imageSize, detailParts };
})();
const PA = (s) => (typeof PED !== 'undefined' ? PED.aliasOf(s) : s);   // 歩道橋の記号(SPmg など)は中の記号に
const PREV = (function () {
  const nk = (s) => String(s == null ? '' : s).normalize('NFKC').replace(/[\s　]/g, '');
  const normDmg = (s) => nk(s).replace(/[(（].*?[)）]/g, '');
  const normGrade = (s) => { const g = nk(s).toLowerCase(); return /^[a-e]$/.test(g) ? g : (g === '不可視' ? '不可視' : null); };
  const LABELS = ['写真番号', '径間番号', '部材名', '要素番号', '損傷の種類', '損傷程度', '撮影年月日', '前回損傷程度', 'メモ'];
  const colNum = (c) => { let n = 0; for (const ch of c) n = n * 26 + (ch.charCodeAt(0) - 64); return n; };

  // シートを「行→列→値」の表にする
  function grid(doc, sst) {
    const g = new Map();
    for (const r of doc.order) {
      const row = doc.rows.get(r);
      const m = new Map();
      for (const col of row.cells.keys()) {
        const v = doc.get(r, col, sst);
        if (v != null && String(v).trim() !== '') m.set(colNum(col), String(v));
      }
      if (m.size) g.set(r, m);
    }
    return g;
  }
  const at = (g, r, c) => { const m = g.get(r); return m ? m.get(c) : undefined; };
  function rightOf(g, r, c, limit) {   // 同じ行で右にある最初の値(見出しは飛ばす)
    const m = g.get(r); if (!m) return undefined;
    const cs = [...m.keys()].filter((x) => x > c && x <= c + (limit || 12)).sort((a, b) => a - b);
    for (const x of cs) { const v = m.get(x); if (!LABELS.includes(nk(v))) return v; return undefined; }
    return undefined;
  }
  function titleOf(g) {
    let t = '';
    for (let r = 1; r <= 4; r++) { const m = g.get(r); if (m) m.forEach((v) => { t += nk(v) + ' '; }); }
    return t;
  }

  // ---- 評価記入表(要素×損傷の程度) ----
  const pad4 = (s) => (/^\d{1,3}$/.test(String(s || '')) ? ('000' + s).slice(-4) : s);
  function readGradeTable(g, out, rowOk) {
    let hdr = null;
    for (const [r, m] of g) {
      if (r > 30) break;
      const cols = {};
      m.forEach((v, c) => { cols[nk(v)] = c; });
      if (cols['記号'] && cols['要素番号']) { hdr = { r, cols }; break; }
    }
    if (!hdr) return 0;
    const up = {};
    [hdr.r - 1, hdr.r].forEach((rr) => { const m = g.get(rr); if (m) m.forEach((v, c) => { up[nk(v)] = c; }); });
    const C = {
      kousyu: up['工種'], zairyo: up['材料'], name: up['名称'], sym: up['記号'], el: up['要素番号'],
      grade: up['損傷程度の評価'], dmg: up['損傷の種類'], bunrui: up['分類'],
    };
    if (!C.sym || !C.el || !C.grade) return 0;
    let n = 0;
    for (const [r, m] of g) {
      if (r <= hdr.r) continue;
      if (rowOk && !rowOk(r)) continue;
      // 要素番号が数字のマス(表示形式で 0101 と見せている。中身は 101)のときは、4けたにそろえる
      const sym = PA(nk(m.get(C.sym))), el = pad4(nk(m.get(C.el)));
      if (!/^[A-Z][a-z]$/.test(sym) || !/^\d{4}$/.test(el)) continue;
      const mem = { kousyu: nk(m.get(C.kousyu)), zairyo: nk(m.get(C.zairyo)), name: nk(m.get(C.name)), sym };
      if (!out.members.has(sym)) out.members.set(sym, mem);
      const ek = sym + el;
      if (!out.elements.has(ek)) out.elements.set(ek, { sym, el, name: mem.name });
      const dmg = normDmg(m.get(C.dmg));
      const gr = normGrade(m.get(C.grade));
      if (dmg && gr && dmg !== '―' && dmg !== '-') {
        const k = ek + '|' + dmg;
        const cur = out.grades.get(k);
        if (!cur || (gr !== '不可視' && gr > cur)) out.grades.set(k, gr);
      }
      n++;
    }
    return n;
  }

  // ---- 総括(部材の一覧:損傷のない部材も載っている) ----
  function readSummary(g, out) {
    for (const [r, m] of g) {
      if (r > 30) break;
      const cols = {}; m.forEach((v, c) => { cols[nk(v)] = c; });
      if (cols['記号'] && (cols['部材番号'] || cols['要素番号'])) {
        const up = {}; [r - 1, r].forEach((rr) => { const mm = g.get(rr); if (mm) mm.forEach((v, c) => { up[nk(v)] = c; }); });
        for (const [r2, m2] of g) {
          if (r2 <= r) continue;
          const sym = PA(nk(m2.get(cols['記号'])));
          if (!/^[A-Z][a-z]$/.test(sym) || out.members.has(sym)) continue;
          out.members.set(sym, { kousyu: nk(m2.get(up['工種'])), zairyo: nk(m2.get(up['材料'])), name: nk(m2.get(up['名称'])).replace(/^.*[（(](.*)[)）]$/, '$1'), sym });
        }
        return;
      }
    }
  }

  // ---- 点検日(シリアル値) ----
  function findDate(g) {
    for (const lab of ['現地確認年月日', '点検日', '最新点検年月日']) {
      for (const [r, m] of g) {
        for (const [c, v] of m) {
          if (nk(v) === lab) {
            const x = rightOf(g, r, c, 16);
            if (x && /^\d{5}(\.\d+)?$/.test(x)) return parseFloat(x);
            const m = x && /(\d{4})年(\d{1,2})月(\d{1,2})日/.exec(x);
            if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 + 25569;
          }
        }
      }
    }
    return null;
  }

  // ---- EMF(Windowsの図)に入っている写真を PNG にする(古い様式は写真が EMF で貼られていることがある) ----
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function pngOf(w, h, rgb) {   // rgb: 1行 = 先頭のフィルタ0 + RGB。圧縮なし(stored)の deflate で包む
    const raw = new Uint8Array(h * (1 + w * 3));
    for (let y = 0; y < h; y++) { raw[y * (1 + w * 3)] = 0; raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1); }
    const blocks = Math.ceil(raw.length / 65535) || 1, z = new Uint8Array(2 + raw.length + blocks * 5 + 4);
    let o = 0; z[o++] = 0x78; z[o++] = 0x01;
    for (let i = 0; i < blocks; i++) { const a = i * 65535, n = Math.min(65535, raw.length - a); z[o++] = i === blocks - 1 ? 1 : 0; z[o++] = n & 255; z[o++] = n >> 8; z[o++] = ~n & 255; z[o++] = (~n >> 8) & 255; z.set(raw.subarray(a, a + n), o); o += n; }
    let s1 = 1, s2 = 0; for (let i = 0; i < raw.length; i++) { s1 = (s1 + raw[i]) % 65521; s2 = (s2 + s1) % 65521; }
    z[o++] = s2 >> 8; z[o++] = s2 & 255; z[o++] = s1 >> 8; z[o++] = s1 & 255;
    const chunk = (type, data) => { const c = new Uint8Array(12 + data.length), dv = new DataView(c.buffer); dv.setUint32(0, data.length); for (let i = 0; i < 4; i++) c[4 + i] = type.charCodeAt(i); c.set(data, 8); dv.setUint32(8 + data.length, crc32(c.subarray(4, 8 + data.length))); return c; };
    const ih = new Uint8Array(13), dv = new DataView(ih.buffer); dv.setUint32(0, w); dv.setUint32(4, h); ih[8] = 8; ih[9] = 2;
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', z.subarray(0, o)), chunk('IEND', new Uint8Array(0))];
    const out = new Uint8Array(parts.reduce((n, x) => n + x.length, 0)); let q = 0; parts.forEach((x) => { out.set(x, q); q += x.length; }); return out;
  }
  function emfToImage(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let off = 0, best = null;
    while (off + 8 <= u8.length) {
      const t = dv.getUint32(off, true), sz = dv.getUint32(off + 4, true); if (!sz) break;
      if (t === 81 || t === 80) {   // EMR_STRETCHDIBITS / EMR_SETDIBITSTODEVICE
        const base = t === 81 ? 48 : 48;
        const offBmi = dv.getUint32(off + base, true), offBits = dv.getUint32(off + base + 8, true), cbBits = dv.getUint32(off + base + 12, true);
        const b = off + offBmi, w = dv.getInt32(b + 4, true), hh = dv.getInt32(b + 8, true), bpp = dv.getUint16(b + 14, true), comp = dv.getUint32(b + 16, true);
        if (comp === 4 || comp === 5) return { bytes: u8.slice(off + offBits, off + offBits + cbBits), ext: comp === 4 ? 'jpg' : 'png' };   // JPEG/PNG がそのまま入っている
        if (comp === 0 && (bpp === 24 || bpp === 32) && w > 0 && (!best || w * Math.abs(hh) > best.w * Math.abs(best.h))) best = { w, h: hh, bpp, bits: off + offBits };
      }
      off += sz;
    }
    if (!best) return null;
    const W = best.w, H = Math.abs(best.h), bpr = Math.ceil(W * best.bpp / 32) * 4, px = best.bpp / 8, rgb = new Uint8Array(W * H * 3);
    for (let y = 0; y < H; y++) {
      const sy = best.h > 0 ? H - 1 - y : y, row = best.bits + sy * bpr;
      for (let x = 0; x < W; x++) { const i = row + x * px, j = (y * W + x) * 3; rgb[j] = u8[i + 2]; rgb[j + 1] = u8[i + 1]; rgb[j + 2] = u8[i]; }
    }
    return { bytes: pngOf(W, H, rgb), ext: 'png' };
  }
  async function loadImage(zip, path) {
    const u8 = await zip.file(path).async('uint8array'), name = path.split('/').pop();
    if (/\.emf$/i.test(name)) { const im = emfToImage(u8); if (im) return { bytes: im.bytes, name: name.replace(/\.emf$/i, '.' + im.ext) }; return null; }
    return { bytes: u8, name };
  }

  // ---- シートの画像を、行・列の範囲(r0〜r1・c0〜c1)の枠に割り当てる ----
  async function attachImages(zip, path, doc, slots) {
    // 画像の位置から枠を決める
    const relsPath = path.replace(/worksheets\//, 'worksheets/_rels/') + '.rels';
    const rf = zip.file(relsPath);
    if (rf) {
      const rels = await rf.async('string');
      const dm = /<Relationship\b[^>]*Type="[^"]*\/drawing"[^>]*>/.exec(rels);
      if (dm) {
        const dpath = 'xl/' + /Target="([^"]+)"/.exec(dm[0])[1].replace(/^\.\.\//, '');
        const drel = zip.file(dpath.replace(/drawings\//, 'drawings/_rels/') + '.rels');
        const dx = zip.file(dpath) ? await zip.file(dpath).async('string') : '';
        const dr = drel ? await drel.async('string') : '';
        const tgt = {};
        (dr.match(/<Relationship\b[^>]*>/g) || []).forEach((x) => { tgt[/Id="([^"]+)"/.exec(x)[1]] = 'xl/' + /Target="([^"]+)"/.exec(x)[1].replace(/^\.\.\//, ''); });
        // 列幅・行高から、EMU(図形の座標)→ 行・列 に直す表を作る
        const sx = doc.head + doc.tail;
        const dcw = parseFloat((/defaultColWidth="([\d.]+)"/.exec(sx) || [])[1] || '8.43');
        const drh = parseFloat((/defaultRowHeight="([\d.]+)"/.exec(sx) || [])[1] || '15');
        const colW = {};
        (sx.match(/<col\b[^>]*>/g) || []).forEach((c) => {
          const mn = +/min="(\d+)"/.exec(c)[1], mx = +/max="(\d+)"/.exec(c)[1], w = parseFloat(/width="([\d.]+)"/.exec(c)[1]);
          for (let i = mn; i <= Math.min(mx, 400); i++) colW[i] = w;
        });
        const colEmu = (i) => Math.round(((colW[i] != null ? colW[i] : dcw) * 7 + 5) * 9525);
        const rowEmu = (r) => { const row = doc.rows.get(r); const h = row && /\bht="([\d.]+)"/.exec(row.attrs); return Math.round((h ? parseFloat(h[1]) : drh) * 12700); };
        const toCell = (x, y) => {
          let c = 1, acc = 0; while (c < 400 && acc + colEmu(c) <= x) { acc += colEmu(c); c++; }
          let r = 1; acc = 0; while (r < 20000 && acc + rowEmu(r) <= y) { acc += rowEmu(r); r++; }
          return { col: c, row: r };
        };
        const fromEmu = (col0, colOff, row0, rowOff) => {
          let x = colOff, y = rowOff;
          for (let i = 1; i <= col0; i++) x += colEmu(i);
          for (let i = 1; i <= row0; i++) y += rowEmu(i);
          return { x, y };
        };
        const place = (col, row, emb) => {
          // 行の範囲に入る枠のうち、左端の列がいちばん近いもの(列幅の計算の誤差に強くするため)
          let s = null, bd = Infinity;
          slots.forEach((x) => { if (!x.image && row >= x.r0 && row <= x.r1) { const d = Math.abs(x.c0 - col); if (d < bd) { bd = d; s = x; } } });
          if (s && emb && tgt[emb] && zip.file(tgt[emb])) s.image = { path: tgt[emb] };
        };
        const anchors = dx.match(/<xdr:(twoCellAnchor|oneCellAnchor)\b[\s\S]*?<\/xdr:\1>/g) || [];
        for (const a of anchors) {
          if (!/<xdr:pic>/.test(a)) continue;
          const fm = /<xdr:from><xdr:col>(\d+)<\/xdr:col><xdr:colOff>(-?\d+)<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row><xdr:rowOff>(-?\d+)<\/xdr:rowOff>/.exec(a);
          if (!fm) continue;
          if (/<xdr:grpSp>/.test(a)) {
            // グループの中の写真:グループの座標から1枚ずつの位置を計算する
            const gx = /<xdr:grpSpPr[^>]*>[\s\S]*?<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/><a:chOff x="(-?\d+)" y="(-?\d+)"\/><a:chExt cx="(\d+)" cy="(\d+)"\/>/.exec(a);
            const base = fromEmu(+fm[1], +fm[2], +fm[3], +fm[4]);
            const pics = a.match(/<xdr:pic>[\s\S]*?<\/xdr:pic>/g) || [];
            for (const p of pics) {
              const o = /<a:off x="(-?\d+)" y="(-?\d+)"\/>/.exec(p);
              const emb = (/r:embed="([^"]+)"/.exec(p) || [])[1];
              if (!o || !gx) continue;
              const kx = +gx[7] ? +gx[3] / +gx[7] : 1, ky = +gx[8] ? +gx[4] / +gx[8] : 1;
              const ax = base.x + (+o[1] - +gx[5]) * kx, ay = base.y + (+o[2] - +gx[6]) * ky;
              const cell = toCell(ax + 20000, ay + 20000);
              place(cell.col, cell.row, emb);
            }
          } else {
            place(+fm[1] + 1, +fm[3] + 1, (/r:embed="([^"]+)"/.exec(a) || [])[1]);
          }
        }
      }
    }
  }

  // ---- 損傷写真(枠ごとの文字と画像) ----
  async function readPhotoSheet(zip, path, doc, g, out, sym4name) {
    // 「写真番号」の見出しを探し、その右の帯(次の見出しまで)を1枚分の枠とする
    const heads = [];
    for (const [r, m] of g) for (const [c, v] of m) if (nk(v) === '写真番号') heads.push({ r, c });
    const slots = [];
    heads.forEach((h) => {
      const band = heads.filter((x) => x.r === h.r && x.c > h.c).map((x) => x.c);
      // 右端の枠:左隣の枠と同じ幅とみなす(埼玉県様式は1列が細かいので、決まった幅では足りない)
      const left = heads.filter((x) => x.r === h.r && x.c < h.c).map((x) => x.c);
      const c1 = band.length ? Math.min(...band) - 1 : (left.length ? h.c + (h.c - Math.max(...left)) - 1 : h.c + 21);
      const below = heads.filter((x) => x.r > h.r && x.c === h.c).map((x) => x.r);
      const r1 = below.length ? Math.min(...below) - 1 : h.r + 14;
      const f = {};
      for (let r = h.r; r <= Math.min(h.r + 5, r1); r++) {   // 埼玉県様式は見出しが2行おき(写真番号・部材名・損傷の種類)
        const m = g.get(r); if (!m) continue;
        for (const [c, v] of m) {
          if (c < h.c || c > c1) continue;
          const L = nk(v);
          if (LABELS.includes(L) && f[L] == null) { const val = rightOf(g, r, c, 8) != null ? rightOf(g, r, c, 8) : rightOf(g, r, c, 24); if (val != null) f[L] = nk(val); }
        }
      }
      // 前回損傷程度も、見出しの「下」のマスに書いてある(国交省様式その3-2)。この写真の、さらに1回前の点検の程度
      if (!/^[a-e]$/.test(normGrade(f['前回損傷程度']) || '')) {
        f['前回損傷程度'] = null;
        for (let r = h.r; r <= Math.min(h.r + 6, r1) && f['前回損傷程度'] == null; r++) {
          const m = g.get(r); if (!m) continue;
          for (const [c, v] of m) {
            if (c < h.c || c > c1 || nk(v) !== '前回損傷程度') continue;
            const m2 = g.get(r + 1);
            if (m2) for (const [c2, v2] of m2) { if (c2 >= c - 1 && c2 <= Math.min(c + 8, c1) && /^[a-e]$/.test(normGrade(v2) || '')) { f['前回損傷程度'] = nk(v2); break; } }
            break;
          }
        }
      }
      // メモは見出しの「下」の枠に書いてある(国交省様式その3-2・その6)
      if (f['メモ'] == null) {
        for (let r = h.r; r <= r1 && f['メモ'] == null; r++) {
          const m = g.get(r); if (!m) continue;
          for (const [c, v] of m) {
            if (c < h.c || c > c1 || nk(v) !== 'メモ') continue;
            for (let r2 = r + 1; r2 <= Math.min(r + 3, r1); r2++) {
              const m2 = g.get(r2); if (!m2) continue;
              let got = null; for (const [c2, v2] of m2) { if (c2 >= c - 1 && c2 <= c1 && String(v2 == null ? '' : v2).trim()) { got = String(v2).trim(); break; } }
              if (got) { f['メモ'] = got; break; }
            }
            break;
          }
        }
      }
      const no = f['写真番号'];
      if (!no || /^[―-]$/.test(no)) return;
      // 新様式の「前回1」は、さらに前の写真なので使わない。ただし枠は残す(その枠の画像を、となりの写真の枠に入れてしまわないように)
      if (/^前回/.test(no)) { slots.push({ no, older: true, r0: h.r, r1, c0: h.c, c1 }); return; }
      let el = pad4(nk(f['要素番号'] || '')) === nk(f['要素番号'] || '') ? (f['要素番号'] || '') : pad4(nk(f['要素番号'])), sym = '';
      const m2 = /^([A-Z][a-z])(\d{4})/.exec(typeof PED !== 'undefined' ? PED.toAlias(el) : el);
      if (m2) { sym = m2[1]; el = m2[2]; }
      else { sym = sym4name(f['部材名']); el = (el.match(/\d{4}/) || [''])[0]; }
      const spx = f['径間番号'] != null && /^\d{1,2}(-\d{1,2})?$/.test(nk(f['径間番号'])) ? nk(f['径間番号']) : undefined;
      slots.push({ span: spx, no, name: f['部材名'] || '', sym, el, dmg: normDmg(f['損傷の種類']), grade: normGrade(f['損傷程度']), pprev: (/^[a-e]$/.test(normGrade(f['前回損傷程度']) || '') ? normGrade(f['前回損傷程度']) : ''), memo: f['メモ'] && !/^メモ$/.test(f['メモ']) ? String(f['メモ']).replace(/^=.*/, '').replace(/\r\n?/g, '\n').trim() : '', r0: h.r, r1, c0: h.c, c1, image: null });
    });
    await attachImages(zip, path, doc, slots);
    for (const s of slots) {
      if (s.older) continue;
      if (s.image) s.image = await loadImage(zip, s.image.path);
      delete s.r0; delete s.r1; delete s.c0; delete s.c1;
      out.photos.push(s);
    }
  }

  // ---------------- 旧様式(自治体):H26 道路橋定期点検要領の点検表記録様式 ----------------
  //   橋梁:様式１(諸元・部材単位の診断・所見)・様式２(P001…)(状況写真)・様式３〜５
  //   溝橋:記録様式(その１)(諸元・診断)・記録編様式(その４)(健全度判定の写真)
  //   要素番号(Mg0101)や損傷程度(a〜e)はないので、写真・諸元・前回の判定区分と所見を読む
  const OLD_SYM = { 主桁: 'Mg', 横桁: 'Cr', 縦桁: 'St', 床版: 'Ds', 対傾構: 'Cf', 横構: 'Ll', 支承: 'Bh', 支承部: 'Bh', 伸縮装置: 'Ej', 舗装: 'Pm', 路上: 'Pm', 高欄防護柵: 'Gf', 防護柵: 'Gf', 高欄: 'Gf',
    地覆中央分離帯: 'Fg', 地覆: 'Fg', 排水装置: 'Dr', 排水ます: 'Dr', 排水管: 'Dp', 頂版: 'Ct', 側壁: 'Sw', 底版: 'Cb', 翼壁: 'Aw', 継手: 'Eg', 胸壁: 'Ap', 竪壁: 'Ac', 橋台: 'Ac', 橋脚: 'Pw', 落橋防止システム: 'Ss', 添架物: 'Ut', 縁石: 'Cu', 基礎: 'Ff', 橋台橋脚: 'Ac' };
  const oldSym = (name, pos) => { const n = nk(name).replace(/・/g, ''), q = nk(pos).replace(/\d.*$/, '').replace(/・/g, ''); return OLD_SYM[n] || OLD_SYM[q] || OLD_SYM[nk(name).split('・')[0]] || ''; };
  const dms = (s) => { const m = /(\d+)°(\d+)[′'](?:([\d.]+)[″"])?/.exec(nk(s)); return m ? +(+m[1] + +m[2] / 60 + (m[3] ? +m[3] : 0) / 3600).toFixed(5) : ''; };
  function findLabel(g, lab, maxR) { const L = nk(lab); for (const [r, m] of g) { if (maxR && r > maxR) break; for (const [c, v] of m) if (nk(v) === L) return { r, c }; } return null; }
  function belowOf(g, lab, maxR) { const p = findLabel(g, lab, maxR); if (!p) return ''; for (let r = p.r + 1; r <= p.r + 2; r++) { const v = at(g, r, p.c); if (v != null && String(v).trim()) return String(v).trim(); } return ''; }
  function rightVal(g, lab, maxR, lim, r0, r1, c0, c1) {
    let p = null;
    for (const [r, m] of g) { if ((maxR && r > maxR) || (r1 && r > r1)) break; if (r0 && r < r0) continue; for (const [c, v] of m) if (nk(v) === nk(lab) && (!c0 || (c >= c0 && c <= c1))) { p = { r, c }; break; } if (p) break; }
    if (!p) return '';
    const m = g.get(p.r), cs = [...m.keys()].filter((x) => x > p.c && x <= p.c + (lim || 16) && (!c1 || x <= c1)).sort((a, b) => a - b);
    for (const x of cs) { const v = String(m.get(x)).trim(); if (v === '自' || v === '至') continue; return v; }
    return '';
  }
  const mgrOf = (s) => { const t = String(s || '').trim(), m = /\d{4}\s*(\S.*)$/.exec(t); return m ? m[1].trim() : t.replace(/\s+/g, ' '); };
  const ymdOf = (s) => { const m = /(\d{4})[.\/年-](\d{1,2})[.\/月-](\d{1,2})/.exec(String(s || '')); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
  const romanH = (s) => ({ I: 'Ⅰ', II: 'Ⅱ', III: 'Ⅲ', IV: 'Ⅳ' })[nk(s).toUpperCase()] || '';
  const firstDmg = (s) => normDmg(String(s || '').split(/[、,，]/)[0]).replace(/など$/, '');

  async function readOldLocal(zip, sheets, sst, prog) {
    const keys = Object.keys(sheets);
    const k1 = keys.find((k) => k === '様式1') || keys.find((k) => k === '記録様式(その1)');
    if (!k1) return null;
    const load = async (k) => { const x = await XOUT.readXml(zip, sheets[k]); if (!x || x.indexOf('<sheetData') < 0) return null; const doc = new XOUT.SheetDoc(x); return { doc, g: grid(doc, sst), path: sheets[k] }; };
    const S1 = await load(k1); if (!S1) return null;
    const g = S1.g;
    let hasDiag = false; for (const [, m] of g) for (const [, v] of m) if (/部材単位の診断/.test(nk(v))) hasDiag = true;
    if (!hasDiag) return null;
    const isBox = /記録様式/.test(k1);
    prog('旧様式(' + (isBox ? '溝橋' : '橋梁') + ')の調書を読み込み中…');
    const V = isBox ? (l) => rightVal(g, l, 14) : (l) => belowOf(g, l, 40);
    const id = isBox ? rightVal(g, '橋梁ID', 6) : belowOf(g, '橋梁ID', 6);
    const idm = /^\s*(\d{2}\.\d+)\s*,\s*(\d{3}\.\d+)/.exec(id || '');
    const lat = idm ? idm[1] : dms(rightVal(g, '緯度', 6)), lon = idm ? idm[2] : dms(rightVal(g, '経度', 6));
    const kana = (isBox ? rightVal(g, 'フリガナ', 10) : rightVal(g, '(フリガナ)', 10)).replace(/^[(（]|[)）]$/g, '').normalize('NFKC');
    const header = { 橋梁名: V('橋梁名'), フリガナ: kana, 路線名: V('路線名') };
    const yr = V('架設年次');
    const s1 = {
      addrFrom: (V('所在地') || '').split(/～|~/)[0].trim(), office: mgrOf(isBox ? rightVal(g, '管理者', 10) : V('管理者名')), under: isBox ? '' : V('路下条件'),
      detour: isBox ? '' : V('代替路の有無'), roadType: isBox ? '' : V('自専道or一般道'), emergency: isBox ? '' : V('緊急輸送道路'), occupancy: isBox ? '' : V('占用物件(名称)'),
      openYear: yr, length: V('橋長'), totalWidth: V('幅員'), superType: isBox ? V('構造形式') : V('橋梁形式'), facId: id || '',
    };
    Object.keys(s1).forEach((k) => { if (!s1[k]) delete s1[k]; });
    const basic = { name: header['橋梁名'], kana, route: header['路線名'], lat: lat === '' ? '' : String(lat), lon: lon === '' ? '' : String(lon) };
    Object.keys(basic).forEach((k) => { if (!basic[k]) delete basic[k]; });
    const date = ymdOf(isBox ? rightVal(g, '定期点検実施年月日', 12) : V('定期点検実施年月日'));
    // 部材単位の診断と、橋ごとの判定区分・所見
    const diag = { health: romanH(belowOf(g, '(判定区分)', 40)), finding: belowOf(g, '(所見等)', 40), inspector: rightVal(g, '定期点検者', 14), members: [] };
    const hd = findLabel(g, '部材名', 20);
    if (hd) {
      const hm = g.get(hd.r); let hc = 0, kc = 0, nc = 0;
      hm.forEach((v, c) => { const t = nk(v); if (/^判定区分/.test(t) && !hc) hc = c; else if (/^変状の種類/.test(t) && !kc) kc = c; else if (/^備考/.test(t) && !nc) nc = c; });
      let grp = '';
      for (let r = hd.r + 1; r <= hd.r + 14; r++) {
        const m = g.get(r); if (!m) continue;
        if ([...m.values()].some((v) => /健全性の診断\(判定区分/.test(nk(v)))) break;
        const names = [...m.entries()].filter(([c]) => c < hc).sort((a, b) => a[0] - b[0]).map(([, v]) => String(v).trim());
        if (names.length > 1) grp = names[0];
        const name = names[names.length - 1] || '', h = hc ? romanH(m.get(hc) || '') : '';
        if (!name || /^定期点検時/.test(name)) continue;
        if (names.length === 1 && !h && !grp) { grp = name; continue; }
        diag.members.push({ group: names.length > 1 ? names[0] : (names.length === 1 && /構造|部$|その他|本体/.test(name) ? name : grp), name, h, kinds: kc ? String(m.get(kc) || '').trim() : '', note: nc ? String(m.get(nc) || '').replace(/^0$/, '').trim() : '' });
      }
    }
    // 写真
    const photos = [], sheetsRead = {};
    sheetsRead[k1] = '諸元・診断';
    const pk = keys.filter((k) => isBox ? /^記録編?様式\(その4\)$/.test(k) : /^様式2/.test(k));
    for (const k of pk) {
      const S = await load(k); if (!S) continue;
      const G = S.g, slots = [];
      if (!isBox) {
        // 見出しの行(径間番号・写真No・部材名・判定区分・位置・変状の種類)の下の行が値、その下が写真
        const hr = [...G.keys()].filter((r) => [...G.get(r).values()].some((v) => nk(v) === '写真No'));
        hr.forEach((r, i) => {
          const m = G.get(r), starts = [...m.entries()].filter(([, v]) => nk(v) === '径間番号').map(([c]) => c).sort((a, b) => a - b);
          const rEnd = (hr[i + 1] || r + 16) - 1;
          starts.forEach((c0, j) => {
            const c1 = j + 1 < starts.length ? starts[j + 1] - 1 : c0 + (starts.length > 1 ? starts[1] - starts[0] : 18) - 1;
            const f = {}; m.forEach((v, c) => { if (c >= c0 && c <= c1) { const x = at(G, r + 1, c); if (x != null) f[nk(v)] = String(x).trim(); } });
            const no = nk(f['写真No'] || ''); if (!/^\d+$/.test(no)) return;
            const pos = f['位置'] || '', name = f['部材名'] || '', kinds = f['変状の種類'] || '', h = romanH(f['判定区分'] || '');
            const el = (/(\d{4})(?!\d)/.exec(nk(pos)) || [])[1] || '';
            slots.push({ no, span: nk(f['径間番号'] || '') || null, name, sym: oldSym(name, pos), el, dmg: firstDmg(kinds), grade: null, health: h, pos,
              memo: [pos, kinds].filter(Boolean).join(' ') + (h ? '(判定区分' + h + ')' : ''), r0: r + 2, r1: rEnd, c0, c1, image: null });
          });
        });
      } else {
        // 「写真番号」の見出しごとに1枚。右に値、下に写真・所見
        const hs = []; for (const [r, m] of G) for (const [c, v] of m) if (nk(v) === '写真番号') hs.push({ r, c });
        hs.forEach((h0) => {
          const sameRow = hs.filter((x) => x.r === h0.r && x.c > h0.c).map((x) => x.c);
          const c0 = h0.c - 2, c1 = sameRow.length ? Math.min(...sameRow) - 3 : h0.c + 32;
          const below = hs.filter((x) => x.r > h0.r).map((x) => x.r), r1 = below.length ? Math.min(...below) - 1 : h0.r + 32;
          const rv = (lab) => rightVal(G, lab, 0, 14, h0.r, r1, h0.c - 2, c1);
          const no = nk(rv('写真番号')); if (!/^\d+$/.test(no)) return;
          const LB = /^(写真番号|径間番号|部材名|部材番号|損傷の種類|損傷写真|所見)$/, cl = (v) => (LB.test(nk(v)) ? '' : v);
          const name = cl(rv('部材名')), pos = cl(rv('部材番号')), kinds = cl(rv('損傷の種類')), memo = cl(rv('所見')), h = romanH(rv('部材単位の健全性の診断'));
          const el = (/(\d{4})(?!\d)/.exec(nk(pos)) || [])[1] || '';
          slots.push({ no, span: /^\d+$/.test(nk(rv('径間番号'))) ? nk(rv('径間番号')) : null, name, sym: oldSym(name, pos), el, dmg: firstDmg(kinds), grade: null, health: h, pos, memo: memo || [pos, kinds].filter(Boolean).join(' '), r0: h0.r + 1, r1, c0, c1, image: null });
        });
      }
      await attachImages(zip, S.path, S.doc, slots);
      for (const sl of slots) {
        if (sl.image) sl.image = await loadImage(zip, sl.image.path);
        delete sl.r0; delete sl.r1; delete sl.c0; delete sl.c1;
        photos.push(sl);
      }
      sheetsRead[k] = '写真(' + slots.length + '枚)';
    }
    photos.sort((a, b) => (parseInt(a.no, 10) || 0) - (parseInt(b.no, 10) || 0));
    const fy = date ? (date.m >= 4 ? date.y : date.y - 1) : null;
    return {
      header, format: isBox ? '旧様式(溝橋の記録様式その１〜４)' : '旧様式(点検表記録様式 様式１〜５)', sheets: sheetsRead, date, fy,
      members: [], elements: [], grades: new Map(), photos, sono1: { basic, s1 }, localDiag: diag, oldLocal: true,
    };
  }

  function readKirokuDiag(g) {
    const p = findLabel(g, '告示に基づく健全性の診断の区分', 60); if (!p) return null;
    let health = '', finding = '', shoken = '';
    for (let r = p.r; r <= p.r + 3 && !health; r++) { const m = g.get(r); if (!m) continue; for (const [c, v] of m) if (c > p.c && !health) { const h = romanH(v) || (/^[ⅠⅡⅢⅣ]$/.test(nk(v)) ? nk(v) : ''); if (h) health = h; } }
    const longest = (r0, r1, c0) => { let best = ''; for (let r = r0; r <= r1; r++) { const m = g.get(r); if (!m) continue; for (const [c, v] of m) if (c >= c0 && String(v).length > best.length) best = String(v); } return best.length > 15 ? best.trim() : ''; };
    finding = longest(p.r, p.r + 4, p.c + 1);
    const q = findLabel(g, '橋梁診断員所見', 120); if (q) shoken = longest(q.r, q.r + 4, q.c);
    if (!health) { const hm = /診断の区分[はを]?「?\s*(Ⅰ|Ⅱ|Ⅲ|Ⅳ|I{1,3}|IV)\s*」/.exec(finding + shoken); if (hm) health = romanH(hm[1]) || hm[1]; }
    if (!health && !finding && !shoken) return null;
    return { health, finding, shoken };
  }
  // ---------------- 埼玉県様式 別表5(点検調書):調査結果(様式その3)は「部材×番号」ごとの程度の表 ----------------
  const SAI_SYM = { '主桁': 'Mg', '横桁': 'Cr', '縦桁': 'St', '対傾構': 'Cf', '上横構': 'Lu', '下横構': 'Ll', '床版': 'Ds', 'PC定着部': 'Cn', '基礎': 'Ff', '支承本体': 'Bh', '支承': 'Bh',
    'アンカーボルト': 'Ba', '沓座モルタル': 'Bm', '台座コンクリート': 'Bc', '落橋防止構造': 'Ss', '高欄': 'Ra', '防護柵': 'Gf', '地覆': 'Fg', '伸縮装置': 'Ej', '縁石': 'Cu', '舗装': 'Pm', '排水ます': 'Dr', '排水管': 'Dp',
    '下部工': 'Ap', '橋台': 'Ap', '橋脚': 'Pw', '胸壁': 'Ap', '竪壁': 'Ac', '翼壁': 'Aw', '柱部・壁部': 'Pw', '梁部': 'Pb', 'フーチング': 'Ff' };
  const saiDmg = (v) => ELEM.normDmg(String(v == null ? '' : v).normalize('NFKC').replace(/[\s　]/g, '').replace(/^[①-⑳㉑-㉟\d()（）]*/, '').replace(/･/g, '・')).replace(/洗堀/, '洗掘');
  function readSaitamaKekka(g, out, span) {
    // 損傷の見出しの行(①腐食 … 洗堀)
    let hr = null, cols = {}, cK = null, cH = null;
    for (const [r, m] of g) {
      if (r > 40) break;
      const found = [...m.entries()].filter(([c, v]) => /腐食|亀裂|ひびわれ|漏水/.test(nk(v)));
      if (found.length >= 3) { hr = r; for (const [c, v] of m) { const d = saiDmg(v); if (d && c >= 3) cols[c] = d; } break; }
    }
    if (hr == null) return 0;
    for (let r = hr - 2; r <= hr; r++) { const m = g.get(r); if (!m) continue; for (const [c, v] of m) { const L = nk(v); if (/対策区分/.test(L)) cK = c; if (/健全度/.test(L)) cH = c; } }
    if (cK != null) delete cols[cK]; if (cH != null) delete cols[cH];
    let label = '', n = 0;
    for (const [r, m] of g) {
      if (r <= hr) continue;
      const a = m.get(1) != null ? nk(m.get(1)) : '';   // 列は1から(A=1)
      if (/^備考/.test(a)) break;
      if (a) label = a;
      let no = m.get(3) != null ? nk(m.get(3)) : (m.get(2) != null ? nk(m.get(2)) : '');
      if (!label || !/^\d{1,4}$/.test(no)) continue;
      if (no.length === 1 || no.length === 3) no = no.padStart(no.length + 1, '0');
      const sym = SAI_SYM[label] || '';
      const u = { span: span || '1', label, no, sym, g: {}, kubun: cK != null && m.get(cK) != null ? nk(m.get(cK)) : '', health: cH != null && m.get(cH) != null ? String(m.get(cH)).replace(/[\s　]/g, '') : '' };
      Object.keys(cols).forEach((c) => { const v = m.get(+c); const gr = v == null ? '' : nk(v).toLowerCase(); if (/^[a-e]$/.test(gr) || /不可視/.test(gr)) u.g[cols[c]] = /不可視/.test(gr) ? '不可視' : gr; });
      out.units.push(u); n++;
      if (sym && !out.members.has(sym)) out.members.set(sym, { kousyu: '', zairyo: '', name: label, sym });
      // 4桁の番号(支承本体0101 など)は、そのまま要素の程度にする
      if (sym && no.length === 4) {
        const ek = sym + no; if (!out.elements.has(ek)) out.elements.set(ek, { sym, el: no, name: label });
        Object.keys(u.g).forEach((d) => { const k = ek + '|' + d, cur = out.grades.get(k), gr = u.g[d]; if (!cur || (gr !== '不可視' && gr > cur)) out.grades.set(k, gr); });
      }
    }
    // 総合所見・健全度(橋単位)
    const sh = findLabel(g, '総合所見', 12);
    if (sh && !out.kiroku) {
      let health = '', note = '';
      for (let r = sh.r; r <= sh.r + 3; r++) { const m = g.get(r); if (!m) continue; for (const [c, v] of m) { const t = String(v); const raw = t.replace(/[\s　]/g, ''); if (!health && /^[ⅠⅡⅢⅣ]$/.test(raw)) health = raw; if (t.length > 20 && t.length > note.length) note = t.trim(); } }
      if (health || note) out.kiroku = { health, finding: note, shoken: '' };
    }
    return n;
  }
  async function readPrevious(buf, onProgress) {
    const prog = onProgress || (() => {});
    // PDF:77条様式・自治体の点検表記録様式(様式１・様式２)なら文字の位置から読む。それ以外のPDF(データ記録様式)は呼んだ側で読み取り画面へ
    { const u = new Uint8Array(buf instanceof ArrayBuffer ? buf : buf.buffer || buf, 0, 5); if (String.fromCharCode.apply(null, Array.from(u.subarray(0, 4))) === '%PDF') {
      const p = typeof PREV77PDF !== 'undefined' ? await PREV77PDF.read(buf, prog, { oldSym, firstDmg }) : null;
      if (p) return p;
      const e = new Error('様式１・様式２のPDFではありませんでした'); e.code = 'notLocalPdf'; throw e;
    } }
    const JSZipC = (typeof JSZip !== 'undefined') ? JSZip : require('jszip');
    prog('ファイルを開いています…');
    const zip = await JSZipC.loadAsync(buf);
    const sheets = await XOUT.locateSheets(zip);
    const sstF = zip.file('xl/sharedStrings.xml');
    const sst = XOUT.readSST(sstF ? await XOUT.readXml(zip, 'xl/sharedStrings.xml') : '');
    // 旧様式(自治体の点検表記録様式)なら、そちらで読む
    const old = await readOldLocal(zip, sheets, sst, prog);
    if (old) return old;
    const out = { members: new Map(), elements: new Map(), grades: new Map(), photos: [], date: null, format: '', sheets: {}, units: [] };
    const photoSheets = [], spanOut = {}, genSheets = [];
    for (const name of Object.keys(sheets)) {
      const path = sheets[name];
      const f = zip.file(path); if (!f) continue;
      prog('シート「' + name + '」を確認中…');
      const xml = await XOUT.readXml(zip, path);
      if (xml.indexOf('<sheetData') < 0) continue;
      const doc = new XOUT.SheetDoc(xml);
      const g = grid(doc, sst);
      const t = titleOf(g);
      // 点検記録様式のその１:告示に基づく健全性の診断の区分と所見(野帳アプリの前回写真の画面に出す)
      if (!out.kiroku) { const kd = readKirokuDiag(g); if (kd) out.kiroku = kd; }
      const nmN = nk(name);
      // 埼玉県様式 別表5:調査結果(径間ごと)・現地状況写真・道路橋様式1(見出し・点検日)
      if (/^調査結果/.test(nmN) && !/損傷程度/.test(t)) {
        let sp = null; const ks = findLabel(g, '径間番号', 14); if (ks) { const x = rightOf(g, ks.r, ks.c, 8); if (x != null && /^\d{1,2}(-\d{1,2})?$/.test(nk(x))) sp = nk(x); }
        const n = readSaitamaKekka(g, out, sp); if (n) { out.sheets[name] = '調査結果(' + n + '行)'; out.format = '埼玉県様式(別表5)'; continue; }
      }
      if (nmN === '現地状況写真' && /現地状況写真/.test(t)) { genSheets.push({ name, path, doc, g }); continue; }
      if (/^道路橋様式1/.test(nmN)) {
        out.header = out.header || {};
        const hb = findLabel(g, '橋梁名', 8); if (hb) { const v = at(g, hb.r + 2, hb.c); if (v) out.header['橋梁名'] = String(v).trim(); const fk = at(g, hb.r + 3, hb.c); if (fk && /フリガナ/.test(String(fk))) out.header['フリガナ'] = String(fk).replace(/^[（(]?フリガナ[）)]?/, '').trim(); }
        const hr2 = findLabel(g, '路線名', 8); if (hr2) { const v = at(g, hr2.r + 2, hr2.c); if (v) out.header['路線名'] = String(v).trim(); }
        const hd = findLabel(g, '定期点検実施年月日', 14); if (hd && out.date == null) { const v = at(g, hd.r + 1, hd.c); if (typeof v === 'number' || /^\d+(\.\d+)?$/.test(String(v || ''))) out.date = +v; }
        continue;
      }
      if (/損傷程度の評価記入表/.test(t)) {
        // 1つのシートに径間ごとのページが続いている様式(ページの右上の「径間番号」が 1 → 2 と変わる)は、ページごとに径間を分ける
        const pages = spanPages(g), spans = [...new Set(pages.map((x) => x.sp))];
        if (spans.length > 1) spans.forEach((sp) => { const so = spanOut[sp] || (spanOut[sp] = { members: new Map(), elements: new Map(), grades: new Map() }); readGradeTable(g, so, (r) => spanAtRow(pages, r) === sp); });
        else { const sp = spanOf(g); if (sp) { const so = spanOut[sp] || (spanOut[sp] = { members: new Map(), elements: new Map(), grades: new Map() }); readGradeTable(g, so); } }
        const n = readGradeTable(g, out); out.sheets[name] = '評価記入表(' + n + '行)'; if (/その1[12]/.test(t)) out.format = '平成31年様式'; else if (/その3-3/.test(t)) out.format = '新様式'; }
      else if (/損傷程度の評価結果総括/.test(t)) { readSummary(g, out); out.sheets[name] = '総括'; }
      else if (/損傷写真/.test(t)) photoSheets.push({ name, path, doc, g });
      if (out.date == null && /損傷写真|評価結果総括|評価記入表/.test(t)) out.date = findDate(g);
    }
    const name2sym = {};
    out.members.forEach((m) => { if (m.name) name2sym[m.name] = m.sym; });
    Object.keys(ELEM.DEFAULT_MEMBERS).forEach((s) => { const n = ELEM.DEFAULT_MEMBERS[s][2]; if (!name2sym[n]) name2sym[n] = s; });
    for (const p of photoSheets) {
      prog('前回の写真を読み込み中…');
      const before = out.photos.length;
      await readPhotoSheet(zip, p.path, p.doc, p.g, out, (n) => {
        const first = nk(n).split('/')[0];
        return name2sym[first] || name2sym[first.replace(/[(（].*$/, '')] || '';
      });
      const sp = spanOf(p.g);
      for (let i = before; i < out.photos.length; i++) out.photos[i].span = out.photos[i].span || sp;   // 写真の枠の「径間番号」があればそれ
      out.sheets[p.name] = '損傷写真(' + (out.photos.length - before) + '枚)';
      if (out.date == null) out.date = findDate(p.g);
    }
    // 見出しの橋梁名など(基本データの下書きに使う)
    out.header = out.header || {};
    for (const p of photoSheets) {
      for (const [r, m] of p.g) {
        if (r > 10) break;
        for (const [c, v] of m) {
          const L = nk(v).replace(/^歩道橋名$/, '橋梁名');   // 歩道橋の様式は「歩道橋名」
          if (['橋梁名', 'フリガナ', '路線名'].includes(L) && !out.header[L]) { const x = rightOf(p.g, r, c, 20); if (x) out.header[L] = String(x).trim(); }
        }
      }
    }
    // 埼玉県様式(調査結果は部材ごとの表なので要素の程度にできない):損傷写真に書いてある程度を、前回の程度として使う
    if (!out.grades.size && out.photos.length) {
      out.photos.forEach((ph) => {
        if (!ph.sym || !/^\d{4}$/.test(ph.el) || !ph.dmg || !ph.grade) return;
        const ek = ph.sym + ph.el, k = ek + '|' + ph.dmg, cur = out.grades.get(k);
        if (!out.elements.has(ek)) out.elements.set(ek, { sym: ph.sym, el: ph.el, name: ph.name });
        if (!out.members.has(ph.sym)) out.members.set(ph.sym, { kousyu: '', zairyo: '', name: ph.name, sym: ph.sym });
        if (!cur || (ph.grade !== '不可視' && ph.grade > cur)) out.grades.set(k, ph.grade);
      });
      if (out.sheets['調査結果'] || Object.keys(sheets).some((n) => /調査結果/.test(n))) out.format = '埼玉県様式(損傷写真から)';
    }
    // 埼玉県様式の現地状況写真:写真とメモ(今回の現地状況写真の枠の目安に使う)
    out.gen = [];
    for (const p of genSheets) {
      const tmp = { photos: [] };
      await readPhotoSheet(zip, p.path, p.doc, p.g, tmp, () => '');
      tmp.photos.forEach((ph) => { const spx = spanOf(p.g); out.gen.push({ no: ph.no, span: spx || '1', memo: ph.memo || '', image: ph.image || null }); });
      out.sheets[p.name] = '現地状況写真(' + tmp.photos.length + '枚)';
    }
    if (out.units.length && !out.grades.size && !out.photos.length) out.unitsOnly = true;
    if (!out.grades.size && !out.photos.length && !out.units.length) { if (out.kiroku) { out.kirokuOnly = true; return out; } throw new Error('データ記録様式(損傷程度の評価記入表・損傷写真)が見つかりませんでした。'); }
    const d = out.date != null ? XOUT.serialToDate(out.date) : null;
    out.dateObj = d;
    out.fy = d ? (d.m >= 4 ? d.y : d.y - 1) : null;
    const res = {
      header: out.header, format: out.format || '不明', sheets: out.sheets, date: d, fy: out.fy,
      members: [...out.members.values()], elements: [...out.elements.values()], grades: out.grades, photos: out.photos,
      units: out.units.length ? out.units : undefined, gen: out.gen && out.gen.length ? out.gen : undefined, kiroku: out.kiroku || undefined,
    };
    // 複数径間の調書:径間ごとにも分けておく(要素番号は径間ごとに同じ番号が出てくるため)
    const keys = Object.keys(spanOut);
    if (keys.length > 1) {
      res.bySpan = {};
      keys.forEach((k) => {
        const so = spanOut[k];
        res.bySpan[k] = { header: res.header, format: res.format, sheets: {}, date: d, fy: res.fy, members: res.members, elements: [...so.elements.values()], grades: so.grades, photos: out.photos.filter((ph) => ph.span === k) };
      });
    }
    // 埼玉県様式 別表5で径間が複数:調査結果の径間ごとに分ける
    if (!res.bySpan && out.units.length) {
      const us = [...new Set(out.units.map((u) => u.span))];
      if (us.length > 1) { res.bySpan = {}; us.forEach((k) => { res.bySpan[k] = Object.assign({}, res, { bySpan: undefined, units: out.units.filter((u) => u.span === k), photos: out.photos.filter((ph) => !ph.span || ph.span === k) }); }); }
    }
    return res;
  }
  // シートの「径間番号」の値(「1」「1-1」など)
  // ページの右上の「径間番号」(1つのシートに何ページも続く様式):[{ r: 行, sp: '1' }, …]
  function spanPages(g) {
    const out = [];
    for (const [r, m] of g) for (const [c, v] of m) {
      if (nk(v) !== '径間番号') continue;
      // ページの見出し(右に「起点側」などが続く行)だけ。写真の枠の「径間番号」は除く
      const rowTxt = [...m.values()].map(nk).join('|');
      if (!/起点側|橋梁ID|施設ID/.test(rowTxt)) continue;
      const x = rightOf(g, r, c, 12); if (x != null && /^\d{1,2}(-\d{1,2})?$/.test(nk(x))) out.push({ r, sp: nk(x) });
    }
    return out.sort((a, b) => a.r - b.r);
  }
  function spanAtRow(pages, r) { let sp = pages.length ? pages[0].sp : null; for (const p of pages) { if (p.r <= r) sp = p.sp; else break; } return sp; }
  function spanOf(g) {
    for (const [r, m] of g) {
      if (r > 6) break;
      for (const [c, v] of m) if (nk(v) === '径間番号') { const x = rightOf(g, r, c, 12); if (x != null && /^\d{1,2}(-\d{1,2})?$/.test(nk(x))) return nk(x); }
    }
    return null;
  }

  // 別表2(橋梁点検概要一覧表)を作るために、別表5(点検調書)・別表4の「様式-1」と「調査結果」だけを読む(写真は読まないので速い)
  async function readSaitamaForList(buf) {
    const JSZipC = (typeof JSZip !== 'undefined') ? JSZip : require('jszip');
    const zip = await JSZipC.loadAsync(buf);
    const sheets = await XOUT.locateSheets(zip);
    const sstF = zip.file('xl/sharedStrings.xml');
    const sst = XOUT.readSST(sstF ? await XOUT.readXml(zip, 'xl/sharedStrings.xml') : '');
    const out = { members: new Map(), elements: new Map(), grades: new Map(), units: [] };
    const res = { form1: false, name: '', route: '', addr: '', under: '', openYear: '', length: '', width: '', up: '', sub: '', found: '', health: '', date: null, spans: [], notes: [] };
    const str = (v) => (v == null ? '' : String(v).trim());
    const dateOf = (v) => {
      const t = str(v).normalize('NFKC'); if (!t) return null;
      if (/^\d{5}(\.\d+)?$/.test(t)) { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(+t) * 86400000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
      let m = /(\d{4})\s*[.\/年\-]\s*(\d{1,2})\s*[.\/月\-]\s*(\d{1,2})/.exec(t); if (m) return { y: +m[1], m: +m[2], d: +m[3] };
      m = /(令和|平成|昭和|R|H|S)\s*(\d+|元)\s*[.\/年\-]\s*(\d{1,2})\s*[.\/月\-]\s*(\d{1,2})/.exec(t);
      if (m) { const n = m[2] === '元' ? 1 : +m[2]; return { y: ({ 令和: 2018, R: 2018, 平成: 1988, H: 1988, 昭和: 1925, S: 1925 })[m[1]] + n, m: +m[3], d: +m[4] }; }
      return null;
    };
    let order = 0;
    for (const name of Object.keys(sheets)) {
      const nmN = nk(name), path = sheets[name];
      const isF1 = nmN === '様式-1' || nmN === '様式1', isK = /^調査結果/.test(nmN);
      if (!isF1 && !isK) continue;
      if (!zip.file(path)) continue;
      const xml = await XOUT.readXml(zip, path); if (xml.indexOf('<sheetData') < 0) continue;
      const doc = new XOUT.SheetDoc(xml), g = grid(doc, sst);
      if (isF1) {
        const v = (r, c) => str(doc.get(r, c, sst));
        // 見出しの下(または右)の値。様式の決まった場所になければ、見出しの文字から探す
        const by = (lab, dr, fixR, fixC) => { let x = v(fixR, fixC); if (x) return x; const p = findLabel(g, lab, 40); if (!p) return ''; for (let k = dr; k <= dr + 1; k++) { const y = at(g, p.r + k, p.c); if (y != null && !LABELS.includes(nk(y)) && !/^[(（]フリガナ/.test(nk(y))) return str(y); } return ''; };
        if (nk(v(4, 'A')) === '横断歩道橋名') { res.notes.push('歩道橋の様式-1は読めません(橋梁名などは空欄になります)'); continue; }
        res.form1 = true;
        res.name = by('橋梁名', 2, 6, 'A'); res.route = by('路線名', 2, 6, 'O'); res.addr = by('所在地', 2, 6, 'AA');
        res.under = by('路下条件', 1, 9, 'V');
        res.openYear = by('架設年度', 1, 14, 'O'); res.length = by('橋長', 1, 14, 'S'); res.width = by('幅員', 1, 14, 'W');
        res.up = by('上部構造', 1, 15, 'AA'); res.sub = by('下部構造', 1, 15, 'AJ'); res.found = by('基礎構造', 1, 15, 'AR');
        res.health = romanH(by('告示に基づく健全性の診断の区分', 1, 14, 'A')) || '';
        let dv = v(18, 'Y'); if (!dv) { const p = findLabel(g, '定期点検実施年月日', 40); if (p) dv = str(rightOf(g, p.r, p.c, 14)); }
        res.date = dateOf(dv);
      } else {
        let sp = null; const ks = findLabel(g, '径間番号', 14); if (ks) { const x = rightOf(g, ks.r, ks.c, 8); if (x != null && /^\d{1,2}(-\d{1,2})?$/.test(nk(x))) sp = nk(x); }
        order++;
        const before = out.units.length, key = sp || String(order);
        const o2 = Object.assign({}, out, { kiroku: null });
        const n = readSaitamaKekka(g, o2, key);
        if (!n) continue;
        if (!res.health && o2.kiroku && o2.kiroku.health) res.health = romanH(o2.kiroku.health) || o2.kiroku.health;
        let span = res.spans.find((x) => x.label === key); if (!span) { span = { label: key, units: [] }; res.spans.push(span); }
        out.units.slice(before).forEach((u) => span.units.push({ label: u.label, no: u.no, sym: u.sym, k: nk(u.kubun).toUpperCase(), h: romanH(u.health) || (/^[ⅠⅡⅢⅣ]$/.test(u.health) ? u.health : '') }));
      }
    }
    res.spans.sort((a, b) => (parseInt(a.label, 10) || 0) - (parseInt(b.label, 10) || 0));
    if (!res.form1 && !res.spans.length) { const e = new Error('様式-1も調査結果も見つかりません(別表5・別表4のExcelではないようです)'); e.code = 'notSaitama'; throw e; }
    return res;
  }
  return { readPrevious, attachImages, loadImage, oldSym, firstDmg, readSaitamaForList };
})();
// 調書のExcelから、損傷図のシートに貼ってある絵を取り出す [{span, name, title, bytes}]
async function extractDamageFigs(z) {
  var out = [], rd = async function (p) { var f = z.file(p); return f ? f.async('string') : null; };
  var norm = function (base, t) { if (t.charAt(0) === '/') return t.slice(1); var a = base.split('/'); a.pop(); t.split('/').forEach(function (x) { if (x === '..') a.pop(); else if (x !== '.') a.push(x); }); return a.join('/'); };
  var relsOf = async function (p) { var a = p.split('/'), n = a.pop(), x = await rd(a.join('/') + '/_rels/' + n + '.rels'), m = {}; if (!x) return m; (x.match(/<Relationship\b[^>]*>/g) || []).forEach(function (r) { var id = /\bId="([^"]+)"/.exec(r), t = /Target="([^"]+)"/.exec(r); if (id && t) m[id[1]] = norm(p, t[1]); }); return m; };
  var wb = await rd('xl/workbook.xml'); if (!wb) return out; var ssx = await rd('xl/sharedStrings.xml'), ss = ssx ? (ssx.match(/<si>[\s\S]*?<\/si>|<si\/>/g) || []).map(function (x) { return x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<[^>]+>/g, ''); }) : [];
  var wr = await relsOf('xl/workbook.xml'), sh = (wb.match(/<sheet\b[^>]*>/g) || []);
  for (var i = 0; i < sh.length; i++) {
    if (/state="(hidden|veryHidden)"/.test(sh[i])) continue; var nm = (/name="([^"]+)"/.exec(sh[i]) || [])[1] || '', sp = wr[(/r:id="([^"]+)"/.exec(sh[i]) || [])[1]]; if (!sp) continue; var sx = await rd(sp); if (!sx) continue;
    var vals = [], re = /<c\b[^>]*t="s"[^>]*>\s*(?:<f[\s\S]*?<\/f>)?\s*<v>(\d+)<\/v>/g, m, k = 0; while ((m = re.exec(sx)) && k++ < 8) vals.push((ss[+m[1]] || '').replace(/\s/g, '')); var head = vals.join(' ');
    if (!/損傷図/.test(nm + ' ' + head) || /損傷図位置図|記入例/.test(nm)) continue; var dm = /<drawing\b[^>]*r:id="([^"]+)"/.exec(sx); if (!dm) continue; var dp = (await relsOf(sp))[dm[1]]; if (!dp) continue; var dx = await rd(dp), dr = await relsOf(dp), ids = []; if (!dx) continue;
    (dx.match(/r:embed="([^"]+)"/g) || []).forEach(function (q) { var id = /"([^"]+)"/.exec(q)[1]; if (ids.indexOf(id) < 0) ids.push(id); });
    for (var j = 0; j < ids.length; j++) { var ip = dr[ids[j]]; if (!ip || !z.file(ip)) continue; out.push({ sheet: nm, head: head.slice(0, 80), span: (/径間\s*(\d+)/.exec(nm) || [])[1] || '', path: ip, bytes: await z.file(ip).async('uint8array') }); }
  }
  return out;
}

window.PREV = PREV; window.extractDamageFigs = extractDamageFigs;
})();
