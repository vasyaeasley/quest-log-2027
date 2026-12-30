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
  T: '#5a0f3a', U: '#c92a6a', V: '#ff7ab0'
};
const RAMPS = ['abcdef', '12345', '67890W', 'ghijl', 'mnOop', 'qrstu', 'vwxyz', 'ABCDE', 'FGIH', 'LMNP', 'QRS', 'TUV'];
const EMISSIVE = new Set('90WopOy'.split(''));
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

/* ---------- hero (24x24) ---------- */
RAW.heroA = [
'........................',
'........MMMMM...........',
'......MNNNNNMML.........',
'.....MNPPNNNNMML........',
'....MNPPNNNNNNMML.......',
'....MNPNMLLLLLMML.......',
'....MNNMLkkkkkLML.......',
'....MNNLkkkkkkkLL.......',
'....MNMLkpokkpoLL.......',
'....MNMLkoOkkoOLL.......',
'....MMNMLkkkkkLML.......',
'.....MMNMLLLLLMM........',
'....344433333332.33.....',
'...34433333332223333....',
'...ef2222222222de2333...',
'..effdMNNjNNMMdedc.2332.',
'..eddcMNNjNNMMcddc..22..',
'..RRc.MNNjNNML.cRR......',
'..SR..CDDjiDCB..RS......',
'......MNNMMNML..........',
'......MNM..MML..........',
'......CDC..CDB..........',
'.....DDDC..DDDB.........',
'........................'];

/* overlay used for idle frame 2: scarf tail swings low */
RAW.heroScarfB = [
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................',
'.................__.....',
'................3333____',
'................_.23333_',
'................._._2332',
'...................___22',
'........................',
'........................',
'........................',
'........................',
'........................',
'........................'];

RAW.heroSword = [
'....................f...',
'...................ffe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'...................fpe..',
'.................jjjjih.',
'....................C...',
'...................SRR..',
'................_dedR...',
'................deed....',
'...............__cc_____',
'..............____._____',
'..............____......',
'..............____......',
'........................',
'........................',
'........................',
'........................',
'........................'];

/* ---------- bosses: authored as left halves (16x32), mirrored, then relit from the top-left ---------- */
const HALF = {};
HALF.slime = [
'................',
'................',
'................',
'................',
'................',
'................',
'................',
'................',
'.............eee',
'..........eefffe',
'........eefffeee',
'.......eefeeeedd',
'......eefeeddddd',
'.....eefeedddddd',
'....eefeeddddddd',
'....eeeedddddddd',
'...eeeeddkkkkddd',
'...eeeddkkkkkkdd',
'...eeddkkoopkkdd',
'..eeedddkoookddd',
'..eeedddkkkkdddk',
'..eeddcddddddkkk',
'..eeddcsdddddkdk',
'.ueedccssddddddd',
'.tueddccsddccddd',
'ttteddddddcccddd',
'tsssddccdddddddc',
'sstsscccccdddccc',
'.ssrrccccccccccc',
'..rrrbbbbccccbbb',
'................',
'................'];

HALF.golem = [
'................',
'................',
'............ttts',
'..........utttss',
'.........uttsssr',
'.........ettsscc',
'.........eedsddd',
'.........eddcccd',
'.........edckkkc',
'.........edk99kc',
'.........edk90kd',
'.........eddkkdd',
'....utt..edddddc',
'..uttttsseddcccd',
'.uttssddedckKKkK',
'.etsddddddckdkdk',
'.eeddddcdddccccc',
'.eddddccsdddddcc',
'.edddccbtsddccdd',
'.edddcb.ttsdcooc',
'.eddccb.edddcopo',
'.edddcb.eddccooc',
'eeddcccbedddcccc',
'eddddccbcdddddcc',
'eddcdccb.cddcccc',
'edcdcdcb.eddcccb',
'edcdcdcb.edddcb.',
'cccbccb..edddcb.',
'.........eddccb.',
'........eeddccb.',
'........edddcccb',
'................'];

HALF.automaton = [
'................',
'..............jl',
'...........j..jj',
'..........jjijji',
'..........ijjjjj',
'.........ijlljjj',
'........ijlljjjj',
'........jlljjiii',
'........jljjihgg',
'........jjjihgkO',
'........jjjihkOo',
'........ijjihkop',
'........ijjihkOo',
'........iijjihgk',
'..jjii...iijjiii',
'.jlljiih..hhhhhh',
'.jljjiihijjjjjii',
'.jjjiihhjljjjiii',
'.ijiihh.jljjihhh',
'..hhhh..jjjihkkk',
'..edc...jjjhkkke',
'..edc...jjihkkke',
'..edc...jjihkkke',
'.edddc..ijihkkjj',
'.jjiih..ijihkkjl',
'jj..ih..iijihkkk',
'j....h..hijjihhh',
'jj..ih...hiiiiii',
'.j..h....edc.hhh',
'.........edc....',
'........jjiih...',
'................'];

