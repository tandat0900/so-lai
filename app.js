'use strict';{
const DAY=864e5,$=i=>document.getElementById(i),TABS=['bao-loc','phat-loc','so-sanh','dong-tien','ke-hoach','lai-suat'],CALC=['bao-loc','phat-loc','so-sanh'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=s=>{const[a,b,c]=s.split('-').map(Number);return Date.UTC(a,b-1,c)},iso=t=>new Date(t).toISOString().slice(0,10);
const addM=(t,n)=>{const d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+n;return Date.UTC(y,m,Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate()))};
const now=()=>{const d=new Date;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
const WD=['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'],wd=t=>WD[new Date(t).getUTCDay()];
const dm=t=>{const d=new Date(t);return d.getUTCDate()+'/'+(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()};
const F=n=>Math.round(n).toLocaleString('vi-VN'),V=n=>F(n)+'\u00a0₫',R=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})+'%';
const N=s=>{const v=parseFloat(String(s??'').replace(',','.'));return isFinite(v)?v:null};
const HOL=[['2027-01-01','2027-01-01','Tết Dương lịch'],['2027-02-04','2027-02-10','Tết Nguyên đán'],['2027-04-16','2027-04-16','Giỗ Tổ Hùng Vương'],['2027-04-30','2027-05-03','lễ 30/4 và 1/5'],['2027-07-27','2027-07-27','ngày Thương binh liệt sĩ'],['2027-09-02','2027-09-03','Quốc khánh'],['2027-11-24','2027-11-24','ngày Văn hóa Việt Nam']];
const hol=t=>HOL.find(h=>P(h[0])<=t&&t<=P(h[1])),shut=t=>new Date(t).getUTCDay()===0?'Chủ nhật':hol(t)?.[2];
const next=t=>{while(shut(t))t+=DAY;return t},prev=t=>{while(shut(t))t-=DAY;return t};

const BUILT=[
 {id:'bl-hang',k:'bl',name:'Bảng theo hạng hội viên',ref:1,from:'2026-08-17',to:'',rt:{khac:[.5,4.8,6.7,6.9,7.1,7.5],ins:[.5,4.9,7,7.2,7.4,7.8],pri:[.5,5,7.1,7.3,7.5,8]},note:'Đọc trên web Techcombank ngày 26/12/2026, trang không ghi ngày hiệu lực'},
 {id:'bl-vang',k:'bl',name:'Tuần Vàng',from:'2026-12-21',to:'2026-12-31',r:[.5,5,7.8,7.8,8.4,8.8],note:'Áp dụng khi mua từ 21/12 đến 31/12/2026'},
 {id:'pl-1105',k:'pl',name:'Biểu niêm yết',from:'2026-11-05',to:'',r:[4.25,4.55,6.05,6.25,5.35],note:'Khách hàng thường, dưới 1 tỷ đồng'}];
const BLN=['Dưới 15 ngày','15 ngày','1 tháng','2 tháng','3–5 tháng','6 tháng'],PLN=['1–2 tháng','3–5 tháng','6–11 tháng','12 tháng','13–36 tháng'],CAP={3:4.75,6:8.4,12:8.6};
let docs=[],S;
const book=k=>[...BUILT,...docs.filter(d=>d.kind==='rate')].filter(d=>d.k===k);
const find=(k,t)=>{const all=book(k).map((b,i)=>({...b,i})),ok=all.filter(b=>P(b.from)<=t&&(!b.to||P(b.to)>=t)).sort((a,b)=>P(b.from)-P(a.from)||b.i-a.i)[0];if(ok)return ok;const c=all.sort((a,b)=>Math.abs(P(a.from)-t)-Math.abs(P(b.from)-t))[0];return{...c,far:1}};
const blR=t=>{const b=find('bl',t);return b.rt?b.rt[S.tier]:b.r};
const idx=(a,b)=>{const d=(b-a)/DAY;return d<15?0:b<addM(a,1)?1:b<addM(a,2)?2:b<addM(a,3)?3:b<addM(a,6)?4:5};
const blI=(p,r,a,b,cp)=>{if(b<=a)return 0;const e=addM(a,6);if(b<=e)return p*(b-a)/DAY*r[idx(a,b)]/36500;return p*(e-a)/DAY*r[5]/36500+p*(cp||0)/36500*(b-e)/DAY};
const pi=m=>m<3?0:m<6?1:m<12?2:m===12?3:4;
const plR=(t,m,bonus)=>{const b=find('pl',t).r[pi(m)];return bonus&&CAP[m]?Math.max(b,Math.min(b+(N(S.plPP)||0),CAP[m])):b};
const plCyc=(p,a,m,r1,re,n)=>{const o=[];let q=p;for(let i=0;i<=n;i++){const f=addM(a,m*i),t=addM(a,m*(i+1)),r=i?re:r1,x=q*r/36500*(t-f)/DAY;o.push({f,t,p:q,r,x});q+=x}return o};
const plAt=(cy,t,k,p)=>{let s=0;for(const c of cy){if(t>=c.t)s+=c.x;else{if(t>c.f)s+=c.p*k/36500*(t-c.f)/DAY;return s}}return s};
const elig=t=>{const d=new Date(t),e=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),0);return !docs.some(x=>x.kind==='pos'&&x.k==='pl'&&P(x.start)<=e&&P(x.done||x.end)>e)};

const def=()=>{const t=now(),b=next(t);return{tab:'bao-loc',tier:'khac',blAmt:1e7,blBuy:iso(b),blSell:iso(addM(b,6)),blDate:'',blOv:'',blOvI:-1,blCp:'',plAmt:1e7,plStart:iso(t),plDate:'',plTerm:12,plBonus:true,plPP:'1,5',plOv:'',plOvT:0,plN:'0',plRe:'',kkh:'0,1',plW:0,cAmt:1e7,cStart:iso(b),cTerm:'12',cNeed:90,bl2:'',pl2:'',needs:[{n:'Chi Tết',a:5e6,d:'2027-02-03'},{n:'Để dành một năm',a:1e7,d:iso(addM(b,12))}],mAdd:1e6,mN:12,mP:1e7,mR:'7',fOpen:'',fK:'pl',fAmt:1e7,fStart:iso(t),fEnd:iso(addM(t,6)),fR:'',fX:'',fN:'',recv:'',kAmt:1e7,kRate:'6,05',kStart:iso(addM(t,-3)),kTerm:'12',kOut:iso(t),kWhy:'move',kNew:'',kNeed:5e6,kLoan:'',lAmt:2e7,lN:'4',lGap:'3',gWant:5e7,gDate:iso(addM(t,24)),gHave:1e7,gRate:'7',gInf:'4,44',nK:'bl',nF:iso(t),nT:'',nV:['','','','','','']}};
const KEEP=['tier','blAmt','plAmt','plTerm','plBonus','plPP','kkh','cAmt','cTerm','needs','mAdd','mN','mP','mR','lAmt','lN','lGap','gWant','gHave','gRate','gInf'];
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};

// Rút gọn số tiền cho trục biểu đồ.
const short=v=>{const[d,u]=v>=1e9?[1e9,' tỷ']:v>=1e6?[1e6,' tr']:[1e3,' k'];return (v/d).toLocaleString('vi-VN',{maximumFractionDigits:2})+u};
function chart(id,o){const s=$(id),w=s.clientWidth,h=s.clientHeight;if(!w)return;const pad=26,top=20,X=d=>d/o.max*w,Y=v=>h-pad-(o.top?v/o.top:0)*(h-pad-top);let g='';
 const raw=o.top/3,e=10**Math.floor(Math.log10(raw)),sp=[1,2,2.5,5,10].map(x=>x*e).find(x=>x>=raw);let lab='';
 for(let v=sp;o.top>=100&&v<=o.top;v+=sp){const y=Y(v).toFixed(1);g+=`<path d="M0 ${y}H${w}" stroke="var(--line)"/>`;lab+=`<text x="0" y="${y-5}" font-size="12" fill="var(--mut)">${short(v)}</text>`}
 for(const a of o.areas){let p=`M0 ${h-pad}`;const st=Math.max(1,Math.floor(o.max/400));for(let d=0;d<=o.max;d+=st)p+=`L${X(d).toFixed(1)} ${Y(a.f(d)).toFixed(1)}`;p+=`L${w} ${Y(a.f(o.max)).toFixed(1)}`;if(a.fill)g+=`<path d="${p}L${w} ${h-pad}Z" fill="${a.fill}"/>`;g+=`<path d="${p}" fill="none" stroke="${a.c}" stroke-width="2.5" stroke-linejoin="round"${a.dash?' stroke-dasharray="6 5"':''}/>`}
 g+=lab+`<path d="M0 ${h-pad}H${w}" stroke="var(--edge)"/>`;
 let last=-99;for(const m of o.ticks){const x=X(m[0]),end=x>w-60,tx=end?w:x;if(tx-last<62&&!end)continue;last=tx;g+=`<text x="${end?w:Math.max(0,x)}" y="${h-6}" text-anchor="${end?'end':x<30?'start':'middle'}" font-size="13" fill="var(--mut)">${m[1]}</text>`}
 const x=Math.max(9,Math.min(w-9,X(o.at))),y=Y(o.val);g+=`<path d="M${x} ${top-14}V${h-pad}" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="7" fill="var(--card)" stroke="var(--ink)" stroke-width="3"/>`;
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=g;s._max=o.max}
const chips=(id,v)=>{for(const b of document.querySelectorAll(`[data-set^="${id}:"]`))b.setAttribute('aria-pressed',+b.dataset.set.split(':')[1]===v)};

