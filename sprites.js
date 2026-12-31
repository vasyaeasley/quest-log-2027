/* QUEST LOG 2027 - sprites.js
 * Indexed-palette pixel art engine, hand-authored sprite sheets and the live campfire diorama.
 * Every sprite is a character matrix. Each character indexes PAL. Dark chromatic outlines are
 * derived per pixel from the neighbouring colour, so no sprite ever gets a flat black border. */
(() => {
'use strict';

const PAL = {
  K: '#090a12', k: '#1a1430',
  a: '#1e2436', b: '#2f3850', c: '#4a5778', d: '#6f7fa3', e: '#a3b2cf', f: '#dde6f5',
  1: '#5a1030', 2: '#9c1f3e', 3: '#e83b4a', 4: '#ff7a6b', 5: '#ffd0c0',
  6: '#7a2a1a', 7: '#c4451f', 8: '#ff6229', 9: '#ffae33', 0: '#ffe08a', W: '#fff8e0',
  g: '#6b3d12', h: '#a8651a', i: '#e0a02e', j: '#ffd24c', l: '#fff0a0',
  m: '#0d3b52', n: '#14707f', O: '#1fb0bd', o: '#2de2e6', p: '#a0fbf5',
  q: '#123b2a', r: '#1f6b3a', s: '#35a84c', t: '#4ce062', u: '#b6f58a',
  v: '#2c1450', w: '#5a2a8f', x: '#8a45d6', y: '#b366ff', z: '#e0bfff',
  A: '#2b1a1c', B: '#4a2c22', C: '#7a4a2c', D: '#a8703d', E: '#d6a061',
  F: '#8a6f4e', G: '#c9ab77', I: '#e3cf9f', H: '#f2ede0',
  L: '#16224a', M: '#24408a', N: '#3b74d6', P: '#7fb5ff',
  Q: '#8a4a3a', R: '#c97e5a', S: '#f0b98a',
  T: '#5a0f3a', U: '#c92a6a', V: '#ff7ab0',
  '!': '#59faff', '?': '#ecffff', '*': '#ff243f', '+': '#ff9382', '~': '#bd8aff'
};
const RAMPS = ['abcdef', '12345', '67890W', 'ghijl', 'mnOop', 'qrstu', 'vwxyz', 'ABCDE', 'FGIH', 'LMNP', 'QRS', 'TUV'];
const EMISSIVE = new Set('90WopOy!?*+~'.split(''));
const rgbOf = {};
for (const k in PAL) {
  const n = parseInt(PAL[k].slice(1), 16);
  rgbOf[k] = [n >> 16, (n >> 8) & 255, n & 255];
}
const OUT = rgbOf.K;

/* ---------- raw matrices ---------- */
const RAW = {};

RAW.heart = [
'................',
'................',
'..3443....3332..',
'.344433..333322.',
'.34554333333322.',
'.34544333333322.',
'.34443333333322.',
'.33433333333222.',
'.23333333333221.',
'..333333333221..',
'...3333333221...',
'....33333221....',
'.....333221.....',
'......3221......',
'.......21.......',
'................'];

RAW.shield = [
'................',
'..eeeedffdeeee..',
'..ePPPNNNNNMMd..',
'..ePPNNjjNNMMd..',
'..ePNNNjjNNMMd..',
'..ePNjjljjjMMd..',
'..ePNjjjjiiMMd..',
'..eNNNNjiNNMMd..',
'..eNNNNjiNMMLd..',
'..dNNNNjiNMMLc..',
'...dNNNjiMMLc...',
'....dNNjiMLc....',
'.....dNNMLc.....',
'......dMLc......',
'.......dc.......',
'................'];

RAW.xp = [
'................',
'................',
'......oooo......',
'....oopppooO....',
'...opWWppooOO...',
'..oopWWppoooOn..',
'..opppppoooOOn..',
'..opppooooOOOn..',
'..ooppoooOOOnn..',
'..oooooOOOpOnn..',
'..OoooOOOpoOnn..',
'...OOOOOOOOnn...',
'....OOOnnnnn....',
'......nnmm......',
'................',
'................'];

RAW.coin = [
'................',
'................',
'......jjjj......',
'....jlllljji....',
'...jljjjjjjih...',
'..jljjihhjjjih..',
'..ljjihljjijih..',
'..ljjihljjijih..',
'..ljjihljjijih..',
'..jjjihljjijih..',
'..jjjjiiijjihg..',
'...ijjjjjjihg...',
'....iiiiihhg....',
'......hhhg......',
'................',
'................'];

RAW.soul = [
'................',
'.......p........',
'.......pp.......',
'......opp.......',
'.....oppo..o....',
'....ooppoo.o....',
'....oppppooO....',
'...ooppppppoO...',
'...opkkpkkpoO...',
'...opkkpkkpoO...',
'...oppppppooO...',
'...OoppkppooO...',
'....OoooooOn....',
'..n..OoooOn..n..',
'....n..nn.......',
'................'];

RAW.dumbbell = [
'................',
'................',
'................',
'...432....432...',
'...532....432...',
'.ed532....432ed.',
'.fd532ffff432dc.',
'.fd432eddd432dc.',
'.dc432cccc321cb.',
'.dc432....321cb.',
'...432....321...',
'...321....221...',
'................',
'................',
'................',
'................'];

RAW.pullbar = [
'................',
'................',
'.eddddddddddddc.',
'.effffffffffedc.',
'.dccccccccccccb.',
'.dc.CD....CD.cb.',
'.dc.DE....DE.cb.',
'.dc.99....99.cb.',
'.dc9..9..9..9cb.',
'.dc8..8..8..8cb.',
'.dc.87....87.cb.',
'.dc..........cb.',
'.dc..........cb.',
'.dc..........cb.',
'eddc........dcbb',
'................'];

RAW.chalk = [
'................',
'..........f.....',
'......HHfH......',
'....HfHHfHfe....',
'...UVVVVVVUUT...',
'...TUVVUUUUUT...',
'..yyxxxxxxxwww..',
'..yyxxx99xxwww..',
'..yxxx9009xwwv..',
'..yxxx9889xwwv..',
'..yxxxx99xxwwv..',
'..xxxxxxxxwwwv..',
'...xxxxxxwwwv...',
'....wwwwwwvv....',
'................',
'................'];

RAW.shoe = [
'................',
'................',
'.ff.............',
'.fef....44......',
'.feef..4333.....',
'..feef.43333....',
'.ffeeef433332...',
'..feeef3333322..',
'...feef33H33322.',
'.44333333H33333.',
'.43333333333332.',
'.33222222222221.',
'.ffffffffffffee.',
'..oOoOoOoOoOoO..',
'................',
'................'];

RAW.flame = [
'................',
'.......8........',
'.......88.......',
'......898.......',
'...7..8998......',
'...87.89998.8...',
'..7888999998.8..',
'..788999099988..',
'.7889990099988..',
'.78899000099887.',
'.78990000W09987.',
'.7899000WW09987.',
'..789900WW0987..',
'...7899WW0987...',
'....77889877....',
'................'];

RAW.potion = [
'................',
'......DEDC......',
'......CDCB......',
'......fPPd......',
'......fPPd......',
'.....fPPPPd.....',
'....ePLLLLPd....',
'...eP999999Pd...',
'..eP90W999998d..',
'..eP00999j998d..',
'..eP099W99888d..',
'..eP999999888d..',
'..dP999998887c..',
'...dP8888877c...',
'....dcccccbb....',
'................'];

RAW.hourglass = [
'................',
'...jjjjjjjjih...',
'...hiiiiiiihg...',
'....ePLLLLPd....',
'....ePEEEEPd....',
'....ePIEEDPd....',
'.....ePEDPd.....',
'......ePPd......',
'......ePEd......',
'.....ePLEPd.....',
'....ePLELLPd....',
'....ePLIELPd....',
'....ePIEEDPd....',
'...jjjjjjjjih...',
'...hiiiiiiihg...',
'................'];

RAW.hourglass2 = [
'................',
'...jjjjjjjjih...',
'...hiiiiiiihg...',
'....ePLLLLPd....',
'....ePLLLLPd....',
'....ePLEELPd....',
'.....ePEDPd.....',
'......ePPd......',
'......ePEd......',
'.....ePLEPd.....',
'....ePLIELPd....',
'....ePIEEDPd....',
'....ePIEEDPd....',
'...jjjjjjjjih...',
'...hiiiiiiihg...',
'................'];

RAW.chest = [
'................',
'................',
'................',
'..DEEEEEEEEEDC..',
'.DEDDDDDDDDDDCB.',
'.iDDCDDDDDDCDCh.',
'.jDDDDDDDDDDCCh.',
'.jiiiijjjiiiihg.',
'.hggghjllihgggg.',
'.iDDDDjKKiDDDCh.',
'.iDCCDjKKiCDDCh.',
'.iDDDDhiihDDDCh.',
'.iCDDDDDDDDDCBh.',
'.ijiiiiiiiiihhg.',
'................',
'................'];

RAW.chestOpen = [
'................',
'..DEEEEEEEEEDC..',
'.iDDCDDDDDDCDCh.',
'.jBBBBBBBBBBBBh.',
'.hAAAAAAAAAAAAg.',
'.i00l0W00l0W00h.',
'.ijlj0jljjl0jlh.',
'.jljjjljjijjljh.',
'.jiiiijjjiiiihg.',
'.iDDDDjKKiDDDCh.',
'.iDCCDjKKiCDDCh.',
'.iDDDDhiihDDDCh.',
'.iCDDDDDDDDDCBh.',
'.ijiiiiiiiiihhg.',
'................',
'................'];

RAW.trophy = [
'................',
'...jlljjjjjii...',
'.jijlljjjjiihih.',
'.j.jlljjjjiih.h.',
'.j.jlljjjjiih.h.',
'.ijjljjjjjiihhg.',
'..ijjljjjjiihg..',
'....jljjjiih....',
'.....jjjiih.....',
'......jiih......',
'.......ih.......',
'......jiih......',
'.....jjiihg.....',
'....CDDDDCCB....',
'....BCCCCBBA....',
'................'];

RAW.crown = [
'................',
'................',
'................',
'..j....jj....j..',
'..jj..jlli..ji..',
'..jlj.jlji.jji..',
'..jljjjljjjjih..',
'..jljjjjjjjjih..',
'..jl33jooj33ih..',
'..jj32jOOj32ih..',
'..ijjjjjjjjihh..',
'..hiiiiiiiihhg..',
'................',
'................',
'................',
'................'];

RAW.skull = [
'................',
'................',
'.....ffffee.....',
'...ffffffffed...',
'..fffffffffeed..',
'..ffffffffffed..',
'..fkkkfffkkked..',
'..fk3kfffk3ked..',
'..fkkkfkfkkked..',
'..efffkkkffedd..',
'...effffffedd...',
'....fefefedd....',
'....fkfkfkdc....',
'....efefedec....',
'................',
'................'];

RAW.gear = [
'................',
'......dffe......',
'..ed..dfed..ec..',
'..eeddeeedddcc..',
'...effeeedddc...',
'...dfedddddcc...',
'.deefdaKKadddcc.',
'.ffeddKaaKddccb.',
'.feeddKaaKdcccb.',
'.ddeddaKKadccbb.',
'...eedddddccb...',
'...dedddcccbb...',
'..dddccdccbbbb..',
'..cc..dccb..bb..',
'......ccbb......',
'................'];

RAW.lantern = [
'................',
'......ijih......',
'.....i....h.....',
'.....ijjjih.....',
'....bccccbba....',
'....c900998a....',
'...c900W0998a...',
'...c90WWW098a...',
'...c90WWW098a...',
'...c990W0998a...',
'...c89909988a...',
'....c889988a....',
'....bccccbba....',
'...cddddccbba...',
'................',
'................'];

RAW.scroll = [
'................',
'................',
'..IHHHHHHHHHG...',
'.GIIIIIIIIIIGF..',
'.FGFHHHHHHHHFF..',
'...IHHHHHHHHG...',
'...IHCCCCCHHG...',
'...IHHHHHHHHG...',
'...IHCCCHCCHG...',
'...IHHHHHHHHG...',
'...IHCCCCHHHG...',
'...IIHHHHHHIG...',
'..IHHHHHHHHHHG..',
'..GIIIIIIIIIGF..',
'...FFFFFFFFFF...',
'................'];

RAW.lock = [
'................',
'................',
'.....eeeedd.....',
'....ee....dc....',
'....ee....dc....',
'....ed....dc....',
'...jjjjjjjjii...',
'...jlljjjjjih...',
'...jljjKKjjih...',
'...jjjjKKjjih...',
'...jjjjKKjiih...',
'...jjjjKKjiih...',
'...ijjjjjiiih...',
'...hiiiiiihhg...',
'................',
'................'];

RAW.star = [
'................',
'.......jj.......',
'.......lj.......',
'......jlji......',
'......jlji......',
'.jjjjjjlljiiiih.',
'..jlllljjjjiih..',
'...jlljjjjiih...',
'....jljjjjih....',
'....jjjjjjih....',
'...jljjjjjiih...',
'...jljjiijjih...',
'..jjjii..iijih..',
'..jii......iih..',
'................',
'................'];

RAW.camp = [
'................',
'.......8........',
'......898.......',
'......8998......',
'....8.89998.....',
'....88990998....',
'....89900998....',
'...8990WW0998...',
'...890WWWW098...',
'....890WW098....',
'.CD..890098..DC.',
'.BCDD.7887.DDCB.',
'...BCDDDDDDCB...',
'.DDCCBBAABBCCDD.',
'.CB..........BC.',
'................'];

RAW.bingo = [
'................',
'.eeeeeeeeeeeeec.',
'.ejjjecccecccec.',
'.ejljebbbebbbec.',
'.ejjjecccecccec.',
'.eeeeeeeeeeeeec.',
'.ecccetttecccec.',
'.ebbbetutebbbec.',
'.ecccetttecccec.',
'.eeeeeeeeeeeeec.',
'.ecccecccejjjec.',
'.ebbbebbbejljec.',
'.ecccecccejjjec.',
'.eeeeeeeeeeeeec.',
'.cccccccccccccc.',
'................'];

RAW.chart = [
'................',
'................',
'.e.........poO..',
'.e.........poO..',
'.e.....lji.poO..',
'.e.....lji.poO..',
'.e.....lji.poO..',
'.e.543.lji.poO..',
'.e.432.lji.poO..',
'.e.432.lji.poO..',
'.e.432.lji.poO..',
'.e.432.lji.poO..',
'.e.432.lji.poO..',
'.eeeeeeeeeeeeed.',
'.dccccccccccccc.',
'................'];

RAW.phys130b = [
'................',
'..PPPPPPPPPPN...',
'.MPNNNNNNNNNMH..',
'.MPNNNNjNNNNMH..',
'.MPNNNNNeNNNMH..',
'.MPNNNNNNeNNMH..',
'.MPNNNNNNjjNMH..',
'.MPNNNNNjljiMH..',
'.MPNPNNNjjiiMH..',
'.MPNNPNNNiiNMH..',
'.MPNNNPNPNNNMH..',
'.MPNNNNNNNNNMH..',
'.LMMMMMMMMMMMH..',
'.LGHHHHHHHHHHH..',
'..LMMMMMMMMMM...',
'................'];

RAW.phys135b = [
'................',
'.fffe......ffed.',
'.feed......feed.',
'.4333..jj..4332.',
'.4332.jj...4332.',
'.4332jljj..4332.',
'.4332..lj..4332.',
'.4332.jj...4332.',
'.4332.j....4332.',
'.44332....43322.',
'.34433333333322.',
'..344333333221..',
'...3333322221...',
'.....222211.....',
'................',
'................'];

RAW.chem = [
'......u.........',
'.....ffeeed.....',
'......fLPd......',
'......fLPd......',
'......fLPd......',
'.....fLLPPd.....',
'....fLLuLPPd....',
'...fzzyzzyyyd...',
'..fyyyyuyyyxxd..',
'..fyzyyyyyxxxd..',
'.fyzzyyyuyxxxwd.',
'.fyzyuyyyyxxxwd.',
'.fyyyyyyyxxxwwd.',
'.dxxxxxxxxwwwwc.',
'..dccccccccccb..',
'................'];

RAW.russian = [
'................',
'............fff.',
'...........ffee.',
'.IHHHHHHHHffeed.',
'.IHHHHHHHfffed..',
'.IHH333HHffed...',
'.IH3HH3HffedG...',
'.IHH333HfedGG...',
'.IHH3H3gdHHHG...',
'.IH3HH3gHHHHG...',
'.IHHHHkHHHHHG...',
'.IHCCCCCCCHHG...',
'.IHHHHHHHHHGG...',
'..GGGGGGGGGGF...',
'................',
'................'];

RAW.soundOn = [
'................',
'................',
'................',
'.......f...o....',
'......ff....o...',
'.....ffe.o..o...',
'.dddffee..o..o..',
'.ffeffee..o..o..',
'.ffeffed..o..o..',
'.eddeeed..o..o..',
'.....eed.o..o...',
'......ed....o...',
'.......d...o....',
'................',
'................',
'................'];

RAW.soundOff = [
'................',
'................',
'................',
'.......f........',
'......ff........',
'.....ffe.3...3..',
'.dddffee.33.33..',
'.ffeffee..333...',
'.ffeffed...3....',
'.eddeeed..333...',
'.....eed.33.33..',
'......ed.3...3..',
'.......d........',
'................',
'................',
'................'];

RAW.tent = [
'................',
'................',
'.......ED.......',
'......3443......',
'......3432......',
'.....344332.....',
'.....343A32.....',
'....3443AA32....',
'....343AAA32....',
'...3443A9AA32...',
'...343AA99A32...',
'..3443A9009A32..',
'..343AA9009A32..',
'.33333CDDDC2221.',
'................',
'................'];

/* ---------- diorama props ---------- */
const FLAMES = [[
'.....8......',
'.....88.....',
'....898.....',
'....8998....',
'..8.89998...',
'..8889998...',
'..89990998..',
'.889900998..',
'.8990000998.',
'.89900W0998.',
'889900WW0988',
'88900WWW0988',
'78990WWW0987',
'.789900W987.',
'..78990987..',
'...778877...'], [
'......8.....',
'.....88.....',
'.....898....',
'....8998...8',
'...89998..8.',
'...899998.8.',
'..899099988.',
'..8990009988',
'.88900009988',
'.8990W009998',
'.8990WW00988',
'88990WWW0988',
'78990WWW0987',
'.78990W0987.',
'..78900987..',
'...778877...'], [
'...8........',
'...88....8..',
'...898..88..',
'...8998.88..',
'..8899888...',
'..89999998..',
'.889990998..',
'.8999000998.',
'.8990000998.',
'8899000W0998',
'889900WW0998',
'88900WWW0988',
'78990WWW0987',
'.789900W987.',
'..78990987..',
'...778877...'], [
'............',
'......8.....',
'..8..88.....',
'..8..898....',
'..88.8998...',
'...8899998..',
'..88990998..',
'.8899000998.',
'.89900000988',
'88990W000988',
'88990WW00988',
'8890WWWW0988',
'78990WWW0987',
'.78990W0987.',
'..78900987..',
'...778877...']];

const PROP = {};
PROP.logs = [
'..CC..........DC..',
'.BCDDDD....DDDDCB.',
'..BCCDDDDDDDDCCB..',
'.DDCCBB8998BBCCDD.',
'DECDDDCCBBCCDDDCED',
'CBCCCBBAAAABBCCCBC'];
PROP.backpack = [
'...CDDC..',
'.rsssrr..',
'.rtssrrq.',
'rtssssrrq',
'rsjjjjrrq',
'rsCDDCrrq',
'rsCEDCrrq',
'rsCCCBrqq',
'.rrrrrqq.'];
PROP.lamp = [
'.iji.',
'i...h',
'bcccb',
'c9W9b',
'c0W9b',
'c9W8b',
'bcccb'];
PROP.tomes = [
'.......fd...',
'.......fd...',
'......fyyd..',
'......yzyx..',
'......yyxx..',
'......dxxc..',
'..3443333H..',
'..2333332H..',
'.NPNNNNNNNH.',
'.MNNNNNNMMH.',
'sttssssssssH',
'rsssssssrrrH'];
PROP.rope = [
'.988988987.',
'98898898887',
'78878878876',
'98898898887',
'78878878876',
'.887887887.'];
PROP.chalkMini = [
'.HfHf.',
'VVVUUT',
'yxxxww',
'yx99ww',
'yx98wv',
'xxxwwv',
'.wwwv.'];
PROP.crystal = [
'...p...',
'..pPo..',
'.ppooO.',
'.poooO.',
'ppoooOn',
'ppooOOn',
'pooOOnn',
'.ooOOn.',
'.oOOnn.',
'..OOn..',
'...n...'];
PROP.banner = [
'jdddddddddj',
'.333333332.',
'.343333332.',
'.333393322.',
'.333999322.',
'.339909322.',
'.339009322.',
'.333993322.',
'.333333322.',
'.333333222.',
'.33.333.22.',
'.3...3...2.',
'.....c.....',
'.....dc....',
'.....dc....',
'.....dc....',
'.....dc....',
'.....dc....',
'.....dc....',
'....ddcb...',
'...dcccbb..'];
PROP.chestGilded = [
'.jiDEEEEEDih.',
'jiDDDDDDDDDih',
'jiDDDjljDDDih',
'iiiiijKjiiihh',
'jiDDDjKiDDCih',
'jiDCDDDDDCCih',
'iihhhhhhhhhhg'];
PROP.book = [
'.HHH...HHH.',
'IHHHH.HHHHI',
'IHGGHFHGGHI',
'IHHHHFHHHHI',
'IHGGHFHHGHI',
'CIIIIFIIIIC',
'.CCCCCCCCC.'];
PROP.studyLamp = [
'..jji..',
'.j...i.',
'.cdddb.',
'.f000e.',
'f00W00e',
'f0WWW0e',
'f0WWW9e',
'.f090e.',
'.cdddb.',
'cddccbb'];

/* ---------- compile pipeline ---------- */
const problems = [];
const rampOf = {};
RAMPS.forEach(r => [...r].forEach((ch, i) => { rampOf[ch] = [r, i]; }));
const shift = (ch, by) => {
  const r = rampOf[ch];
  if (!r) return ch;
  return r[0][Math.max(0, Math.min(r[0].length - 1, r[1] + by))];
};

function grid(rows, name) {
  const w = rows[0].length;
  rows.forEach((r, i) => {
    if (r.length !== w) problems.push(`${name} row ${i}: ${r.length} != ${w}`);
    for (const ch of r) if (ch !== '.' && ch !== '_' && !PAL[ch]) problems.push(`${name} row ${i}: unknown "${ch}"`);
  });
  return rows.map(r => [...r]);
}
const clone = g => g.map(r => r.slice());
const blank = n => Array.from({ length: n }, () => Array(n).fill('.'));
// Layers use dots for transparent pixels and omit trailing space.
function stamp(g, x, y, art, flip = false) {
  const rows = art.trim().split(/\s+/);
  const w = Math.max(...rows.map(r => r.length));
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] !== '.') {
      const col = x + (flip ? w - 1 - i : i);
      if (!PAL[row[i]] || !g[y + j] || col < 0 || col >= g[0].length) problems.push(`Invalid pixel ${row[i]} at ${col},${y + j}`);
      else g[y + j][col] = row[i];
    }
  });
}
const remap = (g, map) => g.map(r => r.map(ch => map[ch] || ch));
function padGrid(g, n) {
  const w = g[0].length + n * 2, blank = () => Array(w).fill('.');
  const out = [];
  for (let i = 0; i < n; i++) out.push(blank());
  g.forEach(r => out.push([...Array(n).fill('.'), ...r, ...Array(n).fill('.')]));
  for (let i = 0; i < n; i++) out.push(blank());
  return out;
}

