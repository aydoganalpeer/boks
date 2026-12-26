import {Fig,FG} from './fig3d.js';
import {camPick} from './cam.js';
/* ========== storage & i18n ========== */
const S={get(k,d){try{const v=localStorage.getItem('b2_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('b2_'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
let LG=S.get('lang','tr');
const X=v=>Array.isArray(v)&&v.length===2&&typeof v[0]==='string'&&typeof v[1]==='string'?v[LG==='en'?1:0]:v;
const XA=v=>(v&&v.tr)?v[LG]:v; // {tr:[...],en:[...]}
const T={
 today:["Bugün","Today"],hw:["Ödevler","Homework"],combos:["Kombolar","Combos"],tech:["Teknik","Technique"],round:["Raunt","Rounds"],
 bag:["Torba","Bag"],bagSub:["6 raunt · telefonu kenara koy, sadece dinle","6 rounds · put the phone down, just listen"],
 hw5:["5 dk ödev","5-min homework"],full:["Tam seans","Full session"],short:["Kısa seans","Short session"],
 week:["Hafta","Week"],min:["dk","min"],noBag:["Torba yok (gölge / double-end)","No bag (shadow / double-end)"],hasBag:["Torba var","Bag available"],
 settings:["Ayarlar","Settings"],weekSel:["Hafta","Week"],auto:["Otomatik","Automatic"],rlen:["Raunt süresi","Round length"],voice:["Sesli komutlar","Voice calls"],on:["Açık","On"],off:["Kapalı","Off"],
 reset:["Sayaçları sıfırla","Reset counters"],resetQ:["Sayaçlar sıfırlansın mı?","Reset the counters?"],lang:["Dil","Language"],
 thisHw:["Bu haftanın ödevi","This week's homework"],daysDone:["yapılan gün","days done"],
 done:["Bitti ✓","Done ✓"],doneTx:["Eline sağlık. Eldivenleri havalandır, sargıları kurut.","Well done. Air out the gloves, dry the wraps."],
 rest:["Dinlen","Rest"],next:["Sıradaki","Next"],pause:["❚❚ Duraklat","❚❚ Pause"],resume:["▶ Devam","▶ Resume"],end:["BİTTİ","DONE"],restTag:["DİNLEN","REST"],pace:["Hız","Speed"],drFoot:["Ayak + yumruk drilleri","Footwork with punches"],drFootSub:["Adım ve yumruk aynı anda. Yavaş başlar, hızlanır.","Step and punch together. Starts slow, speeds up."],s2f:["yavaştan hızlıya","slow to fast"],
 mirror:["ayna görünümü · senin gibi","mirror view · like you"],opp:["rakip · sana bakıyor","opponent · facing you"],
 guard:["Gard · reset","Guard · reset"],fast:["HIZLI!","FAST!"],fastSub:["Düz yumruklar, gevşek","Straight punches, loose"],restSub:["Gard yerinde, nefes","Guard up, breathe"],
 power:["GÜÇ","POWER"],powerSub:["Sonra tam reset","Then full reset"],
 roundsCombos:["Bu raundun komboları","Combos this round"],each3:["her biri 3 kez","each 3 times"],
 bagRules:["Torba kuralları: itme, çarp ve geri çek · her seriden sonra gard · seriyi bir hareketle bitir (savunma ya da ayak).","Bag rules: don't push, snap and pull back · guard after every series · finish each series with a move (defence or feet)."],
 core:["★ temel","★ core"],coreNote:["★ = olmazsa olmaz temel kombolar. Mavi = savunma, yeşil = ayak.","★ = must-have core combos. Blue = defence, green = footwork."],
 lv:[["","Temel","Orta","İleri"],["","Basic","Intermediate","Advanced"]],
 imagine:["👤 Rakibi hayal et","👤 Imagine the opponent"],you:["sen","you"],watchOut:["Dikkat","Watch out"],moves:["İçindeki hareketler","Moves in it"],
 tempo:["Tempo","Tempo"],slow:["Yavaş","Slow"],mid:["Orta","Medium"],quick:["Hızlı","Fast"],oppCalls:["Rakip komutları","Opponent calls"],oppVoice:["👤 Rakip sesli","👤 Opponent voiced"],
 runAir:["▶ 1 raunt havada","▶ 1 round in the air"],runBag:["▶ 1 raunt torbada","▶ 1 round on the bag"],
 comboNote:["Telefon komboyu sesli sayar: her yumrukta bir komut, sonra reset. Aynı kombo 3 kez, sonra yeniden.","The phone calls the combo: one call per punch, then reset. Same combo 3 times, then again."],
 checkpoints:["Kontrol noktaları","Checkpoints"],mistake:["Sık hata","Common mistake"],onBag:["Torbada","On the bag"],stepByStep:["Adım adım öğren","Learn step by step"],
 runSteps:["▶ Adım adım çalış","▶ Practise step by step"],free2:["▶ 2 dk serbest tekrar","▶ 2 min free reps"],step:["Adım","Step"],
 techNote:["Ortodoks duruş için (sol el önde). Önce yavaş ve kusursuz, sonra hızlı.","For orthodox stance (left hand forward). Slow and perfect first, then fast."],
 powerT:["Güç ve hız","Power and speed"],
 kevVid:["🎥 Kev'in videosu","🎥 Kev's video"],noVid:["Bu videoyu henüz eklemedin. Ödevler sayfasının altından ekleyebilirsin.","You haven't added this video yet. Add it at the bottom of the Homework page."],
 vids:["🎥 Kev'in videoları","🎥 Kev's videos"],vidsNote:["Sadece bu telefonda saklanır.","Stored on this phone only."],addVids:["📁 Video ekle (hepsini seç)","📁 Add videos (select all)"],noVids:["Henüz video eklenmedi.","No videos added yet."],saving:["Kaydediliyor…","Saving…"],
 added:["video eklendi","videos added"],unmatched:["Eşleşmeyen","Not matched"],
 hwIntro:["Aynı anda tek ödev. Her gün 5 dakika, ayna karşısında. Sıra temelden zora.","One homework at a time. 5 minutes a day, in front of a mirror. Ordered basic to hard."],
 current:["şu anki","current"],makeCurrent:["Bu ödevi seç","Choose this homework"],kevWants:["Kev ne istiyor?","What does Kev want?"],
 hwHow:["5 dakika: önce videoyu bir kez ½× izle → 2 dk yavaş, figürle birlikte → 2 dk normal → 1 dk videoya bakmadan.","5 minutes: watch the video once at ½× → 2 min slow, along with the figure → 2 min normal → 1 min without looking."],
 run5:["▶ 5 dk başla","▶ Start 5 min"],watchFirst:["Önce videoyu izle","Watch the video first"],
 rWhat:["Ne çalışacaksın?","What will you train?"],rReact:["Reaksiyon (rakibe cevap)","Reaction (answer the opponent)"],rCombo:["Kombolar (sesli sayım)","Combos (called out)"],rFoot:["Ayaklar","Footwork"],rPower:["Torba: güç","Bag: power"],rSpeed:["Torba: hız (15/15)","Bag: speed (15/15)"],rFree:["Sadece zamanlayıcı","Timer only"],
 rVis:["Rakip nasıl gelsin?","How should the opponent come?"],rVis1:["👀 Görsel: rakip figürü yumruk atar","👀 Visual: the opponent figure punches"],rVis0:["🔊 Sesli: telefon söyler","🔊 Voice: the phone calls it"],
 rOsp:["Rakibin hızı","Opponent speed"],rOsp1:["Yavaş: okumayı öğren","Slow: learn to read"],rKind:["Ne gelsin?","What should come?"],rkM:["Karışık: savunma + atak 🎯","Mixed: defence + attack 🎯"],rkD:["Sadece savunma","Defence only"],rkA:["Sadece atak 🎯","Attack only 🎯"],
 rLv:["Seviye","Level"],rGap:["Komut aralığı","Time between calls"],rRev:["Cevabı göster","Show the answer"],yes:["Evet","Yes"],no:["Hayır","No"],
 rClv:["Kombo seviyesi","Combo level"],rCoreOnly:["Sadece ★ temel kombolar","Only ★ core combos"],rAll:["Hepsi","All"],rBasicMid:["Temel + orta","Basic + intermediate"],
 rN:["Raunt","Rounds"],rLen:["Süre","Length"],rRest:["Dinlenme","Rest"],start:["▶ Başla","▶ Start"],
 rHow:["Görsel modda karşındaki mavi eldivenli rakip yumruk atar ya da fırsat verir. Omzundan oku, cevabını ver; doğru cevap sonra gelir.","In visual mode the blue-gloved opponent punches or gives you an opening. Read the shoulder, answer; the right answer appears afterwards."],
 allCalls:["Bütün komutlar ve cevapları","All calls and answers"]
};
const t=k=>{const v=T[k];if(!v)return k;return LG==='en'?v[1]:v[0]};

/* ========== moves ========== */
const MV={
 '1':[["Jab","Jab"],'one','p'],'2':[["Cross","Cross"],'two','p'],'3':[["Sol kroşe","Lead hook"],'three','p'],
 '1b':[["Gövdeye jab","Body jab"],'body jab','p'],'2b':[["Gövdeye 2","Body cross"],'two body','p'],'3b':[["Gövdeye kroşe","Body hook"],'body hook','p'],
 '4':[["Sağ kroşe","Rear hook"],'four','p'],'5':[["Sol aparkat","Lead uppercut"],'five','p'],'6':[["Sağ aparkat","Rear uppercut"],'six','p'],
 'slip':[["Slip","Slip"],'slip','d'],'roll':[["Roll","Roll"],'roll','d'],'blk':[["Blok-blok","Block-block"],'block block','d'],'blk1':[["Blok","Block"],'block','d'],'blk2':[["Sol blok","Left block"],'block','d'],'parry':[["Parry","Parry"],'parry','d'],'duck':[["Duck","Duck"],'duck','d'],'din':[["Eğil-gir","Duck in"],'duck in','d'],'dout':[["Eğil-çık","Duck out"],'duck out','d'],
 'back':[["Geri çekil","Pull back"],'pull back','f'],'step':[["Adım","Step"],'step','f'],'out':[["Geri çık","Step out"],'out','f'],'pivot':[["Pivot","Pivot"],'pivot','f'],
 'reset':[["Reset","Reset"],'reset','f'],'lean':[["Yaslan","Lean back"],'lean back','f'],'left':[["Sola çık","Step left"],'left','f'],'right':[["Sağa çık","Step right"],'right','f'],'launch':[["Fırla","Launch"],'go','f'],'feint':[["Feint","Feint"],'feint','f'],'fl':[["Sola feint","Feint left"],'feint left','f'],'fr':[["Sağa feint","Feint right"],'feint right','f']
};
const ML=k=>X(MV[k][0]);

/* ========== technique ========== */
const TECH=[
 {id:'G',grp:["Temel","Basics"],n:["Duruş ve gard","Stance and guard"],k:'',what:["Her şeyin başladığı ve her seriden sonra döndüğün yer.","Where everything starts and where you return after every series."],
  cp:{tr:["Ayaklar omuz genişliğinde, iki ray üzerinde duruyormuş gibi; aynı çizgide değil.","Dizler hafif bükük, ağırlık iki ayağın ortasında, arka topuk hafif kalkık.","Eller kaş hizasında, dirsekler gövdeye yakın.","Çene aşağı, gözler eldivenlerin üstünden bakar."],en:["Feet shoulder-width, as if on two rails; not on one line.","Knees slightly bent, weight in the middle, rear heel slightly up.","Hands at eyebrow height, elbows close to the body.","Chin down, eyes looking over the gloves."]},
  err:["Ayakları tek çizgiye dizmek: dengen kalmaz.","Lining the feet up on one line: you lose balance."],bag:["Torbaya bir kol boyu mesafede dur, her seriden sonra bu duruşa dön.","Stand one arm's length from the bag and return to this stance after every series."]},
 {id:'1',grp:["Yumruklar","Punches"],n:["Jab","Jab"],k:'1',what:["Ön elle düz yumruk. Mesafeyi ölçer, kombinasyonları başlatır.","Straight punch with the lead hand. Measures distance, starts combinations."],
  cp:{tr:["Ön omuzdan düz çıkar, yumruk sonda döner.","Arka el çenede kalır.","Ön omuz kalkıp çeneyi korur.","Aynı yoldan, çıktığından hızlı geri gelir. Adım atıyorsan ayak yumrukla aynı anda yere basar."],en:["Goes straight from the lead shoulder, the fist turns at the end.","Rear hand stays on the chin.","Lead shoulder rises to protect the chin.","Comes back the same way, faster than it went out. If you step, the foot lands with the punch."]},
  err:["Geri çekerken eli düşürmek.","Dropping the hand on the way back."],bag:["Torbaya dokun ve geri çek, itme. Ses kısa olmalı: “tak”.","Touch the bag and snap back, don't push. The sound should be short: “tak”."]},
 {id:'2',grp:["Yumruklar","Punches"],n:["Cross","Cross"],k:'2',what:["Arka elle düz yumruk. En güçlü düz yumruğun.","Straight punch with the rear hand. Your strongest straight punch."],
  cp:{tr:["Arka topuk döner, kalça ve omuz döner.","Kol tam uzanır, arka omuz çeneyi korur.","Ön el yüzünde kalır.","Ağırlık hafif öne gelir ama kafa ön dizini geçmez."],en:["The rear heel turns, then hips and shoulders turn.","The arm extends fully, the rear shoulder protects the chin.","The lead hand stays on the face.","Weight comes slightly forward but the head stays behind the lead knee."]},
  err:["Sadece kolla atmak ya da ön eli indirmek.","Throwing with the arm only or dropping the lead hand."],bag:["Güç yerden: ayak, kalça, omuz, en son kol.","Power from the ground: foot, hip, shoulder, arm last."]},
 {id:'3',grp:["Yumruklar","Punches"],n:["Sol kroşe","Lead hook"],k:'3',what:["Ön elle yandan kısa yumruk.","Short punch from the side with the lead hand."],
  cp:{tr:["Ön topuk dışa döner, kalça ve gövde döner; kolu vücut taşır.","Dirsek yumrukla aynı yükseklikte, kol yaklaşık 90°.","Kısa: savurma yok.","Arka el çenede."],en:["Lead heel turns out, hips and torso turn; the body carries the arm.","Elbow at the height of the fist, arm about 90°.","Short: no swinging.","Rear hand on the chin."]},
  err:["Kolu geniş açıp savurmak.","Swinging the arm wide."],bag:["Yakın dur, torbanın köşesine vur.","Stand close and hit the side of the bag."]},
 {id:'1b',grp:["Yumruklar","Punches"],n:["Gövdeye jab","Body jab"],k:'1b',what:["Jabın aynısı, gövde seviyesinde.","The same jab, at body level."],
  cp:{tr:["Seviyeyi dizlerle indir, belden değil.","Kafa ön dizinin arkasında.","Arka el yüzde.","Atıp hemen kalk."],en:["Lower the level with the knees, not the waist.","Head behind the lead knee.","Rear hand on the face.","Punch and come straight back up."]},
  err:["Belden öne eğilmek.","Bending forward at the waist."],bag:["Torbanın göbek hizasına vur.","Hit the bag at belly height."]},
 {id:'2b',grp:["Yumruklar","Punches"],n:["Gövdeye cross","Body cross"],k:'2b',what:["Cross gövde seviyesinde.","The cross at body level."],
  cp:{tr:["Dizlerden çök, arka ayak yine döner.","Ön el yüzde.","Gözler rakipte."],en:["Drop with the knees, the rear foot still turns.","Lead hand on the face.","Eyes on the opponent."]},
  err:["Eğilip yere bakmak.","Bending over and looking at the floor."],bag:["Gövdeye 2'den sonra kafaya bir yumrukla kalk.","After the body cross, come up with a punch to the head."]},
 {id:'3b',grp:["Yumruklar","Punches"],n:["Gövdeye kroşe","Body hook"],k:'3b',what:["Ön elle gövdeye kısa kroşe.","Short lead hook to the body."],
  cp:{tr:["Ağırlığı hafif ön tarafa ver ve dizlerle çök.","Dirsek kalçaya yakın.","Kalça döner, kol kısa kalır.","Arka el yüzde."],en:["Shift weight slightly to the lead side and drop with the knees.","Elbow close to the hip.","Hips turn, the arm stays short.","Rear hand on the face."]},
  err:["Eğilip uzaktan savurmak.","Bending and swinging from far away."],bag:["Torbaya yakın dur, alt-yan kısma vur.","Stand close, hit the lower side of the bag."]},
 {id:'5',grp:["Yumruklar","Punches"],n:["Sol aparkat","Lead uppercut"],k:'5',what:["Ön elle aşağıdan yukarı kısa yumruk.","Short upward punch with the lead hand."],
  cp:{tr:["Dizden hafif çök, kalçayla yukarı it.","Dirsek bükük, kol aşağı sallanmaz.","Kısa ve sıkı.","Arka el yüzde."],en:["Dip slightly with the knees, drive up with the hips.","Elbow bent, the arm doesn't drop.","Short and tight.","Rear hand on the face."]},
  err:["Kolu aşağı indirip yüklemek.","Dropping the arm to load it."],bag:["Yakın dur, torbanın altına yukarı doğru vur.","Stand close, hit up into the bottom of the bag."]},
 {id:'6',grp:["Yumruklar","Punches"],n:["Sağ aparkat","Rear uppercut"],k:'6',what:["Arka elle aşağıdan yukarı yumruk.","Upward punch with the rear hand."],
  cp:{tr:["Arka ayak ve kalça döner, dizden yukarı itilir.","Dirsek bükük, yumruk vücuda yakın.","Ön el yüzde.","Kafa ortada."],en:["Rear foot and hip turn, drive up from the knee.","Elbow bent, fist close to the body.","Lead hand on the face.","Head centred."]},
  err:["Eğilip kolu aşağıdan savurmak.","Bending and swinging from below."],bag:["Çoğu zaman ardından sol kroşe gelir (6-3).","Often followed by a lead hook (6-3)."]},
 {id:'slip',grp:["Savunma","Defence"],n:["Slip","Slip"],k:'slip',what:["Düz yumruğun dışına kafayı kaydırmak.","Moving the head off the line of a straight punch."],
  cp:{tr:["Dizler ve kalçayla hareket et.","Kafa ön ayağın dışına kadar gider.","Gözler rakipte, eller yerinde.","Slipten hemen karşılık gelir."],en:["Move with the knees and hips.","The head goes as far as outside the lead foot.","Eyes on the opponent, hands in place.","Counter straight out of the slip."]},
  err:["Belden yana eğilmek.","Bending sideways at the waist."],bag:["Kombonun içine koy: 1-2, slip, 2.","Put it inside a combo: 1-2, slip, 2."]},
 {id:'roll',grp:["Savunma","Defence"],n:["Roll","Roll"],k:'roll',what:["Kroşenin altından U çizerek geçmek.","Going under a hook in a U shape."],
  cp:{tr:["Dizlerden çök, U çiz; belden eğilme.","Eller yüzde, gözler rakipte.","Karşılık kalktığın taraftan gelir."],en:["Drop with the knees and draw a U; don't bend at the waist.","Hands on the face, eyes on the opponent.","The counter comes from the side you rise on."]},
  err:["Öne eğilip yere bakmak.","Leaning forward and looking at the floor."],bag:["Roll sonrası 3-2.","After the roll: 3-2."]},
 {id:'blk',grp:["Savunma","Defence"],n:["Blok","Block"],k:'blk',what:["Kroşeyi eldiven ve dirsekle karşılamak.","Taking the hook on the glove and elbow."],
  cp:{tr:["Eldiveni kafana yapıştır, dirseği gövdene indir.","Kendi eldivenine vurma: eldiven kafaya dayalı.","Bloktan hemen karşılık ver."],en:["Glue the glove to your head, elbow down to the body.","Don't punch your own glove: it stays on the head.","Counter straight after the block."]},
  err:["Eldiveni kafadan uzak tutmak.","Holding the glove away from the head."],bag:["Torbada: 1-2, blok-blok, 3-2.","On the bag: 1-2, block-block, 3-2."]},
 {id:'parry',grp:["Savunma","Defence"],n:["Parry","Parry"],k:'parry',what:["Jabı arka elle küçük bir dokunuşla yana itmek.","Pushing the jab aside with a small touch of the rear hand."],
  cp:{tr:["Küçük hareket: el yüzün önünden uzaklaşmaz.","İtip hemen gard yerine döner.","Parrydan sonra hemen jab ya da 1-2."],en:["Small movement: the hand stays in front of the face.","Push and return straight to the guard.","After the parry, jab or 1-2 right away."]},
  err:["Eli büyük savurmak.","Swinging the hand wide."],bag:["Torbada yok; gölgede ve reaksiyonda çalış.","Not on the bag; train it in shadow and reaction."]},
 {id:'pivot',grp:["Ayaklar","Footwork"],n:["Pivot","Pivot"],k:'pivot',what:["Ön ayak üzerinde dönüp açı almak.","Turning on the lead foot to take an angle."],
  cp:{tr:["Ön ayağın parmak ucu üzerinde dön, arka ayak çeyrek daire çizer.","Gard yerinde, gözler rakipte.","Pivottan sonra yeni açıdan vur."],en:["Turn on the ball of the lead foot, the rear foot draws a quarter circle.","Guard up, eyes on the opponent.","After the pivot, punch from the new angle."]},
  err:["İki ayakla zıplayarak dönmek.","Jumping round on both feet."],bag:["Kombodan sonra pivotla torbanın yanına geç, tekrar vur.","After a combo, pivot to the side of the bag and punch again."]}
];
const tk=id=>TECH.find(x=>x.id===id);
const STEPS={
 G:{tr:[["Duruşu kur","Aynada duruşu kur: ayaklar iki ray üzerinde, eller kaş hizasında."],["İleri-geri adım","İleri giderken önce ön ayak, geri giderken önce arka ayak."],["Yana adım","Sola önce sol ayak, sağa önce sağ ayak; ayaklar çapraz geçmez."],["Ritim","Duruşu bozmadan dizlerde hafif zıpla, omuzlar gevşek."]],en:[["Set the stance","Set your stance in the mirror: feet on two rails, hands at eyebrow height."],["Forward and back","Going forward the lead foot moves first, going back the rear foot."],["Side steps","Left: left foot first. Right: right foot first. Never cross the feet."],["Rhythm","Bounce lightly in the knees without losing the stance, shoulders loose."]]},
 '1':{tr:[["Yerinde yavaş jab","Çok yavaş: yumruk sonda döner, aynı yoldan geri gelir."],["Arka el çenede","Arka eldiveni yanağına bastır ve jab at."],["Adım + jab","Ayak ve jab aynı anda biter, sonra reset."],["Çift jab","İlki ölçer, ikincisi vurur."]],en:[["Slow jab on the spot","Very slow: the fist turns at the end and comes back the same way."],["Rear hand on the chin","Press the rear glove to your cheek and jab."],["Step + jab","Foot and jab finish together, then reset."],["Double jab","The first measures, the second hits."]]},
 '2':{tr:[["Sadece dönüş","Yumruksuz: arka topuk, kalça ve omuz döner."],["Yavaş cross","Dönüşle kol uzansın, ön el yüzde."],["Yavaş 1-2","Jab geri gelirken cross çıkar."],["Orta hız 1-2","Hız artar, teknik aynı kalır."]],en:[["Rotation only","No punch: rear heel, hips and shoulders turn."],["Slow cross","The arm extends with the rotation, lead hand on the face."],["Slow 1-2","The cross goes as the jab comes back."],["Medium 1-2","Speed goes up, technique stays the same."]]},
 '3':{tr:[["Kolu kilitle","Kolu 90° kilitle, sadece gövdeyle taşı."],["Ayak dönüşü","Ön topuk dışa dönsün, kalça takip etsin."],["Yavaş kroşe","Kısa kroşe, arka el çenede."],["1-2-3","Cross'tan sonra ağırlık dönerken kroşe."]],en:[["Lock the arm","Lock the arm at 90° and carry it with the body only."],["Foot turn","Lead heel turns out, the hips follow."],["Slow hook","Short hook, rear hand on the chin."],["1-2-3","Hook as the weight comes back from the cross."]]},
 '1b':{tr:[["İn-kalk","Yumruksuz: dizlerle in ve kalk."],["Gövdeye jab","İn, gövdeye jab, hemen kalk."],["Gövde-kafa","Gövdeye jab, kalkarken kafaya 2."]],en:[["Down and up","No punch: go down and up with the knees."],["Body jab","Go down, body jab, come straight up."],["Body-head","Body jab, cross to the head as you rise."]]},
 '2b':{tr:[["Gövdeye cross","Dizlerden in, arka ayak dönsün, gövdeye 2."],["2 gövde, 3 kafa","Gövdeye 2, kalkarken kafaya kroşe."]],en:[["Body cross","Drop with the knees, rear foot turns, cross to the body."],["Body 2, head 3","Body cross, hook to the head as you rise."]]},
 '3b':{tr:[["Çök","Ağırlığı ön tarafa ver, dizlerle çök."],["Kısa gövde kroşesi","Dirsek kalçaya yakın, kısa kroşe."],["Gövde, sonra kafa","Gövdeye kroşe, aynı elle kafaya."]],en:[["Drop","Weight to the lead side, drop with the knees."],["Short body hook","Elbow near the hip, short hook."],["Body, then head","Body hook, then the same hand to the head."]]},
 '5':{tr:[["Kalça","Yumruksuz: hafif çök, kalçayla kalk."],["Kısa sol aparkat","Dirsek bükük, kol aşağı sallanmasın."],["5-2","Sol aparkat, sonra cross."]],en:[["Hips","No punch: dip slightly, rise with the hips."],["Short lead uppercut","Elbow bent, don't drop the arm."],["5-2","Lead uppercut, then cross."]]},
 '6':{tr:[["Arka kalça","Yumruksuz: arka kalça döner, dizden it."],["Kısa sağ aparkat","Yumruk vücuda yakın."],["6-3","Sağ aparkat, sonra sol kroşe."]],en:[["Rear hip","No punch: rear hip turns, drive from the knee."],["Short rear uppercut","Fist close to the body."],["6-3","Rear uppercut, then lead hook."]]},
 slip:{tr:[["Dizlerle kay","Yumruksuz: dizler ve kalçayla sola-sağa kay."],["Hayali jaba slip","Rakibin jab attığını hayal et, slip yap."],["Slip + 2","Slipten çıkarken cross."],["1-2, slip, 2","Vur, rakip cevap verir, slip, tekrar vur."]],en:[["Slide with the knees","No punch: slide left and right with knees and hips."],["Slip an imaginary jab","Imagine the opponent's jab and slip it."],["Slip + 2","Cross as you come out of the slip."],["1-2, slip, 2","Punch, he answers, slip, punch again."]]},
 roll:{tr:[["U çiz","Dizlerden yavaşça U çiz."],["Roll + kroşe","Kalktığın taraftan kroşe."],["3, roll, 3-2","Kroşe, cevabın altından roll, 3-2."]],en:[["Draw a U","Slowly draw a U with the knees."],["Roll + hook","Hook from the side you rise on."],["3, roll, 3-2","Hook, roll under the answer, 3-2."]]},
 blk:{tr:[["Blok pozisyonu","Eldiven kulakta, dirsek aşağı; sağ, sol."],["Blok + cevap","Blok-blok, sonra 3-2."]],en:[["Block position","Glove on the ear, elbow down; right, left."],["Block + answer","Block-block, then 3-2."]]},
 parry:{tr:[["Küçük parry","Arka elle küçük dokunuş."],["Parry + jab","Parry ve hemen jab."],["Parry + 1-2","Parry, sonra 1-2."]],en:[["Small parry","A small touch with the rear hand."],["Parry + jab","Parry and jab right away."],["Parry + 1-2","Parry, then 1-2."]]},
 pivot:{tr:[["Ayağı hisset","Ağırlığı ön ayağın parmak ucuna ver."],["Yavaş pivot","Ön ayak üzerinde dön, arka ayak çeyrek daire."],["Jab + pivot","Jab, sonra pivot, yeni açıda gard."],["1-2, pivot, 1-2","Vur, açı al, tekrar vur."]],en:[["Feel the foot","Put the weight on the ball of the lead foot."],["Slow pivot","Turn on the lead foot, rear foot draws a quarter circle."],["Jab + pivot","Jab, then pivot, guard at the new angle."],["1-2, pivot, 1-2","Punch, take the angle, punch again."]]}
};

/* ========== combos ========== */
const COMBOS=[
 {id:1,lv:1,core:1,n:["Jab, reset","Jab, reset"],s:['1'],why:["Her şeyin temeli: atıp gardına dön.","The foundation: throw and return to guard."],tips:{tr:["Arka el çenede","Aynı yoldan geri"],en:["Rear hand on the chin","Back the same way"]}},
 {id:2,lv:1,core:0,n:["Çift jab","Double jab"],s:['1','1'],why:["İlki ölçer, ikincisi vurur.","The first measures, the second hits."],tips:{tr:["İkinci jabda yarım adım"],en:["Half step on the second jab"]}},
 {id:3,lv:1,core:1,n:["Bir-iki","One-two"],s:['1','2'],why:["Boksun en önemli kombinasyonu.","The most important combination in boxing."],tips:{tr:["Jab geri gelirken cross çıkar","Cross'ta arka ayak döner"],en:["The cross goes as the jab comes back","The rear foot turns on the cross"]}},
 {id:4,lv:1,core:1,n:["Adım-jab, çık","Step-jab, out"],s:['step','1','out'],why:["Yumruk ve ayak aynı anda biter, vurup çıkarsın.","Punch and foot finish together, you hit and leave."],tips:{tr:["Çıkarken önce arka ayak"],en:["Rear foot first going out"]}},
 {id:5,lv:1,core:1,n:["1-1-2","1-1-2"],s:['1','1','2'],why:["Çift jabla gir, cross ile bitir.","Come in with a double jab, finish with the cross."],tips:{tr:["İkinci jab yarı yoldan çıkar, ama iki ayrı yumruk","Jab atarken sağ el kıpırdamaz, çenede kalır","Jablarla adım at: mesafeyi kapat, sonra cross"],en:["The second jab starts from halfway, but they are two separate punches","The right hand stays still on the chin while you jab","Step with the jabs to close the range, then the cross"]}},
 {id:6,lv:2,core:0,n:["Gövde-kafa","Body-head"],s:['1b','2'],why:["Aşağı göster, yukarı vur.","Show low, hit high."],tips:{tr:["Dizlerle in","2 ile kalk"],en:["Go down with the knees","Come up with the 2"]}},
 {id:7,lv:2,core:1,n:["1-2-3","1-2-3"],s:['1','2','3'],why:["Klasik üçlü: düz, düz, kroşe.","The classic three: straight, straight, hook."],tips:{tr:["Kroşe, cross geri gelirken kalça dönüşüyle çıkar","Bir el dışarıdayken diğeri çenede","Uzak mesafede kroşeyi uzun at"],en:["The hook goes with the hip rotation as the cross comes back","One hand out, the other at home on the chin","From long range throw a long hook"]}},
 {id:8,lv:2,core:1,n:["1-2, slip, 2","1-2, slip, 2"],s:['1','2','slip','2'],opp:{2:[["Rakip cross ile cevap veriyor","He answers with a cross"],'his right']},why:["Vurduktan sonra rakip cevap verir: slip ve cevap.","After you punch he answers: slip and counter."],tips:{tr:["Slip dizlerle","Slipten hemen 2"],en:["Slip with the knees","Cross straight out of the slip"]}},
 {id:9,lv:2,core:0,n:["1-2, çekil, 2","1-2, pull, 2"],s:['1','2','back','2'],opp:{2:[["Rakip jabla cevap veriyor","He answers with a jab"],'his jab']},why:["Karşılığı boşa çıkar, geri gelirken vur.","Make his answer miss and hit as you come back."],tips:{tr:["Ağırlık arka ayağa"],en:["Weight on the back foot"]}},
 {id:10,lv:2,core:1,n:["1-2-3-2","1-2-3-2"],s:['1','2','3','2'],why:["Dört yumrukluk temel seri.","The basic four-punch series."],tips:{tr:["Dengede kal: gölgede ıskalasan da öne düşme","Kalça döner, eller dönüşün üstünde akar","Son 2'den sonra çık"],en:["Stay balanced: even when you miss in shadow, don't fall forward","Hips rotate, the hands flow off the rotation","Get out after the last 2"]}},
 {id:11,lv:2,core:0,n:["Çift kroşe","Double hook"],s:['3b','3'],why:["Aynı elle gövde, sonra kafa.","Same hand: body, then head."],tips:{tr:["Gövdede dizlerle çök"],en:["Drop with the knees for the body"]}},
 {id:12,lv:3,core:0,n:["1-2, blok-blok, 3-2","1-2, block-block, 3-2"],s:['1','2','blk','3','2'],opp:{2:[["Rakip iki kroşe atıyor","He throws two hooks"],'his hooks']},why:["Vur, kroşeleri blokla, karşılık ver.","Punch, block his hooks, counter."],tips:{tr:["Blokta eldiven kafada"],en:["Glove on the head when blocking"]}},
 {id:13,lv:3,core:0,n:["1-2-3, roll, 3-2","1-2-3, roll, 3-2"],s:['1','2','3','roll','3','2'],opp:{3:[["Rakip sağ kroşe atıyor","He throws a right hook"],'his right hook']},why:["Karşılığın altından geç, kalktığın yerden vur.","Go under the answer, punch from where you rise."],tips:{tr:["Roll dizlerden U"],en:["Roll is a U from the knees"]}},
 {id:14,lv:3,core:0,n:["1, gövdeye 2, 3","1, body 2, 3"],s:['1','2b','3'],why:["Kafa-gövde-kafa: gardını oynat.","Head-body-head: move his guard around."],tips:{tr:["Gövdeye 2'de dizler"],en:["Knees on the body cross"]}},
 {id:15,lv:3,core:0,n:["1-2, pivot, 1-2","1-2, pivot, 1-2"],s:['1','2','pivot','1','2'],why:["Vur, açı al, yeni açıdan tekrar vur.","Punch, take the angle, punch again from there."],tips:{tr:["Pivot ön ayakta"],en:["Pivot on the lead foot"]}},
 {id:16,lv:3,core:0,n:["1-6-3-2","1-6-3-2"],s:['1','6','3','2'],why:["İçeride çalışma: jab, sağ aparkat, sol kroşe, cross.","Inside work: jab, rear uppercut, lead hook, cross."],tips:{tr:["Jabla adım at: kısa yumruklar için mesafeyi kapat","Her yumrukta bir ayak yere basar","Aparkat kısa, ön kol dikey"],en:["Step in with the jab to close the range for the short punches","A foot lands with every punch","Short uppercut, forearm vertical"]}},
 {id:17,lv:2,core:0,n:["1-2-5","1-2-5"],s:['1','2','5'],why:["Düz, düz, sonra ortadan yukarı: gardın arasından geçer.","Straight, straight, then up the middle: it goes through the guard."],tips:{tr:["Cross atarken ön eli indir, aparkat hazır olsun","Yana yatma: dik dur, eksenin etrafında dön","Ön kol dikey gelsin"],en:["Drop the lead hand as the cross goes, uppercut ready","Don't lean: stay upright, rotate around your axis","Forearm vertical"]}},
 {id:18,lv:2,core:0,n:["Slip, 1-2","Slip, 1-2"],s:['slip','1','2'],opp:{0:[["Rakip jab atıyor","He jabs"],'his jab']},why:["Jabın dışına kay, dönerken 1-2 ile cevap ver.","Slip outside the jab and answer with 1-2 as you come back."],tips:{tr:["Slip küçük: baş çizgiden çıksın, yeter","Dönerken jab çıksın, bekleme"],en:["A small slip: the head off the line is enough","The jab leaves as you come back, don't wait"]}},
 {id:19,lv:2,core:0,n:["Slip, 2, gövdeye kroşe","Slip, 2, body hook"],s:['slip','2','3b'],opp:{0:[["Rakip jab atıyor","He jabs"],'his jab']},why:["Slipten cross, sonra ön elle gövdeye: önce yukarı, sonra aşağı.","Cross out of the slip, then the lead hand to the body: high first, then low."],tips:{tr:["Cross'tan sonra dizlerle in, belden eğilme","Gövdeye vururken arka el çenede"],en:["After the cross go down with the knees, not the waist","Rear hand on the chin while you hit the body"]}},
 {id:20,lv:2,core:0,n:["Slip, 2-5","Slip, 2-5"],s:['slip','2','5'],opp:{0:[["Rakip jab atıyor","He jabs"],'his jab']},why:["Slipten cross, sonra ortadan aparkat.","Cross out of the slip, then the uppercut up the middle."],tips:{tr:["Cross'un dönüşü aparkatı yükler","Aparkat kısa, dirsek bükük"],en:["The turn of the cross loads the uppercut","A short uppercut, elbow bent"]}}
];
const cb=id=>COMBOS.find(c=>c.id===id);

/* ========== Kev homework ========== */
const HW=[
 {id:'A',vid:'7623',n:["Adım-jab merdiveni + ayna blokları","Step-jab ladder + mirror blocks"],idea:["Ayakla yumruğu tek parça yap ve attığın her yumruğun karşılığı olan bloğu öğren. Aynadaki sen rakipsin.","Make foot and punch one movement, and learn the block that answers every punch you throw. The mirror is the opponent."],s:['step','reset','1','2','reset']},
 {id:'D',vid:'7789',n:["Gir, çık ve açı","In, out and angle"],idea:["Hayali bir rakibin etrafında: gir, vur, çık, sonra yana adımla yeni açıdan gir. Aynı çizgiden girip çıkma.","Around an imaginary opponent: in, punch, out, then side-step and come in from a new angle. Don't use the same line."],s:['step','out','step','1','2','out']},
 {id:'C',vid:'7759',n:["Mesafeye göre gard","Guard by distance"],idea:["Dışarıda gard biraz açık ama eller kaş hizasında, küçük parry ve ayakla çık. İçeride eller kafaya yapışık. Asıl ödev geçiş: girerken kapan, çıkarken açıl.","Outside the guard opens a little but the hands stay at eyebrow height: small parry, leave with the feet. Inside the hands are glued to the head. The real homework is the change: close as you come in, open as you leave."],s:['parry','1','step','blk1','2','out']},
 {id:'B',vid:'7650',n:["Blokla, ağırlığı kaydır, karşılık ver","Block, shift the weight, counter"],idea:["Blok sadece kol değil: gövde hafif döner, ağırlık o tarafa yüklenir. Karşılık o yükten, en kısa yoldan çıkar.","A block isn't just the arm: the body turns a little and the weight loads to that side. The counter comes out of that load by the shortest path."],s:['blk1','2'],opp:{0:[["Rakip jab atıyor","He throws a jab"],'his jab']}},
 {id:'F',vid:'8072',n:["Parry + yana adım + karşılık","Parry + side step + counter"],idea:["Parry yaparken baş ve gövde de hattan çıkar, sonra yana adımla düz çizgiden çık. Asıl odak ayaklar.","As you parry the head and body leave the line, then a side step takes you off his straight line. The real focus is the feet."],s:['parry','right','1','2'],opp:{0:[["Rakip jab atıyor","He throws a jab"],'his jab']}},
 {id:'H',vid:'7423',n:["Gövde kroşesi: ağırlığı ver, çök","Body hook: shift and drop"],idea:["Gövde kroşesi bir roll'un içinde atılır: bacaklar indirir, ağırlık yana kayar, kroşe hareketin ucunda gelir. Sonra ağırlığı geri kaydır ve çık.","The body hook is thrown inside a roll: the legs take you down, the weight shifts, the hook comes at the end of that movement. Then shift back and leave."],s:['2','3b']},
 {id:'J',vid:'8745',n:["Roll + kroşe","Roll + hook"],idea:["Roll'dan çıkarken öne ve hafif çapraz adım atarsın, yeni açıda doğrulup hemen vurursun. Yarım derinlikte kal.","Coming out of the roll you step forward and slightly across, rise at a new angle and punch right away. Stay at half depth."],s:['roll','3'],opp:{0:[["Rakip sağ kroşe atıyor","He throws a right hook"],'his right hook']}},
 {id:'K',vid:'8898',n:["Blok, karşılık, savunma","Block, counter, defend"],idea:["Yumruğun içine girersen aynı taraftaki elle, yumrukla dönersen karşı elle cevap verirsin. Her blok ve karşılığı bir savunmayla bitir.","Go into the punch and it's the same-side hand; turn with it and it's the opposite hand. Finish every block and counter with a defence."],s:['blk1','1','2','roll'],opp:{0:[["Rakip jab atıyor","He throws a jab"],'his jab'],3:[["Rakip kroşe ile cevap veriyor","He answers with a hook"],'his hook']}},
 {id:'G',vid:'8154',n:["Yumruk grubu + savunma grubu","Punch group + defence group"],idea:["Sabit bir kombo değil, bir kalıp: yumruklar, savunma, yumruklar, savunma. Saldırı ile savunma arasında durmadan ak.","Not a fixed combo but a pattern: punches, defence, punches, defence. Flow between attack and defence without stopping."],s:['1','back','slip','2','duck','duck','3']},
 {id:'E',vid:'7948',n:["Mesafe devresi: dış, orta, iç","Distance circuit: out, mid, in"],idea:["Dışta uzun yumruk ve çık, ortada slip ve karşılık, içte kısa yumruk ve hemen savunma. Mesafeler arası köprü jab.","Outside: long punches and out. Middle: slip and counter. Inside: short punches and an instant defence. The jab is the bridge."],s:['1','2','out','step','slip','2','step','3','blk1']},
 {id:'I',vid:'8549',n:["Slip ve arka ayaktan fırla","Slip and launch off the back foot"],idea:["Slip bir yayı kurar, arka ayaktan fırlamak onu boşaltır. Slip ile saldırı tek hareket.","The slip winds the spring, launching off the back foot releases it. Slip and attack are one movement."],s:['slip','launch','1','2'],opp:{0:[["Rakip jab atıyor","He throws a jab"],'his jab']}},
 {id:'O',vid:'8985',n:["Çıkış: geri, yaslan, yana çık","Exit: back, lean, step out"],idea:["Baskı altında düz geri kaçma: arka ayakla yer aç, ağırlık geride, sonra yana çık. En sonunda: vur, vur, çık.","Under pressure don't run straight back: make space with the back foot, keep the weight back, then step out sideways. In the end: punch, punch, out."],s:['back','lean','right','1','2','left'],opp:{0:[["Rakip üstüne geliyor","He comes at you"],'he comes in']}}
];
const hwById=id=>HW.find(h=>h.id===id);
const curHw=()=>hwById(S.get('hw','A'))||HW[0];

/* ========== reaction ========== */
const REACT=[
 {lv:1,s:["Jab geliyor","Jab coming"],c:'Jab',a:["Parry, sonra 1-2","Parry, then 1-2"],k:'d'},
 {lv:1,s:["Cross geliyor","Cross coming"],c:'Cross',a:["Slip, sonra 2","Slip, then 2"],k:'d'},
 {lv:1,s:["🎯 Uzakta","🎯 Far away"],c:'Far',a:["Adım-jab, hemen çık","Step-jab, straight out"],k:'a'},
 {lv:1,s:["🎯 Gardı düştü","🎯 Guard dropped"],c:'Open',a:["1-2, sonra geri adım","1-2, then step back"],k:'a'},
 {lv:2,s:["Sol kroşe geliyor","Lead hook coming"],c:'Hook',a:["Blok, sonra 2-3","Block, then 2-3"],k:'d'},
 {lv:2,s:["Gövdeye jab","Body jab"],c:'Body',a:["Dirsekle blok, sonra 1-2","Elbow block, then 1-2"],k:'d'},
 {lv:2,s:["🎯 Geri çekiliyor","🎯 Backing up"],c:'Backing up',a:["Çift jabla takip, sonra 2","Follow with a double jab, then 2"],k:'a'},
 {lv:2,s:["🎯 Yüksek gardda","🎯 High guard"],c:'Shell',a:["Gövdeye jab, kafaya 2","Body jab, cross to the head"],k:'a'},
 {lv:3,s:["Sağ kroşe geliyor","Right hook coming"],c:'Big right',a:["Roll, sonra 3-2","Roll, then 3-2"],k:'d'},
 {lv:3,s:["1-2 geliyor","1-2 coming"],c:'One two',a:["Parry, slip, sonra 2","Parry, slip, then 2"],k:'d'},
 {lv:3,s:["🎯 İplerde","🎯 On the ropes"],c:'Ropes',a:["Gövde kroşesi, kafa kroşesi, yana çık","Body hook, head hook, step out"],k:'a'},
 {lv:3,s:["🎯 Üstüne geliyor","🎯 Coming at you"],c:'Coming in',a:["Jab, sonra pivot","Jab, then pivot"],k:'a'},
 {lv:4,s:["Aparkat geliyor","Uppercut coming"],c:'Uppercut',a:["Avuçla yakala, sonra 2-3","Catch it, then 2-3"],k:'d'},
 {lv:4,s:["Çift jab geliyor","Double jab coming"],c:'Double jab',a:["Geri çekil, çekil, sonra 2","Pull back twice, then 2"],k:'d'},
 {lv:4,s:["🎯 Sola kaçıyor","🎯 Circling away"],c:'Circling',a:["Yana adımla yolunu kes, 1-2","Cut him off, 1-2"],k:'a'},
 {lv:4,s:["🎯 Yoruldu","🎯 He is tired"],c:'Tired',a:["Bas: 1-2-3-2, sonra çık","Press: 1-2-3-2, then out"],k:'a'}
];
const RQ={'Jab':['parry','1','2'],'Cross':['slip','2'],'Far':['step','1','out'],'Open':['1','2','back'],'Hook':['blk1','2','3'],'Body':['blk1','1','2'],'Backing up':['1','1','2'],'Shell':['1b','2'],'Big right':['roll','3','2'],'One two':['parry','slip','2'],'Ropes':['3b','3','right'],'Coming in':['1','pivot'],'Uppercut':['blk1','2','3'],'Double jab':['back','back','2'],'Circling':['left','1','2'],'Tired':['1','2','3','2','out']};
const OQ={'Jab':['1'],'Cross':['2'],'Hook':['3'],'Body':['1b'],'Big right':['4'],'One two':['1','2'],'Uppercut':['6'],'Double jab':['1','1'],'Far':['o_far'],'Open':['o_drop'],'Backing up':['o_back'],'Shell':['o_shell'],'Ropes':['o_ropes'],'Coming in':['o_in'],'Circling':['o_circle'],'Tired':['o_tired']};
REACT.forEach(x=>{x.q=RQ[x.c]||[];x.o=OQ[x.c]||[]});
const rSet=(lv,k)=>REACT.filter(x=>x.lv<=lv&&(k==='m'||x.k===k));

/* ========== weeks ========== */
const WEEKS=[
 {t:["Duruş ve ayaklar","Stance and footwork"],tech:['G','1','2'],combos:[1,3,4,5],rl:1},
 {t:["Savunma → karşılık","Defence → counter"],tech:['slip','parry','1b'],combos:[3,5,6,8,9],rl:2},
 {t:["Kroşe, mesafe ve açı","Hooks, distance and angles"],tech:['3','3b','roll','pivot'],combos:[7,10,11,14,15],rl:3},
 {t:["Birleştirme","Putting it together"],tech:['blk','5','6'],combos:[8,10,12,13,16],rl:4}
];
const SPW=3;
const wkIdx=()=>{const o=S.get('wkOv',null);if(o!==null)return o;return Math.min(3,Math.floor(S.get('done',0)/(SPW*2)))};
const weekNo=()=>{const o=S.get('wkOv',null);if(o!==null)return o*2+1;return Math.min(8,Math.floor(S.get('done',0)/SPW)+1)};

/* ========== sessions ========== */
function bagSession(){const W=WEEKS[wkIdx()],L=S.get('rlen',180),c=W.combos.map(cb),B=S.get('bag',true);const bt=B?'':' ('+t('noBag')+')';
 return [
  {t:LG==='en'?'Jab and feet':'Jab ve ayaklar',m:'combo',sec:L,combos:[cb(1),cb(4)],tempo:'slow',bag:1,txt:LG==='en'?'Move around the bag: jab, step, reset. Never stand square in front of it.':'Torbanın etrafında dön: jab, adım, reset. Torbanın tam karşısında durma.'},
  {t:LG==='en'?'1-2 and out':'1-2 ve çık',m:'combo',sec:L,combos:[cb(3),cb(5)],tempo:'mid',bag:1,txt:LG==='en'?'1-2, then a side step or pivot to take an angle.':'1-2, sonra yana adım ya da pivotla açı al.'},
  {t:LG==='en'?'This week\'s combos':'Haftanın komboları',m:'combo',sec:L,combos:c,tempo:'mid',bag:1,txt:LG==='en'?'Every series ends with a defence or a step.':'Her seri bir savunma ya da adımla biter.'},
  {t:LG==='en'?'Body-head':'Gövde-kafa',m:'combo',sec:L,combos:[cb(6),cb(11),cb(14)],tempo:'mid',bag:1,txt:LG==='en'?'Go down with the knees, come up with a punch.':'Dizlerle in, bir yumrukla kalk.'},
  {t:t('bag')+': '+(LG==='en'?'power':'güç')+bt,m:'power',sec:120,txt:LG==='en'?'One hard punch or short series on every call. Full reset in between. Power from the ground.':'Her komutta tek sert yumruk ya da kısa seri. Arada tam reset. Güç yerden.'},
  {t:t('bag')+': '+(LG==='en'?'speed':'hız')+bt,m:'int',on:15,off:15,sec:120,txt:LG==='en'?'15 s fast straight punches, 15 s rest. Loose and quick.':'15 sn hızlı düz yumruk, 15 sn dinlen. Gevşek ve çabuk.'}
 ]}
function hwSession(h){const c={n:h.n,s:h.s,opp:h.opp};return [
 {t:(LG==='en'?'Slow, with the figure':'Yavaş, figürle birlikte'),m:'combo',sec:120,combos:[c],tempo:'slow',txt:LG==='en'?'Slowly, in front of the mirror. One checkpoint per rep.':'Ayna karşısında yavaşça. Her tekrarda tek bir kontrol noktası.'},
 {t:(LG==='en'?'Normal speed':'Normal hız'),m:'combo',sec:120,combos:[c],tempo:'mid',txt:LG==='en'?'Normal speed, guard after every rep.':'Normal hız, her tekrardan sonra gard.'},
 {t:(LG==='en'?'Without looking':'Bakmadan'),m:'free',sec:60,cue:LG==='en'?'Your turn':'Sıra sende',txt:LG==='en'?'Do it on your own, without looking at the screen.':'Ekrana bakmadan, kendin yap.'}]}
function fullSession(short){
 const W=WEEKS[wkIdx()],bag=S.get('bag',true),L=S.get('rlen',180),B=bag?t('bag'):(LG==='en'?'Shadow / double-end':'Gölge / double-end'),c=W.combos.map(cb);
 const E=LG==='en';
 if(short)return [{t:E?'Warm-up':'Isınma',m:'free',sec:120,txt:E?'Rope or light shadow boxing.':'İp ya da hafif gölge boks.'},{t:E?'Combos in the air':'Kombo gölge',m:'combo',sec:L,combos:c,tempo:'slow',txt:E?'Slow, guard after every combo.':'Yavaş tempo, her kombodan sonra gard.'},{t:E?'Reaction':'Reaksiyon',m:'react',sec:L,lv:W.rl,kind:'m',txt:''},{t:B+(E?': technique':': teknik'),m:'combo',sec:L,combos:c,tempo:'slow',bag:1,txt:E?'Technique, not power.':'Güç değil teknik.'},{t:B+(E?': combos':': kombo'),m:'combo',sec:L,combos:c,tempo:'mid',bag:1,txt:E?'Medium tempo, 70% power.':'Orta tempo, %70 güç.'},{t:E?'Cool-down':'Soğuma',m:'free',sec:120,txt:E?'Slow shadow boxing and stretching.':'Yavaş gölge boks ve esneme.'}];
 const R=[{t:E?'Warm-up':'Isınma',m:'free',sec:L,txt:E?'Rope or light shadow boxing.':'İp ya da hafif gölge boks.'},{t:E?'Footwork':'Ayaklar',m:'foot',sec:120,txt:E?'Hear the call, take a small step that way. Guard always up.':'Komutu duy, o yöne küçük adım at. Gard hep yerinde.'}];
 W.tech.forEach(id=>{const x=tk(id);if(x.k)R.push({t:(E?'Technique: ':'Teknik: ')+X(x.n),m:'combo',sec:120,combos:[{n:x.n,s:[x.k]}],tempo:'slow',tech:id,txt:E?'Slow and perfect.':'Yavaş ve kusursuz.'})});
 R.push({t:E?'Combos in the air 1':'Kombo gölge 1',m:'combo',sec:L,combos:c,tempo:'slow',txt:''},{t:E?'Combos in the air 2':'Kombo gölge 2',m:'combo',sec:L,combos:c,tempo:'mid',txt:''},{t:E?'Reaction 1':'Reaksiyon 1',m:'react',sec:L,lv:W.rl,kind:'m',txt:''},{t:E?'Reaction 2':'Reaksiyon 2',m:'react',sec:L,lv:W.rl,kind:'m',txt:''},{t:B+(E?': technique':': teknik'),m:'combo',sec:L,combos:c,tempo:'slow',bag:1,txt:''},{t:B+(E?': combos':': kombo'),m:'combo',sec:L,combos:c,tempo:'mid',bag:1,txt:''},{t:B+(E?': power':': güç'),m:'power',sec:120,txt:''},{t:B+(E?': speed':': hız'),m:'int',on:15,off:15,sec:120,txt:''},{t:E?'Cool-down':'Soğuma',m:'free',sec:120,txt:''});
 return R}
const mins=R=>Math.round(R.reduce((s,r)=>s+r.sec,0)/60+R.length-1);

/* ========== extra strings ========== */
Object.assign(T,{
 drills:["Drill","Drills"],catBag:["Torba","Bag"],catDef:["Savunma + karşılık","Defence + counter"],catFoot:["Ayaklar","Footwork"],catShadow:["Gölge ve reaksiyon","Shadow and reaction"],
 drillIntro:["Bir drill seç, figürü izle, sonra ▶ ile birlikte yap. Telefon her hareketi figürle aynı anda söyler.","Pick a drill, watch the figure, then press ▶ and do it together. The phone calls every move at the same moment the figure does it."],
 how:["Nasıl yapılır","How to do it"],key:["Tek odak","One focus"],rounds:["raunt","rounds"],free:["Serbest raunt","Custom round"],freeSub:["Kendi rauntunu kur","Build your own round"],
 getReady:["Hazırlan","Get ready"],stance:["Gardını al","Take your guard"],view:["Görünüş","View"],vQ:["3/4","3/4"],vF:["Ön","Front"],vS:["Yan","Side"],
 preview:["Önizleme","Preview"],nowDo:["Şimdi sen","Your turn"],loading:["Figür yükleniyor…","Loading figure…"],
 on:["Açık","On"],work:["ÇALIŞ","WORK"],workSub:["Durmadan, gevşek","Non-stop, loose"],
 hwH:["Ödev","Homework"]
});

/* ========== drills ==========
 round modes: combo (combos[] with s tokens + optional opp cues), react (set[] of REACT codes or lv/kind),
 int (on/off seconds), power, foot, free */
const C=(n,s,opp)=>({n,s,opp});
const DRILLS=[
 // ---- bag
 {id:'b1',cat:'bag',n:["Jab merdiveni","Jab ladder"],key:["Her jabdan sonra el aynı yoldan geri.","After every jab the hand comes back the same way."],
  how:{tr:["1 jab, sonra 2, sonra 3 jab.","Her seriden sonra küçük bir adımla açı değiştir.","Güç değil hız ve geri çekiş."],en:["1 jab, then 2, then 3 jabs.","After each series change the angle with a small step.","Not power: speed and snap back."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["Jab","Jab"],['1']),C(["Çift jab","Double jab"],['1','1']),C(["Üçlü jab","Triple jab"],['1','1','1'])]},nr:3},
 {id:'b2',cat:'bag',n:["1-2 ve çık","1-2 and out"],key:["Cross'tan sonra hemen geri adım, torbanın önünde kalma.","Step back right after the cross, don't stay in front of the bag."],
  how:{tr:["Torbaya bir kol boyu mesafede dur.","1-2 at, geri adımla çık.","Tekrar gir, bu sefer yana çık."],en:["Stand one arm's length from the bag.","Throw 1-2, step back out.","Come in again, this time step out sideways."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["1-2, geri çık","1-2, step out"],['1','2','out']),C(["1-2, sağa çık","1-2, step right"],['1','2','right'])]},nr:3},
 {id:'b3',cat:'bag',n:["Kombo inşası","Combo builder"],key:["Her yeni yumruk eklenince ilk yumruklar bozulmasın.","When a punch is added, the first punches must stay clean."],
  how:{tr:["1, sonra 1-2, sonra 1-2-3, sonra 1-2-3-2.","Her biri 3 kez.","Son yumruktan sonra gard."],en:["1, then 1-2, then 1-2-3, then 1-2-3-2.","Each 3 times.","Guard after the last punch."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["Jab","Jab"],['1']),C(["1-2","1-2"],['1','2']),C(["1-2-3","1-2-3"],['1','2','3']),C(["1-2-3-2","1-2-3-2"],['1','2','3','2'])]},nr:3},
 {id:'b4',cat:'bag',n:["Gövde-kafa","Body-head"],key:["Gövdeye dizlerle in, belden eğilme.","Go to the body with the knees, not the waist."],
  how:{tr:["Gövdeye at, kafaya kalk.","İnerken gözler torbada.","Her seriden sonra gard."],en:["Hit the body, come up to the head.","Eyes on the bag as you go down.","Guard after every series."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["Gövdeye jab, 2","Body jab, 2"],['1b','2']),C(["Gövdeye 2, 3","Body 2, 3"],['2b','3']),C(["Çift kroşe","Double hook"],['3b','3'])]},nr:3},
 {id:'b5',cat:'bag',n:["Seriyi savunmayla bitir","Finish with defence"],key:["Son yumruktan sonra kafa hattan çıkar.","After the last punch the head leaves the line."],
  how:{tr:["Kombo at.","Hemen bir savunma yap: slip, roll ya da blok.","Torba sana vuruyormuş gibi düşün."],en:["Throw the combo.","Right away do a defence: slip, roll or block.","Imagine the bag hits back."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["1-2, slip","1-2, slip"],['1','2','slip']),C(["1-2-3, roll","1-2-3, roll"],['1','2','3','roll']),C(["2-3, blok","2-3, block"],['2','3','blk'])]},nr:3},
 {id:'b6',cat:'bag',n:["Açı al","Take an angle"],key:["Vurduğun yerde durma.","Don't stay where you punched."],
  how:{tr:["Kombo at.","Pivot ya da yana adımla açı değiştir.","Yeni açıdan tekrar vur."],en:["Throw the combo.","Change the angle with a pivot or a side step.","Punch again from the new angle."]},
  r:{m:'combo',tempo:'mid',bag:1,combos:[C(["1-2-3, pivot","1-2-3, pivot"],['1','2','3','pivot']),C(["1-2, sola, 2","1-2, left, 2"],['1','2','left','2'])]},nr:3},
 {id:'b7',cat:'bag',n:["Güç: tek yumruk","Power: single shots"],key:["Güç yerden: ayak, kalça, omuz, kol en son.","Power from the ground: foot, hip, shoulder, arm last."],
  how:{tr:["Komutta tek sert yumruk.","Sonra tam reset: gard ve duruş.","Hız değil kalite."],en:["One hard punch on the call.","Then full reset: guard and stance.","Quality, not speed."]},
  r:{m:'power'},nr:2,sec:120},
 {id:'b8',cat:'bag',n:["Hız 15/15","Speed 15/15"],key:["Gevşek kal, kasılırsan yavaşlarsın.","Stay loose: tension slows you down."],
  how:{tr:["15 sn düz yumruk, olabildiğince hızlı.","15 sn dinlen, gard yerinde.","Güç önemli değil."],en:["15 s straight punches, as fast as you can.","15 s rest, guard up.","Power doesn't matter."]},
  r:{m:'int',on:15,off:15},nr:2,sec:120},
 {id:'b9',cat:'bag',n:["Tabata 20/10","Tabata 20/10"],key:["Son 10 saniyede de teknik aynı kalsın.","Keep the technique the same in the last seconds too."],
  how:{tr:["20 sn hızlı 1-2.","10 sn dinlen.","8 tur = 4 dakika."],en:["20 s fast 1-2s.","10 s rest.","8 sets = 4 minutes."]},
  r:{m:'int',on:20,off:10},nr:1,sec:240},
 // ---- defence + counter
 {id:'d1',cat:'def',n:["Slip ve karşılık","Slip and counter"],key:["Slip dizlerle, karşılık aynı anda.","Slip with the knees, counter at once."],
  how:{tr:["Rakip jab atar: dışına slip, cross ile cevap.","Rakip cross atar: slip, kroşe ile cevap.","Cevaptan sonra gard."],en:["He jabs: slip outside, answer with the cross.","He throws a cross: slip, answer with the hook.","Guard after the answer."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Jaba slip, 2","Slip the jab, 2"],['slip','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Cross'a slip, 3","Slip the cross, 3"],['slip','3'],{0:[["Rakip cross atıyor","He throws a cross"],'his right']}),C(["Slip, 1-2","Slip, 1-2"],['slip','1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Slip, 2, gövdeye kroşe","Slip, 2, body hook"],['slip','2','3b'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Slip, 2-5","Slip, 2-5"],['slip','2','5'],{0:[["Rakip jab atıyor","He jabs"],'his jab']})]},nr:3},
 {id:'d2',cat:'def',n:["Roll ve karşılık","Roll and counter"],key:["Kalktığın taraftan vur.","Punch from the side you rise on."],
  how:{tr:["Rakip kroşe atar.","Dizlerden U çizerek altından geç.","Kalkarken 3-2."],en:["He throws a hook.","Go under it in a U with the knees.","3-2 as you come up."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Roll, 3-2","Roll, 3-2"],['roll','3','2'],{0:[["Rakip kroşe atıyor","He throws a hook"],'his hook']})]},nr:3},
 {id:'d3',cat:'def',n:["Parry ve karşılık","Parry and counter"],key:["Parry küçük, el yüzünden uzaklaşmaz.","A small parry, the hand stays near the face."],
  how:{tr:["Rakip jab atar.","Arka elle küçük parry.","Hemen 1-2."],en:["He jabs.","Small parry with the rear hand.","1-2 right away."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Parry, 1-2","Parry, 1-2"],['parry','1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']})]},nr:3},
 {id:'d4',cat:'def',n:["Blok ve karşılık","Block and counter"],key:["Eldiven kafaya yapışık, sonra hemen cevap.","Glove glued to the head, then answer at once."],
  how:{tr:["Rakip kroşe atar: blokla.","Bloktan hemen 3-2.","Kendi eldivenine vurma."],en:["He hooks: block.","Straight from the block: 3-2.","Don't punch your own glove."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Blok, 2","Block, 2"],['blk1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Blok-blok, 3-2","Block-block, 3-2"],['blk','3','2'],{0:[["Rakip iki kroşe","He throws two hooks"],'his hooks']})]},nr:3},
 {id:'d5',cat:'def',n:["Geri çekil ve karşılık","Pull and counter"],key:["Ağırlık arka ayağa, sonra öne gelerek vur.","Weight to the back foot, then come forward with the punch."],
  how:{tr:["Rakip jab atar.","Geri çekil, boşa çıkar.","Geri gelirken 2."],en:["He jabs.","Pull back, make him miss.","Cross as you come back."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Çekil, 2","Pull, 2"],['back','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Çekil, 2-3","Pull, 2-3"],['back','2','3'],{0:[["Rakip 1-2 atıyor","He throws 1-2"],'one two']})]},nr:3},
 {id:'d6',cat:'def',n:["Savunma zinciri","Defence chain"],key:["Savunma bitince hemen yumruk.","As the defence ends, punch."],
  how:{tr:["Rakip bir seri atar.","Slip, roll, blok sırayla.","Sonunda sen 2-3."],en:["He throws a series.","Slip, roll, block in turn.","At the end you throw 2-3."]},
  r:{m:'combo',tempo:'slow',combos:[C(["Slip, roll, 2-3","Slip, roll, 2-3"],['slip','roll','2','3'],{0:[["Rakip 1-2-3 atıyor","He throws 1-2-3"],'one two three']}),C(["Parry, slip, 2","Parry, slip, 2"],['parry','slip','2'],{0:[["Rakip 1-2 atıyor","He throws 1-2"],'one two']})]},nr:3},
 // ---- footwork
 {id:'f1',cat:'foot',n:["Gir, vur, çık","In, punch, out"],key:["Ayak ve jab aynı anda yere basar.","Foot and jab land together."],
  how:{tr:["Adımla jab.","Hemen geri çık.","Aynı çizgiden girip çıkma, sonra açıyı değiştir."],en:["Step-jab.","Step straight back out.","Don't use the same line every time, change the angle."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Adım-jab, çık","Step-jab, out"],['step','1','out']),C(["Adım, 1-2, çık","Step, 1-2, out"],['step','1','2','out'])]},nr:3},
 {id:'f2',cat:'foot',n:["Yana çık","Lateral steps"],key:["Gidilen yöndeki ayak önce, ayaklar çapraz geçmez.","The foot on that side moves first, feet never cross."],
  how:{tr:["Sola adım, jab.","Sağa adım, jab.","Gard hep yerinde."],en:["Step left, jab.","Step right, jab.","Guard always up."]},
  r:{m:'combo',tempo:'mid',combos:[C(["Sola, jab","Left, jab"],['left','1']),C(["Sağa, jab","Right, jab"],['right','1'])]},nr:3},
 {id:'f3',cat:'foot',n:["Pivot","Pivot"],key:["Ön ayağın parmak ucunda dön.","Turn on the ball of the lead foot."],
  how:{tr:["1-2 at.","Ön ayak üzerinde pivot.","Yeni açıdan 1-2."],en:["Throw 1-2.","Pivot on the lead foot.","1-2 from the new angle."]},
  r:{m:'combo',tempo:'slow',combos:[C(["1-2, pivot, 1-2","1-2, pivot, 1-2"],['1','2','pivot','1','2'])]},nr:3},
 {id:'f4',cat:'foot',n:["Ayak komutları","Footwork calls"],key:["Küçük adımlar, duruş bozulmasın.","Small steps, keep the stance."],
  how:{tr:["Komutu duy, o yöne küçük adım at.","İleri, geri, sola, sağa, pivot.","Gard hep yukarıda."],en:["Hear the call, small step that way.","Forward, back, left, right, pivot.","Guard always up."]},
  r:{m:'foot'},nr:2,sec:120},
 {id:'f5',cat:'foot',n:["Çıkış (Kev ödev O)","Exit (Kev homework O)"],key:["Düz geri kaçma: önce yer aç, sonra yana çık.","Don't run straight back: make space, then step out."],
  how:{tr:["Geri adım, yaslan.","Sağa çık.","Vur, vur, sola çık."],en:["Step back, lean.","Step out right.","Punch, punch, step out left."]},
  r:{m:'combo',tempo:'slow',combos:[C(["Geri, yaslan, sağa, 1-2, sola","Back, lean, right, 1-2, left"],['back','lean','right','1','2','left'],{0:[["Rakip üstüne geliyor","He comes at you"],'he comes in']})]},nr:3},
 {id:'f6',cat:'foot',n:["Adımla vur","Step and punch"],key:["Ayak yere bastığı anda yumruk da değer.","The punch lands as the foot lands."],
  how:{tr:["Yere bir çizgi ya da merdiven koy; yoksa hayal et.","Sol ayak basar, sol el vurur; sağ ayak basar, sağ el vurur.","Adımlar küçük, duruş bozulmaz."],en:["Put a line or a ladder on the floor, or picture one.","Left foot lands, left hand lands; right foot lands, right hand lands.","Small steps, the stance stays."]},
  r:{m:'combo',combos:[C(["Adım, jab","Step, jab"],['step','1']),C(["Adım, 1-2","Step, 1-2"],['step','1','2']),C(["İleri ileri 1-2","1-2 going forward"],['step','1','2','step','1','2']),C(["Geri geri 1-2","1-2 going back"],['out','1','2','out','1','2'])]},nr:2,sec:120},
 {id:'f7',cat:'foot',n:["Vur ve açı al","Punch and take an angle"],key:["Seri bitince rakibin önünde kalma: yana çık.","When the series ends, don't stay in front of him: step off."],
  how:{tr:["Seriyi at.","Son yumrukla birlikte yana adım ya da pivot.","Yeni açıda gard."],en:["Throw the series.","A side step or a pivot with the last punch.","Guard up at the new angle."]},
  r:{m:'combo',combos:[C(["1-2, sağa çık","1-2, step right"],['1','2','right']),C(["1-2-3, sola çık","1-2-3, step left"],['1','2','3','left']),C(["1-2-3, roll, sola çık","1-2-3, roll, step left"],['1','2','3','roll','left']),C(["1-2, pivot","1-2, pivot"],['1','2','pivot'])]},nr:2,sec:120},
 {id:'f8',cat:'foot',n:["Gir, çık, karşılık","In, out, counter"],key:["Geri adım savunmadır; dönerken vur.","The step back is the defence; hit as you come back."],
  how:{tr:["Adımla gir, seriyi at.","Geri adımla menzilden çık.","Cross ile karşılık ver ya da yana çık."],en:["Step in and throw the series.","Step back out of range.","Answer with the cross, or step off to the side."]},
  r:{m:'combo',combos:[C(["İki adım, geri çık","Two steps, step out"],['step','step','out']),C(["Adım, 1-1-2, geri çık, 2","Step, 1-1-2, step out, 2"],['step','1','1','2','out','2']),C(["Adım, 1-1-2, geri çık, sola çık","Step, 1-1-2, step out, step left"],['step','1','1','2','out','left']),C(["1-2, roll, adım, 2","1-2, roll, step, 2"],['1','2','roll','step','2']),C(["Adım, 1-2, slip, slip","Step, 1-2, slip, slip"],['step','1','2','slip','slip'])]},nr:2,sec:120},
 {id:'f9',cat:'foot',n:["Mesafe kapat","Close the distance"],key:["Her yumrukla bir adım: rakip geri giderken peşinden git.","A step with every punch: follow him as he backs up."],
  how:{tr:["Adım atarken vur, durup vurma.","Önce küçük adımlarla, sonra büyük adımlarla.","Son yumruktan sonra gard."],en:["Punch while you step, don't stop to punch.","Small steps first, then long ones.","Guard after the last punch."]},
  r:{m:'combo',combos:[C(["Adım, 1-2-1","Step, 1-2-1"],['step','1','2','1']),C(["Uzun adım, 1-2-1","Long step, 1-2-1"],['launch','1','2','1']),C(["Adım, 1-2-3-2","Step, 1-2-3-2"],['step','1','2','3','2']),C(["Aparkat, adım, aparkat, adım","Uppercut, step, uppercut, step"],['5','step','6','step']),C(["Adım, jab, sağ kroşe, sol kroşe","Step, jab, rear hook, lead hook"],['step','1','4','3'])]},nr:2,sec:120},
 {id:'f10',cat:'foot',n:["Uzun seri (ileri)","Long series (advanced)"],key:["Önce ilk yarısı, sonra tamamı. Durma, sonuna kadar götür.","The first half first, then all of it. Don't stop, take it to the end."],
  how:{tr:["Adımla 1-2-1, geri adımla savun.","Sonra aparkat, kroşe, cross ile karşılık.","Hız en son gelir."],en:["1-2-1 stepping in, defend with the step back.","Then answer with uppercut, hook, cross.","Speed comes last."]},
  r:{m:'combo',combos:[C(["Adım, 1-2-1, geri çık","Step, 1-2-1, step out"],['step','1','2','1','out']),C(["Adım, 1-2-1, geri çık, 6-3-2","Step, 1-2-1, step out, 6-3-2"],['step','1','2','1','out','6','3','2'])]},nr:2,sec:120},
 /* asked for on 26 Dec 2026 although Kev has not taught the feint or the rear hook yet: only in these drills */
 {id:'f11',cat:'foot',n:["Feint","Feint"],key:["Önce yalancı başlangıç, sonra asıl hareket.","A fake start first, then the real move."],
  how:{tr:["Feint küçük ve hızlı: ağırlık bir an kayar, ayak yerinden pek oynamaz.","Hemen ardından asıl adım: öbür yöne ya da ileri.","Gard hiç düşmez."],en:["A feint is small and quick: the weight shifts for a moment, the foot hardly moves.","The real step follows at once: the other way, or forward.","The guard never drops."]},
  r:{m:'combo',combos:[C(["Sağa feint, sola çık","Feint right, step left"],['fr','left']),C(["Sola feint, sağa çık","Feint left, step right"],['fl','right']),C(["Feint, adım, 1-2, geri çık","Feint, step, 1-2, step out"],['feint','step','1','2','out'])]},nr:2,sec:120},
 {id:'f12',cat:'foot',n:["Açı değiştir","Change the angle"],key:["Vur, dön, yeni açıdan vur.","Hit, turn, hit from the new angle."],
  how:{tr:["1-2-1 at.","Arka ayağı çevirerek açıyı değiştir (pivot).","Yeni açıdan gövdeye vur, sonra adımla devam et."],en:["Throw 1-2-1.","Bring the back foot round to change the angle (pivot).","Hit the body from the new angle, then carry on with a step."]},
  r:{m:'combo',combos:[C(["1-2-1, pivot","1-2-1, pivot"],['1','2','1','pivot']),C(["1-2-1, pivot, gövdeye 2","1-2-1, pivot, body cross"],['1','2','1','pivot','2b']),C(["1-2-1, pivot, gövdeye 2, adım, 1-2","1-2-1, pivot, body cross, step, 1-2"],['1','2','1','pivot','2b','step','1','2'])]},nr:2,sec:120},
 // ---- shadow and reaction
 {id:'s1',cat:'shadow',n:["Omzu oku: jab mı cross mu?","Read the shoulder: jab or cross?"],key:["Elin değil omzun hareketine bak.","Watch the shoulder, not the hand."],
  how:{tr:["Rakip yavaşça jab ya da cross atar.","Jaba parry, cross'a slip.","Cevap sonra ekranda görünür."],en:["He throws a slow jab or cross.","Parry the jab, slip the cross.","The answer appears afterwards."]},
  r:{m:'react',set:['Jab','Cross'],vis:1,ospd:0.55},nr:3},
 {id:'s2',cat:'shadow',n:["Görsel savunma","Visual defence"],key:["Önce savun, sonra cevap ver.","Defend first, then answer."],
  how:{tr:["Rakip yumruk atar.","Uygun savunmayı yap ve karşılık ver.","Seviye 2: kroşe ve gövde de gelir."],en:["He punches.","Do the right defence and counter.","Level 2: hooks and body shots too."]},
  r:{m:'react',lv:2,kind:'d',vis:1},nr:3},
 {id:'s3',cat:'shadow',n:["Fırsatı gör","See the opening"],key:["Fırsat kısa sürer, hemen git.","An opening is short, go at once."],
  how:{tr:["Rakip bir açık verir: gard düşer, geri çekilir…","Açığa uygun saldırıyı yap.","🎯 = senin saldırın."],en:["He gives an opening: guard drops, backs up…","Attack the opening.","🎯 = your attack."]},
  r:{m:'react',lv:4,kind:'a',vis:1},nr:3},
 {id:'s4',cat:'shadow',n:["Karışık sparring gölgesi","Mixed sparring shadow"],key:["Rakibe göre karar ver: savun ya da saldır.","Decide by the opponent: defend or attack."],
  how:{tr:["Savunma ve fırsatlar karışık gelir.","Her cevaptan sonra gard.","Hızlandıkça rakip hızını artır."],en:["Defence and openings come mixed.","Guard after every answer.","Raise the opponent speed as you get better."]},
  r:{m:'react',lv:3,kind:'m',vis:1},nr:3},
 {id:'s5',cat:'shadow',n:["Temel kombo gölgesi","Core combo shadow"],key:["Figürle aynı anda, aynı ritimde.","Together with the figure, same rhythm."],
  how:{tr:["Ayna karşısında dur.","Figürle birlikte ★ komboları yap.","Her kombodan sonra gard ve küçük adım."],en:["Stand in front of a mirror.","Do the ★ combos together with the figure.","After every combo guard and a small step."]},
  r:{m:'combo',tempo:'slow',core:1},nr:3}
];
const drById=id=>DRILLS.find(d=>d.id===id);
function drillRounds(d){const L=d.sec||S.get('rlen',180),R=[];for(let i=0;i<(d.nr||3);i++){const r=Object.assign({t:X(d.n)+((d.nr||3)>1?' '+(i+1):''),sec:L,txt:X(d.key)},d.r);if(r.core)r.combos=COMBOS.filter(c=>c.core);if(r.m==='combo'){r.combos=r.combos.slice();if(!r.bag&&!r.call)r.ramp=1}R.push(r)}return R}

/* ========== Kev's fundamentals: one clear path ========== */
Object.assign(T,{
 train:["Bugün","Today"],path:["Kev'in yolu","Kev's path"],lib:["Kütüphane","Library"],
 skillOf:["Beceri","Skill"],goal:["Hedef","Goal"],startTrain:["Antrenmana başla","Start training"],
 shadowBag:["gölge + torba","shadow + bag"],shadowOnly:["Sadece gölge","Shadow only"],bagOnly:["Sadece torba","Bag only"],
 inspect:["Beceriyi incele","Look at the skill"],mastered:["oturdu","mastered"],now:["şimdi","now"],
 howWas:["Bugün bu beceri nasıldı?","How did this skill feel today?"],r1:["😣 Zor","😣 Hard"],r2:["🙂 Oluyor","🙂 Getting there"],r3:["💪 Oturdu","💪 Solid"],
 rateNote:["Zincirin tamamı açılınca ve 3 kez “Oturdu” deyince sıradaki beceriye geçersin.","Once the whole chain is open and you have said “Solid” 3 times, you move to the next skill."],
 levelUp:["Beceri tamamlandı! Sıradaki:","Skill done! Next:"],keepGoing:["Kaydedildi. Yarın aynı beceri.","Saved. Same skill tomorrow."],
 sessShape:["Seansın akışı","How the session goes"],warm:["Isınma: ayaklar","Warm-up: footwork"],
 sh1:["Gölge 1: yavaş, figürle","Shadow 1: slow, with the figure"],sh2:["Gölge 2: normal hız","Shadow 2: normal speed"],sh3:["Gölge 3: komutla, bakmadan","Shadow 3: on the call, no looking"],
 bg1:["Torba 1: teknik","Bag 1: technique"],bg2:["Torba 2: komutla","Bag 2: on the call"],bg3:["Torba 3: bitiriş 15/15","Bag 3: finisher 15/15"],
 seqs:["Çalışacağın seriler","The series you will drill"],inShadow:["Gölgede","In shadow"],onBagL:["Torbada","On the bag"],
 setCur:["Bu beceriyle çalış","Train this skill"],libTech:["Yumruk ve savunma teknikleri","Punch and defence technique"],libCombo:["Kombolar","Combos"],
 focusL:["Odak","Focus"],min2:["dk","min"]
});
const SK=[
 {id:'A',n:["Adım-jab ve ayna bloğu","Step-jab and mirror block"],goal:["Ayak ve jab aynı anda yere basar; her yumruktan sonra karşı bloğu yaparsın.","Foot and jab land together; after every punch you do the answering block."],
  cp:{tr:["Ön ayak ve jab aynı anda biter","Jab aynı yoldan geri gelir, arka el çenede","Yumruktan sonra blok: eldiven kafaya yapışık"],en:["Lead foot and jab finish together","Jab comes back the same way, rear hand on the chin","Block after the punch: glove glued to the head"]},
  sh:[C(["Adım-jab","Step-jab"],['step','1']),C(["Adım, 1-2","Step, 1-2"],['step','1','2']),C(["1-2, blok","1-2, block"],['1','2','blk1'])],
  bag:[C(["Adım-jab, çık","Step-jab, out"],['step','1','out']),C(["Adım, 1-2, blok","Step, 1-2, block"],['step','1','2','blk1'])]},
 {id:'D',n:["Gir, çık ve açı","In, out and angle"],goal:["Vurup çıkarsın ve aynı çizgiden tekrar girmezsin.","You hit and leave, and never come back in on the same line."],
  cp:{tr:["Girerken ön ayak, çıkarken arka ayak önce","Vurduğun yerde durma","Yana adımla yeni açıdan gir"],en:["Lead foot first coming in, rear foot first going out","Don't stay where you punched","Come in again from a new angle with a side step"]},
  sh:[C(["Adım-jab, çık","Step-jab, out"],['step','1','out']),C(["Adım, 1-2, çık","Step, 1-2, out"],['step','1','2','out']),C(["1-2, sola çık","1-2, step left"],['1','2','left'])],
  bag:[C(["Adım, 1-2, çık","Step, 1-2, out"],['step','1','2','out']),C(["1-2, pivot, 1-2","1-2, pivot, 1-2"],['1','2','pivot','1','2'])]},
 {id:'C',n:["Mesafeye göre gard","Guard by distance"],goal:["Dışarıda rahat gard ve parry, içeri girerken gard kapanır.","Outside a relaxed guard and parry, coming in the guard closes."],
  cp:{tr:["Dışta eller kaş hizasında, küçük parry","Girerken eldivenler kafaya yapışır","Çıkarken tekrar açılır"],en:["Outside, hands at eyebrow height, small parry","Coming in, gloves glue to the head","Going out, open again"]},
  sh:[C(["Parry, adım, 1-2","Parry, step, 1-2"],['parry','step','1','2']),C(["1-2, blok, çık","1-2, block, out"],['1','2','blk1','out'])],
  bag:[C(["Gir, 1-2-3, blok, çık","In, 1-2-3, block, out"],['step','1','2','3','blk1','out'])]},
 {id:'B',n:["Blokla, ağırlığı ver, karşılık","Block, load, counter"],goal:["Blok gövdeyle yapılır, karşılık o yükten en kısa yoldan çıkar.","The block uses the body, the counter comes out of that load by the shortest path."],
  cp:{tr:["Blokta gövde hafif döner","Ağırlık blok tarafına yüklenir","Karşılık hemen, aynı hareketin devamı"],en:["The body turns a little on the block","Weight loads to the blocking side","The counter comes at once, as one movement"]},
  sh:[C(["Blok, 2","Block, 2"],['blk1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']}),C(["Blok-blok, 3-2","Block-block, 3-2"],['blk','3','2'],{0:[["Rakip iki kroşe","He throws two hooks"],'his hooks']})],
  bag:[C(["1-2, blok-blok, 3-2","1-2, block-block, 3-2"],['1','2','blk','3','2'])]},
 {id:'F',n:["Parry, yana adım, karşılık","Parry, side step, counter"],goal:["Parry ile birlikte hattan çıkarsın, sonra yeni açıdan vurursun.","With the parry you leave the line, then punch from the new angle."],
  cp:{tr:["Parry küçük, el yüzün önünde","Baş ve gövde de hattan çıkar","Yana adım, sonra 1-2"],en:["Small parry, hand in front of the face","Head and body leave the line too","Side step, then 1-2"]},
  sh:[C(["Parry, sağa, 1-2","Parry, right, 1-2"],['parry','right','1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']})],
  bag:[C(["1-2, sağa, 1-2","1-2, right, 1-2"],['1','2','right','1','2'])]},
 {id:'H',n:["Gövde kroşesi","Body hook"],goal:["Gövde kroşesi bacaklarla atılır: çök, ağırlığı ver, sonra çık.","The body hook comes from the legs: drop, shift, then get out."],
  cp:{tr:["Dizlerle çök, belden eğilme","Dirsek kalçaya yakın, kroşe kısa","Ağırlığı geri al ve çık"],en:["Drop with the knees, don't bend at the waist","Elbow near the hip, short hook","Shift back and leave"]},
  sh:[C(["2, gövdeye 3","2, body 3"],['2','3b']),C(["1-2, gövdeye 3, 3","1-2, body 3, 3"],['1','2','3b','3'])],
  bag:[C(["1-2, gövdeye 3, 3","1-2, body 3, 3"],['1','2','3b','3']),C(["Gövdeye 3, çık","Body 3, out"],['3b','out'])]},
 {id:'J',n:["Roll ve kroşe","Roll and hook"],goal:["Roll'dan yeni açıda kalkarsın ve kalkarken vurursun.","You come out of the roll at a new angle and punch as you rise."],
  cp:{tr:["Dizlerden U çiz, yarım derinlik","Gözler rakipte, eller yüzde","Kalktığın taraftan hemen kroşe"],en:["Draw a U with the knees, half depth","Eyes on him, hands on the face","Hook from the side you rise on, at once"]},
  sh:[C(["Roll, 3","Roll, 3"],['roll','3'],{0:[["Rakip sağ kroşe atıyor","He throws a right hook"],'his right hook']}),C(["1-2, roll, 3-2","1-2, roll, 3-2"],['1','2','roll','3','2'])],
  bag:[C(["1-2-3, roll, 3-2","1-2-3, roll, 3-2"],['1','2','3','roll','3','2'])]},
 {id:'K',n:["Blok, karşılık, savunma","Block, counter, defend"],goal:["Her blok ve karşılık bir savunmayla biter.","Every block and counter ends with a defence."],
  cp:{tr:["Blok, sonra hemen 1-2","Karşılıktan sonra roll ya da slip","Sonunda gard"],en:["Block, then 1-2 at once","After the counter: roll or slip","Guard at the end"]},
  sh:[C(["Blok, 1-2, roll","Block, 1-2, roll"],['blk1','1','2','roll'],{0:[["Rakip jab atıyor","He jabs"],'his jab'],3:[["Rakip kroşe ile cevap veriyor","He answers with a hook"],'his hook']})],
  bag:[C(["Blok, 1-2, roll, 3","Block, 1-2, roll, 3"],['blk1','1','2','roll','3'])]},
 {id:'G',n:["Yumruk grubu + savunma grubu","Punch group + defence group"],goal:["Saldırı ve savunma arasında durmadan akarsın.","You flow between attack and defence without stopping."],
  cp:{tr:["Yumruklar, sonra savunma, sonra yumruklar","Arada duraklama yok","Savunmadan çıkarken vur"],en:["Punches, then defence, then punches","No pause in between","Punch as you come out of the defence"]},
  sh:[C(["1-2, slip, roll, 2-3","1-2, slip, roll, 2-3"],['1','2','slip','roll','2','3'])],
  bag:[C(["1-2-3, slip, roll, 2-3","1-2-3, slip, roll, 2-3"],['1','2','3','slip','roll','2','3'])]},
 {id:'E',n:["Mesafe devresi","Distance circuit"],goal:["Dışarıda uzun yumruk, ortada slip ve karşılık, içeride kısa yumruk.","Outside long punches, middle slip and counter, inside short punches."],
  cp:{tr:["Dış: 1-2 ve çık","Orta: slip, sonra 2","İç: kısa kroşe ve blok"],en:["Outside: 1-2 and out","Middle: slip, then 2","Inside: short hook and block"]},
  sh:[C(["Dış: 1-2, çık","Outside: 1-2, out"],['1','2','out']),C(["Orta: adım, slip, 2","Middle: step, slip, 2"],['step','slip','2']),C(["İç: adım, 3, blok","Inside: step, 3, block"],['step','3','blk1'])],
  bag:[C(["1-2, adım, 3, blok, çık","1-2, step, 3, block, out"],['1','2','step','3','blk1','out'])]},
 {id:'I',n:["Slip ve fırla","Slip and launch"],goal:["Slip yayı kurar, arka ayaktan fırlayarak saldırırsın.","The slip winds the spring, you attack by launching off the back foot."],
  cp:{tr:["Slip dizlerle, ağırlık arka ayakta","Arka ayaktan it","Slip ve saldırı tek hareket"],en:["Slip with the knees, weight on the back foot","Push off the back foot","Slip and attack are one movement"]},
  sh:[C(["Slip, fırla, 1-2","Slip, launch, 1-2"],['slip','launch','1','2'],{0:[["Rakip jab atıyor","He jabs"],'his jab']})],
  bag:[C(["Slip, fırla, 1-2-3","Slip, launch, 1-2-3"],['slip','launch','1','2','3'])]},
 {id:'O',n:["Çıkış: geri, yaslan, yana çık","Exit: back, lean, step out"],goal:["Baskı altında düz geri kaçmazsın: yer açarsın, sonra yana çıkarsın.","Under pressure you don't run straight back: make space, then step out."],
  cp:{tr:["Arka ayakla yer aç","Ağırlık geride, gard yukarıda","Yana çık, vur, tekrar çık"],en:["Make space with the back foot","Weight back, guard up","Step out, punch, step out again"]},
  sh:[C(["Geri, yaslan, sağa, 1-2, sola","Back, lean, right, 1-2, left"],['back','lean','right','1','2','left'],{0:[["Rakip üstüne geliyor","He comes at you"],'he comes in']})],
  bag:[C(["1-2-3, geri, sağa, 1-2","1-2-3, back, right, 1-2"],['1','2','3','back','right','1','2'])]}
];
SK.forEach(s=>{const h=hwById(s.id);s.vid=h?h.vid:'';s.idea=h?h.idea:s.goal});
const skById=id=>SK.find(s=>s.id===id);
const skDone=()=>S.get('skm',[]);
const curSk=()=>skById(S.get('sk',null))||SK.find(s=>!skDone().includes(s.id))||SK[0];
const skSolid=id=>(S.get('skr',{})[id]||[]).filter(x=>x===3).length;
function skillSession(sk,mode){const L=120,f=X(sk.goal);const R=[];
 if(mode!=='bag')R.push(
  {t:t('warm'),m:'foot',sec:90,txt:''},
  {t:t('sh1'),m:'combo',sec:L,combos:sk.sh,tempo:'slow',txt:f},
  {t:t('sh2'),m:'combo',sec:L,combos:sk.sh,tempo:'mid',txt:f},
  {t:t('sh3'),m:'combo',call:1,sec:L,combos:sk.sh,tempo:'mid',txt:f});
 if(mode!=='shadow')R.push(
  {t:t('bg1'),m:'combo',sec:L,combos:sk.bag,tempo:'mid',bag:1,txt:f},
  {t:t('bg2'),m:'combo',call:1,sec:L,combos:sk.bag,tempo:'fast',bag:1,txt:f},
  {t:t('bg3'),m:'int',on:15,off:15,sec:L,txt:''});
 return R}
const sMins=R=>Math.round((R.reduce((s,r)=>s+r.sec,0)+(R.length-1)*30)/60);
Object.assign(T,{pathIntro:["Kev'in öğrettiği 12 temel beceri, sırayla. Her gün tek buton: önce gölge, sonra torba. Bir beceriye 3 kez “Oturdu” deyince sıradakine geçersin. Oturan becerileri Karışık antrenmanda birbirine karıştır.","The 12 fundamentals Kev taught you, in order. One button a day: shadow first, then the bag. Say “Solid” 3 times and you move to the next skill. Mix the solid skills together in Mixed training."],mix:["Karışık antrenman","Mixed training"],mixSub:["Becerileri birbirine karıştırır, sparring gibi","Mixes skills together, like sparring"],
 pick:["Hangi beceriler karışsın?","Which skills should be mixed?"],pickMin:["En az 2 beceri seç","Pick at least 2 skills"],allSk:["Hepsi","All"],
 mx1:["Gölge: karışık seriler","Shadow: mixed series"],mx2:["Gölge: komutla, karışık","Shadow: mixed calls"],mx3:["Gölge: rakibe karşı","Shadow: against the opponent"],
 mx4:["Torba: karışık seriler","Bag: mixed series"],mx5:["Torba: komutla, karışık","Bag: mixed calls"]});
function mixSession(ids,mode){const L=120,sks=ids.map(skById).filter(Boolean);const sh=[].concat(...sks.map(s=>s.sh)),bg=[].concat(...sks.map(s=>s.bag));
 const sf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const f=sks.map(s=>s.id).join(' + ');const lv=Math.min(4,1+Math.floor(sks.length/3));sh.push(...RANGE.slice(0,rangeLv()));bg.push(...RANGE.slice(0,rangeLv()));const R=[];
 if(mode!=='bag')R.push({t:t('pFeet')+' · A'+feetLv(),m:'foot',lv:feetLv(),sec:120,txt:t('feetFocus')},{t:t('mx1'),m:'combo',sec:L,combos:sf(sh),tempo:'mid',txt:f},{t:t('mx2'),m:'combo',call:1,sec:L,combos:sh,tempo:'mid',txt:f},{t:t('mx3'),m:'react',lv,kind:'m',vis:1,sec:L,txt:''});
 if(mode!=='shadow')R.push({t:t('mx4'),m:'combo',sec:L,combos:sf(bg),tempo:'mid',bag:1,txt:f},{t:t('mx5'),m:'combo',call:1,sec:L,combos:bg,tempo:'fast',bag:1,txt:f},{t:t('bg3'),m:'int',on:15,off:15,sec:L,txt:''});
 return R}

/* ========== audio ========== */
let AC=null;function beep(n=1,f=880){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();for(let i=0;i<n;i++){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.connect(g);g.connect(AC.destination);const t0=AC.currentTime+i*0.35;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.5,t0+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.3);o.start(t0);o.stop(t0+0.32)}}catch(e){}}
let VO=null;function pickVoice(){try{const vs=speechSynthesis.getVoices();VO=vs.find(v=>/en[-_]GB/i.test(v.lang)&&/Daniel|Serena|Arthur/i.test(v.name))||vs.find(v=>/en[-_](US|GB)/i.test(v.lang))||null}catch(e){}}
try{speechSynthesis.onvoiceschanged=pickVoice;pickVoice()}catch(e){}
function say(w){if(!S.get('voice',true))return;try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);if(VO)u.voice=VO;u.lang=VO?VO.lang:'en-GB';u.rate=1.05*Math.min(1.5,Math.max(1,(typeof RN!=='undefined'&&RN.k)||1));u.volume=1;setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){}},30)}catch(e){}}
const SIL='data:audio/wav;base64,UklGRmQfAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
function unlockAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume()}catch(e){}try{if(!window._sil){const a=new Audio(SIL);a.loop=true;a.setAttribute('playsinline','');window._sil=a}window._sil.play().catch(()=>{})}catch(e){}try{pickVoice();const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}