const big=(id,v)=>{const e=$(id),t=F(v);e.innerHTML=t+' <small>₫</small>';e.classList.toggle('long',t.length>9)};
const tips=(id,a)=>$(id).innerHTML=a.filter(Boolean).map(x=>`<li${x[1]?' class="w2"':''}>${x[0]}</li>`).join('');
const srcL=(b,t)=>`Đang dùng: ${esc(b.name)}, từ ${dm(P(b.from))}${b.to?' đến '+dm(P(b.to)):''}${b.note?'. '+esc(b.note):''}${b.far?'. Chưa có biểu cho ngày '+dm(t)+', đây là biểu gần nhất':''}${b.ref?'. Đây là mức tham khảo, nên cập nhật ở mục Lãi suất':''}.`;
let blCtx,plCtx;

function rBL(){const a=P(S.blBuy);let b=P(S.blSell);if(b<=a)b=a+DAY;const td=S.blDate?P(S.blDate):a,bk=find('bl',td),i=idx(a,b),r=[...blR(td)],ov=N(S.blOv);if(ov!==null&&S.blOvI===i)r[i]=ov;
 const e=addM(a,6),cp=N(S.blCp),d=(b-a)/DAY,p=S.blAmt,x=blI(p,r,a,b,cp),max=Math.max((e-a)/DAY,d);blCtx={a,b,r,x,p};
 big('blBig',x);$('blSub').textContent=`tiền lãi sau ${d} ngày, bán ${wd(b)} ${dm(b)}`+(b>e?'':`, lợi suất ${R(r[i])}/năm`);
 $('blTot').innerHTML=`<span>Nhận về <b>${V(p+x)}</b></span><span>Trung bình <b>${V(x/d)}</b> mỗi ngày</span>`;
 chart('blCh',{max,top:Math.max(blI(p,r,a,a+max*DAY,cp),1),areas:[{f:q=>blI(p,r,a,a+q*DAY,cp),c:'var(--bl-l)',fill:'var(--bl-s)'}],ticks:[[0,'Mua'],...[1,2,3,6,9,12].map(m=>[(addM(a,m)-a)/DAY,m+' tháng']).filter(t=>t[0]<=max)],at:d,val:x});chips('blAmt',p);
 const sl=$('blSl');sl.max=max;sl.value=d;$('blSlT').textContent=d+' ngày';
 const ms=[[a+15*DAY,'15 ngày'],...[1,2,3,4,5,6].map(m=>[addM(a,m),m+' tháng'])],mx=blI(p,r,a,e);
 $('blRows').innerHTML=ms.map(m=>{const v=blI(p,r,a,m[0]);return`<li><button data-sell="${iso(m[0])}" aria-pressed="${m[0]===b}"><span>${m[1]}<em>${R(r[idx(a,m[0])])}</em></span><span class="bar"><i style="width:${mx?v/mx*100:0}%"></i></span><span class="num">${V(v)}</span></button></li>`}).join('');
 const nx=[a+15*DAY,addM(a,1),addM(a,2),addM(a,3),e].find(t=>t>b&&r[idx(a,t)]>r[i]),sb=shut(b),sa=shut(a);
 tips('blTips',[p%1e7||p<1e7?['Bảo Lộc chỉ mua theo bội số 10 triệu, từ 10 triệu trở lên. Số tiền này chưa hợp lệ.',1]:0,
  sa?[`Ngày mua rơi vào ${sa}, app không giao dịch. Mua được sớm nhất ${wd(next(a))} ${dm(next(a))}.`,1]:0,
  sb?[`Ngày bán rơi vào ${sb}, app không giao dịch. Bán trước vào ${wd(prev(b))} ${dm(prev(b))} hoặc chờ đến ${wd(next(b))} ${dm(next(b))}.`,1]:new Date(b).getUTCDay()===6?['Ngày bán là thứ Bảy, chỉ giao dịch từ 7h đến 12h.',1]:0,
  nx?[`Giữ thêm ${(nx-b)/DAY} ngày, đến ${dm(nx)}, lãi tăng thêm ${V(blI(p,r,a,nx)-x)}.`]:0,
  b>e&&cp===null?['Quá 6 tháng, phần lãi thêm tính theo lãi suất CCTG từng kỳ mà Techcombank không công bố trên web. Nhập mức này vào ô “Lãi suất CCTG sau 6 tháng” để tính đủ. Số đang hiện mới là lãi của 6 tháng đầu.',1]:0,
  b===e&&!sb?['Đủ 6 tháng là mốc cao nhất. Nên bán hoặc chuyển sang vòng mới đúng ngày này.']:0,
  ['Lãi trả 3 tháng một lần vào tài khoản, không tự nhập gốc. Tiền lãi trên đã gồm phần này.']]);
 $('blOv').placeholder=R(r[i]).replace('%','');$('blCpL').hidden=b<=e;$('blSrc').textContent=srcL(bk,td)}

function rPL(){const a=P(S.plStart),td=S.plDate?P(S.plDate):a,bk=find('pl',td),m=+S.plTerm,n=+S.plN,ov=N(S.plOv),k=N(S.kkh)||0,p=S.plAmt,auto=plR(td,m,S.plBonus),r=ov!==null&&S.plOvT===m?ov:auto,base=plR(td,m,false),re=N(S.plRe)??base,cy=plCyc(p,a,m,r,re,n),end=cy.at(-1).t,full=cy.reduce((s,c)=>s+c.x,0),mx=(end-a)/DAY,d=S.plW>0&&S.plW<mx?S.plW:mx,x=plAt(cy,a+d*DAY,k,p),early=d<mx;plCtx={a,end,r,x:full,p,m,n};
 big('plBig',x);$('plSub').textContent=early?`nếu rút ${wd(a+d*DAY)} ${dm(a+d*DAY)}, sau ${d} ngày`:`tiền lãi khi đáo hạn ${wd(end)} ${dm(end)}, lãi suất ${R(r)}/năm`+(n?`, tái tục ${n} lần ở ${R(re)}`:'');
 $('plTot').innerHTML=`<span>Nhận về <b>${V(p+x)}</b></span>`+(early?`<span>Mất <b>${V(full-x)}</b> so với giữ đủ hạn</span>`:`<span>Sau ${mx} ngày</span>`);
 const pot=q=>{const t=a+q*DAY;let s=0;for(const c of cy){if(t>=c.t)s+=c.x;else return s+c.x*Math.max(0,t-c.f)/(c.t-c.f)}return s},mm=Math.round(mx*1.12);
 chart('plCh',{max:mm,top:Math.max(full,1),areas:[{f:q=>plAt(cy,a+q*DAY,k,p),c:'var(--pl-l)',fill:'var(--pl-s)'},{f:pot,c:'var(--edge)',dash:1}],ticks:[[0,'Gửi'],...cy.map((c,i)=>[(c.t-a)/DAY,i===n?'Đáo hạn':'Kỳ '+(i+2)])],at:d,val:x});chips('plAmt',p);
 const sl=$('plSl');sl.max=mx;sl.value=d;$('plSlT').textContent=d+' ngày';
 const T=[1,3,6,9,12,18,24,36],vs=T.map(t=>{const q=t===m?r:plR(td,t,S.plBonus);return[t,q,p*q/36500*(addM(a,t)-a)/DAY]}),M=Math.max(...vs.map(v=>v[2]),1);
 $('plRows').innerHTML=vs.map(v=>`<li><button data-term="${v[0]}" aria-pressed="${v[0]===m}"><span>${v[0]} tháng<em>${R(v[1])}</em></span><span class="bar"><i style="width:${v[2]/M*100}%"></i></span><span class="num">${V(v[2])}</span></button></li>`).join('');
 const b1=p*(plR(td,m,true)-base)/36500*(cy[0].t-a)/DAY;
 tips('plTips',[p<1e6?['Phát Lộc nhận từ 1 triệu đồng.',1]:0,
  S.plBonus&&CAP[m]&&!elig(a)?['Danh mục đang có sổ Phát Lộc còn hiệu lực vào cuối tháng trước, nên khoản này có thể không được cộng ưu đãi.',1]:0,
  CAP[m]&&b1>0?[`Ưu đãi đáng giá ${V(b1)} cho kỳ đầu. Khách hiện hữu chỉ được cộng khi không còn sổ tiết kiệm nào hiệu lực vào ngày cuối tháng trước, và không được rút trước hạn.`]:0,
  !CAP[m]&&S.plBonus?['Kỳ hạn này không có ưu đãi. Kỳ hạn 3, 6 và 12 tháng mới được cộng.']:0,
  n?['Khi sổ tự tái tục, cả gốc lẫn lãi vào kỳ mới. Trang giả định kỳ mới hưởng lãi niêm yết, không có ưu đãi.']:[`Đến hạn không rút thì sổ tự gửi tiếp ${m} tháng. Lãi suất kỳ mới có thể thấp hơn, nên đặt lịch nhắc ngày ${dm(end)}.`],
  CAP[m]?[`Muốn có cơ hội được cộng ưu đãi lần nữa thì rút về rồi mở sổ mới từ ${dm(Date.UTC(new Date(end).getUTCFullYear(),new Date(end).getUTCMonth()+1,1))}, vì cuối tháng trước đó phải không còn sổ nào. Hỏi lại điều kiện lúc đó.`]:0]);
 $('plOv').placeholder=R(auto).replace('%','');$('plRe').placeholder=R(base).replace('%','');$('plSrc').textContent=srcL(bk,td)}