/* Mirror a half sprite, then shift ramps so light comes from the top-left instead of dead centre. */
function mirror(half) {
  const full = half.map(r => r.concat(r.slice().reverse()));
  const h = full.length, w = full[0].length, out = clone(full);
  const empty = (x, y) => x < 0 || y < 0 || x >= w || y >= h || full[y][x] === '.';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = full[y][x];
    if (ch === '.' || ch === 'k' || ch === 'K' || EMISSIVE.has(ch)) continue;
    if (x >= w / 2) {
      if (empty(x + 1, y) || empty(x + 2, y) || empty(x, y + 1)) out[y][x] = shift(ch, -1);
      else if (x > w * 0.72 && (x + y) % 2 === 0) out[y][x] = shift(ch, -1);
    } else if (empty(x, y - 1) || empty(x - 1, y)) out[y][x] = shift(ch, 1);
  }
  return out;
}

function mix(a, b, t) { return [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)); }

function compile(g, opts = {}) {
  const h = g.length, w = g[0].length;
  const rgba = new Uint8ClampedArray(w * h * 4), emit = new Uint8Array(w * h);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h || g[y][x] === '.') ? null : g[y][x];
  const set = (x, y, c, a = 255) => { const i = (y * w + x) * 4; rgba[i] = c[0]; rgba[i + 1] = c[1]; rgba[i + 2] = c[2]; rgba[i + 3] = a; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = at(x, y);
    if (ch) {
      set(x, y, rgbOf[ch]);
      if (EMISSIVE.has(ch)) emit[y * w + x] = 1;
      continue;
    }
    const n = at(x + 1, y) || at(x, y + 1) || at(x - 1, y) || at(x, y - 1);
    if (n) set(x, y, mix(rgbOf[n], OUT, 0.8));
  }
  if (opts.aura) {
    const c = rgbOf[opts.aura], solid = i => rgba[i * 4 + 3] === 255;
    const mark = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (solid(i) || (x + y) % 2) continue;
      if ((x && solid(i - 1)) || (x < w - 1 && solid(i + 1)) || (y && solid(i - w)) || (y < h - 1 && solid(i + w))) mark.push([x, y]);
    }
    mark.forEach(([x, y]) => { set(x, y, c, 230); emit[y * w + x] = 1; });
  }
  // Bleed light onto the mask itself, never blur its outline.
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const ch = g[y][x];
    if (!'!?*+'.includes(ch)) continue;
    for (const i of [y * w + x - 1, y * w + x + 1, (y - 1) * w + x, (y + 1) * w + x]) {
      if (emit[i] || !rgba[i * 4 + 3]) continue;
      for (let c = 0; c < 3; c++) rgba[i * 4 + c] += rgbOf[ch][c] * 0.23;
    }
  }
  return { w, h, rgba, emit };
}

const G = {}, SPR = {};
for (const k in RAW) G[k] = grid(RAW[k], k);
const add = (name, g, opts) => { G[name] = g; SPR[name] = compile(g, opts); };
for (const k in RAW) SPR[k] = compile(G[k]);

/* palette-swapped and damaged variants */
const STONE_MAP = { 1: 'a', 2: 'a', 3: 'b', 4: 'c', 5: 'd' };
const CURSE_MAP = { 1: 'v', 2: 'w', 3: 'x', 4: 'y', 5: 'z' };
add('heartEmpty', remap(G.heart, STONE_MAP));
add('heartHalf', G.heart.map(r => r.map((ch, x) => x >= 8 ? (STONE_MAP[ch] || ch) : ch)));
const crack = (g, pts, ch) => { const o = clone(g); pts.forEach(([x, y]) => { if (o[y][x] !== '.') o[y][x] = ch; }); return o; };
const HEART_CRACK = [[8, 4], [7, 5], [8, 6], [9, 7], [8, 8], [7, 9], [8, 10], [8, 11], [7, 12], [6, 6], [10, 6], [11, 5]];
add('heartCursed', crack(remap(G.heart, CURSE_MAP), HEART_CRACK, 'v'));
add('heartCursedHalf', crack(remap(G.heart, CURSE_MAP).map(r => r.map((ch, x) => x >= 8 && ch !== '.' ? ({ v: 'a', w: 'a', x: 'b', y: 'c', z: 'd' })[ch] : ch)), HEART_CRACK, 'v'));
const SHIELD_CRACK = [[9, 1], [8, 2], [9, 3], [8, 4], [7, 5], [8, 6], [9, 7], [8, 8], [7, 9], [6, 10], [7, 11], [10, 4], [11, 5], [6, 6], [5, 7], [10, 8]];
add('shieldCracked', crack(G.shield, SHIELD_CRACK, 'K'));
const GREY_BLUE = { L: 'a', M: 'b', N: 'c', P: 'd', j: 'd', i: 'c', l: 'e', e: 'd', f: 'e' };
add('shieldEmpty', remap(crack(G.shield, SHIELD_CRACK, 'K'), GREY_BLUE));
{
  const src = remap(G.shield, { l: 'e', j: 'd', i: 'c', P: 'N', N: 'M', M: 'L' }), o = src.map(r => r.map(() => '.'));
  src.forEach((r, y) => r.forEach((ch, x) => {
    if (ch === '.') return;
    const edge = 8 + ((y * 7) % 3) - 1;
    const nx = x < edge ? x - 1 : x + 1, ny = x < edge ? y : y + 1;
    if (o[ny] && nx >= 0 && nx < 16) o[ny][nx] = ch;
  }));
  add('shieldBroken', o);
}
add('trophyBronze', remap(G.trophy, { l: 'S', j: 'R', i: 'D', h: 'C', g: 'B' }));
add('trophySilver', remap(G.trophy, { l: 'f', j: 'e', i: 'd', h: 'c', g: 'b' }));
add('trophyLocked', remap(G.trophy, { l: 'c', j: 'b', i: 'a', h: 'a', g: 'K', D: 'b', C: 'a', B: 'a' }));
add('bookIcon', padGrid(remap(grid(PROP.book, 'book'), {}), 2));
const FLAME_TINT = {
  amber: {},
  cyan: { 7: 'n', 8: 'O', 9: 'o', 0: 'p' },
  emerald: { 7: 'r', 8: 's', 9: 't', 0: 'u' },
  ruby: { 6: '1', 7: '1', 8: '2', 9: '3', 0: '4', W: '5' },
  cursed: { 7: 'v', 8: 'w', 9: 'N', 0: 'y', W: 'z' }
};
for (const t in FLAME_TINT) if (t !== 'amber') add('flame_' + t, remap(G.flame, FLAME_TINT[t]));

