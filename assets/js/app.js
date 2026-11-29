{
/* ================= tiện ích ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DATA=window.HND_DATA||{tickers:[],exchanges:[],brokers:[]};
/* Cấu hình liên hệ của HanaDollars: điền email / số Zalo để khách gửi đăng ký nhanh */
const CFG=Object.assign({email:'',zalo:'',web:'https://hanadola.com',secret:'HND|stock|2026|v1',adminHash:'2chdmpmz9ja'},window.HND_CONFIG||{});
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let tmT;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tmT);tmT=setTimeout(()=>t.classList.remove('on'),2600)};
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast(ok||'Đã sao chép')}catch(e){toast('Trình duyệt chặn sao chép – hãy bôi đen và nhấn Ctrl/Cmd+C')}};
function num(v){if(v==null)return null;if(typeof v==='number')return isFinite(v)?v:null;let s=String(v).trim().replace(/\s|%|đ/g,'');if(!s||/^[-–—]$/.test(s))return null;const neg=/^\(.*\)$/.test(s)||/^[-–]/.test(s);s=s.replace(/[()+\-–]/g,'');if(!/^[\d.,]+$/.test(s))return null;const lc=s.lastIndexOf(','),ld=s.lastIndexOf('.');
 if(lc>-1&&ld>-1){const dec=lc>ld?',':'.';s=s.split(dec===','?'.':',').join('').replace(dec,'.')}
 else if(lc>-1||ld>-1){const p=s.split(lc>-1?',':'.');s=(p.length>2||p[p.length-1].length===3)?p.join(''):p.join('.')}
 const x=parseFloat(s);return isFinite(x)?(neg?-x:x):null}
const nf=(v,d=0)=>v==null||!isFinite(v)?'—':v.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const pc=(v,d=1)=>v==null||!isFinite(v)?'—':nf(v*100,d)+'%';
const vnd=v=>v==null||!isFinite(v)?'—':nf(Math.round(v/100)*100)+' đ';
const sgn=v=>v==null?'':(v>=0?'+':'');
const dv=(a,b)=>a==null||b==null||b===0?null:a/b;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sc=(v,lo,hi)=>v==null||!isFinite(v)?null:clamp((v-lo)/(hi-lo)*100,0,100);
const wav=a=>{let s=0,w=0;a.forEach(([v,k])=>{if(v!=null&&isFinite(v)){s+=v*k;w+=k}});return w?s/w:null};
const cagr=(a,b,n)=>a>0&&b>0&&n>0?(b/a)**(1/n)-1:null;
const avg=a=>{const b=a.filter(x=>x!=null&&isFinite(x));return b.length?b.reduce((s,x)=>s+x,0)/b.length:null};
const median=a=>{const b=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);if(!b.length)return null;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ');
const TK=Object.fromEntries(DATA.tickers.map(t=>[t[0],t]));

/* gắn nhãn cột cho bảng dạng thẻ trên điện thoại */
const labelStack=()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}};
new MutationObserver(labelStack).observe(document.body,{childList:true,subtree:true});labelStack();
/* ================= mô hình dữ liệu ================= */
const F=[
 {g:'Kết quả kinh doanh',k:'rev',l:'Doanh thu thuần'},{k:'gp',l:'Lợi nhuận gộp'},{k:'interest',l:'Chi phí lãi vay'},{k:'pbt',l:'Lợi nhuận trước thuế'},{k:'ni',l:'LNST cổ đông công ty mẹ'},
 {g:'Cân đối kế toán',k:'ta',l:'Tổng tài sản'},{k:'ca',l:'Tài sản ngắn hạn'},{k:'cash',l:'Tiền & đầu tư ngắn hạn'},{k:'ar',l:'Phải thu ngắn hạn'},{k:'inv',l:'Hàng tồn kho'},{k:'cl',l:'Nợ ngắn hạn'},{k:'tl',l:'Tổng nợ phải trả'},{k:'debt',l:'Vay nợ tài chính (ngắn + dài hạn)'},{k:'eq',l:'Vốn chủ sở hữu'},{k:'re',l:'LNST chưa phân phối'},
 {g:'Lưu chuyển tiền tệ & cổ phiếu',k:'cfo',l:'Dòng tiền thuần HĐKD'},{k:'capex',l:'Chi đầu tư TSCĐ (capex)'},{k:'div',l:'Cổ tức tiền mặt đã trả'},{k:'shares',l:'Số CP lưu hành (triệu)'}];
const AL=[
 ['capex',['tien chi de mua sam','tien chi mua sam','mua sam, xay dung tai san co dinh','mua sam tscd','capex'],[]],
 ['div',['co tuc, loi nhuan da tra','co tuc da tra','tra co tuc','dividends paid'],['duoc chia','thu lai','thu co tuc']],
 ['cfo',['luu chuyen tien thuan tu hoat dong kinh doanh','luu chuyen tien te thuan tu hoat dong kinh doanh','tien thuan tu hoat dong kinh doanh','dong tien thuan hdkd','dong tien hdkd','cfo','operating activities'],[]],
 ['re',['loi nhuan sau thue chua phan phoi','chua phan phoi','retained'],[]],
 ['interest',['chi phi lai vay','interest expense'],['tien lai vay','da tra']],
 ['pbt',['tong loi nhuan ke toan truoc thue','loi nhuan truoc thue','lntt','profit before tax'],[]],
 ['ni',['loi nhuan sau thue cua co dong cua cong ty me','loi nhuan sau thue cua co dong cong ty me','co dong cua cong ty me','co dong cong ty me','lnst cong ty me','loi nhuan sau thue thu nhap doanh nghiep','loi nhuan sau thue','lnst','net income','net profit'],['khong kiem soat','chua phan phoi','thieu so']],
 ['gp',['loi nhuan gop','ln gop','gross profit'],[]],
 ['rev',['doanh thu thuan ve ban hang','doanh thu thuan','net revenue','doanh thu ban hang va cung cap dich vu','doanh thu','revenue'],['tai chinh','khac','giam tru','chua thuc hien','nhan truoc']],
 ['ca',['tai san ngan han','current assets'],['khac']],
 ['cl',['no ngan han','no phai tra ngan han','current liabilities'],['khac']],
 ['tl',['tong no phai tra','no phai tra','total liabilities'],['khac','ngan han','dai han']],
 ['ta',['tong cong tai san','tong tai san','total assets'],[]],
 ['cash',['tien va cac khoan tuong duong tien','tien va tuong duong tien','dau tu tai chinh ngan han','cash and cash equivalents'],['dau ky','cuoi ky','luu chuyen','anh huong']],
 ['ar',['cac khoan phai thu ngan han','phai thu ngan han','short-term receivables'],['khac','du phong','kho doi']],
 ['inv',['hang ton kho','inventories'],['du phong']],
 ['debt',['vay va no thue tai chinh ngan han','vay va no thue tai chinh dai han','vay ngan han','vay dai han','short-term borrowings','long-term borrowings'],['tien thu','tien chi','tien tra','chi phi']],
 ['cap',['von gop cua chu so huu','von dau tu cua chu so huu','von co phan','charter capital'],[]],
 ['eq',['von chu so huu','vcsh','owners equity','total equity'],['von gop','dau tu cua chu so huu','ty suat']],
 ['shares',['so luong co phieu dang luu hanh','so co phieu luu hanh','so cp luu hanh','klcp','shares outstanding'],[]]];
const SUMK={debt:1,cash:1},FLOWK={cfo:1,capex:1,div:1};
const blankD=()=>Object.fromEntries(F.map(f=>[f.k,['','','','','']]));
const blankS=()=>{const y=new Date().getFullYear()-1;return{info:{ticker:'',name:'',ind:'',ex:'',price:'',pe:'',pb:'',r:'13',g:'',tg:'3',mos:'20'},years:[0,1,2,3,4].map(i=>String(y-4+i)),d:blankD(),peers:[{},{},{},{}]}};
const SAMPLE={info:{ticker:'DEMO',name:'CTCP HanaDollars Demo',ind:'Hàng tiêu dùng',ex:'HOSE',price:'33500',pe:'',pb:'',r:'13',g:'',tg:'3',mos:'20'},years:['2021','2022','2023','2024','2025'],d:{
 rev:[4200,4850,5300,6100,7050],gp:[1050,1260,1330,1620,1900],interest:[60,72,85,78,70],pbt:[520,640,610,790,960],ni:[415,510,488,632,768],
 ta:[5200,5900,6400,7100,7900],ca:[2900,3300,3550,3950,4400],cash:[650,720,680,900,1150],ar:[900,1020,1150,1200,1300],inv:[1100,1250,1400,1500,1580],cl:[1800,2000,2150,2300,2450],tl:[2600,2900,3100,3300,3500],debt:[1100,1250,1350,1300,1250],eq:[2600,3000,3300,3800,4400],re:[700,900,1000,1250,1600],
 cfo:[380,560,420,750,880],capex:[300,280,350,320,300],div:[120,150,150,180,200],shares:[200,200,200,220,220]},
 peers:[{t:'DEMO-A',pe:'14.5',pb:'2.6',roe:'17.2',nm:'9.8',g:'12',de:'0.45'},{t:'DEMO-B',pe:'9.8',pb:'1.2',roe:'11.5',nm:'6.1',g:'4',de:'1.30'},{t:'DEMO-C',pe:'12.2',pb:'1.9',roe:'15.0',nm:'8.4',g:'9',de:'0.70'},{}]};
const clone=o=>JSON.parse(JSON.stringify(o));
const fixS=s=>{if(!s||!s.d||!s.info)return null;F.forEach(f=>{if(!Array.isArray(s.d[f.k]))s.d[f.k]=['','','','',''];s.d[f.k]=s.d[f.k].slice(0,5).map(v=>v==null?'':String(v));while(s.d[f.k].length<5)s.d[f.k].push('')});if(!Array.isArray(s.peers))s.peers=[];while(s.peers.length<4)s.peers.push({});s.info=Object.assign(blankS().info,s.info);s.years=(s.years||[]).map(String).slice(0,5);while(s.years.length<5)s.years.unshift(String((+s.years[0]||2025)-1));return s};
const KEY='hnd-tool-v2';
let T=fixS(ls.get(KEY))||fixS(clone(SAMPLE));
const saveT=()=>ls.set(KEY,T);

/* ================= phân tích ================= */
function analyze(S){
 const D={};F.forEach(f=>D[f.k]=S.d[f.k].map(num));
 const peers=(S.peers||[]).filter(p=>p&&p.t).map(p=>({t:p.t,pe:num(p.pe),pb:num(p.pb),roe:num(p.roe)!=null?num(p.roe)/100:null,nm:num(p.nm)!=null?num(p.nm)/100:null,g:num(p.g)!=null?num(p.g)/100:null,de:num(p.de)}));
 const peM=median(peers.map(p=>p.pe>0?p.pe:null)),pbM=median(peers.map(p=>p.pb>0?p.pb:null));
 const I={price:num(S.info.price),pe:num(S.info.pe)??peM,pb:num(S.info.pb)??pbM,peSrc:num(S.info.pe)!=null?'nhập tay':peM!=null?'trung vị đối thủ':'',pbSrc:num(S.info.pb)!=null?'nhập tay':pbM!=null?'trung vị đối thủ':'',r:(num(S.info.r)??13)/100,tg:(num(S.info.tg)??3)/100,g:num(S.info.g),mos:(num(S.info.mos)??20)/100};
 const idx=[0,1,2,3,4].filter(i=>D.rev[i]!=null&&D.ni[i]!=null);
 if(!idx.length)return{ok:false,I};
 const R=idx.map((i,j)=>{const p=j?idx[j-1]:null,v=k=>D[k][i],pv=k=>p==null?null:D[k][p];
  const av=k=>v(k)==null?null:(pv(k)==null?v(k):(v(k)+pv(k))/2);const sh=v('shares');
  const o={y:S.years[i],rev:v('rev'),gp:v('gp'),ni:v('ni'),pbt:v('pbt'),interest:v('interest'),ta:v('ta'),ca:v('ca'),cl:v('cl'),tl:v('tl'),eq:v('eq'),re:v('re'),debt:v('debt'),cash:v('cash'),cfo:v('cfo'),div:v('div'),shares:sh,inv:v('inv'),ar:v('ar')};
  o.gm=dv(o.gp,o.rev);o.nm=dv(o.ni,o.rev);o.roe=dv(o.ni,av('eq'));o.roa=dv(o.ni,av('ta'));o.de=dv(o.debt,o.eq);o.lev=dv(o.tl,o.eq);
  o.cr=dv(o.ca,o.cl);o.qr=o.ca!=null&&o.inv!=null?dv(o.ca-o.inv,o.cl):null;o.icr=o.interest?dv((o.pbt??0)+Math.abs(o.interest),Math.abs(o.interest)):null;
  o.cfoni=o.ni>0?dv(o.cfo,o.ni):null;o.fcf=o.cfo!=null&&v('capex')!=null?o.cfo-Math.abs(v('capex')):null;o.at=dv(o.rev,av('ta'));
  o.eps=sh?o.ni*1000/sh:null;o.bvps=sh&&o.eq!=null?o.eq*1000/sh:null;o.dso=o.ar!=null&&o.rev?o.ar/o.rev*365:null;
  o.dio=o.inv!=null&&o.gp!=null&&o.rev-o.gp>0?o.inv/(o.rev-o.gp)*365:null;o.ndebt=o.debt!=null&&o.cash!=null?o.debt-o.cash:null;
  o.revG=pv('rev')>0?o.rev/pv('rev')-1:null;o.niG=pv('ni')>0?o.ni/pv('ni')-1:null;o.dta=dv(o.debt,o.ta);o.payout=o.div!=null&&o.ni>0?Math.abs(o.div)/o.ni:null;return o});
 const L=R[R.length-1],P=R.length>1?R[R.length-2]:null,F0=R[0];
 const span=(num(L.y)&&num(F0.y)&&num(L.y)>num(F0.y))?num(L.y)-num(F0.y):R.length-1;
 const revC=cagr(F0.rev,L.rev,span),niC=cagr(F0.ni,L.ni,span);
 const ups=R.slice(1).filter(r=>r.niG!=null),cons=ups.length?ups.filter(r=>r.niG>0).length/ups.length*100:null;
 const pio=[['LNST dương (ROA > 0)',L.roa!=null?L.roa>0:null],['Dòng tiền HĐKD dương',L.cfo!=null?L.cfo>0:null],['ROA cải thiện so với năm trước',P&&L.roa!=null&&P.roa!=null?L.roa>P.roa:null],['Dòng tiền HĐKD lớn hơn LNST',L.cfo!=null?L.cfo>L.ni:null],['Tỷ lệ vay nợ/tổng tài sản giảm',P&&L.dta!=null&&P.dta!=null?L.dta<=P.dta:null],['Hệ số thanh toán hiện hành tăng',P&&L.cr!=null&&P.cr!=null?L.cr>P.cr:null],['Không phát hành thêm cổ phiếu',P&&L.shares!=null&&P.shares!=null?L.shares<=P.shares:null],['Biên lợi nhuận gộp tăng',P&&L.gm!=null&&P.gm!=null?L.gm>P.gm:null],['Vòng quay tài sản tăng',P&&L.at!=null&&P.at!=null?L.at>P.at:null]];
 const pAv=pio.filter(x=>x[1]!=null),pS=pAv.filter(x=>x[1]).length;
 let z=null;if(L.ta&&L.tl&&L.ca!=null&&L.cl!=null&&L.re!=null&&L.eq!=null&&L.pbt!=null)z=6.56*(L.ca-L.cl)/L.ta+3.26*L.re/L.ta+6.72*(L.pbt+Math.abs(L.interest||0))/L.ta+1.05*L.eq/L.tl;
 const eps=L.eps,bv=L.bvps,sh=L.shares;
 const gUsed=I.g!=null?I.g/100:(niC!=null?clamp(niC*.8,0,.18):.06);
 const fc=R.slice(-3).map(r=>r.fcf).filter(x=>x!=null),fcfB=fc.length?avg(fc):null;
 let dcf=null;if(fcfB>0&&sh&&I.r>I.tg){let pv=0,f=fcfB;for(let t=1;t<=5;t++){f*=1+gUsed;pv+=f/(1+I.r)**t}pv+=f*(1+I.tg)/(I.r-I.tg)/(1+I.r)**5;dcf=pv*1000/sh}
 const M=[{n:'P/E so sánh ngành',a:`EPS ${nf(eps)} đ × P/E ${nf(I.pe,1)}${I.peSrc?' ('+I.peSrc+')':''}`,v:eps>0&&I.pe?eps*I.pe:null,w:.3},
  {n:'Chiết khấu dòng tiền (DCF)',a:`FCF bình quân ${nf(fcfB)} tỷ, tăng ${pc(gUsed)}/năm trong 5 năm, lợi suất kỳ vọng ${pc(I.r)}, tăng trưởng dài hạn ${pc(I.tg)}`,v:dcf,w:.3},
  {n:'P/B so sánh ngành',a:`BVPS ${nf(bv)} đ × P/B ${nf(I.pb,2)}${I.pbSrc?' ('+I.pbSrc+')':''}`,v:bv>0&&I.pb?bv*I.pb:null,w:.2},
  {n:'Công thức Graham',a:'√(22,5 × EPS × BVPS)',v:eps>0&&bv>0?Math.sqrt(22.5*eps*bv):null,w:.2}];
 const fv=wav(M.map(m=>[m.v,m.w]));const up=fv&&I.price?fv/I.price-1:null;
 const peNow=eps>0&&I.price?I.price/eps:null,pbNow=bv>0&&I.price?I.price/bv:null,peg=peNow&&niC>0?peNow/(niC*100):null,dy=L.div!=null&&sh&&I.price?Math.abs(L.div)*1000/sh/I.price:null;
 const cfoAvg=avg(R.slice(-3).map(r=>r.cfoni)),fcfPos=fc.length?fc.filter(x=>x>0).length/fc.length*100:null;
 const SC=[
  {n:'Tăng trưởng',v:wav([[sc(revC,-.05,.25),1],[sc(niC,-.05,.25),1.2],[cons,.8]]),d:`Doanh thu ${pc(revC)}/năm · LNST ${pc(niC)}/năm (CAGR ${span} năm)`},
  {n:'Khả năng sinh lời',v:wav([[sc(L.roe,.05,.25),.5],[sc(L.nm,0,.2),.25],[sc(L.roa,.02,.12),.25]]),d:`ROE ${pc(L.roe)} · ROA ${pc(L.roa)} · Biên ròng ${pc(L.nm)}`},
  {n:'Sức khỏe tài chính',v:wav([[sc(L.de,2,0),.3],[sc(L.cr,.8,2),.2],[L.icr==null?(L.interest?null:100):sc(L.icr,1.5,10),.2],[sc(z,1.1,3.6),.3]]),d:`Vay/VCSH ${nf(L.de,2)} · Thanh toán hiện hành ${nf(L.cr,2)} · Z'' ${nf(z,2)}`},
  {n:'Dòng tiền & chất lượng LN',v:wav([[sc(cfoAvg,0,1.2),.6],[fcfPos,.4]]),d:`Dòng tiền HĐKD/LNST ${nf(cfoAvg,2)} lần · FCF dương ${fc.filter(x=>x>0).length}/${fc.length} năm`},
  {n:'Định giá',v:sc(up,-.3,.4),d:up==null?'Cần giá hiện tại và P/E, P/B ngành':`Giá trị hợp lý ${vnd(fv)} · ${sgn(up)}${pc(up)} so với giá`}];
 const total=wav(SC.map((s,i)=>[s.v,[.2,.25,.2,.15,.2][i]]));
 // so sánh đối thủ
 const self={t:(S.info.ticker||'Mã phân tích').toUpperCase(),pe:peNow,pb:pbNow,roe:L.roe,nm:L.nm,g:L.niG,de:L.de,self:1};
 const PM=[['pe','P/E',-1,1],['pb','P/B',-1,2],['roe','ROE',1,'%'],['nm','Biên LN ròng',1,'%'],['g','Tăng trưởng LNST',1,'%'],['de','Vay/VCSH',-1,2]];
 let beat=0,cmp=0;PM.forEach(([k,,dir])=>{const m=median(peers.map(p=>k==='pe'||k==='pb'?(p[k]>0?p[k]:null):p[k]));const s=self[k];if(m!=null&&s!=null&&!((k==='pe'||k==='pb')&&s<=0)){cmp++;if(dir>0?s>m:s<m)beat++}});
 return{ok:true,I,R,L,P,revC,niC,span,pio,pS,pN:pAv.length,z,M,fv,up,peNow,pbNow,peg,dy,eps,bv,gUsed,fcfB,cfoAvg,SC,total,peers,self,PM,beat,cmp}}