function roll(p,a,t,y2){let s=0,f=a,i=0;while(t>f){const r=[...blR(f)];if(i&&y2!==null)r[5]=y2;const e=addM(f,6);s+=blI(p,r,f,Math.min(t,e));f=e;i++}return s}
function rC(){const a=P(S.cStart),p=S.cAmt,m=+S.cTerm,k=N(S.kkh)||0,mid=addM(a,6),end=addM(a,12),y2=N(S.bl2)??blR(mid)[5],q2=N(S.pl2)??plR(mid,6,false),lot=Math.floor(p/1e7)*1e7,cy=plCyc(p,a,m,plR(a,m,S.plBonus),plR(a,m,false),Math.ceil(13/m)),fb=t=>roll(lot,a,t,y2),fp=t=>plAt(cy,t,k,p),t=a+S.cNeed*DAY,b=fb(t),c=fp(t),max=395;
 $('cHead').textContent=lot?(Math.abs(b-c)<500?'Hai bên gần như ngang nhau':(b>c?'Bảo Lộc':'Phát Lộc')+` lãi hơn ${V(Math.abs(b-c))} nếu cần tiền ngày ${dm(t)}`):'Dưới 10 triệu thì chỉ gửi được Phát Lộc';
 chart('cCh',{max,top:Math.max(fb(a+max*DAY),fp(a+max*DAY),1),areas:[{f:q=>fb(a+q*DAY),c:'var(--bl-l)',fill:'var(--bl-s)'},{f:q=>fp(a+q*DAY),c:'var(--pl-l)',dash:1}],ticks:[[0,'Gửi'],[(addM(a,3)-a)/DAY,'3 tháng'],[(mid-a)/DAY,'6 tháng'],[(addM(a,9)-a)/DAY,'9 tháng'],[(end-a)/DAY,'12 tháng']],at:S.cNeed,val:Math.max(b,c)});
 $('cSl').value=S.cNeed;$('cSlT').textContent=`${wd(t)} ${dm(t)} (${S.cNeed} ngày)`;$('cBl').textContent=V(b);$('cPl').textContent=V(c);
 const r1=blR(a),d1=(mid-a)/DAY,d2=(end-mid)/DAY,b1=blI(lot,r1,a,mid),p6=plR(a,6,S.plBonus),p1=p*p6/36500*d1,y=(end-a)/DAY,p12=p*plR(a,12,S.plBonus)/36500*y;
 const L=[[`Phát Lộc 12 tháng, ${R(plR(a,12,S.plBonus))}`,[[p12,'pl']]],[`Bảo Lộc rồi Bảo Lộc, ${R(r1[5])} rồi ${R(y2)}`,[[b1,'bl'],[lot*y2/36500*d2,'bl']]],[`Bảo Lộc rồi Phát Lộc, ${R(r1[5])} rồi ${R(q2)}`,[[b1,'bl'],[(lot+b1)*q2/36500*d2,'pl']]],[`Phát Lộc 6 tháng hai kỳ, ${R(p6)} rồi ${R(q2)}`,[[p1,'pl'],[(p+p1)*q2/36500*d2,'pl']]]].filter(l=>lot||!l[0].startsWith('Bảo')).map(l=>[...l,l[1].reduce((s,v)=>s+v[0],0)]).sort((u,v)=>v[2]-u[2]);
 $('cSt').innerHTML=L.map(l=>`<li><div class="t"><span>${l[0]}</span><span class="num">${V(l[2])}</span></div><div class="bar">${l[1].map((v,i)=>`<i style="width:${v[0]/L[0][2]*100}%;background:var(--${v[1]})"></i>`).join('')}</div></li>`).join('');
 const be=(p12-b1)/(lot*d2)*36500,bd=(p12-b1)/((lot+b1)*d2)*36500;
 tips('cTips',lot?[[`Bảo Lộc vòng hai phải trên ${R(be)}/năm thì đi hai vòng mới hơn Phát Lộc 12 tháng.`],[`Nếu vòng hai chuyển sang Phát Lộc 6 tháng, gộp cả lãi, chỉ cần trên ${R(bd)}/năm.`],['Lúc đó nếu không còn sổ tiết kiệm nào và ưu đãi còn chạy, khoản Phát Lộc mới có thể được cộng thêm. Nhập 7,55 vào ô Phát Lộc kỳ hai để thử.'],['Phát Lộc ở đây dùng cài đặt ưu đãi và lãi không kỳ hạn của phần Phát Lộc.'],lot!==p?[`Bảo Lộc chỉ mua được ${V(lot)}, còn ${V(p-lot)} nằm ngoài.`,1]:0]:[]);
 $('bl2').placeholder=R(blR(mid)[5]).replace('%','');$('pl2').placeholder=R(plR(mid,6,false)).replace('%','')}

function best(p,need){const t0=now(),o=[];const lot=Math.floor(p/1e7)*1e7,a=next(t0),s=prev(need);
 if(lot&&s-a>=15*DAY)o.push({k:'bl',x:roll(lot,a,s,null),t:s,txt:`Bảo Lộc ${V(lot)}, bán ${wd(s)} ${dm(s)}`+(s>addM(a,6)?', mỗi 6 tháng xoay một vòng':'')+(lot<p?`. Còn ${V(p-lot)} để tài khoản`:'')});
 if(p>=1e6)for(const m of[1,2,3,4,5,6,7,8,9,10,11,12,18,24,36]){let n=0;while(addM(t0,m*(n+2))<=need)n++;if(addM(t0,m)<=need){const cy=plCyc(p,t0,m,plR(t0,m,S.plBonus&&elig(t0)),plR(t0,m,false),n);o.push({k:'pl',x:cy.reduce((s,c)=>s+c.x,0),t:cy.at(-1).t,txt:`Phát Lộc ${m} tháng${n?', tái tục '+n+' lần':''}, đáo hạn ${dm(cy.at(-1).t)}`})}}
 return o.sort((u,v)=>v.x-u.x)}
function rNout(){S.needs.forEach((n,i)=>{const e=$('nr'+i);if(!e)return;const o=n.d?best(n.a,P(n.d)):[],b=o[0],alt=b&&o.find(v=>v.k!==b.k);e.dataset.k=b?b.k:'';
 e.innerHTML=b?`<b>${b.txt}</b><br>Lãi khoảng ${V(b.x)}${alt?`. Cách kia: ${alt.txt.split(',')[0]}, lãi ${V(alt.x)}`:''}${b.k==='bl'?'. Lợi suất chưa cam kết và cần có người mua':''}.`:'Ngày cần quá gần hoặc số tiền quá nhỏ, cứ để trong tài khoản.'})}
