/* ===================== CORE: phiên âm + dữ liệu ===================== */
const PUNCT=/[，。！？、；：“”「」…,.!?;:"'—\s~（）()]/;
const TONEV={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù',v:'ǖǘǚǜ'};
function parseSyl(t){const m=/^([a-zv]+)([1-5])?$/i.exec(t);if(!m)return null;return{s:m[1].toLowerCase(),t:m[2]?+m[2]:5}}
function sylls(py){return String(py).trim().split(/\s+/).map(parseSyl).filter(Boolean)}
function markSyl(s,t){
  if(t>=1&&t<=4){let i=s.indexOf('a');if(i<0)i=s.indexOf('e');if(i<0&&s.includes('ou'))i=s.indexOf('o');
    if(i<0){for(let k=s.length-1;k>=0;k--)if('iouv'.includes(s[k])){i=k;break}}
    if(i>=0)s=s.slice(0,i)+TONEV[s[i]][t-1]+s.slice(i+1);}
  return s.replace(/v/g,'ü');
}
/* ---- Cách đọc kiểu tiếng Việt (phiên âm bồi) ---- */
const INI=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'];
const VI_I={b:'p',p:'p',m:'m',f:'ph',d:'t',t:'th',n:'n',l:'l',g:'c',k:'kh',h:'h',j:'ch',q:'ch',x:'x',zh:'tr',ch:'ch',sh:'s',r:'r',z:'ch',c:'x',s:'x','':''};
const VI_F={a:'a*',o:'u*a',e:'ư*a',ai:'a*i',ei:'â*y',ao:'a*o',ou:'â*u',an:'a*n',en:'â*n',ang:'a*ng',eng:'â*ng',ong:'u*ng',er:'ơ*',i:'i*',_i:'ư*',
  ia:'i*a',ie:'iê*',iao:'ia*o',iou:'iê*u',ian:'iê*n',in:'i*n',iang:'ia*ng',ing:'i*nh',iong:'iu*ng',
  u:'u*',ua:'oa*',uo:'u*a',uai:'oa*i',uei:'uâ*y',uan:'oa*n',uen:'uâ*n',uang:'oa*ng',ueng:'uâ*ng',v:'uy*',ve:'uê*',van:'uyê*n',vn:'uy*n'};
const Y_F={i:'i',a:'ia',e:'ie',ao:'iao',ou:'iou',an:'ian',ang:'iang',in:'in',ing:'ing',ong:'iong',u:'v',ue:'ve',uan:'van',un:'vn',o:'uo'};
const W_F={u:'u',a:'ua',o:'uo',ai:'uai',ei:'uei',an:'uan',en:'uen',ang:'uang',eng:'ueng'};
function vnSyl(s,t){
  let ini='';for(const i of INI)if(s.startsWith(i)){ini=i;break}
  let f=s.slice(ini.length);
  if(ini==='y'){f=Y_F[f]||f;ini=''}else if(ini==='w'){f=W_F[f]||f;ini=''}
  if(ini&&'jqx'.includes(ini)&&f[0]==='u')f='v'+f.slice(1);
  if(f==='iu')f='iou';if(f==='ui')f='uei';if(f==='un')f='uen';
  if(f==='i'&&['zh','ch','sh','r','z','c','s'].includes(ini))f='_i';
  const vf=VI_F[f];if(!vf)return null;
  let vi=VI_I[ini];if(ini==='g'&&/^[ieêy]/.test(vf))vi='k';
  const d={2:'́',3:'̉',4:'̀'}[t]||'';
  return (vi+vf.replace('*',d)).normalize('NFC');
}
const PMAP={'，':',','。':'.','！':'!','？':'?','、':',','；':';','：':':','…':'…',',':',','.':'.','!':'!','?':'?'};
function lineParts(hz,py){
  const sy=sylls(py),items=[];let k=0;
  for(const ch of hz){if(PUNCT.test(ch)){items.push({p:ch});continue}const s=sy[k++]||{s:'',t:5};items.push({c:ch,s:s.s,t:s.t})}
  for(let i=0;i<items.length-1;i++){const a=items[i],b=items[i+1];if(a.c&&b.c&&a.t===3&&b.t===3)a.vt=2}
  return items;
}
function joinParts(items,fn){let o='';for(const x of items){if(x.c){const v=fn(x);o+=(o&&!/[\s(“]$/.test(o)?' ':'')+v}else{const m=PMAP[x.p];if(m)o+=m}}return o.replace(/\.\.+/g,'…')}
function pyText(hz,py){return joinParts(lineParts(hz,py),x=>markSyl(x.s,x.t))}
function vnText(hz,py){return joinParts(lineParts(hz,py),x=>vnSyl(x.s,x.vt||x.t)||x.s)}
function pyPlain(py){return sylls(py).map(x=>x.s.replace(/v/g,'u')).join(' ')}

/* ===================== CẤP ĐỘ & CHỦ ĐỀ ===================== */
const LEVELS=[
 {id:1,n:'Cấp 1 · Mầm 🌱',sub:'Cơ bản',c:'#43a047'},
 {id:2,n:'Cấp 2 · Chồi 🌿',sub:'Sơ cấp',c:'#039be5'},
 {id:3,n:'Cấp 3 · Hoa 🌸',sub:'Trung cấp',c:'#f4511e'},
 {id:4,n:'Cấp 4 · Cây 🌳',sub:'Nâng cao',c:'#8e24aa'}];

const RAW_TOPICS=[
{id:'greet',lv:1,n:'Chào hỏi',e:'👋',
w:`你好|ni3 hao3|xin chào|👋
谢谢|xie4 xie5|cảm ơn|🙏
再见|zai4 jian4|tạm biệt|🖐️
对不起|dui4 bu5 qi3|xin lỗi|😔
没关系|mei2 guan1 xi5|không sao|😊
老师|lao3 shi1|thầy/cô giáo|👩‍🏫
同学|tong2 xue2|bạn học|🧒
早上好|zao3 shang5 hao3|chào buổi sáng|🌅
晚安|wan3 an1|chúc ngủ ngon|🌙
名字|ming2 zi5|tên|📛`,
s:`你好！|ni3 hao3|Xin chào!
您好！|nin2 hao3|Chào ông/bà/cô/chú (lịch sự)!
老师好！|lao3 shi1 hao3|Em chào thầy/cô!
早上好！|zao3 shang5 hao3|Chào buổi sáng!
晚上好！|wan3 shang5 hao3|Chào buổi tối!
晚安！|wan3 an1|Chúc ngủ ngon!
谢谢你！|xie4 xie5 ni3|Cảm ơn bạn!
不客气。|bu2 ke4 qi5|Không có gì.
对不起！|dui4 bu5 qi3|Xin lỗi!
没关系。|mei2 guan1 xi5|Không sao đâu.
再见！|zai4 jian4|Tạm biệt!
明天见！|ming2 tian1 jian4|Ngày mai gặp lại nhé!
你叫什么名字？|ni3 jiao4 shen2 me5 ming2 zi5|Bạn tên là gì?
我叫小明。|wo3 jiao4 xiao3 ming2|Mình tên là Tiểu Minh.
你好吗？|ni3 hao3 ma5|Bạn có khỏe không?
我很好，谢谢！|wo3 hen3 hao3 xie4 xie5|Mình rất khỏe, cảm ơn!
你呢？|ni3 ne5|Còn bạn thì sao?
很高兴认识你！|hen3 gao1 xing4 ren4 shi5 ni3|Rất vui được làm quen với bạn!
我也很高兴。|wo3 ye3 hen3 gao1 xing4|Mình cũng rất vui.
你是哪国人？|ni3 shi4 na3 guo2 ren2|Bạn là người nước nào?
我是越南人。|wo3 shi4 yue4 nan2 ren2|Mình là người Việt Nam.
他是中国人。|ta1 shi4 zhong1 guo2 ren2|Bạn ấy là người Trung Quốc.`},

{id:'num',lv:1,n:'Số đếm',e:'🔢',
w:`一|yi1|một|1️⃣
二|er4|hai|2️⃣
三|san1|ba|3️⃣
四|si4|bốn|4️⃣
五|wu3|năm|5️⃣
六|liu4|sáu|6️⃣
七|qi1|bảy|7️⃣
八|ba1|tám|8️⃣
九|jiu3|chín|9️⃣
十|shi2|mười|🔟`,
s:`一、二、三！|yi1 er4 san1|Một, hai, ba!
你几岁？|ni3 ji3 sui4|Bạn mấy tuổi?
我七岁。|wo3 qi1 sui4|Mình bảy tuổi.
我有两个苹果。|wo3 you3 liang3 ge4 ping2 guo3|Mình có hai quả táo.
一共多少个？|yi2 gong4 duo1 shao5 ge4|Tổng cộng bao nhiêu cái?
三加二等于五。|san1 jia1 er4 deng3 yu2 wu3|Ba cộng hai bằng năm.
十减四等于六。|shi2 jian3 si4 deng3 yu2 liu4|Mười trừ bốn bằng sáu.
你的电话号码是多少？|ni3 de5 dian4 hua4 hao4 ma3 shi4 duo1 shao5|Số điện thoại của bạn là bao nhiêu?
我家有四口人。|wo3 jia1 you3 si4 kou3 ren2|Nhà mình có bốn người.
我们班有三十个学生。|wo3 men5 ban1 you3 san1 shi2 ge4 xue2 sheng1|Lớp mình có ba mươi học sinh.
请数一数。|qing3 shu3 yi5 shu3|Hãy đếm thử xem.
我会从一数到十。|wo3 hui4 cong2 yi1 shu3 dao4 shi2|Mình biết đếm từ một đến mười.
九比八大。|jiu3 bi3 ba1 da4|Chín lớn hơn tám.
我住在五楼。|wo3 zhu4 zai4 wu3 lou2|Mình sống ở tầng năm.
你要几个？|ni3 yao4 ji3 ge4|Bạn muốn mấy cái?
我要一个。|wo3 yao4 yi2 ge4|Mình muốn một cái.`},

{id:'color',lv:1,n:'Màu sắc',e:'🎨',
w:`红色|hong2 se4|màu đỏ|🔴
黄色|huang2 se4|màu vàng|🟡
蓝色|lan2 se4|màu xanh dương|🔵
绿色|lv4 se4|màu xanh lá|🟢
白色|bai2 se4|màu trắng|⚪
黑色|hei1 se4|màu đen|⚫
粉色|fen3 se4|màu hồng|🩷
紫色|zi3 se4|màu tím|🟣
橙色|cheng2 se4|màu cam|🟠
颜色|yan2 se4|màu sắc|🎨`,
s:`这是什么颜色？|zhe4 shi4 shen2 me5 yan2 se4|Đây là màu gì?
这是红色。|zhe4 shi4 hong2 se4|Đây là màu đỏ.
你喜欢什么颜色？|ni3 xi3 huan5 shen2 me5 yan2 se4|Bạn thích màu gì?
我喜欢粉色。|wo3 xi3 huan5 fen3 se4|Mình thích màu hồng.
天空是蓝色的。|tian1 kong1 shi4 lan2 se4 de5|Bầu trời màu xanh dương.
草是绿色的。|cao3 shi4 lv4 se4 de5|Cỏ màu xanh lá.
香蕉是黄色的。|xiang1 jiao1 shi4 huang2 se4 de5|Quả chuối màu vàng.
我的书包是紫色的。|wo3 de5 shu1 bao1 shi4 zi3 se4 de5|Cặp sách của mình màu tím.
雪是白色的。|xue3 shi4 bai2 se4 de5|Tuyết màu trắng.
熊猫是黑白色的。|xiong2 mao1 shi4 hei1 bai2 se4 de5|Gấu trúc màu đen trắng.
彩虹有七种颜色。|cai3 hong2 you3 qi1 zhong3 yan2 se4|Cầu vồng có bảy màu.
我想要红色的气球。|wo3 xiang3 yao4 hong2 se4 de5 qi4 qiu2|Mình muốn quả bóng bay màu đỏ.
这个颜色真漂亮！|zhe4 ge5 yan2 se4 zhen1 piao4 liang5|Màu này đẹp quá!
你的衣服是什么颜色的？|ni3 de5 yi1 fu5 shi4 shen2 me5 yan2 se4 de5|Áo của bạn màu gì?
我用蓝色画大海。|wo3 yong4 lan2 se4 hua4 da4 hai3|Mình dùng màu xanh để vẽ biển.`},

{id:'family',lv:1,n:'Gia đình',e:'👨‍👩‍👧',
w:`爸爸|ba4 ba5|bố|👨
妈妈|ma1 ma5|mẹ|👩
哥哥|ge1 ge5|anh trai|👦
姐姐|jie3 jie5|chị gái|👧
弟弟|di4 di5|em trai|👶
妹妹|mei4 mei5|em gái|🎀
爷爷|ye2 ye5|ông nội|👴
奶奶|nai3 nai5|bà nội|👵
家|jia1|nhà, gia đình|🏠
我|wo3|tôi, mình|🙋`,
s:`这是我爸爸。|zhe4 shi4 wo3 ba4 ba5|Đây là bố của mình.
这是我妈妈。|zhe4 shi4 wo3 ma1 ma5|Đây là mẹ của mình.
妈妈，我爱你！|ma1 ma5 wo3 ai4 ni3|Mẹ ơi, con yêu mẹ!
你家有几口人？|ni3 jia1 you3 ji3 kou3 ren2|Nhà bạn có mấy người?
我家有三口人。|wo3 jia1 you3 san1 kou3 ren2|Nhà mình có ba người.
你有哥哥吗？|ni3 you3 ge1 ge5 ma5|Bạn có anh trai không?
我没有哥哥。|wo3 mei2 you3 ge1 ge5|Mình không có anh trai.
我有一个妹妹。|wo3 you3 yi2 ge4 mei4 mei5|Mình có một em gái.
爷爷奶奶住在乡下。|ye2 ye5 nai3 nai5 zhu4 zai4 xiang1 xia4|Ông bà sống ở quê.
爸爸是医生。|ba4 ba5 shi4 yi1 sheng1|Bố là bác sĩ.
妈妈在做饭。|ma1 ma5 zai4 zuo4 fan4|Mẹ đang nấu cơm.
我们是一家人。|wo3 men5 shi4 yi4 jia1 ren2|Chúng ta là người một nhà.
我和姐姐一起玩。|wo3 he2 jie3 jie5 yi4 qi3 wan2|Mình chơi cùng chị gái.
妈妈，我回来了！|ma1 ma5 wo3 hui2 lai5 le5|Mẹ ơi, con về rồi!
我想妈妈。|wo3 xiang3 ma1 ma5|Con nhớ mẹ.
我的家很温暖。|wo3 de5 jia1 hen3 wen1 nuan3|Nhà mình rất ấm áp.
奶奶，您辛苦了！|nai3 nai5 nin2 xin1 ku3 le5|Bà ơi, bà vất vả rồi!`},

{id:'animal',lv:1,n:'Con vật',e:'🐼',
w:`猫|mao1|con mèo|🐱
狗|gou3|con chó|🐶
兔子|tu4 zi5|con thỏ|🐰
鸟|niao3|con chim|🐦
熊猫|xiong2 mao1|gấu trúc|🐼
猴子|hou2 zi5|con khỉ|🐵
老虎|lao3 hu3|con hổ|🐯
大象|da4 xiang4|con voi|🐘
鱼|yu2|con cá|🐟
鸡|ji1|con gà|🐔
狮子|shi1 zi5|sư tử|🦁
马|ma3|con ngựa|🐴`,
s:`这是什么动物？|zhe4 shi4 shen2 me5 dong4 wu4|Đây là con vật gì?
这是一只小猫。|zhe4 shi4 yi4 zhi1 xiao3 mao1|Đây là một chú mèo con.
小狗汪汪叫。|xiao3 gou3 wang1 wang1 jiao4|Chó con sủa gâu gâu.
小猫喵喵叫。|xiao3 mao1 miao1 miao1 jiao4|Mèo con kêu meo meo.
我喜欢熊猫。|wo3 xi3 huan5 xiong2 mao1|Mình thích gấu trúc.
兔子爱吃胡萝卜。|tu4 zi5 ai4 chi1 hu2 luo2 bo5|Thỏ thích ăn cà rốt.
大象的鼻子很长。|da4 xiang4 de5 bi2 zi5 hen3 chang2|Vòi của voi rất dài.
猴子爱吃香蕉。|hou2 zi5 ai4 chi1 xiang1 jiao1|Khỉ thích ăn chuối.
鱼在水里游。|yu2 zai4 shui3 li3 you2|Cá bơi trong nước.
小鸟在天上飞。|xiao3 niao3 zai4 tian1 shang4 fei1|Chim nhỏ bay trên trời.
老虎很厉害。|lao3 hu3 hen3 li4 hai5|Con hổ rất dữ.
你家有小狗吗？|ni3 jia1 you3 xiao3 gou3 ma5|Nhà bạn có chó con không?
我有一只小白兔。|wo3 you3 yi4 zhi1 xiao3 bai2 tu4|Mình có một chú thỏ trắng.
我们去动物园吧！|wo3 men5 qu4 dong4 wu4 yuan2 ba5|Chúng mình đi sở thú nhé!
狮子是森林之王。|shi1 zi5 shi4 sen1 lin2 zhi1 wang2|Sư tử là chúa tể rừng xanh.
马跑得很快。|ma3 pao3 de5 hen3 kuai4|Ngựa chạy rất nhanh.
公鸡早上喔喔叫。|gong1 ji1 zao3 shang5 wo1 wo1 jiao4|Gà trống gáy ò ó o mỗi sáng.`},

{id:'body',lv:1,n:'Cơ thể',e:'🙆',
w:`头|tou2|cái đầu|🙆
眼睛|yan3 jing5|mắt|👀
耳朵|er3 duo5|tai|👂
鼻子|bi2 zi5|mũi|👃
嘴巴|zui3 ba5|miệng|👄
牙齿|ya2 chi3|răng|🦷
头发|tou2 fa5|tóc|💇
手|shou3|tay|✋
脚|jiao3|bàn chân|🦶
腿|tui3|chân|🦵`,
s:`这是我的眼睛。|zhe4 shi4 wo3 de5 yan3 jing5|Đây là mắt của mình.
我有两只手。|wo3 you3 liang3 zhi1 shou3|Mình có hai bàn tay.
摸摸你的鼻子。|mo1 mo5 ni3 de5 bi2 zi5|Sờ mũi của bạn nào.
我用耳朵听。|wo3 yong4 er3 duo5 ting1|Mình nghe bằng tai.
我用眼睛看。|wo3 yong4 yan3 jing5 kan4|Mình nhìn bằng mắt.
早晚要刷牙。|zao3 wan3 yao4 shua1 ya2|Sáng tối phải đánh răng.
我的头发很长。|wo3 de5 tou2 fa5 hen3 chang2|Tóc của mình rất dài.
拍拍手！|pai1 pai5 shou3|Vỗ vỗ tay nào!
跺跺脚！|duo4 duo5 jiao3|Dậm dậm chân nào!
我肚子疼。|wo3 du4 zi5 teng2|Mình đau bụng.
我头疼。|wo3 tou2 teng2|Mình đau đầu.
张开嘴巴。|zhang1 kai1 zui3 ba5|Há miệng ra.
闭上眼睛。|bi4 shang5 yan3 jing5|Nhắm mắt lại.
举起你的右手。|ju3 qi3 ni3 de5 you4 shou3|Giơ tay phải của bạn lên.
大象的耳朵很大。|da4 xiang4 de5 er3 duo5 hen3 da4|Tai của voi rất to.
多运动，身体好。|duo1 yun4 dong4 shen1 ti3 hao3|Vận động nhiều, cơ thể khỏe.`},

{id:'food',lv:2,n:'Đồ ăn & uống',e:'🍜',
w:`米饭|mi3 fan4|cơm|🍚
面条|mian4 tiao2|mì sợi|🍜
面包|mian4 bao1|bánh mì|🍞
鸡蛋|ji1 dan4|trứng gà|🥚
饺子|jiao3 zi5|sủi cảo|🥟
蛋糕|dan4 gao1|bánh kem|🎂
冰淇淋|bing1 qi2 lin2|kem|🍦
牛奶|niu2 nai3|sữa|🥛
水|shui3|nước|💧
果汁|guo3 zhi1|nước ép|🧃
茶|cha2|trà|🍵
肉|rou4|thịt|🍖`,
s:`我饿了。|wo3 e4 le5|Mình đói rồi.
我渴了。|wo3 ke3 le5|Mình khát rồi.
你想吃什么？|ni3 xiang3 chi1 shen2 me5|Bạn muốn ăn gì?
我想吃面条。|wo3 xiang3 chi1 mian4 tiao2|Mình muốn ăn mì.
我想喝水。|wo3 xiang3 he1 shui3|Mình muốn uống nước.
吃饭了！|chi1 fan4 le5|Ăn cơm thôi!
我吃饱了。|wo3 chi1 bao3 le5|Mình ăn no rồi.
真好吃！|zhen1 hao3 chi1|Ngon quá!
我不吃辣的。|wo3 bu4 chi1 la4 de5|Mình không ăn đồ cay.
早饭吃什么？|zao3 fan4 chi1 shen2 me5|Bữa sáng ăn gì?
我每天喝牛奶。|wo3 mei3 tian1 he1 niu2 nai3|Mỗi ngày mình uống sữa.
我最喜欢吃饺子。|wo3 zui4 xi3 huan5 chi1 jiao3 zi5|Mình thích ăn sủi cảo nhất.
请给我一杯果汁。|qing3 gei3 wo3 yi4 bei1 guo3 zhi1|Cho mình một cốc nước ép.
再来一碗米饭。|zai4 lai2 yi4 wan3 mi3 fan4|Cho thêm một bát cơm nữa.
吃饭前要洗手。|chi1 fan4 qian2 yao4 xi3 shou3|Trước khi ăn phải rửa tay.
我不要冰淇淋。|wo3 bu2 yao4 bing1 qi2 lin2|Mình không muốn ăn kem.
妈妈做的菜最好吃。|ma1 ma5 zuo4 de5 cai4 zui4 hao3 chi1|Món mẹ nấu là ngon nhất.
慢慢吃。|man4 man4 chi1|Ăn từ từ thôi.
我请你吃饭。|wo3 qing3 ni3 chi1 fan4|Mình mời bạn ăn cơm.`},

{id:'fruit',lv:2,n:'Trái cây',e:'🍎',
w:`苹果|ping2 guo3|quả táo|🍎
香蕉|xiang1 jiao1|quả chuối|🍌
西瓜|xi1 gua1|dưa hấu|🍉
葡萄|pu2 tao5|quả nho|🍇
草莓|cao3 mei2|dâu tây|🍓
橙子|cheng2 zi5|quả cam|🍊
芒果|mang2 guo3|quả xoài|🥭
梨|li2|quả lê|🍐
桃子|tao2 zi5|quả đào|🍑
菠萝|bo1 luo2|quả dứa|🍍`,
s:`你喜欢吃什么水果？|ni3 xi3 huan5 chi1 shen2 me5 shui3 guo3|Bạn thích ăn hoa quả gì?
我喜欢吃西瓜。|wo3 xi3 huan5 chi1 xi1 gua1|Mình thích ăn dưa hấu.
苹果是红色的。|ping2 guo3 shi4 hong2 se4 de5|Quả táo màu đỏ.
这个芒果很甜。|zhe4 ge5 mang2 guo3 hen3 tian2|Quả xoài này rất ngọt.
葡萄有点酸。|pu2 tao5 you3 dian3 suan1|Nho hơi chua.
多吃水果身体好。|duo1 chi1 shui3 guo3 shen1 ti3 hao3|Ăn nhiều hoa quả thì khỏe.
苹果多少钱一斤？|ping2 guo3 duo1 shao5 qian2 yi4 jin1|Táo bao nhiêu tiền một cân?
我要买三个桃子。|wo3 yao4 mai3 san1 ge4 tao2 zi5|Mình muốn mua ba quả đào.
草莓又大又红。|cao3 mei2 you4 da4 you4 hong2|Dâu tây vừa to vừa đỏ.
请帮我削苹果。|qing3 bang1 wo3 xiao1 ping2 guo3|Gọt táo giúp mình với.
夏天我爱吃西瓜。|xia4 tian1 wo3 ai4 chi1 xi1 gua1|Mùa hè mình thích ăn dưa hấu.
香蕉是猴子最爱的水果。|xiang1 jiao1 shi4 hou2 zi5 zui4 ai4 de5 shui3 guo3|Chuối là trái cây khỉ thích nhất.
水果要洗干净再吃。|shui3 guo3 yao4 xi3 gan1 jing4 zai4 chi1|Hoa quả phải rửa sạch rồi mới ăn.
这是什么水果？|zhe4 shi4 shen2 me5 shui3 guo3|Đây là quả gì?
橙子里有很多维生素。|cheng2 zi5 li3 you3 hen3 duo1 wei2 sheng1 su4|Trong quả cam có nhiều vitamin.`},

{id:'school',lv:2,n:'Trường học',e:'🏫',
w:`学校|xue2 xiao4|trường học|🏫
书|shu1|quyển sách|📖
书包|shu1 bao1|cặp sách|🎒
铅笔|qian1 bi3|bút chì|✏️
橡皮|xiang4 pi2|cục tẩy|🧽
尺子|chi3 zi5|thước kẻ|📏
本子|ben3 zi5|quyển vở|📓
剪刀|jian3 dao1|cái kéo|✂️
蜡笔|la4 bi3|bút sáp màu|🖍️
学生|xue2 sheng1|học sinh|🧑‍🎓`,
s:`我上学了。|wo3 shang4 xue2 le5|Con đi học đây.
老师早！|lao3 shi1 zao3|Em chào cô buổi sáng!
我是一年级的学生。|wo3 shi4 yi1 nian2 ji2 de5 xue2 sheng1|Mình là học sinh lớp một.
这是我的书包。|zhe4 shi4 wo3 de5 shu1 bao1|Đây là cặp sách của mình.
我可以借你的铅笔吗？|wo3 ke3 yi3 jie4 ni3 de5 qian1 bi3 ma5|Mình mượn bút chì của bạn được không?
请打开书。|qing3 da3 kai1 shu1|Các em mở sách ra.
请看黑板。|qing3 kan4 hei1 ban3|Các em nhìn lên bảng.
我有问题。|wo3 you3 wen4 ti2|Em có câu hỏi ạ.
老师，我不明白。|lao3 shi1 wo3 bu4 ming2 bai5|Thưa cô, em chưa hiểu.
请再说一遍。|qing3 zai4 shuo1 yi2 bian4|Xin nói lại một lần nữa.
下课了！|xia4 ke4 le5|Ra chơi rồi!
我们去操场玩吧。|wo3 men5 qu4 cao1 chang3 wan2 ba5|Chúng mình ra sân chơi nhé.
今天有作业吗？|jin1 tian1 you3 zuo4 ye4 ma5|Hôm nay có bài tập không?
我做完作业了。|wo3 zuo4 wan2 zuo4 ye4 le5|Mình làm xong bài tập rồi.
你最喜欢哪门课？|ni3 zui4 xi3 huan5 na3 men2 ke4|Bạn thích môn học nào nhất?
我最喜欢美术课。|wo3 zui4 xi3 huan5 mei3 shu4 ke4|Mình thích môn mỹ thuật nhất.
上课不要说话。|shang4 ke4 bu2 yao4 shuo1 hua4|Trong giờ học không được nói chuyện.
举手回答问题。|ju3 shou3 hui2 da2 wen4 ti2|Giơ tay trả lời câu hỏi.
我的好朋友坐在我旁边。|wo3 de5 hao3 peng2 you5 zuo4 zai4 wo3 pang2 bian1|Bạn thân của mình ngồi cạnh mình.`},

{id:'toy',lv:2,n:'Đồ chơi & vui chơi',e:'🧸',
w:`玩具|wan2 ju4|đồ chơi|🧸
球|qiu2|quả bóng|🏀
娃娃|wa2 wa5|búp bê|🪆
积木|ji1 mu4|đồ xếp hình|🧱
风筝|feng1 zheng5|cái diều|🪁
气球|qi4 qiu2|bóng bay|🎈
滑梯|hua2 ti1|cầu trượt|🛝
拼图|pin1 tu2|tranh ghép|🧩
机器人|ji1 qi4 ren2|rô bốt|🤖
秋千|qiu1 qian1|xích đu|🎠`,
s:`我们一起玩吧！|wo3 men5 yi4 qi3 wan2 ba5|Chúng mình cùng chơi nhé!
你想玩什么？|ni3 xiang3 wan2 shen2 me5|Bạn muốn chơi gì?
我想踢足球。|wo3 xiang3 ti1 zu2 qiu2|Mình muốn đá bóng.
我们来玩捉迷藏吧。|wo3 men5 lai2 wan2 zhuo1 mi2 cang2 ba5|Chúng mình chơi trốn tìm nhé.
轮到你了。|lun2 dao4 ni3 le5|Đến lượt bạn rồi.
轮到我了！|lun2 dao4 wo3 le5|Đến lượt mình rồi!
我赢了！|wo3 ying2 le5|Mình thắng rồi!
你真棒！|ni3 zhen1 bang4|Bạn giỏi quá!
加油！|jia1 you2|Cố lên!
我可以玩你的玩具吗？|wo3 ke3 yi3 wan2 ni3 de5 wan2 ju4 ma5|Mình chơi đồ chơi của bạn được không?
我们一起分享吧。|wo3 men5 yi4 qi3 fen1 xiang3 ba5|Chúng mình cùng chia sẻ nhé.
我喜欢搭积木。|wo3 xi3 huan5 da1 ji1 mu4|Mình thích xếp hình.
我们去放风筝吧！|wo3 men5 qu4 fang4 feng1 zheng5 ba5|Chúng mình đi thả diều nhé!
我们排队玩滑梯。|wo3 men5 pai2 dui4 wan2 hua2 ti1|Chúng mình xếp hàng chơi cầu trượt.
别哭了，我们是好朋友。|bie2 ku1 le5 wo3 men5 shi4 hao3 peng2 you5|Đừng khóc nữa, chúng mình là bạn tốt mà.
收拾好玩具。|shou1 shi5 hao3 wan2 ju4|Dọn đồ chơi cho gọn nào.
这个游戏真好玩！|zhe4 ge5 you2 xi4 zhen1 hao3 wan2|Trò chơi này vui quá!`},

{id:'time',lv:2,n:'Thời gian',e:'🕐',
w:`今天|jin1 tian1|hôm nay|📅
明天|ming2 tian1|ngày mai|➡️
昨天|zuo2 tian1|hôm qua|⬅️
早上|zao3 shang5|buổi sáng|🌄
晚上|wan3 shang5|buổi tối|🌃
现在|xian4 zai4|bây giờ|⌚
点|dian3|giờ|🕐
星期|xing1 qi1|tuần, thứ|🗓️
生日|sheng1 ri4|sinh nhật|🥳
年|nian2|năm|📆`,
s:`现在几点？|xian4 zai4 ji3 dian3|Bây giờ là mấy giờ?
现在八点。|xian4 zai4 ba1 dian3|Bây giờ là tám giờ.
今天星期几？|jin1 tian1 xing1 qi1 ji3|Hôm nay là thứ mấy?
今天星期一。|jin1 tian1 xing1 qi1 yi1|Hôm nay là thứ hai.
今天几月几号？|jin1 tian1 ji3 yue4 ji3 hao4|Hôm nay là ngày mấy tháng mấy?
你的生日是几月几号？|ni3 de5 sheng1 ri4 shi4 ji3 yue4 ji3 hao4|Sinh nhật bạn là ngày nào?
我的生日是五月一号。|wo3 de5 sheng1 ri4 shi4 wu3 yue4 yi1 hao4|Sinh nhật mình là ngày 1 tháng 5.
我每天七点起床。|wo3 mei3 tian1 qi1 dian3 qi3 chuang2|Mỗi ngày mình dậy lúc bảy giờ.
晚上九点睡觉。|wan3 shang5 jiu3 dian3 shui4 jiao4|Chín giờ tối đi ngủ.
快点，要迟到了！|kuai4 dian3 yao4 chi2 dao4 le5|Nhanh lên, sắp muộn rồi!
等一下。|deng3 yi2 xia4|Đợi một chút.
周末你做什么？|zhou1 mo4 ni3 zuo4 shen2 me5|Cuối tuần bạn làm gì?
昨天我去了公园。|zuo2 tian1 wo3 qu4 le5 gong1 yuan2|Hôm qua mình đã đi công viên.
明天是星期六。|ming2 tian1 shi4 xing1 qi1 liu4|Ngày mai là thứ bảy.
一年有十二个月。|yi4 nian2 you3 shi2 er4 ge4 yue4|Một năm có mười hai tháng.
一个星期有七天。|yi2 ge4 xing1 qi1 you3 qi1 tian1|Một tuần có bảy ngày.
时间到了。|shi2 jian1 dao4 le5|Hết giờ rồi.
新年快乐！|xin1 nian2 kuai4 le4|Chúc mừng năm mới!`},

{id:'home',lv:2,n:'Nhà của em',e:'🏡',
w:`房子|fang2 zi5|ngôi nhà|🏡
门|men2|cái cửa|🚪
床|chuang2|cái giường|🛏️
椅子|yi3 zi5|cái ghế|🪑
电视|dian4 shi4|ti vi|📺
冰箱|bing1 xiang1|tủ lạnh|🧊
厨房|chu2 fang2|nhà bếp|🍳
洗澡|xi3 zao3|tắm|🛁
睡觉|shui4 jiao4|đi ngủ|😴
起床|qi3 chuang2|thức dậy|⏰`,
s:`我起床了。|wo3 qi3 chuang2 le5|Con dậy rồi.
快去洗脸刷牙。|kuai4 qu4 xi3 lian3 shua1 ya2|Mau đi rửa mặt đánh răng.
我去洗澡了。|wo3 qu4 xi3 zao3 le5|Con đi tắm đây.
该睡觉了。|gai1 shui4 jiao4 le5|Đến giờ đi ngủ rồi.
请关门。|qing3 guan1 men2|Làm ơn đóng cửa.
请开灯。|qing3 kai1 deng1|Làm ơn bật đèn.
我的房间很干净。|wo3 de5 fang2 jian1 hen3 gan1 jing4|Phòng của mình rất sạch.
冰箱里有什么？|bing1 xiang1 li3 you3 shen2 me5|Trong tủ lạnh có gì?
妈妈在厨房做饭。|ma1 ma5 zai4 chu2 fang2 zuo4 fan4|Mẹ đang nấu cơm trong bếp.
我帮妈妈扫地。|wo3 bang1 ma1 ma5 sao3 di4|Con giúp mẹ quét nhà.
我会自己穿衣服。|wo3 hui4 zi4 ji3 chuan1 yi1 fu5|Con biết tự mặc quần áo.
猫在椅子下面。|mao1 zai4 yi3 zi5 xia4 mian5|Con mèo ở dưới ghế.
书在桌子上。|shu1 zai4 zhuo1 zi5 shang5|Sách ở trên bàn.
我住在胡志明市。|wo3 zhu4 zai4 hu2 zhi4 ming2 shi4|Mình sống ở Thành phố Hồ Chí Minh.
欢迎来我家玩！|huan1 ying2 lai2 wo3 jia1 wan2|Chào mừng bạn đến nhà mình chơi!
请进，请坐。|qing3 jin4 qing3 zuo4|Mời vào, mời ngồi.
请喝茶。|qing3 he1 cha2|Mời uống trà.
我回家了。|wo3 hui2 jia1 le5|Mình về nhà đây.
晚安，做个好梦！|wan3 an1 zuo4 ge5 hao3 meng4|Chúc ngủ ngon, mơ đẹp nhé!`},

{id:'shop',lv:3,n:'Mua sắm',e:'🛒',
w:`钱|qian2|tiền|💰
买|mai3|mua|🛍️
卖|mai4|bán|🏪
商店|shang1 dian4|cửa hàng|🏬
超市|chao1 shi4|siêu thị|🛒
贵|gui4|đắt|💎
便宜|pian2 yi5|rẻ|🏷️
衣服|yi1 fu5|quần áo|👕
鞋子|xie2 zi5|đôi giày|👟
帽子|mao4 zi5|cái mũ|🧢`,
s:`这个多少钱？|zhe4 ge5 duo1 shao5 qian2|Cái này bao nhiêu tiền?
十块钱。|shi2 kuai4 qian2|Mười tệ.
太贵了！|tai4 gui4 le5|Đắt quá!
可以便宜一点吗？|ke3 yi3 pian2 yi5 yi4 dian3 ma5|Có thể rẻ hơn một chút không?
我要这个。|wo3 yao4 zhe4 ge5|Mình lấy cái này.
我只是看看。|wo3 zhi3 shi4 kan4 kan5|Mình chỉ xem thôi.
有大一点的吗？|you3 da4 yi4 dian3 de5 ma5|Có cái to hơn không?
我可以试试吗？|wo3 ke3 yi3 shi4 shi5 ma5|Mình mặc thử được không?
这件衣服很好看。|zhe4 jian4 yi1 fu5 hen3 hao3 kan4|Bộ quần áo này rất đẹp.
有别的颜色吗？|you3 bie2 de5 yan2 se4 ma5|Có màu khác không?
我们去超市买东西吧。|wo3 men5 qu4 chao1 shi4 mai3 dong1 xi5 ba5|Chúng ta đi siêu thị mua đồ nhé.
可以刷卡吗？|ke3 yi3 shua1 ka3 ma5|Có thể quẹt thẻ không?
可以用手机付钱吗？|ke3 yi3 yong4 shou3 ji1 fu4 qian2 ma5|Có trả tiền bằng điện thoại được không?
一共多少钱？|yi2 gong4 duo1 shao5 qian2|Tổng cộng bao nhiêu tiền?
给你钱。|gei3 ni3 qian2|Gửi bạn tiền.
找你五块。|zhao3 ni3 wu3 kuai4|Trả lại bạn năm tệ.
请给我一个袋子。|qing3 gei3 wo3 yi2 ge4 dai4 zi5|Cho mình một cái túi.
这双鞋子太小了。|zhe4 shuang1 xie2 zi5 tai4 xiao3 le5|Đôi giày này nhỏ quá.
欢迎再来！|huan1 ying2 zai4 lai2|Hoan nghênh quay lại lần sau!`},

{id:'weather',lv:3,n:'Thời tiết & mùa',e:'🌦️',
w:`天气|tian1 qi4|thời tiết|🌤️
太阳|tai4 yang2|mặt trời|☀️
下雨|xia4 yu3|trời mưa|🌧️
下雪|xia4 xue3|tuyết rơi|❄️
风|feng1|gió|🌬️
热|re4|nóng|🥵
冷|leng3|lạnh|🥶
云|yun2|mây|☁️
彩虹|cai3 hong2|cầu vồng|🌈
雨伞|yu3 san3|cái ô|☂️`,
s:`今天天气怎么样？|jin1 tian1 tian1 qi4 zen3 me5 yang4|Hôm nay thời tiết thế nào?
今天天气很好。|jin1 tian1 tian1 qi4 hen3 hao3|Hôm nay trời rất đẹp.
今天很热。|jin1 tian1 hen3 re4|Hôm nay rất nóng.
外面下雨了。|wai4 mian5 xia4 yu3 le5|Bên ngoài mưa rồi.
别忘了带雨伞。|bie2 wang4 le5 dai4 yu3 san3|Đừng quên mang ô nhé.
冬天很冷。|dong1 tian1 hen3 leng3|Mùa đông rất lạnh.
多穿点衣服。|duo1 chuan1 dian3 yi1 fu5|Mặc thêm áo vào.
风很大。|feng1 hen3 da4|Gió rất to.
看，彩虹！|kan4 cai3 hong2|Nhìn kìa, cầu vồng!
明天会下雪吗？|ming2 tian1 hui4 xia4 xue3 ma5|Ngày mai có tuyết rơi không?
我喜欢晴天。|wo3 xi3 huan5 qing2 tian1|Mình thích ngày nắng.
春天来了，花开了。|chun1 tian1 lai2 le5 hua1 kai1 le5|Mùa xuân đến rồi, hoa nở rồi.
夏天我们去游泳。|xia4 tian1 wo3 men5 qu4 you2 yong3|Mùa hè chúng mình đi bơi.
秋天的叶子是黄色的。|qiu1 tian1 de5 ye4 zi5 shi4 huang2 se4 de5|Lá mùa thu màu vàng.
一年有四个季节。|yi4 nian2 you3 si4 ge4 ji4 jie2|Một năm có bốn mùa.
天上有很多白云。|tian1 shang4 you3 hen3 duo1 bai2 yun2|Trên trời có nhiều mây trắng.
打雷了，我有点怕。|da3 lei2 le5 wo3 you3 dian3 pa4|Có sấm rồi, mình hơi sợ.`},

{id:'travel',lv:3,n:'Phương tiện & đường đi',e:'🚌',
w:`汽车|qi4 che1|ô tô|🚗
公共汽车|gong1 gong4 qi4 che1|xe buýt|🚌
自行车|zi4 xing2 che1|xe đạp|🚲
火车|huo3 che1|tàu hỏa|🚆
飞机|fei1 ji1|máy bay|✈️
船|chuan2|con thuyền|🚢
地铁|di4 tie3|tàu điện ngầm|🚇
出租车|chu1 zu1 che1|taxi|🚕
摩托车|mo2 tuo1 che1|xe máy|🏍️
走路|zou3 lu4|đi bộ|🚶`,
s:`你怎么去学校？|ni3 zen3 me5 qu4 xue2 xiao4|Bạn đến trường bằng gì?
我坐公共汽车去学校。|wo3 zuo4 gong1 gong4 qi4 che1 qu4 xue2 xiao4|Mình đi xe buýt đến trường.
妈妈骑摩托车送我。|ma1 ma5 qi2 mo2 tuo1 che1 song4 wo3|Mẹ chở mình bằng xe máy.
我会骑自行车。|wo3 hui4 qi2 zi4 xing2 che1|Mình biết đi xe đạp.
我们坐飞机去北京。|wo3 men5 zuo4 fei1 ji1 qu4 bei3 jing1|Chúng mình đi máy bay đến Bắc Kinh.
火车站在哪里？|huo3 che1 zhan4 zai4 na3 li3|Ga tàu ở đâu?
坐车要系好安全带。|zuo4 che1 yao4 ji4 hao3 an1 quan2 dai4|Ngồi xe phải thắt dây an toàn.
红灯停，绿灯行。|hong2 deng1 ting2 lv4 deng1 xing2|Đèn đỏ dừng lại, đèn xanh được đi.
过马路要小心。|guo4 ma3 lu4 yao4 xiao3 xin1|Qua đường phải cẩn thận.
飞机飞得很高。|fei1 ji1 fei1 de5 hen3 gao1|Máy bay bay rất cao.
我们打车去吧。|wo3 men5 da3 che1 qu4 ba5|Chúng mình bắt taxi đi nhé.
学校离家很近。|xue2 xiao4 li2 jia1 hen3 jin4|Trường học rất gần nhà.
我走路去公园。|wo3 zou3 lu4 qu4 gong1 yuan2|Mình đi bộ đến công viên.
路上堵车了。|lu4 shang5 du3 che1 le5|Trên đường bị tắc xe rồi.
请问，去机场怎么走？|qing3 wen4 qu4 ji1 chang3 zen3 me5 zou3|Xin hỏi, đi sân bay thế nào?
一直往前走。|yi4 zhi2 wang3 qian2 zou3|Cứ đi thẳng về phía trước.
在路口往左拐。|zai4 lu4 kou3 wang3 zuo3 guai3|Đến ngã tư thì rẽ trái.`},

{id:'hobby',lv:3,n:'Sở thích',e:'🎤',
w:`唱歌|chang4 ge1|hát|🎤
跳舞|tiao4 wu3|nhảy múa|💃
画画|hua4 hua4|vẽ tranh|🖌️
看书|kan4 shu1|đọc sách|📚
游泳|you2 yong3|bơi|🏊
踢足球|ti1 zu2 qiu2|đá bóng|⚽
弹钢琴|tan2 gang1 qin2|chơi đàn piano|🎹
看电视|kan4 dian4 shi4|xem ti vi|🛋️
跑步|pao3 bu4|chạy bộ|🏃
玩游戏|wan2 you2 xi4|chơi trò chơi|🎮`,
s:`你的爱好是什么？|ni3 de5 ai4 hao4 shi4 shen2 me5|Sở thích của bạn là gì?
我的爱好是画画。|wo3 de5 ai4 hao4 shi4 hua4 hua4|Sở thích của mình là vẽ tranh.
我喜欢唱歌和跳舞。|wo3 xi3 huan5 chang4 ge1 he2 tiao4 wu3|Mình thích hát và nhảy múa.
你会游泳吗？|ni3 hui4 you2 yong3 ma5|Bạn biết bơi không?
我会一点。|wo3 hui4 yi4 dian3|Mình biết một chút.
我每天弹钢琴。|wo3 mei3 tian1 tan2 gang1 qin2|Mỗi ngày mình chơi đàn piano.
周末我常常去游泳。|zhou1 mo4 wo3 chang2 chang2 qu4 you2 yong3|Cuối tuần mình thường đi bơi.
我们一起唱首歌吧！|wo3 men5 yi4 qi3 chang4 shou3 ge1 ba5|Chúng mình cùng hát một bài nhé!
你画得真好！|ni3 hua4 de5 zhen1 hao3|Bạn vẽ đẹp quá!
我想学跳舞。|wo3 xiang3 xue2 tiao4 wu3|Mình muốn học nhảy.
看电视不要太久。|kan4 dian4 shi4 bu2 yao4 tai4 jiu3|Xem ti vi đừng quá lâu.
我最喜欢看故事书。|wo3 zui4 xi3 huan5 kan4 gu4 shi5 shu1|Mình thích đọc truyện nhất.
你喜欢什么运动？|ni3 xi3 huan5 shen2 me5 yun4 dong4|Bạn thích môn thể thao nào?
我喜欢打篮球。|wo3 xi3 huan5 da3 lan2 qiu2|Mình thích chơi bóng rổ.
我们一起去跑步吧。|wo3 men5 yi4 qi3 qu4 pao3 bu4 ba5|Chúng mình cùng đi chạy bộ nhé.
我在学中文。|wo3 zai4 xue2 zhong1 wen2|Mình đang học tiếng Trung.
学中文很有意思。|xue2 zhong1 wen2 hen3 you3 yi4 si5|Học tiếng Trung rất thú vị.`},

{id:'feel',lv:3,n:'Cảm xúc',e:'😊',
w:`高兴|gao1 xing4|vui mừng|😄
难过|nan2 guo4|buồn|😢
生气|sheng1 qi4|tức giận|😠
害怕|hai4 pa4|sợ hãi|😨
累|lei4|mệt|😫
饿|e4|đói|😋
困|kun4|buồn ngủ|🥱
开心|kai1 xin1|vui vẻ|😊
爱|ai4|yêu|❤️
喜欢|xi3 huan5|thích|👍`,
s:`你怎么了？|ni3 zen3 me5 le5|Bạn sao vậy?
我很开心！|wo3 hen3 kai1 xin1|Mình rất vui!
我有点难过。|wo3 you3 dian3 nan2 guo4|Mình hơi buồn.
别生气了。|bie2 sheng1 qi4 le5|Đừng giận nữa.
别害怕，我在这里。|bie2 hai4 pa4 wo3 zai4 zhe4 li3|Đừng sợ, có mình ở đây.
我累了，想休息一下。|wo3 lei4 le5 xiang3 xiu1 xi5 yi2 xia4|Mình mệt rồi, muốn nghỉ một chút.
我困了。|wo3 kun4 le5|Mình buồn ngủ rồi.
你为什么哭？|ni3 wei4 shen2 me5 ku1|Sao bạn khóc?
我想抱抱你。|wo3 xiang3 bao4 bao5 ni3|Mình muốn ôm bạn.
今天我特别高兴。|jin1 tian1 wo3 te4 bie2 gao1 xing4|Hôm nay mình đặc biệt vui.
太好了！|tai4 hao3 le5|Tuyệt quá!
真可惜！|zhen1 ke3 xi1|Tiếc thật!
我好想你！|wo3 hao3 xiang3 ni3|Mình nhớ bạn lắm!
你看起来很开心。|ni3 kan4 qi3 lai5 hen3 kai1 xin1|Trông bạn rất vui.
没事，别担心。|mei2 shi4 bie2 dan1 xin1|Không sao, đừng lo.
我很喜欢你送的礼物。|wo3 hen3 xi3 huan5 ni3 song4 de5 li3 wu4|Mình rất thích món quà bạn tặng.
笑一笑，十年少。|xiao4 yi5 xiao4 shi2 nian2 shao4|Cười một cái, trẻ ra mười tuổi.`},

{id:'job',lv:3,n:'Nghề nghiệp & ước mơ',e:'👩‍🚀',
w:`医生|yi1 sheng1|bác sĩ|🧑‍⚕️
护士|hu4 shi5|y tá|💉
警察|jing3 cha2|cảnh sát|👮
厨师|chu2 shi1|đầu bếp|🧑‍🍳
司机|si1 ji1|tài xế|🚖
农民|nong2 min2|nông dân|🧑‍🌾
画家|hua4 jia1|họa sĩ|🧑‍🎨
歌手|ge1 shou3|ca sĩ|🧑‍🎤
科学家|ke1 xue2 jia1|nhà khoa học|🧑‍🔬
宇航员|yu3 hang2 yuan2|phi hành gia|🧑‍🚀`,
s:`你长大想做什么？|ni3 zhang3 da4 xiang3 zuo4 shen2 me5|Lớn lên bạn muốn làm gì?
我想当医生。|wo3 xiang3 dang1 yi1 sheng1|Mình muốn làm bác sĩ.
我想当科学家。|wo3 xiang3 dang1 ke1 xue2 jia1|Mình muốn làm nhà khoa học.
你爸爸做什么工作？|ni3 ba4 ba5 zuo4 shen2 me5 gong1 zuo4|Bố bạn làm nghề gì?
我妈妈是老板。|wo3 ma1 ma5 shi4 lao3 ban3|Mẹ mình là giám đốc.
警察叔叔帮助我们。|jing3 cha2 shu1 shu5 bang1 zhu4 wo3 men5|Chú cảnh sát giúp đỡ chúng ta.
医生给病人看病。|yi1 sheng1 gei3 bing4 ren2 kan4 bing4|Bác sĩ khám bệnh cho người bệnh.
厨师做的菜很好吃。|chu2 shi1 zuo4 de5 cai4 hen3 hao3 chi1|Món đầu bếp nấu rất ngon.
农民伯伯种大米。|nong2 min2 bo2 bo5 zhong4 da4 mi3|Bác nông dân trồng lúa gạo.
宇航员去太空。|yu3 hang2 yuan2 qu4 tai4 kong1|Phi hành gia bay vào vũ trụ.
我想做一个机器人工程师。|wo3 xiang3 zuo4 yi2 ge4 ji1 qi4 ren2 gong1 cheng2 shi1|Mình muốn làm kỹ sư rô bốt.
每个工作都很重要。|mei3 ge4 gong1 zuo4 dou1 hen3 zhong4 yao4|Mỗi công việc đều rất quan trọng.
你在哪里工作？|ni3 zai4 na3 li3 gong1 zuo4|Bạn làm việc ở đâu?
我要好好学习。|wo3 yao4 hao3 hao3 xue2 xi2|Mình phải học hành chăm chỉ.
她唱歌唱得很好。|ta1 chang4 ge1 chang4 de5 hen3 hao3|Cô ấy hát rất hay.`},

{id:'fest',lv:3,n:'Lễ hội & chúc mừng',e:'🧧',
w:`春节|chun1 jie2|Tết Nguyên đán|🎆
红包|hong2 bao1|bao lì xì|🧧
中秋节|zhong1 qiu1 jie2|Tết Trung thu|🌕
月饼|yue4 bing3|bánh trung thu|🥮
灯笼|deng1 long5|đèn lồng|🏮
礼物|li3 wu4|món quà|🎁
圣诞节|sheng4 dan4 jie2|Giáng sinh|🎄
生日快乐|sheng1 ri4 kuai4 le4|chúc mừng sinh nhật|🎉
烟花|yan1 hua1|pháo hoa|🎇
节日|jie2 ri4|ngày lễ|🎊`,
s:`新年好！|xin1 nian2 hao3|Chúc mừng năm mới!
恭喜发财！|gong1 xi3 fa1 cai2|Chúc phát tài!
祝你身体健康！|zhu4 ni3 shen1 ti3 jian4 kang1|Chúc bạn mạnh khỏe!
春节我们吃饺子。|chun1 jie2 wo3 men5 chi1 jiao3 zi5|Tết chúng mình ăn sủi cảo.
我收到了很多红包。|wo3 shou1 dao4 le5 hen3 duo1 hong2 bao1|Mình nhận được nhiều lì xì.
中秋节快乐！|zhong1 qiu1 jie2 kuai4 le4|Chúc mừng Trung thu!
中秋节我们吃月饼，看月亮。|zhong1 qiu1 jie2 wo3 men5 chi1 yue4 bing3 kan4 yue4 liang5|Trung thu chúng mình ăn bánh, ngắm trăng.
我提着灯笼去玩。|wo3 ti2 zhe5 deng1 long5 qu4 wan2|Mình xách đèn lồng đi chơi.
圣诞快乐！|sheng4 dan4 kuai4 le4|Giáng sinh vui vẻ!
这是送给你的礼物。|zhe4 shi4 song4 gei3 ni3 de5 li3 wu4|Đây là quà tặng bạn.
祝你生日快乐！|zhu4 ni3 sheng1 ri4 kuai4 le4|Chúc bạn sinh nhật vui vẻ!
许个愿吧！|xu3 ge5 yuan4 ba5|Ước một điều đi!
快吹蜡烛！|kuai4 chui1 la4 zhu2|Thổi nến nhanh lên!
我们一起放烟花吧！|wo3 men5 yi4 qi3 fang4 yan1 hua1 ba5|Chúng mình cùng bắn pháo hoa nhé!
祝你万事如意！|zhu4 ni3 wan4 shi4 ru2 yi4|Chúc bạn vạn sự như ý!
节日快乐！|jie2 ri4 kuai4 le4|Chúc ngày lễ vui vẻ!`},

{id:'eat',lv:4,n:'Ở nhà hàng',e:'🍽️',
w:`菜单|cai4 dan1|thực đơn|📋
服务员|fu2 wu4 yuan2|nhân viên phục vụ|🤵
点菜|dian3 cai4|gọi món|📝
筷子|kuai4 zi5|đôi đũa|🥢
勺子|shao2 zi5|cái thìa|🥄
碗|wan3|cái bát|🥣
买单|mai3 dan1|tính tiền|🧾
好吃|hao3 chi1|ngon|😋
辣|la4|cay|🌶️
汤|tang1|canh, súp|🍲`,
s:`服务员，请给我菜单。|fu2 wu4 yuan2 qing3 gei3 wo3 cai4 dan1|Phục vụ ơi, cho tôi xem thực đơn.
你们几位？|ni3 men5 ji3 wei4|Quý khách đi mấy người?
我们四个人。|wo3 men5 si4 ge4 ren2|Chúng tôi bốn người.
我们可以点菜了。|wo3 men5 ke3 yi3 dian3 cai4 le5|Chúng tôi gọi món được rồi.
你们有什么好吃的？|ni3 men5 you3 shen2 me5 hao3 chi1 de5|Ở đây có món gì ngon?
我要一碗牛肉面。|wo3 yao4 yi4 wan3 niu2 rou4 mian4|Tôi muốn một bát mì bò.
请不要放辣椒。|qing3 bu2 yao4 fang4 la4 jiao1|Xin đừng cho ớt.
请给我一双筷子。|qing3 gei3 wo3 yi4 shuang1 kuai4 zi5|Cho tôi một đôi đũa.
可以给我一个勺子吗？|ke3 yi3 gei3 wo3 yi2 ge4 shao2 zi5 ma5|Cho tôi một cái thìa được không?
这个菜太咸了。|zhe4 ge5 cai4 tai4 xian2 le5|Món này mặn quá.
还要别的吗？|hai2 yao4 bie2 de5 ma5|Quý khách còn cần gì nữa không?
不要了，谢谢。|bu2 yao4 le5 xie4 xie5|Không cần nữa, cảm ơn.
服务员，买单！|fu2 wu4 yuan2 mai3 dan1|Phục vụ ơi, tính tiền!
可以打包吗？|ke3 yi3 da3 bao1 ma5|Có thể gói mang về không?
请慢用。|qing3 man4 yong4|Mời quý khách dùng bữa.
菜还没上。|cai4 hai2 mei2 shang4|Món vẫn chưa lên.
这家饭店很有名。|zhe4 jia1 fan4 dian4 hen3 you3 ming2|Nhà hàng này rất nổi tiếng.
干杯！|gan1 bei1|Cạn ly!`},

{id:'health',lv:4,n:'Sức khỏe & đi khám',e:'🏥',
w:`医院|yi1 yuan4|bệnh viện|🏥
生病|sheng1 bing4|bị ốm|🤒
发烧|fa1 shao1|bị sốt|🌡️
感冒|gan3 mao4|cảm cúm|🤧
药|yao4|thuốc|💊
咳嗽|ke2 sou5|ho|😷
疼|teng2|đau|🤕
休息|xiu1 xi5|nghỉ ngơi|🛌
打针|da3 zhen1|tiêm|💉
健康|jian4 kang1|khỏe mạnh|💪`,
s:`你哪里不舒服？|ni3 na3 li3 bu4 shu1 fu5|Bạn khó chịu ở đâu?
我感冒了。|wo3 gan3 mao4 le5|Mình bị cảm rồi.
我发烧了。|wo3 fa1 shao1 le5|Mình bị sốt rồi.
我嗓子疼。|wo3 sang3 zi5 teng2|Mình đau họng.
我们去医院吧。|wo3 men5 qu4 yi1 yuan4 ba5|Chúng ta đi bệnh viện nhé.
医生，我咳嗽。|yi1 sheng1 wo3 ke2 sou5|Bác sĩ ơi, cháu bị ho.
张开嘴，说“啊”。|zhang1 kai1 zui3 shuo1 a1|Há miệng ra, nói “a” nào.
一天吃三次药。|yi4 tian1 chi1 san1 ci4 yao4|Một ngày uống thuốc ba lần.
多喝水，多休息。|duo1 he1 shui3 duo1 xiu1 xi5|Uống nhiều nước, nghỉ ngơi nhiều.
打针不疼，别怕。|da3 zhen1 bu4 teng2 bie2 pa4|Tiêm không đau đâu, đừng sợ.
你好点了吗？|ni3 hao3 dian3 le5 ma5|Bạn đỡ hơn chưa?
我好多了，谢谢。|wo3 hao3 duo1 le5 xie4 xie5|Mình đỡ nhiều rồi, cảm ơn.
祝你早日康复！|zhu4 ni3 zao3 ri4 kang1 fu4|Chúc bạn sớm khỏe lại!
我摔倒了。|wo3 shuai1 dao3 le5|Mình bị ngã.
我的腿受伤了。|wo3 de5 tui3 shou4 shang1 le5|Chân mình bị thương rồi.
请叫救护车！|qing3 jiao4 jiu4 hu4 che1|Hãy gọi xe cấp cứu!
健康最重要。|jian4 kang1 zui4 zhong4 yao4|Sức khỏe là quan trọng nhất.
勤洗手，不生病。|qin2 xi3 shou3 bu4 sheng1 bing4|Chăm rửa tay thì không ốm.`},

{id:'trip',lv:4,n:'Du lịch & khách sạn',e:'✈️',
w:`旅游|lv3 you2|du lịch|🧳
机场|ji1 chang3|sân bay|🛫
护照|hu4 zhao4|hộ chiếu|🛂
酒店|jiu3 dian4|khách sạn|🏨
房间|fang2 jian1|căn phòng|🔑
地图|di4 tu2|bản đồ|🗺️
照片|zhao4 pian4|bức ảnh|📷
行李|xing2 li5|hành lý|🛄
中国|zhong1 guo2|Trung Quốc|🐉
越南|yue4 nan2|Việt Nam|⭐`,
s:`我们去中国旅游吧！|wo3 men5 qu4 zhong1 guo2 lv3 you2 ba5|Chúng mình đi du lịch Trung Quốc nhé!
请出示你的护照。|qing3 chu1 shi4 ni3 de5 hu4 zhao4|Vui lòng xuất trình hộ chiếu.
我是来旅游的。|wo3 shi4 lai2 lv3 you2 de5|Tôi đến để du lịch.
我订了一个房间。|wo3 ding4 le5 yi2 ge4 fang2 jian1|Tôi đã đặt một phòng.
房间里有无线网吗？|fang2 jian1 li3 you3 wu2 xian4 wang3 ma5|Trong phòng có wifi không?
无线网密码是多少？|wu2 xian4 wang3 mi4 ma3 shi4 duo1 shao5|Mật khẩu wifi là gì?
几点吃早饭？|ji3 dian3 chi1 zao3 fan4|Mấy giờ ăn sáng?
可以帮我们拍张照片吗？|ke3 yi3 bang1 wo3 men5 pai1 zhang1 zhao4 pian4 ma5|Chụp giúp chúng tôi một tấm ảnh được không?
这里真美！|zhe4 li3 zhen1 mei3|Ở đây đẹp quá!
洗手间在哪里？|xi3 shou3 jian1 zai4 na3 li3|Nhà vệ sinh ở đâu?
我迷路了。|wo3 mi2 lu4 le5|Mình bị lạc đường rồi.
你能帮帮我吗？|ni3 neng2 bang1 bang5 wo3 ma5|Bạn giúp mình được không?
离这里远吗？|li2 zhe4 li3 yuan3 ma5|Cách đây có xa không?
我们的飞机几点起飞？|wo3 men5 de5 fei1 ji1 ji3 dian3 qi3 fei1|Máy bay của chúng ta mấy giờ cất cánh?
我的行李不见了。|wo3 de5 xing2 li5 bu2 jian4 le5|Hành lý của tôi bị mất rồi.
我想去长城。|wo3 xiang3 qu4 chang2 cheng2|Mình muốn đi Vạn Lý Trường Thành.
北京是中国的首都。|bei3 jing1 shi4 zhong1 guo2 de5 shou3 du1|Bắc Kinh là thủ đô của Trung Quốc.
河内是越南的首都。|he2 nei4 shi4 yue4 nan2 de5 shou3 du1|Hà Nội là thủ đô của Việt Nam.
我买了一些纪念品。|wo3 mai3 le5 yi4 xie1 ji4 nian4 pin3|Mình đã mua vài món quà lưu niệm.
旅途愉快！|lv3 tu2 yu2 kuai4|Chúc chuyến đi vui vẻ!`},

{id:'tech',lv:4,n:'Điện thoại & công nghệ',e:'📱',
w:`手机|shou3 ji1|điện thoại|📱
电脑|dian4 nao3|máy tính|💻
打电话|da3 dian4 hua4|gọi điện|☎️
视频|shi4 pin2|video|🎬
上网|shang4 wang3|lên mạng|🌐
照相机|zhao4 xiang4 ji1|máy ảnh|📸
人工智能|ren2 gong1 zhi4 neng2|trí tuệ nhân tạo|🧠
游戏|you2 xi4|trò chơi|🕹️
信息|xin4 xi1|tin nhắn|💬
密码|mi4 ma3|mật khẩu|🔐`,
s:`喂，你好！|wei2 ni3 hao3|A lô, xin chào!
请问，小红在家吗？|qing3 wen4 xiao3 hong2 zai4 jia1 ma5|Xin hỏi, Tiểu Hồng có nhà không ạ?
请稍等。|qing3 shao1 deng3|Vui lòng đợi một lát.
她不在家。|ta1 bu2 zai4 jia1|Bạn ấy không có nhà.
我等一下再打给你。|wo3 deng3 yi2 xia4 zai4 da3 gei3 ni3|Lát nữa mình gọi lại cho bạn.
我听不清楚。|wo3 ting1 bu5 qing1 chu5|Mình nghe không rõ.
你的声音很小。|ni3 de5 sheng1 yin1 hen3 xiao3|Giọng bạn nhỏ quá.
我们视频聊天吧。|wo3 men5 shi4 pin2 liao2 tian1 ba5|Chúng mình gọi video nhé.
手机没电了。|shou3 ji1 mei2 dian4 le5|Điện thoại hết pin rồi.
我可以用电脑吗？|wo3 ke3 yi3 yong4 dian4 nao3 ma5|Con dùng máy tính được không ạ?
每天只玩半个小时游戏。|mei3 tian1 zhi3 wan2 ban4 ge4 xiao3 shi2 you2 xi4|Mỗi ngày chỉ chơi game nửa tiếng.
我在网上学中文。|wo3 zai4 wang3 shang4 xue2 zhong1 wen2|Mình học tiếng Trung trên mạng.
人工智能可以帮我们学习。|ren2 gong1 zhi4 neng2 ke3 yi3 bang1 wo3 men5 xue2 xi2|Trí tuệ nhân tạo có thể giúp chúng ta học.
不要告诉别人你的密码。|bu2 yao4 gao4 su5 bie2 ren2 ni3 de5 mi4 ma3|Đừng nói mật khẩu cho người khác.
给我发个信息吧。|gei3 wo3 fa1 ge5 xin4 xi1 ba5|Nhắn tin cho mình nhé.
我会用电脑画画。|wo3 hui4 yong4 dian4 nao3 hua4 hua4|Mình biết vẽ tranh bằng máy tính.
机器人会说话。|ji1 qi4 ren2 hui4 shuo1 hua4|Rô bốt biết nói chuyện.`},

{id:'think',lv:4,n:'Bày tỏ ý kiến & kể chuyện',e:'💭',
w:`觉得|jue2 de5|cảm thấy|🤔
因为|yin1 wei4|bởi vì|💡
所以|suo3 yi3|cho nên|👉
但是|dan4 shi4|nhưng|🔄
如果|ru2 guo3|nếu|❓
一定|yi2 ding4|nhất định|✅
可能|ke3 neng2|có lẽ|🤷
应该|ying1 gai1|nên|☝️
已经|yi3 jing1|đã|⏳
故事|gu4 shi5|câu chuyện|📕`,
s:`我觉得这个很有意思。|wo3 jue2 de5 zhe4 ge5 hen3 you3 yi4 si5|Mình thấy cái này rất thú vị.
你觉得怎么样？|ni3 jue2 de5 zen3 me5 yang4|Bạn thấy thế nào?
我同意你的看法。|wo3 tong2 yi4 ni3 de5 kan4 fa3|Mình đồng ý với ý kiến của bạn.
我不太同意。|wo3 bu2 tai4 tong2 yi4|Mình không đồng ý lắm.
因为下雨，所以我们不去公园。|yin1 wei4 xia4 yu3 suo3 yi3 wo3 men5 bu2 qu4 gong1 yuan2|Vì trời mưa nên chúng mình không đi công viên.
如果明天天气好，我们就去爬山。|ru2 guo3 ming2 tian1 tian1 qi4 hao3 wo3 men5 jiu4 qu4 pa2 shan1|Nếu mai trời đẹp, chúng mình sẽ đi leo núi.
虽然很难，但是我不放弃。|sui1 ran2 hen3 nan2 dan4 shi4 wo3 bu2 fang4 qi4|Tuy rất khó nhưng mình không bỏ cuộc.
我一定会成功的！|wo3 yi2 ding4 hui4 cheng2 gong1 de5|Mình nhất định sẽ thành công!
你应该早点睡觉。|ni3 ying1 gai1 zao3 dian3 shui4 jiao4|Bạn nên đi ngủ sớm.
我已经做完了。|wo3 yi3 jing1 zuo4 wan2 le5|Mình đã làm xong rồi.
他可能不来了。|ta1 ke3 neng2 bu4 lai2 le5|Có lẽ bạn ấy không đến nữa.
你能给我讲个故事吗？|ni3 neng2 gei3 wo3 jiang3 ge5 gu4 shi5 ma5|Bạn kể cho mình một câu chuyện được không?
从前，有一只小兔子。|cong2 qian2 you3 yi4 zhi1 xiao3 tu4 zi5|Ngày xửa ngày xưa, có một chú thỏ con.
后来，它找到了好朋友。|hou4 lai2 ta1 zhao3 dao4 le5 hao3 peng2 you5|Sau đó, nó tìm được một người bạn tốt.
最后，大家都很开心。|zui4 hou4 da4 jia1 dou1 hen3 kai1 xin1|Cuối cùng, mọi người đều rất vui.
我越来越喜欢中文了。|wo3 yue4 lai2 yue4 xi3 huan5 zhong1 wen2 le5|Mình ngày càng thích tiếng Trung.
学习要每天坚持。|xue2 xi2 yao4 mei3 tian1 jian1 chi2|Học tập phải kiên trì mỗi ngày.
只要努力，就能做到。|zhi3 yao4 nu3 li4 jiu4 neng2 zuo4 dao4|Chỉ cần cố gắng là làm được.
我希望将来去中国留学。|wo3 xi1 wang4 jiang1 lai2 qu4 zhong1 guo2 liu2 xue2|Mình hy vọng sau này đi du học Trung Quốc.
你说得对。|ni3 shuo1 de5 dui4|Bạn nói đúng.`}
];

/* ===================== HỘI THOẠI ===================== */
const RAW_DIALOGS=[
{id:'meet',e:'🤝',n:'Làm quen bạn mới',lv:1,sp:{A:['小明','👦',1.35],B:['小美','👧',1.55]},
l:`A|你好！我叫小明。你叫什么名字？|ni3 hao3 wo3 jiao4 xiao3 ming2 ni3 jiao4 shen2 me5 ming2 zi5|Xin chào! Mình tên là Tiểu Minh. Bạn tên là gì?
B|你好！我叫小美。|ni3 hao3 wo3 jiao4 xiao3 mei3|Chào bạn! Mình tên là Tiểu Mỹ.
A|你几岁？|ni3 ji3 sui4|Bạn mấy tuổi?
B|我八岁。你呢？|wo3 ba1 sui4 ni3 ne5|Mình tám tuổi. Còn bạn?
A|我也八岁。你是哪国人？|wo3 ye3 ba1 sui4 ni3 shi4 na3 guo2 ren2|Mình cũng tám tuổi. Bạn là người nước nào?
B|我是越南人。|wo3 shi4 yue4 nan2 ren2|Mình là người Việt Nam.
A|很高兴认识你！|hen3 gao1 xing4 ren4 shi5 ni3|Rất vui được làm quen với bạn!
B|我也很高兴认识你！|wo3 ye3 hen3 gao1 xing4 ren4 shi5 ni3|Mình cũng rất vui được làm quen với bạn!`},
{id:'morning',e:'🌅',n:'Buổi sáng ở nhà',lv:1,sp:{A:['妈妈','👩',1.05],B:['小美','👧',1.55]},
l:`A|小美，起床了！|xiao3 mei3 qi3 chuang2 le5|Tiểu Mỹ ơi, dậy thôi con!
B|妈妈，现在几点？|ma1 ma5 xian4 zai4 ji3 dian3|Mẹ ơi, bây giờ mấy giờ rồi ạ?
A|七点了，快去刷牙洗脸。|qi1 dian3 le5 kuai4 qu4 shua1 ya2 xi3 lian3|Bảy giờ rồi, mau đi đánh răng rửa mặt.
B|早饭吃什么？|zao3 fan4 chi1 shen2 me5|Bữa sáng ăn gì ạ?
A|面包、鸡蛋和牛奶。|mian4 bao1 ji1 dan4 he2 niu2 nai3|Bánh mì, trứng và sữa.
B|我吃饱了。妈妈，我去上学了！|wo3 chi1 bao3 le5 ma1 ma5 wo3 qu4 shang4 xue2 le5|Con ăn no rồi. Mẹ ơi, con đi học đây!
A|路上小心，再见！|lu4 shang5 xiao3 xin1 zai4 jian4|Đi đường cẩn thận nhé, tạm biệt!`},
{id:'class',e:'🏫',n:'Trong lớp học',lv:2,sp:{A:['老师','👩‍🏫',1.1],B:['小美','👧',1.55],C:['同学们','🧒🧒',1.4]},
l:`A|同学们好！|tong2 xue2 men5 hao3|Chào các em!
C|老师好！|lao3 shi1 hao3|Chúng em chào cô ạ!
A|今天我们学习数字。|jin1 tian1 wo3 men5 xue2 xi2 shu4 zi4|Hôm nay chúng ta học về số.
B|老师，我有一个问题。|lao3 shi1 wo3 you3 yi2 ge4 wen4 ti2|Thưa cô, em có một câu hỏi.
A|请说。|qing3 shuo1|Em nói đi.
B|“七”怎么写？|qi1 zen3 me5 xie3|Chữ “bảy” viết thế nào ạ?
A|我写给你看。|wo3 xie3 gei3 ni3 kan4|Cô viết cho em xem nhé.
B|谢谢老师！|xie4 xie5 lao3 shi1|Em cảm ơn cô ạ!`},
{id:'play',e:'🛝',n:'Chơi ở công viên',lv:2,sp:{A:['小明','👦',1.35],B:['小美','👧',1.55]},
l:`A|我们一起玩吧！|wo3 men5 yi4 qi3 wan2 ba5|Chúng mình cùng chơi nhé!
B|好啊！玩什么？|hao3 a5 wan2 shen2 me5|Được thôi! Chơi gì đây?
A|我们玩捉迷藏吧。你来找我。|wo3 men5 wan2 zhuo1 mi2 cang2 ba5 ni3 lai2 zhao3 wo3|Mình chơi trốn tìm nhé. Bạn đi tìm mình.
B|好，我数到十。一、二、三……|hao3 wo3 shu3 dao4 shi2 yi1 er4 san1|Được, mình đếm đến mười. Một, hai, ba…
B|我找到你了！|wo3 zhao3 dao4 ni3 le5|Mình tìm thấy bạn rồi!
A|你真厉害！轮到我了。|ni3 zhen1 li4 hai5 lun2 dao4 wo3 le5|Bạn giỏi thật! Đến lượt mình.
B|累了吗？我们去喝水吧。|lei4 le5 ma5 wo3 men5 qu4 he1 shui3 ba5|Mệt chưa? Chúng mình đi uống nước nhé.`},
{id:'birthday',e:'🎂',n:'Tiệc sinh nhật',lv:2,sp:{A:['小明','👦',1.35],B:['小美','👧',1.55],C:['妈妈','👩',1.05]},
l:`A|小美，祝你生日快乐！这是给你的礼物。|xiao3 mei3 zhu4 ni3 sheng1 ri4 kuai4 le4 zhe4 shi4 gei3 ni3 de5 li3 wu4|Tiểu Mỹ, chúc bạn sinh nhật vui vẻ! Đây là quà cho bạn.
B|哇，谢谢你！我可以打开吗？|wa1 xie4 xie5 ni3 wo3 ke3 yi3 da3 kai1 ma5|Oa, cảm ơn bạn! Mình mở ra được không?
A|当然可以！|dang1 ran2 ke3 yi3|Tất nhiên là được!
B|是一个熊猫娃娃！我太喜欢了！|shi4 yi2 ge4 xiong2 mao1 wa2 wa5 wo3 tai4 xi3 huan5 le5|Là một con gấu trúc bông! Mình thích quá!
C|孩子们，来吃蛋糕吧！|hai2 zi5 men5 lai2 chi1 dan4 gao1 ba5|Các con ơi, lại ăn bánh kem nào!
A|快许个愿，吹蜡烛！|kuai4 xu3 ge5 yuan4 chui1 la4 zhu2|Mau ước một điều rồi thổi nến đi!
B|我希望大家都开心！|wo3 xi1 wang4 da4 jia1 dou1 kai1 xin1|Mình ước mọi người đều vui vẻ!`},
{id:'resto',e:'🍜',n:'Đi ăn nhà hàng',lv:3,sp:{A:['服务员','🤵',1.0],B:['爸爸','👨',0.85],C:['小明','👦',1.35]},
l:`A|欢迎光临！几位？|huan1 ying2 guang1 lin2 ji3 wei4|Hoan nghênh quý khách! Mấy người ạ?
B|两位。|liang3 wei4|Hai người.
A|这是菜单。|zhe4 shi4 cai4 dan1|Đây là thực đơn ạ.
B|我要一碗牛肉面。小明，你吃什么？|wo3 yao4 yi4 wan3 niu2 rou4 mian4 xiao3 ming2 ni3 chi1 shen2 me5|Tôi muốn một bát mì bò. Tiểu Minh, con ăn gì?
C|我想吃饺子，还要一杯果汁。|wo3 xiang3 chi1 jiao3 zi5 hai2 yao4 yi4 bei1 guo3 zhi1|Con muốn ăn sủi cảo, thêm một cốc nước ép nữa.
A|好的，请稍等。|hao3 de5 qing3 shao1 deng3|Vâng, xin chờ một lát.
B|服务员，买单！|fu2 wu4 yuan2 mai3 dan1|Phục vụ ơi, tính tiền!
A|一共八十块。|yi2 gong4 ba1 shi2 kuai4|Tổng cộng tám mươi tệ ạ.`},
{id:'clothes',e:'🛍️',n:'Mua quần áo',lv:3,sp:{A:['售货员','👩‍💼',1.15],B:['妈妈','👩',1.0]},
l:`A|你好，你要买什么？|ni3 hao3 ni3 yao4 mai3 shen2 me5|Xin chào, chị muốn mua gì ạ?
B|我想买一件衣服。|wo3 xiang3 mai3 yi2 jian4 yi1 fu5|Tôi muốn mua một chiếc áo.
A|你喜欢什么颜色？|ni3 xi3 huan5 shen2 me5 yan2 se4|Chị thích màu gì ạ?
B|我喜欢蓝色。这件多少钱？|wo3 xi3 huan5 lan2 se4 zhe4 jian4 duo1 shao5 qian2|Tôi thích màu xanh. Chiếc này bao nhiêu tiền?
A|两百块。|liang3 bai3 kuai4|Hai trăm tệ ạ.
B|太贵了，可以便宜一点吗？|tai4 gui4 le5 ke3 yi3 pian2 yi5 yi4 dian3 ma5|Đắt quá, rẻ hơn một chút được không?
A|好吧，一百八十块。|hao3 ba5 yi4 bai3 ba1 shi2 kuai4|Thôi được, một trăm tám mươi tệ.
B|好，我买了。|hao3 wo3 mai3 le5|Được, tôi mua.`},
{id:'fruitshop',e:'🍉',n:'Mua trái cây',lv:3,sp:{A:['老板','🧑‍🌾',0.95],B:['小美','👧',1.55]},
l:`A|要买什么水果？|yao4 mai3 shen2 me5 shui3 guo3|Cháu muốn mua quả gì?
B|西瓜多少钱一斤？|xi1 gua1 duo1 shao5 qian2 yi4 jin1|Dưa hấu bao nhiêu tiền một cân ạ?
A|三块钱一斤。|san1 kuai4 qian2 yi4 jin1|Ba tệ một cân.
B|甜不甜？|tian2 bu5 tian2|Có ngọt không ạ?
A|很甜！你尝尝。|hen3 tian2 ni3 chang2 chang5|Ngọt lắm! Cháu nếm thử đi.
B|真好吃！我要一个西瓜，还有一串葡萄。|zhen1 hao3 chi1 wo3 yao4 yi2 ge4 xi1 gua1 hai2 you3 yi2 chuan4 pu2 tao5|Ngon thật! Cháu lấy một quả dưa hấu và một chùm nho.
A|一共二十五块。|yi2 gong4 er4 shi2 wu3 kuai4|Tổng cộng hai mươi lăm tệ.
B|给你钱，谢谢！|gei3 ni3 qian2 xie4 xie5|Gửi bác tiền, cảm ơn bác!`},
{id:'way',e:'🗺️',n:'Hỏi đường',lv:3,sp:{A:['小美','👧',1.55],B:['警察','👮',0.9]},
l:`A|叔叔，请问，图书馆在哪里？|shu1 shu5 qing3 wen4 tu2 shu1 guan3 zai4 na3 li3|Chú ơi, cho cháu hỏi thư viện ở đâu ạ?
B|一直往前走，然后往右拐。|yi4 zhi2 wang3 qian2 zou3 ran2 hou4 wang3 you4 guai3|Cứ đi thẳng, sau đó rẽ phải.
A|远吗？|yuan3 ma5|Có xa không ạ?
B|不远，走路五分钟。|bu4 yuan3 zou3 lu4 wu3 fen1 zhong1|Không xa, đi bộ năm phút.
A|谢谢叔叔！|xie4 xie5 shu1 shu5|Cháu cảm ơn chú!
B|不客气，过马路要小心！|bu2 ke4 qi5 guo4 ma3 lu4 yao4 xiao3 xin1|Không có gì, qua đường cẩn thận nhé!`},
{id:'weatherplan',e:'☀️',n:'Hẹn đi chơi',lv:3,sp:{A:['小明','👦',1.35],B:['小美','👧',1.55]},
l:`A|今天天气怎么样？|jin1 tian1 tian1 qi4 zen3 me5 yang4|Hôm nay thời tiết thế nào?
B|今天是晴天，不太热。|jin1 tian1 shi4 qing2 tian1 bu2 tai4 re4|Hôm nay trời nắng, không nóng lắm.
A|明天呢？|ming2 tian1 ne5|Còn ngày mai?
B|明天会下雨。|ming2 tian1 hui4 xia4 yu3|Ngày mai sẽ mưa.
A|那我们今天去公园吧！|na4 wo3 men5 jin1 tian1 qu4 gong1 yuan2 ba5|Vậy hôm nay chúng mình đi công viên nhé!
B|好主意！我带风筝。|hao3 zhu3 yi5 wo3 dai4 feng1 zheng5|Ý hay đó! Mình mang diều.
A|我带水和水果。|wo3 dai4 shui3 he2 shui3 guo3|Mình mang nước và hoa quả.`},
{id:'doctor',e:'🏥',n:'Đi khám bác sĩ',lv:4,sp:{A:['医生','🧑‍⚕️',0.95],B:['小明','👦',1.35],C:['妈妈','👩',1.05]},
l:`A|你哪里不舒服？|ni3 na3 li3 bu4 shu1 fu5|Cháu thấy khó chịu ở đâu?
B|我头疼，还咳嗽。|wo3 tou2 teng2 hai2 ke2 sou5|Cháu đau đầu, còn bị ho nữa.
A|发烧吗？我看看。|fa1 shao1 ma5 wo3 kan4 kan5|Có sốt không? Để bác xem nào.
C|昨天晚上有点发烧。|zuo2 tian1 wan3 shang5 you3 dian3 fa1 shao1|Tối qua cháu hơi sốt ạ.
A|你感冒了。吃点药，多喝水。|ni3 gan3 mao4 le5 chi1 dian3 yao4 duo1 he1 shui3|Cháu bị cảm rồi. Uống chút thuốc, uống nhiều nước nhé.
B|要打针吗？|yao4 da3 zhen1 ma5|Có phải tiêm không ạ?
A|不用打针。多休息就好了。|bu2 yong4 da3 zhen1 duo1 xiu1 xi5 jiu4 hao3 le5|Không cần tiêm. Nghỉ ngơi nhiều là khỏi.
B|太好了！谢谢医生！|tai4 hao3 le5 xie4 xie5 yi1 sheng1|Tuyệt quá! Cháu cảm ơn bác sĩ!`},
{id:'phone',e:'📞',n:'Gọi điện cho bà',lv:4,sp:{A:['小美','👧',1.55],B:['奶奶','👵',0.95]},
l:`A|喂，奶奶，您好！|wei2 nai3 nai5 nin2 hao3|A lô, bà ơi, cháu chào bà!
B|小美，你好！你在做什么？|xiao3 mei3 ni3 hao3 ni3 zai4 zuo4 shen2 me5|Tiểu Mỹ à! Cháu đang làm gì đấy?
A|我在学中文。|wo3 zai4 xue2 zhong1 wen2|Cháu đang học tiếng Trung ạ.
B|真棒！学中文难不难？|zhen1 bang4 xue2 zhong1 wen2 nan2 bu5 nan2|Giỏi quá! Học tiếng Trung có khó không?
A|有点难，但是很有意思。|you3 dian3 nan2 dan4 shi4 hen3 you3 yi4 si5|Hơi khó ạ, nhưng rất thú vị.
B|周末来奶奶家吃饭吧。|zhou1 mo4 lai2 nai3 nai5 jia1 chi1 fan4 ba5|Cuối tuần đến nhà bà ăn cơm nhé.
A|好的！奶奶，我想您！|hao3 de5 nai3 nai5 wo3 xiang3 nin2|Vâng ạ! Bà ơi, cháu nhớ bà!
B|奶奶也想你。再见！|nai3 nai5 ye3 xiang3 ni3 zai4 jian4|Bà cũng nhớ cháu. Tạm biệt nhé!`},
{id:'hotel',e:'🏨',n:'Nhận phòng khách sạn',lv:4,sp:{A:['前台','💁',1.15],B:['爸爸','👨',0.85]},
l:`A|您好，欢迎光临！|nin2 hao3 huan1 ying2 guang1 lin2|Xin chào, hoan nghênh quý khách!
B|你好，我订了一个房间。|ni3 hao3 wo3 ding4 le5 yi2 ge4 fang2 jian1|Chào bạn, tôi đã đặt một phòng.
A|请给我您的护照。|qing3 gei3 wo3 nin2 de5 hu4 zhao4|Xin cho tôi xem hộ chiếu của anh.
B|给你。早饭几点开始？|gei3 ni3 zao3 fan4 ji3 dian3 kai1 shi3|Đây. Bữa sáng bắt đầu lúc mấy giờ?
A|早上七点到十点。|zao3 shang5 qi1 dian3 dao4 shi2 dian3|Từ bảy giờ đến mười giờ sáng.
B|房间里有无线网吗？|fang2 jian1 li3 you3 wu2 xian4 wang3 ma5|Trong phòng có wifi không?
A|有，密码在这里。这是您的房卡。|you3 mi4 ma3 zai4 zhe4 li3 zhe4 shi4 nin2 de5 fang2 ka3|Có ạ, mật khẩu ở đây. Đây là thẻ phòng của anh.
B|谢谢！|xie4 xie5|Cảm ơn!`},
{id:'dream',e:'🚀',n:'Ước mơ của em',lv:4,sp:{A:['老师','👩‍🏫',1.1],B:['小明','👦',1.35],C:['小美','👧',1.55]},
l:`A|你们长大想做什么？|ni3 men5 zhang3 da4 xiang3 zuo4 shen2 me5|Lớn lên các em muốn làm gì?
B|我想当宇航员，去太空看星星。|wo3 xiang3 dang1 yu3 hang2 yuan2 qu4 tai4 kong1 kan4 xing1 xing5|Em muốn làm phi hành gia, bay vào vũ trụ ngắm sao.
C|我想当科学家，做机器人。|wo3 xiang3 dang1 ke1 xue2 jia1 zuo4 ji1 qi4 ren2|Em muốn làm nhà khoa học, chế tạo rô bốt.
A|为什么？|wei4 shen2 me5|Tại sao vậy?
C|因为机器人可以帮助很多人。|yin1 wei4 ji1 qi4 ren2 ke3 yi3 bang1 zhu4 hen3 duo1 ren2|Vì rô bốt có thể giúp đỡ nhiều người.
A|你们的梦想真棒！要好好学习。|ni3 men5 de5 meng4 xiang3 zhen1 bang4 yao4 hao3 hao3 xue2 xi2|Ước mơ của các em thật tuyệt! Phải học thật chăm nhé.
B|我们一定会努力的！|wo3 men5 yi2 ding4 hui4 nu3 li4 de5|Chúng em nhất định sẽ cố gắng!`}
];

/* ===================== XÂY DỰNG DỮ LIỆU ===================== */
const TOPICS=[],TOPIC={},ALLW=[],ALL=[],DIALOGS=[];
RAW_TOPICS.forEach(t=>{
  const o={id:t.id,lv:t.lv,n:t.n,e:t.e,words:[],sents:[]};
  t.w.trim().split('\n').forEach(l=>{const [hz,py,vi,e]=l.trim().split('|');const w={hz,py,vi,e,t:t.id,lv:t.lv};o.words.push(w);ALLW.push(w)});
  t.s.trim().split('\n').forEach(l=>{const [hz,py,vi]=l.trim().split('|');const s={hz,py,vi,cat:t.id,lv:t.lv};o.sents.push(s);ALL.push(s)});
  TOPICS.push(o);TOPIC[t.id]=o;
});
RAW_DIALOGS.forEach(d=>{
  const o={id:d.id,e:d.e,n:d.n,lv:d.lv,sp:d.sp,lines:d.l.trim().split('\n').map(l=>{const [sp,hz,py,vi]=l.trim().split('|');return{sp,hz,py,vi}})};
  DIALOGS.push(o);o.lines.forEach(x=>ALL.push({hz:x.hz,py:x.py,vi:x.vi,cat:'dlg',lv:d.lv}));
});
const CURATED_COUNT=ALL.length;

/* ---- Câu luyện tập theo mẫu (ghép từ mẫu ngữ pháp thông dụng) ---- */
const GCATS={g_this:'Mẫu: Đây là… / Kia là…',g_like:'Mẫu: Thích / Không thích',g_eat:'Mẫu: Ăn & uống',g_go:'Mẫu: Đi đâu, đi bằng gì',g_count:'Mẫu: Đếm số lượng',g_math:'Mẫu: Toán bằng tiếng Trung',g_time:'Mẫu: Giờ, thứ, tuổi',g_act:'Mẫu: Hoạt động',g_color:'Mẫu: Màu của đồ vật',g_fam:'Mẫu: Gia đình & bạn bè',g_famcount:'Mẫu: Ai có bao nhiêu…',g_famcolor:'Mẫu: Đồ của ai, màu gì',g_famtrans:'Mẫu: Ai đi đâu bằng gì'};
(function gen(){
  const W=s=>s.split(';').map(x=>x.split('|'));
  const GA=W('猫|mao1|con mèo;狗|gou3|con chó;兔子|tu4 zi5|con thỏ;鸟|niao3|con chim;熊猫|xiong2 mao1|con gấu trúc;猴子|hou2 zi5|con khỉ;老虎|lao3 hu3|con hổ;鸡|ji1|con gà;狮子|shi1 zi5|con sư tử;鸭子|ya1 zi5|con vịt;羊|yang2|con cừu').map(a=>[...a,'只','zhi1']);
  const GT=W('苹果|ping2 guo3|quả táo|个|ge4;西瓜|xi1 gua1|quả dưa hấu|个|ge4;橙子|cheng2 zi5|quả cam|个|ge4;芒果|mang2 guo3|quả xoài|个|ge4;桃子|tao2 zi5|quả đào|个|ge4;梨|li2|quả lê|个|ge4;气球|qi4 qiu2|quả bóng bay|个|ge4;娃娃|wa2 wa5|con búp bê|个|ge4;机器人|ji1 qi4 ren2|con rô bốt|个|ge4;书包|shu1 bao1|cái cặp sách|个|ge4;蛋糕|dan4 gao1|cái bánh kem|个|ge4;鸡蛋|ji1 dan4|quả trứng|个|ge4;朋友|peng2 you5|người bạn|个|ge4;书|shu1|quyển sách|本|ben3;铅笔|qian1 bi3|cây bút chì|支|zhi1;香蕉|xiang1 jiao1|quả chuối|根|gen1');
  const GN=[...GA,...GT];
  const GF=W('米饭|mi3 fan4|cơm;面条|mian4 tiao2|mì;面包|mian4 bao1|bánh mì;鸡蛋|ji1 dan4|trứng;饺子|jiao3 zi5|sủi cảo;蛋糕|dan4 gao1|bánh kem;冰淇淋|bing1 qi2 lin2|kem;苹果|ping2 guo3|táo;香蕉|xiang1 jiao1|chuối;西瓜|xi1 gua1|dưa hấu;葡萄|pu2 tao5|nho;草莓|cao3 mei2|dâu tây;芒果|mang2 guo3|xoài;桃子|tao2 zi5|đào;包子|bao1 zi5|bánh bao;月饼|yue4 bing3|bánh trung thu');
  const GD=W('水|shui3|nước;牛奶|niu2 nai3|sữa;果汁|guo3 zhi1|nước ép;茶|cha2|trà;可乐|ke3 le4|cô-la;豆浆|dou4 jiang1|sữa đậu nành;酸奶|suan1 nai3|sữa chua');
  const GP=W('学校|xue2 xiao4|trường học;公园|gong1 yuan2|công viên;超市|chao1 shi4|siêu thị;医院|yi1 yuan4|bệnh viện;动物园|dong4 wu4 yuan2|sở thú;图书馆|tu2 shu1 guan3|thư viện;商店|shang1 dian4|cửa hàng;机场|ji1 chang3|sân bay;朋友家|peng2 you5 jia1|nhà bạn;游乐园|you2 le4 yuan2|khu vui chơi;海边|hai3 bian1|bờ biển;北京|bei3 jing1|Bắc Kinh;河内|he2 nei4|Hà Nội');
  const GLOC=GP.slice(0,11),GFAR=GP.slice(10);
  const GTR=W('坐公共汽车|zuo4 gong1 gong4 qi4 che1|xe buýt;坐出租车|zuo4 chu1 zu1 che1|taxi;坐地铁|zuo4 di4 tie3|tàu điện ngầm;骑自行车|qi2 zi4 xing2 che1|xe đạp;骑摩托车|qi2 mo2 tuo1 che1|xe máy');
  const GTRF=W('坐火车|zuo4 huo3 che1|tàu hỏa;坐飞机|zuo4 fei1 ji1|máy bay');
  const GACT=W('唱歌|chang4 ge1|hát;跳舞|tiao4 wu3|nhảy múa;画画|hua4 hua4|vẽ tranh;看书|kan4 shu1|đọc sách;游泳|you2 yong3|bơi;踢足球|ti1 zu2 qiu2|đá bóng;弹钢琴|tan2 gang1 qin2|chơi đàn piano;跑步|pao3 bu4|chạy bộ;写字|xie3 zi4|viết chữ;做作业|zuo4 zuo4 ye4|làm bài tập;玩游戏|wan2 you2 xi4|chơi trò chơi;学中文|xue2 zhong1 wen2|học tiếng Trung;打篮球|da3 lan2 qiu2|chơi bóng rổ');
  const GPER=W('爸爸|ba4 ba5|bố;妈妈|ma1 ma5|mẹ;哥哥|ge1 ge5|anh trai;姐姐|jie3 jie5|chị gái;弟弟|di4 di5|em trai;妹妹|mei4 mei5|em gái;爷爷|ye2 ye5|ông;奶奶|nai3 nai5|bà;老师|lao3 shi1|cô giáo;小明|xiao3 ming2|Tiểu Minh');
  const GCOL=W('红色|hong2 se4|đỏ;黄色|huang2 se4|vàng;蓝色|lan2 se4|xanh dương;绿色|lv4 se4|xanh lá;白色|bai2 se4|trắng;黑色|hei1 se4|đen;粉色|fen3 se4|hồng;紫色|zi3 se4|tím;橙色|cheng2 se4|cam');
  const GTH=W('书包|shu1 bao1|cặp sách;衣服|yi1 fu5|áo;帽子|mao4 zi5|mũ;鞋子|xie2 zi5|giày;气球|qi4 qiu2|bóng bay;自行车|zi4 xing2 che1|xe đạp;铅笔|qian1 bi3|bút chì;杯子|bei1 zi5|cốc');
  const NUMS=W('一|yi1;二|er4;三|san1;四|si4;五|wu3;六|liu4;七|qi1;八|ba1;九|jiu3;十|shi2');
  const VN=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười'];
  const numZ=n=>n===0?['零','ling2']:n<=10?NUMS[n-1]:n<20?['十'+NUMS[n-11][0],'shi2 '+NUMS[n-11][1]]:['二十','er4 shi2'];
  const vnN=n=>n<=10?VN[n]:n<20?'mười '+(n===15?'lăm':VN[n-10]):'hai mươi';
  const N=n=>[...numZ(n),vnN(n)];
  const NM=(n,mh,mp)=>{let z;if(n===1)z=['一'+mh,(/4$/.test(mp)?'yi2 ':'yi4 ')+mp];else if(n===2)z=['两'+mh,'liang3 '+mp];else{const q=numZ(n);z=[q[0]+mh,q[1]+' '+mp]}return [...z,vnN(n)]};
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const out={};Object.keys(GCATS).forEach(k=>out[k]=[]);
  function mk(cat,hzT,pyT,viT,args){
    let hz=hzT,py=pyT,vi=viT;
    args.forEach((a,i)=>{hz=hz.split('{'+i+'}').join(a[0]);py=py.split('{'+i+'}').join(a[1]);vi=vi.split('{'+i+'}').join(a[2])});
    out[cat].push({hz,py:py.replace(/\s+/g,' ').trim(),vi:cap(vi),cat,lv:0});
  }
  GN.forEach(n=>{mk('g_this','这是{0}{1}。','zhe4 shi4 {0} {1}','Đây là {0} {1}.',[NM(1,n[3],n[4]),n]);mk('g_this','那是{0}吗？','na4 shi4 {0} ma5','Kia là {0} phải không?',[n])});
  [...GA,...GF,...GD].forEach(n=>{mk('g_like','我喜欢{0}。','wo3 xi3 huan5 {0}','Mình thích {0}.',[n]);mk('g_like','我不喜欢{0}。','wo3 bu4 xi3 huan5 {0}','Mình không thích {0}.',[n]);mk('g_like','你喜欢{0}吗？','ni3 xi3 huan5 {0} ma5','Bạn có thích {0} không?',[n])});
  GF.forEach(f=>{mk('g_eat','我想吃{0}。','wo3 xiang3 chi1 {0}','Mình muốn ăn {0}.',[f]);mk('g_eat','我不想吃{0}。','wo3 bu4 xiang3 chi1 {0}','Mình không muốn ăn {0}.',[f]);mk('g_eat','你想吃{0}吗？','ni3 xiang3 chi1 {0} ma5','Bạn có muốn ăn {0} không?',[f]);mk('g_eat','我爱吃{0}。','wo3 ai4 chi1 {0}','Mình rất thích ăn {0}.',[f])});
  GD.forEach(d=>{mk('g_eat','我想喝{0}。','wo3 xiang3 he1 {0}','Mình muốn uống {0}.',[d]);mk('g_eat','请给我一杯{0}。','qing3 gei3 wo3 yi4 bei1 {0}','Cho mình một cốc {0}.',[d]);mk('g_eat','你想喝{0}吗？','ni3 xiang3 he1 {0} ma5','Bạn có muốn uống {0} không?',[d])});
  GP.forEach(p=>{mk('g_go','我想去{0}。','wo3 xiang3 qu4 {0}','Mình muốn đi {0}.',[p]);mk('g_go','我们去{0}吧！','wo3 men5 qu4 {0} ba5','Chúng mình đi {0} nhé!',[p]);mk('g_go','{0}在哪里？','{0} zai4 na3 li3','{0} ở đâu?',[p]);mk('g_go','明天我去{0}。','ming2 tian1 wo3 qu4 {0}','Ngày mai mình đi {0}.',[p]);mk('g_go','你去{0}吗？','ni3 qu4 {0} ma5','Bạn có đi {0} không?',[p])});
  GTR.forEach(t=>GLOC.forEach(p=>mk('g_go','我{0}去{1}。','wo3 {0} qu4 {1}','Mình đi {0} đến {1}.',[t,p])));
  GTRF.forEach(t=>GFAR.forEach(p=>mk('g_go','我{0}去{1}。','wo3 {0} qu4 {1}','Mình đi {0} đến {1}.',[t,p])));
  GN.forEach(n=>{for(let k=1;k<=10;k++)mk('g_count','我有{0}{1}。','wo3 you3 {0} {1}','Mình có {0} {1}.',[NM(k,n[3],n[4]),n])});
  GA.forEach(a=>{for(let k=1;k<=10;k++)mk('g_count','我看见了{0}{1}。','wo3 kan4 jian4 le5 {0} {1}','Mình nhìn thấy {0} {1}.',[NM(k,'只','zhi1'),a])});
  for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)mk('g_math','{0}加{1}等于{2}。','{0} jia1 {1} deng3 yu2 {2}','{0} cộng {1} bằng {2}.',[N(a),N(b),N(a+b)]);
  for(let a=2;a<=10;a++)for(let b=1;b<a;b++)mk('g_math','{0}减{1}等于{2}。','{0} jian3 {1} deng3 yu2 {2}','{0} trừ {1} bằng {2}.',[N(a),N(b),N(a-b)]);
  for(let h=1;h<=12;h++){mk('g_time','现在{0}。','xian4 zai4 {0}','Bây giờ là {0} giờ.',[NM(h,'点','dian3')]);mk('g_time','现在{0}半。','xian4 zai4 {0} ban4','Bây giờ là {0} giờ rưỡi.',[NM(h,'点','dian3')])}
  const WD=W('一|yi1|thứ hai;二|er4|thứ ba;三|san1|thứ tư;四|si4|thứ năm;五|wu3|thứ sáu;六|liu4|thứ bảy;天|tian1|chủ nhật');
  WD.forEach(d=>{mk('g_time','今天星期{0}。','jin1 tian1 xing1 qi1 {0}','Hôm nay là {0}.',[d]);mk('g_time','明天星期{0}。','ming2 tian1 xing1 qi1 {0}','Ngày mai là {0}.',[d])});
  for(let n=1;n<=15;n++)mk('g_time','我今年{0}。','wo3 jin1 nian2 {0}','Năm nay mình {0} tuổi.',[NM(n,'岁','sui4')]);
  GACT.forEach(a=>{mk('g_act','我会{0}。','wo3 hui4 {0}','Mình biết {0}.',[a]);mk('g_act','我在{0}。','wo3 zai4 {0}','Mình đang {0}.',[a]);mk('g_act','我喜欢{0}。','wo3 xi3 huan5 {0}','Mình thích {0}.',[a]);mk('g_act','我们一起{0}吧！','wo3 men5 yi4 qi3 {0} ba5','Chúng mình cùng {0} nhé!',[a]);mk('g_act','你会{0}吗？','ni3 hui4 {0} ma5','Bạn có biết {0} không?',[a]);mk('g_act','我每天{0}。','wo3 mei3 tian1 {0}','Mỗi ngày mình đều {0}.',[a])});
  GTH.forEach(t=>GCOL.forEach(c=>mk('g_color','我的{0}是{1}的。','wo3 de5 {0} shi4 {1} de5','{0} của mình màu {1}.',[t,c])));
  GPER.forEach(p=>{GACT.forEach(a=>mk('g_fam','我和{0}一起{1}。','wo3 he2 {0} yi4 qi3 {1}','Mình {1} cùng {0}.',[p,a]))});
  GPER.forEach(p=>{GF.forEach(f=>mk('g_fam','{0}喜欢吃{1}。','{0} xi3 huan5 chi1 {1}','{0} thích ăn {1}.',[p,f]))});
  GPER.forEach(p=>{GP.forEach(pl=>mk('g_fam','{0}去{1}了。','{0} qu4 {1} le5','{0} đã đi {1} rồi.',[p,pl]))});
  GPER.forEach(p=>{GACT.forEach(a=>mk('g_fam','{0}会{1}。','{0} hui4 {1}','{0} biết {1}.',[p,a]))});
  GPER.forEach(p=>{GACT.forEach(a=>mk('g_fam','{0}在{1}。','{0} zai4 {1}','{0} đang {1}.',[p,a]))});
  GPER.forEach(p=>{GP.forEach(pl=>mk('g_fam','{0}在{1}。','{0} zai4 {1}','{0} đang ở {1}.',[p,pl]))});
  GPER.forEach(p=>GN.forEach(n=>{for(let k=1;k<=5;k++)mk('g_famcount','{0}有{1}{2}。','{0} you3 {1} {2}','{0} có {1} {2}.',[p,NM(k,n[3],n[4]),n])}));
  GPER.forEach(p=>GTH.forEach(t=>GCOL.forEach(c=>mk('g_famcolor','{0}的{1}是{2}的。','{0} de5 {1} shi4 {2} de5','{1} của {0} màu {2}.',[p,t,c]))));
  GPER.forEach(p=>{GTR.forEach(t=>GLOC.forEach(pl=>mk('g_famtrans','{0}{1}去{2}。','{0} {1} qu4 {2}','{0} đi {1} đến {2}.',[p,t,pl])))});
  // gộp theo thứ tự ưu tiên rồi cắt đúng 5000 câu
  const need=5000-ALL.length;const order=Object.keys(GCATS);
  // phân bổ: lấy đủ các nhóm nhỏ trước, các nhóm lớn được chia đều theo vòng
  const pools=order.map(k=>out[k]);let picked=[];const idx=pools.map(()=>0);
  let active=true;while(picked.length<need&&active){active=false;for(let i=0;i<pools.length&&picked.length<need;i++){
    const take=i<9?pools[i].length:6; // nhóm 0-8 lấy hết ngay vòng đầu
    for(let t=0;t<take&&idx[i]<pools[i].length&&picked.length<need;t++){picked.push(pools[i][idx[i]++]);active=true}}}
  order.forEach(k=>picked.filter(s=>s.cat===k).forEach(s=>ALL.push(s)));
})();
ALL.forEach((s,i)=>s.k=i);

/* ---- tiện ích ngôn ngữ ---- */
const CHARMAP={};ALLW.forEach(w=>{const ps=lineParts(w.hz,w.py).filter(x=>x.c);ps.forEach(x=>{if(!CHARMAP[x.c])CHARMAP[x.c]={s:x.s,t:x.t,w}})});
const POLY=new Set('了的得着长行好乐发重觉便还为只教种都没少数地干看系号场处车子头么上下里个们一不'.split(''));
const TONECHARS=Object.keys(CHARMAP).filter(c=>!POLY.has(c)&&CHARMAP[c].t>=1&&CHARMAP[c].t<=4);
const EXTRA='我们 你们 他们 什么 喜欢 一起 这个 那个 哪里 怎么 怎么样 可以 不要 没有 一个 一只 很多 多少 几点 现在 已经 因为 所以 但是 如果 小狗 小猫 小鸟 好吃 好玩 朋友 好朋友 每天 天气 中文 学习 上学 吃饭 喝水 为什么 高兴 认识 名字 快乐 漂亮 公园 动物园 东西 衣服 颜色 水果 请问 不客气 晚上好 叔叔 工作 身体 努力 希望 大家 知道 告诉 一点 有点 一下 喜欢吃 越南人 中国人 电话 号码 作业 问题 操场 美术 足球 篮球 一定 机场 起飞 首都 北京 河内 早饭 牛肉面 辣椒 好看 别的 超市 手机 雨伞 晴天 春天 夏天 秋天 冬天 季节 白云 森林 胡萝卜 动物 大海 天空'.split(' ');
const WORDSET=new Set([...ALLW.map(w=>w.hz),...EXTRA]);
function chunkSent(hz,py){
  const ps=lineParts(hz,py).filter(x=>x.c);const out=[];let i=0;
  while(i<ps.length){let L=1;for(let l=Math.min(4,ps.length-i);l>=2;l--){if(WORDSET.has(ps.slice(i,i+l).map(x=>x.c).join(''))){L=l;break}}
    const seg=ps.slice(i,i+L);out.push({hz:seg.map(x=>x.c).join(''),py:seg.map(x=>markSyl(x.s,x.t)).join('')});i+=L}
  return out;
}
if(typeof module!=='undefined')module.exports={ALL,ALLW,TOPICS,DIALOGS,CURATED_COUNT,GCATS,lineParts,pyText,vnText,vnSyl,sylls,PUNCT,chunkSent,TONECHARS,CHARMAP};