/* ---------- The path from chalk runner to shadow sovereign ---------- */
const rankOf = lv => lv >= 18 ? 4 : lv >= 13 ? 3 : lv >= 8 ? 2 : lv >= 4 ? 1 : 0;
const heads = [
  `.....c..b
   ...ccdbbba.a
   .bccdbccbbba
   ..cdbbbbaaaka
   .bbbaakbaakk
   .HIIIIIIGGFF
   .GFFGGGGFFFB
   .abKkkkkkkka
   .aKk!?kk?!Kk
   .kKkn!kk!nKk
   ..bkkkKKkka
   ...nOOnnmm`,
  `....d..c...b
   ..bdcccb.bca
   ...cdbccbcba
   .bccbcbbcbbab
   ..cbbaababba
   .bcaaakbakka
   .eaabkkakkkc
   .dK!kkkkkk!b
   .bKn!?kk?!nK
   .aKKmnkkmnKa
   ..243332222
   ...3422211`,
  `.....34432
   ...34443322.2
   ..3312deed321
   .2.dffedddcb
   ..dfeeffedccb
   ..efedeeedcbb
   .bedeffedddca
   .cdKnOedOnKab
   .bdK!?kk?!Kcb
   ..ckb!cc!bkb
   ..bcdbdbdbca
   ...abcdbcba`,
  `....j......i
   .i..ji.dd.ih.i
   .ji.cjeddiabih
   .ijedcijibcaig
   ..jdcbajabcbh
   ..idbbaiaaabh
   .hijicbgbciihg
   .icK!OnKnO!Kbg
   .hbKn!?K?!nKag
   ..hbakdKdbabg
   ...ibaiajabg
   ....habgbag`,
  `.......~
   ...x..yx...x
   .~.y..~x..~w.y
   .y.wx.~yx.xy.x
   .xwyzx~ywx~xvw
   ..xwyzo~yxxww
   ..wxwb!pxvwxv
   ..xckkOokkabw
   ..wkkkxxkkkav
   ..vbkkvwkkKav
   .wxK!nkkkn!Kwx
   ..wkO!?k?!Okv
   ..vbkmnvnmKaw
   ...wxkkakKvw
   ....bwxvwwb`
];
const bodies = [
  `....Onnnnmmm
   ..IGpoOOnnmGF
   .IHIIGGGIFFGGF
   .GIFFIGIFGFGFF
   .RS.GGFIFGFF.QR
   .QR.GGFEGFmF.QR
   .GF.CDChjhCB.FF
   .RS.nOOnnmmF.RQ
   ..Q.nnnmnmma.Q
   ....nmmammma`,
  `....343322222
   ..eef433332211dc
   .effde2232221ddcb
   .edcccDE2221Ddccb
   .ichicDDECEDCbigb
   ..BB.DCDDCDC..BC
   .GIC.DCCDCBB.CDCB
   .DCB.BBBjiBC.BCBA
   .RQR.DDCgCCB.QRQA
   ..Q.CCBBBBBAC.Q`,
  `.....443333332222
   ...344443332222221
   ..feeed43222221eddcb
   .effddcij23321idedccb
   efedccbeedh1hefedddcb
   jedcbadeffedfeedcbcih
   .hibbaceeddddeccbbhg
   ..ddb.cbeefedcba.cbb
   .efdc.bdceddccca.edcb
   .dcba.hihhljhgig.cbaa
   .bbb.dcbbchhbbabb.bba
   ..a.ecbdcbacdbbabb.a`,
  `......ihbbaaih
   .j...jbcijihabi....i
   .ijedcbabjiabaadccih
   .ljdccbKakjkkabcbbig
   ijcbbacijhphihcbaaahg
   jcbcijcbbioihbbhiiabg
   hijihdcbaajKaabcaighi
   .ghbacdcbaiaabcbabhg
   .jecb.ihccacchig.cbih
   .icba.bajjdjhaab.bbgh
   .hgbb.hihhpohihg.ghba
   .abca.cbaaijaaab.abba
   ..ab.hjcbahhabbih.ab`,
  `...x..wxvbbvwx....x
   .y.xwwxcwxxywbbwwwx.y
   .x~yxcbaab~vkabcbwyxw
   .xwcbvxxvbpavxxvkbwxv
   ywvwxyp~xw!wxy~yvawwxx
   .xyxwcbaw!p!wbcbvxywv
   .wcxabcba~!ykabcbcxw
   .vybawxcbk~kkbcxvbyv
   ..wcb.vwxxvxywv.bcw
   .x~xv.bavw!xvab.wywx
   .xvaw.xwxbpxxwx.vabx
   .vp!v.wbcvxxvbb.v!pv
   ..ov.xcbkbywvkbb.vo`
];
const boots = [
  `...nmma.mmma
   ..nOmma.nnma
   ..nmmma.nmma
   ..FGIF..FGFF
   ..CDCB..BDCB
   .CCDBB..BCBCB
   .BBBBB..BBBBA`,
  `...cbba.bbaa
   ..ccbaa.bbaa
   ..bcba..abba
   ..DEDC..DDCC
   ..CDBB..BCCC
   .DDCCB..BCCDB
   .BBBBB..ABBBA`,
  `..eddcbabcdcc
   ..cdcbakabccb
   .dfedcaa.acddb
   .edccb...bdccb
   .cedba...abccb
   edciba...abbcid
   bbbbaa...aabbbb`,
  `..iccbakabbih
   ..gbbaakaabgh
   .jidcb...bjihb
   .cciba...abhbb
   .bchba...ababb
   idcbig...ahbbih
   hbbbaa...aabbbg`,
  `..xwcbkvkbcxw
   ..wcavvvvabvw
   .xyxbv.x.vbyxw
   .wcbv..v..vabw
   .xvbv.....vabx
   ~wbav.....vabw~
   wvvk.......kvvw`
];
const mantle = `
  .....43333
  ....433332222
  ...433332221122
  ...333322211111
  ..4332221111111
  ..33222111111111
  ..33221111111111
  .3322211111111111
  .3321111111111111
  433211111111111111
  332221111111111111
  33221211111111111
  322..21111.111211
  32...2111...11122
  2.....11.....11.2`;
const shadowCape = `
  ..xy............x...........w
  ...~xw........wx..........wx
  ....yxwwww...xyxv....vwwwxx
  .....xyxxwwwwxwxvwwwwxxxww
  ......wxyxwwwwwwwwwwwwxwv
  ..x....wxxwwvvvvvvvvvwwv...x
  ...x..wwxxxwvvvvvvvvvwww..ww
  ..xxwwwxxwwvvvvvvvvvvvvwwwwx
  .xyxxxxwwwvvvvvvvvvvvvvvwxx
  .xwwwwwwwvvvvvvvvvvvvvvvww
  wwv..wwwvvvvvvvvvvvvvvvvww
  x...wxwwvvvvvvvvvvvvvvvvvww
  ...xywwvvvvvvvvvvvvvvvvvvwwx
  ..xywwvvv.vvvvvvvvvvv.vvvvwx
  .xywwvvv..vvvvvvvvvvvv..vvvww
  .xwv.vv....vvv.vv.vvv....vv.wx
  wv...v....vv...v...vv.....v..w
  v........v..........v`;
const sword = `f
               fe
               .fe
               .fed
               ..fpc
               ...fec
               ...dfec
               ....dec.i
               .....ecj
               .....ijc
               ....ih.ih
               ........C
               .........j`;
const spirit = `..x .~x .p~ .!x .!x .ow .!x .p~ xy~x .vw .x .o`;
const cloakColors = { 4: 'i', 3: 'c', 2: 'L', 1: 'a' };
const WOUND = { n: '2', O: '3', c: 'Q', d: 'R', e: '4', f: '5', x: '2', y: '3' };
const HEX = { '!': '*', '?': '+', '~': '+', p: '+', o: '*', O: '3', n: '2', m: '1', x: '2', y: '3', w: '1', v: 'k', i: '3', j: '4' };
function heroGrid(rank, frame) {
  const g = blank(36), lift = frame & 1;
  if (rank === 0) {
    stamp(g, 5, 9 + lift, `...GG.IIIF
                           .IGF.GF
                           GF..GF
                           ...F`);
    stamp(g, 5, 13 - lift, `D ED. ED.C .DDC ..DC ...DC ....DC .....DC ......DC .......DC`);
  }
  if (rank === 1) stamp(g, 2, 11 + frame, `..4433
                                            .3322233....32
                                            32..3333333321
                                            2....22332221
                                            .......221`);
  if (rank === 2 || rank === 3) {
    const cloth = blank(36);
    stamp(cloth, 7 + lift, 16, mantle);
    stamp(cloth, 2 + lift, 19, `......33
                                .....432
                                .....332
                                ....3322
                                ....3221
                                ...33221
                                ..332221
                                .433221
                                .33221
                                33221
                                321.1
                                31
                                2`);
    stamp(cloth, 24, 22, `332 232 2232 1232 12332 .1222 .11222 ...122 ....12`);
    stamp(g, 0, 0, (rank === 2 ? cloth : remap(cloth, cloakColors)).map(r => r.join('')).join(' '));
  }
  if (rank === 4) stamp(g, 3, 14 + lift, shadowCape, frame >= 2);
  stamp(g, rank < 2 ? 11 : 10, 27, boots[rank]);
  stamp(g, [10, 9, 7, 7, 7][rank], [17, 17, 15, 14, 14][rank] + lift, bodies[rank]);
  stamp(g, rank < 3 ? 11 : 10, (rank === 4 ? 1 : 5) + lift, heads[rank]);
  if (rank === 0) {
    stamp(g, 11, 22 + lift, `..fH .HfHH UUVVT .yxyw .xxyw .wwv`);
    stamp(g, 24, 11 + lift, `.....E ....ED ....DC ...EDC ...DC ..EDC ..DC .EDC .DC EDC DC hDihg .BC .RS .RQ .CB ..i`);
  } else if (rank === 1) {
    stamp(g, 24, 15 + lift, `......p .....p! ....p!O ...p!O ..p!On ..pon .pon iOn..i .jllj ..hi .QR BC i`);
  } else if (rank === 2) {
    stamp(g, 1, 15 + lift, sword);
    stamp(g, 25, 15 + lift, sword, true);
  } else if (rank === 3) {
    stamp(g, 25, 9 + lift, `.....i ....ip ....po ...ipO ...p!n ...pom ..ipo ..p!m ..pom .ipo .p!m .pom ipo ijii..j .iljjh ..hb .dc .bb .i`);
    stamp(g, 3 + (frame >> 1), 11 + frame, `..o .p .! o ..o .p .!o ...!`);
  } else {
    stamp(g, 1, [4, 3, 2, 3][frame], spirit);
    stamp(g, 30, [2, 3, 4, 3][frame], spirit, true);
    stamp(g, frame < 2 ? 17 : 16, 0, frame < 2 ? `y .x` : `x yx`);
  }
  return g;
}
const heroFrames = Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, f) => {
  const g = heroGrid(r, f);
  const cursed = remap(g, HEX);
  stamp(cursed, f & 1 ? 9 : 21, 11 + (f & 1), f & 1 ? '2*3**' : '**33..*');
  stamp(cursed, f < 2 ? 3 : 25, 20 - f, '*..232');
  return { idle: compile(g), cursed: compile(cursed, { aura: '*' }), hurt: compile(remap(g, WOUND)) };
}));
function heroSprite(level, cursed, t, hurt = false) {
  return heroFrames[rankOf(level)][Math.floor(t * 2.2) % 4][cursed ? 'cursed' : hurt ? 'hurt' : 'idle'];
}
for (let f = 0; f < 2; f++) {
  const { idle, cursed, hurt } = heroFrames[0][f];
  SPR['hero' + f] = idle; SPR['heroHurt' + f] = hurt; SPR['heroCursed' + f] = cursed;
  const won = heroGrid(0, f);
  stamp(won, 26, 4 + f, `....W ...W .WlWlW ...W ....W`);
  SPR[f ? 'heroWin1' : 'heroWin'] = compile(won);
}
SPR.heroA = SPR.hero0;

/* ---------- Bestiary. Each row ends at the spine. Relight before adding props. ---------- */
const BOSS_SIZE = 44;
const BOSSES = [];
function beast(name, top, left, details) {
  const rows = left.trim().split(/\s+/).map(r => r.padStart(BOSS_SIZE / 2, '.'));
  while (rows.length < BOSS_SIZE - top) rows.push('.'.repeat(BOSS_SIZE / 2));
  const g = mirror(grid([...Array(top).fill('.'.repeat(BOSS_SIZE / 2)), ...rows], name));
  if (details) details(g);
  add('boss_' + name, g);
  BOSSES.push(name);
}