function rNeeds(){$('nList').innerHTML=S.needs.map((n,i)=>`<li><div class="nd"><label class="all">Để làm gì<input class="in" id="nn${i}" data-need="${i}:n" value="${esc(n.n)}"></label><label>Số tiền<input class="in" id="na${i}" data-need="${i}:a" inputmode="numeric" value="${F(n.a)}"></label><label>Ngày cần<input class="in" type="date" id="nd${i}" data-need="${i}:d" value="${esc(n.d)}"></label></div><p class="rec" id="nr${i}"></p><div class="acts"><button class="x" data-ndel="${i}">Bỏ khoản này</button></div></li>`).join('');rNout()}
const lbl=d=>(d.k==='bl'?'Bảo Lộc':'Phát Lộc'+(d.m?' '+d.m+' tháng':'')+(d.n?', tái tục '+d.n+' lần':''));
const cur=(d,t)=>{const a=P(d.start),e=P(d.end);return t>=e?d.x:t<=a?0:d.k==='bl'?blI(d.amt,d.rs||blR(a),a,t):d.amt*(N(S.kkh)||0)/36500*(t-a)/DAY};
const pos=()=>docs.filter(d=>d.kind==='pos').sort((a,b)=>P(a.end)-P(b.end)),live=()=>pos().filter(d=>!d.done);
function todo(){const t=now(),L=live(),o=[];
 for(const d of L){const e=P(d.end);if(d.k==='bl'){const s=prev(e);o.push([s,`Bán Bảo Lộc ${V(d.amt)}${s!==e?`, vì ${dm(e)} không giao dịch`:''}. Lãi dự kiến ${V(d.x)}.`])}else{o.push([e,`${lbl(d)} ${V(d.amt)} đáo hạn. Quyết định rút hay gửi tiếp.`]);const x=new Date(e),f=Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,1);if(CAP[d.m]&&!L.some(q=>q!==d&&q.k==='pl'&&P(q.start)<f&&P(q.end)>=f))o.push([f,'Có thể mở sổ Phát Lộc mới để xin cộng ưu đãi, nếu chương trình còn chạy.'])}}
 for(const h of HOL){const a=P(h[0]),b=P(h[1]);if(b-a>=2*DAY&&L.some(d=>d.k==='bl'&&P(d.start)<a&&P(d.end)>=a))o.push([prev(a-DAY),`Ngày cuối bán được Bảo Lộc trước ${h[2]} (nghỉ ${dm(a)} đến ${dm(b)}).`])}
 for(const b of [...book('bl'),...book('pl')])if(b.to&&P(b.to)>=t&&P(b.to)-t<=60*DAY)o.push([P(b.to),`Ngày cuối của biểu ${b.name}${b.k==='bl'?' (Bảo Lộc)':' (Phát Lộc)'}.`]);
 return o.filter(x=>x[0]>=t-30*DAY).sort((a,b)=>a[0]-b[0])}
function rPos(){const t=now(),L=live(),H=pos().filter(d=>d.done).reverse(),sum=(A,k)=>A.reduce((s,d)=>s+(+d[k]||0),0),nx=L.find(d=>P(d.end)>=t),T=todo();
 $('kP').textContent=V(sum(L,'amt'));$('kI').textContent=V(sum(L,'x'));$('kG').textContent=V(sum(H,'got'));$('kN').textContent=nx?V(nx.amt+nx.x):'Chưa có';$('kNL').textContent=nx?`Về ngày ${dm(P(nx.end))}`:'Khoản về gần nhất';
 $('tdL').innerHTML=T.map(x=>{const n=(x[0]-t)/DAY,w=wd(x[0]);return`<li><span class="num">${Math.abs(n)}<small>${n<0?'ngày trước':n?'ngày nữa':'hôm nay'}</small></span><span><b>${w[0].toUpperCase()+w.slice(1)} ${dm(x[0])}</b><br>${esc(x[1])}</span></li>`}).join('')||'<li style="display:block" class="mut">Lưu khoản đang gửi vào danh mục, trang sẽ tự liệt kê ngày bán, ngày đáo hạn và ngày nghỉ lễ cần tránh.</li>';$('tdC').hidden=$('ics').hidden=!T.length;
 const old=$('gotIn')?.value;
 $('pList').innerHTML=L.map(d=>{const a=P(d.start),e=P(d.end),q=Math.max(0,Math.min(1,(t-a)/(e-a))),id=esc(d.id);return`<li><div class="t"><div><span class="tag ${d.k==='bl'?'bl':'pl'}">${esc(lbl(d))}</span><span class="num">${V(d.amt)}</span></div><div><small>Lãi dự kiến</small><span class="num up">+${V(d.x)}</span></div></div><div class="bar"><i style="width:${q*100}%;background:var(--${d.k==='bl'?'bl':'pl'})"></i></div><div class="ends"><span>${dm(a)}</span><b>${t>=e?'Đã đến ngày':t<a?'Chưa đến ngày gửi':`Còn ${(e-t)/DAY} ngày`}</b><span>${dm(e)}</span></div><p class="mut">${d.note?esc(d.note)+'. ':''}${t>=e?'Xử lý khoản này.':t<a?'':`Rút hôm nay được khoảng ${V(cur(d,t))} tiền lãi.`}</p>${S.recv===d.id?`<div class="got"><label class="fl">Tiền lãi thực nhận<input class="in" id="gotIn" inputmode="numeric" value="${F(cur(d,t))}"></label><button class="go" data-ok="${id}">Ghi nhận</button></div>`:''}<div class="acts"><button class="x" data-recv="${id}">Đã nhận tiền</button><button class="x" data-edit="${id}">Sửa</button><button class="x" data-del="${id}">Xóa</button></div></li>`}).join('')||'<li class="mut">Chưa có khoản nào. Lưu từ phần Tính lãi, hoặc bấm “Thêm khoản đang có”.</li>';
 if(old!=null&&$('gotIn'))$('gotIn').value=old;
 $('hBox').hidden=!H.length;$('hList').innerHTML=H.map(d=>{const z=d.got-d.x;return`<li><div class="t"><div><span class="tag ${d.k==='bl'?'bl':'pl'}">${esc(lbl(d))}</span><span class="num">${V(d.amt)}</span></div><div><small>Lãi đã nhận</small><span class="num up">+${V(d.got)}</span></div></div><p class="mut">Nhận ngày ${dm(P(d.done))}. ${Math.abs(z)<500?'Đúng dự kiến.':z>0?`Hơn dự kiến ${V(z)}.`:`Thấp hơn dự kiến ${V(-z)}.`}</p><div class="acts"><button class="x" data-undo="${esc(d.id)}">Đưa lại danh mục</button><button class="x" data-del="${esc(d.id)}">Xóa</button></div></li>`}).join('');
 $('xls').hidden=!L.length&&!H.length;$('fBox').hidden=!S.fOpen;$('fH').textContent=S.fOpen==='new'?'Khoản mới':'Sửa khoản';$('fX').placeholder=F(fAuto())}