/* ========== v5: spec-driven session ========== */
Object.assign(T,{
 today2:["Bugün","Today"],begin:["Başla","Start"],ind1:["Beceri","Skill"],ind2:["Ayak","Feet"],ind3:["Rakip","Opponent"],
 pFeet:["Ayaklar","Footwork"],pTech:["Teknik","Technique"],pChain:["Zincir","Chain"],pOpp:["Rakip","Opponent"],pBag:["Torba","Bag"],pFree:["Serbest gölge","Free shadow"],
 feetFocus:["Ayaklar hiç çapraz geçmez, duruş bozulmaz.","Feet never cross, the stance never breaks."],
 flowFocus:["Durma: seriyi sonuna kadar götür. Yavaş başlar, kendiliğinden hızlanır; 🐢 🐇 ile sen ayarla.","Don't stop: take the series to the end. It starts slow and speeds up by itself; adjust with 🐢 🐇."],
 chainNew:["yeni halka","new link"],chainAll:["zincirin tamamı","whole chain so far"],
 blockR:["blok merdiveni","block ladder"],oppR:["rakip merdiveni","opponent ladder"],
 chkQ:["Kontrol","Check"],links:["Zincirin halkaları","Chain links"],linkOpen:["açık","open"],linkLocked:["sırada","coming"],
 showKev:["Bu beceriyi Kev'e göster.","Show this skill to Kev."],figOff:["Figür","Figure"],
 imagine2:["Hayal et: rakip bir şey attı","Imagine: he threw something"],imagineSub:["Savun ve karşılık ver","Defend and counter"],
 R1:["görsel, yavaş","visual, slow"],R2:["görsel, normal","visual, normal"],R3:["sadece ses","voice only"],R4:["hayal","imagined"],
 lvBack:["Ayak seviyesini bir geri al","Move footwork back one level"],chainDone:["Zincirin tamamı açık","Whole chain open"]
});
const CH={A:{s:['step','1','2','blk1'],t:'1'},D:{s:['step','1','2','out','left'],t:'out'},C:{s:['parry','step','1','2','blk1','out'],t:'parry'},
 B:{s:['1','2','blk','3','2'],o:{2:[["Rakip iki kroşe atıyor","He throws two hooks"],'his hooks']},t:'blk1'},
 F:{s:['parry','right','1','2'],o:{0:[["Rakip jab atıyor","He jabs"],'his jab']},t:'parry'},H:{s:['1','2','3b','3','out'],t:'3b'},
 J:{s:['1','2','roll','3','2'],o:{2:[["Rakip sağ kroşe atıyor","He throws a right hook"],'his right hook']},t:'roll'},
 K:{s:['blk1','1','2','roll','3'],o:{0:[["Rakip jab atıyor","He jabs"],'his jab'],3:[["Rakip kroşe ile cevap veriyor","He answers with a hook"],'his hook']},t:'blk1'},
 G:{s:['1','2','slip','roll','2','3'],t:'slip'},E:{s:['1','2','out','step','slip','2'],t:'slip'},
 I:{s:['slip','launch','1','2','3'],o:{0:[["Rakip jab atıyor","He jabs"],'his jab']},t:'slip'},O:{s:['back','lean','right','1','2','left'],o:{0:[["Rakip üstüne geliyor","He comes at you"],'he comes in']},t:'lean'}};