// The seal is its own image; a locked slot never renders its occupant.
const seal = blank(BOSS_SIZE);
stamp(seal, 3, 2, `
  ....dddeeeeeeeeeeffffffeeeeeeeeedddd
  ..eedcccbbbbbbbbbbbbbbbbbbbbbbbbbcde
  .edcaacdcccccccccccccccccccccccdcaacd
  edcaedccahigahgajighgaihgaihgaiccdeacd
  dbaedbabagagagagahaghahagagagagabbedab
  cbccbadcccccccccccccccccccccccccdaaccb
`);
for (let y = 8; y < 36; y++) {
  const block = (y - 8) % 7;
  const stone = block === 0 ? 'b' : block === 6 ? 'K' : 'a';
  seal[y].fill(stone, 8, 36);
  const seam = y < 15 || y >= 22 && y < 29 ? 18 : 28;
  seal[y][seam] = 'K';
  seal[y][seam + 1] = 'b';
}
for (const x of [3, 35]) {
  for (let y = 8; y < 36; y += 7) stamp(seal, x, y, `dcbbca dbigca cbhgca dbahca cbigca dbbbca baaaaa`, x > 3);
}
for (let y = 2; y < 8; y++) seal[43 - y] = seal[y].map(ch => shift(ch, -1));
for (let i = 0; i < 9; i++) {
  const link = i % 2 ? 'cdde .aabc ...dc' : '.edc dcaed cbbdc .bca';
  stamp(seal, 3 + 4 * i, 7 + 3 * i, link);
  stamp(seal, 36 - 4 * i, 7 + 3 * i, link, true);
}
stamp(seal, 14, 12, `
  .....eddddc
  ...dfedccddcb
  ..dfcbKKKKbdcb
  ..eebK....Kcdb
  ..edb......ccb
  ..ddb......cba
  .jjiiiiiiiiiihg
  jljjiiiiiiihhhhg
  jhggggggggggggig
  ijhhiiihhihhhgig
  ijhihiKKKKhhhgig
  ihhhiKKKKKKihgig
  ihghihKKKKihhgig
  ihhhihgKKghghgig
  hhghigKKKKgghghg
  hhgggggggggggghg
  .hiiiiihhhhhhgg
  ..gggggggggggg`);
add('bossSeal', seal);

// Crypt Sentinel: shackled, low to the ground on six blade-like limbs.
beast('slime', 3, `
  d...........
  dc..........
  cdc....edc
  bcc...edccb
  d.cbc.deccbb
  dc.bacccbaac
  dc...abcdeeddbab
  dc..edbcfedccbab
  dcb.ddaccdcbbaccb
  dc.bacbcihagadefee
  .dcb.cdcbiakbcdeedf
  edcbadcbcbbadefenmn
  edccaccbcaabdecnOnm
  dccbbbbagabdecmnOm
  ecbabcihgbcabdcaba
  dcbacccbaabadcbKKK
  db.acedcbiKbcK!!nK
  ba.dffedcbKkaKn?!K
  ba.dedccbbaKbKKmnK
  cb.eddccba.abkdbKa
  db.cgbabc..akddKKf
  d..aca.de...bcfKw9
  c...cb.cd...bdfKKk
  ....edc.bd....cbKca
  ...edccb.bc...bKdb
  ..edcbb.ab...iaKb
  .edcb...bac..gabb
  .dcb....accc.bck
  dcba....bedc.aa
  dc......decb...
  cb......edb....
  ba......dc.....
  ca......cb.....
  dc.....edc.....
  ecb....ed......
  ed.....d.......
  d..............
`, g => {
  stamp(g, 6, 22, `ig .hi .gi ..h .hi .ig .gh ..i ..ih ...hi ...gi ....g`);
  stamp(g, 29, 9, `.e .c .b dc cb ba`);
});

beast('golem', 1, `
  e.......
  ed......
  dc...d..
  ddc..dc.
  d....edc..cdc
  dd...edcc.sssr
  dec..eddcttssrs
  edcc.eddtsstutss
  edccdcuttsstsrre
  eddccttsrtsrdedd
  eddutsrscsrdcdbc
  uttuutsrdcrbcccb
  tsttsrrcdcbKKKkb
  tsrtsrdecbak9W9K
  rsrcdeedcbabK98K
  edcrdecccabbaKac
  edcbcccbabcddedc
  decbbbcbiibabcbb
  edccbb.ghgbccbaa
  cbbaa..aabedddcc
  decccb..dedcciihg
  edddccbadccchgaaK
  edceccbbcbcgbk9W
  edcdbbcaccbhKk09
  edcabcc.bcciha78
  dcbccbb.bbccihga
  cbbaba..abbccbch
  decddcca..baccccb
  eddcddccb..bbbacb
  ecbdcbcbba.cedcca
  ccbdcbbaba.dccbaa
  cbabbaa.acb.cbba..
  aaaa....ssrtsr..
  tstttsr..
  tsrrcdb..
  srdeccb..
  cdecbb...
  dcccba...
  edddddcb..
  eccdcdbba..
  ccbcbabaa..
`, g => {
  stamp(g, 5, 11, `.u.u uttsrs.t sttsrsts srtrssr .r.rrs .s..sr ....r ....s ....r`);
  stamp(g, 30, 23, `..t.t .ustsr .trrsrr .sr..s .r...r`);
  stamp(g, 17, 19, `a .a .a ..7 ..a .a`);
});

const gear = `
  ....ji
  .j..ji..i
  .ljjiiihi
  ..ihaahg
  jjiacijhih
  iihabdhhig
  ..hgbbgg
  .ijhihigh
  .i..ih..g
  ....hg`;
const scythe = `
  ...j
  ..iji....eeee
  ..hiejjfffffeeee
  ..iljdddcccddeeee
  .ijiihbbbaaa..ddeee
  .hijhg.........ccde
  .igch.............dc
  .hdcb..............c
  ..cb
  ..dc
  ..cb
  ..dc
  ..cb
  ..ih
  ..hg
  ..dc
  ..cb
  ..dc
  ..cb
  ..dc
  ..cb
  ..ih
  ..hg
  ..cb
  ..dc
  ..cb
  ..dc
  ..cb
  ..dc
  ..cb
  ..ih
  ..ig
  ..dc
  ..cb
  ..dc
  ..cb
  ..ih
  ..g`;
beast('automaton', 3, `
  ..
  .
  ..j
  ..ii
  j..ijj
  ji.jliji
  ijjiibch
  jighcbah
  hgbdccbi
  gbcbbahh
  hdbagKKi
  icbK!nKK
  hbaKn?!K
  gacKKnOk
  aibKKKka
  jji....hhdce
  ..ijjjihhhgbdh
  .ijdccgijjijji
  ..hdcbcihabhgc
  edcbbabkbciijji
  db.ihacbhikKKa
  cb.hgbcbiakd!o
  cb.aa.bchaeacO
  jhi...accibKae
  ijhg..bbchjijh
  gbb.....ghbiig
  ab....ebakcac
  d.....dc.akbd
  ..j..ddc.bjji
  ..i..dcc.chgh
  ..h.cdc.bacb.
  ..g.cb..acc..
  ....b...cb...
  ....a...b....
  ........a....
`, g => {
  stamp(g, 1, 2, scythe);
  stamp(g, 25, 12, gear);
  stamp(g, 5, 24, `.cb dcb cb`);
  stamp(g, 1, 24, `ijhgi jljhi jihhg hggbg`);
  stamp(g, 30, 25, `..dc ..cb ..ih .ijii ijigih jg..gi i....i`);
  stamp(g, 8, 29, gear);
});

beast('juggernaut', 2, `
  ....ji
  j..iiij
  ijiihgi
  jiihcba
  jlhbbbbb
  ijjibbadh
  ghigbhaih
  hcbhgbajh
  bbkjihKah
  cbKk*+*Kk
  baKKk**Ka
  j.....bhaaaagh
  ji...ijbgcgcia
  jliijijgbababg
  ijjhjhhgiiijig
  jihgbbaahhhhhg
  hgbacdhjijihhg
  cbacdibdcbghgj
  ggbbcbihaabhhi
  aab..ichibbhhi
  dcb..hhbigjihg
  cba..aabghighg
  ihg..dccbbbabh
  jjihg..ccjjhhhi
  iighb...hgiidci
  hgba...jihgihhh
  bba..ijhggacaaj
  aa..higgbbabbai
  dcbihaacca.b
  cbdbcaabc.a
  jiihggaba..
  iljihhgb...
  hhiccba....
  hgcaba.....
  acbaab.....
  ihihghg....
  jjiigggh....
  ihhgggga....
  baaaaaaa....
`, g => {
  // Steam pipes, slotted breastplate and an asymmetrical, riveted tower shield.
  stamp(g, 9, 6, `edddc dcbbc dcaab ihhgg dcaab dcaab ihhgg dcaab dcaab`);
  stamp(g, 16, 16, `jhhgghgghhig .ihgK**Kghg .hhgK++Kghg .ghgK**Kghg ..hhgKKghg ...jhiihg`);
  stamp(g, 28, 10, `
    ......ji
    ....jjlijh
    ..jliihghhig
    .ijhhgcbagghig
    jlhgbddccbaagi
    jhgabdiaihcbag
    ihabcihKghhbag
    lhaccihKghhcag
    ihacihgKghibag
    ihabighghgibag
    jhbcig***gicag
    ihabh*+W+*hbag
    ihacig***gibag
    jhbcigghggicag
    ihabgh.h.gibag
    ihacghghhgibag
    ihbcagihigbcag
    jhbcbbihibbcag
    ihbbbbiihbbcag
    .igabbihibbag
    .hhgcbihibbg
    ..jhgbihigg
    ...ihgihhg
    ....hhihg
    .....ihg
    ......g`);
  stamp(g, 3, 16, `.ijhhgbc jijjiighh ihhgghiig .hcbabhg ..dhhib ..hghg`);
});

beast('wraith', 1, `
  !..
  p!.
  .oP!
  P....oPP
  pN...p!P
  !PN.NP!N
  ONPNMNjh
  NP!Njijh
  jjiPjip!
  jljijO!p
  .hijjiiij
  .MNMMLML
  .PNMLaaa
  .NMaK!nK
  .MLkKn?!
  p......NLKKmn
  oP...PNMMaKkL
  p!PNNPNNNNMLM
  ONPPNMMLMijiN
  !NMNNMLaaihPO
  NMLMNMabahiop
  MLLNNMMLbkih!
  ML.MLMMLLLijh
  NM.NLMNMLLaBi
  ON.NLM.PNMMML
  oP.NM..NPNMML
  po.ML..NNMNMN
  !..L..PNMNMML
  o.....NNMNMLL
  ...PNMNLMLL
  ...NMM.LMLM
  ..ONML..MNM
  ..NM...NMML
  ..M....NML.
  .o....NML..
  ......ML...
  .....ML....
  .....L.....
  ....N......
`, g => {
  stamp(g, 1, 6, `.....p ....o ...p ..?! .po .!o!! ...p ..p .! .o o?! ..o ...! ...p ..! .po ..o ...! ....p ...p ..! .o .?! ...! ....o ....! ...p`);
  stamp(g, 33, 5, `...o ...p ..p! .! .o ..o ...p ..!?o ....o .....p ....p ...o ...o ..p .! .o! ...o ....! .....p ......p .......o ......p .....p .....o ....o`, true);
  stamp(g, 17, 30, `..N .p ..p?! ...p .o! !`);
});

// The serpent coils behind one inductor and over the other.
const coil = `
  ...ee
  ..dffd
  .deppdc
  ..d!oc
  ..cONb
  .piihhg
  phhggghg
  .gP!PmK
  .phhhhh
  phhggghg
  .gP!PmK
  .piihhh
  phhggghg
  .gP!PmK
  .piihhh
  phhggghg
  .gP!PmK
  ..cONb
  .deccba
  eddcbbaa`;
const serpent = blank(BOSS_SIZE);
stamp(serpent, 3, 10, coil);
stamp(serpent, 6, 13, `
  .............nmL
  .............OnmL
  .............pOmmM
  ..............pOnmML
  ................onmNML
  ..................onmNNMML
  ....................!OmNPNMMML
  .......................!OmMPPNMML
  ..............pOoo!op....!nMNNPNMML
  ...........pOOnnmmmmno!....!nLMNPNML
  .........pOmLMNNNPPNMLmo....OnLLNNMML
  .......pOnMNPPLMmnnmmLNno...OmMLLNMML
  .....pOnMNPPLmO!p....oOMm...mOMLLNMML
  ...pOnMMNPMmOp........o!p..mONMLMNMML
  .pOnMMNPMmnO..............mOMMLMNMML
  oOmMMNPMmnO..............mOMMLMNMML
  OnLMNPMmO!..............mOMMLMNPMML
  nMLNPMmOp.............mOMMLMNPPLmO
  mMLNPMmOp...........mOMMLMNPPPLmO
  mMLNPPMmO!........mOMMLMNPPLmmOp
  nMLMNPPMmnO!poooOMMLMNPPLmmOp
  OnMLMNPPNMLmmmmLLMNPPLmmmOo
  .oOmLLMNPPNNNNNPPPLmmmOop
  ...pOnmmLLMMMMMLmmmOop
  ......pOoOnmmnOoop`);
stamp(serpent, 32, 9, coil, true);
stamp(serpent, 10, 1, `
  .....................p
  ...................p!N
  .................poNNM
  ........p.......p!NNML
  ........pN....poNNMML
  ........oPNppo!NPMML..o!
  ......ponNP!PMNMMML.o!PN
  ....poNMNNP!NMLmmmoPNNM
  ...oPNMLKKKmmmoNPNNNML
  .poNNLK??!oKLmMNPMML
  pNNMLLmmKKmMLmNNL
  OnmKKKKKKaMNnPNML
  ..f..e..fKmNnnNNM
  ..e..d.KKLMNnMPNM
  .....!KKMNPmmMPNM
  ..popLNNPmmOonNPM
  ..nmmmOop...onNPM
  .............onNM`);
stamp(serpent, 24, 28, `.................! ..............poo .........ppooon .....pooonnmm ...poNMnmm .oNMNnm pnNnm nmm`);
add('boss_serpent', serpent);
BOSSES.push('serpent');

beast('chimera', 2, `
  f.......
  ed......
  edc.....
  edc...x~
  dedc.yxx
  deccxyww
  cbwxxwxy
  wxxyxyEE
  wyxzEEED
  wxyEEEDD
  xyDEDDCB
  wxDDkKKB
  wxCBtuuK
  vwCDKtsB
  wxCDCEEG
  xvCDGEBA
  wvCCGfKA
  wvBCDfK3
  xwwBCBK2
  yxvwBCCC
  xxxwwwBA
  wyxxwwxxwvyxw
  vvwwwxwvvwxxw
  DCBAwxwvvvwxy
  CCBAwvwviihih
  CCBwvCCChabii
  DCBA.BCDhiabg
  EDBA.BCCCGFFG
  DDCB..vBCBBCC
  CCB..wvBBBBB
  bba..CCBAA..
  BCB..DCBA...
  DECB.DDCB...
  DCBA.CCBB...
  CCB..DCBB...
  BCB.DDEDCB..
  DDB.fGfGfG..
  fGfG.CBBBA...
`, g => {
  const hydra = `........~ .......xy ..wyyywxw .xzz~xxw .yxyxwvv xywwkkwx yxKtuKvw .KksKvw .xxxywxwv x~xwxwyxw yxwffkwwx .vKKKKvwv ..2ffvwwv ...3.vwxy ....33wxx`;
  const vial = `.DDC .GGF .fNd efNPd f~zyd eyyxd dxxwc .wwv`;
  stamp(g, 2, 10, hydra);
  stamp(g, 33, 12, hydra, true);
  stamp(g, 4, 24, vial);
  stamp(g, 34, 24, vial, true);
  stamp(g, 20, 25, vial);
});