const fAuto=()=>Math.max(0,S.fAmt*(N(S.fR)||0)/36500*(P(S.fEnd)-P(S.fStart))/DAY);
const bars=(id,A)=>{const M=Math.max(...A.map(a=>a[1]),1);$(id).innerHTML=A.map(a=>`<li><div class="t"><span>${a[0]}</span><span class="num">${V(a[1])}</span></div><div class="bar"><i style="width:${Math.max(0,a[1])/M*100}%;background:var(--${a[2]})"></i></div></li>`).join('')};
function rK(){const PL=live().filter(d=>d.k==='pl');$('kPL').hidden=!PL.length;if(document.activeElement!==$('kPick'))$('kPick').innerHTML='<option value="">Tự nhập</option>'+PL.map(d=>`<option value="${esc(d.id)}">${esc(lbl(d))}, ${V(d.amt)}, về ${dm(P(d.end))}</option>`).join('');
 const p=S.kAmt,a=P(S.kStart),m=Math.max(1,Math.min(60,+S.kTerm||1)),e=addM(a,m),o=Math.max(a,Math.min(e,P(S.kOut))),r=N(S.kRate)||0,k=N(S.kkh)||0,ed=(o-a)/DAY,rem=(e-o)/DAY,hold=p*r/36500*(e-a)/DAY,early=p*k/36500*ed,loss=hold-early,cash=S.kWhy==='cash',v=$('kV');
 $('kNewL').hidden=cash;$('kNeedL').hidden=$('kLoanL').hidden=!cash;
 const set=(c,h,n,x)=>{v.className='ver '+c;v.innerHTML=`<h3>${h}</h3><p class="num">${n}</p><p>${x}</p>`};
 if(!rem){set('b2','Sổ đã đến hạn',V(hold),'Rút không mất lãi.');$('kB').innerHTML='';tips('kT',[]);return}
 if(!cash){const auto=roll(1e6,o,e,null)/(1e6*rem)*36500,nw=N(S.kNew)??auto,go=early+(p+early)*nw/36500*rem,be=loss/((p+early)*rem)*36500,d=go-hold;$('kNew').placeholder=R(auto).replace('%','')+' (biểu Bảo Lộc)';
  set(d>0?'b1':'b2',d>0?'Rút và chuyển lãi hơn':'Giữ sổ lãi hơn',V(Math.abs(d)),`tính đến ngày đáo hạn ${dm(e)}`);bars('kB',[['Giữ đến đáo hạn',hold,'pl'],[`Rút ngày ${dm(o)}, chuyển sang ${R(nw)}`,go,'bl']]);
  tips('kT',[[`Nơi mới phải trả trên ${R(be)}/năm trong ${rem} ngày còn lại thì chuyển mới có lợi.`],[`Rút ngay mất ${V(loss)} tiền lãi so với giữ đủ hạn.`],N(S.kNew)===null?['Lãi suất nơi mới đang lấy từ biểu Bảo Lộc cho đúng số ngày còn lại, quá 6 tháng thì tính xoay vòng ở biểu kế tiếp. Bảo Lộc cần bội số 10 triệu.']:0])}
 else{const L=Math.min(S.kNeed,p)||1,be=loss/(L*rem)*36500,ln=N(S.kLoan),c=ln===null?null:L*ln/36500*rem;
  if(c===null)set('b2','Vay cầm sổ rẻ hơn khi lãi vay dưới',R(be)+'/năm',`Vay ${V(L)} trong ${rem} ngày, trả khi sổ đáo hạn ${dm(e)}`);else set(c<loss?'b2':'b1',c<loss?'Vay cầm sổ đỡ tốn hơn':'Rút sổ đỡ tốn hơn',V(Math.abs(loss-c)),`Cần ${V(L)} trong ${rem} ngày, đến ${dm(e)}`);
  bars('kB',[['Rút sổ, mất tiền lãi',loss,'bl'],...(c===null?[]:[['Vay cầm sổ, trả lãi vay',c,'pl']])]);
  tips('kT',[c!==null?[`Mốc hòa vốn: lãi vay ${R(be)}/năm.`]:['Hỏi Techcombank lãi vay cầm sổ, mức vay tối đa và phí trả trước hạn rồi điền vào ô lãi vay.'],S.kNeed>p?['Số tiền cần lớn hơn số tiền trong sổ.',1]:0,['Trả nợ càng sớm trước ngày đáo hạn thì vay càng rẻ, nếu không có phí trả trước.']])}}
function rL(){const t=now(),n=+S.lN,g=+S.lGap,H=n*g,tot=S.lAmt,q=Math.floor(tot/n/1e5)*1e5,el=elig(t)&&S.plBonus,A=[...Array(n)].map((_,i)=>({m:g*(i+1),p:i===n-1?tot-q*(n-1):q}));
 let bi=-1,bg=0;if(el)A.forEach((x,i)=>{const w=x.p*(plR(t,x.m,true)-plR(t,x.m,false))*x.m;if(w>bg){bg=w;bi=i}});const end=addM(t,H);
 A.forEach((x,i)=>{x.b=i===bi;x.r=plR(t,x.m,x.b);x.t=addM(t,x.m);x.x=x.p*x.r/36500*(x.t-t)/DAY;x.y=x.m<H?(x.p+x.x)*plR(x.t,H-x.m,false)/36500*(end-x.t)/DAY:0});
 const Y=A.reduce((s,x)=>s+x.x+x.y,0),one=tot*plR(t,H,el)/36500*(end-t)/DAY,bad=q<1e6;
 $('lH').textContent=`Cứ ${g} tháng có một sổ đáo hạn`;$('lL').innerHTML=A.map(x=>`<li><i class="${x.b?'b':''}" style="width:${x.m/H*100}%"></i><div><b>${dm(x.t)}: ${V(x.p+x.x)}</b>${V(x.p)}, ${x.m} tháng, ${R(x.r)}${x.b?', có ưu đãi':''}</div></li>`).join('');
 tips('lT',[bad?['Mỗi sổ Phát Lộc cần từ 1 triệu. Tăng tổng tiền hoặc giảm số sổ.',1]:0,[`Đến ${dm(end)}, chia sổ rồi gửi tiếp khi tiền về được khoảng ${V(Y)} tiền lãi. Gửi một sổ ${H} tháng được ${V(one)}.`],one>Y?[`Cái giá của việc có tiền về đều là ${V(one-Y)}.`]:0,[`Cần gấp thì chỉ phá một sổ khoảng ${V(q)}, các sổ còn lại vẫn giữ lãi.`],bi>=0?['Ưu đãi chỉ tính cho khoản đầu tiên trong tháng, nên mở sổ màu cam trước.']:0])}
function rG(){const t=now(),e=Math.max(P(S.gDate),t+DAY),x=new Date(e),y=new Date(t),n=Math.max(1,(x.getUTCFullYear()-y.getUTCFullYear())*12+x.getUTCMonth()-y.getUTCMonth()),q=N(S.gRate)||0,i=q/1200,f=(1+i)**n,gap=S.gWant-S.gHave*f,mo=gap<=0?0:i?gap*i/(f-1):gap/n,one=Math.max(0,gap/f),inf=N(S.gInf)||0,real=((1+q/100)/(1+inf/100)-1)*100;
 $('gV').innerHTML=gap<=0?`<h3>Vốn đang có đã đủ</h3><p class="num">${V(S.gHave*f)}</p><p>vào ngày ${dm(e)}</p>`:`<h3>Cần góp mỗi tháng</h3><p class="num">${V(mo)}</p><p>trong ${n} tháng, đến ${dm(e)}</p>`;
 tips('gT',[gap>0?[`Hoặc gửi thêm một lần ${V(one)} ngay hôm nay.`]:0,inf?[`Sau lạm phát, lãi thực còn khoảng ${R(real)}/năm. ${V(S.gWant)} lúc đó mua được như ${V(S.gWant/(1+inf/100)**(n/12))} bây giờ.`]:0,['Lạm phát 4,44% là CPI bình quân 11 tháng năm 2026. Các năm sau có thể khác.']])}
function rM(){const g=S.mAdd,n=Math.max(0,Math.min(600,+S.mN||0)),i=(N(S.mR)||0)/1200,f=(1+i)**n,tot=S.mP*f+(i?g*(f-1)/i:g*n),put=g*n,int=tot-S.mP-put;
 $('mOut').innerHTML=`<li><div class="t"><span>Sau ${n} tháng có</span><span class="num">${V(tot)}</span></div><div class="bar"><i style="width:${S.mP/tot*100}%;background:var(--edge)"></i><i style="width:${put/tot*100}%;background:var(--pl)"></i><i style="width:${int/tot*100}%;background:var(--up)"></i></div></li><li class="mut"><i class="key" style="background:var(--edge)"></i>Vốn ${V(S.mP)}<br><i class="key" style="background:var(--pl)"></i>Tự góp ${V(put)}<br><i class="key" style="background:var(--up)"></i>Tiền lãi ${V(int)}<br>${put>int?'Phần tự góp đang làm tiền tăng nhanh hơn phần lãi.':'Tiền lãi đã vượt phần tự góp.'}</li>`}
function rR(){const g=(b,n,r)=>`<div class="g">${n.map((x,i)=>`<div>${x}<b>${r[i]==null?'–':R(r[i])}</b></div>`).join('')}</div>`;
 for(const[k,id,n]of[['bl','rBl',BLN],['pl','rPl',PLN]])$(id).innerHTML=book(k).sort((a,b)=>P(b.from)-P(a.from)).map(b=>`<div class="snap"><b>${esc(b.name)}</b> <span class="mut">từ ${dm(P(b.from))}${b.to?' đến '+dm(P(b.to)):''}. ${esc(b.note||'')}${b.rt?'. Đang hiện hạng '+$('tier').selectedOptions[0].textContent:''}</span>${g(b,n,b.rt?b.rt[S.tier]:b.r)}${b.kind?`<button class="x" data-del="${esc(b.id)}">Xóa biểu này</button>`:''}</div>`).join('')}
function rForm(){const n=S.nK==='bl'?BLN:PLN;$('nR').innerHTML=n.map((x,i)=>`<label class="fl">${x} (%)<input class="in" id="nv${i}" data-nv="${i}" inputmode="decimal" value="${esc(S.nV[i]||'')}"></label>`).join('')}