function chunks(s){const c=[];for(let i=0;i<s.length;i+=2)c.push([i,Math.min(s.length,i+2)]);return c}
function links(id){const ch=CH[id],c=chunks(ch.s),L=[];L.push({a:c[0][0],b:c[0][1],n:1});for(let k=1;k<c.length;k++){L.push({a:c[k][0],b:c[k][1],n:k+1});L.push({a:0,b:c[k][1],n:k+1})}return L}
function slice(id,a,b){const ch=CH[id],s=ch.s.slice(a,b),o={};if(ch.o)for(const i in ch.o){const j=+i-a;if(j>=0&&j<s.length)o[j]=ch.o[i]}const nm=s.map(ML).join(', ');return {n:[nm,nm],s,opp:Object.keys(o).length?o:null}}
const sesOn=id=>(S.get('skr',{})[id]||[]).length;
const nSes=()=>S.get('nses',0);
const openLink=id=>Math.min(links(id).length-1,sesOn(id));
const chainOpen=id=>openLink(id)>=links(id).length-1;
const feetLv=()=>Math.min(5,Math.max(1,1+Math.floor(nSes()/4)-S.get('feetBack',0)));
const oppLv=()=>Math.min(4,1+Math.floor(nSes()/5));
const blkStep=()=>Math.min(4,1+Math.floor(nSes()/4));
const FEET={1:[[["İleri","Forward"],'forward',['step']],[["Geri","Back"],'back',['out']]],
 2:[[["İleri","Forward"],'forward',['step']],[["Geri","Back"],'back',['out']],[["Sola","Left"],'left',['left']],[["Sağa","Right"],'right',['right']]],
 3:[[["İleri","Forward"],'forward',['step']],[["Geri","Back"],'back',['out']],[["Sola","Left"],'left',['left']],[["Sağa","Right"],'right',['right']],[["Pivot","Pivot"],'pivot',['pivot']]],
 4:[[["Adım-jab, çık","Step-jab, out"],'step jab, out',['step','1','out']],[["Sağa, jab","Right, jab"],'right, jab',['right','1']],[["Sola, jab","Left, jab"],'left, jab',['left','1']],[["Pivot","Pivot"],'pivot',['pivot']],[["Geri","Back"],'back',['out']]],
 5:[[["İleri","Forward"],'forward',['step']],[["Geri","Back"],'back',['out']],[["Sola","Left"],'left',['left']],[["Sağa","Right"],'right',['right']],[["Pivot","Pivot"],'pivot',['pivot']],[["Adım-jab","Step jab"],'step jab',['step','1']],[["Jab","Jab"],'jab',['1']]]};