const rating=s=>s==null?['—','#9fb']:s>=80?['Xuất sắc','#3ddc84']:s>=65?['Tốt','#9be15d']:s>=50?['Trung bình','#f5d34a']:s>=35?['Yếu','#ffb14a']:['Rủi ro cao','#ff6f59'];
function recOf(A){const s=A.total,u=A.up,m=A.I.mos;
 if(u==null)return s>=65?['THEO DÕI ĐỂ MUA','#9be15d','Doanh nghiệp chất lượng tốt; cần giá hiện tại và bội số ngành để biết giá đã hấp dẫn chưa.']:s>=50?['THEO DÕI','#f5d34a','Chất lượng trung bình; cần định giá trước khi quyết định.']:['TRÁNH','#ff6f59','Nền tảng tài chính yếu.'];
 if(s>=65&&u>=m)return['MUA','#3ddc84','Doanh nghiệp chất lượng tốt và giá đang chiết khấu đủ biên an toàn.'];
 if(s>=65&&u>=0)return['TÍCH LŨY','#9be15d','Chất lượng tốt, giá quanh vùng hợp lý: mua dần, ưu tiên các nhịp điều chỉnh.'];
 if(s>=65)return['CHỜ GIÁ TỐT','#f5d34a','Doanh nghiệp tốt nhưng giá đã phản ánh kỳ vọng: đưa vào danh sách theo dõi.'];
 if(s>=50&&u>=m)return['MUA THĂM DÒ','#9be15d','Chất lượng trung bình nhưng giá rẻ: chỉ giải ngân tỷ trọng nhỏ.'];
 if(s>=50)return['NẮM GIỮ / THEO DÕI','#f5d34a','Chất lượng trung bình, giá không đủ rẻ: chưa nên mua mới.'];
 if(s>=35)return['HẠN CHẾ','#ffb14a','Nhiều điểm yếu tài chính; chỉ phù hợp khi có câu chuyện chuyển mình rõ ràng.'];
 return['TRÁNH','#ff6f59','Rủi ro tài chính cao, không phù hợp đầu tư dài hạn.']}
function insights(A){const S1=[],W1=[],L=A.L,P=A.P,I=A.I;
 const push=(c,a,t)=>{if(c===1)S1.push([a,t]);else if(c===-1)W1.push([a,t])};
 if(A.revC!=null)push(A.revC>=.12?1:A.revC<0?-1:0,3,`Doanh thu ${A.revC>=0?'tăng':'giảm'} bình quân <mark>${pc(Math.abs(A.revC))}/năm</mark>.`);
 if(A.niC!=null)push(A.niC>=.12?1:A.niC<0?-1:0,4,`LNST ${A.niC>=0?'tăng':'giảm'} bình quân <mark>${pc(Math.abs(A.niC))}/năm</mark>.`);
 if(L.roe!=null)push(L.roe>=.15?1:L.roe<.1?-1:0,5,`ROE <mark>${pc(L.roe)}</mark> – ${L.roe>=.15?'sử dụng vốn cổ đông hiệu quả':'hiệu quả sử dụng vốn thấp'}.`);
 if(L.de!=null)push(L.de<=.6?1:L.de>1.5?-1:0,4,`Vay nợ/VCSH <mark>${nf(L.de,2)} lần</mark> – ${L.de<=.6?'đòn bẩy an toàn':'đòn bẩy cao, nhạy với lãi suất'}.`);
 if(L.cr!=null)push(L.cr>=1.5?1:L.cr<1?-1:0,2,`Thanh toán hiện hành <mark>${nf(L.cr,2)}</mark> – ${L.cr>=1.5?'thanh khoản ngắn hạn tốt':'tài sản ngắn hạn không đủ trả nợ ngắn hạn'}.`);
 if(L.icr!=null&&L.icr<3)push(-1,5,`Lợi nhuận chỉ gấp <mark>${nf(L.icr,1)} lần</mark> chi phí lãi vay.`);
 if(A.cfoAvg!=null)push(A.cfoAvg>=.9?1:A.cfoAvg<.6?-1:0,4,A.cfoAvg>=.9?`Lợi nhuận chuyển hóa tốt thành tiền: dòng tiền HĐKD ≈ <mark>${nf(A.cfoAvg,2)} lần</mark> LNST.`:`Lợi nhuận chưa đi kèm dòng tiền: dòng tiền HĐKD chỉ <mark>${nf(A.cfoAvg,2)} lần</mark> LNST.`);
 if(P&&L.gm!=null&&P.gm!=null&&Math.abs(L.gm-P.gm)>=.01)push(L.gm>P.gm?1:-1,2,`Biên gộp ${L.gm>P.gm?'mở rộng':'thu hẹp'}: ${pc(P.gm)} → <mark>${pc(L.gm)}</mark>.`);
 if(P&&L.dso!=null&&P.dso!=null&&L.dso>P.dso*1.2)push(-1,3,`Số ngày phải thu tăng từ ${nf(P.dso)} lên <mark>${nf(L.dso)} ngày</mark>.`);
 if(P&&L.dio!=null&&P.dio!=null&&L.dio>P.dio*1.2)push(-1,3,`Tồn kho quay chậm hơn: ${nf(P.dio)} → <mark>${nf(L.dio)} ngày</mark>.`);
 if(P&&L.shares>P.shares*1.02)push(-1,2,`Số cổ phiếu tăng <mark>${pc(L.shares/P.shares-1)}</mark>, cổ đông hiện hữu bị pha loãng.`);
 if(A.pN>=6)push(A.pS>=7?1:A.pS<=3?-1:0,3,`Piotroski F-Score <mark>${A.pS}/${A.pN}</mark> – ${A.pS>=7?'nền tảng đang cải thiện toàn diện':'nhiều chỉ tiêu đang xấu đi'}.`);
 if(A.z!=null&&A.z<=1.1)push(-1,6,`Z''-Score <mark>${nf(A.z,2)}</mark> nằm trong vùng rủi ro tài chính.`);
 if(A.dy!=null&&A.dy>=.04)push(1,2,`Tỷ suất cổ tức tiền mặt <mark>${pc(A.dy)}</mark>.`);
 if(A.up!=null)push(A.up>=I.mos?1:A.up<-.1?-1:0,6,A.up>=0?`Giá đang thấp hơn giá trị hợp lý <mark>${pc(A.up)}</mark>.`:`Giá đang cao hơn giá trị hợp lý <mark>${pc(-A.up)}</mark>, dư địa tăng hạn chế.`);
 if(A.peg!=null&&A.peg<1)push(1,3,`PEG <mark>${nf(A.peg,2)}</mark> < 1: P/E thấp so với tốc độ tăng trưởng.`);
 if(A.cmp>=3)push(A.beat/A.cmp>=.6?1:A.beat/A.cmp<=.34?-1:0,4,`Vượt trung vị đối thủ ở <mark>${A.beat}/${A.cmp} chỉ tiêu</mark>.`);
 S1.sort((a,b)=>b[0]-a[0]);W1.sort((a,b)=>b[0]-a[0]);return{S:S1.map(x=>x[1]),W:W1.map(x=>x[1])}}

/* ================= vẽ báo cáo ================= */
function gaugeSVG(s,lbl){const P=(v,R)=>{const t=Math.PI*(1-v/100);return[120+R*Math.cos(t),124-R*Math.sin(t)]};const arc=(a,b)=>{const[x1,y1]=P(a,96),[x2,y2]=P(b,96);return`M${x1.toFixed(1)} ${y1.toFixed(1)} A96 96 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`};
 let h=[[0,35,'#ff6f59'],[35,50,'#ffb14a'],[50,65,'#f5d34a'],[65,80,'#9be15d'],[80,100,'#3ddc84']].map(([a,b,c])=>`<path d="${arc(a+.6,b-.6)}" stroke="${c}" stroke-width="18" fill="none"/>`).join('');
 if(s!=null)h+=`<line class="needle" x1="120" y1="124" x2="42" y2="124" stroke="#fff" stroke-width="4" stroke-linecap="round" style="transform:rotate(${(s*1.8).toFixed(1)}deg)"/>`;
 return`<svg viewBox="0 0 240 172" role="img" aria-label="${esc(lbl||'Điểm sức khỏe doanh nghiệp')}">${h}<circle cx="120" cy="124" r="8" fill="#fff"/><text x="120" y="162" text-anchor="middle" fill="#fff" font-family="Be Vietnam Pro" font-weight="800" font-size="30">${s==null?'—':Math.round(s)+'/100'}</text><text x="18" y="146" fill="#b9d6cb" font-size="11">0</text><text x="214" y="146" fill="#b9d6cb" font-size="11">100</text><text x="120" y="16" text-anchor="middle" fill="#e6f5c8" font-size="12">Điểm sức khỏe doanh nghiệp</text></svg>`}
const vText=A=>A.up==null?'Chưa định giá':A.up>=A.I.mos?'Rẻ – có biên an toàn':A.up>=0?'Dưới giá trị hợp lý':A.up>=-.1?'Hợp lý':'Đắt so với giá trị';
const pinPos=A=>A.up==null?50:clamp(50-A.up/.6*100,3,97);
const RT=[
 ['Tăng trưởng doanh thu',r=>pc(r.revG),r=>r.revG==null?'':r.revG>=.15?'g':r.revG<0?'r':''],
 ['Tăng trưởng LNST',r=>pc(r.niG),r=>r.niG==null?'':r.niG>=.15?'g':r.niG<0?'r':''],
 ['Biên lợi nhuận gộp',r=>pc(r.gm),()=>''],
 ['Biên lợi nhuận ròng',r=>pc(r.nm),r=>r.nm==null?'':r.nm>=.15?'g':r.nm<.03?'r':''],
 ['ROE',r=>pc(r.roe),r=>r.roe==null?'':r.roe>=.15?'g':r.roe<.1?'r':''],
 ['ROA',r=>pc(r.roa),r=>r.roa==null?'':r.roa>=.08?'g':r.roa<.03?'r':''],
 ['EPS (đồng)',r=>nf(r.eps),()=>''],['Giá trị sổ sách/CP (đồng)',r=>nf(r.bvps),()=>''],
 ['Vay nợ/VCSH',r=>nf(r.de,2),r=>r.de==null?'':r.de<=.5?'g':r.de>1.5?'r':''],
 ['Nợ phải trả/VCSH',r=>nf(r.lev,2),r=>r.lev!=null&&r.lev>2.5?'r':''],
 ['Vay ròng (tỷ)',r=>nf(r.ndebt),r=>r.ndebt!=null&&r.ndebt<0?'g':''],
 ['Thanh toán hiện hành',r=>nf(r.cr,2),r=>r.cr==null?'':r.cr>=1.5?'g':r.cr<1?'r':''],
 ['Thanh toán nhanh',r=>nf(r.qr,2),r=>r.qr==null?'':r.qr>=1?'g':r.qr<.5?'r':''],
 ['Khả năng trả lãi vay (lần)',r=>nf(r.icr,1),r=>r.icr==null?'':r.icr>=8?'g':r.icr<3?'r':''],
 ['Vòng quay tài sản',r=>nf(r.at,2),()=>''],['Số ngày phải thu',r=>nf(r.dso),()=>''],['Số ngày tồn kho',r=>nf(r.dio),()=>''],
 ['Dòng tiền HĐKD/LNST',r=>nf(r.cfoni,2),r=>r.cfoni==null?'':r.cfoni>=1?'g':r.cfoni<.6?'r':''],
 ['Dòng tiền tự do (tỷ)',r=>nf(r.fcf),r=>r.fcf==null?'':r.fcf>0?'g':'r'],
 ['Tỷ lệ chi trả cổ tức',r=>pc(r.payout),()=>'']];
