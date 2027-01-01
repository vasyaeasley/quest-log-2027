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

RAW.token = [
'................',
'.....yyyyyy.....',
'...yyxxxxxxyy...',
'..yxxxvvvvxxxv..',
'..yxxvvWWvvxxv..',
'.yxxvvvWWvvvxxv.',
'.yxxvvvWWvvvxxv.',
'.yxxvWvWWvWvxxv.',
'.yxxvWWWWWWvxxv.',
'.yxxvvWWWWvvxxv.',
'.yxxvvvWWvvvxxv.',
'..yxxvvvvvvxxv..',
'..yxxxvvvvxxxv..',
'...vvxxxxxxvv...',
'.....vvvvvv.....',
'................'];

RAW.moon = [
'................',
'......pppp......',
'....pppoo.......',
'...ppooo........',
'..ppooo.........',
'..pooo......l...',
'.ppooo.....lWl..',
'.poooo......l...',
'.poooo..........',
'.ppoooo.........',
'..pooooo....pp..',
'..ppooooooooop..',
'...ppoooooooo...',
'....pOOoooOO....',
'......OOOO......',
'................'];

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
  violet: { 6: 'v', 7: 'w', 8: 'x', 9: 'y', 0: 'z', W: '?' },
  cursed: { 7: 'v', 8: 'w', 9: 'N', 0: 'y', W: 'z' }
};
for (const t in FLAME_TINT) if (t !== 'amber') add('flame_' + t, remap(G.flame, FLAME_TINT[t]));