const FTEMPO={1:2.8,2:2.6,3:2.4,4:2.6,5:1.7};
// block ladder items (opponent figure throws, you answer by step)
function blockItems(step){
 const one=[{c:'Hook',o:['3'],s:["Sol kroşe geliyor","Lead hook coming"],q:[['blk1'],['blk1','3']]},{c:'Big right',o:['4'],s:["Sağ kroşe geliyor","Right hook coming"],q:[['blk2'],['blk2','2']]},{c:'Jab',o:['1'],s:["Jab geliyor","Jab coming"],q:[['parry'],['parry','2']]}];
 const two=[{c:'One two',o:['1','2'],s:["Jab, sonra cross","Jab, then cross"],q:[['parry','slip'],['parry','slip','2']]},{c:'Jab hook',o:['1','4'],s:["Jab, sonra sağ kroşe","Jab, then right hook"],q:[['parry','roll'],['parry','roll','3']]},{c:'Hook cross',o:['3','2'],s:["Sol kroşe, sonra cross","Lead hook, then cross"],q:[['blk1','slip'],['blk1','slip','2']]}];
 const L=step<=2?one:two,i=step<=2?step-1:step-3;
 return L.map(x=>{const q=x.q[i];return {lv:1,k:'d',c:x.c,o:x.o,s:x.s,q,a:[q.map(k=>MV[k][0][0]).join(', '),q.map(k=>MV[k][0][1]).join(', ')]}})}