const FIELDS=[...document.querySelectorAll('main input[id],main select[id]')].filter(e=>e.type!=='range');
function fill(){for(const e of FIELDS){if(e===document.activeElement&&e.type!=='checkbox')continue;const k=e.id;if(!(k in S))continue;if(e.type==='checkbox')e.checked=!!S[k];else if(e.dataset.t==='money')e.value=F(S[k]);else if(e.dataset.t==='moneyo')e.value=S[k]?F(+S[k]):'';else if(k==='blDate')e.value=S.blDate||S.blBuy;else if(k==='plDate')e.value=S.plDate||S.plStart;else if(k==='blOv')e.value=S.blOvI===idx(P(S.blBuy),P(S.blSell))?S.blOv:'';else if(k==='plOv')e.value=S.plOvT===+S.plTerm?S.plOv:'';else e.value=S[k]}}
function render(){fill();const t=S.tab;if(t==='bao-loc')rBL();if(t==='phat-loc')rPL();if(t==='so-sanh')rC();if(t==='dong-tien'){rPos();rNout()}if(t==='ke-hoach'){rK();rL();rG();rM()}if(t==='lai-suat')rR();ls('tl-pref',Object.fromEntries(KEEP.map(k=>[k,S[k]])))}
let calcTab='bao-loc';
function go(t,h){if(t==='calc')t=calcTab;if(!TABS.includes(t))t='bao-loc';S.tab=t;const c=CALC.includes(t);if(c)calcTab=t;
 for(const x of TABS)$(x).hidden=x!==t;$('seg').hidden=!c;
 for(const x of CALC){const b=$('t-'+x);b.setAttribute('aria-selected',x===t);b.tabIndex=x===t?0:-1}
 for(const b of document.querySelectorAll('[data-go]'))if(b.dataset.go===(c?'calc':t))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 if(t==='dong-tien')rNeeds();if(t==='lai-suat')rForm();render();if(h&&location.hash!=='#'+t)try{history.pushState(null,'','#'+t)}catch{}}
let tm;function toast(m,undo){const e=$('toast'),b=e.querySelector('button');e.firstChild.textContent=m;b.hidden=!undo;b.onclick=()=>{undo();e.hidden=true};e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,6000)}

let nt;const keepN=()=>{clearTimeout(nt);nt=setTimeout(()=>put({id:'needs',kind:'needs',list:S.needs.map(x=>({...x}))}),900)};
const loadN=()=>{const d=docs.find(x=>x.id==='needs');if(!Array.isArray(d?.list)||document.activeElement?.dataset?.need||JSON.stringify(d.list)===JSON.stringify(S.needs))return;S.needs=d.list.map(x=>({n:String(x.n??''),a:+x.a||0,d:/^\d{4}-\d\d-\d\d$/.test(x.d)?x.d:iso(now())}));if(S.tab==='dong-tien')rNeeds()};
// ----- Lưu trên máy -----
const DK='sl-docs',CK='sl-cfg',QK='sl-dirty',DR=/^\d{4}-\d\d-\d\d$/;
const num=(x,hi=1e15)=>{x=+x;return isFinite(x)&&Math.abs(x)<=hi?x:0},txt=(x,n)=>String(x??'').slice(0,n);
// Mọi bản ghi, dù từ máy, tệp hay GitHub, đều qua đây để có cùng dạng.
function clean(d){if(!d||typeof d!=='object'||!/^[\w-]{1,40}$/.test(d.id))return null;const b={id:d.id,u:num(d.u)};
 if(d.del)return{...b,del:1};
 if(d.kind==='pos'){if(!DR.test(d.start)||!DR.test(d.end)||d.end<=d.start)return null;const o={...b,kind:'pos',k:d.k==='bl'?'bl':'pl',amt:num(d.amt),start:d.start,end:d.end,x:num(d.x)};if(d.r!=null)o.r=num(d.r,1e3);if(d.m)o.m=num(d.m,600);if(d.n)o.n=num(d.n,600);if(Array.isArray(d.rs))o.rs=d.rs.slice(0,6).map(x=>num(x,100));if(d.note)o.note=txt(d.note,80);if(DR.test(d.done)){o.done=d.done;o.got=num(d.got)}return o}
 if(d.kind==='rate'){const n=d.k==='bl'?6:5;if(!DR.test(d.from)||!Array.isArray(d.r)||d.r.length<n)return null;return{...b,kind:'rate',k:d.k==='bl'?'bl':'pl',name:txt(d.name,60),from:d.from,to:DR.test(d.to)?d.to:'',r:d.r.slice(0,n).map(x=>num(x,100)),note:txt(d.note,120)}}
 if(d.kind==='needs'&&Array.isArray(d.list))return{...b,kind:'needs',list:d.list.slice(0,100).map(x=>({n:txt(x?.n,80),a:num(x?.a),d:DR.test(x?.d)?x.d:iso(now())}))};
 return null}
const wins=(a,b)=>a.u!==b.u?a.u>b.u:JSON.stringify(a)>JSON.stringify(b);
const merge=(A,B)=>{const m=new Map;for(const d of[...A,...B]){const o=m.get(d.id);if(!o||wins(d,o))m.set(d.id,d)}const old=Date.now()-365*DAY;return[...m.values()].filter(d=>!d.del||d.u>old).sort((a,b)=>a.id<b.id?-1:1)};
const cleanAll=a=>(Array.isArray(a)?a:[]).map(clean).filter(Boolean),load=()=>merge(cleanAll(ls(DK)),[]);
function save(){try{localStorage.setItem(DK,JSON.stringify(docs));return true}catch{toast('Máy không cho lưu. Kiểm tra dung lượng hoặc chế độ ẩn danh.');return false}}
let asked=0;function change(d){const o=docs.find(x=>x.id===d.id),c=clean({...d,u:Math.max(Date.now(),(o?.u||0)+1)});if(!c)return toast('Dữ liệu chưa hợp lệ');docs=merge(docs.filter(x=>x.id!==c.id),[c]);save();ls(QK,Date.now());if(!asked){asked=1;navigator.storage?.persist?.().catch(()=>{})}render();paint();clearTimeout(syT);syT=setTimeout(sync,1500)}
const put=d=>change(d),del=id=>{const d=docs.find(x=>x.id===id);if(!d||d.del)return;change({id,del:1});toast('Đã xóa',()=>put(d))};
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// ----- Đồng bộ qua kho GitHub riêng tư -----
let cfg=ls(CK),busy=0,again=0,syT,err='';
const api=(p,o={})=>fetch('https://api.github.com'+p,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+cfg.token}});
const enc=s=>{let b='';for(const c of new TextEncoder().encode(s))b+=String.fromCharCode(c);return btoa(b)},dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const why=e=>e?.status===401?'Mã truy cập sai hoặc đã hết hạn':e?.status===403?'Mã chưa có quyền ghi vào kho này':e?.status===404?'Không tìm thấy kho, hoặc mã chưa được chọn đúng kho':e?.message==='bad'?'Tệp dữ liệu trên GitHub bị hỏng, app không ghi đè':'Chưa kết nối được GitHub';
async function pull(){const q=await api(`/repos/${cfg.repo}/contents/so-lai.json`);if(q.status===404)return{docs:[],sha:undefined};if(!q.ok)throw q;const j=await q.json();let v;try{v=JSON.parse(dec(j.content));if(!Array.isArray(v.docs))throw 0}catch{throw Error('bad')}return{docs:merge(cleanAll(v.docs),[]),sha:j.sha}}
async function sync(){if(!cfg)return paint();if(!navigator.onLine)return paint();if(busy){again=1;return}busy=1;err='';paint();const mark=ls(QK);
 try{let ok=0;for(let i=0;i<5&&!ok;i++){const f=await pull(),m=merge(docs,f.docs);
   if(JSON.stringify(m)!==JSON.stringify(f.docs)){const q=await api(`/repos/${cfg.repo}/contents/so-lai.json`,{method:'PUT',body:JSON.stringify({message:'Đồng bộ Sổ Lãi',content:enc(JSON.stringify({app:'so-lai',v:1,docs:m})),sha:f.sha})});if(q.status===409||q.status===422){await new Promise(z=>setTimeout(z,300*(i+1)));continue}if(!q.ok)throw q}
   const was=JSON.stringify(docs);docs=merge(docs,m);ok=1;if(JSON.stringify(docs)!==was){save();loadN();render()}if(ls(QK)===mark)ls(QK,0);cfg.t=Date.now();ls(CK,cfg)}
  if(!ok)throw 0}catch(e){err=why(e)}
 busy=0;paint();if(again){again=0;sync()}}