function reportHTML(A,S,mode){
 const tk=esc((S.info.ticker||'MÃ CK').toUpperCase());
 if(!A.ok)return`<div class="band"><div class="wrap"><div class="empty">Tải báo cáo tài chính hoặc nhập ít nhất Doanh thu thuần và LNST của một năm để xem báo cáo phân tích.</div></div></div>`;
 const I=A.I,L=A.L,rt=rating(A.total),rc=recOf(A),ins=insights(A);
 const c=(v,g,b,inv)=>v==null?'':inv?(v<=g?'g':v>=b?'r':'y'):(v>=g?'g':v<=b?'r':'y');
 const bd=[['P/E',nf(A.peNow,1),c(A.peNow,12,20,1)],['P/B',nf(A.pbNow,2),c(A.pbNow,1.5,3,1)],['EPS',nf(A.eps)+' đ',''],['Tăng trưởng LN',sgn(L.niG)+pc(L.niG),c(L.niG,.1,0)],['ROE',pc(L.roe),c(L.roe,.15,.1)],['Biên LN ròng',pc(L.nm),c(L.nm,.1,.03)],['Vay/VCSH',nf(L.de,2),c(L.de,.6,1.5,1)],['Cổ tức',pc(A.dy),c(A.dy,.04,.01)]];
 const zz=A.z==null?['Thiếu dữ liệu','']:A.z>2.6?['Vùng an toàn','up']:A.z>1.1?['Vùng cảnh báo','rf']:['Vùng nguy hiểm','dn'];
 const vs=A.M.map(m=>m.v).filter(Boolean),mx=Math.max(...vs,I.price||0,A.fv||0)*1.12||1,zl=A.fv*(1-I.mos),zh=A.fv*(1-I.mos/2);
 const rows=[...A.M.map(m=>({n:m.n,v:m.v})),{n:'Giá trị hợp lý (bình quân)',v:A.fv,fv:1}];
 const keyQ=A.total>=65?'g':A.total>=50?'y':'r',keyV=A.up==null?'y':A.up>=0?'g':A.up>=-.1?'y':'r';
 // bảng đối thủ
 const all=[A.self,...A.peers];let peerH='';
 if(A.peers.length){peerH=`<div class="scroll card" style="padding:6px 12px;margin-top:16px"><table><thead><tr><th>Doanh nghiệp</th>${A.PM.map(m=>`<th>${m[1]}</th>`).join('')}</tr></thead><tbody>`+all.map(p=>`<tr${p.self?' class="flag"':''}><td>${p.self?'<b>'+esc(p.t)+'</b> <span class="chip">đang phân tích</span>':esc(p.t)}</td>${A.PM.map(([k,,dir,f])=>{const vals=all.map(q=>(k==='pe'||k==='pb')&&!(q[k]>0)?null:q[k]).filter(v=>v!=null);const v=(k==='pe'||k==='pb')&&!(p[k]>0)?null:p[k];let cl='';if(v!=null&&vals.length>1){const best=dir>0?Math.max(...vals):Math.min(...vals),worst=dir>0?Math.min(...vals):Math.max(...vals);cl=v===best?'g':v===worst?'r':''}return`<td class="${cl}">${f==='%'?pc(v):nf(v,f)}</td>`}).join('')}</tr>`).join('')+`<tr><td class="hint">Trung vị đối thủ</td>${A.PM.map(([k,,,f])=>{const m=median(A.peers.map(p=>(k==='pe'||k==='pb')?(p[k]>0?p[k]:null):p[k]));return`<td class="hint">${f==='%'?pc(m):nf(m,f)}</td>`}).join('')}</tr></tbody></table></div><p class="hint">Xanh: tốt nhất nhóm · Đỏ: kém nhất nhóm. P/E, P/B và vay nợ càng thấp càng tốt.</p>`}
 else peerH=`<div class="empty" style="margin-top:14px">${mode==='tool'?'Nhập đối thủ cùng ngành ở phần trên để so sánh.':'Chưa có đối thủ để so sánh.'}</div>`;
 const al=A.total>=80?'10–15%':A.total>=65?'7–10%':A.total>=50?'3–5%':'0–2%';
 const t2=Math.max(...vs,A.fv*1.12||0),stop=A.fv?Math.min(I.price||zl,zl)*.9:null,inZone=A.fv&&I.price&&I.price<=zh;
 const steps=A.fv&&A.total>=50?[`Đợt 1 (30% vốn dự kiến): ${inZone?'giá hiện tại '+vnd(I.price)+' đã trong vùng mua, có thể giải ngân':'chờ giá về vùng <mark>'+vnd(zl)+' – '+vnd(zh)+'</mark>'}.`,`Đợt 2 (30%): khi BCTC quý tiếp theo xác nhận LNST tiếp tục tăng và biên gộp giữ vững.`,`Đợt 3 (40%): khi giá vượt đỉnh gần nhất kèm khối lượng lớn, xác nhận xu hướng tăng.`,`Chốt lời từng phần quanh <mark>${vnd(A.fv)}</mark>, giữ phần còn lại hướng tới <mark>${vnd(t2)}</mark> nếu nền tảng tiếp tục cải thiện.`]:['Chưa giải ngân mới. Theo dõi và đánh giá lại khi điểm doanh nghiệp vượt 50 hoặc giá về vùng có biên an toàn.'];
 return`
<div class="hero band"><div class="wrap">
 <div class="hgrid">
  <div><div class="tick">${tk}</div><div class="cname">${esc([S.info.name,S.info.ind,S.info.ex].filter(Boolean).join(' · ')||'Nhập tên công ty và ngành')} · dữ liệu năm ${esc(L.y)}</div>
   <div class="pricebox"><div><span>Giá hiện tại</span><strong>${vnd(I.price)}</strong></div><div><span>Giá trị hợp lý</span><strong>${vnd(A.fv)}</strong></div><div><span>Tiềm năng</span><strong class="${A.up==null?'':A.up>=0?'g':'r'}">${A.up==null?'—':sgn(A.up)+pc(A.up)}</strong></div></div>
   <div class="rec" style="background:${rc[1]}">${rc[0]}</div>
   <p class="sum">${tk} đạt ${Math.round(A.total)}/100 điểm (${rt[0]}). ${A.up==null?'Nhập giá hiện tại để biết cổ phiếu đắt hay rẻ. ':`Giá hiện tại ${A.up>=0?'thấp hơn':'cao hơn'} giá trị hợp lý ${pc(Math.abs(A.up))}. `}${rc[2]}</p></div>
  <div class="gauge">${gaugeSVG(A.total)}<div class="fvbar"><div class="tr"><div class="pin" style="left:${pinPos(A)}%"></div></div><div class="fvlab"><span>Rẻ</span><span>${vText(A)}</span><span>Đắt</span></div></div></div>
 </div>
 <div class="board">${bd.map(([l,v,k])=>`<div><span>${l}</span><b class="${k}">${esc(v)}</b></div>`).join('')}</div>
</div></div>
<div class="band"><div class="wrap"><h2>Ba điểm then chốt</h2>
 <div class="keys">
  <div class="key ${keyQ}"><span>Chất lượng doanh nghiệp</span><b>${Math.round(A.total)}/100 · ${rt[0]}</b><p>${ins.S[0]||'Chưa có điểm mạnh nổi bật.'}</p></div>
  <div class="key ${keyV}"><span>Định giá</span><b>${vText(A)}</b><p>Giá trị hợp lý <mark>${vnd(A.fv)}</mark>; vùng mua an toàn ${A.fv?vnd(zl)+' – '+vnd(zh):'—'}.</p></div>
  <div class="key ${ins.W.length?'r':'g'}"><span>Rủi ro cần lưu ý nhất</span><b>${ins.W.length?ins.W.length+' cảnh báo':'Không có cảnh báo lớn'}</b><p>${ins.W[0]||'Các chỉ số an toàn tài chính đều ở mức tốt.'}</p></div>
 </div></div></div>
<div class="band alt"><div class="wrap"><h2>Chấm điểm: ${Math.round(A.total)}/100 – ${rt[0]}</h2><p class="lead">Trọng số: tăng trưởng 20%, sinh lời 25%, sức khỏe tài chính 20%, dòng tiền 15%, định giá 20%.</p>
 <div class="cols"><div>${A.SC.map(s=>{const r=rating(s.v);return`<div class="srow"><div><b>${s.n}</b><small>${esc(s.d)}</small></div><div class="meter"><i style="width:${s.v??0}%;background:${r[1]}"></i></div><div class="snum">${s.v==null?'—':Math.round(s.v)}</div></div>`}).join('')}</div>
 <div style="display:grid;gap:14px;align-content:start">
  <div class="card"><h3>Piotroski F-Score</h3><div class="big ${A.pS>=7?'up':A.pS<=3?'dn':'rf'}" style="margin-top:8px">${A.pS}<span style="font-size:18px;color:var(--mute)">/${A.pN} tiêu chí đạt</span></div><ul class="pio">${A.pio.map(([t,v])=>`<li><span class="${v==null?'':v?'up':'dn'}">${v==null?'–':v?'✓':'✗'}</span><span>${t}</span></li>`).join('')}</ul></div>
  <div class="card"><h3>Altman Z''-Score</h3><div class="big ${zz[1]}" style="margin-top:8px">${nf(A.z,2)} <span style="font-size:18px">${zz[0]}</span></div><p class="hint" style="margin:8px 0 0">Trên 2,6 an toàn; 1,1–2,6 cần theo dõi; dưới 1,1 rủi ro cao. Không áp dụng cho ngân hàng, bảo hiểm.</p></div>
 </div></div></div></div>
<div class="band"><div class="wrap"><h2>Giá trị hợp lý ${vnd(A.fv)}/cổ phiếu</h2><p class="lead">Bình quân 4 phương pháp: P/E 30%, DCF 30%, P/B 20%, Graham 20%. Vạch đỏ là giá hiện tại; vùng xanh là vùng mua có biên an toàn ${pc(I.mos,0)}.</p>
 ${vs.length?`<div class="ff"><div class="c">${rows.map(r=>`<div class="lb">${r.fv?'<b>'+r.n+'</b>':r.n}</div>`).join('')}</div><div class="c trk">${A.fv?`<div class="zone" style="left:${zl/mx*100}%;width:${(zh-zl)/mx*100}%"></div>`:''}${rows.map(r=>`<div><div class="bar${r.fv?' fv':''}" style="width:${r.v?r.v/mx*100:0}%"></div></div>`).join('')}${I.price?`<div class="pl" style="left:${I.price/mx*100}%"></div>`:''}</div><div class="c">${rows.map(r=>`<div class="v">${vnd(r.v)}</div>`).join('')}</div></div>
 <div class="legend"><span><i style="background:var(--up)"></i>Giá trị hợp lý</span><span><i style="background:var(--dn)"></i>Giá hiện tại</span><span><i style="background:var(--gbg);border:1px dashed var(--up)"></i>Vùng mua an toàn</span></div>`:'<div class="empty">Nhập số CP lưu hành, P/E và P/B ngành (hoặc đối thủ) để định giá.</div>'}
 <div class="kpi">${[['P/E hiện tại',nf(A.peNow,1)+' lần'],['P/B hiện tại',nf(A.pbNow,2)+' lần'],['PEG',nf(A.peg,2)],['Tỷ suất cổ tức',pc(A.dy)],['Vùng mua an toàn',A.fv?vnd(zl)+' – '+vnd(zh):'—']].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
 <div class="scroll" style="margin-top:20px"><table class="stack"><thead><tr><th>Phương pháp</th><th style="text-align:left">Giả định</th><th>Trọng số</th><th>Giá trị/CP</th><th>So với giá</th></tr></thead><tbody>${A.M.map(m=>{const d=m.v&&I.price?m.v/I.price-1:null;return`<tr><td>${m.n}</td><td style="white-space:normal;text-align:left">${esc(m.v?m.a:'Không đủ dữ liệu hoặc giá trị âm')}</td><td>${pc(m.w,0)}</td><td><b>${vnd(m.v)}</b></td><td class="${d==null?'':d>=0?'g':'r'}">${d==null?'—':sgn(d)+pc(d)}</td></tr>`}).join('')}</tbody></table></div>
</div></div>
<div class="band alt"><div class="wrap"><h2>So sánh với đối thủ cùng ngành</h2>${A.cmp?`<p class="lead">${tk} vượt trung vị nhóm ở <mark>${A.beat}/${A.cmp}</mark> chỉ tiêu so sánh.</p>`:''}${peerH}</div></div>
<div class="band"><div class="wrap"><h2>Chỉ số tài chính qua các năm</h2><p class="lead">Doanh thu tăng ${pc(A.revC)}/năm, LNST tăng ${pc(A.niC)}/năm giai đoạn ${esc(A.R[0].y)}–${esc(L.y)}. Ô xanh là chỉ số tốt, ô đỏ là chỉ số cần lưu ý; dòng có dấu chấm vàng là chỉ số đáng chú ý ở năm gần nhất.</p>
 <div class="cols"><div class="card"><h3>Doanh thu và lợi nhuận (tỷ đồng)</h3><div class="legend"><span><i style="background:color-mix(in srgb,var(--acc) 55%,transparent)"></i>Doanh thu thuần</span><span><i style="background:var(--up)"></i>LNST</span></div><div class="fig"><svg data-c="bars"></svg></div></div>
 <div class="card"><h3>Biên lợi nhuận và ROE</h3><div class="legend">${[['Biên gộp','var(--acc)','gm'],['Biên ròng','var(--up)','nm'],['ROE','var(--ref)','roe']].map(([n,c,k])=>`<span><i style="background:${c}"></i>${n} ${pc(L[k])}</span>`).join('')}</div><div class="fig"><svg data-c="lines"></svg></div></div></div>
 <div class="scroll card" style="margin-top:16px;padding:6px 12px"><table><thead><tr><th>Chỉ số</th>${A.R.map(r=>`<th>${esc(r.y)}</th>`).join('')}</tr></thead><tbody>${RT.map(([l,f,k])=>`<tr class="${k(L)?'flag':''}"><td>${l}</td>${A.R.map(r=>`<td class="${k(r)}">${f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div></div>
<div class="band alt"><div class="wrap"><h2>Khuyến nghị: ${rc[0]}</h2><p class="lead">${rc[2]} Khung đầu tư gợi ý 12–24 tháng, đánh giá lại sau mỗi kỳ BCTC quý.</p>
 <div class="plan">${[['Vùng mua an toàn',A.fv?vnd(zl)+' – '+vnd(zh):'—','hl'],['Mục tiêu 1 (giá trị hợp lý)',vnd(A.fv),''],['Mục tiêu 2',A.fv?vnd(t2):'—',''],['Ngưỡng cắt lỗ',vnd(stop),'hr'],['Tỷ trọng tối đa trong danh mục',al,'']].map(([l,v,k])=>`<div class="${k}"><span>${l}</span><b>${v}</b></div>`).join('')}</div>
 <div class="cols" style="margin-top:18px"><div class="card"><h3 class="up">Điểm mạnh</h3><ul class="pts">${(ins.S.length?ins.S:['Chưa có điểm mạnh nổi bật.']).map(t=>`<li>${t}</li>`).join('')}</ul></div><div class="card"><h3 class="dn">Điểm yếu và rủi ro</h3><ul class="pts">${(ins.W.length?ins.W:['Không phát hiện điểm yếu lớn từ số liệu đã nhập.']).map(t=>`<li>${t}</li>`).join('')}</ul></div></div>
 <div class="card" style="margin-top:16px"><h3>Kế hoạch giải ngân gợi ý</h3><ol class="st">${steps.map(t=>`<li>${t}</li>`).join('')}</ol>${mode==='tool'?'<div class="btns"><a class="btn pri" href="#ke-hoach">Lập kế hoạch vốn chi tiết</a></div>':mode==='demo'?'<div class="btns"><button class="pri" data-open="reg">Đăng ký để lập kế hoạch cho vốn của bạn</button></div>':''}</div>
</div></div>`}
const RO=new ResizeObserver(es=>es.forEach(e=>draw(e.target)));
function bindCharts(root,A){root.querySelectorAll('svg[data-c]').forEach(s=>{s._A=A;RO.observe(s);draw(s)})}
const fS=v=>Math.abs(v)>=1000?nf(v/1000,1)+'k':nf(v);
function draw(s){const A=s._A,W=s.clientWidth,H=s.clientHeight;if(!A||!W||!H)return;const t=s.dataset.c;
 if(t==='ladder')return drawLadder(s,W,H);
 const R=A.R,pl=W<520?8:52,pr=10,pt=12,pb=26;let h='';
 if(t==='bars'){const mx=Math.max(1,...R.map(r=>Math.max(r.rev||0,r.ni||0)))*1.08,mn=Math.min(0,...R.map(r=>r.ni||0));const y=v=>pt+(H-pt-pb)*(mx-v)/(mx-mn),gw=(W-pl-pr)/R.length,bw=Math.min(36,gw*.32);
  if(W>=520)for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4;h+=`<line class="grid" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${pl-6}" y="${y(v)+4}" text-anchor="end">${fS(v)}</text>`}
  R.forEach((r,i)=>{const cx=pl+gw*i+gw/2,b=(v,x,cl,n)=>v==null?'':`<rect class="${v<0?'b3':cl}" x="${x}" y="${Math.min(y(v),y(0))}" width="${bw}" height="${Math.max(1,Math.abs(y(v)-y(0)))}" rx="3"><title>${n} ${esc(r.y)}: ${nf(v)} tỷ</title></rect>`;h+=b(r.rev,cx-bw-2,'b1','Doanh thu')+b(r.ni,cx+2,'b2','LNST')+`<text class="tk" x="${cx}" y="${H-7}" text-anchor="middle">${esc(r.y)}</text>`})}
 else{const K=[['gm','var(--acc)'],['nm','var(--up)'],['roe','var(--ref)']];const all=R.flatMap(r=>K.map(k=>r[k[0]])).filter(v=>v!=null);const mx=Math.max(.05,...all)*1.12,mn=Math.min(0,...all);const y=v=>pt+(H-pt-pb)*(mx-v)/(mx-mn),x=i=>R.length===1?(pl+W-pr)/2:pl+(W-pl-pr)*i/(R.length-1);
  if(W>=520)for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4;h+=`<line class="grid" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${pl-6}" y="${y(v)+4}" text-anchor="end">${nf(v*100)}%</text>`}
  K.forEach(([k,c])=>{const p=R.map((r,i)=>r[k]==null?null:[x(i),y(r[k])]).filter(Boolean);if(p.length>1)h+=`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${p.map(q=>q.join(',')).join(' ')}"/>`;h+=p.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="${c}"/>`).join('')});
  R.forEach((r,i)=>h+=`<text class="tk" x="${x(i)}" y="${H-7}" text-anchor="middle">${esc(r.y)}</text>`)}
 s.innerHTML=h}

/* ================= đọc file BCTC ================= */
const LIB={pdf:['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'],docx:['https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js'],xlsx:['https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js']};
const loaded={};
const loadScript=u=>loaded[u]||(loaded[u]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>{delete loaded[u];rej(new Error('Không tải được thư viện đọc file, kiểm tra kết nối mạng'))};document.head.appendChild(s)}));
const needLib=async k=>{for(const u of LIB[k])await loadScript(u)};
const isNumTok=s=>/^[(\-–]?[\d.,]+\)?$/.test(String(s).trim())&&/\d/.test(s);
async function readFile(file){const ext=(file.name.split('.').pop()||'').toLowerCase(),ab=await file.arrayBuffer(),lines=[];
 if(ext==='pdf'){await needLib('pdf');const lib=window.pdfjsLib;lib.GlobalWorkerOptions.workerSrc=LIB.pdf[1];const doc=await lib.getDocument({data:new Uint8Array(ab),isEvalSupported:false}).promise;
  for(let p=1;p<=Math.min(doc.numPages,80);p++){const tc=await(await doc.getPage(p)).getTextContent(),rows={};
   for(const it of tc.items){const s=(it.str||'').trim();if(!s)continue;const y=Math.round(it.transform[5]/3);(rows[y]=rows[y]||[]).push({x:it.transform[4],w:it.width||0,s})}
   Object.keys(rows).map(Number).sort((a,b)=>b-a).forEach(y=>{const cells=[];let cur=null;rows[y].sort((a,b)=>a.x-b.x).forEach(it=>{if(cur&&it.x-(cur.x+cur.w)<5&&!isNumTok(it.s)&&!isNumTok(cur.s)){cur.s+=' '+it.s;cur.w=it.x+it.w-cur.x}else{cur={...it};cells.push(cur)}});lines.push(cells.map(c=>c.s))})}}
 else if(ext==='docx'){await needLib('docx');const r=await window.mammoth.convertToHtml({arrayBuffer:ab});const d=new DOMParser().parseFromString(r.value,'text/html');
  d.body.querySelectorAll(':scope > *').forEach(el=>{if(el.tagName==='TABLE')el.querySelectorAll('tr').forEach(tr=>lines.push([...tr.children].map(td=>td.textContent.trim())));else{const t=el.textContent.trim();if(t)lines.push([t])}})}
 else if(['xlsx','xls','csv'].includes(ext)){await needLib('xlsx');const wb=window.XLSX.read(ab,{type:'array'});wb.SheetNames.forEach(n=>{window.XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,blankrows:false}).forEach(r=>lines.push(r))})}
 else if(ext==='doc')throw new Error('File .doc đời cũ chưa hỗ trợ – hãy lưu lại thành .docx hoặc PDF');
 else throw new Error('Định dạng chưa hỗ trợ');
 return lines}
function lineCells(cells){let label='',nums=[];
 for(const c0 of cells){if(c0==null||c0==='')continue;
  if(typeof c0==='number'){if(isFinite(c0))nums.push(c0);continue}
  let s=String(c0).trim();if(!s)continue;
  for(let part of s.split(/\t|\s{2,}/)){part=part.trim();if(!part)continue;
   if(/^[-–—]$/.test(part)){if(label)nums.push(0);continue}
   if(isNumTok(part)){const v=num(part);if(v!=null){nums.push(v);continue}}
   const m=part.match(/^(.*?[^\d\s.,()\-–])\s+((?:[(\-–]?[\d.,]+\)?\s*)+)$/);
   if(m&&!nums.length){label+=(label?' ':'')+m[1];m[2].trim().split(/\s+/).forEach(t=>{const v=num(t);if(v!=null)nums.push(v)});continue}
   if(nums.length&&!label&&nums.every(x=>Number.isInteger(x)&&Math.abs(x)<100))nums=[];
   if(!nums.length)label+=(label?' ':'')+part}}
 return{label,nums}}
function yearsIn(cells){const ys=[];for(const c of cells){if(typeof c==='number'){if(Number.isInteger(c)&&c>=2000&&c<=2099)ys.push(c);continue}const s=String(c??'');if(!s||s.length>44)continue;const m=s.match(/(?:^|\D)(20\d\d)(?:\D|$)/);if(!m)continue;let y=+m[1];const n=norm(s);if(/(^|\D)0?1[\/.-]0?1[\/.-]20\d\d/.test(s)||/dau nam|dau ky/.test(n))y-=1;ys.push(y)}return ys}
function matchKey(ln){for(const[k,als,ex]of AL){if(ex.some(e=>ln.includes(e)))continue;if(!FLOWK[k]&&/^(tang|giam|\(tang\))|tang, giam|tang\/giam|tang \(giam\)/.test(ln))continue;const i=als.findIndex(a=>ln.includes(a));if(i>-1)return{k,p:i,a:als[i]}}return null}
function fallbackYear(t){let ys=[...t.matchAll(/31\s*[\/.-]\s*12\s*[\/.-]\s*(20\d\d)|31 thang 12 nam (20\d\d)|nam tai chinh (20\d\d)/g)].map(m=>+(m[1]||m[2]||m[3]));if(ys.length)return Math.max(...ys);const all=[...t.matchAll(/(?:^|\D)(20\d\d)(?:\D|$)/g)].map(m=>+m[1]).filter(y=>y<=new Date().getFullYear());if(!all.length)return new Date().getFullYear()-1;const f={};all.forEach(y=>f[y]=(f[y]||0)+1);return +Object.keys(f).sort((a,b)=>f[b]-f[a]||b-a)[0]}
function extract(lines,unitSel){
 const txt=norm(lines.map(c=>c.join(' ')).join('\n')),fy=fallbackYear(txt);let hdr=null,hits=0;const out={};
 for(const cells of lines){const ys=yearsIn(cells),{label,nums}=lineCells(cells),ln=norm(label),m=label&&/[a-z]/.test(ln)?matchKey(ln):null;
  if(ys.length>=2&&!m&&new Set(ys).size===ys.length&&(!label||/nam|chi tieu|khoan muc|ky|year|item|so cuoi|so dau|ma so|thuyet minh|quy|ngay|stt|tai san|nguon von/.test(ln)||cells.some(c=>typeof c==='string'&&/20\d\d/.test(c)&&!isNumTok(c)))){hdr={ys,table:ys.length>=3};continue}
  if(!m||!nums.length)continue;
  let v=nums.slice();while(v.length>1&&Math.abs(v[0])<1000&&(Number.isInteger(v[0])||Math.abs(v[0])<100)&&v.slice(1).some(x=>Math.abs(x)>=1000))v.shift();
  let cols,vals;if(hdr){vals=v.slice(-hdr.ys.length);cols=hdr.ys.slice(hdr.ys.length-vals.length)}else{vals=v.slice(-2);cols=vals.length===1?[fy]:[fy,fy-1]}
  const top=Math.max(...cols);
  cols.forEach((y,j)=>{const val=vals[j];if(val==null)return;const pri=hdr&&hdr.table?2:(y===top?2:1);const o=out[m.k]=out[m.k]||{};
   if(SUMK[m.k]){const c=o[y]=o[y]||{parts:{},pri};if(!(m.a in c.parts))c.parts[m.a]=val;c.pri=Math.max(c.pri,pri)}
   else{const c=o[y];if(!c||m.p<c.p||(m.p===c.p&&pri>c.pri&&c.first!==true))o[y]={v:val,p:m.p,pri,first:true}}});hits++}
 let u=unitSel&&unitSel!=='auto'?+unitSel:null;
 if(u==null){const mm=txt.match(/don vi(?: tinh)?\s*[:：]?\s*(trieu|ty|nghin|ngan|dong|vnd)/);if(mm)u={trieu:1e-3,ty:1,nghin:1e-6,ngan:1e-6,dong:1e-9,vnd:1e-9}[mm[1]];else if(/trieu dong|trieu vnd/.test(txt))u=1e-3;else if(/nghin dong|ngan dong/.test(txt))u=1e-6;
  if(u==null){const ref=Math.max(0,...['ta','rev','eq'].flatMap(k=>Object.values(out[k]||{}).map(c=>Math.abs(c.v||0))));u=ref>1e10?1e-9:ref>1e6?1e-3:1}}
 const data={};let my=0;
 for(const k in out)for(const y in out[k]){const c=out[k][y];let v=SUMK[k]?Object.values(c.parts).reduce((a,b)=>a+b,0):c.v;
  if(k==='shares'){v=Math.abs(v)>1e5?v/1e6:v}else v=v*u;
  if(k==='capex'||k==='div'||k==='interest')v=Math.abs(v);
  if(k==='cap'){(data.shares=data.shares||{})[y]=data.shares[y]||{v:v/10,pri:c.pri-.5};continue}
  (data[k]=data[k]||{})[y]={v,pri:c.pri};my=Math.max(my,+y)}
 return{data,hits,unit:u,year:my||fy,keys:Object.keys(data).length}}
let FILES=[];
function mergeInto(S,results){const agg={};
 results.forEach(r=>{for(const k in r.data)for(const y in r.data[k]){const c=r.data[k][y],cur=(agg[k]=agg[k]||{})[y];if(!cur||c.pri>cur.pri||(c.pri===cur.pri&&r.year>cur.fy))agg[k][y]={v:c.v,pri:c.pri,fy:r.year}}});
 const old={};S.years.forEach((y,i)=>{if(num(S.d.rev[i])!=null||num(S.d.ni[i])!=null)old[y]=i});
 const ys=[...new Set([...Object.keys(agg.rev||{}),...Object.keys(agg.ni||{}),...Object.keys(agg.ta||{}),...Object.keys(old)])].map(Number).filter(y=>y>=1990&&y<2100).sort((a,b)=>a-b).slice(-5);
 if(!ys.length)return 0;while(ys.length<5)ys.unshift(ys[0]-1);
 const nd=blankD();let n=0;
 F.forEach(f=>ys.forEach((y,j)=>{const a=agg[f.k]?.[y];if(a&&a.v!=null&&isFinite(a.v)){nd[f.k][j]=String(+a.v.toFixed(2));n++}else if(old[y]!=null)nd[f.k][j]=S.d[f.k][old[y]]}));
 S.years=ys.map(String);S.d=nd;return n}
async function handleFiles(list){
 const files=[...list];if(!files.length)return;
 for(const f of files){const rec={name:f.name,status:'Đang đọc…',lines:null};FILES.push(rec);renderFlog();
  try{rec.lines=await readFile(f);if(!rec.lines.length)throw new Error('Không đọc được chữ – có thể là bản scan dạng ảnh');rec.res=extract(rec.lines,$('f-unit').value);rec.status=rec.res.hits?`Năm ${rec.res.year} · nhận ${rec.res.keys} chỉ tiêu · đơn vị ${unitName(rec.res.unit)}`:'Không tìm thấy chỉ tiêu BCTC quen thuộc';rec.ok=!!rec.res.hits}
  catch(e){rec.status=e.message||'Lỗi đọc file';rec.ok=false}renderFlog()}
 const n=mergeInto(T,FILES.filter(x=>x.ok).map(x=>x.res));saveT();renderInputs();renderTool();
 toast(n?`Đã cập nhật ${n} ô số liệu từ ${FILES.filter(x=>x.ok).length} file – hãy kiểm tra lại`:'Chưa trích xuất được số liệu – thử chọn đơn vị hoặc dán bảng');
 aiBtn()}
const unitName=u=>({1:'tỷ đồng',0.001:'triệu đồng',0.000001:'nghìn đồng',1e-9:'đồng'})[u]||'tỷ đồng';
function renderFlog(){$('flog').innerHTML=FILES.map((f,i)=>`<div><span><b>${esc(f.name)}</b></span><span class="${f.ok===false?'dn':f.ok?'up':''}">${esc(f.status)}</span></div>`).join('')}
let SAMPLER=null;
async function aiBtn(){const b=$('b-ai');b.hidden=!(SAMPLER&&FILES.some(f=>f.lines&&f.lines.length))}
async function aiExtract(){const b=$('b-ai');if(!SAMPLER)return;b.disabled=true;b.textContent='AI đang đọc báo cáo…';
 try{const text=FILES.filter(f=>f.lines).map(f=>`### ${f.name}\n`+f.lines.map(c=>c.map(x=>x??'').join(' | ')).join('\n').slice(0,60000)).join('\n\n').slice(0,150000);
  const keys=F.map(f=>`${f.k}=${f.l}`).join('; ');
  const prompt=`Bạn là chuyên viên phân tích báo cáo tài chính Việt Nam. Từ dữ liệu BCTC dưới đây (có thể gồm nhiều năm, nhiều file), hãy trích xuất số liệu HỢP NHẤT theo năm tài chính. Chỉ trả về một đối tượng JSON hợp lệ, không giải thích, dạng {"years":["2021","2022"],"data":{"rev":[1,2],...}}. Các mảng cùng độ dài với years, years tăng dần, tối đa 5 năm gần nhất. Đơn vị TỶ ĐỒNG (quy đổi nếu báo cáo dùng đồng hoặc triệu đồng). shares = số cổ phiếu lưu hành tính bằng TRIỆU cổ phiếu (nếu không có thì lấy vốn góp của chủ sở hữu chia 10.000 đồng). capex và div là số dương. cash = tiền và tương đương tiền + đầu tư tài chính ngắn hạn. debt = vay và nợ thuê tài chính ngắn hạn + dài hạn. ni = LNST của cổ đông công ty mẹ. Thiếu số liệu thì để null. Các khóa: ${keys}.\n\nDỮ LIỆU:\n${text}`;
  let res=null;const r=await SAMPLER(prompt,{modelTier:'complex'});const m=String(r.text||'').match(/\{[\s\S]*\}/);if(m)res=JSON.parse(m[0]);
  if(!res||!Array.isArray(res.years)||!res.data)throw new Error('AI không trả về dữ liệu hợp lệ');
  const data={};F.forEach(f=>{const arr=res.data[f.k];if(!Array.isArray(arr))return;res.years.forEach((y,i)=>{const v=num(arr[i]);const yy=num(String(y).match(/20\d\d/)?.[0]);if(v!=null&&yy)(data[f.k]=data[f.k]||{})[yy]={v,pri:3}})});
  const n=mergeInto(T,[{data,year:9999}]);saveT();renderInputs();renderTool();toast(n?`AI đã cập nhật ${n} ô số liệu – hãy kiểm tra lại`:'AI không tìm thấy số liệu')}
 catch(e){toast(e&&e.code==='rate_limited'?'AI đang bận, thử lại sau ít phút':(e.message||'AI chưa đọc được báo cáo'))}
 b.disabled=false;b.textContent='Đọc lại bằng AI (chính xác hơn)'}

/* ================= tab Phân tích ================= */
function renderInputs(){
 document.querySelectorAll('[data-view="phan-tich"] [data-i]').forEach(el=>el.value=T.info[el.dataset.i]??'');
 let h='<thead><tr><th>Chỉ tiêu (tỷ đồng)</th>'+T.years.map((y,i)=>`<th><input aria-label="Năm cột ${i+1}" data-y="${i}" value="${esc(y)}"></th>`).join('')+'</tr></thead><tbody>';
 F.forEach(f=>{if(f.g)h+=`<tr class="grp"><td colspan="6">${f.g}</td></tr>`;h+=`<tr><td>${f.l}</td>`+T.d[f.k].map((v,i)=>`<td><input inputmode="decimal" aria-label="${f.l} ${esc(T.years[i])}" data-k="${f.k}" data-c="${i}" value="${esc(v)}"></td>`).join('')+'</tr>'});
 $('itab').innerHTML=h+'</tbody>';
 const PC=[['t','Mã đối thủ'],['pe','P/E'],['pb','P/B'],['roe','ROE (%)'],['nm','Biên LN ròng (%)'],['g','Tăng trưởng LNST (%)'],['de','Vay/VCSH (lần)']];
 $('ptab').innerHTML='<thead><tr>'+PC.map(c=>`<th>${c[1]}</th>`).join('')+'</tr></thead><tbody>'+T.peers.map((p,i)=>'<tr>'+PC.map(([k,l])=>`<td><input aria-label="${l} đối thủ ${i+1}" data-pk="${k}" data-pi="${i}" value="${esc(p[k]??'')}" ${k==='t'?'list="dl-tickers" style="text-align:left"':'inputmode="decimal"'}></td>`).join('')+'</tr>').join('')+'</tbody>'}
let TA=null;
function renderTool(){TA=analyze(T);const el=$('rep-tool');el.querySelectorAll('svg[data-c]').forEach(s=>RO.unobserve(s));el.innerHTML=reportHTML(TA,T,'tool');bindCharts(el,TA)}
let tmr;
document.querySelector('[data-view="phan-tich"]').addEventListener('input',e=>{const t=e.target;
 if(t.dataset.i){T.info[t.dataset.i]=t.value;if(t.dataset.i==='ticker'){const c=t.value.trim().toUpperCase(),r=TK[c];if(r){T.info.name=r[1];T.info.ind=r[3];T.info.ex=r[2];$('i-name').value=r[1];$('i-ind').value=r[3]}}}
 else if(t.dataset.k)T.d[t.dataset.k][+t.dataset.c]=t.value;else if(t.dataset.y!=null)T.years[+t.dataset.y]=t.value;else if(t.dataset.pk)T.peers[+t.dataset.pi][t.dataset.pk]=t.value;else return;
 clearTimeout(tmr);tmr=setTimeout(()=>{saveT();renderTool()},220)});
const drop=$('drop'),fi=$('file');
drop.onclick=()=>fi.click();drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fi.click()}};
fi.onchange=()=>{handleFiles(fi.files);fi.value=''};
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over')}));
drop.addEventListener('drop',e=>handleFiles(e.dataTransfer.files));
$('b-ai').onclick=aiExtract;
$('b-sample').onclick=()=>{T=fixS(clone(SAMPLE));saveT();renderInputs();renderTool();toast('Đã nạp số liệu mẫu DEMO')};
$('b-clear').onclick=()=>{T=blankS();FILES=[];renderFlog();saveT();renderInputs();renderTool();toast('Đã xóa trắng – hãy chọn mã và tải BCTC')};
$('b-paste').onclick=()=>{$('p-paste').hidden=false;$('p-text').focus()};$('p-close').onclick=()=>$('p-paste').hidden=true;
$('p-go').onclick=()=>{const txt=$('p-text').value;if(!txt.trim())return;const lines=txt.split(/\r?\n/).map(l=>l.split(/\t|;|\s{2,}/));const r=extract(lines,$('f-unit').value);const n=mergeInto(T,[r]);saveT();renderInputs();renderTool();toast(n?`Đã nhận ${r.keys} chỉ tiêu`:'Không nhận diện được dòng nào')};