function learnedSet(sk){const i=SK.indexOf(sk),set=['Jab','Cross'];if(i>=2)set.push('One two');if(i>=3)set.push('Hook');if(i>=5)set.push('Body');if(i>=6)set.push('Big right');if(i>=9)set.push('Double jab','Uppercut');return set}
function daySession(sk,bag){const L=120,c=CH[sk.id],ls=links(sk.id),k=openLink(sk.id),cur=ls[k],intro=Math.max(...ls.slice(0,k+1).map(x=>x.b));
 const fl=feetLv(),ol=oppLv(),bs=blkStep(),P=FEETP[fl],fc=XA(FEETCHK),cc=XA(CHAINCHK),tc=VCUE[c.t]?XA(VCUE[c.t]):cc;
 const feet=(cs,tempo)=>fl>=5?{t:t('pFeet')+' · A5 '+X(P.n),m:'foot',lv:5,sec:L,txt:t('feetFocus')}:{t:t('pFeet')+' · A'+fl+' '+X(P.n),m:'combo',flow:1,sec:L,combos:cs,tempo,txt:t('feetFocus2')};
 const rg=RANGE[rangeLv()-1];
 const R=[feet(P.a.concat(P.b),'mid'),
  {t:t('pTech')+' · '+ML(c.t),m:'combo',sec:L,combos:[{n:[ML(c.t),ML(c.t)],s:[c.t]}],ramp:1,q3:1,chk:tc,txt:XA(sk.cp)[0]},
  {t:t('pChain')+' 1 · '+t('chainNew')+' · '+t('s2f'),m:'combo',sec:L,combos:[slice(sk.id,cur.a,cur.b)],ramp:1,q3:1,chk:cc,txt:t('flowFocus')},
  {t:t('pChain')+' 2 · '+t('chainAll')+' · '+t('s2f'),m:'combo',sec:L,combos:[slice(sk.id,0,intro)],ramp:1,q3:1,chk:cc,txt:t('flowFocus')},
  {t:t('pOpp')+' 1 · '+t('blockR')+' '+bs+'/4',m:'react',items:blockItems(bs),vis:1,ospd:0.6,reveal:1,sec:L,txt:bs>=3?t('readFocus'):t('blkFocus')},
  {t:t('pOpp')+' 2 · R'+ol+' '+t('R'+ol),m:'react',set:learnedSet(sk),kind:'d',olv:ol,vis:ol<=2?1:0,ospd:ol===1?0.55:0.85,reveal:ol===1?1:0,sec:L,txt:t('distFocus')}];
 if(bag)R.push({t:t('pBag')+' 1 · '+t('pChain'),m:'combo',sec:L,combos:[slice(sk.id,0,intro)],tempo:'mid',bag:1,q3:1,chk:cc,txt:t('bagFocus')},
  {t:t('pBag')+' 2 · '+t('pRange')+' '+rangeLv()+'/3',m:'combo',sec:L,combos:[rg],tempo:'mid',bag:1,chk:XA(RANGECHK),txt:t('rangeFocus')},
  {t:t('pBag')+' 3 · '+t('fin'),m:'int',sec:180,phs:[{c:t('fast'),s:t('fastSub'),v:'Speed',sec:30,act:1},{c:t('power'),s:t('finPow'),v:'Power',sec:30,act:2},{c:t('rest'),s:t('restSub'),v:'Rest',sec:30,act:0}],txt:''});
 else R.push({t:t('pRange')+' '+rangeLv()+'/3',m:'combo',sec:L,combos:[rg],tempo:'slow',chk:XA(RANGECHK),txt:t('rangeFocus')});
 return R}