// Five long, independently swaying necks emerge from a translucent slime bath.
const hydraMaw = `
  ......y
  .....zyx
  ...y~yxw
  ..zyxwwv
  .yxwK!uK
  xyvvKtKwv
  xvffKKwxv
  .t.KKfwxv
  .t.xxwwxr
  ...wwxwrs`;
function hydraGrid(phase) {
  const g = blank(BOSS_SIZE);
  for (const [i, x] of [2, 33, 8, 28, 17].entries()) {
    const y = [15, 14, 7, 5, 2][i], dir = i % 2 ? -1 : 1;
    const sway = Math.sin(phase + i * 1.8);
    const base = x + (dir === 1 ? 4 : 0);
    for (let j = 31; j >= y + 8; j--) {
      const bend = Math.round(sway * (31 - j) / 11 + 2 * dir * Math.sin((j - y - 8) / 5));
      stamp(g, base + bend, j, j % 3 ? 'yxwvrs' : 'zyxwtu', dir < 0);
    }
    stamp(g, x + Math.round(sway * (23 - y) / 11), y, hydraMaw, dir < 0);
  }
  stamp(g, 2, 23, `
    ...............u......t
    ..............tst....tut......t
    .......u....ututts..tssrt...tutu
    ....utuutssttsrrstuttrrrststtsrtu
    ...utsssttssrqqrsstssrqrtssrrrsrtt
    ..utrrstsrqqvwvqqrrsrrqvqqrrstrrstst
    ..tsrqqrrqvwxxywvqqrrvwxwwqqrrqqrrstt
    .tsrvvwqqwxyzzyxwwvvwxy~yxwwqvwwqqrsst
    ..rxwwxwwyzyxwyxwwvwwxxxyzyxxwxxxwwrst
    ..wxyxwyzywvvuwwxxxxwwvtwvwyzzzyxwwrs
    .wxyxxwwvvvustssrqqrssttssrvvvwxxyxwr
    .yxwwv.rqstttsssrrqrrsstttssttr.vwxxy
    .xwwv..tsrrqqrrrsstssrrqqrrrst...vwxx
    .wwv...rqqrs..rrqqqqrr..rsqqrr....vwx
    .wvv..rtqrs.....rrrr.....rsqqrr....wx
    .vwxyxwwvw..............wvwxwwxwwwwx
    ...yxxwwv...................wyxxxxw`);
  for (const x of [5, 33]) stamp(g, x, 28, `.iig .ffb .pOc fpppc ftutc ettsb .rqr`);
  for (let i = 0; i < 4; i++) {
    const step = (Math.floor(phase * 1.27) + i * 3) % 8;
    stamp(g, 10 + i * 7, 27 - step, step < 6 ? '.u ust .t' : 't.t');
    stamp(g, [3, 7, 36, 40][i], 35 + step, 't');
  }
  return g;
}
add('boss_hydra', hydraGrid(0));
BOSSES.push('hydra');

beast('furnace', 5, `
  eeeeea........
  dccccc........
  c8898b........
  cdaabb........
  cdaabb........
  c8898b...eeed
  cdcbab..dbbdcb
  eddcbbc.daaaaa
  cbaaaab.cK*+*K
  dccbbcbbaKKKKK
  edddcccbbba789
  dddeeeedddcba6
  debcccbbaacdddcccb
  dcbbddccba6gghiihg
  ecbaabbbba6giieedf
  cba78abaacghiedcb
  cba78ba..aghcdcbaK
  abb66ba..acccbaKK7
  cdbbaaa..aabcbaK78
  bccbbba..aabcbaK89
  ebbaab..bacccbaK78
  dddcba..cbbccbaKK7
  dibibcb..aghcddcba
  dcbbabc..bghiedccb
  eedcbbc..6ghiieedd
  dcbbaba..a6gghiihg
  cbbbbaa..bacbaaaab
  baabaKa..cddcbaabb
  aaKaK....bbaabb...
  8.7.7....a6786a...
  .........bbaabb...
  .........ddccbb...
  .........cbaabb...
  .......ddcccbbb...
  ......ddccbbbbba..
  ......aaaaaaabaa..
`, g => {
  stamp(g, 15, 19, `
    ....eefffe
    ..eff099908d
    .efp98767897c
    .fp976666789c
    efp87..98.788b
    ep987.909.678b
    e098.90W09778b
    d898890WW0987a
    d78990WW00987a
    .c7890009987a
    ..c78899887a
    ...bc6776ab`);
  stamp(g, 2, 19, `ecb ecb dcba dcba ighg hggg dcba dbba 8766 9876 9876 .876 .876 ..76 ...6`);
  stamp(g, 37, 21, `.e..e .dc.dc edccdd eccccb dcbbba .cbbaa ..ab ..89 ..78 ...8`);
});

beast('lich', 1, `
  ....~
  ....yp
  ....xy
  j....i
  ij.j.i
  ijiiij
  hijjjj
  ijihhi
  ffffe
  ffeeff
  feedde
  efekKKe
  dedk~yK
  eedky!K
  eddkKka
  .cdfdeba
  ...efded
  x.......ede
  yx..wx...cd
  xyxwwxyw...
  wyxxwvvvjjj
  wvwwvkdcbhh
  vbab..deecb
  edb..ed..ee
  dc...cd..cb
  db....edeed
  fb...de..be
  ec...cd..dd
  d.....deedb
  cb....d..dd
  efed....dedcd
  e.f.f....a.cb
  c.d.d......ee
  ..e........dd
  ...........cb
  ............ed
  ............cc
  ............db
  ............b
`, g => {
  for (const [x, y, rune] of [[4, 12, '.y ~.y .~ .x'], [34, 7, '~y~ ..y .y ~y~'], [9, 34, '~.y ~y~ ..y .~'], [29, 34, 'y~ .y~ .~ .y'], [19, 1, '~ y ..~']]) stamp(g, x, y, rune);
  stamp(g, 5, 23, `..~ .yy y~yy y!~x .xw`);
  stamp(g, 34, 22, `...y ..y ..~y .~!y~ .y~yx ..wx`);
  stamp(g, 27, 26, `j............i iHeef....eefHi hHGFffedffFGHh hGx~GGeGGy~FGh hG~FGFeGF~FGFg hGxxGFeGFxxGFg gGGFFedceFFGGg ghggghgjhggghg .....ghig`);
});

beast('dragon', 1, `
  .d..................
  .ec.................
  .dcb................
  .dcww...............
  .cbxxw.....e........
  .cbvwxx....dd.......
  .bvvwwxw...cdc...x..
  .bvTvvwxw..bdc..xw..
  .bvTTvvwxw..bccwxwwx
  .avTUTvvwxw.bbcwxxwc
  .bvT12Tvvwxwwcbwxwbc
  .bvT122Tvvwxcwxxwbbc
  .bvT1122Tvvwcbccbaab
  .bvT1112Tvvwbcbccbbc
  .avT11T12Tvwbaakbbca
  .avT1T111TvwbK89Kabb
  .avT1T11TTvbaKk90Kaa
  .avT1T1TTvwbcak78kba
  .avTTT1Tvwcbacaababc
  .bvTTTTTwbcaabcbakKK
  .bvTTvTwbbaabcddcbbc
  .bvTTvvwbaabcdfKKkk6
  .bvTvvwa.babKdfKK789
  .bvv..v..aaaKdfk7890
  .bv.......bbaKdK98W0
  .b.......cbbcbkk0890
  .b......cbwcabbk7899
  ........bewccbaab678
  .......bcwcbacbbaba6
  .......bwcba.bwbcba7
  ......bwcba..bvwcb68
  ......ccbba..bvwba78
  ......cbaa...bcwba67
  ......bbab...acbba67
  .....cbbba....baba66
  .....bcbba....ababb6
  ....cbccba.....babab
  ...ebcfced.....abbba
  ...db.d.cb......aaa.
  ...b..c..a..........
`, g => {
  stamp(g, 18, 24, `...89 .8.90W8 ..890W98 ..890099 ...89098 ..879W98 .8.89009.8 ..890009 ...89098 ..87998.8 .87908 ..8908.8 8.89098 ..798.89 .788.8..7 8..7...8`);
  stamp(g, 30, 32, `...........7 .........78 ........89 ......778 .....778 ..67778 677778`);
});

// A coiled tail, overlapping carapace plates and an upright pair of sickle jaws.
const carapace = `
  ...ljjii
  ..jlihiih
  .ijhggghiG
  gjhCBBCghig
  .gCBCBCggg
  iC.gBBBg.Ch
  h.........g`;
function centipede(frame) {
  const g = blank(BOSS_SIZE);
  for (const [x, y] of [[2, 22], [1, 26], [3, 30], [8, 33], [14, 35], [20, 35], [26, 33], [31, 30], [32, 26], [30, 22], [26, 20], [21, 19], [16, 18]]) {
    stamp(g, x, y + (frame && x % 2 ? -1 : 0), carapace);
  }
  stamp(g, 2, 12, `...i ..jh .jh .ih ih ig ggi .hh ..i .ji .ijh`);
  const head = `
    i..........
    ih.........
    hi.........
    ih.........
    ig....jli
    ih..jljji
    gh.jjhjii
    gjijhghhg
    ijhghghh
    ihgBbbbg
    iiBK**Kb
    .hgK*+*K
    .gBBK*Kb
    ljggBBB
    .jijjhgABf
    .ihhiihAKK
    .hgghigK3K
    .hgg.gKK2K
    .ig..hhKKb
    .jh..ihABg
    .lj...ghgg
    ...Wljj...
    ...lli...
    ...li..
    ...i.`;
  const mask = head.trim().split(/\s+/).map(r => r.padStart(12, '.'));
  stamp(g, 8 + frame, 1, mirror(grid(mask, 'jaws')).map(r => r.join('')).join(' '));
  return g;
}
add('boss_centipede', centipede(0));
add('centipedeCoil', centipede(1));
BOSSES.push('centipede');

// Bake crisp poses once. The base sprite is also the still pose for trophies and reduced motion.
const idlePoses = {};
function animateBoss(kind, speed, pose) {
  const name = 'boss_' + kind, base = G[name];
  const frames = Array.from({ length: 8 }, (_, i) => {
    const g = clone(base), phase = i * Math.PI / 4;
    const pixels = pose(g, i, phase) || g;
    if (i === 0) add(name, pixels);
    return i === 0 ? SPR[name] : compile(pixels);
  });
  idlePoses[kind] = { frames, speed };
}
animateBoss('slime', 5, (g, i) => {
  if (i === 2 || i === 6) {
    const x = i === 2 ? 0 : 34;
    for (let y = 29; y <= 39; y++) g[y].splice(x, 10, ...g[y + 1].slice(x, x + 10));
  }
  if (i === 4) stamp(g, 19, 20, 'opp!po');
});
animateBoss('golem', 3, (g, i, phase) => {
  for (const [x, y] of [[6, 15], [32, 12], [37, 17]]) {
    const sway = Math.round(Math.sin(phase + x));
    stamp(g, x, y, 'r sr .t .r .s');
    stamp(g, x + 1 + sway, y + 4, 'rs r .t .sr .r');
  }
  stamp(g, 11 + i % 3, 22 + 2 * i, '.u ts');
});
animateBoss('automaton', 6, (g, i, phase) => {
  for (const [x, y, dir] of [[25, 12, 1], [8, 29, -1]]) {
    for (let n = 0; n < 3; n++) {
      const angle = phase * dir + n * Math.PI * 2 / 3;
      stamp(g, x + 4 + Math.round(3 * Math.cos(angle)), y + 4 + Math.round(3 * Math.sin(angle)), 'lj ih');
    }
  }
  stamp(g, 7 + i, 4, 'W f');
});
animateBoss('juggernaut', 4, (g, i, phase) => {
  const swing = Math.round(4 * Math.sin(phase));
  for (let j = 0; j < 13; j++) stamp(g, 9 + Math.round(j * swing / 12), 20 + j, j % 3 ? 'ih' : 'ejg');
  const x = 10 + swing, y = 31 - Math.round(Math.abs(swing) / 2);
  stamp(g, x - 6, y, `
    .....jhi
    ....jlihg
    ...ijh88hg
    ...ijh99hg
    ...eijhigb
    d.dechihcbb.d
    eddccbgbbccdc
    .feddcccccde
    ..ffeedddfe
    ....ffffe`);
  stamp(g, 10 + Math.round(Math.cos(phase)), 4 - i % 4, '.c db .b');
});
animateBoss('wraith', 9, (g, i) => {
  if (i % 3) stamp(g, i < 4 ? 6 : 28, 1 + i, '....p ...o ..?! .o ..!op ....! ...! ..o !p', i > 3);
  if (i === 3 || i === 6) stamp(g, 19, 4, '..? .p!p o!?!p');
});
animateBoss('serpent', 8, (g, i) => {
  for (const x of [6, 35]) {
    stamp(g, x, 8 - i % 3, 'o !? !');
    stamp(g, x - 2, 15 + 3 * (i % 4), 'po!?o!');
  }
  stamp(g, 3 + i % 2, 1, i % 2 ? '...p ..! .o! ..!op ....o ...! ..p .o' : 'p!o ...! ..p .?! ...o ....! ...p');
  if (i % 4 < 2) stamp(g, 5, 15, '....o ..p! ..o .?! o');
});
animateBoss('chimera', 4, (g, i) => {
  const side = i < 4 ? 0 : 1;
  if (i % 4 === 2) {
    stamp(g, side ? 35 : 3, side ? 22 : 20, 'ffKKf .212 .3*3 .2f', !!side);
  }
  stamp(g, side ? 37 : 5, 32 + i % 4, 'y x');
  stamp(g, 21 + (i % 2), 30 - i % 3, '~');
});
animateBoss('hydra', 5, (g, i, phase) => hydraGrid(phase));
animateBoss('furnace', 6, (g, i, phase) => {
  for (const x of [10, 33]) {
    const y = 4 - (i + x) % 5;
    stamp(g, x - 2 + Math.round(Math.sin(phase + x)), y, '.c..b bccba .bab');
    stamp(g, x + i % 3 - 1, y, '9');
  }
  stamp(g, 20, 26, i % 4 < 2 ? '0WW0 WWWW 0WW0' : '8998 9009 0990');
  stamp(g, 19 + i % 4, 25 - i % 5, i % 2 ? '9' : 'W');
});
animateBoss('lich', 4, (g, i, phase) => {
  const x = 7 + Math.round(4 * Math.sin(phase)), y = 20 + Math.round(4 * Math.cos(phase));
  stamp(g, x, y, '.~ ~!~ .y');
  stamp(g, 29 + i, 28, i % 2 ? '~ !' : 'y ~ y');
});
animateBoss('dragon', 5, (g, i, phase) => {
  const lift = Math.round(2 * Math.sin(phase));
  for (const x of [0, 34]) {
    const wing = g.slice(0, 29).map(row => row.slice(x, x + 10));
    for (let y = 0; y < 29; y++) g[y].splice(x, 10, ...(wing[y - lift] || Array(10).fill('.')));
  }
  stamp(g, 21 + Math.round(Math.sin(phase) * 2), 32 + i, '9W 98 8');
});