/* ================= tab Kế hoạch đầu tư ================= */
const tickStep=(p,ex)=>ex==='HOSE'||!ex?(p<10000?10:p<50000?50:100):100;
const rTick=(p,ex,dir)=>{const s=tickStep(p,ex);return(dir<0?Math.floor(p/s):dir>0?Math.ceil(p/s):Math.round(p/s))*s};
const PL={};
function planSync(){const A=TA||analyze(T);if(!A.ok){toast('Chưa có kết quả phân tích');return}
 const vs=A.M.map(m=>m.v).filter(Boolean);$('p-ticker').value=(T.info.ticker||'').toUpperCase();$('p-price').value=A.I.price??'';$('p-fv').value=A.fv?Math.round(A.fv):'';$('p-t2').value=A.fv?Math.round(Math.max(...vs,A.fv*1.12)):'';$('p-score').value=Math.round(A.total);$('p-mos').value=Math.round(A.I.mos*100);if(!$('p-fee').value)$('p-fee').value='0.15';if(!$('p-risk').value)$('p-risk').value='2';savePlanIn();renderPlan()}
const PIN=['p-ticker','p-price','p-fv','p-t2','p-score','p-cap','p-prof','p-risk','p-mos','p-fee','p-stop'];
const savePlanIn=()=>ls.set('hnd-plan',Object.fromEntries(PIN.map(k=>[k,$(k).value])));
function renderPlan(){const g=k=>num($(k).value),tk=($('p-ticker').value||'').trim().toUpperCase(),ex=(TK[tk]||[])[2]||'HOSE';
 const P=g('p-price'),FV=g('p-fv'),sc0=g('p-score')??60,cap=g('p-cap'),prof=+$('p-prof').value,mos=(g('p-mos')??20)/100,fee=(g('p-fee')??.15)/100,tax=.001;
 const risk=(g('p-risk')??[1,2,3][prof])/100;$('pl-title').textContent='Kế hoạch đầu tư'+(tk?' '+tk:'');
 const out=$('plan-out');out.querySelectorAll('svg[data-c]').forEach(s=>RO.unobserve(s));
 if(!P||!FV){out.innerHTML='<div class="band"><div class="wrap"><div class="empty">Nhập giá hiện tại và giá trị hợp lý (hoặc bấm “Lấy lại từ kết quả phân tích”).</div></div></div>';return}
 if(!cap){out.innerHTML='<div class="band"><div class="wrap"><div class="empty">Nhập tổng vốn đầu tư của bạn để tính số cổ phiếu nên mua.</div></div></div>';return}
 const zl=FV*(1-mos),zh=FV*(1-mos/2),inZ=P<=zh;
 const E=inZ?[P,P*.95,P*.9]:[zh,(zh+zl)/2,zl];const ent=E.map(p=>rTick(p,ex,-1)),W=[.3,.3,.4];
 const avgE=ent.reduce((s,p,i)=>s+p*W[i],0);let stop=g('p-stop');if(!stop||stop>=ent[2])stop=rTick(ent[2]*.92,ex,-1);
 const base=sc0>=80?.15:sc0>=65?.1:sc0>=50?.05:.02,wCap=Math.min(.2,base*[.7,1,1.3][prof]);
 const perRisk=avgE*(1+fee)-stop*(1-fee-tax),byRisk=perRisk>0?cap*risk/perRisk:Infinity,byW=cap*wCap/avgE;
 let tot=Math.floor(Math.min(byRisk,byW)/100)*100;const sh=W.map(w=>Math.floor(tot*w/100)*100);sh[2]=Math.max(0,tot-sh[0]-sh[1]);tot=sh.reduce((a,b)=>a+b,0);
 const cost=ent.reduce((s,p,i)=>s+p*sh[i],0),avgC=tot?cost/tot:avgE,costF=cost*(1+fee);
 const t2in=g('p-t2'),T1=rTick(FV,ex,1),T2=rTick(Math.max(t2in||FV*1.12,FV*1.05),ex,1),T3=rTick(Math.max(T2*1.08,FV*1.2),ex,1);
 const sells=[[T1,.3,'Mục tiêu 1 – giá trị hợp lý'],[T2,.4,'Mục tiêu 2 – định giá cao nhất'],[T3,.3,'Mục tiêu 3 – giữ theo xu hướng, dời cắt lỗ lên giá vốn']];
 let left=tot;const SL=sells.map(([p,w,n],i)=>{const q=i===2?left:Math.floor(tot*w/100)*100;left-=q;const gross=q*(p-avgC),fees=q*p*(fee+tax)+q*avgC*fee;return{p,q,n,pl:gross-fees,pct:p/avgC-1}});
 const totPL=SL.reduce((s,x)=>s+x.pl,0),loss=tot*(avgC*(1+fee)-stop*(1-fee-tax)),be=avgC*(1+fee)/(1-fee-tax),rr=(T1-avgC)/(avgC-stop);
 const warn=sc0<50?'<p class="dn" style="font-weight:600">Điểm doanh nghiệp dưới 50: chỉ nên mua thăm dò hoặc đứng ngoài.</p>':!inZ&&P>FV?'<p class="dn" style="font-weight:600">Giá hiện tại đã cao hơn giá trị hợp lý – các đợt mua bên dưới là lệnh chờ, chưa nên mua đuổi.</p>':'';
 const L=[{p:T3,n:'Mục tiêu 3',c:'var(--up)'},{p:T2,n:'Mục tiêu 2',c:'var(--up)'},{p:T1,n:'Mục tiêu 1',c:'var(--up)'},{p:P,n:'Giá hiện tại',c:'var(--ink)'},...ent.map((p,i)=>({p,n:'Mua đợt '+(i+1),c:'var(--ref)'})),{p:stop,n:'Cắt lỗ',c:'var(--dn)'}];
 out.innerHTML=`<div class="hero band"><div class="wrap hgrid"><div>
  <div class="cname">Khuyến nghị phân bổ cho vốn ${vnd(cap)}</div>
  <div class="tick" style="font-size:clamp(40px,6vw,64px)">${nf(tot)} CP</div>
  <p class="sum">Tổng giải ngân tối đa <b>${vnd(costF)}</b> (${pc(costF/cap)} vốn), giá vốn bình quân dự kiến <b>${vnd(avgC)}</b>. Nếu chạm cắt lỗ, khoản lỗ tối đa khoảng <b>${vnd(loss)}</b> (${pc(loss/cap)} vốn).</p>
  <div class="pricebox"><div><span>Tỷ lệ lợi nhuận/rủi ro (tới MT1)</span><strong class="${rr>=2?'g':rr>=1?'y':'r'}">${isFinite(rr)?nf(rr,1)+' : 1':'—'}</strong></div><div><span>Lợi nhuận kỳ vọng nếu đạt cả 3 mục tiêu</span><strong class="g">${vnd(totPL)}</strong></div><div><span>Giá hòa vốn sau phí, thuế</span><strong>${vnd(be)}</strong></div></div>
  </div><div class="gauge"><div class="ladder fig" style="min-height:360px"><svg data-c="ladder"></svg></div></div></div></div>
 <div class="band"><div class="wrap">${warn}
  <div class="cols"><div><h3>Giải ngân theo 3 đợt</h3><div class="scroll"><table class="stack"><thead><tr><th>Đợt</th><th>Điều kiện</th><th>Giá đặt mua</th><th>Số CP</th><th>Số tiền</th></tr></thead><tbody>
   ${ent.map((p,i)=>`<tr><td><b>Đợt ${i+1}</b> (${W[i]*100}%)</td><td style="white-space:normal;text-align:left">${i===0?(inZ?'Mua tại giá hiện tại':'Lệnh chờ ở cận trên vùng mua'):i===1?'Khi giá điều chỉnh / BCTC quý xác nhận tăng trưởng':'Ở cận dưới vùng an toàn'}</td><td>${vnd(p)}</td><td>${nf(sh[i])}</td><td>${vnd(p*sh[i])}</td></tr>`).join('')}
   <tr class="flag"><td>Tổng</td><td></td><td>${vnd(avgC)}</td><td>${nf(tot)}</td><td>${vnd(cost)}</td></tr></tbody></table></div></div>
  <div><h3>Chốt lời từng phần</h3><div class="scroll"><table class="stack"><thead><tr><th>Mục tiêu</th><th>Giá bán</th><th>Số CP bán</th><th>Lãi dự kiến</th><th>So với giá vốn</th></tr></thead><tbody>
   ${SL.map(x=>`<tr><td style="white-space:normal">${x.n}</td><td><b>${vnd(x.p)}</b></td><td>${nf(x.q)}</td><td class="g">${vnd(x.pl)}</td><td>${sgn(x.pct)}${pc(x.pct)}</td></tr>`).join('')}
   <tr><td>Cắt lỗ</td><td class="r">${vnd(stop)}</td><td>${nf(tot)}</td><td class="r">−${vnd(loss)}</td><td>${pc(stop/avgC-1)}</td></tr></tbody></table></div></div></div>
  <div class="plan">${[['Tỷ trọng tối đa theo chất lượng DN',pc(wCap,0)+' vốn','hl'],['Rủi ro tối đa mỗi lệnh',pc(risk,1)+' vốn',''],['Bước giá áp dụng ('+ex+')',nf(tickStep(P,ex))+' đ',''],['Thời gian nắm giữ gợi ý','12–24 tháng','']].map(([l,v,k])=>`<div class="${k}"><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  <div class="cols" style="margin-top:18px"><div class="card"><h3>Nguyên tắc kỷ luật</h3><ul class="pts"><li>Không mua quá tỷ trọng <mark>${pc(wCap,0)}</mark> vốn cho một mã.</li><li>Đặt lệnh cắt lỗ ngay sau khi mua; không dời cắt lỗ xuống thấp hơn <mark>${vnd(stop)}</mark>.</li><li>Khi đạt mục tiêu 1, dời cắt lỗ phần còn lại lên giá vốn <mark>${vnd(avgC)}</mark>.</li><li>Không dùng margin khi điểm doanh nghiệp dưới 65.</li></ul></div>
  <div class="card"><h3>Khi nào xem lại kế hoạch</h3><ul class="pts"><li>Sau mỗi kỳ BCTC quý: cập nhật số liệu ở tab Phân tích.</li><li>LNST giảm trên 20% hai quý liên tiếp: bán, luận điểm đầu tư đã sai.</li><li>Giá tăng nhanh vượt mục tiêu 2 trong dưới 3 tháng: chốt lời mạnh hơn kế hoạch.</li></ul></div></div>
  <p class="hint">Số cổ phiếu làm tròn theo lô 100; giá làm tròn theo bước giá sàn ${ex}. Phí giao dịch ${pc(fee,2)}/chiều, thuế bán 0,1%. Đây là kế hoạch tham khảo, không phải lời khuyên đầu tư.</p>
 </div></div>`;
 const s=out.querySelector('svg[data-c="ladder"]');s._A={L};RO.observe(s);draw(s)}
function drawLadder(s,W,H){const L=s._A.L.slice().sort((a,b)=>b.p-a.p),mx=L[0].p*1.03,mn=L[L.length-1].p*.97,pt=16,pb=16,y=v=>pt+(H-pt-pb)*(mx-v)/(mx-mn);
 const pos=L.map(o=>y(o.p)),lab=pos.slice();for(let i=1;i<lab.length;i++)if(lab[i]-lab[i-1]<20)lab[i]=lab[i-1]+20;const over=lab[lab.length-1]-(H-6);if(over>0)for(let i=lab.length-1;i>=0;i--){lab[i]-=over;if(i&&lab[i]-lab[i-1]>=20)break}
 const x0=W<420?70:110,x1=x0+24;let h=`<line x1="${x0+12}" x2="${x0+12}" y1="${pt}" y2="${H-pb}" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`;
 L.forEach((o,i)=>{const c=o.c==='var(--ink)'?'#fff':o.c==='var(--up)'?'#3ddc84':o.c==='var(--ref)'?'#f5d34a':'#ff8a73';h+=`<line x1="${x0}" x2="${x1}" y1="${pos[i]}" y2="${pos[i]}" stroke="${c}" stroke-width="3"/><line x1="${x1}" x2="${x1+14}" y1="${pos[i]}" y2="${lab[i]}" stroke="${c}" stroke-width="1"/><text x="${x1+18}" y="${lab[i]+4}" fill="${c}" font-size="13" font-family="Be Vietnam Pro">${esc(o.n)} · ${nf(o.p)}</text><text x="${x0-8}" y="${pos[i]+4}" fill="#b9d6cb" font-size="11" text-anchor="end">${o.n==='Giá hiện tại'?'hiện tại':''}</text>`});
 s.innerHTML=h}
document.querySelector('[data-view="ke-hoach"]').addEventListener('input',e=>{if(PIN.includes(e.target.id)){savePlanIn();clearTimeout(tmr);tmr=setTimeout(renderPlan,200)}});
document.querySelector('[data-view="ke-hoach"]').addEventListener('change',e=>{if(e.target.id==='p-prof'){$('p-risk').value=[1,2,3][+e.target.value];savePlanIn();renderPlan()}});
$('p-sync').onclick=planSync;

/* ================= tab Kiến thức ================= */
function renderKnow(){
 $('k-ex').innerHTML=DATA.exchanges.map(x=>`<div class="card"><h3>${esc(x.n)}</h3><p>${esc(x.d)}</p><p class="hint" style="margin-top:10px">${esc(x.a)}${x.p?' · '+esc(x.p):''}${x.w?` · <a href="${esc(x.w)}">${esc(x.w.replace('https://',''))}</a>`:''}</p></div>`).join('');
 const inds=[...new Set(DATA.tickers.map(t=>t[3]))].sort((a,b)=>a.localeCompare(b,'vi'));$('k-ind').innerHTML='<option value="">Tất cả</option>'+inds.map(i=>`<option>${esc(i)}</option>`).join('');
 $('dl-tickers').innerHTML=DATA.tickers.map(t=>`<option value="${t[0]}">${esc(t[1])}</option>`).join('');kFilter();bFilter()}
function kFilter(){const q=norm($('k-q').value.trim()),ex=$('k-ex-f').value,ind=$('k-ind').value;const rows=DATA.tickers.filter(t=>(!ex||t[2]===ex)&&(!ind||t[3]===ind)&&(!q||norm(t.join(' ')).includes(q)));
 $('k-count').textContent=`${rows.length} mã`;$('k-tab').innerHTML='<thead><tr><th>Mã</th><th>Tên doanh nghiệp</th><th>Sàn</th><th>Ngành</th></tr></thead><tbody>'+rows.map(t=>`<tr><td><b>${t[0]}</b></td><td style="white-space:normal;text-align:left">${esc(t[1])}</td><td>${t[2]}</td><td style="text-align:left">${esc(t[3])}</td></tr>`).join('')+'</tbody>'}
function bFilter(){const q=norm($('b-q').value.trim());const rows=DATA.brokers.filter(b=>!q||norm(b.join(' ')).includes(q));
 $('b-tab').innerHTML='<thead><tr><th>Công ty</th><th>Mã CK</th><th>Trụ sở chính</th><th>Điện thoại</th><th>Website</th></tr></thead><tbody>'+rows.map(b=>`<tr><td style="white-space:normal"><b>${esc(b[0])}</b></td><td>${esc(b[1]||'—')}</td><td style="white-space:normal;text-align:left">${esc(b[2])}</td><td>${esc(b[3]||'—')}</td><td>${b[4]?`<a href="${esc(b[4])}">${esc(b[4].replace('https://www.',''))}</a>`:'—'}</td></tr>`).join('')+'</tbody>'}
$('k-q').oninput=kFilter;$('k-ex-f').onchange=kFilter;$('k-ind').onchange=kFilter;$('b-q').oninput=bFilter;
document.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.dataset.jump).scrollIntoView({behavior:'smooth'})});

/* ================= đăng ký / đăng nhập ================= */
const cyrb=(str,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)};
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sigOf=(email,exp)=>{let n=cyrb(CFG.secret+'|'+email.trim().toLowerCase()+'|'+exp,7),m=cyrb(exp+'|'+email.trim().toLowerCase()+'|'+CFG.secret,13),s='';for(let i=0;i<8;i++){const v=i<4?n:m;s+=AB[Math.floor(v/Math.pow(32,i%4))%32]}return s};
const makeCode=(email,months)=>{let exp='9912';if(months){const d=new Date();d.setMonth(d.getMonth()+months);exp=String(d.getFullYear()%100).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0')}return`HND-${exp}-${sigOf(email,exp)}`};
function verifyCode(email,code){const c=String(code||'').toUpperCase().replace(/\s/g,''),m=c.match(/^HND-(\d{4})-([A-Z0-9]{8})$/);if(!m||!email)return{ok:false,msg:'Mã kích hoạt không đúng định dạng (HND-xxxx-xxxxxxxx)'};
 if(sigOf(email,m[1])!==m[2])return{ok:false,msg:'Mã kích hoạt không khớp với email đăng ký'};
 const exp=m[1];let until=null;if(exp!=='9912'){const y=2000+ +exp.slice(0,2),mo=+exp.slice(2);until=new Date(y,mo,0,23,59,59);if(until<new Date())return{ok:false,msg:'Mã kích hoạt đã hết hạn – liên hệ HanaDollars để gia hạn'}}
 return{ok:true,until}}
const pwHash=p=>cyrb(p+'|'+CFG.secret,3).toString(36);
let OWNER=ls.get('hnd-admin')===CFG.adminHash;
const sess=()=>{const s=ls.get('hnd-sess');return s&&verifyCode(s.email,s.code).ok?s:null};
const unlocked=()=>OWNER||!!sess();
function renderAuth(){const s=sess(),a=$('auth');
 if(OWNER)a.innerHTML='<span class="who">Quản trị viên</span><button id="b-aout">Thoát quản trị</button>';
 else if(s)a.innerHTML=`<span class="who">Xin chào, ${esc(s.name||s.email)}</span><button id="b-out">Đăng xuất</button>`;
 else a.innerHTML='<button data-open="login">Đăng nhập</button><button class="pri" data-open="reg">Đăng ký</button>';
 const ao=$('b-aout');if(ao)ao.onclick=()=>{ls.del('hnd-admin');OWNER=false;toast('Đã thoát quản trị');refreshGate();location.hash='#trang-chu'};
 const o=$('b-out');if(o)o.onclick=()=>{ls.del('hnd-sess');toast('Bạn đã đăng xuất');refreshGate()};
 $('nav-admin').hidden=!OWNER}
function refreshGate(){const u=unlocked();document.querySelectorAll('.gate').forEach(g=>{const unl=g.parentElement.querySelector('.unl');unl.hidden=!u;g.innerHTML=u?'':`<div class="band"><div class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg><h2 style="margin-top:12px">Tính năng dành cho thành viên</h2><p class="lead" style="margin-inline:auto">Đăng ký thông tin và nhập mã kích hoạt do HanaDollars cấp để dùng tab Phân tích và Kế hoạch đầu tư.</p><div class="btns" style="justify-content:center"><button class="pri" data-open="reg">Đăng ký</button><button data-open="login">Tôi đã có mã – Đăng nhập</button><a class="btn" href="#demo">Xem demo</a></div></div></div>`});
 renderAuth();if(u&&!refreshGate.done){refreshGate.done=1;renderInputs();renderTool()}}
const BRK=DATA.brokers.map(b=>b[0]);
const PLEDGE='HanaDollars cam kết bảo mật thông tin của bạn: chỉ dùng để xác minh tài khoản và hỗ trợ bạn sử dụng công cụ; không bán, không chia sẻ cho bên thứ ba; chỉ quản trị viên HanaDollars được xem; bạn có thể yêu cầu chỉnh sửa hoặc xóa thông tin bất cứ lúc nào.';
function openModal(kind){const b=$('m-body');$('ov').hidden=false;
 if(kind==='reg'){const r=ls.get('hnd-reg')||{};b.innerHTML=`<h2 id="m-title">Đăng ký sử dụng</h2><p class="hint">Điền đầy đủ thông tin. Sau khi gửi, HanaDollars sẽ liên hệ và cấp mã kích hoạt cho bạn.</p>
  <form id="f-reg" novalidate><div class="igrid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
  <label class="f">Họ và tên *<input name="name" autocomplete="name" value="${esc(r.name||'')}" required></label>
  <label class="f">Ngày sinh *<input name="dob" type="date" value="${esc(r.dob||'')}" required></label>
  <label class="f">Email *<input name="email" type="email" autocomplete="email" value="${esc(r.email||'')}" required></label>
  <label class="f">Số điện thoại *<input name="phone" type="tel" autocomplete="tel" inputmode="tel" value="${esc(r.phone||'')}" required></label>
  <label class="f">Tỉnh/Thành phố đang sống *<input name="city" value="${esc(r.city||'')}" required></label>
  <label class="f">Địa chỉ hiện tại *<input name="addr" autocomplete="street-address" value="${esc(r.addr||'')}" required></label>
  <label class="f">Đã có tài khoản chứng khoán? *<select name="has"><option value="">Chọn</option><option value="no" ${r.has==='no'?'selected':''}>Chưa có</option><option value="yes" ${r.has==='yes'?'selected':''}>Đã có</option></select></label>
  <label class="f acct">Đã mở được bao lâu?<select name="dur"><option value="">Chọn</option>${['Dưới 6 tháng','6–12 tháng','1–3 năm','3–5 năm','Trên 5 năm'].map(o=>`<option ${r.dur===o?'selected':''}>${o}</option>`).join('')}</select></label>
  <label class="f acct">Mở tại công ty chứng khoán nào?<select name="brk"><option value="">Chọn</option>${BRK.map(o=>`<option ${r.brk===o?'selected':''}>${esc(o)}</option>`).join('')}<option ${r.brk==='Khác'?'selected':''}>Khác</option></select></label>
  <label class="f acct">Tên công ty khác (nếu chọn Khác)<input name="brk2" value="${esc(r.brk2||'')}"></label></div>
  <div class="pledge"><b>Cam kết bảo mật thông tin.</b> ${PLEDGE}</div>
  <label class="chk"><input type="checkbox" name="ok" ${r.ok?'checked':''}> <span>Tôi đồng ý cung cấp thông tin trên cho HanaDollars để đăng ký và nhận hỗ trợ sử dụng công cụ, theo cam kết bảo mật ở trên.</span></label>
  <p class="err" id="r-err"></p><div class="btns"><button class="pri" type="submit">Gửi đăng ký</button><button type="button" data-open="login">Tôi đã có mã kích hoạt</button></div></form>`;
  const f=$('f-reg'),E=f.elements,tog=()=>f.querySelectorAll('.acct').forEach(x=>x.hidden=E.namedItem('has').value!=='yes');E.namedItem('has').onchange=tog;tog();
  f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));v.ok=!!E.namedItem('ok').checked;const err=regErr(v);$('r-err').textContent=err;if(err)return;v.at=new Date().toISOString();ls.set('hnd-reg',v);regDone(v)}}
 else if(kind==='login'){const r=ls.get('hnd-reg')||{};b.innerHTML=`<h2 id="m-title">Đăng nhập</h2><p class="hint">Nhập email đã đăng ký và mã kích hoạt HanaDollars gửi cho bạn.</p><form id="f-log" novalidate><div class="igrid" style="grid-template-columns:minmax(0,1fr)"><label class="f">Email<input name="email" type="email" autocomplete="email" value="${esc(r.email||'')}"></label><label class="f">Mã kích hoạt<input name="code" autocomplete="one-time-code" placeholder="HND-xxxx-xxxxxxxx" style="text-transform:uppercase"></label></div><p class="err" id="l-err"></p><div class="btns"><button class="pri" type="submit">Đăng nhập</button><button type="button" data-open="reg">Chưa có mã? Đăng ký</button></div></form>`;
  $('f-log').onsubmit=e=>{e.preventDefault();const E=e.target.elements,em=E.namedItem('email').value.trim(),cd=E.namedItem('code').value.trim().toUpperCase(),r2=verifyCode(em,cd);if(!r2.ok){$('l-err').textContent=r2.msg;return}const reg=ls.get('hnd-reg')||{};ls.set('hnd-sess',{email:em,code:cd,name:reg.email&&reg.email.toLowerCase()===em.toLowerCase()?reg.name:''});closeModal();toast('Đăng nhập thành công'+(r2.until?` – mã dùng đến ${r2.until.toLocaleDateString('vi-VN')}`:''));refreshGate();if(['trang-chu','demo'].includes(cur))location.hash='#phan-tich'}}}
function regErr(v){if(!v.name||v.name.trim().split(/\s+/).length<2)return'Vui lòng nhập đầy đủ họ và tên';if(!v.dob)return'Vui lòng nhập ngày sinh';const age=(Date.now()-new Date(v.dob))/31557600000;if(!(age>=18&&age<100))return'Dịch vụ dành cho người từ 18 tuổi trở lên – kiểm tra lại ngày sinh';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email||''))return'Email chưa hợp lệ';if(!/^(0|\+84)(3|5|7|8|9)\d{8}$/.test((v.phone||'').replace(/[\s.-]/g,'')))return'Số điện thoại chưa hợp lệ (VD: 0912345678)';
 if(!v.city||!v.addr)return'Vui lòng nhập nơi ở hiện tại';if(!v.has)return'Cho biết bạn đã có tài khoản chứng khoán chưa';if(v.has==='yes'&&(!v.dur||!v.brk||(v.brk==='Khác'&&!v.brk2)))return'Cho biết thời gian mở và công ty chứng khoán của bạn';if(!v.ok)return'Bạn cần đồng ý với điều khoản cung cấp thông tin';return''}
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),b64d=s=>JSON.parse(decodeURIComponent(escape(atob(s))));
function regText(v){const acct=v.has==='yes'?`Đã có (${v.dur}) tại ${v.brk==='Khác'?v.brk2:v.brk}`:'Chưa có';const keep={name:v.name,dob:v.dob,email:v.email,phone:v.phone,city:v.city,addr:v.addr,acct};
 return`ĐĂNG KÝ HANADOLLARS STOCK ANALYZER\nHọ và tên: ${v.name}\nNgày sinh: ${v.dob.split('-').reverse().join('/')}\nEmail: ${v.email}\nĐiện thoại: ${v.phone}\nNơi ở: ${v.addr}, ${v.city}\nTài khoản chứng khoán: ${acct}\nMã hồ sơ: HND-REG:${b64e(keep)}`}
function regDone(v){const t=regText(v);$('m-body').innerHTML=`<h2 id="m-title">Còn một bước: gửi đăng ký cho HanaDollars</h2><p>Thông tin đã được lưu trên trình duyệt này. Hãy gửi nội dung dưới đây cho HanaDollars để được cấp mã kích hoạt.</p>
 <textarea readonly rows="9" id="r-txt" style="font-size:14px">${esc(t)}</textarea>
 <div class="btns"><button class="pri" id="r-copy">Sao chép thông tin đăng ký</button>${CFG.email?`<a class="btn" href="mailto:${esc(CFG.email)}?subject=${encodeURIComponent('Đăng ký HanaDollars Stock Analyzer')}&body=${encodeURIComponent(t)}">Gửi qua email</a>`:''}${CFG.zalo?`<a class="btn" href="https://zalo.me/${esc(CFG.zalo)}">Mở Zalo HanaDollars</a>`:''}</div>
 <p class="hint">Gửi tới ${CFG.email?'email <b>'+esc(CFG.email)+'</b>'+(CFG.zalo?' hoặc Zalo <b>'+esc(CFG.zalo)+'</b>':''):'kênh liên hệ trên <a href="'+CFG.web+'">hanadola.com</a>'}. Khi nhận được mã, bấm “Đăng nhập” và nhập email cùng mã kích hoạt.</p>
 <div class="btns"><button data-open="login">Tôi đã nhận mã – Đăng nhập</button></div>`;$('r-copy').onclick=()=>copy(t,'Đã sao chép – dán vào email hoặc Zalo gửi HanaDollars')}
const closeModal=()=>{$('ov').hidden=true};
$('m-x').onclick=closeModal;$('ov').addEventListener('click',e=>{if(e.target.id==='ov')closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ov').hidden)closeModal()});
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();openModal(o.dataset.open)}});

/* ================= quản trị (chủ sở hữu) ================= */
function renderAdmin(){const el=$('admin');if(!OWNER){el.innerHTML=`<div class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg><h2 style="margin-top:12px;justify-content:center">Đăng nhập quản trị</h2><p class="lead" style="margin-inline:auto">Dành cho chủ sở hữu HanaDollars để cấp mã kích hoạt cho khách hàng.</p><form id="f-adm" style="max-width:360px;margin:0 auto"><label class="f" style="text-align:left">Mật khẩu quản trị<input type="password" id="adm-pw" autocomplete="current-password"></label><p class="err" id="adm-err"></p><button class="pri" type="submit" style="width:100%">Vào trang quản trị</button></form></div>`;
  $('f-adm').onsubmit=e=>{e.preventDefault();if(pwHash($('adm-pw').value)===CFG.adminHash){ls.set('hnd-admin',CFG.adminHash);OWNER=true;refreshGate();renderAdmin();toast('Đã vào trang quản trị')}else $('adm-err').textContent='Mật khẩu không đúng'};return}
 const log=ls.get('hnd-admin-log')||[];
 el.innerHTML=`<h2>Quản trị: cấp mã kích hoạt</h2><p class="lead">Dán nội dung đăng ký khách gửi (có dòng “Mã hồ sơ: HND-REG:…”) hoặc nhập email, chọn thời hạn rồi tạo mã. Danh sách khách được lưu trên trình duyệt này của bạn.</p>
 <div class="cols"><div class="card"><label class="f">Nội dung đăng ký của khách<textarea id="a-in" rows="6"></textarea></label><div class="igrid" style="margin-top:10px"><label class="f">Họ tên<input id="a-name"></label><label class="f">Email *<input id="a-email" type="email"></label><label class="f">Thời hạn<select id="a-dur"><option value="1">1 tháng</option><option value="3">3 tháng</option><option value="6">6 tháng</option><option value="12" selected>12 tháng</option><option value="0">Vĩnh viễn</option></select></label></div><p class="err" id="a-err"></p><div class="btns"><button class="pri" id="a-go">Tạo mã kích hoạt</button></div><div id="a-out"></div></div>
 <div class="card"><h3>Kiểm tra mã</h3><div class="igrid" style="margin-top:10px"><label class="f">Email<input id="c-email"></label><label class="f">Mã<input id="c-code"></label></div><div class="btns"><button id="c-go">Kiểm tra</button></div><p id="c-out"></p></div></div>
 <div class="card" style="margin-top:18px"><h3>Đổi mật khẩu quản trị</h3><p class="hint">Nhập mật khẩu mới, sau đó mở file HTML bằng trình soạn thảo, tìm <b>adminHash</b> và thay bằng mã băm bên dưới.</p><div class="igrid"><label class="f">Mật khẩu mới<input id="np" type="password" autocomplete="new-password"></label></div><p id="np-out" style="font-weight:700"></p></div><h3 style="margin-top:26px">Khách hàng đã cấp mã (${log.length})</h3><div class="btns"><button id="a-tsv">Sao chép danh sách dán vào Excel</button></div>
 <div class="scroll card" style="padding:6px 12px"><table class="stack"><thead><tr><th>Ngày cấp</th><th>Họ tên</th><th>Email</th><th>Điện thoại</th><th>Ngày sinh</th><th>Nơi ở</th><th>TK chứng khoán</th><th>Mã</th><th></th></tr></thead><tbody>${log.map((r,i)=>`<tr><td>${esc(new Date(r.at).toLocaleDateString('vi-VN'))}</td><td style="text-align:left">${esc(r.name)}</td><td>${esc(r.email)}</td><td>${esc(r.phone||'')}</td><td>${esc(r.dob||'')}</td><td style="white-space:normal;text-align:left">${esc([r.addr,r.city].filter(Boolean).join(', '))}</td><td style="white-space:normal;text-align:left">${esc(r.acct||'')}</td><td><b>${esc(r.code)}</b></td><td><button data-del="${i}" aria-label="Xóa ${esc(r.name)}">Xóa</button></td></tr>`).join('')||'<tr><td colspan="9" class="hint">Chưa có khách hàng.</td></tr>'}</tbody></table></div>`;
 let parsed={};
 $('np').oninput=()=>{const v=$('np').value;$('np-out').textContent=v.length>=8?`adminHash:'${pwHash(v)}'`:(v?'Mật khẩu cần ít nhất 8 ký tự':'')};
 $('a-in').oninput=()=>{const m=$('a-in').value.match(/HND-REG:([A-Za-z0-9+/=]+)/);if(m){try{parsed=b64d(m[1]);$('a-name').value=parsed.name||'';$('a-email').value=parsed.email||''}catch(e){parsed={}}}};
 $('a-go').onclick=()=>{const em=$('a-email').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){$('a-err').textContent='Email chưa hợp lệ';return}$('a-err').textContent='';const mo=+$('a-dur').value,code=makeCode(em,mo),name=$('a-name').value.trim()||parsed.name||'';
  const rec=Object.assign({},parsed.email&&parsed.email.toLowerCase()===em.toLowerCase()?parsed:{},{name,email:em,code,at:new Date().toISOString()});const lg=ls.get('hnd-admin-log')||[];lg.unshift(rec);ls.set('hnd-admin-log',lg);
  const msg=`Chào ${name||'bạn'}, HanaDollars gửi bạn mã kích hoạt HanaDollars Stock Analyzer:\n\n${code}\n\nCách dùng: mở công cụ, bấm “Đăng nhập”, nhập email ${em} và mã trên. ${mo?`Mã có hiệu lực ${mo} tháng.`:'Mã không giới hạn thời gian.'}\nCảm ơn bạn đã tin dùng HanaDollars!`;
  renderAdmin();$('a-out').innerHTML=`<p class="ok" style="font-weight:700;font-size:20px">${esc(code)}</p><textarea readonly rows="6" id="a-msg" style="font-size:14px">${esc(msg)}</textarea><div class="btns"><button class="pri" id="a-cp">Sao chép tin nhắn gửi khách</button></div>`;$('a-cp').onclick=()=>copy(msg)};
 $('c-go').onclick=()=>{const r=verifyCode($('c-email').value,$('c-code').value);$('c-out').innerHTML=r.ok?`<span class="ok">Mã hợp lệ${r.until?' đến '+r.until.toLocaleDateString('vi-VN'):' (vĩnh viễn)'}.</span>`:`<span class="dn">${esc(r.msg)}</span>`};
 $('a-tsv').onclick=()=>copy(['Ngày cấp\tHọ tên\tEmail\tĐiện thoại\tNgày sinh\tĐịa chỉ\tTỉnh/TP\tTài khoản CK\tMã',...log.map(r=>[new Date(r.at).toLocaleDateString('vi-VN'),r.name,r.email,r.phone,r.dob,r.addr,r.city,r.acct,r.code].map(x=>String(x??'').replace(/\t|\n/g,' ')).join('\t'))].join('\n'),'Đã sao chép – dán vào Excel/Google Sheets');
 el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const lg=ls.get('hnd-admin-log')||[];lg.splice(+b.dataset.del,1);ls.set('hnd-admin-log',lg);renderAdmin()})}

/* ================= trang chủ & demo ================= */
const DA=analyze(fixS(clone(SAMPLE)));
/* ================= trang chủ phong cách điện ảnh ================= */
let SEED=7;const rnd=()=>(SEED=(SEED*16807)%2147483647)/2147483647;
function isoSVG(dark){const OX=300,OY=330,W=260,Dd=260,P=(x,y,z)=>[(x-y)*.866+OX,(x+y)*.5-z+OY],pts=a=>a.map(p=>P(...p).map(v=>v.toFixed(1)).join(',')).join(' ');
 const C=dark?{t:'rgba(0,229,255,.07)',l:'#0e171b',r:'#0a1013',s:'rgba(0,229,255,.55)',txt:'#dff9ff',ln:'rgba(255,255,255,.35)'}:{t:'#ffffff',l:'#dfe4e8',r:'#cfd6dc',s:'#aeb7bf',txt:'#0b0d0f',ln:'#9aa3ab'};
 const box=(x,y,z,w,d,h,top,lf,rt,st)=>`<polygon points="${pts([[x,y+d,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x,y+d,z]])}" fill="${lf}" stroke="${st||'none'}" stroke-width=".8"/><polygon points="${pts([[x+w,y,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x+w,y,z]])}" fill="${rt}" stroke="${st||'none'}" stroke-width=".8"/><polygon points="${pts([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]])}" fill="${top}" stroke="${st||'none'}" stroke-width=".8"/>`;
 const L=[{z:0,n:'Báo cáo tài chính'},{z:120,n:'Phân tích & chấm điểm'},{z:240,n:'Định giá & kế hoạch'}];let s='';
 L.forEach((ly,k)=>{const z=ly.z,h=18,zt=z+h;
  if(k)[[0,0],[W,0],[0,Dd],[W,Dd]].forEach(([x,y])=>{const a=P(x,y,zt-120),b=P(x,y,z);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${C.ln}" stroke-dasharray="3 5"/>`});
  s+=box(0,0,z,W,Dd,h,C.t,C.l,C.r,C.s);
  const items=[];
  if(k===0){for(let i=0;i<3;i++)for(let j=0;j<3;j++)items.push([30+i*75,30+j*75,()=>{const x=30+i*75,y=30+j*75;let o=box(x,y,zt,58,58,3,dark?'#eaf6f8':'#fff',dark?'#9fb3b8':'#d4dade',dark?'#7f9499':'#c3cad0');for(let r=0;r<4;r++){const a=P(x+8,y+10+r*11,zt+3.5),b=P(x+8+(r===0?42:30+((i+j+r)%3)*6),y+10+r*11,zt+3.5);o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${r===0?'#00a8bd':'#9aa3ab'}" stroke-width="1.6"/>`}return o}])}
  if(k===1){[22,34,28,46,58,72].forEach((hh,i)=>items.push([20+i*38,100,()=>box(20+i*38,100,zt,24,60,hh,'#5cf6c8',dark?'#0f8f86':'#2bc7b0',dark?'#0a6a63':'#1fa592')]))}
  if(k===2){[[30,1],[24,0],[40,1],[36,1],[22,0],[50,1],[44,0],[62,1]].forEach(([hh,u],i)=>items.push([18+i*30,90+(i%2)*40,()=>{const x=18+i*30,y=90+(i%2)*40,c=u?['#3ef0a6','#1db57a','#13915f']:['#ff7a86','#d94a58','#b13845'];const a=P(x+7,y+7,zt+hh+12),b=P(x+7,y+7,zt);return`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c[1]}" stroke-width="1.5"/>`+box(x,y,zt+4,14,14,hh,...c)}]))}
  items.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])).forEach(it=>s+=it[2]());
  const a=P(W,0,z+h/2);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${OX+300}" y2="${a[1]}" stroke="${C.ln}"/><circle cx="${OX+300}" cy="${a[1]}" r="3.5" fill="${dark?'#00e5ff':'#0b0d0f'}"/><text x="${OX+310}" y="${a[1]+5}" fill="${C.txt}" font-size="15" font-weight="700" font-family="Be Vietnam Pro">${ly.n}</text>`});
 return`<svg class="iso" viewBox="0 0 800 640" role="img" aria-label="Ba lớp của công cụ: báo cáo tài chính, phân tích chấm điểm, định giá và kế hoạch">${s}</svg>`}
const HW=[{l:'Đọc',w:'đọc.',t:'Đọc báo cáo tự động',d:'Tải nhiều file BCTC PDF, Word, Excel cùng lúc. Doanh thu, lợi nhuận, tài sản, nợ vay, dòng tiền được nhận diện theo từng năm.',c:'#063b44'},
 {l:'Chấm điểm',w:'chấm điểm.',t:'Chấm điểm 5 trụ cột',d:'Tăng trưởng, sinh lời, sức khỏe tài chính, dòng tiền và định giá, kèm Piotroski F-Score và Altman Z-Score.',c:'#073d2f'},
 {l:'Định giá',w:'định giá.',t:'Giá trị hợp lý của cổ phiếu',d:'P/E, P/B so sánh ngành, chiết khấu dòng tiền DCF và công thức Graham cho biết giá hiện tại rẻ, hợp lý hay đắt.',c:'#3a2c06'},
 {l:'Hành động',w:'hành động.',t:'Kế hoạch vốn và chốt lời',d:'Số cổ phiếu nên mua, 3 đợt giải ngân, giá cắt lỗ và các mức chốt lời được tính sẵn cho số vốn của bạn.',c:'#2a0c3a'}];
const WHAT_IMG=['/assets/img/what-1-doc.webp','/assets/img/what-2-score.webp','/assets/img/what-3-value.webp','/assets/img/what-4-plan.webp'];
function motif(i,c){SEED=11+i*97;let s=`<defs><radialGradient id="mg${i}" cx="50%" cy="55%" r="70%"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#04080b"/></radialGradient></defs><rect width="1600" height="900" fill="url(#mg${i})" fill-opacity=".55"/>`;const st='rgba(0,229,255,.32)';
 if(i===0)for(let k=0;k<26;k++){const x=rnd()*1600,y=rnd()*900,r=-25+rnd()*50,sz=60+rnd()*110;s+=`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${r.toFixed(0)})" opacity="${(.25+rnd()*.6).toFixed(2)}"><rect width="${sz}" height="${sz*1.3}" rx="6" fill="rgba(255,255,255,.04)" stroke="${st}"/>${[.18,.32,.44,.56,.68].map((f,j)=>`<line x1="${sz*.12}" x2="${sz*(j?.6+rnd()*.25:.8)}" y1="${sz*1.3*f}" y2="${sz*1.3*f}" stroke="${j?'rgba(255,255,255,.3)':'#00e5ff'}" stroke-width="${j?2:3}"/>`).join('')}</g>`}
 if(i===1){[[0,35,'#ff6b57'],[35,50,'#ffb14a'],[50,65,'#ffd34a'],[65,80,'#9be15d'],[80,100,'#3ddc84']].forEach(([a,b,col])=>[260,380,500,620].forEach((R,j)=>{const A=v=>Math.PI*(1-v/100),p=v=>[800+R*Math.cos(A(v)),720-R*Math.sin(A(v))],[x1,y1]=p(a+.8),[x2,y2]=p(b-.8);s+=`<path d="M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}" stroke="${col}" stroke-width="${j?6:22}" fill="none" opacity="${j?.25:.7}"/>`}));s+=`<line x1="800" y1="720" x2="${800+230*Math.cos(Math.PI*.26)}" y2="${720-230*Math.sin(Math.PI*.26)}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>`}
 if(i===2){const v=[1150,640,980,1060,900];v.forEach((w,j)=>s+=`<rect x="220" y="${180+j*120}" width="${w}" height="56" rx="10" fill="${j===4?'rgba(61,220,132,.35)':'rgba(0,229,255,.16)'}" stroke="${j===4?'#3ddc84':st}"/>`);s+=`<rect x="760" y="140" width="210" height="640" fill="rgba(61,220,132,.08)" stroke="#3ddc84" stroke-dasharray="10 10"/><line x1="1010" x2="1010" y1="120" y2="800" stroke="#ff6b57" stroke-width="6"/>`}
 if(i===3){let d='M80 760',y=760;for(let x=80;x<=1540;x+=40){y=Math.max(140,Math.min(800,y-8+(rnd()-.42)*60));d+=` L${x} ${y.toFixed(0)}`}[[200,'#3ddc84'],[300,'#3ddc84'],[420,'#3ddc84'],[560,'#ffd34a'],[640,'#ffd34a'],[780,'#ff6b57']].forEach(([yy,col])=>s+=`<line x1="0" x2="1600" y1="${yy}" y2="${yy}" stroke="${col}" stroke-width="2" stroke-dasharray="14 12" opacity=".55"/>`);s+=`<path d="${d}" stroke="#00e5ff" stroke-width="5" fill="none" opacity=".75"/>`}
 return`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`}
const HP=[{t:'Tăng trưởng',d:'Tốc độ tăng doanh thu, lợi nhuận bình quân nhiều năm và mức độ đều đặn của tăng trưởng. Trọng số 20%.'},{t:'Khả năng sinh lời',d:'ROE, ROA và biên lợi nhuận ròng cho thấy doanh nghiệp dùng vốn của cổ đông hiệu quả đến đâu. Trọng số 25%.'},{t:'Sức khỏe tài chính',d:'Vay nợ trên vốn chủ, khả năng thanh toán, khả năng trả lãi vay và Altman Z-Score. Trọng số 20%.'},{t:'Dòng tiền',d:'Lợi nhuận có thực sự về thành tiền không: dòng tiền kinh doanh so với LNST và dòng tiền tự do. Trọng số 15%.'},{t:'Định giá',d:'Giá hiện tại so với giá trị hợp lý từ 4 phương pháp định giá. Trọng số 20%.'}];
const CARD_IMG=['/assets/img/card-1-growth.webp','/assets/img/card-2-profit.webp','/assets/img/card-3-health.webp','/assets/img/card-4-cashflow.webp','/assets/img/card-5-valuation.webp'];
function cardArt(i){SEED=301+i*53;let s=`<defs><radialGradient id="cg${i}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${['#0b4a55','#0b4a3c','#3a1f4f','#0b3550','#4a3a0b'][i]}"/><stop offset="1" stop-color="#07090b"/></radialGradient></defs><rect width="400" height="440" fill="url(#cg${i})" fill-opacity=".5"/>`;
 if(i===0)[60,90,80,130,170,210].forEach((h,k)=>s+=`<rect x="${70+k*44}" y="${330-h}" width="28" height="${h}" rx="5" fill="#5cf6c8" opacity="${.35+k*.1}"/>`);
 if(i===1){s+=`<circle cx="200" cy="200" r="110" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="26"/><circle cx="200" cy="200" r="110" fill="none" stroke="#5cf6c8" stroke-width="26" stroke-dasharray="${2*Math.PI*110*.68} 999" transform="rotate(-90 200 200)" stroke-linecap="round"/><text x="200" y="215" text-anchor="middle" fill="#fff" font-size="44" font-weight="800" font-family="Be Vietnam Pro">ROE</text>`}
 if(i===2){s+=`<path d="M200 80 L310 120 V220 C310 290 260 335 200 360 C140 335 90 290 90 220 V120 Z" fill="rgba(0,229,255,.12)" stroke="#00e5ff" stroke-width="4"/><path d="M150 215 l35 35 l70 -80" stroke="#5cf6c8" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
 if(i===3)for(let k=0;k<5;k++){let d=`M20 ${140+k*44}`;for(let x=20;x<=380;x+=20)d+=` L${x} ${(140+k*44+Math.sin(x/40+k)*18).toFixed(0)}`;s+=`<path d="${d}" stroke="${k%2?'#5cf6c8':'#00e5ff'}" stroke-width="3" fill="none" opacity="${.3+k*.14}"/>`}
 if(i===4){s+=`<path d="M80 290 A120 120 0 0 1 320 290" stroke="url(#gg)" stroke-width="26" fill="none"/><defs><linearGradient id="gg"><stop offset="0" stop-color="#3ddc84"/><stop offset=".55" stop-color="#ffd34a"/><stop offset="1" stop-color="#ff6b57"/></linearGradient></defs><line x1="200" y1="290" x2="140" y2="200" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="200" cy="290" r="12" fill="#fff"/>`}
 return`<svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`}
function renderHome(){const A=DA,rc=recOf(A);
 $('home-card').innerHTML=`${gaugeSVG(A.total)}<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px"><div><div style="font-family:"Be Vietnam Pro";font-weight:800;font-size:26px;color:#fff">DEMO</div><div style="color:#8fa3a8;font-size:13px">Báo cáo mẫu · dữ liệu giả lập</div></div><span class="rec" style="margin:0;background:${rc[1]};font-size:17px">${rc[0]}</span></div><div class="fvbar"><div class="tr"><div class="pin" style="left:${pinPos(A)}%"></div></div><div class="fvlab"><span>Giá ${vnd(A.I.price)}</span><span>Hợp lý ${vnd(A.fv)}</span></div></div><div class="board" style="margin-top:14px">${[['ROE',pc(A.L.roe)],['Tăng trưởng LN',pc(A.niC)+'/năm'],['F-Score',A.pS+'/9']].map(([l,v])=>`<div><span>${l}</span><b class="g">${v}</b></div>`).join('')}</div>`;
 // ruộng nến
 SEED=42;const rows=[];for(let r=0;r<12;r++){let h='';for(let c=0;c<46;c++){const b=6+rnd()*34,w=b+6+rnd()*14,u=rnd()>.42;h+=`<div class="hx-c ${u?'u':'d'}" style="height:${w.toFixed(0)}px"><i style="top:0;bottom:0"></i><b style="top:${((w-b)/2).toFixed(0)}px;height:${b.toFixed(0)}px"></b></div>`}rows.push(`<div class="hx-row">${h}</div>`)}
 $('hx-field').innerHTML='<div class="hx-strip">'+rows.join('')+rows.join('')+'</div>';
 $('hx-bgs').innerHTML=HW.map((x,i)=>`<div class="hx-bg${i?'':' on'}" style="background-image:url(${WHAT_IMG[i]})">${motif(i,x.c)}</div>`).join('');
 $('hx-list').innerHTML=HW.map((x,i)=>`<li data-i="${i}">${x.l}</li>`).join('');
 $('hx-list').onclick=e=>{const li=e.target.closest('li');if(!li)return;const s=$('hx-what'),top=s.getBoundingClientRect().top+scrollY;scrollTo({top:top+(+li.dataset.i+.5)/4*(s.offsetHeight-innerHeight),behavior:'smooth'})};
 $('hx-acc').innerHTML=HP.map((p,i)=>`<button class="hx-card${i?'':' on'}" data-i="${i}" aria-label="${p.t}" style="background-image:url(${CARD_IMG[i]})">${cardArt(i)}<span class="vt">${p.t}</span><span class="ttl">${p.t}</span></button>`).join('');
 const setP=i=>{$('hx-acc').querySelectorAll('.hx-card').forEach((c,k)=>c.classList.toggle('on',k===i));$('hx-mt').textContent=HP[i].t;$('hx-md').textContent=HP[i].d};setP(0);
 $('hx-acc').addEventListener('click',e=>{const c=e.target.closest('.hx-card');if(c)setP(+c.dataset.i)});$('hx-acc').addEventListener('mouseover',e=>{const c=e.target.closest('.hx-card');if(c&&matchMedia('(hover:hover)').matches)setP(+c.dataset.i)});
 $('hx-iso1').innerHTML=isoSVG(false);$('hx-iso2').innerHTML=isoSVG(false);
 const R=A.R,mx=Math.max(...R.map(r=>r.rev));$('hx-mini').innerHTML=`<svg viewBox="0 0 360 240" style="width:100%;height:auto" role="img" aria-label="Doanh thu và lợi nhuận DEMO qua các năm"><text x="0" y="16" fill="#fff" font-size="14" font-weight="700" font-family="Be Vietnam Pro">DEMO · Doanh thu & LNST</text>${R.map((r,i)=>{const x=20+i*68,h1=r.rev/mx*170,h2=r.ni/mx*170;return`<rect x="${x}" y="${215-h1}" width="22" height="${h1}" rx="3" fill="#00e5ff" opacity=".75"/><rect x="${x+26}" y="${215-h2}" width="22" height="${h2}" rx="3" fill="#ffc83d"/><text x="${x+24}" y="235" fill="#8fa3a8" font-size="11" text-anchor="middle" font-family="Be Vietnam Pro">${esc(r.y)}</text>`}).join('')}</svg>`;
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15}):null;
 document.querySelectorAll('.hx-rv').forEach(el=>io?io.observe(el):el.classList.add('in'))}