function click(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=1700;o.type='square';o.connect(g);g.connect(AC.destination);const t0=AC.currentTime;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.12,t0+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.05);o.start(t0);o.stop(t0+0.06)}catch(e){}}

/* ========== v6: drills shaped by the 10 source videos ========== */
Object.assign(T,{
 feetFocus2:["Yere bir çizgi koy (bant ya da ip). Ayaklar aynı çizgiye gelmez, adımlar küçük.","Put a line on the floor (tape or rope). Feet never on one line, small steps."],
 readFocus:["İlk yumruğu blokla, sonra DİĞER ele bak.","Block the first punch, then watch the OTHER hand."],
 blkFocus:["Eldiven kafaya yapışık, gözler rakipte.","Glove glued to the head, eyes on him."],
 distFocus:["Mesafeni koru: uzaktan düz yumruk gelir, okuması kolay.","Keep your distance: from far he throws straights, easy to read."],
 bagFocus:["Menzilin ucunda dur: jab torbaya ancak değsin. Vur, çık, ama uzaklaşma.","Stand at the edge of range: the jab just touches the bag. Hit, get out, but don't drift away."],
 pRange:["Menzil drili","Range drill"],rangeFocus:["Vurduktan sonra en açık anındasın: eğilerek çık.","Right after you punch you are most open: duck on the way out."],
 fin:["30 hız / 30 güç / 30 dinlen","30 speed / 30 power / 30 rest"],finPow:["Tek tek, sert, tam dönüş","One at a time, hard, full rotation"],
 filmYou:["Bu hafta 1 dakika gölge boksunu videoya çek ve izle: aynada görmediğini görürsün.","This week film 1 minute of your shadow boxing and watch it: you see what the mirror hides."],
 vtips:["Videolardan ipuçları","Tips from the videos"],vtipNote:["Kaynak: Oliver Betts Boxing, MyBoxingCoach. Kev farklı söylüyorsa Kev'i dinle.","Source: Oliver Betts Boxing, MyBoxingCoach. If Kev says otherwise, follow Kev."],
 srcVids:["Kaynak videolar","Source videos"],openSub:["Rakibi gör, karar ver, bitir","See him, decide, finish"]
});
const FEETP={
 1:{n:["Sarkaç","Pendulum"],a:[C(["Gir, çık","In, out"],['step','out'])],b:[C(["Gir, jab, çık","In, jab, out"],['step','1','out'])]},
 2:{n:["2 ileri, 1 geri","2 forward, 1 back"],a:[C(["2 ileri, 1 geri","2 forward, 1 back"],['step','step','out']),C(["2 geri, 1 ileri","2 back, 1 forward"],['out','out','step'])],b:[C(["2 ileri, jab, geri","2 forward, jab, back"],['step','step','1','out']),C(["2 geri, ileri, jab","2 back, forward, jab"],['out','out','step','1'])]},
 3:{n:["Çizgi: gir, vur, çık","Line: in, punch, out"],a:[C(["Gir, 1-2, çık","In, 1-2, out"],['step','1','2','out'])],b:[C(["Gir, 1-2, kroşeyle çık","In, 1-2, hook on the way out"],['step','1','2','3','out'])]},
 4:{n:["Açı: ayağının iki yanı","Angle: both sides of his foot"],a:[C(["Sola, jab","Left, jab"],['left','1']),C(["Sağa, jab","Right, jab"],['right','1'])],b:[C(["1-2, pivot","1-2, pivot"],['1','2','pivot']),C(["1-2, sola çık","1-2, step left"],['1','2','left'])]},
 5:{n:["Karışık komutlar","Mixed calls"]}};
const FEETCHK={tr:["Ayaklar aynı çizgiye geldi mi?","Adımlar küçük müydü?","Girerken arka ayakla, çıkarken ön ayakla ittin mi?"],en:["Did the feet end up on one line?","Were the steps small?","Did you push off the back foot going in, the front foot going out?"]};
const CHAINCHK={tr:["Seriyi durmadan bitirdin mi?","Son hareketten sonra gard yerinde miydi?","Her yumrukta nefes verdin mi?","Çene aşağıda, gözler rakipte miydi?"],en:["Did you finish the series without stopping?","Was the guard back after the last move?","Did you breathe out on every punch?","Chin down, eyes on him?"]};
const RANGECHK={tr:["Eğilirken dizler büküldü, sırt düz kaldı mı?","Vurduktan sonra eğilerek mi çıktın?","Çok uzaklaşmadın mı? Menzilin ucunda kal."],en:["Knees bent and back straight on the duck?","Did you duck on the way out after punching?","Not too far away? Stay at the edge of range."]};
const VCUE={
 '1':{tr:["Omuz başlattı mı? El geri çekilmeden çıktı mı?","Kol gevşek miydi?","Aynı yoldan çeneye döndü mü?"],en:["Did the shoulder start it, with no pull-back?","Was the arm loose?","Back to the chin the same way?"]},
 'out':{tr:["Önce arka ayak mı gitti?","Duruş bozulmadan mı çıktın?"],en:["Did the back foot go first?","Did the stance hold?"]},
 'parry':{tr:["Hareket küçük müydü?","El hemen yüze döndü mü?"],en:["Was it a small move?","Did the hand come straight back?"]},
 'blk1':{tr:["Eldiven kafaya yapışık mıydı?","Gözler rakipte miydi?"],en:["Glove glued to the head?","Eyes on him?"]},
 '3b':{tr:["Dizlerle mi indin?","Kol açısı sabit kaldı mı?"],en:["Did you go down with the knees?","Did the arm angle stay the same?"]},
 'roll':{tr:["Dizlerle mi indin, bel düz mü?","Gözler rakipte miydi?"],en:["Down with the knees, back straight?","Eyes on him?"]},
 'slip':{tr:["Dizlerle mi kaydın?","Eller yerinde miydi?"],en:["Did you move with the knees?","Hands in place?"]},
 'lean':{tr:["Ağırlık geride miydi?","Gard yukarıda mıydı?"],en:["Weight back?","Guard up?"]}};
const VTIP={
 '1':{tr:["Omuz başlatır; el geri çekilmeden çıkar, rakip görmesin.","Kol kamçı gibi gevşek; el ancak temas anında sıkılır.","Bilek hafif kırık, öndeki iki eklemle vur."],en:["The shoulder starts it; no pull-back, so he doesn't see it.","Arm loose like a whip; the hand tightens only on impact.","Wrist slightly kinked, land on the front two knuckles."]},
 '2':{tr:["Önce kalça döner, kol en son yaylanır.","Dirsek yumruğun arkasında kalır, dışarı açılmaz.","Kafa öne gitmez; el düz çeneye geri gelir."],en:["Hips rotate first, the arm springs out last.","The elbow traces the knuckles, it doesn't flare out.","The head doesn't go forward; the hand comes straight back to the chin."]},
 '3':{tr:["Önce yüklen (kalçayı çevir), sonra nötre dön: fazla dönme.","Kol açısı vuruş boyunca sabit kalır.","Uzakta kroşeyi uzun at, yakında kısa.","Oliver Betts ön ayağı çevirmeden, sadece kalçayla atmayı öğretiyor. Kev'e hangisini istediğini sor."],en:["Load first (turn the hips), then rotate back to neutral: don't over-rotate.","The arm angle stays the same all the way.","A long hook from far, a short one up close.","Oliver Betts teaches it with hip rotation only, no lead-foot pivot. Ask Kev which he wants."]},
 '5':{tr:["Kalça döner, el düşer, dirsek gövdenin yanında, avuç yukarı.","Yukarı dikey çıkar; yana yatma, eksenin etrafında dön.","Vuruşta ön kol dikey."],en:["Hips turn, hand drops, elbow by the body, palm up.","It comes up vertically; don't lean, rotate around your axis.","Forearm vertical when it lands."]},
 '6':{tr:["Kolu yerçekimiyle bırak, gövdeyi döndür, “topu yukarı at”.","Eli fazla düşürme: gereksiz risk.","Kafa öne gelmez."],en:["Let the arm drop with gravity, rotate, “throw the ball up”.","Don't drop the hand too low: needless risk.","The head doesn't come forward."]}};
const RANGE=[C(["Eğil-gir, 1-2, eğil-çık","Duck in, 1-2, duck out"],['din','1','2','dout']),C(["Eğil-gir, 2-3, eğil-çık","Duck in, 2-3, duck out"],['din','2','3','dout']),C(["Eğil-gir, 2-3, pivot, eğil-çık","Duck in, 2-3, pivot, duck out"],['din','2','3','pivot','dout'])];
const rangeLv=()=>Math.min(3,1+Math.floor(nSes()/6));
const OPEN=[[["Rakip jab atıyor","He jabs"],'he jabs'],[["Rakip 1-2 atıyor","He throws a one-two"],'he throws one two'],[["Sen saldır, sonra cevabından kaç","You attack, then avoid his answer"],'attack, then defend'],[["Rakip geri çekiliyor: takip et","He backs up: follow him"],'he backs up'],[["Rakip üstüne geliyor: açı al","He comes forward: take an angle"],'he comes forward'],[["Gövdeye in, kafaya çık","Go to the body, come up to the head"],'body, then head']];
const SRC=[
 ['tdYRCl-3Ohk','Tony Jeffries',["Merdivenle ayak + yumruk drilleri (Kütüphane’deki yedi drill)","Footwork with punches on a ladder (the seven drills in the Library)"]],
 ['SYfuyj3r0H4','Oliver Betts Boxing',["Üç slip karşılığı: slip 1-2, slip 2 + gövdeye kroşe, slip 2-5","Three slip counters: slip 1-2, slip 2 + body hook, slip 2-5"]],
 ['p_6viZ1XkRM','MyBoxingCoach',["Savunma + saldırı: eğil-gir, vur, eğil-çık (Menzil drili)","Defence + attack: duck in, punch, duck out (Range drill)"]],
 ['iTRm-z83k5o','MyBoxingCoach',["Ayak drilleri: 2 ileri 1 geri, sarkaç, ayağın iki yanı, gir-vur-çık","Footwork: 2 forward 1 back, pendulum, both sides of the foot, in-punch-out"]],
 ['Gz428fIXFJ4','Gal Boxing',["Çizgi drili: önce yumruksuz, sonra jab, 1-2, 1-2-3","Line drill: no punches first, then jab, 1-2, 1-2-3"]],
 ['QTgajjJFoqo','Jeff Chan',["Yumruk okuma: ilkini blokla, diğer ele bak; her yumruktan sonra çıkış","Reading punches: block the first, watch the other hand; an exit after every punch"]],
 ['JhkqSCahsNY','Oliver Betts Boxing',["1-6 yumrukların tekniği","Technique of punches 1-6"]],
 ['laGBHWlfslI','Oliver Betts Boxing',["5 temel kombo: 1-1-2, 1-2-3, 1-2-5, 1-2-3-2, 1-6-3-2","5 basic combos: 1-1-2, 1-2-3, 1-2-5, 1-2-3-2, 1-6-3-2"]],
 ['rwAGGeOk4_Q','Skillr Boxing',["Gölge boks kuralları ve rakibi canlandırma","Shadow boxing rules and visualising the opponent"]],
 ['gJ9ZC1FT8MM','MyBoxingCoach',["Aparkat: ön kol dikey, el fazla düşmez","Uppercut: forearm vertical, don't drop the hand"]],
 ['HLaJIoXcSG0','Oliver Betts Boxing',["Gölge: teknik, çok aşamalı saldırı, feint","Shadow: technique, multi-phase attacks, feints"]],
 ['Q59db6Fq8uo','Oliver Betts Boxing',["Torba bitirişi: 30 sn hız, 30 sn güç, 30 sn dinlen","Bag finisher: 30 s speed, 30 s power, 30 s rest"]]];
const phs=r=>r.phs||[{c:t('work'),s:t('workSub'),v:'Go',sec:r.on,act:1},{c:t('rest'),s:t('restSub'),v:'Rest',sec:r.off,act:0}];

/* ========== figure helpers ========== */
const FIGS=new Set();
function newFig(el,o={}){const F=new Fig(el,Object.assign({view:S.get('fview','q')},o));F.speed=o.speed||1;FIGS.add(F);return F}
function killFig(F){if(!F)return;try{F.stop()}catch(e){}FIGS.delete(F)}
function figBox(id,big){return '<div class="fig3'+(big?' big':'')+'"><div class="fv" id="'+id+'"></div><div class="lab">'+t('mirror')+'</div>'+
 '<div class="vb">'+['q','f','s'].map(v=>'<button data-fv="'+v+'">'+t('v'+v.toUpperCase())+'</button>').join('')+'</div>'+
 '<div class="spd"><button data-fs="0.5">½×</button><button data-fs="1">1×</button></div></div>'}
function figMount(root,id){const el=root.querySelector('#'+id);const F=newFig(el,{speed:S.get('fspd',0.5)});
 const sb=()=>{root.querySelectorAll('[data-fs]').forEach(b=>b.classList.toggle('on',+b.dataset.fs===F.speed));root.querySelectorAll('[data-fv]').forEach(b=>b.classList.toggle('on',b.dataset.fv===F.view))};sb();
 root.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{F.speed=+b.dataset.fs;S.set('fspd',F.speed);sb()});
 root.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{F.setView(b.dataset.fv);S.set('fview',b.dataset.fv);sb()});return F}
function figLoop(F,seq,gap,onTok){let alive=true,i=0,tm;const nx=()=>{if(!alive)return;if(!F.ready){tm=setTimeout(nx,300);return}
  if(i>=seq.length){onTok&&onTok(-1);i=0;tm=setTimeout(nx,gap*1000);return}const k=seq[i];F.play(k);onTok&&onTok(i);i++;tm=setTimeout(nx,Math.max(220,FG.dur(k)/(F.speed*(F.rate||1))*1000+80))};
 tm=setTimeout(nx,500);return()=>{alive=false;clearTimeout(tm)}}
let SHEET={stop:null,figs:[]};

/* ========== runner ========== */
const TEMPO={slow:{sp:0.6,gap:0.55,rst:2.6},mid:{sp:0.85,gap:0.2,rst:1.8},fast:{sp:1.1,gap:0.05,rst:1.2}};
const RN={};
/* r.ramp: the round starts slow and speeds up by itself: slow, medium, fast over its three thirds (asked for on 26 Dec 2026: combinations from slow to fast) */
const stageOf=r=>{if(!r||!r.ramp)return (r&&r.tempo)||'mid';const u=1-RN.left/r.sec;return u<1/3?'slow':u<2/3?'mid':'fast'};
const tempoOf=r=>TEMPO[stageOf(r)];
/* Pace inside a round (asked for by Alper on 26 Dec 2026): 🐢 / 🐇 on the round screen make every drill slower or faster.
   It scales the time between commands and the figure's moves, not the round clock, the rest or the interval phases. It is remembered. */
const PACES=[0.5,0.65,0.8,1,1.25,1.5,2];const PK=()=>RN.k||1;
function setPace(d){const i=PACES.indexOf(PK()),j=Math.max(0,Math.min(PACES.length-1,(i<0?3:i)+d));RN.k=PACES[j];S.set('pace',RN.k);if(RN.fig)RN.fig.rate=RN.k;draw()}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function startRun(rounds,opts={}){
 unlockAudio();closeSheet(true);
 Object.assign(RN,{rounds,i:0,ph:'g',left:opts.ready===0?0.01:5,rest:opts.rest||60,paused:false,onDone:opts.onDone||null,title:opts.title||'',ev:0,st:null,last:Date.now(),prevStop:null,k:PACES.includes(S.get('pace',1))?S.get('pace',1):1});
 const el=$('run');el.innerHTML='';el.classList.add('on');document.body.style.overflow='hidden';
 try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>RN.wl=w).catch(()=>{})}catch(e){}
 RN.cue=t('getReady');RN.sub=t('stance');say('Get ready');draw();prevLoop(rounds[0]);clearInterval(RN.tm);RN.tm=setInterval(tick,100);
}
function stopRun(done){try{window._sil&&window._sil.pause()}catch(e){}clearInterval(RN.tm);RN.tm=null;if(RN.prevStop){RN.prevStop();RN.prevStop=null}if(RN.st)clearTimeout(RN.st.rt);killFig(RN.fig);RN.fig=null;$('run').innerHTML='';try{speechSynthesis.cancel()}catch(e){}try{RN.wl&&RN.wl.release()}catch(e){}$('run').classList.remove('on','rest','vis');document.body.style.overflow='';if(done&&RN.onDone)RN.onDone();}
function wantVis(r){return r&&r.m==='react'&&(r.vis!==undefined?!!r.vis:S.get('rvis',true))}
function ensureFig(vis){if(RN.fig&&RN.fig.opp===vis)return;killFig(RN.fig);const el=$('rfig');if(!el)return;RN.fig=newFig(el,{opp:vis,view:vis?'o':S.get('fview','q'),mirror:true});RN.fig.speed=1;RN.fig.rate=PK();
 $('run').classList.toggle('vis',vis);const lb=document.querySelector('#run .fig3 .lab');if(lb)lb.textContent=vis?t('opp'):t('mirror')}
function prevLoop(r){if(RN.prevStop){RN.prevStop();RN.prevStop=null}if(!r||r.m!=='combo'||!RN.fig||RN.fig.opp)return;const c=r.combos[0];RN.fig.speed=0.6;RN.seqHtml=seqHtml(c.s,-1);RN.prevStop=figLoop(RN.fig,c.s,1.0,i=>{RN.seqHtml=seqHtml(c.s,i)})}
function beginRound(){const r=RN.rounds[RN.i];if(RN.prevStop){RN.prevStop();RN.prevStop=null}RN.ph='w';RN.left=r.sec;$('run').classList.remove('rest');beep(1,660);say('Round '+(RN.i+1));
 ensureFig(wantVis(r));RN.ev=1.2;RN.st={ci:0,rep:0,ti:-1,cur:null,on:true,sp:r.on||15,intro:true};RN.cue=r.cue||'';RN.sub='';RN.seqHtml='';
 if(r.m==='combo')RN.st.order=r.combos.slice();
 if(r.m==='int'){const p=phs(r)[0];RN.st.pi=0;RN.st.sp=p.sec;RN.st.on=!!p.act;RN.cue=p.c;RN.sub=p.s;say(p.v)}}