HALF.wraith = [
'................',
'..............PP',
'............PPPN',
'...........PNNNN',
'..........PNNNMM',
'.........PNNMMMM',
'........PNNMMLLL',
'........PNMMLLkk',
'........PNMLkkkk',
'........NNMLjkkk',
'........NNMLljkk',
'........NNMLkljk',
'.......PNNMLkkkk',
'..j...PNNNMMLkkk',
'..jj.PNNNNNMMLLk',
'...jPNNNNMNNMMLL',
'..jlNNNNMMMNNMMM',
'..l.PNNMMMLMNNNN',
'.jj.PNMMLL.LMNNN',
'.j..PNMML..LMNNo',
'...oPNML...LMNop',
'..oPNMM....LMNNo',
'..PoNM.....LMNNN',
'.Po.PN.....LMMNN',
'.o...P....LLMMNN',
'..........LMMMMN',
'.........LMMLLMM',
'.........LML.LMM',
'........LML...LM',
'........LL....LL',
'.......L.......L',
'................'];

HALF.chimera = [
'................',
'....dd..........',
'...de...........',
'...ed......xx...',
'...eed...xyyxxyy',
'....eeddxyzyxyzy',
'.....edcyzyxyyyx',
'......wxyyEEExxE',
'.....wxyyEEEEEEE',
'....wxyxEEDDDEEE',
'....xyyxEDDDDDEE',
'...wxyxEDkkkkDEE',
'...xyyxEDkttkDED',
'...xyxwEDDutkDED',
'..wxyxwDDDDDDEED',
'..xyyxwCDDDDEEEE',
'..xyxxwCDDEEEEEk',
'..xyxwwCDEEEEEkk',
'...xyxwCDDEEEDDk',
'...xxywwCDDDDkkk',
'....xywwCkfkkkkk',
'....wxxwBkfkk333',
'.....wxxwBDkkk33',
'..tt..wxwwBDDDDD',
'.tuut..wxwwCCDDD',
'.tkts...wxxwwCCC',
'.ttts..CwwxxxwwD',
'..sts.CDDCwwwwxx',
'...ssrCDDDC.ww.w',
'......CDEDDC....',
'......fBfBfB....',
'................'];

HALF.dragon = [
'................',
'.......dd.......',
'........dd......',
'.w.......ed.....',
'.ww......eedc...',
'.wxw......edcvww',
'.wxxw....wwwwwxx',
'wxvxxw..wxxxwwxx',
'wxvvxxwwxywwwwwx',
'wxvvvxxwxwkkkwww',
'wxvvvvxwwk98kwwx',
'wxvTvvvxwwk99kwx',
'wxvTTvvxwwwkkkwx',
'wxvTTTvvxwwwwxxx',
'wxvTTTvvwxxwwxxy',
'wxvTUTTvvwxxwwxx',
'wxwTTUTvv.wxwkwx',
'.wxvTTUTv.wxwwww',
'.wxwvTTTv.wfkfkf',
'..wxvvTTv.wk8k99',
'..wxwvvTv.wfkfkf',
'...wxwvvv..wwwww',
'....wxwvvwwwxxww',
'.....wwwwxxxw889',
'......ww.xxw8899',
'.........xxww889',
'........wxxxww88',
'........wxywxwww',
'.......wxxw.wxxx',
'.......wxxw..wxx',
'......fwfwf...ww',
'................'];