const hm=t=>{const d=new Date(t),z=x=>String(x).padStart(2,'0'),s=z(d.getHours())+':'+z(d.getMinutes());return d.toDateString()===new Date().toDateString()?s:s+' ngày '+d.getDate()+'/'+(d.getMonth()+1)};
function paint(){const on=navigator.onLine,q=!!ls(QK),n=docs.filter(d=>d.kind==='pos').length;let s,t,d;
 if(!cfg){s='local';t='Trên máy này';d=`Dữ liệu chỉ nằm trên máy này (${n} khoản). Muốn thấy ở máy khác thì bật đồng bộ hoặc chuyển bằng tệp.`}
 else if(!on){s='off';t=q?'Ngoại tuyến, chờ gửi':'Ngoại tuyến';d=(q?'Đang mất mạng. Thay đổi đã lưu trên máy và sẽ tự gửi khi có mạng.':'Đang mất mạng. Mọi thứ vẫn dùng bình thường.')+(cfg.t?` Lần đồng bộ gần nhất: ${hm(cfg.t)}.`:'')}
 else if(busy){s='run';t='Đang đồng bộ';d='Đang đồng bộ…'}
 else if(err){s='err';t='Lỗi đồng bộ';d=err+'. Dữ liệu trên máy vẫn còn nguyên.'}
 else{s=q?'run':'ok';t=q?'Chờ gửi':'Đã đồng bộ '+(cfg.t?hm(cfg.t):'');d=cfg.t?`Đồng bộ lần cuối lúc ${hm(cfg.t)}, ${n} khoản.`:'Chưa đồng bộ lần nào.'}
 $('syB').dataset.s=s;$('syT').textContent=t;$('syD').textContent=d;$('syN').hidden=!cfg||!on||!!busy;$('cfOn').hidden=!cfg;$('cfF').hidden=!!cfg;$('cfR').textContent=cfg?'Đang nối với kho '+cfg.repo+'.':'';
 $('dbS').textContent=cfg?'Lưu trên máy và đồng bộ với các máy khác.':'Đang lưu trên máy này.'}

// ----- Tệp, lịch -----
async function give(name,type,text){const f=new File([text],name,{type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
 const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);return true}
function icsText(){const e=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),fold=l=>{let o='',n=0;for(const c of l){const k=new TextEncoder().encode(c).length;if(n+k>73){o+='\r\n ';n=1}o+=c;n+=k}return o},st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//So Lai//VI','CALSCALE:GREGORIAN'];
 for(const[t,s]of todo().filter(x=>x[0]>=now())){const d=iso(t).replace(/-/g,'');let k=0;for(const c of d+s)k=(k*31+c.charCodeAt(0))>>>0;L.push('BEGIN:VEVENT','UID:'+k.toString(36)+d+'@so-lai','DTSTAMP:'+st,'DTSTART:'+d+'T083000','DTEND:'+d+'T090000','SUMMARY:'+e(s),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(s),'TRIGGER:PT0M','END:VALARM','END:VEVENT')}
 return[...L,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}

// ----- Biểu chung, cài đặt, cập nhật -----
const okR=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==='number'&&x>=0&&x<20);
async function rates(){try{const j=await(await fetch('rates.json',{cache:'no-cache'})).json(),L=(j.list||[]).filter(b=>/^[\w-]{1,40}$/.test(b.id)&&(b.k==='bl'||b.k==='pl')&&DR.test(b.from)&&(!b.to||DR.test(b.to))&&(b.k==='pl'?okR(b.r,5):b.rt?['khac','ins','pri'].every(t=>okR(b.rt[t],6)):okR(b.r,6)));
  if(L.some(b=>b.k==='bl')&&L.some(b=>b.k==='pl')){BUILT.splice(0,BUILT.length,...L);render()}if(DR.test(j.updated))$('rtS').textContent=`Biểu chung cập nhật ngày ${dm(P(j.updated))}. Khi có mạng app tự lấy bản mới. Biểu tự nhập ở đây chỉ mình thấy.`}catch{}}
function boot(){const say=t=>$('dlM').textContent=t,dlg=$('dlg'),open=()=>{say('');paint();dlg.showModal()},app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,web=location.protocol.startsWith('http');
 $('how').hidden=app;$('inst').hidden=app||!web;$('syB').onclick=open;$('instB').onclick=()=>{open();$('how').scrollIntoView()};$('dlX').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};$('syN').onclick=sync;
 $('cfF').onsubmit=async e=>{e.preventDefault();const repo=$('cfRepo').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,''),token=$('cfTok').value.trim();if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return say('Kho phải có dạng tên-tài-khoản/tên-kho.');if(!token)return say('Dán mã truy cập vào ô bên trên.');if(!navigator.onLine)return say('Cần có mạng để kết nối lần đầu.');
  $('cfS').disabled=true;say('Đang kiểm tra kho…');cfg={repo,token};try{const q=await api('/repos/'+repo);if(!q.ok)throw q;const j=await q.json();if(!j.private){cfg=null;say('Kho này đang công khai nên app không dùng. Chuyển kho sang Private rồi thử lại.')}else{ls(CK,cfg);$('cfTok').value='';if(docs.length)ls(QK,Date.now());await sync();say(err?err+'.':'Đã kết nối. Làm tương tự ở máy khác với cùng kho và mã.')}}catch(x){cfg=null;say(why(x)+'.')}$('cfS').disabled=false;paint()};
 $('cfX').onclick=()=>{cfg=null;err='';try{localStorage.removeItem(CK)}catch{}paint();say('Đã ngắt. Dữ liệu trên máy này vẫn còn.')};
 $('exB').onclick=async()=>{if(await give('so-lai-sao-luu-'+iso(now())+'.json','application/json',JSON.stringify({app:'so-lai',v:1,docs},null,1)))say('Đã tạo tệp sao lưu.')};
 $('imF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const v=JSON.parse(await f.text()),L=cleanAll(v.docs);if(v.app!=='so-lai'||!L.length)throw 0;docs=merge(docs,L);save();ls(QK,Date.now());loadN();render();paint();sync();say(`Đã gộp ${L.filter(d=>d.kind==='pos').length} khoản từ tệp.`)}catch{say('Tệp này không phải bản sao lưu của Sổ Lãi.')}};
 $('ics').onclick=async()=>{if(!todo().some(x=>x[0]>=now()))return toast('Chưa có việc nào để thêm');if(await give('so-lai-lich-nhac.ics','text/calendar',icsText()))toast('Mở tệp lịch để thêm vào Lịch của máy')};
 let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('pwa').hidden=false});$('pwa').onclick=()=>{ask?.prompt();ask=null;$('pwa').hidden=true};addEventListener('appinstalled',()=>$('inst').hidden=true);
 for(const v of['online','offline'])addEventListener(v,()=>{paint();if(v==='online'){sync();rates()}});
 let day=now();document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(now()!==day){day=now();render()}sync();rates()});setInterval(()=>{if(!document.hidden)sync()},12e4);
 addEventListener('storage',e=>{if(e.key===DK){docs=merge(docs,load());loadN();render();paint()}if(e.key===CK){cfg=ls(CK);paint()}});
 if('serviceWorker'in navigator&&web)navigator.serviceWorker.register('sw.js').then(g=>{const has=()=>{if(g.waiting&&navigator.serviceWorker.controller){$('upB').hidden=false;toast('Có bản mới. Bấm nút trạng thái ở góc trên để cập nhật.')}};has();g.addEventListener('updatefound',()=>g.installing?.addEventListener('statechange',has));$('upB').onclick=()=>{let once=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!once){once=1;location.reload()}});g.waiting?.postMessage('update')}}).catch(()=>{});
 paint();rates();sync()}