function tick(){if(RN.paused){RN.last=Date.now();return}const now=Date.now(),dt=(now-RN.last)/1000;RN.last=now;RN.left-=dt;const r=RN.rounds[RN.i];
 if(RN.ph==='g'){if(RN.left<=3&&RN.left+dt>3)beep(1,440);else if(RN.left<=2&&RN.left+dt>2)beep(1,440);else if(RN.left<=1&&RN.left+dt>1)beep(1,440);if(RN.left<=0)beginRound()}
 else if(RN.ph==='w'){RN.ev-=dt*PK();if(r.ramp&&RN.st){const sg=stageOf(r);if(RN.st.sg&&RN.st.sg!==sg&&RN.left>1){beep(1,880);say(sg==='fast'?'Fast':'Faster')}RN.st.sg=sg}if(RN.ev<=0)fire(r);
  if(r.m==='int'){const P=phs(r),st=RN.st;st.sp-=dt;if(st.sp<=0){st.pi=((st.pi||0)+1)%P.length;const p=P[st.pi];st.sp=p.sec;st.on=!!p.act;beep(p.act?1:2,p.act?990:500);say(p.v);RN.cue=p.c;RN.sub=p.s}}
  if(RN.left<=10&&RN.left+dt>10&&r.sec>20){beep(1,440);say('Ten seconds')}
  if(RN.left<=0){beep(3,880);if(RN.st)clearTimeout(RN.st.rt);if(RN.i>=RN.rounds.length-1){RN.ph='end';draw();say('Done');setTimeout(()=>stopRun(true),1500);clearInterval(RN.tm);return}
   RN.ph='r';RN.left=RN.rest;RN.cue=t('rest');const nx=RN.rounds[RN.i+1];RN.sub=t('next')+': '+nx.t;RN.seqHtml='';say('Rest');$('run').classList.add('rest');ensureFig(wantVis(nx));if(RN.fig&&RN.fig.ready)RN.fig.play('reset');prevLoop(nx)}}
 else if(RN.ph==='r'){if(RN.left<=0){RN.i++;beginRound()}else if(RN.left<=3&&RN.left+dt>3)beep(1,440)}
 draw();
}
const pick=(L,prev)=>{let c;do{c=L[Math.floor(Math.random()*L.length)]}while(L.length>1&&c===prev);return c};
const reactList=r=>r.items?r.items:r.set?REACT.filter(x=>r.set.includes(x.c)):rSet(r.lv||1,r.kind||'m');
function fire(r){const st=RN.st,F=RN.fig;
 if(r.m==='combo'&&r.call){const tp=tempoOf(r);const c=pick(st.order,st.prevC);st.prevC=c;const op=S.get('opp',true)&&c.opp&&c.opp[0];
  say((op?c.opp[0][1]+'. ':'')+c.s.map(k=>MV[k][1]).join(', '));RN.cue=X(c.n);RN.sub=op?'👤 '+X(c.opp[0][0]):'';RN.seqHtml=seqHtml(c.s,-1);clearTimeout(st.rt);
  if(F){F.speed=tp.sp;let i=0;const go=()=>{if(i>=c.s.length||RN.st!==st||RN.ph!=='w')return;const k=c.s[i++];F.play(k);RN.seqHtml=seqHtml(c.s,i-1);st.rt=setTimeout(go,(FG.dur(k)/tp.sp*1000+80)/PK())};st.rt=setTimeout(go,900/PK())}
  RN.ev=0.9+c.s.reduce((a,k)=>a+FG.dur(k)/tp.sp+0.08,0)+tp.rst;return}
 if(r.m==='combo'){const tp=tempoOf(r);
  if(!st.cur){st.cur=st.order[st.ci%st.order.length];st.ti=-1;st.oppAt=-1;
   if(st.rep===0){RN.cue=X(st.cur.n);RN.sub=t('preview');RN.seqHtml=seqHtml(st.cur.s,-1);say(st.cur.s.map(k=>MV[k][1]).join(', '));RN.ev=1.0+0.45*st.cur.s.length;return}}
  const nx=st.ti+1;if(S.get('opp',true)&&st.cur.opp&&st.cur.opp[nx]&&st.oppAt!==nx){st.oppAt=nx;const o=st.cur.opp[nx];say(o[1]);RN.cue=X(st.cur.n);RN.sub='👤 '+X(o[0]);RN.seqHtml=seqHtml(st.cur.s,-1);RN.ev=1.0+tp.gap;return}
  st.ti++;
  if(st.ti<st.cur.s.length){const k=st.cur.s[st.ti];click();say(MV[k][1]);if(F){F.speed=tp.sp;F.play(k)}RN.cue=X(st.cur.n);RN.sub='';RN.seqHtml=seqHtml(st.cur.s,st.ti);RN.ev=Math.max(0.45,FG.dur(k)/tp.sp+tp.gap)}
  else{st.rep++;RN.seqHtml=seqHtml(st.cur.s,-1);const last=st.rep>=3;if(r.chk&&r.chk.length&&(!(r.flow||r.q3)||last)){st.ck=(st.ck||0)+1;RN.cue=t('chkQ');RN.sub=r.chk[st.ck%r.chk.length];RN.ev=Math.max(tp.rst,3.2)}else{RN.sub=r.flow?'':t('guard');RN.ev=r.flow?0.7:tp.rst}if(last){st.rep=0;st.ci++}st.cur=null}
 }else if(r.m==='react'&&RN.vis&&F){const c=pick(reactList(r),st.prev);st.prev=c;RN.cue='👀';RN.sub=r.txt||'';RN.seqHtml='';const sh=r.reveal!==undefined?!!r.reveal:S.get('rev',true);clearTimeout(st.rt);
  const live=()=>RN.st===st&&st.prev===c&&RN.ph==='w';F.speed=r.ospd||S.get('ospd',0.8);
  st.rt=setTimeout(()=>{if(!live())return;let i=0;const go=()=>{if(!live()||RN.paused)return;if(i>=c.o.length){st.rt=setTimeout(()=>{if(!live())return;RN.cue=X(c.s);if(sh){RN.sub='→ '+X(c.a);RN.seqHtml=seqHtml(c.q,-1)}draw()},S.get('rdel',1.0)*1000/PK());return}const k=c.o[i++];F.play(k);st.rt=setTimeout(go,Math.max(300,FG.dur(k)/F.speed*1000*0.8)/PK())};go()},300+Math.random()*900);
  RN.ev=Math.max(S.get('gap',5),4.5)
 }else if(r.m==='react'&&r.olv===4){const o=pick(OPEN,st.prev);st.prev=o;beep(1,720);say(o[1]);RN.cue=X(o[0]);RN.sub=t('openSub');RN.seqHtml='';RN.ev=6.5
 }else if(r.m==='react'){const c=pick(reactList(r),st.prev);st.prev=c;say(c.c);RN.cue=X(c.s);RN.sub='';RN.seqHtml='';const sh=r.reveal!==undefined?!!r.reveal:S.get('rev',true);clearTimeout(st.rt);
  st.rt=setTimeout(()=>{if(RN.st!==st||RN.ph!=='w')return;if(sh){RN.sub='→ '+X(c.a);RN.seqHtml=seqHtml(c.q,-1);if(F&&c.q[0]){F.speed=1;F.play(c.q[0])}}draw()},S.get('rdel',1.0)*1000/PK());RN.ev=S.get('gap',5)}
 else if(r.m==='foot'){const lv=r.lv||5,FT=FEET[lv];const f=pick(FT,st.prev);st.prev=f;click();say(f[1]);RN.cue=X(f[0]);RN.sub='';RN.seqHtml=f[2].length>1?seqHtml(f[2],-1):'';
  if(F){F.speed=lv>=5?1.1:0.9;let i=0;const go=()=>{if(i>=f[2].length||RN.st!==st)return;const k=f[2][i++];F.play(k);st.rt=setTimeout(go,(FG.dur(k)/F.speed*1000+60)/PK())};go()}
  RN.ev=FTEMPO[lv]+(f[2].length-1)*0.7}
 else if(r.m==='power'){const P=[['2','two',["Tek sert 2","One hard 2"]],['3','three',["Tek sert 3","One hard 3"]],['2','one two',["Sert 1-2","Hard 1-2"]],['3','two three',["Sert 2-3","Hard 2-3"]],['3b','body hook',["Sert gövde kroşesi","Hard body hook"]]];const p=pick(P,st.prev);st.prev=p;say('Power! '+p[1]);if(F){F.speed=1;F.play(p[0])}RN.cue=t('power')+': '+X(p[2]);RN.sub=t('powerSub');RN.ev=4.5}
 else if(r.m==='int'){const p=phs(r)[st.pi||0];if(F&&p.act){if(p.act===2){st.pp=pick(['2','3','3b'],st.pp);F.speed=1;F.play(st.pp)}else{F.speed=1.2;F.play(Math.random()<.5?'1':'2')}}RN.ev=p.act===2?1.4:0.45}
 else{const tt=r.tech&&tk(r.tech).k;if(tt&&F){F.speed=0.6;F.play(tt);RN.ev=Math.max(1.6,FG.dur(tt)/0.6+1)}else RN.ev=999}
}
function seqHtml(s,cur){return '<div class="seq">'+s.map((k,i)=>'<span class="'+(MV[k][2]==='d'?'d ':MV[k][2]==='f'?'f ':'')+(i===cur?'now':'')+'">'+esc(ML(k))+'</span>').join('')+'</div>'}
function draw(){const el=$('run');if(!el.classList.contains('on'))return;const r=RN.rounds[RN.i];
 if(!$('rck')){el.innerHTML='<div class="hd"><span id="rhd"></span><span id="rtg"></span></div><div class="ph" id="rph"></div><div class="bar"><i id="rbar"></i></div><div class="top2"><div class="ck" id="rck"></div><div class="cw"><div class="cue" id="rcue"></div><div class="sub" id="rsub"></div></div></div><div id="rseq"></div>'+
  '<div class="fig3 run"><div class="fv" id="rfig"></div><div class="lab"></div><div class="vb">'+['q','f','s'].map(v=>'<button data-fv="'+v+'">'+t('v'+v.toUpperCase())+'</button>').join('')+'</div></div><div class="info" id="rinfo"></div><div class="ctl"><button class="btn" id="rx" style="flex:1 1 0;min-width:0;padding:0">✕</button><button class="btn" id="rsl" style="flex:1 1 0;min-width:0;padding:0;font-size:26px" aria-label="slower">🐢</button><button class="btn yel" id="rp" style="flex:2.1 1 0;min-width:0;padding:0"></button><button class="btn" id="rfa" style="flex:1 1 0;min-width:0;padding:0;font-size:26px" aria-label="faster">🐇</button><button class="btn" id="rs" style="flex:1 1 0;min-width:0;padding:0">⏭</button></div>';
  ensureFig(wantVis(r));
  el.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{if(RN.fig&&!RN.fig.opp){RN.fig.setView(b.dataset.fv);S.set('fview',b.dataset.fv)}});
  $('rx').onclick=()=>stopRun(false);
  $('rp').onclick=()=>{RN.paused=!RN.paused;if(RN.fig)RN.fig.paused=RN.paused;try{speechSynthesis.cancel()}catch(e){}draw()};
  $('rs').onclick=()=>{RN.left=0.01};$('rsl').onclick=()=>setPace(-1);$('rfa').onclick=()=>setPace(1)}
 const tot=RN.ph==='r'?RN.rest:RN.ph==='g'?5:r.sec,pct=100-Math.max(0,RN.left)/tot*100;
 const set=(id,v,html)=>{const e=$(id);if(e&&e._v!==v){e._v=v;if(html)e.innerHTML=v;else e.textContent=v}};
 set('rhd',RN.title+' · '+(RN.i+1)+' / '+RN.rounds.length);
 set('rtg',RN.ph==='r'?t('restTag'):RN.ph==='end'?t('end'):(r.ramp&&RN.ph==='w'?t(stageOf(r)==='fast'?'quick':stageOf(r))+' · ':'')+t('pace')+' '+String(PK()).replace('.',LG==='en'?'.':',')+'×');
 set('rph',RN.ph==='r'?t('next')+': '+RN.rounds[RN.i+1].t:r.t);
 $('rbar').style.width=pct+'%';
 set('rck',RN.ph==='end'?'✓':fmt(RN.left));
 set('rcue',RN.cue||'');set('rseq',RN.seqHtml||'',1);set('rsub',RN.sub||'');
 set('rinfo',RN.ph==='r'?roundInfo(RN.rounds[RN.i+1]):roundInfo(r),1);
 set('rp',RN.paused?t('resume'):t('pause'));
 document.querySelectorAll('#run [data-fv]').forEach(b=>b.classList.toggle('on',!!RN.fig&&!RN.fig.opp&&b.dataset.fv===RN.fig.view));
}
function roundInfo(r){if(!r)return '';let h='<b>'+esc(r.t)+'</b>'+(r.txt?'<div style="margin-top:4px"><span class="mut">'+t('focusL')+':</span> '+esc(r.txt)+'</div>':'');
 if(r.tech){h+='<ul class="cp">'+XA(tk(r.tech).cp).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}
 if(r.bag)h+='<div class="mut sm" style="margin-top:6px">'+t('bagRules')+'</div>';
 return h}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RN.tm){RN.paused=true;if(RN.fig)RN.fig.paused=true;draw()}});

/* ========== views ========== */
const app=$('app');
function nav(k){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.t===k));document.querySelectorAll('nav a span').forEach(s=>s.textContent=t(s.dataset.k))}
function sheet(html,bind){closeSheet();const s=$('sheet');s.innerHTML='<div class="sheet"><div><button class="x" id="sx">✕</button>'+html+'</div></div>';$('sx').onclick=()=>closeSheet();s.firstChild.onclick=e=>{if(e.target===s.firstChild)closeSheet()};if(bind)bind(s)}
function closeSheet(){if(SHEET.stop){SHEET.stop();SHEET.stop=null}SHEET.figs.forEach(killFig);SHEET.figs=[];const v=document.querySelector('#sheet video');if(v)v.pause();$('sheet').innerHTML='';if(KU){URL.revokeObjectURL(KU);KU=null}}
function sheetFig(s,id,seq,gap,onTok){const F=figMount(s,id);SHEET.figs.push(F);if(seq&&seq.length)SHEET.stop=figLoop(F,seq,gap||1.4,onTok);return F}
function hdr(title){return '<div class="top"><h1>'+esc(title)+'</h1><div class="seg lg" id="lg"><button data-l="tr" class="'+(LG==='tr'?'on':'')+'">TR</button><button data-l="en" class="'+(LG==='en'?'on':'')+'">EN</button></div></div>'}
function bindHdr(){app.querySelectorAll('#lg button').forEach(b=>b.onclick=()=>{LG=b.dataset.l;S.set('lang',LG);document.documentElement.lang=LG;route()})}
const dots=sk=>{const n=Math.min(3,skSolid(sk.id));return '<span class="dots">'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span>'};

function runSkill(sk,mode){const bag=mode==='bag'?true:mode==='shadow'?false:S.get('bag',true);startRun(daySession(sk,bag),{title:'Kev '+sk.id+' · '+X(sk.n),rest:30,onDone:()=>{route();rateSheet(sk)}})}
function rateSheet(sk){sheet('<h2>'+t('done')+'</h2><div class="mut" style="margin-bottom:12px">'+t('howWas')+'</div><div class="rate"><button class="btn" data-r="1">'+t('r1')+'</button><button class="btn" data-r="2">'+t('r2')+'</button><button class="btn yel" data-r="3">'+t('r3')+'</button></div><div class="mut sm" style="margin-top:10px">'+t('rateNote')+'</div><div id="rmsg"></div>',
 s=>s.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=+b.dataset.r,a=S.get('skr',{});(a[sk.id]=a[sk.id]||[]).push(r);S.set('skr',a);S.set('nses',nSes()+1);let msg=t('keepGoing');
  if(skSolid(sk.id)>=3&&chainOpen(sk.id)){const m=skDone();if(!m.includes(sk.id)){m.push(sk.id);S.set('skm',m)}const nx=SK.find(x=>!m.includes(x.id));if(nx){S.set('sk',nx.id);msg=t('levelUp')+' '+nx.id+' · '+X(nx.n)}if([4,8,12].includes(m.length))msg+=' '+t('showKev')}
  if(nSes()%5===0)msg+=' '+t('filmYou');s.querySelector('.rate').innerHTML='';$('rmsg').innerHTML='<div class="tip" style="margin-top:10px">'+esc(msg)+'</div>';route_soft()}))}
function route_soft(){const h=(location.hash||'#ant').slice(1);if(h==='yol')vPath();else if(h!=='lib')vTrain()}
function vTrain(){nav('ant');const sk=curSk(),idx=SK.indexOf(sk)+1,bag=S.get('bag',true);
 const R=daySession(sk,bag);
 let h=hdr(t('today2'));
 h+='<div class="inds"><div><small>'+t('ind1')+'</small><b>'+idx+'/'+SK.length+'</b></div><div><small>'+t('ind2')+'</small><b>A'+feetLv()+'</b></div><div><small>'+t('ind3')+'</small><b>R'+oppLv()+'</b></div></div>';
 h+='<div class="card skc"><div class="mut sm">Kev '+sk.id+' '+dots(sk)+'</div><h2 style="margin:4px 0 6px">'+esc(X(sk.n))+'</h2><div>'+esc(X(sk.goal))+'</div><button class="lnk" id="ins">'+t('inspect')+' ›</button></div>';
 h+='<button class="hero" id="go"><span class="i">🥊</span><span><b>▶ '+t('begin')+'</b><small>~'+sMins(R)+' '+t('min2')+' · '+(bag?t('shadowBag'):t('shadowOnly'))+'</small></span></button>';
 h+='<div class="seg" id="bg" style="margin-bottom:12px"><button data-b="1" class="'+(bag?'on':'')+'">'+t('hasBag')+'</button><button data-b="0" class="'+(!bag?'on':'')+'">'+(LG==='en'?'No bag':'Torba yok')+'</button></div>';
 h+='<div class="card"><h3>'+t('sessShape')+'</h3>'+R.map((r,i)=>'<div class="sr"><span class="n">'+(i+1)+'</span>'+esc(r.t)+'<span class="mut sm" style="margin-left:auto">'+fmt(r.sec)+'</span></div>').join('')+'</div>';
 h+='<button class="hero blue" id="mx"><span class="i">🔀</span><span><b>'+t('mix')+'</b><small>'+t('mixSub')+'</small></span></button>';
 h+='<button class="hero blue" id="cm"><span class="i">📷</span><span><b>'+X(["Kameralı raunt","Camera round"])+'</b><small>'+X(["Savunma, atak ya da karışık; kamera sayar","Defence, attack or mixed; the camera counts"])+'</small></span></button>';
 if(feetLv()>1)h+='<button class="lnk" id="fb" style="margin-bottom:16px">'+t('lvBack')+'</button>';
 app.innerHTML=h;bindHdr();
 $('go').onclick=()=>runSkill(sk,bag?'bag':'shadow');$('ins').onclick=()=>skillSheet(sk.id);$('mx').onclick=mixSheet;$('cm').onclick=()=>camPick({S,X,beep,newFig,killFig,sheet,closeSheet});
 const fb=$('fb');if(fb)fb.onclick=()=>{S.set('feetBack',S.get('feetBack',0)+1);vTrain()};
 app.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{S.set('bag',b.dataset.b==='1');vTrain()})}
function mixDefault(){const m=skDone().slice(),c=curSk().id;if(!m.includes(c))m.push(c);if(m.length<2){const i=SK.findIndex(s=>s.id===c);SK.slice(0,Math.max(2,i+2)).forEach(s=>{if(!m.includes(s.id))m.push(s.id)})}return SK.map(s=>s.id).filter(id=>m.includes(id))}
function mixSheet(){let sel=S.get('mixSel',null)||mixDefault();const bag=S.get('bag',true);
 const draw2=s=>{s.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',sel.includes(b.dataset.m)));const ok=sel.length>=2;$('mgo').disabled=!ok;$('mgo').textContent=ok?'▶ '+t('startTrain')+' · ~'+sMins(mixSession(sel,bag?'all':'shadow'))+' '+t('min2'):t('pickMin')};
 sheet('<h2>🔀 '+t('mix')+'</h2><div class="mut" style="margin-bottom:10px">'+t('mixSub')+'</div><h3>'+t('pick')+'</h3><div class="chips">'+SK.map(s=>'<button data-m="'+s.id+'"><b>'+s.id+'</b> '+esc(X(s.n))+'</button>').join('')+'</div>'+
  '<button class="lnk" id="mall">'+t('allSk')+'</button><button class="btn yel big" id="mgo" style="margin-top:12px"></button>'+
  '<div class="row" style="margin-top:8px"><button class="btn" id="ms">'+t('shadowOnly')+'</button><button class="btn" id="mb">'+t('bagOnly')+'</button></div>',
 s=>{draw2(s);s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const id=b.dataset.m;sel=sel.includes(id)?sel.filter(x=>x!==id):SK.map(x=>x.id).filter(x=>sel.includes(x)||x===id);S.set('mixSel',sel);draw2(s)});
  $('mall').onclick=()=>{sel=sel.length===SK.length?mixDefault():SK.map(x=>x.id);S.set('mixSel',sel);draw2(s)};
  const go=mode=>{if(sel.length<2)return;startRun(mixSession(sel,mode),{title:t('mix'),rest:30})};
  $('mgo').onclick=()=>go(bag?'all':'shadow');$('ms').onclick=()=>go('shadow');$('mb').onclick=()=>go('bag')})}
function vPath(){nav('yol');const cur=curSk(),m=skDone();let h=hdr(t('path'))+'<div class="card mut sm">'+t('pathIntro')+'</div><div class="card">';
 h+=SK.map((s,i)=>'<div class="li" data-s="'+s.id+'"><span class="hid'+(s.id===cur.id?' on':m.includes(s.id)?' ok':'')+'">'+(m.includes(s.id)?'✓':s.id)+'</span><div class="tx"><b>'+esc(X(s.n))+'</b><div class="mut sm">'+(s.id===cur.id?'<span class="star">'+t('now')+'</span> · ':m.includes(s.id)?t('mastered')+' · ':'')+'Kev '+s.id+' '+dots(s)+'</div></div><span class="go">›</span></div>').join('')+'</div>';
 app.innerHTML=h;bindHdr();app.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>skillSheet(x.dataset.s))}