HALF.lich = [
'................',
'..........j....j',
'..........jj..jl',
'..........jljjjj',
'..........iij3ji',
'.........fffffff',
'........ffffffff',
'........fffffffe',
'........efkkkffe',
'........efkykkfe',
'........eekzykef',
'.........eekkfek',
'.........deeffek',
'..........dekfkf',
'.......ww.ddeded',
'....wwxxxwwdkkkk',
'...wxyxxxxwwdddd',
'..wxyxxwwxxwwvvv',
'..wxxxwwwwxxwvvj',
'.wxxxwwvvwxxwvjl',
'.wxxwwvv.wxxwvij',
'.wxwwvv..wxxwvvi',
'.wxwv....wxxwwvv',
'.eed....wxxxwwvv',
'.fke....wxxwwwwv',
'.e.e....wxxwwvwv',
'.......wxxwwvvwv',
'.......wxxwvvwwv',
'......wxxwwvvwvv',
'......wxwwvvwwvv',
'......wwwvvvwvvv',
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
function over(base, top) {
  const g = clone(base);
  top.forEach((r, y) => r.forEach((ch, x) => {
    if (ch === '_') g[y][x] = '.';
    else if (ch !== '.') g[y][x] = ch;
  }));
  return g;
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
  return { w, h, rgba, emit };
}

const G = {}, SPR = {};
for (const k in RAW) G[k] = grid(RAW[k], k);
const add = (name, g, opts) => { G[name] = g; SPR[name] = compile(g, opts); };
const OVERLAYS = new Set(['heroScarfB', 'heroSword']);
for (const k in RAW) if (!OVERLAYS.has(k)) SPR[k] = compile(G[k]);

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

/* hero animation frames */
const breathe = g => { const o = clone(g); o.splice(19, 1); o.unshift(Array(o[0].length).fill('.')); return o; };
const heroB = breathe(over(G.heroA, G.heroScarfB));
const heroC = over(G.heroA, G.heroSword);
const WOUND = { L: '1', M: '2', N: '3', P: '4', o: '9', p: '0', O: '8', e: '4', f: '5', d: 'Q' };
const HEX = { L: 'v', M: 'w', N: 'x', P: 'y', 2: 'T', 3: 'U', 4: 'V', o: 'V', p: 'z', O: 'U' };
add('hero0', G.heroA); add('hero1', heroB); add('heroWin', heroC);
add('heroWin1', breathe(heroC));
add('heroHurt0', remap(heroB, WOUND)); add('heroHurt1', remap(breathe(heroB), WOUND));
add('heroCursed0', remap(G.heroA, HEX), { aura: 'y' }); add('heroCursed1', remap(heroB, HEX), { aura: 'U' });

const BOSSES = Object.keys(HALF);
for (const k of BOSSES) add('boss_' + k, mirror(grid(HALF[k], k)));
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
    const b = SPR['boss_' + scene.boss], by = 9 + Math.round(Math.sin(t * 0.9));
    blit(b, 58, by, C_FAR, { tone: gloomy ? [58, 32, 84] : [42, 38, 78] });
    for (let q = 0; q < b.emit.length; q++) if (b.emit[q] && !(b.rgba[q * 4 + 2] > 200 && b.rgba[q * 4 + 1] < 150)) px(58 + q % b.w, by + Math.floor(q / b.w), mix([42, 38, 78], [b.rgba[q * 4], b.rgba[q * 4 + 1], b.rgba[q * 4 + 2]], 0.6 + 0.3 * Math.sin(t * 2)), C_EMIT);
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
  const f2 = Math.floor(t * 1.8) % 2;
  const hero = scene.hollowed || scene.wounded ? 'heroHurt' + f2 : scene.cursed ? 'heroCursed' + f2 : cheer ? (Math.floor(t * 5) % 2 ? 'heroWin1' : 'heroWin') : 'hero' + f2;
  for (let x = 17; x < 33; x++) if (bayer(x, 44) < 0.7) px(x, HORIZON + 1, [18, 22, 36], C_NEAR);
  blit(SPR[hero], 14, HORIZON - 21);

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
  constructor(canvas) { this.canvas = canvas; canvas.width = 40; canvas.height = 40; this.hurtAt = -9; this.shards = null; this.dead = false; this.kind = 'slime'; this.last = 0; }
  set(kind, dead) { if (kind !== this.kind) this.shards = null; this.kind = kind; if (!this.shards) this.dead = dead; }
  hit() { this.hurtAt = this.last; }
  shatter() {
    const s = SPR['boss_' + this.kind]; this.shards = []; this.dead = true;
    for (let y = 0; y < s.h; y += 4) for (let x = 0; x < s.w; x += 4) this.shards.push({ sx: x, sy: y, x: x + 4, y: y + 4, vx: (x - 15) * 1.6 + (Math.random() - 0.5) * 16, vy: (y - 26) * 1.3 - Math.random() * 14 });
    this.shatterAt = this.last;
  }
  draw(t, still) {
    const c = this.canvas.getContext('2d'), name = 'boss_' + this.kind, dt = Math.min(0.1, t - this.last); this.last = t;
    c.clearRect(0, 0, 40, 40);
    c.fillStyle = 'rgba(4,5,10,.55)';
    const bob = still ? 0 : Math.round(Math.sin(t * 2.6) * 1.4);
    c.fillRect(9 + bob, 37, 22 - bob * 2, 2);
    if (this.shards) {
      const age = t - this.shatterAt;
      if (age < 1.6) {
        const src = age < 0.12 ? flashOf(name, '#fff8e0') : canvasOf(name);
        this.shards.forEach(p => { p.vy += 95 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (age < 1.1 || Math.floor(t * 20) % 2) c.drawImage(src, p.sx, p.sy, 4, 4, Math.round(p.x), Math.round(p.y), 4, 4); });
        return;
      }
      this.shards = null;
    }
    if (this.dead) { c.drawImage(canvasOf('skull'), 12, 21 + (still ? 0 : Math.round(Math.sin(t * 1.5)))); return; }
    const since = t - this.hurtAt, hurt = since < 0.42;
    const jx = hurt ? (Math.floor(since * 24) % 2 ? 2 : -2) : 0;
    const src = hurt && Math.floor(since * 14) % 2 === 0 ? flashOf(name, since < 0.16 ? '#fff8e0' : '#e83b4a') : canvasOf(name);
    /* breathing: the upper body lifts one pixel more than the base */
    c.drawImage(src, 0, 22, 32, 10, 4 + jx, 27, 32, 10);
    c.drawImage(src, 0, 0, 32, 22, 4 + jx, 5 - Math.max(0, bob), 32, 22 + Math.max(0, bob));
  }
}

window.Sprites = { PAL, SPR, BOSSES, img, url, canvasOf, toCanvas, texture, Diorama, BossActor, problems, FLAME_TINTS: Object.keys(FLAME_TINT) };
})();