function start(d){const base=def(),pf=ls('tl-pref')||{};S={...base,...Object.fromEntries(KEEP.filter(k=>pf[k]!=null).map(k=>[k,pf[k]])),...(d&&d.tab?d:{})};docs=load();loadN();
 const shift=(o,n)=>{const a=P(o),s=P(S.blSell),m=[1,2,3,4,5,6,9,12].find(q=>addM(a,q)===s);S.blSell=iso(m?addM(P(n),m):P(n)+Math.max(DAY,s-a))};
 document.addEventListener('input',e=>{const el=e.target,k=el.id,v=el.value;
  if(el.dataset.need){const[i,f]=el.dataset.need.split(':');if(f==='a'){S.needs[i].a=money(el)}else S.needs[i][f]=v;rNout();ls('tl-pref',Object.fromEntries(KEEP.map(k=>[k,S[k]])));keepN();return}
  if(k==='gotIn'){money(el);return}
  if(k==='kPick'){const d=docs.find(x=>x.id===v);if(d){S.kAmt=d.amt;S.kStart=d.start;S.kTerm=String(d.m||Math.max(1,Math.round((P(d.end)-P(d.start))/DAY/30.44)));if(d.r)S.kRate=String(d.r).replace('.',',')}render();return}
  if(el.dataset.nv){S.nV[+el.dataset.nv]=v;return}
  if(k==='blSl')S.blSell=iso(P(S.blBuy)+v*DAY);else if(k==='plSl')S.plW=+v>=+el.max?0:+v;else if(k==='cSl')S.cNeed=+v;
  else if(!(k in S))return;
  else if(el.type==='checkbox')S[k]=el.checked;else if(el.dataset.t==='moneyo'){S[k]=v.replace(/\D/g,'');el.value=S[k]?F(+S[k]):''}else if(el.dataset.t==='money')S[k]=money(el);
  else if(el.type==='date'){if(!v&&k!=='nT')return;if(k==='blBuy'){shift(S.blBuy,v);S.blDate=''}if(k==='plStart'){S.plDate='';S.plW=0}S[k]=v}
  else{S[k]=v;if(k==='blOv')S.blOvI=idx(P(S.blBuy),P(S.blSell));if(k==='plOv')S.plOvT=+S.plTerm;if(k==='plN')S.plW=0;if(k==='nK'){S.nV=['','','','','',''];rForm()}}
  render()});
 const money=el=>{const r=el.value.length-(el.selectionEnd??el.value.length),n=Math.min(1e13,+el.value.replace(/\D/g,'')||0);el.value=F(n);const q=Math.max(0,el.value.length-r);try{el.setSelectionRange(q,q)}catch{}return n};
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(b.getAttribute('role')==='tab')go(b.id.slice(2),1);
  if(D.go){go(D.go,1);scrollTo(0,0)}
  if(D.set){const[k,n]=D.set.split(':');S[k]=+n;render()}
  if(D.step){const[k,n]=D.step.split(':');S[k]=Math.max(0,k==='blAmt'?Math.round(S[k]/1e7+n/1e7)*1e7:S[k]+ +n);if(k==='blAmt'&&!S[k])S[k]=1e7;render()}
  if(D.sell){S.blSell=D.sell;render();$('blRows').querySelector(`[data-sell="${D.sell}"]`)?.focus({preventScroll:true})}
  if(D.term){S.plTerm=+D.term;S.plW=0;render();$('plRows').querySelector(`[data-term="${D.term}"]`)?.focus({preventScroll:true})}
  if(D.del)del(D.del);
  const one=i=>docs.find(x=>x.id===i);
  if(D.recv){S.recv=S.recv===D.recv?'':D.recv;render();$('gotIn')?.focus()}
  if(D.ok){const d=one(D.ok),g=+$('gotIn').value.replace(/\D/g,'')||0;S.recv='';put({...d,done:iso(now()),got:g});toast('Đã ghi nhận tiền lãi',()=>put(d))}
  if(D.undo){const{done,got,...d}=one(D.undo);put(d)}
  if(b.id==='fNew'){const t=now();Object.assign(S,{fOpen:'new',fK:'pl',fAmt:1e7,fStart:iso(t),fEnd:iso(addM(t,6)),fR:'',fX:'',fN:''});render();$('fAmt').focus()}
  if(D.edit){const d=one(D.edit),q=d.r??(d.x/d.amt*36500*DAY/(P(d.end)-P(d.start)));Object.assign(S,{fOpen:d.id,fK:d.k,fAmt:d.amt,fStart:d.start,fEnd:d.end,fR:R(q).replace('%',''),fN:d.note||'',fX:''});if(Math.abs(fAuto()-d.x)>1)S.fX=String(Math.round(d.x));render();$('fBox').scrollIntoView({block:'center'})}
  if(b.id==='fCancel'){S.fOpen='';render()}
  if(b.id==='fSave'){const q=N(S.fR);if(S.fEnd<=S.fStart)return toast('Ngày về phải sau ngày gửi');if(!S.fAmt)return toast('Nhập số tiền');if(q===null&&!S.fX)return toast('Nhập lãi suất hoặc lãi dự kiến');const o=S.fOpen==='new'?null:one(S.fOpen),same=o&&o.k===S.fK&&o.start===S.fStart&&o.end===S.fEnd,a=P(S.fStart),e=P(S.fEnd),m=[...Array(60)].findIndex((_,i)=>addM(a,i+1)===e)+1,d={id:o?.id||uid(),kind:'pos',k:S.fK,amt:S.fAmt,start:S.fStart,end:S.fEnd,x:S.fX?+S.fX:Math.round(fAuto()),r:q||0,note:S.fN.trim().slice(0,80)};if(S.fK==='pl'){d.m=same?o.m||0:m;d.n=same?o.n||0:0}else if(same&&o.rs)d.rs=[...o.rs];S.fOpen='';put(d);toast('Đã lưu khoản này')}
  if(b.id==='tdC'||b.id==='xls'){const txt=b.id==='tdC'?'Việc cần làm:\n'+todo().filter(x=>x[0]>=now()).map(x=>`- ${dm(x[0])}: ${x[1]}`).join('\n'):[['Sản phẩm','Số tiền','Ngày gửi','Ngày về','Lãi suất %/năm','Lãi dự kiến','Ngày nhận','Lãi thực nhận','Ghi chú'],...pos().map(d=>[lbl(d),d.amt,dm(P(d.start)),dm(P(d.end)),d.r?String(d.r).replace('.',','):'',Math.round(d.x),d.done?dm(P(d.done)):'',d.got??'',String(d.note||'').replace(/^[=+\-@]/,"'$&").replace(/[\t\n]/g,' ')])].map(x=>x.join('\t')).join('\n');(async()=>{try{await navigator.clipboard.writeText(txt);toast(b.id==='tdC'?'Đã chép danh sách.':'Đã chép. Mở Excel rồi dán.')}catch{toast('Trình duyệt không cho chép')}})()}
  if(D.ndel){const i=+D.ndel,o=S.needs[i];S.needs.splice(i,1);rNeeds();render();keepN();toast('Đã bỏ khoản này',()=>{S.needs.splice(i,0,o);rNeeds();render();keepN()})}
  if(b.id==='nAdd'){S.needs.push({n:'Khoản mới',a:1e7,d:iso(addM(now(),6))});rNeeds();render();keepN();$('nn'+(S.needs.length-1)).focus()}
  if(b.id==='blSave'){const c=blCtx;if(c.p<1e7||c.p%1e7)return toast('Số tiền Bảo Lộc phải là bội số 10 triệu');put({id:uid(),kind:'pos',k:'bl',amt:c.p,start:iso(c.a),end:iso(c.b),x:Math.round(c.x),rs:c.r});toast('Đã lưu, xem ở mục Dòng tiền')}
  if(b.id==='plSave'){const c=plCtx;if(c.p<1e6)return toast('Phát Lộc nhận từ 1 triệu đồng');put({id:uid(),kind:'pos',k:'pl',amt:c.p,start:iso(c.a),end:iso(c.end),x:Math.round(c.x),m:c.m,n:c.n,r:+c.r.toFixed(4)});toast('Đã lưu, xem ở mục Dòng tiền')}
  if(b.id==='nSave'){const n=S.nK==='bl'?6:5,r=S.nV.slice(0,n).map(N);if(r.some(x=>x===null||x<0||x>=20))return toast('Điền đủ các ô lãi suất trước khi lưu');if(S.nT&&S.nT<S.nF)return toast('Ngày kết thúc phải sau ngày bắt đầu');put({id:uid(),kind:'rate',k:S.nK,name:'Biểu tự nhập',from:S.nF,to:S.nT,r,note:''});S.nV=['','','','','',''];rForm();toast('Đã lưu biểu mới')}});
 $('seg').addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(!s)return;const t=CALC[(CALC.indexOf(S.tab)+s+CALC.length)%CALC.length];go(t,1);$('t-'+t).focus()});
 for(const[c,f]of[['blCh',d=>S.blSell=iso(P(S.blBuy)+d*DAY)],['plCh',d=>{const m=+$('plSl').max;S.plW=d>=m?0:d}],['cCh',d=>S.cNeed=Math.min(395,d)]]){const el=$(c),mv=e=>{const q=el.getBoundingClientRect();f(Math.max(1,Math.round((e.clientX-q.left)/q.width*el._max)));render()};el.addEventListener('pointerdown',e=>{mv(e);try{el.setPointerCapture(e.pointerId)}catch{}});el.addEventListener('pointermove',e=>{if(e.buttons)mv(e)})}
 const ro=new ResizeObserver(()=>{if(['bao-loc','phat-loc','so-sanh'].includes(S.tab))render()});for(const c of['blCh','plCh','cCh'])ro.observe($(c));
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',render);const mo=new MutationObserver(render);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 addEventListener('hashchange',()=>go(location.hash.slice(1)));
 // Đã có khoản gửi thì mở thẳng Dòng tiền. Ghi hash đầu tiên để nút Quay lại về đúng chỗ.
 go(location.hash.slice(1)||(pos().length?'dong-tien':S.tab));try{history.replaceState(null,'','#'+S.tab)}catch{}boot()}
start({});
}