function skillSheet(id){const sk=skById(id),isCur=curSk().id===id,main=slice(id,0,CH[id].s.length);
 const list=(arr)=>arr.map((c,i)=>'<div class="li" data-q="'+i+'" style="cursor:pointer"><div class="tx"><b>'+esc(X(c.n))+'</b>'+seqHtml(c.s,-1)+'</div><span class="go">▶</span></div>').join('');
 sheet('<div class="mut">Kev '+sk.id+' · '+(SK.indexOf(sk)+1)+' / '+SK.length+' '+dots(sk)+'</div><h2>'+esc(X(sk.n))+'</h2>'+
  '<div class="tip"><b>'+t('goal')+':</b> '+esc(X(sk.goal))+'</div>'+figBox('kf')+'<div id="ksq">'+seqHtml(main.s,-1)+'</div>'+
  (main.opp?'<div class="tip" style="background:#3a2a1d"><b>'+t('imagine')+'</b><ul class="cp">'+Object.keys(main.opp).map(i=>'<li>'+esc(X(main.opp[i][0]))+' → '+t('you')+': '+esc(ML(main.s[i]))+'</li>').join('')+'</ul></div>':'')+
  '<h3 style="margin-top:12px">'+t('links')+'</h3><div id="llk">'+links(id).map((l,i)=>{const c=slice(id,l.a,l.b),op=i<=openLink(id);return '<div class="li" data-l="'+i+'" style="cursor:pointer;'+(op?'':'opacity:.45')+'"><span class="hid'+(op?' on':'')+'">'+(i+1)+'</span><div class="tx">'+seqHtml(c.s,-1)+'<div class="mut sm">'+(op?t('linkOpen'):t('linkLocked'))+'</div></div><span class="go">▶</span></div>'}).join('')+'</div>'+'<h3 style="margin-top:12px">'+t('checkpoints')+'</h3><ol class="cp">'+XA(sk.cp).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
  '<button class="btn" id="kv" style="margin:6px 0 4px">'+t('kevVid')+'</button>'+
  '<h3 style="margin-top:12px">'+t('inShadow')+'</h3><div id="lsh">'+list(sk.sh)+'</div><h3 style="margin-top:8px">'+t('onBagL')+'</h3><div id="lbg">'+list(sk.bag)+'</div>'+
  (isCur?'<button class="btn yel big" id="kgo" style="margin-top:14px">▶ '+t('startTrain')+'</button>':'<button class="btn yel big" id="kset" style="margin-top:14px">'+t('setCur')+'</button>'),
 s=>{let F=sheetFig(s,'kf',main.s,1.4,i=>{const q=s.querySelector('#ksq');if(q)q.innerHTML=seqHtml(main.s,i)});
  const show=c=>{if(SHEET.stop)SHEET.stop();s.querySelector('#ksq').innerHTML=seqHtml(c.s,-1);SHEET.stop=figLoop(F,c.s,1.4,i=>{const q=s.querySelector('#ksq');if(q)q.innerHTML=seqHtml(c.s,i)});s.querySelector('.fig3').scrollIntoView({behavior:'smooth',block:'center'})};
  s.querySelectorAll('#llk [data-l]').forEach(x=>x.onclick=()=>{const l=links(id)[+x.dataset.l];show(slice(id,l.a,l.b))});s.querySelectorAll('#lsh [data-q]').forEach(x=>x.onclick=()=>show(sk.sh[+x.dataset.q]));s.querySelectorAll('#lbg [data-q]').forEach(x=>x.onclick=()=>show(sk.bag[+x.dataset.q]));
  $('kv').onclick=async()=>{if(await KV.get(id))kevPlay(id);else alert(t('noVid'))};
  const g=$('kgo');if(g)g.onclick=()=>runSkill(sk,S.get('bag',true)?'bag':'shadow');
  const st=$('kset');if(st)st.onclick=()=>{S.set('sk',id);closeSheet();location.hash='#ant';route()}})}

function vLib(){nav('lib');const LV=T.lv[LG==='en'?1:0];let h=hdr(t('lib'));
 h+='<details class="card" open><summary>'+t('libTech')+'</summary>'+[["Temel","Basics"],["Yumruklar","Punches"],["Savunma","Defence"],["Ayaklar","Footwork"]].map(g=>'<div class="mut sm" style="margin-top:10px">'+X(g)+'</div>'+TECH.filter(x=>x.grp[0]===g[0]).map(x=>'<div class="li" data-t="'+x.id+'"><div class="tx"><b>'+esc(X(x.n))+'</b></div><span class="go">›</span></div>').join('')).join('')+'</details>';
 h+='<details class="card"><summary>'+t('libCombo')+'</summary>'+COMBOS.map(c=>'<div class="li" data-c="'+c.id+'"><div class="tx"><b>'+(c.core?'<span class="star">★</span> ':'')+esc(X(c.n))+'</b><div class="mut sm">'+LV[c.lv]+'</div></div><span class="go">›</span></div>').join('')+'</details>';
 h+='<details class="card"><summary>'+t('drFoot')+'</summary><div class="mut sm" style="margin:6px 0">'+t('drFootSub')+'</div>'+DRILLS.filter(d=>/^f([6-9]|1[0-2])$/.test(d.id)).map(d=>'<div class="li" data-dr="'+d.id+'"><div class="tx"><b>'+esc(X(d.n))+'</b><div class="mut sm">'+esc(X(d.key))+'</div></div><span class="go">›</span></div>').join('')+'</details>';
 h+='<details class="card"><summary>'+t('powerT')+'</summary><ul class="cp">'+(LG==='en'?['<b>Power comes from the ground:</b> foot, hip, shoulder, arm last.','<b>Stay loose,</b> tighten only on contact.','Hit 5–10 cm <b>into</b> the bag but don\'t push, snap back.','Speed comes from being loose: tension slows you down.']:['<b>Güç yerden gelir:</b> ayak, kalça, omuz, kol en son.','<b>Gevşek kal,</b> sadece temas anında sık.','Torbanın 5–10 cm <b>içine</b> vur ama itme, hızla geri çek.','Hız için gevşeklik: kasılırsan yavaşlarsın.']).map(x=>'<li>'+x+'</li>').join('')+'</ul></details>';
 h+='<details class="card"><summary>'+t('srcVids')+'</summary>'+SRC.map(v=>'<a class="li" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="https://youtu.be/'+v[0]+'"><div class="tx"><b>'+esc(X(v[2]))+'</b><div class="mut sm">'+esc(v[1])+'</div></div><span class="go">↗</span></a>').join('')+'</details>';
 h+='<button class="btn" id="fr" style="margin-bottom:12px">⏱ '+t('free')+' · '+t('freeSub')+'</button>';
 h+='<div class="card"><h3>'+t('vids')+'</h3><div class="mut sm" style="margin-bottom:6px">'+t('vidsNote')+'</div><div id="kvl" class="mut sm">…</div></div>';
 app.innerHTML=h;bindHdr();app.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>techSheet(x.dataset.t));app.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>comboSheet(+x.dataset.c));app.querySelectorAll('[data-dr]').forEach(x=>x.onclick=()=>drillSheet(x.dataset.dr));$('fr').onclick=freeSheet;kevList()}
/* a drill from the library: watch each series on the figure, then two rounds that go from slow to fast */
function drillSheet(id){const d=drById(id),cs=d.r.combos;
 sheet('<div class="mut">'+t('drFoot')+'</div><h2>'+esc(X(d.n))+'</h2>'+figBox('df')+'<div id="dsq">'+seqHtml(cs[0].s,-1)+'</div>'+
  '<div class="tip"><b>'+esc(X(d.key))+'</b><ul class="cp">'+XA(d.how).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
  '<div class="chips" id="dcs">'+cs.map((c,i)=>'<button data-i="'+i+'"><b>'+(i+1)+'</b>'+esc(X(c.n))+'</button>').join('')+'</div>'+
  '<button class="btn yel big" id="dgo" style="margin-top:12px">▶ '+t('startTrain')+' · '+(d.nr||3)+' × '+fmt(d.sec||S.get('rlen',180))+'</button>',
 s=>{const F=sheetFig(s,'df',null);const show=i=>{s.querySelectorAll('#dcs button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));if(SHEET.stop)SHEET.stop();SHEET.stop=figLoop(F,cs[i].s,1.4,k=>{const q=s.querySelector('#dsq');if(q)q.innerHTML=seqHtml(cs[i].s,k)})};show(0);
  s.querySelectorAll('#dcs button').forEach(b=>b.onclick=()=>show(+b.dataset.i));
  s.querySelector('#dgo').onclick=()=>startRun(drillRounds(d),{title:X(d.n),rest:30})})}
function freeSheet(){const o=S.get('ro',{m:'react',n:3,len:180,rest:60,lv:1,kind:'m',clv:1,tempo:'mid'});
 const op=(v,l)=>'<option value="'+v+'">'+l+'</option>';
 sheet('<h2>'+t('free')+'</h2>'+
 '<label class="f">'+t('rWhat')+'</label><select id="m">'+op('react',t('rReact'))+op('combo',t('rCombo'))+op('foot',t('rFoot'))+op('power',t('rPower'))+op('int',t('rSpeed'))+op('free',t('rFree'))+'</select>'+
 '<div id="rx2"><label class="f">'+t('rVis')+'</label><select id="vis">'+op(1,t('rVis1'))+op(0,t('rVis0'))+'</select>'+
  '<label class="f">'+t('rKind')+'</label><select id="kind">'+op('m',t('rkM'))+op('d',t('rkD'))+op('a',t('rkA'))+'</select>'+
  '<div class="row"><div><label class="f">'+t('rLv')+'</label><select id="lv">'+[1,2,3,4].map(n=>op(n,n)).join('')+'</select></div><div><label class="f">'+t('rOsp')+'</label><select id="osp">'+op(0.55,t('slow'))+op(0.8,t('mid'))+op(1.1,t('quick'))+'</select></div></div>'+
  '<div class="row"><div><label class="f">'+t('rGap')+'</label><select id="gp">'+[4,5,6,8].map(n=>op(n,n+' sn')).join('')+'</select></div><div><label class="f">'+t('rRev')+'</label><select id="rv">'+op(1,t('yes'))+op(0,t('no'))+'</select></div></div></div>'+
 '<div id="cx2"><label class="f">'+t('rClv')+'</label><select id="clv">'+op(0,t('rCoreOnly'))+op(1,T.lv[LG==='en'?1:0][1])+op(2,t('rBasicMid'))+op(3,t('rAll'))+'</select><label class="f">'+t('tempo')+'</label><select id="tp">'+op('slow',t('slow'))+op('mid',t('mid'))+op('fast',t('quick'))+'</select></div>'+
 '<div class="row"><div><label class="f">'+t('rN')+'</label><select id="n">'+[1,2,3,4,5,6,8,10,12].map(n=>op(n,n)).join('')+'</select></div><div><label class="f">'+t('rLen')+'</label><select id="len">'+op(60,'1 '+t('min'))+op(120,'2 '+t('min'))+op(180,'3 '+t('min'))+'</select></div><div><label class="f">'+t('rRest')+'</label><select id="rest">'+op(30,'30 sn')+op(60,'1 '+t('min'))+'</select></div></div>'+
 '<button class="btn yel big" id="go" style="margin-top:16px">'+t('start')+'</button>'+
 '<div class="mut sm" style="margin-top:12px">'+t('rHow')+'</div><details><summary>'+t('allCalls')+'</summary>'+REACT.map(x=>'<div class="li" style="cursor:default"><div class="tx"><b>'+esc(X(x.s))+' <span class="tag">'+x.lv+'</span></b><div class="mut sm">→ '+esc(X(x.a))+'</div></div></div>').join('')+'</details>',
 s=>{const f={m:'m',kind:'kind',lv:'lv',clv:'clv',tp:'tempo',n:'n',len:'len',rest:'rest'};if(o.m==='speed')o.m='int';for(const k in f)$(k).value=String(o[f[k]]);$('gp').value=String(S.get('gap',5));$('vis').value=S.get('rvis',true)?'1':'0';$('osp').value=String(S.get('ospd',0.8));$('rv').value=S.get('rev',true)?'1':'0';
  const vis=()=>{$('rx2').style.display=$('m').value==='react'?'':'none';$('cx2').style.display=$('m').value==='combo'?'':'none'};vis();
  const save=()=>{const n={};for(const k in f)n[f[k]]=isNaN(+$(k).value)?$(k).value:+$(k).value;S.set('ro',n);S.set('gap',+$('gp').value);S.set('rvis',$('vis').value==='1');S.set('ospd',+$('osp').value);S.set('rev',$('rv').value==='1');vis()};
  s.querySelectorAll('select').forEach(x=>x.onchange=save);
  $('go').onclick=()=>{save();const o=S.get('ro');const N={react:t('rReact'),combo:t('rCombo'),foot:t('rFoot'),power:t('rPower'),int:t('rSpeed'),free:t('round')};
   const cl=o.clv===0?COMBOS.filter(c=>c.core):COMBOS.filter(c=>c.lv<=o.clv);
   const rounds=[];for(let i=0;i<o.n;i++)rounds.push({t:N[o.m],m:o.m,sec:o.len,lv:o.lv,kind:o.kind,combos:shuffle(cl.slice()),tempo:o.tempo,on:15,off:15,txt:''});
   startRun(rounds,{title:t('free'),rest:o.rest})}})}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function comboSheet(id){const c=cb(id),LV=T.lv[LG==='en'?1:0];let tempo=S.get('tempo','ramp');
 sheet('<div class="mut">'+LV[c.lv]+(c.core?' · <span class="star">'+t('core')+'</span>':'')+'</div><h2>'+esc(X(c.n))+'</h2>'+figBox('cf')+'<div id="csq">'+seqHtml(c.s,-1)+'</div>'+
  (c.opp?'<div class="tip" style="background:#3a2a1d"><b>'+t('imagine')+'</b><ul class="cp">'+Object.keys(c.opp).map(i=>'<li>'+esc(X(c.opp[i][0]))+' → '+t('you')+': '+esc(ML(c.s[i]))+'</li>').join('')+'</ul></div>':'')+
  '<p>'+esc(X(c.why))+'</p><div class="tip"><b>'+t('watchOut')+':</b><ul class="cp">'+XA(c.tips).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
  '<label class="f">'+t('tempo')+'</label><div class="seg" id="tp"><button data-v="ramp">🐢→🐇</button><button data-v="slow">'+t('slow')+'</button><button data-v="mid">'+t('mid')+'</button><button data-v="fast">'+t('quick')+'</button></div>'+
  (c.opp?'<label class="f">'+t('oppCalls')+'</label><div class="seg" id="op"><button data-v="1">'+t('oppVoice')+'</button><button data-v="0">'+t('off')+'</button></div>':'')+
  '<div class="row" style="margin-top:12px"><button class="btn yel" id="pg">'+t('runAir')+'</button><button class="btn" id="pb">'+t('runBag')+'</button></div>'+
  '<div class="mut sm" style="margin-top:8px">'+t('comboNote')+'</div>'+
  '<h3 style="margin-top:14px">'+t('moves')+'</h3>'+[...new Set(c.s)].map(k=>{const x=TECH.find(z=>z.k===k);return x?'<div class="li" data-t="'+x.id+'"><div class="tx"><b>'+esc(X(x.n))+'</b><div class="mut sm">'+esc(XA(x.cp)[0])+'</div></div><span class="go">›</span></div>':''}).join(''),
 s=>{const seg=()=>s.querySelectorAll('#tp button').forEach(b=>b.classList.toggle('on',b.dataset.v===tempo));seg();s.querySelectorAll('#tp button').forEach(b=>b.onclick=()=>{tempo=b.dataset.v;S.set('tempo',tempo);seg()});
  s.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>techSheet(x.dataset.t));
  sheetFig(s,'cf',c.s,1.4,i=>{const q=s.querySelector('#csq');if(q)q.innerHTML=seqHtml(c.s,i)});
  const op=()=>s.querySelectorAll('#op button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===S.get('opp',true)));op();s.querySelectorAll('#op button').forEach(b=>b.onclick=()=>{S.set('opp',b.dataset.v==='1');op()});
  const run=bag=>startRun([{t:X(c.n),m:'combo',sec:S.get('rlen',180),combos:[c],tempo:tempo==='ramp'?'mid':tempo,ramp:tempo==='ramp'?1:0,bag:bag?1:0,txt:X(c.why)}],{title:t('combos')});
  $('pg').onclick=()=>run(0);$('pb').onclick=()=>run(1)})}

function techSheet(id){const x=tk(id),L=XA(STEPS[x.id])||[];
 sheet('<div class="mut">'+esc(X(x.grp))+'</div><h2>'+esc(X(x.n))+'</h2>'+figBox('tf')+'<p>'+esc(X(x.what))+'</p>'+
  '<button class="btn yel" id="st">'+t('runSteps')+' · ~'+Math.ceil(L.length*50/60)+' '+t('min')+'</button>'+(x.k?'<button class="btn" id="tr" style="margin-top:8px">'+t('free2')+'</button>':'')+
  '<h3 style="margin-top:14px">'+t('checkpoints')+'</h3><ul class="cp">'+XA(x.cp).map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul><div class="warn"><b>'+t('mistake')+':</b> '+esc(X(x.err))+'</div><div class="tip"><b>'+t('onBag')+':</b> '+esc(X(x.bag))+'</div>'+
  (VTIP[x.id]?'<h3 style="margin-top:14px">'+t('vtips')+'</h3><ul class="cp">'+XA(VTIP[x.id]).map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul><div class="mut sm">'+t('vtipNote')+'</div>':'')+'<h3 style="margin-top:14px">'+t('stepByStep')+'</h3><ol class="cp">'+L.map(s=>'<li><b>'+esc(s[0])+'</b><div class="mut sm">'+esc(s[1])+'</div></li>').join('')+'</ol>',
 s=>{sheetFig(s,'tf',[x.k||'idle'],1.0);
  $('st').onclick=()=>startRun(L.map((st,i)=>({t:t('step')+' '+(i+1)+'/'+L.length+': '+st[0],cue:st[0],m:'free',sec:40,tech:x.id,txt:st[1]})),{title:X(x.n),rest:10});
  const b=$('tr');if(b)b.onclick=()=>startRun([{t:X(x.n),m:'combo',sec:120,combos:[{n:x.n,s:[x.k]}],tempo:'slow',tech:x.id,txt:''}],{title:t('tech')})})}

/* ========== Kev videos ========== */
const KVID={};HW.forEach(h=>KVID[h.id]=h.vid);
const KV={_d:null,open(){if(!this._d)this._d=new Promise((res,rej)=>{try{const r=indexedDB.open('boks-kev',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});return this._d},
 async get(k){try{const db=await this.open();return await new Promise(res=>{const q=db.transaction('v').objectStore('v').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){return null}},
 async put(k,b){const db=await this.open();await new Promise((res,rej)=>{const tx=db.transaction('v','readwrite');tx.objectStore('v').put(b,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}},
 async keys(){try{const db=await this.open();return await new Promise(res=>{const q=db.transaction('v').objectStore('v').getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])})}catch(e){return[]}}};

let KU=null;
function kvMatch(name){const n=name.toUpperCase();const m=n.match(/KEV[-_ ]?([A-Z])(?![A-Z])/);if(m&&KVID[m[1]])return m[1];for(const id in KVID)if(n.includes(KVID[id]))return id;return null}
async function kevList(){const el=$('kvl');if(!el)return;const ks=await KV.keys();if(!el.isConnected)return;
 el.innerHTML=(ks.length?HW.filter(h=>ks.includes(h.id)).map(h=>'<div class="li" data-k="'+h.id+'"><div class="tx"><b style="color:var(--ink)">'+h.id+' · '+esc(X(h.n))+'</b></div><span class="go">▶</span></div>').join(''):'<div>'+t('noVids')+'</div>')+
  '<label class="btn" style="margin-top:10px">'+t('addVids')+'<input type="file" accept="video/*" multiple id="kvm" hidden></label>';
 el.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>kevPlay(x.dataset.k));
 $('kvm').onchange=async e=>{const fs=[...e.target.files];let ok=0;const bad=[];el.insertAdjacentHTML('beforeend','<div style="margin-top:8px">'+t('saving')+'</div>');for(const f of fs){const id=kvMatch(f.name);if(!id){bad.push(f.name);continue}try{await KV.put(id,new Blob([f],{type:f.type||'video/mp4'}));ok++}catch(er){bad.push(f.name)}}kevList();if(bad.length)alert(ok+' '+t('added')+'. '+t('unmatched')+': '+bad.join(', '))};
}
async function kevPlay(id){const b=await KV.get(id);if(!b)return;const u=URL.createObjectURL(b);let mir=S.get('kvMir',false),rate=S.get('kvRate2',0.5);const h=hwById(id);
 sheet('<div class="mut">Kev · '+id+'</div><h2>'+esc(X(h.n))+'</h2><div id="vw" class="'+(mir?'mir':'')+'"><video playsinline controls src="'+u+'#t=0.1"></video></div><div class="row" style="margin-top:10px"><div class="seg" id="vr"><button data-r="0.5">½×</button><button data-r="0.75">¾×</button><button data-r="1">1×</button></div><button class="btn" id="vm" style="flex:none;width:auto">⇋ '+(LG==='en'?'Mirror':'Ayna')+'</button></div><button class="btn yel" id="vg" style="margin-top:10px">▶ '+t('startTrain')+'</button>',
 s=>{KU=u;const v=s.querySelector('video');const sr=()=>{v.playbackRate=rate;s.querySelectorAll('#vr button').forEach(b=>b.classList.toggle('on',+b.dataset.r===rate))};v.addEventListener('loadedmetadata',sr);sr();
  s.querySelectorAll('#vr button').forEach(b=>b.onclick=()=>{rate=+b.dataset.r;S.set('kvRate2',rate);sr()});
  $('vm').onclick=()=>{mir=!mir;S.set('kvMir',mir);$('vw').classList.toggle('mir',mir)};
  $('vg').onclick=()=>{const sk=skById(id);if(sk)runSkill(sk,'shadow')}})}

/* ========== router ========== */
function route(){closeSheet();if(RN.tm||$("run").classList.contains("on"))stopRun(false);document.documentElement.lang=LG;const h=(location.hash||'#ant').slice(1);({ant:vTrain,yol:vPath,lib:vLib}[h]||vTrain)();window.scrollTo(0,0)}
window.addEventListener('hashchange',route);route();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