for (const k in PROP) add('p_' + k, padGrid(grid(PROP[k], k), 1));
const flameSets = {};
for (const t in FLAME_TINT) {
  flameSets[t] = [];
  FLAMES.forEach((f, i) => {
    const g = remap(grid(f, 'flame' + i), FLAME_TINT[t]);
    flameSets[t].push(compile(padGrid(g, 1)));
    flameSets[t].push(compile(padGrid(g.map(r => r.slice().reverse()), 1)));
  });
  flameSets[t] = [0, 2, 5, 6, 1, 4, 3, 7].map(i => flameSets[t][i]);
}
const banners = {};
for (const [t, m] of Object.entries({ amber: {}, cyan: { 2: 'n', 3: 'O', 4: 'o' }, emerald: { 2: 'r', 3: 's', 4: 't' }, ruby: { 2: '1', 3: '2', 4: '3' } })) banners[t] = compile(padGrid(remap(grid(PROP.banner, 'banner'), m), 1));

/* ---------- canvas helpers ---------- */
const canvasCache = {}, urlCache = {};
function toCanvas(spr, scale = 1) {
  const c = document.createElement('canvas');
  c.width = spr.w; c.height = spr.h;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(spr.rgba), spr.w, spr.h), 0, 0);
  if (scale === 1) return c;
  const b = document.createElement('canvas');
  b.width = spr.w * scale; b.height = spr.h * scale;
  const x = b.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(c, 0, 0, b.width, b.height);
  return b;
}
function canvasOf(name) { return canvasCache[name] || (canvasCache[name] = toCanvas(SPR[name] || SPR.star)); }
const frameCache = new WeakMap();
function frameOf(sprite) {
  if (!frameCache.has(sprite)) frameCache.set(sprite, toCanvas(sprite));
  return frameCache.get(sprite);
}
function drawHero(canvas, level, cursed, t = 0) {
  if (!canvas) return;
  const c = canvas.getContext('2d'), { width, height } = canvas;
  c.clearRect(0, 0, width, height);
  c.imageSmoothingEnabled = false;
  const sprite = frameOf(heroSprite(level, cursed, t));
  // Drop the spare bottom row before 32px sampling so the visor never disappears.
  c.drawImage(sprite, 0, 0, sprite.width, height === 32 ? 35 : sprite.height, 0, 0, width, height);
}
function url(name, scale = 4) {
  const key = name + '@' + scale;
  return urlCache[key] || (urlCache[key] = toCanvas(SPR[name] || SPR.star, scale).toDataURL('image/png'));
}
/* size is the CSS pixel size; art stays on an integer multiple of its native grid */
function img(name, size = 32, cls = '', alt = '') {
  const s = SPR[name] || SPR.star;
  const w = size, h = Math.round(size * s.h / s.w);
  return `<img class="px ${cls}" src="${url(name)}" width="${w}" height="${h}" alt="${alt}"${alt ? '' : ' aria-hidden="true"'} draggable="false">`;
}

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

/* Tileable carved-stone textures for the page and panels */
function texture(kind) {
  const n = 32, c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d');
  const put = (px, py, col) => { x.fillStyle = col; x.fillRect(px, py, 1, 1); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = hash(i, j);
    if (kind === 'brick') {
      const row = Math.floor(j / 8), off = row % 2 ? 8 : 0, bx = (i + off) % 16, by = j % 8;
      const id = hash(Math.floor(((i + off) % 32) / 16) + 3, row + 9);
      let col = id > 0.6 ? '#10141d' : id > 0.3 ? '#0e121a' : '#0d1018';
      if (by === 7 || bx === 15) col = '#07090e';
      else if (by === 0 || bx === 0) col = '#161b27';
      else if (r > 0.93) col = '#151a26';
      else if (r < 0.05) col = '#090c12';
      put(i, j, col);
    } else {
      put(i, j, r > 0.965 ? '#1a1f2d' : r < 0.03 ? '#11151f' : '#151924');
    }
  }
  const b = document.createElement('canvas');
  b.width = b.height = n * 3;
  const bx = b.getContext('2d');
  bx.imageSmoothingEnabled = false;
  bx.drawImage(c, 0, 0, n * 3, n * 3);
  return b.toDataURL('image/png');
}

/* ================================================================
 * LIVE CAMPFIRE DIORAMA - 96x56 software renderer
 * Albedo and light-class buffers are composed each frame, then lit with quantised,
 * Bayer-dithered light so the glow reads as pixel art and not as a CSS gradient.
 * ================================================================ */
const W = 96, H = 56, HORIZON = 42;
const C_EMIT = 0, C_SKY = 1, C_FAR = 2, C_NEAR = 3;
const alb = new Uint8ClampedArray(W * H * 3), cls = new Uint8Array(W * H);
const bgAlb = new Uint8ClampedArray(W * H * 3), bgCls = new Uint8Array(W * H).fill(C_SKY);

const hex = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const px = (x, y, c, k, buf = alb, kb = cls) => {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = y * W + x;
  buf[i * 3] = c[0]; buf[i * 3 + 1] = c[1]; buf[i * 3 + 2] = c[2]; kb[i] = k;
};

(function buildBackdrop() {
  const bands = ['#0b0d18', '#10122a', '#171a3a', '#23224a', '#35285a', '#4a2f5f'].map(hex);
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < W; x++) {
    const f = Math.pow(y / HORIZON, 1.25) * (bands.length - 1), i = Math.floor(f);
    px(x, y, bands[Math.min(bands.length - 1, i + (f - i > bayer(x, y) ? 1 : 0))], C_SKY, bgAlb, bgCls);
  }
  const face = ['#39435c', '#414c68', '#343d55'].map(hex), lit = hex('#5c6a8c'), dark = hex('#1a2032'), crackC = hex('#252c40');
  const moss = ['#1f6b3a', '#2a8443', '#35a84c', '#7fd066'].map(hex);
  for (let y = HORIZON; y < H; y++) for (let x = 0; x < W; x++) {
    const d = y - HORIZON, rowH = 5, row = Math.floor(d / rowH), by = d % rowH;
    const bw = 13 + row * 2, off = row * 7 + 3, bx = (x + off) % bw, id = Math.floor((x + off) / bw);
    let c = face[Math.floor(hash(id, row) * 3)];
    if (by === rowH - 1 || bx === bw - 1) c = dark;
    else if (by === 0 || bx === 0) c = lit;
    else if (hash(x, y) > 0.9) c = crackC;
    if (hash(id + 5, row + 2) > 0.7 && bx - 4 === Math.floor(by * 1.4)) c = dark;
    px(x, y, c, C_NEAR, bgAlb, bgCls);
    const m = hash(Math.floor(x / 3), 77), depth = m > 0.35 ? 1 + Math.floor(hash(x, 5) * 3 * m) : 0;
    if (d < depth) px(x, y, moss[d === 0 ? 2 + (hash(x, 8) > 0.6 ? 1 : 0) : d === 1 ? 1 : 0], C_NEAR, bgAlb, bgCls);
    if (d > 4 && by === 0 && hash(id * 3, row * 5) > 0.5 && hash(x, y) > 0.35) px(x, y, moss[1], C_NEAR, bgAlb, bgCls);
  }
  for (let x = 0; x < W; x++) if (hash(x, 31) > 0.72) px(x, HORIZON - 1, moss[hash(x, 32) > 0.5 ? 2 : 1], C_NEAR, bgAlb, bgCls);
})();

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: Math.floor(hash(i, 1) * W), y: Math.floor(Math.pow(hash(i, 2), 1.4) * 27), s: hash(i, 3), p: hash(i, 4) * 6.28,
  c: hex(hash(i, 5) > 0.8 ? '#a0fbf5' : hash(i, 5) > 0.6 ? '#ffe08a' : '#dde6f5')
}));
const ridge = (seed, amp, base, rough) => Array.from({ length: 160 }, (_, x) => {
  const a = x / 160 * Math.PI * 2;
  const n = Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 7 + seed * 2.3) * 0.3 + Math.abs(Math.sin(a * 13 + seed)) * rough;
  return Math.round(base - n * amp);
});
/* Far range: overlapping triangular peaks with one-pixel ledges, wrapped over 160px */
const PEAKS = [[6, 14, 0.8], [30, 20, 0.95], [47, 12, 0.7], [66, 17, 0.85], [88, 11, 0.6], [104, 21, 1], [124, 13, 0.75], [143, 18, 0.9]];
const FAR = Array.from({ length: 160 }, (_, x) => {
  const lift = PEAKS.reduce((m, [p, h, k]) => { const d = Math.min(Math.abs(x - p), 160 - Math.abs(x - p)); return Math.max(m, h - d * k); }, 4);
  return Math.round(37 - lift + (hash(Math.floor(x / 2), 50) > 0.7 ? 1 : 0));
});
const MID = ridge(4.2, 5, 32, 0.35);
const PINES = Array.from({ length: 21 }, (_, i) => ({ x: Math.floor(i * 160 / 21 + hash(i, 40) * 5), h: 8 + Math.floor(hash(i, 41) * 9) }));

const TINTS = {
  amber: { light: [255, 158, 66], ember: ['#ffe08a', '#ffae33', '#ff6229'] },
  cyan: { light: [70, 214, 226], ember: ['#a0fbf5', '#2de2e6', '#1fb0bd'] },
  emerald: { light: [96, 224, 116], ember: ['#b6f58a', '#4ce062', '#35a84c'] },
  ruby: { light: [240, 74, 84], ember: ['#ffd0c0', '#ff7a6b', '#e83b4a'] },
  cursed: { light: [138, 92, 236], ember: ['#e0bfff', '#b366ff', '#5a2a8f'] }
};
for (const t in TINTS) TINTS[t].ember = TINTS[t].ember.map(hex);

function blit(s, x, y, k = C_NEAR, opts = {}) {
  x = Math.round(x); y = Math.round(y);
  for (let j = opts.skip || 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const q = j * s.w + i, a = s.rgba[q * 4 + 3];
    if (!a) continue;
    const X = x + i, Y = y + j;
    if (opts.tone) { px(X, Y, opts.tone, k); continue; }
    px(X, Y, [s.rgba[q * 4], s.rgba[q * 4 + 1], s.rgba[q * 4 + 2]], s.emit[q] ? C_EMIT : k);
  }
}

const scene = { cursed: false, wounded: false, hollowed: false, fireflies: false, living: false, level: 1, tint: 'amber', boss: null, bossDead: false };
let cheerUntil = 0, embers = [], smoke = [], ash = [], lastT = 0;
let frameCanvas = null, frameCtx = null, frameImg = null;

function stepParticles(t, dt, tint, still) {
  if (still) return;
  const cheer = t < cheerUntil;
  if (!scene.hollowed && Math.random() < dt * (cheer ? 40 : scene.cursed ? 3 : 7)) embers.push({ x: 45 + Math.random() * 7, y: 36, vx: (Math.random() - 0.5) * (cheer ? 16 : 5), vy: -9 - Math.random() * (cheer ? 22 : 9), l: 0, m: 1.4 + Math.random() * 1.6, c: Math.floor(Math.random() * 3) });
  if (Math.random() < dt * (scene.hollowed ? 3 : 1.7)) smoke.push({ x: 46 + Math.random() * 5, y: 28, l: 0, m: 4.5, p: Math.random() * 6 });
  const step = p => { p.l += dt; return p.l < p.m; };
  embers = embers.filter(p => { p.x += (p.vx + Math.sin(t * 3 + p.y * 0.3) * 3) * dt; p.y += p.vy * dt; return step(p) && p.y > 0; });
  smoke = smoke.filter(p => { p.x += Math.sin(t * 0.8 + p.p) * 2.4 * dt + 1.2 * dt; p.y -= 5.2 * dt; return step(p) && p.y > 0; });
  if (scene.cursed || scene.wounded || scene.hollowed) {
    if (ash.length < 34) ash.push({ x: Math.random() * (W + 20), y: -2, v: 9 + Math.random() * 14, r: Math.random() > 0.45 });
  } else ash.length = Math.min(ash.length, 0);
  ash = ash.filter(p => { p.y += p.v * (p.r ? 2.4 : 0.7) * dt; p.x -= (p.r ? 7 : 2.5) * dt; return p.y < H - 4; });
}