let hwI=0;
function setHW(i){hwI=i;$('hx-list').querySelectorAll('li').forEach((l,k)=>l.classList.toggle('on',k===i));$('hx-bgs').querySelectorAll('.hx-bg').forEach((b,k)=>b.classList.toggle('on',k===i));$('hx-word').textContent=HW[i].w;$('hx-wt').textContent=HW[i].t;$('hx-wd').textContent=HW[i].d;$('hx-p1').textContent='0'+(i+1)}
function hxScroll(){document.body.classList.toggle('scrolled',scrollY>40);if(cur!=='trang-chu')return;const s=$('hx-what'),r=s.getBoundingClientRect(),pr=clamp(-r.top/Math.max(1,r.height-innerHeight),0,.9999),i=Math.floor(pr*4);$('hx-pbar').style.width=(pr*100).toFixed(1)+'%';if(i!==hwI)setHW(i)}
addEventListener('scroll',hxScroll,{passive:true});
function renderDemo(){const el=$('rep-demo');el.querySelectorAll('svg[data-c]').forEach(s=>RO.unobserve(s));el.innerHTML=reportHTML(DA,SAMPLE,'demo');bindCharts(el,DA)}

/* ================= điều hướng ================= */
const VIEWS=['trang-chu','demo','phan-tich','ke-hoach','kien-thuc','quan-tri'];let cur='';
function route(){let v=(location.hash||'').slice(1);if(!VIEWS.includes(v))v='trang-chu';
 if(v!==cur){cur=v;document.body.classList.toggle('home-on',v==='trang-chu');document.querySelectorAll('[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));window.scrollTo(0,0)}
 if(v==='demo'&&!renderDemo.done){renderDemo.done=1;renderDemo()}
 if(v==='ke-hoach'&&unlocked()){const p=ls.get('hnd-plan');if(p&&!route.pl){route.pl=1;PIN.forEach(k=>{if(p[k]!=null)$(k).value=p[k]})}if(!$('p-fv').value)planSync();else renderPlan()}
 if(v==='quan-tri')renderAdmin()}
addEventListener('hashchange',route);
renderKnow();renderHome();refreshGate();route();setHW(0);hxScroll();
if(window.__HND_TEST)window.__HND_TEST={extract,mergeInto,analyze,makeCode,verifyCode,lineCells,getT:()=>T,renderPlan,planSync};
// tính năng nền tảng: nhận diện chủ sở hữu, AI đọc báo cáo
(async()=>{try{if(!window.claude||!window.claude.use)return;
 const [u,smp]=await Promise.all([window.claude.use('user').catch(()=>null),window.claude.use('sample').catch(()=>null)]);
 if(smp){SAMPLER=smp;aiBtn()}
 if(u){let o=false;try{o=!!(await u.isOwner())}catch(e){}if(o){OWNER=true;refreshGate();route()}}}catch(e){}})();
}