/* ---------- The path from chalk runner to shadow sovereign ---------- */
const rankOf = lv => lv >= 19 ? 4 : lv >= 16 ? 3 : lv >= 12 ? 2 : lv >= 4 ? 1 : 0;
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
/* Sanctuary gear is stamped into the hero itself, so outlines, glow and curse tints all apply to it. */
const GEAR = {
  aura: ['tendrils', 'sparks', 'crimson', 'frost', 'halo', 'abyss'], weapon: ['daggers', 'spear', 'greatsword'],
  cloak: ['scarf', 'mantle'], eyes: ['ember-eyes', 'violet-eyes']
};
const EYES = { 'ember-eyes': { '!': '9', '?': '0', n: '7' }, 'violet-eyes': { '!': '~', '?': 'z', n: 'x' } };
const gearOf = items => Object.fromEntries(Object.entries(GEAR).map(([slot, ids]) => [slot, ids.find(id => items.includes(id)) || '']));
const putter = g => (x, y, ch) => { x = Math.round(x); y = Math.round(y); if (g[y] && x >= 0 && x < g[0].length) g[y][x] = ch; };
function auraLayer(g, id, f, front) {
  const put = putter(g), turn = f * Math.PI / 2;
  if (id === 'abyss') for (let k = 0; k < 44; k++) {
    const a = k / 44 * Math.PI * 2;
    if (Math.sin(a) > 0 !== front) continue;
    const x = 17.5 + Math.cos(a) * 16, y = 32 + Math.sin(a) * 2.6, h = (front ? 2 : 6) + 2 * Math.sin(k * 2.1 + turn);
    for (let j = 0; j <= h; j++) put(x, y - j, j > h - 1 ? (k % 3 ? '~' : '*') : j > h / 2 ? 'x' : j ? 'w' : 'v');
  }
  if (front) return;
  if (id === 'tendrils') [[3, 14], [7, 21], [11, 27], [24, 28], [28, 20], [32, 13]].forEach(([base, h], i) => {
    for (let j = 0; j < h; j++) {
      const x = base + Math.sin(j * .34 + turn + i * 1.7) * (.6 + j / h * 2);
      put(x, 34 - j, j > h - 3 ? '!' : j > h * .65 ? 'x' : 'w');
      if (j < h * .6) put(x + (i % 2 ? 1 : -1), 34 - j, 'v');
    }
  });
  if (id === 'frost') {
    for (let x = 1; x < 35; x++) {
      const top = 30 + Math.sin(x * .55 + turn) * 1.6 + Math.sin(x * .21 - turn) * 1.3;
      for (let y = Math.round(top); y < 35; y++) if (y - top < 1 || (x + y + f) % 2) put(x, y, y - top < 1 ? 'f' : y < 33 ? 'P' : 'N');
    }
    for (let i = 0; i < 7; i++) {
      const a = i * .9 + f * .22, x = 17.5 + Math.cos(a) * 15, y = 15 + Math.sin(a) * 12;
      put(x, y - 1, '?'); put(x, y, 'p'); put(x - 1, y, 'P'); put(x, y + 1, 'N');
    }
  }
  if (id === 'crimson') for (let x = 2; x < 34; x++) {
    const far = Math.abs(x - 17.5) / 16, top = 34 - (30 * Math.sqrt(1 - far * far) + 3.4 * Math.sin(x * 1.35 + f * 1.9) - 2);
    for (let y = Math.max(0, Math.round(top)); y < 35; y++) {
      const d = y - top;
      if (d < 1.2) put(x, y, '*'); else if (d < 3.5) put(x, y, '3'); else if (d < 9 && (x + y) % 2) put(x, y, d < 6 ? '2' : '1');
    }
  }
  if (id === 'sparks') [[3, 5], [28, 2], [0, 17], [30, 15], [5, 26], [27, 26]].forEach(([x, y], i) => {
    if ((i + f) % 3) stamp(g, x, y, `...~ ..~? .~? ~?~~ .y?~ .?~ ?~ ~`, !!((i + f) % 2));
  });
  if (id === 'halo') for (let k = 0; k < 56; k++) {
    const a = k / 56 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
    put(17.5 + c * 11, 11 + q * 10.6, (k + f * 2) % 8 < 2 ? 'W' : (k + f * 2) % 8 < 5 ? 'j' : 'i');
    if (k % 7 === (f & 1) * 3) for (const d of [13, 14.5]) put(17.5 + c * d, 11 + q * d, '0');
  }
}
const weapons = {
  spear: `..? ..! .!o! .!o! !oOo! !oOo! .OoO ..O .jxj ..i ${'..D ..C '.repeat(10)}..i`,
  greatsword: `...d ..dad ..a~b ${'.da~kb '.repeat(13)}jiijiih ...D ...C ...D ...C ..ijh`,
  daggers: `jC .D .jw .ix~ ..xy ..~y~ ...~y ....!`
};
function weaponLayer(g, id, rank, lift) {
  const [lx, rx, y] = rank < 2 ? [11, 24, 24 + lift] : [9, 26, 25 + lift];
  if (id === 'daggers') { stamp(g, rx, y - 2, weapons.daggers); stamp(g, lx - 4, y - 2, weapons.daggers, true); }
  if (id === 'spear') stamp(g, rx - 1, y - 21, weapons.spear);
  if (id === 'greatsword') stamp(g, rx - 2, y - 18, weapons.greatsword);
}
function heroGrid(rank, frame, gear = {}) {
  const g = blank(36), lift = frame & 1, neck = [17, 17, 15, 14, 14][rank] + lift, caped = gear.cloak === 'mantle';
  if (gear.aura) auraLayer(g, gear.aura, frame, false);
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
  if (!caped && (rank === 2 || rank === 3)) {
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
  if (rank === 3) {
    stamp(g, 1, 16 + lift, `....ih ...icb ..ichb .idcba icbaah .hbai ..hi`);
    stamp(g, 26, 19 - lift, `ih ibh .ich .idbh ..icbh ...ibh ....ih .....i`);
  }
  if (rank === 4) {
    if (!caped) stamp(g, 3, 14 + lift, shadowCape, frame >= 2);
    for (const side of [0, 1]) {
      const phase = (frame + 2 * side) % 4;
      stamp(g, side ? 27 : 0, 14 - phase, `..y .x..o .~x.! .owxv ..yxwwx .oxvvwwx x!wvxvwvw .owvvwvwx ..xvvwvw .!xwvw .owvw .xww xw .v`, !!side);
    }
  }
  if (caped) stamp(g, 3, 14 + lift, remap([...shadowCape.trim().split(/\s+/).map(row => [...row])], { x: 'i', y: 'j', w: 'v', v: 'k' }).map(row => row.join('')).join(' '), frame >= 2);
  if (gear.cloak === 'scarf') {
    const put = putter(g);
    for (const [side, h] of [[-1, 14], [1, 8]]) for (let j = 0; j < h; j++) {
      const x = 17 + side * (4 + j * .75), y = neck + 1 + j * .7 + Math.sin(j * .7 + frame * Math.PI / 2) * 1.4;
      if (j > h - 4 && (j + frame) % 2) continue;
      put(x, y - 1, 'x'); put(x, y, 'w'); put(x, y + 1, 'v');
    }
  }
  stamp(g, rank < 2 ? 11 : 10, 27, boots[rank]);
  stamp(g, [10, 9, 7, 7, 7][rank], neck, bodies[rank]);
  const face = blank(36);
  stamp(face, rank < 3 ? 11 : 10, (rank === 4 ? 1 : 5) + lift, heads[rank]);
  for (const row of face) if (gear.eyes && row.some(ch => ch === '!' || ch === '?')) row.forEach((ch, x) => { row[x] = EYES[gear.eyes][ch] || ch; });
  face.forEach((row, y) => row.forEach((ch, x) => { if (ch !== '.') g[y][x] = ch; }));
  if (gear.cloak === 'scarf') stamp(g, 12, neck - 1, `.xyxxxxxw xxwxxwwwwv .wvwwvwvv`);
  if (caped) stamp(g, 11, neck - 1, `jv........vj ijv......vji .ivv.ll.vvi ....j33j .....ji`);
  if (rank === 0) {
    stamp(g, 11, 22 + lift, `..EG .DCCB EDDDC DChjC CBBBC .BBB`);
    if (!gear.weapon) stamp(g, 24, 11 + lift, `.....E ....ED ....DC ...EDC ...DC ..EDC ..DC .EDC .DC EDC DC hDihg .BC .RS .RQ .CB ..i`);
  } else if (rank === 1) {
    stamp(g, 13, 21 + lift, `DC...ED .DC.ED ..iji .ECB .C..D`);
    stamp(g, 7, 17 + lift, `...ef ..fedc .eedcb dccbah .hibg`);
    if (!gear.weapon) stamp(g, 24, 15 + lift, `......p .....p! ....p!O ...p!O ..p!On ..pon .pon iOn..i .jllj ..hi .QR BC i`);
  } else if (rank === 2) {
    stamp(g, 12, 21 + lift, `efdc...cde .efdc.cde ..ejfjde ...dfdc ....ec`);
    if (!gear.weapon) { stamp(g, 1, 15 + lift, sword); stamp(g, 25, 15 + lift, sword, true); }
  } else if (rank === 3) {
    stamp(g, 9, 2 + lift, `j..............j ij............ji .ij..........ji .cid........dib ..ib........bi`);
    stamp(g, 2 + frame, 8 - lift, `..l .j ..i`);
    stamp(g, 31 - frame, 24 + frame, `..j .l.l ..i`);
    if (!gear.weapon) stamp(g, 25, 9 + lift, `.....i ....ip ....po ...ipO ...p!n ...pom ..ipo ..p!m ..pom .ipo .p!m .pom ipo ijii..j .iljjh ..hb .dc .bb .i`);
    stamp(g, 3 + (frame >> 1), 11 + frame, `..o .p .! o ..o .p .!o ...!`);
  } else {
    stamp(g, 4, 14 + lift, `y....x ~x..yx .oxxyw .wxwvb ..wvb`);
    stamp(g, 26, 14 + lift, `y....x ~x..yx .oxxyw .wxwvb ..wvb`, true);
    stamp(g, 1, [4, 3, 2, 3][frame], spirit);
    stamp(g, 30, [2, 3, 4, 3][frame], spirit, true);
    stamp(g, frame < 2 ? 17 : 16, 0, frame < 2 ? `y .x` : `x yx`);
  }
  if (gear.weapon) weaponLayer(g, gear.weapon, rank, lift);
  if (gear.aura) auraLayer(g, gear.aura, frame, true);
  return g;
}
function heroFrame(r, f, gear) {
  const g = heroGrid(r, f, gear);
  const cursed = remap(g, HEX);
  stamp(cursed, f & 1 ? 9 : 21, 11 + (f & 1), f & 1 ? '2*3**' : '**33..*');
  stamp(cursed, f < 2 ? 3 : 25, 20 - f, '*..232');
  return { idle: compile(g), cursed: compile(cursed, { aura: '*' }), hurt: compile(remap(g, WOUND)) };
}
const heroFrames = Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, f) => heroFrame(r, f)));
const dressed = new Map();
function heroSprite(level, cursed, t, hurt = false, items = scene.items) {
  const r = rankOf(level), f = Math.floor(t * 2.2) % 4, gear = gearOf(items), worn = Object.values(gear).join('+');
  let frame = heroFrames[r][f];
  if (worn !== '+++') {
    const key = `${r}${f}${worn}`;
    if (!dressed.has(key)) {
      if (dressed.size > 80) dressed.clear();
      dressed.set(key, heroFrame(r, f, gear));
    }
    frame = dressed.get(key);
  }
  return frame[cursed ? 'cursed' : hurt ? 'hurt' : 'idle'];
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

/* --- camp encounters --- */
// Oaken Sparring Post: a hewn log in iron hoops, straw sleeves and a rune someone carved for luck.
beast('dummy', 2, `
  ......hg
  .....jih
  ..eeeddd
  .edccccb
  edCDDDEE
  dCDEEDDE
  cCDEDKKD
  cCDDKo!K
  cCCDKmoK
  cBCDDKKD
  bCCDDDCD
  .BCCDCKK
  .BBCDDCC
  ..BBCCCC
  ...eddcc
  .....dcbbbb
  ....jl....eddccc
  ..IGljiIGGeDDDED
  .IGFGIGFIGdCEDDE
  CDEDCDEDCDcCDEDD
  EDDCEDDCEDcCDDED
  BCBBCBBCBBbBCDDD
  .GFIGFIGFG.eeddd
  ..F.GF.I.F.dcccb
  ....F..G...CDEoo
  ...........CDo!D
  ...........CD!DE
  ...........CDo!D
  ...........BCDoo
  ...........BCDDE
  ...........eeddd
  ...........dcccb
  ...........BCDED
  ...........BCDDE
  ...........BBCDD
  .....ddc..edBCDD
  ....edccbeddcbCD
  ...eddcbdddccbbb
  ..eddcccccccccbb
  ..bbbbbbbbbbaaaa
`, g => {
  stamp(g, 34, 15, `.eee. e434e 43W34 e434e .eee.`);
  stamp(g, 36, 20, `.c .b`);
  stamp(g, 24, 4, `e .d b`);
});

// Wandering Golem: river stones balanced into a walker, a dead tree on its back and a lantern in hand.
beast('cairn', 1, `
  ....C
  C...CB
  .C.CB.
  .BCB..
  ..CB.FGGI
  ..BCFGGIII
  ...FGGIIHI
  ...FGGGIII
  ...FKKKFGG
  ...FK9WKFG
  ...FFKKFFG
  ....FFGGKK
  .....FFGGG
  ..bccd.FFF
  .bccdde.bccdd
  bccdddeebccdde
  bbccddddcccdde
  .bbcccddbbccdd
  ..bbbcc.abbbcc
  .FGG...FGGGIII
  FGGII.FGGGIIIH
  FGGGIFGGGGIIII
  FFGGGFFGGGGIII
  .FFF..FFFGGGGG
  .ccd...FFFFFFF
  bccde.bccddee
  bccdd.bbccddd
  bbccd..bbbbcc
  .bbb..FGGII
  FGGI.FGGGIII
  FGGGIFGGGGII
  FFGGGFFFGGG
  .FFFF.FFFFF
  .....bccdde
  ....bccddde
  ...bbccdddd
  ..bccdbbccc
  ..bbccd.
  .bbbbccc.
`, g => {
  stamp(g, 33, 27, `.hih. hihih K9W0K K090K K989K hihih .hhh.`);
  stamp(g, 7, 20, `r.s .r`);
  stamp(g, 27, 15, `s rs r`);
});

// Stray Wraith: no crown, no court. A travelling cloak, a long scarf and a candle that will not go out.
beast('stray', 2, `
  ......LM
  ....LLMMN
  ...LMMMNN
  ..LMMNNNP
  ..LMMNNPP
  .LLMMKKKK
  .LMMKKkkk
  .LMKKkkkk
  LLMKKk!?k
  LLMKKk?!k
  LLMKKkkkk
  .LMMKKkkk
  .LLMMKKKK
  ..234444455
  .2334444445
  .22333334444
  ..222222333
  .LLMMMMMM
  LLMMMNNNN
  LMMMNNNPN
  LMMNNNPPN
  LLMMNNNPPNN
  LLMMMNNNNPN
  LLLMMMNNNNN
  .LLMMMNNNNNN
  .LLMMMMNNNNP
  .LLLMMMMNNNP
  ..LLMMMMMNNN
  ..LLLMLMMMNN
  ...LLL.LMMMN
  ...LL..LLMMM
  ....L...LLMM
  ....L...LL.M
  .........L.L
  .........L..
`, g => {
  stamp(g, 31, 16, `234. 3443 .2344 ..2344 ...233 ....23 ....3 ...2`);
  stamp(g, 4, 17, `..W. .W0. .090 .98. IHHI IHHF IHHF IHHF dffc .cb.`);
  stamp(g, 8, 26, `k.kk kKkk .kK`);
  stamp(g, 27, 24, `k kk .k`);
});

// Rusted Automaton: a boiler on one wheel, pipes for a mouth and a flag from a war nobody remembers.
beast('rustbot', 1, `
  ......d
  ......c
  ......b
  ...677778
  ..67788899
  .6778DDDDD
  .678DKKKKK
  .67DKaaaaa
  .67DKa3*aa
  .67DK2*+3a
  .66DKa23aa
  ..66DKKKKK
  ...6677777
  .....bcdd
  ..6777788888
  .67CCDDDDEEE
  67CDd67777888
  6CDdc67788899
  6CD..677KKKKK
  CDc..67K98989
  CDb..67KKKKKK
  CD...67K89898
  cd...677KKKKK
  dc...66777788
  ed...bccddeee
  d.d..66677777
  c.c...6667777
  .......bbccdd
  ........bccdd
  ........6CDDE
  ......bccdddee
  .....bcaaaaaaa
  ....bcabcccddd
  ....bcabcKKKKd
  ....bcabcKjiKd
  ....bcabcKihKd
  ....bcabcKKKKd
  ....bbcabcccdd
  .....bbcaaaaaa
  ......bbbcccdd
`, g => {
  stamp(g, 26, 1, `.33344 .23334 .2233 .2.2`);
  stamp(g, 25, 1, `e e d d c c`);
  stamp(g, 33, 24, `.ed. e..d d..c .cb.`);
  stamp(g, 10, 14, `t rs .r`);
  stamp(g, 27, 18, `8 7 6`);
});

// Feral Chimera: one skull mask, a split mane and far too many teeth, crouched to spring.
beast('feral', 2, `
  I.........
  GI........
  .GI.......
  .FGI...u..
  ..FGI..tu.
  ..FFGI.stu
  ...FFGIrstu..
  ...2.FGGrstut
  ..23..FHHIrstu
  .234.FHHHHIIrs
  .2334FHKKKHHIH
  22334GHK93KHHH
  .2334GHK33KHHH
  .22334GHKKHHIG
  222334FGHHHIKK
  .22334FFGHHHHH
  ..223342KHKHHK
  ..22334.KfKffK
  .qrs2332KKKKKK
  qrst23342f2f22
  qrstt2233f4f43
  qqrstt22233333
  .qrrstt2222222
  qqrrsttsrrssst
  qrrsrstttsrrss
  qrrrqrsttts.rr
  qqrq.qrsttssrr
  .qrr.qqrsttt..
  .qrr..qqrrst..
  .qrrs..qqrr...
  ..qrrs..qqr...
  ..qrrss..qrs..
  ..qqrrs..qrrs.
  .Iqqrrs.IqrrssI
  .HIHIHI.HIHIHI.
`, g => {
  stamp(g, 34, 18, `....34 ...344 ..3443 .rsst. rsst.. .rrs.. ..rss. ...rs.`);
  stamp(g, 38, 15, `f.f 343 .3.`);
  stamp(g, 19, 14, `2 3 2`);
});
/* --- end camp encounters --- */
// A coiled tail, overlapping carapace plates and an upright pair of sickle jaws.
const carapace = `
  ...ljjii
  ..jlihiih
  .ijhggghiG
  gjhCBBCghig
  .gCBCBCggg
  iC.gBBBg.Ch
  h.........g`;
function centipede(phase = 0) {
  const g = blank(BOSS_SIZE);
  for (const [n, [x, y]] of [[2, 22], [1, 26], [3, 30], [8, 33], [14, 35], [20, 35], [26, 33], [31, 30], [32, 26], [30, 22], [26, 20], [21, 19], [16, 18]].entries()) {
    stamp(g, x, y - (phase && Math.sin(phase + n * 0.8) > 0.35 ? 1 : 0), carapace);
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
  stamp(g, 8 + Math.round(1.3 * Math.sin(phase)), 1 + (Math.cos(phase) < -0.5 ? 1 : 0), mirror(grid(mask, 'jaws')).map(r => r.join('')).join(' '));
  return g;
}
add('boss_centipede', centipede());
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

/* --- camp idles --- */
const slide = (g, x, w, y, dx, dy = 0) => {
  const from = clone(g);
  for (let r = y[0]; r <= y[1]; r++) for (let i = 0; i < w; i++) g[r][x + i] = from[r - dy]?.[x + i - dx] ?? '.';
};
// Still rocking from the last thing that hit it.
animateBoss('dummy', 7, (g, i, phase) => {
  for (let y = 0; y < 36; y++) {
    const dx = Math.round(2.4 * Math.sin(phase) * (36 - y) / 36);
    if (dx) slide(g, 0, 44, [y, y], dx);
  }
  if (i % 4 === 2) stamp(g, i === 2 ? 23 : 17, 26, 'W .! W');
});
animateBoss('cairn', 3, (g, i) => {
  if (i > 2 && i < 6) slide(g, 9, 26, [0, 12], 0, -1);
  if (i) stamp(g, 34, 29, ['9W0 090 989', '090 9W9 890', '900 0W0 999'][i % 3]);
  if (i > 3) stamp(g, 12, 9 + i * 3, 'f d');
});
animateBoss('stray', 7, (g, i, phase) => {
  for (let y = 30; y < 38; y++) {
    const dx = Math.round(1.4 * Math.sin(phase + y / 3) - 1.4 * Math.sin(y / 3));
    if (dx) slide(g, 8, 28, [y, y], dx);
  }
  if (i % 4 > 1) slide(g, 35, 7, [18, 24], 0, -1);
  if (i % 2) slide(g, 4, 5, [17, 18], i % 4 === 1 ? 1 : -1);
  if (i === 6) for (const x of [18, 23]) stamp(g, x, 10, 'kkk kkk');
});
animateBoss('rustbot', 6, (g, i) => {
  if (i % 4 > 1) slide(g, 28, 4, [1, 4], 0, 1);
  if (i) stamp(g, 17, 20, [3, 4, 5].includes(i) ? '0W90W90W90' : '9890998909');
  if (i % 2) for (const x of [17, 24]) stamp(g, x, 34, 'hg gh');
  if (i > 1) stamp(g, 14 - (i >> 1), 7 - i, i % 2 ? '.e e.' : 'd. .e');
});
animateBoss('feral', 5, (g, i, phase) => {
  const dx = Math.round(1.5 * Math.sin(phase));
  if (dx) slide(g, 33, 11, [14, 21], dx > 0 ? 0 : 1, dx > 0 ? -1 : 0);
  if (i === 5) for (const x of [16, 26]) stamp(g, x, 14, 'KK KK');
  if (i % 4 > 1) stamp(g, 21, 24, '33 .2');
});
animateBoss('centipede', 8, (g, i, phase) => i ? centipede(phase) : g);
/* --- end camp idles --- */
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
for (const [t, m] of Object.entries({ amber: {}, cyan: { 2: 'n', 3: 'O', 4: 'o' }, emerald: { 2: 'r', 3: 's', 4: 't' }, ruby: { 2: '1', 3: '2', 4: '3' }, violet: { 2: 'w', 3: 'x', 4: 'y' } })) banners[t] = compile(padGrid(remap(grid(PROP.banner, 'banner'), m), 1));

// One native pixel master per item, shared by the camp and its inventory portrait.
const SHELTERS = ['tent', 'canopy', 'timber', 'keep'], PETS = ['cat', 'owl', 'fox', 'wolf', 'raven', 'knight', 'wisp', 'frost-wisp'];
const PROPS = ['tea', 'bonsai', 'rack', 'scope', 'banner', 'brazier', 'obelisk', 'trophy-fang', 'trophy-skull', 'trophy-crown'];
const BLINK = { wolf: { '~': 'b' }, raven: { '*': 'a' }, knight: { '!': 'K' }, circle: { '~': 'y', x: 'w', '!': '~' }, brazier: { '!': 'o', o: '!' }, keep: { '~': 'y', y: 'x' } };
const sanctuaryArt = {
  tent: `.......E
    ......IGG
    .....IHGEF
    ....IHIGEEF
    ...IHIGFDEEF
    ..IHIGFAFDEEF
    .IHIGFA9AFDEEF
    IHIGFA909AFDEEF
    GGIFA90W09AFDDF
    GFGA990W099AFDF
    EEDCCCCCCCCCCCD`,
  canopy: `..EDDDDDDDDDD
    .EGFGFGFGFGFGD
    ECEDCEDCEDCEDCD
    DCBCBCBCBCBCBCD
    CB.D.......D.CB
    DB..D.....D..DB
    CB...0...0...CB
    DB..o.WII..3.DB
    CB..OnIHHI32.CB
    DB.EEDDDDDDD.DB
    CB.CDBBCDBBC.CB
    EDDDDDDDDDDDDDE`,
  timber: `.......j
    ......EED
    .....EDCDE
    ....EDBDBDE
    ...EDBDEDBDE
    ..EDBCDDCDBDE
    .EDBCEEEEDCBDE
    EDBDCCCBCCCDDBE
    DBECD99A99DCEBD
    CBECD00A00DCEBC
    DBDCCBBABBCDDBD
    EDDDDDEEEEDDDDE
    CCCCCBBBBBCCCCC`,
  rug: `..EEEDDDDDDDDG
    .EGFCCCCDCCDFGH
    .FIFBBCCCCBBFGF
    ..DB........BD
    .ijijijijijijij
    .3l232l3l232l23
    9j23j23232j232j9
    .3l232l3l232l23
    .ijijijijijijij`,
  stone: `....e ...ed ..strcb .ussrccc ddddccccc ..b999b ..b0W0b ..c999b .edcccca ...dc ...cb ..edcb .dcrrsb`,
  paper: `E.......E .CG...GC ...hih ...igi ..38883 ..79097 ..80W08 ..79097 ..38883 ...ihi ....9 ....7`,
  chimes: `....j ...ili ..jiiih .dcefedc ..i.j.i ..e.f.e ..P.p.P ..N.!.N ..o...o ....j ...pop ....!`,
  butterflies: `V4...~y .V3.zy....o...p .4UKU4....Opo!O .V.K.V.....OnO ...........o.o ...j...0 ...ijKji ....9.9`,
  fireflies: `....i ....0 ...0W0......j ....0......j0j ....i.......j .i......9 i0i....9W9 .i......9`,
  cat: `..8...8
    ..99799
    .0978799
    .9K999K9.9799
    .90I6I90987979
    ..9III09898779
    ...08889999879
    ..II007779998
    ....9987988`,
  owl: `i.......i jh.....ih .ijjjjji jiljhjlji hKpKhKpKh gKoKjKoKg .hgijiih .jGhihGi .hiEDEih .ghGhGhg ..igiig .DDDDDDD`,
  fox: `..f....f ..fI..If ..feffef ....fffff ..fKfffKf..f ..ffIKIf..fef ...f9I9fffefd ...IfGfffeed ...ffGffeed ..IIfIIf9i`,
  wisp: `.....p ....! ...op..o .o.o!oo .p!!p!n .!???pO o?K??K!O .p!??!O ..OpoO ...nO`,
  tea: `...ji ..cdec .dbabac..e dbaaaabcd c.abcbab .cbaaaab.ef .ddcccb..cb eeeeddddddcc .ccbbbbbbba`,
  bonsai: `....usts ...ustrsr ..tsrsqq ...qC..ust ..stDCssrr .usrrDqqq .rrq.CD ....DC ...DC .NNPPPPNN ..MNNMNM ..LLMMLL`,
  rack: `.d.e..d.e .caeffdac .b.c..b.c .c......c .de....de .baeeeedb .bc....bc .d.....efef .c.....ddec eee...edccb`,
  circle: `.....~xyxyx~ ...yx..!...xy ..x..v~.~v...x .y..~...v..~..y .x.!..v~!~v..!x .y..~...v..~..y ..x..v~.~v...x ...yx..!...xy .....~xyxyx~`,
  banner: `.....j CDDDDDDDDDC .wvvvvvvvw .wvvxyxvvw .wvxy~yxvw .wv~x!x~vw .wvxy~yxvw .wvvxyxvvw .wvvvxvvvw .wvwvvvwvw .wv.wvw.vw .w...w...w .....C .....C ....CCC`,
  'frost-wisp': `.....? ....pPp .P..p?p..P ..PpP?PpP .NPp???pPN pP?KP?PK?Pp .NP?????PN ..NPp?pPN .P..NPN..P ....NPN .....N`,
  brazier: `....! ...o.! ..!oo ..o!?o .oO?!oO ..O!?oO jiihhhhgg .cdcbbba ..dcbba ...cb ...cb ..dcba .dcbbba`,
  obelisk: `....d ...edc ...d!b ..edcbb ..d!cba ..dc~ba ..d!cba ..dcbba ..d~cba .edc!bba .dcbbbaa eddccbbaa`,
  wolf: `..b....b ..bw..wb ..cbwwbc .cbbaabbc .b~baab~b..w .cbbaabbc.wx ..bakkab.wxw ...bccb..vx ...cbbbbbvw ..cbcbbbbab ..cbabbbab ..bb.bbabb`,
  raven: `...bbc ..bakcb iii*kabb ..ibabba ...bbcbaa ...wabcbab ...xwabcbaa ....xwabbaab .....xwb.aba ....ih.ih..b ...CDDCDDCC`,
  knight: `....3 ...332 ..dedcb .fedddcb .dK!K!Kb .cdddcba ..cbbba .edcdcbae fedijidcbf dc.dcdcb.e cb.cbbb..f ...dc.cb.i ..edc.dcb`,
  keep: `.......~ b.b.cbbbbbc.b.b dcd.dcbabcd.dcd cbbbcbaaabcbbbc dcbcdavwvadcbcd cbaabvxyxvbaabc dcbabwy~ywbabcd cbaaavx~xvaaabc dcbcbwy~ywbcbcd cbaabvx!xvbaabc dcbcbwy~ywbcbcd ccbbbvxyxvbbbcc eddddddddddddde`,
  'trophy-fang': `......fH ....fHHe ...fHHe ..fHHe ..fHe ..HHe ..fHd ..iHHh .jiihhg ..DDDCC .EDDCCCB`,
  'trophy-skull': `...fHHe ..fHHHHe .fHHHHHed .HkkHkked .Hk*Hk*ec .dHHkHHec ..dHHHec ...fkfk ...ededc .jiiiihhg .EDDDCCCB`,
  'trophy-crown': `.....! ..j..l..i ..ljljiih ..l3ijo2h ..jiiiihh .jlihhhhgg ..xxyyxxw .wxyzyxwwv .EEDDDDCCB ..DCCCCBB .EDDDDCCCB`,
  'ember-eyes': `....bbbbbb ..bbaaaaaabb .baaKKKKKKaab .baKKKKKKKKab ba78KKKKKK87ab baK890KK098Kab baKK80KK08KKab .baKKKKKKKKab .baaKKKKKKaab ..bcaaaaaacb ...bbcaacbb`,
  'violet-eyes': `....bbbbbb ..bbaaaaaabb .baaKKKKKKaab .baKKKKKKKKab baxyKKKKKKyxab baKy~?KK?~yKab baKKy?KK?yKKab .baKKKKKKKKab .baaKKKKKKaab ..bwaaaaaawb ...bbwaawbb`,
  scarf: `...xyxyyxw ..xyyyyyxxw ..wxxyyxxwv ...wvwxwwv ...xy.vwxv ..xxw..wxw ..xw....xyw .vxw.....xw .xw......vxw .w.x......x`,
  mantle: `.....ivvi ...ivvkkvvi ..ivvkkkkvvi ..ivkkkkkkvi .jvvkk33kkvvj .jvkkkjjkkkvj .jvkkvkkvkkvj jvvkkvkkvkkvvj jvkkkvkkvkkkvj jvk.kv..vk.kvj j.k.k....k.k.j`,
  spear: `...........?! ..........!o? .........!oo! ........x!o! .......jxx! ......CDj .....CD ....CD ...CD ..CD .CD ij`,
  greatsword: `..........dd! .........da~b ........da~kb .......da~kb ......da~kb .....da~kb ....da~kb .i.da~kb .ji~kkb ..jhb .CDih CD..i j`,
  daggers: `~.........~ y~.......~y .xy.....yx ..xy...yx ...xy.yx ....xyx ..j.yxy.j ...jx.xj ...Cj.jC ..CD...DC .CD.....DC .j.......j`,
  tendrils: `....! ...xy...! .!..wx..xy .xy..wx..x ..wx.vwx.wx ...vw.vw.vwx ..xvwxvvwwv .xwvvwvvvwv .vwvvvvvvvvw ..vvkvvkvvv`,
  frost: `.....p ..P..?..P ...P.p.P .p..P?P..p ..?pP?Pp? .p..P?P..p ...P.p.P ..P..?..P .....p .eeP.feePe eePfeePeePe`,
  crimson: `.....* ....3* ....*3.2 .*.23*.* .3*3*+3*3 .23*+W+*32 .13*+W+*32 .123*+*321 ..1223221 ...11211`,
  sparks: `......~ .....~y ....~? ...~?y ..~??~~~ ...yy?~ ..~.~?y ....?~.~ ...~? ...~y ..~`,
  halo: `....jljlj ..lj..0..jl .j..i...i..j .l.........l j.i.......i.j l.0.......0.l j.i.......i.j .l.........l .j..i...i..j ..lj..0..jl ....jljlj`,
  abyss: `*..~..*..~..* x.yx.~x~.xy.x wxw.xw.wx.wxw vwv.......vwv .vwxw*x*wxwv ...vwvwvwv`,
  bloodmoon: `.....3333 ...34433332 ..34kkkkkk32 .34kkkkkkkk32 .3kkkk1kkkkk2 .3kkk1kkkkkk2 .3kkkkkkkkkk2 .32kkkkkkkk21 ..32kkkkkk21 ...32222221 .....2221`,
  rift: `......~ .....xy ....w~yx ...wx?yx ...x~?~xw ..wy?W?yw ..wy?W?yw ...x~?~xw ...wx?yx ....w~yx .....xy ......~`,
  ashstorm: `..bbb..aab .bccbbabbcb bcddcbbccdcb abccbbabccba .aabaa.aabaa ..9...e..8 e...8...e ..e...9....e .8...e...8 ...9...e`,
  scope: `........lj ...i..jlii ...hijlji ..jilji .lijih ..hih ...cic ....g ...c.c ...b.b ..d...d ..b...b .c.....c`
};
function sanctuaryFrame(id, frame) {
  const rows = sanctuaryArt[id].trim().split(/\s+/);
  const g = Array.from({ length: rows.length }, () => Array(Math.max(...rows.map(r => r.length))).fill('.'));
  stamp(g, 0, 0, sanctuaryArt[id]);
  if (id === 'cat' && frame) {
    g[4][2] = g[4][6] = 'C'; g[0][2] = '.';
    stamp(g, 9, 1, `..09 ..97 ...98`);
  }
  if (id === 'owl' && frame) {
    for (let j = 0; j < 6; j++) g[j].push(g[j].shift());
  }
  if (id === 'fox' && frame) stamp(g, 4, 6, 'I99ff fIfff');
  return compile(padGrid(frame && BLINK[id] ? remap(g, BLINK[id]) : g, 1));
}
const sanctuaryFrames = {};
for (const id of Object.keys(sanctuaryArt)) {
  const art = sanctuaryFrame(id, 0);
  sanctuaryFrames[id] = [art, sanctuaryFrame(id, 1)];
  const icon = blank(20);
  stamp(icon, Math.floor((22 - art.w) / 2), Math.floor((22 - art.h) / 2), sanctuaryArt[id]);
  SPR['san_' + id] = compile(icon);
}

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
function drawHero(canvas, level, cursed, t = 0, items) {
  if (!canvas) return;
  const c = canvas.getContext('2d'), { width, height } = canvas;
  c.clearRect(0, 0, width, height);
  c.imageSmoothingEnabled = false;
  const sprite = frameOf(heroSprite(level, cursed, t, false, items));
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

// Zenith, horizon, tile face, bevel and shadow. Floor zero is the curse override.
const worlds = [
  ['#330c22','#ff6643','#b04b35','#f18951','#552331'],
  ['#0b0d24','#594078','#414c68','#7684a1','#1a2032'],
  ['#162652','#69c5a0','#567358','#afbe77','#223f3b'],
  ['#091c32','#528489','#364c48','#6e895d','#14272a'],
  ['#36234f','#ff94af','#92738a','#efcaba','#493456'],
  ['#0a2350','#38d0da','#327290','#a5ede6','#133b60'],
  ['#120e3e','#8872da','#443d6a','#a88ecb','#1f1939'],
  ['#20104e','#ffca87','#282442','#e7dfe6','#100f27']
].map(colors => colors.map(hex));
let backdropKey;
function buildBackdrop(floor, hour) {
  const key = `${floor}:${hour}`;
  if (backdropKey === key) return;
  backdropKey = key;
  const [skyTop, skyEdge, stone, lit, dark] = worlds[floor];
  const dawn = Math.max(0, 1 - Math.abs(hour - 6) / 2), dusk = Math.max(0, 1 - Math.abs(hour - 18) / 2);
  const day = Math.min(1, Math.max(0, (hour - 5) / 3), Math.max(0, (20 - hour) / 3));
  const top = floor ? mix(skyTop, [62, 154, 220], day * (floor === 1 ? .32 : .64)) : skyTop;
  const edge = floor ? mix(mix(skyEdge, [200, 241, 251], day * .48), [255, 139, 90], dawn * .56 + dusk * .78) : skyEdge;
  const bands = Array.from({ length: 12 }, (_, i) => mix(top, edge, i / 11));
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < W; x++) {
    const f = Math.pow(y / HORIZON, 1.25) * (bands.length - 1), i = Math.floor(f);
    px(x, y, bands[Math.min(bands.length - 1, i + (f - i > bayer(x, y) ? 1 : 0))], C_SKY, bgAlb, bgCls);
  }
  const face = [stone, mix(stone, lit, .17), mix(stone, dark, .23)], crackC = mix(stone, dark, .55);
  const moss = ['#1f6b3a', '#2a8443', '#35a84c', '#7fd066'].map(hex);
  for (let y = HORIZON; y < H; y++) for (let x = 0; x < W; x++) {
    const d = y - HORIZON, rowH = [4,5,5,4,7,6,8,7][floor], row = Math.floor(d / rowH), by = d % rowH;
    const bw = [9,13,10,8,14,16,19,12][floor] + row * 2, off = row * 7 + 3, bx = (x + off) % bw, id = Math.floor((x + off) / bw);
    let c = face[Math.floor(hash(id, row) * 3)];
    if (by === rowH - 1 || bx === bw - 1) c = dark;
    else if (by === 0 || bx === 0) c = lit;
    else if (hash(x, y) > 0.9) c = crackC;
    if (hash(id + 5, row + 2) > 0.7 && bx - 4 === Math.floor(by * 1.4)) c = dark;
    if (!floor) c = face[Math.floor(hash(x >> 2, y) * 3)];
    if (floor === 3) c = hash(x, y) > .8 ? dark : face[Math.floor(hash(x >> 2, y >> 1) * 3)];
    if (floor === 4 && Math.abs(bx - 6) + Math.abs(by - 3) === 2) c = lit;
    if (floor === 5 && (by === 1 || bx === 2)) c = mix(lit, stone, .45);
    if (floor === 6) c = (x + 2 * y) % 23 < 2 ? dark : face[Math.floor(hash((x + y) >> 2, y >> 1) * 3)];
    if (floor === 7 && (bx === 1 || by === 1 || by === 5)) c = bx % 3 ? rgbOf.j : rgbOf.p;
    px(x, y, c, C_NEAR, bgAlb, bgCls);
    if (floor !== 2 && floor !== 3) continue;
    const m = hash(Math.floor(x / 3), 77), depth = m > 0.35 ? 1 + Math.floor(hash(x, 5) * 3 * m) : 0;
    if (d < depth) px(x, y, moss[d === 0 ? 2 + (hash(x, 8) > 0.6 ? 1 : 0) : d === 1 ? 1 : 0], C_NEAR, bgAlb, bgCls);
    if (d > 4 && by === 0 && hash(id * 3, row * 5) > 0.5 && hash(x, y) > 0.35) px(x, y, moss[1], C_NEAR, bgAlb, bgCls);
  }
  if (floor === 2 || floor === 3) for (let x = 0; x < W; x++) if (hash(x, 31) > 0.72) px(x, HORIZON - 1, moss[hash(x, 32) > 0.5 ? 2 : 1], C_NEAR, bgAlb, bgCls);
}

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
  violet: { light: [182, 102, 255], ember: ['#f7eaff', '#c18aff', '#9645ed'] },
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

const scene = { floor: 1, items: [], cursed: false, wounded: false, hollowed: false, fireflies: false, living: false, level: 1, tint: 'amber', boss: null, bossDead: false };
let cheerUntil = 0, embers = [], smoke = [], ash = [], lastT = 0;
let frameCanvas = null, frameCtx = null, frameImg = null;

function stepParticles(t, dt, tint, still, scene) {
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

function landscape(floor, t, day) {
  const dot = (x, y, c, k = C_FAR) => px(Math.round(x), Math.round(y), rgbOf[c], k);
  const line = (x, y, w, c) => { for (let i = 0; i < w; i++) dot(x + i, y, c); };
  const pine = (x, h, base, near) => {
    for (let r = 0; r < h; r++) {
      const w = Math.floor((r % 5) * .58 + r * .16);
      const sway = near ? Math.sin(t * 1.1 + x) * (1 - r / h) : 0;
      line(x - w + sway, base - h + r, 2 * w + 1, near ? 'q' : 'm');
      if (near && w > 1) line(x - w + sway, base - h + r, 2, r % 5 === 4 ? 's' : 'r');
    }
  };
  if (floor === 6) for (let x = 0; x < W; x++) for (let i = 0; i < 2; i++) {
    const y = 7 + 6 * i + 4 * Math.sin(x * .081 + t * .35 + i) + Math.sin(x * .2);
    for (let j = 0; j < 5; j++) if (j < 2 || bayer(x, j) < .38) {
      px(x, Math.round(y) - j, mix(worlds[6][0], i ? rgbOf.y : rgbOf.o, (.54 - .1 * j) * (.8 + .2 * Math.sin(t + x / 6))), C_SKY);
    }
  }
  for (let x = 0; x < W; x++) {
    if (!floor) {
      const h = 27 + (x % 37 < 14 ? -6 : 0) + Math.floor(hash(x >> 2, 3) * 3);
      for (let y = h; y < 42; y++) dot(x, y, y < 33 + 3 * Math.sin(x / 9) ? '2' : '6');
    } else if (floor === 1) {
      const h = FAR[(x + 80) % 160];
      for (let y = h; y < 42; y++) dot(x, y, y > MID[x] ? 'a' : y === h ? 'd' : 'L');
    } else if (floor === 2 || floor === 3) {
      const h = Math.round(29 + 4 * Math.sin(x / 11) + 2 * Math.sin(x / 21));
      for (let y = h; y < 42; y++) dot(x, y, y > 35 + 3 * Math.sin(x / 8) ? 'q' : y === h ? 's' : 'n');
    } else if (floor === 4 || floor === 5) {
      const lake = floor === 5, edge = lake ? 29 : 38;
      if (!lake) {
        const h = 26 + Math.round(Math.abs(48 - x) * .27);
        for (let y = h; y < edge; y++) dot(x, y, y - h < 2 ? '5' : 'w');
      }
      for (let y = edge; y < 42; y++) {
        const wave = Math.sin(x / 4 + t * .9 + y * 4);
        const gleam = (x + Math.floor(t * 3) + y * 9) % 19 < 4 && y % 2;
        dot(x, y, gleam ? (lake ? 'p' : 'V') : lake && Math.abs(x - 39 + wave * 4) < 3 ? 'O' : wave > .3 ? 'n' : 'm');
      }
    } else {
      const h = Math.floor(29 + 3 * Math.sin((x + t) / 6) + 1.6 * Math.cos((x + t) / 2.4));
      for (let y = h; y < 42; y++) {
        const layer = y === h || y === h + 6 ? 0 : y < h + 5 ? 1 : 2;
        dot(x, y, (floor === 6 ? 'Pdc' : 'Wfe')[layer]);
      }
    }
  }
  if (floor === 1) {
    for (const x of [4, 88]) {
      for (let j = 0; j < 6; j++) line(x, 35 + j, 4, j % 3 ? 'b' : 'd');
      line(x - 1, 34, 6, 'c');
    }
    for (let i = 0; i < 5; i++) {
      const phase = t * .65 + i * 2;
      dot((t * 3 + i * 19) % W, 34 + Math.sin(phase) * 3, Math.cos(phase) > .5 ? 'I' : 'd');
    }
  } else if (floor === 2) {
    for (const x of [3, 8, 13, 34, 57, 77, 86, 90, 93]) {
      const y = 39 - (x % 3);
      for (let j = y; j < 43; j++) dot(x, j, 's');
      dot(x - 1, y + 1, 'u'); dot(x + 1, y, x % 2 ? 'V' : '0'); dot(x, y, 'I');
    }
  } else if (floor === 3) {
    for (const p of PINES) if (p.x < 56 || p.x > 84) pine(p.x, p.h, 37, false);
    for (let i = 0; i < 18; i++) {
      const x = (i * 17 + t * 2) % 112 - 16, y = 32 + i % 7;
      for (let j = 0; j < 15; j++) if (bayer(x + j, y) < .36) dot(x + j, y, 'd');
    }
    for (const x of [2, 10, 18, 88, 95]) pine(x, 18 + x % 13, 42, true);
    line(3, 43, 12, 'C'); line(3, 42, 12, 's'); line(4, 44, 10, 'B');
    for (const x of [2, 7, 93]) { line(x - 1, 44, 3, '3'); dot(x, 43, '5'); dot(x, 45, 'I'); }
    if (t % 6 < 4.8) { dot(8, 20, '0', C_EMIT); dot(11, 20, '0', C_EMIT); }
  } else if (floor === 4) {
    for (const side of [0, 1]) for (let i = 0; i < 28; i++) {
      const x = side ? 95 - i : i, y = Math.round(17 - i * .52 + Math.sin(i * .4));
      line(x, y, 2, 'B'); dot(x, y + 1, 'A');
      if (i % 4 === 1) for (let j = -3; j < 4; j++) for (let k = -2; k <= 2; k++) {
        if (j * j + k * k < 9 + hash(i + j, k) * 4) dot(x + j, y + k, 'V5UH'[Math.floor(hash(x + j, y + k) * 4)]);
      }
    }
  } else if (floor === 5) {
    for (const x of [3, 21, 39]) {
      for (let i = 0; i < 18; i++) {
        const h = Math.round(19 + (i - 9) ** 2 / 10);
        for (let j = 17; j <= h; j++) dot(x + i, j, j === 17 ? 'p' : j === h ? 'd' : 'M');
        if (i % 6 === 0) { dot(x + i, 16, 'e'); dot(x + i, 15, '0'); }
        if (i < 4) line(x + i, 33 + Math.sin(t + i), 2, 'N');
      }
    }
    for (const x of [4, 13, 55, 84, 91]) {
      const y = 39 + Math.round(Math.sin(t + x));
      line(x - 2, y, 5, 'r'); line(x - 1, y - 1, 3, 'u');
      dot(x, y - 2, 'W'); dot(x + 1, y - 2, 'V');
    }
  } else if (floor === 6) {
    for (const x of [8, 22, 35, 88]) {
      const y = Math.round(16 + x % 10 + Math.sin(t * .55 + x));
      for (let j = 0; j < 11; j++) {
        const w = Math.floor((10 - j) * .43);
        line(x - w, y + j, w * 2 + 1, j === 0 ? 'z' : 'b'); dot(x + w, y + j, 'x');
      }
      line(x, y - 6, 1, 'p'); for (let j = 1; j <= 5; j++) line(x - 1, y - j, 3, 'c');
    }
    for (const x of [3, 9, 87, 93]) for (let j = 0; j < x % 5 + 3; j++) { dot(x, 42 - j, 'y'); dot(x + 1, 43 - j, 'w'); }
  } else {
    for (const x of [32, 39, 46]) {
      const h = x === 39 ? 4 : 13;
      for (let j = h; j < 30; j++) {
        const w = Math.min(3, Math.floor((j - h) / 4));
        line(x - w, j, 1 + 2 * w, j % 7 ? 'e' : 'j'); dot(x, j, j === h ? 'W' : '0', C_EMIT);
      }
    }
    for (const x of [4, 89]) {
      for (let j = 12; j < 42; j++) {
        line(x - 2, j, 6, 'k'); dot(x - 2, j, 'f'); dot(x + 3, j, 'd');
        dot(x + Math.abs(j % 4 - 2), j, j % 3 ? 'o' : 'j', C_EMIT);
      }
      for (const y of [11, 13, 39, 41]) line(x - 3, y, 8, y % 3 ? 'j' : 'f');
    }
  }
  if (!floor) return;
  if (floor === 4 || floor === 6 || floor === 7) for (let i = 0; i < 14; i++) {
    const y = (i * 17 + t * (2 + i % 3)) % 44, x = i * 7 + Math.sin(t + i) * 4;
    dot(x, y, floor === 6 ? 'p' : floor === 7 ? '0' : 'V', C_EMIT);
    if (floor !== 6) dot(x + 1, y + 1, '5');
  }
  if (floor === 5 || floor === 7 || floor === 2 && !day) for (let i = 0; i < 8; i++) {
    const a = t * .5 + i * .79;
    dot(46 + Math.cos(a) * 39, 22 + Math.sin(a * 2) * 12, i % 2 ? '!' : '0', C_EMIT);
  }
}

const SKIES = { bloodmoon: [74, 12, 32], rift: [40, 20, 78], ashstorm: [58, 50, 58] };
function sanctuary(items, t, lights, day, floor) {
  const place = (id, x, y, frame = 0) => blit(sanctuaryFrames[id][frame], x, y);
  for (const id of SHELTERS) if (items.includes(id)) {
    place(id, 1, 37 - sanctuaryFrames[id][0].h, +(Math.sin(t * 2) > .5));
    lights.push([9, 32, 16, rgbOf[id === 'keep' ? 'y' : '9'], .82]);
  }
  if (items.includes('rug')) place('rug', 1, 45);
  if (items.includes('circle')) { place('circle', 0, 44, +(Math.sin(t * 2.4) > .2)); lights.push([8, 49, 14, rgbOf.y, .7]); }
  if (items.includes('stone')) { place('stone', 3, 40); lights.push([8, 46, 13, rgbOf['0'], .9]); }
  for (const id of ['paper', 'chimes']) if (items.includes(id)) {
    for (const side of [0, 1]) {
      const x = side ? 84 : -1;
      for (let j = 0; j < 15; j++) px(side ? 95 - j : j, Math.sin(j * .22) * 2, rgbOf.D, C_NEAR);
      place(id, x + Math.sin(t * 1.6 + side), -1);
      if (id === 'paper') lights.push([x + 5, 7, 11, rgbOf['9'], .85]);
    }
  }
  if (items.includes('butterflies') || floor === 2 && day) for (let i = 0; i < 3; i++) {
    const a = t * 1.2 + i * 2, x = Math.round([9, 43, 89][i] + Math.sin(a) * 4), y = Math.round(20 + Math.cos(a * 1.4) * 5);
    px(x, y, rgbOf.K, C_NEAR);
    for (const sign of [-1, 1]) {
      px(x + sign, y, rgbOf['Vo9'[i]], C_EMIT);
      if (Math.sin(t * 9 + i) > 0) px(x + sign * 2, y - 1, rgbOf['5p0'[i]], C_EMIT);
    }
  }
  if (items.includes('fireflies')) for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 89 : 7) + 5 * Math.sin(i * 3 + t), y = 42 - (i * 7 + t * 2) % 28;
    px(x, y, mix(rgbOf.h, rgbOf.W, .55 + .45 * Math.sin(t * 3 + i)), C_EMIT);
    lights.push([x, y, 4, rgbOf['9'], .45]);
  }
  for (const id of PETS) if (items.includes(id) && !id.endsWith('wisp')) {
    const pose = BLINK[id] || id === 'cat' ? t % 4 > 3.75 || id === 'cat' && t % 4 > 3.45 : Math.sin(t * 1.8) > .4;
    const y = 46 - sanctuaryFrames[id][0].h;
    place(id, 58, y - (id === 'fox' && pose ? 1 : 0), +pose);
    if (id === 'cat' && Math.sin(t * 3) > .3) {
      px(72, 39, rgbOf['9'], C_NEAR); px(72, 38, rgbOf['8'], C_NEAR);
    }
  }
  for (const id of ['wisp', 'frost-wisp']) if (items.includes(id)) {
    const x = 59 + Math.cos(t) * 2, y = 34 + Math.sin(t) * 2;
    place(id, x, y); lights.push([x + 5, y + 6, 13, rgbOf[id === 'wisp' ? 'o' : 'P'], .9]);
  }
  items.filter(id => PROPS.includes(id)).forEach((id, i) => {
    const x = 74 + i * 11;
    const sprite = sanctuaryFrames[id][id === 'brazier' && Math.sin(t * 7) > 0 ? 1 : 0];
    if (id === 'brazier') lights.push([x + 5, 40, 15, rgbOf.o, .9]);
    for (let j = 0; j < sprite.h; j++) for (let k = 0; k < 11; k++) {
      const pos = j * sprite.w + Math.floor(k * sprite.w / 11);
      if (sprite.rgba[pos * 4 + 3]) px(x + k, 51 - sprite.h + j, sprite.rgba.subarray(pos * 4, pos * 4 + 3), C_NEAR);
    }
    if (id === 'tea') for (let j = 0; j < 3; j++) px(x + 5 + Math.sin(t * 3 + j), 40 - (t * 2 + j * 2) % 6, rgbOf.e, C_FAR);
  });
}

function render(t, still, scene, preview = false) {
  if (!frameCanvas) {
    frameCanvas = document.createElement('canvas'); frameCanvas.width = W; frameCanvas.height = H;
    frameCtx = frameCanvas.getContext('2d'); frameImg = frameCtx.createImageData(W, H);
  }
  const dt = Math.min(0.2, Math.max(0, t - lastT));
  const gloomy = scene.cursed || scene.hollowed;
  const tintName = gloomy ? 'cursed' : (TINTS[scene.tint] ? scene.tint : 'amber');
  const tint = TINTS[tintName], cheer = !preview && t < cheerUntil;
  if (!preview) { lastT = t; stepParticles(t, dt, tint, still, scene); }
  if (still) t = 0;
  const now = new Date(), hour = scene.hour ?? now.getHours() + now.getMinutes() / 60;
  const floor = gloomy ? 0 : scene.floor, day = hour >= 6 && hour < 18;
  buildBackdrop(floor, hour);
  alb.set(bgAlb); cls.set(bgCls);
  const sky = gloomy ? '' : Object.keys(SKIES).find(id => scene.items.includes(id)) || '';
  if (sky) for (let i = 0; i < W * H; i++) if (cls[i] === C_SKY) for (let c = 0; c < 3; c++) alb[i * 3 + c] += (SKIES[sky][c] - alb[i * 3 + c]) * .62;

  STARS.forEach(s => {
    const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + s.s * 2.4) + s.p);
    if (gloomy || day && floor < 6 && s.s < .94) return;
    if (tw < 0.18) return;
    px(s.x, s.y, mix([32, 34, 74], s.c, 0.35 + tw * 0.65), C_EMIT);
    if (s.s > 0.9 && tw > 0.8) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => px(s.x + a, s.y + b, mix([32, 34, 74], s.c, 0.35), C_EMIT));
  });
  const shoot = t % 19;
  if (!still && !gloomy && shoot < 0.7) for (let i = 0; i < 6; i++) px(20 + shoot * 60 - i * 1.5, 4 + shoot * 14 - i * 0.4, mix([221, 230, 245], [30, 30, 70], i / 6), C_EMIT);

  const moonC = [[255, 248, 224], [227, 207, 159]];
  if (sky === 'bloodmoon') for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d < 4.6) px(51 + x, 8 + y, rgbOf.k, C_EMIT);
    else if (d < 5.8) px(51 + x, 8 + y, rgbOf[x < 0 ? '4' : '*'], C_EMIT);
    else if (d < 7.4 && bayer(51 + x, 8 + y) < .3 + .12 * Math.sin(t * 1.3)) px(51 + x, 8 + y, rgbOf['2'], C_EMIT);
  } else if (sky === 'rift') for (let y = -8; y <= 8; y++) {
    const w = 3.4 * Math.sqrt(1 - y * y / 72) + .7 * Math.sin(y * 1.4 + t * 3);
    for (let x = -5; x <= 5; x++) {
      const d = Math.abs(x + Math.sin(y * .7) * .8);
      if (d <= w) px(51 + x, 8 + y, rgbOf[d < w * .35 ? '?' : d < w * .7 ? 'y' : 'x'], C_EMIT);
      else if (d < w + 2 && bayer(x + 5, y + 8) < .35) px(51 + x, 8 + y, rgbOf.w, C_EMIT);
    }
  } else for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
    const d = x * x + y * y, cut = (x + 2.6) * (x + 2.6) + (y + 1.6) * (y + 1.6);
    const X = 51 + x, Y = 7 + y;
    if (d <= 21 && (gloomy || day || cut > 15)) px(X, Y, gloomy ? rgbOf['8'] : d > 17 || x < 1 && cut < 19 ? moonC[1] : moonC[0], C_EMIT);
    else if (d <= 21 && bayer(X, Y) < 0.3) px(X, Y, [35, 36, 72], C_EMIT);
  }

  if (sky === 'ashstorm') for (let i = 0; i < 46; i++) {
    const x = (hash(i, 71) * 140 + t * (9 + hash(i, 72) * 12)) % 110 - 6, y = (hash(i, 73) * 50 + t * (3 + hash(i, 74) * 4)) % 42;
    px(x, y, i % 9 ? rgbOf[i % 2 ? 'd' : 'c'] : rgbOf['8'], i % 9 ? C_FAR : C_EMIT); if (i % 3 === 0) px(x - 1, y, rgbOf.b, C_FAR);
  }
  landscape(floor, t, day);
  const silhouette = scene.cursed ? 'centipede' : scene.bossDead ? null : scene.boss;
  if (silhouette && SPR['boss_' + silhouette]) {
    const b = SPR['boss_' + silhouette], by = 5 + Math.round(Math.sin(t * 0.9));
    const tone = gloomy ? [54, 12, 30] : [19, 15, 42];
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
      const q = Math.floor(y * b.h / 25) * b.w + Math.floor(x * b.w / 25);
      if (!b.rgba[q * 4 + 3]) continue;
      const color = b.emit[q] ? mix(tone, b.rgba.subarray(q * 4, q * 4 + 3), 0.6 + 0.3 * Math.sin(t * 2)) : tone;
      px(58 + x, by + y, color, b.emit[q] ? C_EMIT : C_FAR);
    }
  }

  if (!preview) smoke.forEach(p => {
    const f = p.l / p.m, r = 1 + f * 2.2;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= r * r && bayer(p.x + i, p.y + j) < 0.42 * (1 - f)) px(p.x + i, p.y + j, gloomy ? [84, 66, 116] : [96, 100, 128], C_FAR);
  });

  /* camp unlocks, back to front */
  const lights = [], lv = scene.level;
  const P = n => SPR['p_' + n];
  const items = scene.items, pet = items.some(id => PETS.includes(id));
  const props = items.some(id => PROPS.includes(id));
  if (lv >= 7 && !props) blit(banners[scene.tint] || banners.amber, 83, HORIZON - 19);
  if (lv >= 5) {
    const cy = 13 + Math.sin(t * 1.6);
    blit(P('crystal'), 45, cy); lights.push([49.5, cy + 6, 15, [72, 220, 230], 0.75]);
    if (Math.floor(t * 2.5) % 3 === 0) px(49 + Math.sin(t * 5) * 6, cy + 6 + Math.cos(t * 5) * 6, [160, 251, 245], C_EMIT);
  }
  if (lv >= 3 && !pet) blit(P('tomes'), 59, HORIZON - 11);
  if (lv >= 4 && !props) blit(P('rope'), 72, HORIZON - 4);
  if (lv >= 4 && !pet) blit(P('chalkMini'), 64, HORIZON + 3);
  if (lv >= 7 && !props) { blit(P('chestGilded'), 77, HORIZON + 3); if (Math.sin(t * 3) > 0.6) px(82 + Math.floor(t * 2) % 5, HORIZON + 5, [255, 248, 224], C_EMIT); }
  if (lv >= 2 && !['stone', 'rug', 'circle'].some(id => items.includes(id))) {
    blit(P('backpack'), 1, 41); blit(P('lamp'), 10, 43); lights.push([13, 46, 13, [255, 176, 84], 0.55 + Math.sin(t * 5) * 0.05]);
  }
  sanctuary(items, t, lights, day, floor);

  /* hero */
  const hero = heroSprite(lv, scene.cursed, still ? 0 : t, scene.hollowed || scene.wounded, items);
  const overhead = items.includes('paper') || items.includes('chimes');
  const hop = cheer && !still ? Math.round(Math.abs(Math.sin(t * 8)) * (overhead && rankOf(lv) === 4 ? 1 : 4)) : 0;
  for (let x = 17; x < 33; x++) if (bayer(x, 44) < 0.7) px(x, HORIZON + 1, [18, 22, 36], C_NEAR);
  blit(hero, 9, HORIZON - 32 - hop);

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
    blit(P('book'), 19, HORIZON + 4); blit(P('studyLamp'), 31, HORIZON + 1);
    lights.push([33, HORIZON + 5, 24, [255, 204, 120], 0.9]);
    const g = Math.floor(t * 3) % 6;
    px(20 + g, HORIZON + 2 - (g % 3), [255, 240, 160], C_EMIT); px(26 - g, HORIZON + 1 - (g % 2) * 2, [255, 224, 138], C_EMIT);
  }

  if (!preview) embers.forEach(p => { if (p.l / p.m < 0.75 || Math.floor(p.l * 14) % 2) px(p.x, p.y, tint.ember[p.l / p.m > 0.6 ? 2 : p.c], C_EMIT); });
  if (scene.fireflies && !gloomy) for (let i = 0; i < 9; i++) {
    const a = t * (0.35 + hash(i, 60) * 0.4) + i * 2.1, X = 48 + Math.sin(a) * (18 + hash(i, 61) * 26), Y = 27 + Math.sin(a * 1.7 + i) * 9;
    if (X >= 57 && X <= 84) continue;
    const b = Math.sin(t * 3.2 + i * 1.9);
    if (b > -0.3) { px(X, Y, b > 0.4 ? [255, 240, 160] : [224, 160, 46], C_EMIT); if (b > 0.75) { px(X + 1, Y, [168, 101, 26], C_EMIT); px(X - 1, Y, [168, 101, 26], C_EMIT); } }
  }
  if (!preview) ash.forEach(p => { px(p.x, p.y, p.r ? [96, 92, 156] : [124, 110, 150], C_EMIT); if (p.r) px(p.x - 0.5, p.y + 1, [70, 66, 122], C_EMIT); });

  /* lighting */
  const D = frameImg.data, LV = 7, ambient = gloomy ? .45 : .62 + .21 * Math.max(0, Math.cos((hour - 12) * Math.PI / 14));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = cls[i], o = i * 4;
    let r = alb[i * 3], g = alb[i * 3 + 1], b = alb[i * 3 + 2];
    if (k !== C_EMIT) {
      const amb = k === C_NEAR ? ambient : 1, gain = k === C_NEAR ? 1.05 : k === C_FAR ? 0.42 : 0.1, addv = k === C_NEAR ? 26 : k === C_FAR ? 20 : 22;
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
  /* Keep both edges visible at an integer device-pixel scale. */
  fit(canvas) {
    const box = canvas.parentElement; if (!box) return;
    const dpr = window.devicePixelRatio || 1, w = box.clientWidth; if (!w) return;
    const s = Math.max(1, Math.floor(w * dpr / W));
    canvas.style.width = s * W / dpr + 'px'; canvas.style.height = s * H / dpr + 'px';
  },
  tick(t, still) {
    targets = targets.filter(c => c.isConnected);
    const vis = targets.filter(c => c.offsetParent !== null || c.closest('.modal'));
    if (!vis.length) return;
    render(t, still, scene);
    vis.forEach(c => c.getContext('2d').drawImage(frameCanvas, 0, 0));
  },
  preview(canvas, options, t, still) {
    render(t, still, { ...scene, cursed: false, hollowed: false, wounded: false, living: false, fireflies: false, ...options }, true);
    canvas.getContext('2d').drawImage(frameCanvas, 0, 0);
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
    const pose = !still && idle ? idle.frames[Math.floor(t * idle.speed) % idle.frames.length] : SPR[name];
    const src = hurt && Math.floor(since * 14) % 2 === 0 ? flashOf(name, since < 0.16 ? '#fff8e0' : '#e83b4a') : frameOf(pose);
    /* breathing: the upper body lifts one pixel more than the base */
    const lift = ['wraith', 'lich', 'automaton', 'serpent', 'stray'].includes(this.kind) ? bob : 0;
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
  const crawl = idlePoses.centipede;
  c.drawImage(frameOf(crawl.frames[Math.floor(t * crawl.speed) % crawl.frames.length]), 52 + sway, 11 + Math.round(Math.sin(t * 4)), 88, 88);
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

window.Sprites = { PAL, idlePoses, SPR, BOSSES, img, url, canvasOf, toCanvas, texture, Diorama, BossActor, drawHero, drawPenalty, drawNight, problems, FLAME_TINTS: Object.keys(FLAME_TINT) };
})();