function render(t, still) {
  const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
  const gloomy = scene.cursed || scene.hollowed;
  const tintName = gloomy ? 'cursed' : (TINTS[scene.tint] ? scene.tint : 'amber');
  const tint = TINTS[tintName], cheer = t < cheerUntil;
  if (still) t = 0;
  stepParticles(t, dt, tint, still);
  alb.set(bgAlb); cls.set(bgCls);

  STARS.forEach(s => {
    const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + s.s * 2.4) + s.p);
    if (gloomy && s.s < 0.55) return;
    if (tw < 0.18) return;
    px(s.x, s.y, mix([32, 34, 74], s.c, 0.35 + tw * 0.65), C_EMIT);
    if (s.s > 0.9 && tw > 0.8) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => px(s.x + a, s.y + b, mix([32, 34, 74], s.c, 0.35), C_EMIT));
  });
  const shoot = t % 19;
  if (!still && !gloomy && shoot < 0.7) for (let i = 0; i < 6; i++) px(20 + shoot * 60 - i * 1.5, 4 + shoot * 14 - i * 0.4, mix([221, 230, 245], [30, 30, 70], i / 6), C_EMIT);

  const moonC = gloomy ? [[224, 191, 255], [179, 102, 255], [90, 42, 143]] : [[255, 248, 224], [227, 207, 159], [138, 111, 78]];
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
    const d = x * x + y * y, cut = (x + 2.6) * (x + 2.6) + (y + 1.6) * (y + 1.6);
    const X = 83 + x, Y = 9 + y;
    if (d <= 21 && cut > 15) px(X, Y, d > 17 || x < 1 && cut < 19 ? moonC[1] : moonC[0], C_EMIT);
    else if (d <= 21 && bayer(X, Y) < 0.3) px(X, Y, [35, 36, 72], C_EMIT);
  }

  const sway = still ? 0 : t * 0.35;
  const far = gloomy ? [34, 26, 62] : [38, 44, 84], farLit = gloomy ? [64, 44, 104] : [78, 90, 142], snow = [150, 164, 206];
  for (let x = 0; x < W; x++) {
    const i = Math.floor(x + sway * 0.4 + 400) % 160, h = FAR[i], rise = FAR[(i + 157) % 160] > h;
    for (let y = h; y < HORIZON; y++) {
      let c = y === h ? farLit : far;
      if (y < 22 && bayer(x, y) < (rise ? 1.1 : 0.5) - (y - h) * 0.12) c = rise ? snow : [104, 116, 164];
      else if (rise && y - h < 6 && bayer(x, y) < 0.42 - (y - h) * 0.06) c = farLit;
      else if (y > 34 && bayer(x, y) < (y - 34) / 13) c = gloomy ? [52, 34, 78] : [62, 52, 98];
      px(x, y, c, C_FAR);
    }
  }
  if (scene.boss && !scene.bossDead && SPR['boss_' + scene.boss]) {
    const b = SPR['boss_' + scene.boss], by = 6 + Math.round(Math.sin(t * 0.9));
    const tone = gloomy ? [58, 32, 84] : [42, 38, 78];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const q = Math.floor(y * b.h / 32) * b.w + Math.floor(x * b.w / 32);
      if (!b.rgba[q * 4 + 3]) continue;
      const color = b.emit[q] ? mix(tone, b.rgba.subarray(q * 4, q * 4 + 3), 0.6 + 0.3 * Math.sin(t * 2)) : tone;
      px(58 + x, by + y, color, b.emit[q] ? C_EMIT : C_FAR);
    }
  }
  const mid = gloomy ? [24, 18, 44] : [25, 29, 58], midLit = gloomy ? [42, 28, 68] : [41, 48, 86];
  for (let x = 0; x < W; x++) {
    const h = MID[Math.floor(x + sway * 0.9 + 400) % 160];
    for (let y = h; y < HORIZON; y++) px(x, y, y === h ? midLit : mid, C_FAR);
  }
  const pine = [14, 22, 34], pineLit = [28, 48, 54];
  PINES.forEach(p => {
    const X = ((p.x - Math.floor(sway * 1.5)) % 160 + 160) % 160 - 8;
    if (X > W + 6) return;
    for (let r = 0; r < p.h; r++) {
      const hw = r === 0 ? 0 : 1 + Math.floor((r % 4) * 0.7 + r * 0.2);
      for (let i = -hw; i <= hw; i++) px(X + i, HORIZON - p.h + r, i === -hw && r % 4 > 1 ? pineLit : pine, C_FAR);
    }
  });

  smoke.forEach(p => {
    const f = p.l / p.m, r = 1 + f * 2.2;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= r * r && bayer(p.x + i, p.y + j) < 0.42 * (1 - f)) px(p.x + i, p.y + j, gloomy ? [84, 66, 116] : [96, 100, 128], C_FAR);
  });

  /* camp unlocks, back to front */
  const lights = [], lv = scene.level;
  const P = n => SPR['p_' + n];
  if (lv >= 7) blit(banners[scene.tint] || banners.amber, 84, HORIZON - 19);
  if (lv >= 5) {
    const cy = 13 + Math.sin(t * 1.6) * 1.6;
    blit(P('crystal'), 59, cy); lights.push([63.5, cy + 6, 15, [72, 220, 230], 0.75]);
    if (Math.floor(t * 2.5) % 3 === 0) px(63 + Math.sin(t * 5) * 6, cy + 6 + Math.cos(t * 5) * 6, [160, 251, 245], C_EMIT);
  }
  if (lv >= 3) blit(P('tomes'), 59, HORIZON - 11);
  if (lv >= 4) { blit(P('rope'), 72, HORIZON - 4); blit(P('chalkMini'), 64, HORIZON + 3); }
  if (lv >= 7) { blit(P('chestGilded'), 77, HORIZON + 3); if (Math.sin(t * 3) > 0.6) px(82 + Math.floor(t * 2) % 5, HORIZON + 5, [255, 248, 224], C_EMIT); }
  if (lv >= 2) { blit(P('backpack'), 1, HORIZON - 7); blit(P('lamp'), 9, HORIZON - 5); lights.push([12.5, HORIZON, 13, [255, 176, 84], 0.55 + Math.sin(t * 5) * 0.05]); }

  /* hero */
  const hero = heroSprite(lv, scene.cursed, still ? 0 : t, scene.hollowed || scene.wounded);
  const hop = cheer && !still ? Math.round(Math.abs(Math.sin(t * 8)) * 4) : 0;
  for (let x = 17; x < 33; x++) if (bayer(x, 44) < 0.7) px(x, HORIZON + 1, [18, 22, 36], C_NEAR);
  blit(hero, 8, HORIZON - 32 - hop);

  /* fire */
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, X = 48 + Math.cos(a) * 11, Y = HORIZON + 4 + Math.sin(a) * 3.4;
    if (Math.sin(a) < 0) { px(X, Y, [92, 106, 140], C_NEAR); px(X + 1, Y, [58, 68, 92], C_NEAR); }
  }
  blit(P('logs'), 38, HORIZON - 2);
  const set = flameSets[tintName], fr = set[Math.floor(t * 9) % set.length];
  if (scene.hollowed) blit(fr, 41, HORIZON - 12, C_EMIT, { skip: 12 });
  else if (cheer) { blit(set[Math.floor(t * 11 + 3) % set.length], 41, HORIZON - 21, C_EMIT); blit(fr, 41, HORIZON - 15, C_EMIT); }
  else blit(fr, 41, HORIZON - (scene.cursed ? 11 : 15), C_EMIT, { skip: scene.cursed ? 4 : 0 });
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, X = 47 + Math.cos(a) * 11, Y = HORIZON + 4 + Math.sin(a) * 3.4;
    if (Math.sin(a) >= 0) { px(X, Y, [126, 142, 178], C_NEAR); px(X + 1, Y, [92, 106, 140], C_NEAR); px(X, Y + 1, [58, 68, 92], C_NEAR); px(X + 1, Y + 1, [38, 46, 66], C_NEAR); }
  }
  const flick = Math.sin(t * 11) * 0.05 + Math.sin(t * 7.3) * 0.05 + Math.sin(t * 23) * 0.02;
  const power = scene.hollowed ? 0.4 : scene.cursed ? 0.75 : cheer ? 1.35 : 1;
  lights.push([48.5, HORIZON - 5, (scene.hollowed ? 20 : 46) * (1 + flick), tint.light, power + flick]);

  if (scene.living) {
    blit(P('book'), 17, HORIZON + 4); blit(P('studyLamp'), 29, HORIZON + 1);
    lights.push([33, HORIZON + 5, 24, [255, 204, 120], 0.9]);
    const g = Math.floor(t * 3) % 6;
    px(20 + g, HORIZON + 2 - (g % 3), [255, 240, 160], C_EMIT); px(26 - g, HORIZON + 1 - (g % 2) * 2, [255, 224, 138], C_EMIT);
  }

  embers.forEach(p => { if (p.l / p.m < 0.75 || Math.floor(p.l * 14) % 2) px(p.x, p.y, tint.ember[p.l / p.m > 0.6 ? 2 : p.c], C_EMIT); });
  if (scene.fireflies && !gloomy) for (let i = 0; i < 9; i++) {
    const a = t * (0.35 + hash(i, 60) * 0.4) + i * 2.1, X = 48 + Math.sin(a) * (18 + hash(i, 61) * 26), Y = 27 + Math.sin(a * 1.7 + i) * 9;
    const b = Math.sin(t * 3.2 + i * 1.9);
    if (b > -0.3) { px(X, Y, b > 0.4 ? [255, 240, 160] : [224, 160, 46], C_EMIT); if (b > 0.75) { px(X + 1, Y, [168, 101, 26], C_EMIT); px(X - 1, Y, [168, 101, 26], C_EMIT); } }
  }
  ash.forEach(p => { px(p.x, p.y, p.r ? [96, 92, 156] : [124, 110, 150], C_EMIT); if (p.r) px(p.x - 0.5, p.y + 1, [70, 66, 122], C_EMIT); });

  /* lighting */
  const D = frameImg.data, LV = 7;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = cls[i], o = i * 4;
    let r = alb[i * 3], g = alb[i * 3 + 1], b = alb[i * 3 + 2];
    if (k !== C_EMIT) {
      const amb = k === C_NEAR ? 0.5 : 1, gain = k === C_NEAR ? 1.05 : k === C_FAR ? 0.42 : 0.1, addv = k === C_NEAR ? 26 : k === C_FAR ? 20 : 22;
      let lr = 0, lg = 0, lb = 0;
      for (const L of lights) {
        const dx = x - L[0], dy = (y - L[1]) * 1.25, d = Math.sqrt(dx * dx + dy * dy) / L[2];
        if (d >= 1) continue;
        const q = Math.floor((1 - d) * (1 - d * 0.35) * L[4] * LV + bayer(x, y)) / LV;
        lr += q * L[3][0] / 255; lg += q * L[3][1] / 255; lb += q * L[3][2] / 255;
      }
      r = r * (amb + lr * gain) + lr * addv; g = g * (amb + lg * gain) + lg * addv; b = b * (amb + lb * gain) + lb * addv;
    }
    D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255;
  }
  frameCtx.putImageData(frameImg, 0, 0);
}

let targets = [];
const Diorama = {
  W, H, scene,
  set(s) { Object.assign(scene, s); },
  cheer(sec = 3) { cheerUntil = lastT + sec; },
  attach(canvas) {
    canvas.width = W; canvas.height = H;
    if (!targets.includes(canvas)) targets.push(canvas);
    Diorama.fit(canvas);
  },
  /* Snap to whole device pixels. Overshoot slightly and crop when that is nearly free. */
  fit(canvas) {
    const box = canvas.parentElement; if (!box) return;
    const dpr = window.devicePixelRatio || 1, w = box.clientWidth; if (!w) return;
    const exact = w * dpr / W, up = Math.ceil(exact - 0.001);
    const crop = (up * W - w * dpr) / 2 / up, s = Math.max(1, crop <= 7 ? up : Math.floor(exact));
    canvas.style.width = s * W / dpr + 'px'; canvas.style.height = s * H / dpr + 'px';
  },
  tick(t, still) {
    targets = targets.filter(c => c.isConnected);
    const vis = targets.filter(c => c.offsetParent !== null || c.closest('.modal'));
    if (!vis.length) return;
    if (!frameCanvas) {
      frameCanvas = document.createElement('canvas'); frameCanvas.width = W; frameCanvas.height = H;
      frameCtx = frameCanvas.getContext('2d'); frameImg = frameCtx.createImageData(W, H);
    }
    render(t, still);
    vis.forEach(c => c.getContext('2d').drawImage(frameCanvas, 0, 0));
  }
};

/* ---------- boss actor: idle bob, hurt flash, shatter ---------- */
const flashCache = {};
function flashOf(name, color) {
  const key = name + color;
  if (flashCache[key]) return flashCache[key];
  const s = SPR[name], c = hex(color), r = new Uint8ClampedArray(s.rgba);
  for (let i = 0; i < r.length; i += 4) if (r[i + 3]) { r[i] = c[0]; r[i + 1] = c[1]; r[i + 2] = c[2]; }
  return (flashCache[key] = toCanvas({ w: s.w, h: s.h, rgba: r }));
}
class BossActor {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.width = canvas.height = BOSS_SIZE + 6;
    this.hurtAt = -9; this.shards = null; this.dead = false; this.kind = 'slime'; this.last = 0;
  }
  set(kind, dead) {
    if (!BOSSES.includes(kind)) kind = 'slime';
    if (kind !== this.kind) { this.shards = null; this.hurtAt = -9; }
    this.kind = kind;
    if (!this.shards) this.dead = dead;
  }
  hit() { this.hurtAt = this.last; }
  shatter() {
    const s = SPR['boss_' + this.kind]; this.shards = []; this.dead = true;
    for (let y = 0; y < s.h; y += 4) for (let x = 0; x < s.w; x += 4) {
      this.shards.push({ sx: x, sy: y, x: x + 3, y: y + 3, vx: (x - 20) * 1.6 + (Math.random() - 0.5) * 16, vy: (y - 34) * 1.3 - Math.random() * 14 });
    }
    this.shatterAt = this.last;
  }
  draw(t, still) {
    const c = this.canvas.getContext('2d'), name = 'boss_' + this.kind, dt = Math.min(0.1, t - this.last); this.last = t;
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.imageSmoothingEnabled = false;
    c.fillStyle = 'rgba(4,5,10,.55)';
    const bob = still ? 0 : Math.round(Math.sin(t * 2.6) * 1.4);
    c.fillRect(11 + bob, 46, 28 - bob * 2, 2);
    if (this.shards) {
      const age = t - this.shatterAt;
      if (age < 1.6 && !still) {
        const src = age < 0.12 ? flashOf(name, '#fff8e0') : canvasOf(name);
        this.shards.forEach(p => { p.vy += 95 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (age < 1.1 || Math.floor(t * 20) % 2) c.drawImage(src, p.sx, p.sy, 4, 4, Math.round(p.x), Math.round(p.y), 4, 4); });
        return;
      }
      this.shards = null;
    }
    if (this.dead) { c.drawImage(canvasOf('skull'), 17, 30 + (still ? 0 : Math.round(Math.sin(t * 1.5)))); return; }
    const since = t - this.hurtAt, hurt = !still && since >= 0 && since < 0.42;
    const jx = hurt ? (Math.floor(since * 24) % 2 ? 2 : -2) : 0;
    const idle = idlePoses[this.kind];
    const pose = !still && idle ? idle.frames[Math.floor(t * idle.speed) % idle.frames.length] :
      !still && this.kind === 'centipede' && Math.sin(t * 6) > 0 ? SPR.centipedeCoil : SPR[name];
    const src = hurt && Math.floor(since * 14) % 2 === 0 ? flashOf(name, since < 0.16 ? '#fff8e0' : '#e83b4a') : frameOf(pose);
    /* breathing: the upper body lifts one pixel more than the base */
    const lift = ['wraith', 'lich', 'automaton', 'serpent'].includes(this.kind) ? bob : 0;
    c.drawImage(src, 0, 30, 44, 14, 3 + jx, 33 - lift, 44, 14);
    c.drawImage(src, 0, 0, 44, 30, 3 + jx, 3 - lift - bob, 44, 30 + bob);
    if (hurt && since < 0.32) {
      const head = Math.min(42, Math.floor(since * 350) + 5);
      const tail = Math.max(0, Math.floor((since - 0.16) * 270));
      for (let i = tail; i <= head; i++) {
        const y = 44 - Math.round(i * 0.94), h = i > 7 && i < 33 ? 5 : 3;
        c.fillStyle = '#ff334a'; c.fillRect(4 + i, y - 2, 1, h);
        c.fillStyle = '#fff8e0'; c.fillRect(4 + i, y - 1, 1, h - 2);
      }
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4, r = 3 + since * (i % 2 ? 80 : 50);
        c.fillStyle = i % 2 ? '#ffae33' : '#fff8e0';
        c.fillRect(Math.round(25 + Math.cos(a) * r), Math.round(25 + Math.sin(a) * r), 2, 1);
      }
    }
  }
}

/* ---------- Single-frame cutscenes. The caller owns the clock and canvas. ---------- */
function rect(c, color, x, y, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function disk(c, color, x, y, r, aspect = 1) {
  for (let i = -r; i <= r; i++) {
    const d = Math.round(Math.sqrt(r * r - i * i) * aspect);
    rect(c, color, x - d, y + i, d * 2 + 1);
  }
}
function sky(c, colors) {
  for (let i = 0; i < colors.length; i++) {
    const y = i * 10;
    rect(c, colors[i], 0, y, 192, 10);
    if (i) for (let x = 0; x < 192; x += 4) {
      rect(c, colors[i], x, y - 1, 2);
      rect(c, colors[i - 1], x + 2, y);
    }
  }
}
function drawPenalty(canvas, t = 0) {
  if (!canvas) return;
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  sky(c, ['#270c25', '#49102b', '#69122d', '#921634', '#c41d37', '#e23f3d', '#ed6942']);
  disk(c, '#a41932', 145, 35, 23);
  disk(c, '#eb3439', 145, 35, 20);
  disk(c, '#ff6f49', 145, 35, 17);
  disk(c, '#ffb569', 145, 35, 15);
  for (let i = 0; i < 17; i++) {
    const x = (hash(i, 87) * 239 + 11 * t) % 239 - 47;
    rect(c, i % 2 ? '#92203f' : '#d8333b', x, 13 + hash(i, 64) * 38, 8 + hash(i, 22) * 39, 1 + i % 2);
  }
  for (let x = 0; x < 192; x++) {
    const mesa = Math.abs(x - 29) < 10 || Math.abs(x - 35) < 14 || Math.abs(x - 173) < 6;
    const ridge = 55 + (mesa ? -16 : 0) + Math.sin(x * 0.13) * 3 + hash(x >> 2, 2) * 4;
    rect(c, '#831427', x, ridge, 1, 79 - ridge);
    const dune = 61 + Math.sin(x * 0.054) * 7 + Math.sin(x * 0.1) * 3;
    rect(c, '#ee543c', x, dune, 1, 3);
    rect(c, '#ae2132', x, dune + 2, 1, 30);
    const sand = 77 + Math.cos(x * 0.064) * 7;
    rect(c, '#ff7546', x, sand, 1, 2);
    rect(c, '#d73a33', x, sand + 1, 1, 42);
    const front = 95 + Math.sin(x * 0.05 + 3) * 6;
    rect(c, '#671226', x, front, 1, 25);
    rect(c, '#3a0d21', x, front + 6 + hash(x >> 2, 9) * 4, 1, 23);
  }
  for (let i = 0; i < 67; i++) {
    rect(c, i % 2 ? '#f87840' : '#981f2d', hash(i, 37) * 190, 74 + hash(i, 33) * 24, 2 + hash(i, 34) * 9);
  }
  disk(c, '#671226', 95, 93, 7, 6);
  disk(c, '#2b0a1c', 95, 94, 5, 7);
  const sway = Math.round(Math.sin(t * 2) * 3);
  c.drawImage(canvasOf(Math.sin(t * 6) > 0 ? 'centipedeCoil' : 'boss_centipede'), 52 + sway, 11 + Math.round(Math.sin(t * 4)), 88, 88);
  for (let i = 0; i < 58; i++) {
    const x = (hash(i, 51) * 217 + t * (33 + hash(i, 52) * 46)) % 217 - 25;
    const y = hash(i, 65) * 107 + Math.sin(t * 2 + i) * 4;
    rect(c, i % 3 ? '#ff864f' : '#ffc16a', x, y, i % 6 ? 1 : 10);
  }
}

const dusk = ['#35265d', '#6d3981', '#ac4274', '#e46a65', '#ff9556', '#ffd58a', '#ffab61',
  '#8a4359', '#cb6972', '#573452', '#392343', '#221b38', '#44304a', '#69404d'].map(hex);
const midnight = ['#080d24', '#0d1636', '#132349', '#1d335d', '#274672', '#456598', '#6383ad',
  '#1f3056', '#425d89', '#152343', '#0c172c', '#070e1d', '#17233b', '#29395a'].map(hex);
const nightTints = Array.from({ length: 37 }, (_, n) => dusk.map((color, i) => `rgb(${mix(color, midnight[i], n / 36)})`));
function nightBackdrop(c, p, t) {
  const colors = nightTints[Math.round(p * 36)];
  sky(c, colors.slice(0, 7));
  disk(c, '#ffe29d', 54, 34 + 64 * p, 11);
  for (let i = 0; i < 60; i++) {
    if (hash(i, 71) > p) continue;
    const x = Math.floor(hash(i, 72) * 192), y = Math.floor(hash(i, 73) * 48);
    const twinkle = Math.sin(t * 2 + i);
    rect(c, twinkle > 0 ? '#d7edff' : '#8295c8', x, y);
    if (twinkle > 0.45 && i % 5 === 0) {
      rect(c, '#7496d0', x - 1, y, 3); rect(c, '#7496d0', x, y - 1, 1, 3);
      rect(c, '#eefaff', x, y);
    }
  }
  const moonY = Math.round(70 - p * 52);
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const d = x * x + y * y;
    if (d < 92 && (x - 4) ** 2 + (y + 3) ** 2 > 68) rect(c, d < 76 ? '#fffbdc' : '#ffe5a8', x + 142, y + moonY);
  }
  const star = (t + 5.4) % 8;
  if (p > 0.6 && star < 0.88) {
    for (let i = 0; i < 21; i++) {
      const x = star * 130 - i;
      if (x >= 0 && x < 94) rect(c, i < 3 ? '#fffde2' : i < 11 ? '#a0d9ff' : '#4967a9', 33 + x, 3 + x * 0.31);
    }
  }
  for (let x = 0; x < 192; x++) {
    const h = FAR[(x + 25) % 160] + 23;
    rect(c, colors[7], x, h, 1, 71 - h);
    rect(c, colors[8], x, h, 1, h < 44 ? 3 + hash(x, 22) * 4 : 1);
    const near = MID[x % 160] + 24;
    rect(c, colors[9], x, near, 1, 72 - near);
    rect(c, colors[10], x, 63 + hash(x, 91) * 3, 1, 7);
  }
  rect(c, colors[8], 0, 69, 192, 13);
  for (let i = 0; i < 54; i++) {
    const x = hash(i, 94) * 192 + 3 * Math.sin(t + i);
    rect(c, Math.abs(x - (p > 0.6 ? 142 : 54)) < 13 ? '#ffe6b7' : colors[7], x, 69 + i % 12, 2 + i % 9);
  }
  for (const [x, h] of [[5, 66], [23, 49], [37, 28], [148, 22], [162, 36], [181, 66], [191, 47]]) {
    rect(c, colors[11], x - 1, 78 - h, 3, h + 8);
    for (let r = 0; r < h - 5; r++) {
      const w = Math.floor(r * 0.23 + (r % 8) * 0.65);
      rect(c, colors[11], x - w, 78 - h + r, 2 * w + 1);
      if (r % 8 > 3) rect(c, colors[7], x - w, 78 - h + r, 2);
    }
  }
  for (let x = 0; x < 192; x++) {
    const y = 79 + Math.floor(Math.sin(x * 0.08) * 2 + hash(x, 90) * 3);
    rect(c, colors[13], x, y, 1, 3);
    rect(c, colors[12], x, y + 2, 1, 33);
    rect(c, colors[11], x, 103 + Math.cos(x * 0.07) * 5 + 3 * hash(x, 32), 1, 19);
  }
  for (let i = 0; i < 92; i++) rect(c, i % 2 ? colors[13] : colors[11], hash(i, 67) * 192, 84 + hash(i, 68) * 17, 1 + i % 5);
}
function nightFire(c, p, t) {
  const heat = Math.max(0, 1 - p * 1.2);
  for (let i = 3; i > 0; i--) {
    c.globalAlpha = 0.06 + heat * 0.09;
    disk(c, '#ff7430', 126, 91, Math.round(i * (1.4 + 2 * heat)), 3);
  }
  c.globalAlpha = 1;
  disk(c, '#161323', 126, 92, 4, 3);
  c.drawImage(canvasOf('p_logs'), 116, 87);
  for (let i = 0; i < 17; i++) {
    const x = Math.round(hash(i, 20) * 14 + 119);
    rect(c, Math.sin(t * 3 + i) > 0.6 ? '#ff8a39' : '#b33422', x, 89 + hash(i, 77) * 3, 1 + i % 2);
    const age = (t * 0.5 + i * 0.17) % 1;
    if (age < heat) rect(c, '#ffc755', x + Math.sin(t + i) * 3, 86 - age * 41);
  }
  if (heat > 0.04) {
    const flame = frameOf(flameSets.amber[Math.floor(t * 9) % 8]);
    const h = Math.max(2, Math.round(24 * heat));
    c.drawImage(flame, 118, 92 - h, 16, h);
  }
}

function prop(art) {
  const rows = art.trim().split(/\s+/);
  const w = Math.max(...rows.map(r => r.length));
  return compile(padGrid(grid(rows.map(r => r.padEnd(w, '.')), 'night'), 1));
}
const restHead = prop(`.....c..b
  ...ccdbbba.a
  .bccdbccbbba
  ..cdbbbbaaaka
  .bbbaakbaakk
  .abKkkkkkkka
  .aKkdckkcdKk
  .kKkKKkkKKKk
  ..bkkkKKkka`);
const undershirt = prop(`....HHIG
  ..IIIGGGFF
  .HIGGGIFGFF
  .FG.GGIGG.F
  .SR.GIFFG.R
  .RR.GGFGF.RQ
  .SR.nnnnm.SQ
  ....nnmmm
  ...nOm.mmm
  ...nmm.mmm
  ...nmm.mmm
  ...DCB.BCB
  ..DCCB.BCCB`);
const quilt = prop(`.....PeeePPPPPPNNNNN
  ...PPfPPNNNNNPNNNNNNNN
  ..PefPPNNMMNPNNNNMNNMNN
  .PefPPNNMMNMNNMMNMMNMMN
  .efPPNNMNMMNMMMNMNMMNMMM
  .efPNNMNMMNMMMNMMMLNMMMLL
  .ePNMMNMMMMMMNMMMLLMMMLLM
  .dPMMMMLLMMMLLLMLLLLMMLLLL
  .dNMLLLMLLLLLLLLLLLLLLLLLL`);
const fallenGear = ['nnO', '232', '343', 'ihi', 'wx~'].map(([a, b, d]) => prop(`
  ..........${d}
  .........${d}${b}
  ........${d}${b}${a}
  ........${b}${a}${a}
  .......${b}${b}${a}
  ......${b}${a}${a}..i
  .....${b}${b}${a}.ih
  ....${b}${a}${a}ihd
  ...${b}${a}${a}ihdcc
  ..${d}${b}${b}ihccb
  .${b}${b}${a}${a}bcbba
  ${b}${a}${a}${a}${a}baaaa`));
function nightHero(c, level, p, t) {
  const rank = rankOf(level);
  disk(c, '#091226', 78, 94, 4, 6);
  rect(c, '#5b4663', 54, 91, 44, 3);
  rect(c, '#ccd4e5', 55, 88, 16, 4);
  if (p < 0.26) {
    c.drawImage(frameOf(heroSprite(level, false, t)), 60, 59 + Math.round(p * 10));
    return;
  }
  const toss = Math.min(1, (p - 0.26) / 0.24);
  c.drawImage(frameOf(fallenGear[rank]), Math.round(66 - toss * 28), Math.round(68 - Math.sin(toss * Math.PI) * 12 + toss * 12));
  if (p < 0.47) {
    c.drawImage(frameOf(undershirt), 70, 78);
    c.drawImage(frameOf(restHead), 69, 69);
    return;
  }
  const lie = Math.min(1, (p - 0.47) / 0.23);
  const headX = Math.round(69 - 13 * lie), headY = Math.round(69 + 11 * lie);
  c.drawImage(frameOf(undershirt), headX + Math.round(12 * lie), headY + 8 - Math.round(lie * 6), 14 + Math.round(lie * 8), 15 - Math.round(lie * 5));
  c.drawImage(frameOf(restHead), headX, headY);
  const cover = Math.min(1, (p - 0.47) / 0.3);
  const w = Math.round(6 + cover * 24), h = 10 + Math.round(Math.sin(t * 2.3) * cover);
  c.drawImage(frameOf(quilt), 96 - w, 94 - h, w, h);
  if (p > 0.72) for (let i = 0; i < 3; i++) {
    const x = Math.round(61 + i * 6 + Math.sin(t * 2 + i) * 1.5);
    const y = Math.round(73 - i * 8 + Math.cos(t * 2 + i) * 1.5);
    const n = 4 - i;
    rect(c, '#adeeff', x, y, n + 1);
    rect(c, '#adeeff', x, y + n, n + 1);
    for (let j = 1; j < n; j++) rect(c, '#adeeff', x + n - j, y + j);
  }
}
function drawNight(canvas, level, progress, t = 0) {
  if (!canvas) return;
  const c = canvas.getContext('2d'), p = Math.min(1, Math.max(0, progress));
  t = Math.max(0, t);
  c.imageSmoothingEnabled = false;
  nightBackdrop(c, p, t);
  nightHero(c, level, p, t);
  nightFire(c, p, t);
}

window.Sprites = { PAL, SPR, BOSSES, img, url, canvasOf, toCanvas, texture, Diorama, BossActor, drawHero, drawPenalty, drawNight, problems, FLAME_TINTS: Object.keys(FLAME_TINT) };
})();
