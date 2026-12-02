import *as fs from'node:fs'
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output'
const E=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'],err=i=>({e:E[i]}),isE=v=>v&&v.e
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m)
const op=v=>ts[i]?.[5]==v
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a}
const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p==q]}if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:err(3)];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}const e=cmp();i++;return e}
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim()
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a}
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>='])
return cmp()}
let C
const get=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(x.circ)return err(6);if(!('v'in x))x.v=ev(x.ast)??0;return x.v}
const fin=x=>isFinite(x)?x:err(5)
const NUM_RE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/
const N=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?v?1:0:(m=>m?m[2]?+m[1]/100:+m[1]:err(1))(NUM_RE.exec(v))
const T=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':String(Number(v.toPrecision(15)))
const B=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!=0:({TRUE:true,FALSE:false}[v.toUpperCase()]??err(1))
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2
const Z=(v,w)=>v==null?(typeof w=='number'?0:typeof w=='string'?'':false):v
const K=(a,b)=>{a=Z(a,b);b=Z(b,a);const x=R(a),y=R(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase();return a<b?-1:a>b?1:0}a=+a;b=+b;return a<b?-1:a>b?1:0}
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||isE(x)||R(x)!=R(v))continue;const o=K(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f}
const W=v=>isE(v)?v:Math.trunc(v)
const A=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o}
const nums=a=>{const o=[];for(const n of a){if(n[0]=='g'){for(const v of A(n[1])){if(isE(v))return v;if(typeof v=='number')o.push(v)}}else{const v=N(ev(n));if(isE(v))return v;o.push(v)}}return o}
const side=(a,l)=>{if(a.length<1||a.length>2)return err(1);const t=T(ev(a[0]));if(isE(t))return t;const n=a.length>1?W(N(ev(a[1]))):1;if(isE(n))return n;if(n<0)return err(1);return l?t.slice(0,n):n?t.slice(-n):''}
const part=(a,k)=>{if(a.length!=1)return err(1);let n=N(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return err(5);const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const S=a=>{const x=nums(a);return isE(x)?x:[x.reduce((s,y)=>s+y,0),x.length]}
const F={
SUM:a=>{const s=S(a);return isE(s)?s:fin(s[0])},
AVERAGE:a=>{const s=S(a);return isE(s)?s:s[1]?fin(s[0]/s[1]):err(0)},
MIN:a=>{const x=nums(a);return isE(x)?x:x.length?Math.min(...x):0},
MAX:a=>{const x=nums(a);return isE(x)?x:x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const x of a){const g=x[0]=='g';for(const v of g?A(x[1]):[ev(x)])if(typeof v=='number')n++;else if(!g&&(typeof v=='boolean'||typeof v=='string'&&!isE(N(v))))n++}return n},
IF:a=>{if(a.length<2||a.length>3)return err(1);const c=B(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return err(1);const v=ev(a[0]);if(isE(v))return v;if(v==null)return err(4);const q=a[1][0]=='g'?a[1][1]:null;if(!q)return err(1);const c=W(N(ev(a[2])));if(isE(c))return c;const p=a.length>3?B(ev(a[3])):true;if(isE(p))return p;if(c<1)return err(1);if(c>q[2]-q[0]+1)return err(2);const k=L(v,A([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?err(4):get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return err(1);const q=a[0][0]=='g'?a[0][1]:null;if(!q)return err(1);let r=W(N(ev(a[1])));if(isE(r))return r;let c=1;if(a.length>2){c=W(N(ev(a[2])));if(isE(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return err(1);if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return err(2);return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(a.length<2||a.length>3)return err(1);const v=ev(a[0]);if(isE(v))return v;if(v==null)return err(4);const q=a[1][0]=='g'?a[1][1]:null;if(!q)return err(1);let t=1;if(a.length>2){t=W(N(ev(a[2])));if(isE(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return err(4);const k=L(v,A(q),t);return k<0?err(4):k+1},
CONCAT:a=>{let s='';for(const x of a){for(const v of x[0]=='g'?A(x[1]):[ev(x)]){const t=T(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!=1)return err(1);const t=T(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(a.length!=3)return err(1);const p=[];for(const x of a){const v=W(N(ev(x)));if(isE(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return err(5);const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?err(5):s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)}
const bin=(o,a,b)=>{
if(o=='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t}
if(o=='='||o=='<>'||o=='<'||o=='>'||o=='<='||o=='>='){if(isE(a))return a;if(isE(b))return b;const c=K(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y
if(o=='+')return fin(x+y);if(o=='-')return fin(x-y);if(o=='*')return fin(x*y)
if(o=='/')return y==0?err(0):fin(x/y)
if(x==0&&y==0)return err(5);if(x==0&&y<0)return err(0)
const p=Math.pow(x,y);return Number.isNaN(p)?err(5):fin(p)}
function ev(n){
const k=n[0]
if(k=='l')return n[1]
if(k=='g')return n[2]?get(n[1][0],n[1][1]):err(1)
if(k=='n'){if(n[1]=='+')return ev(n[2]);const x=N(ev(n[2]));return isE(x)?x:x==0?0:-x}
if(k=='p'){const x=N(ev(n[1]));return isE(x)?x:x/100}
if(k=='f'){const f=F[n[1]];return f?f(n[2]):err(3)}
return bin(n[1],ev(n[2]),ev(n[3]))}
const walk=(n,s)=>{if(n[0]=='g'){const q=n[1];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const x=C.get(r*32+c);if(x&&x.ast)s.add(x)}}else if(n[0]=='b'){walk(n[2],s);walk(n[3],s)}else if(n[0]=='n')walk(n[2],s);else if(n[0]=='p')walk(n[1],s);else if(n[0]=='f')for(const a of n[2])walk(a,s)}
const isCirc=x=>{const s=new Set([x]),st=[...x.d];while(st.length){const y=st.pop();if(y===x)return 1;if(!s.has(y)){s.add(y);for(const z of y.d)st.push(z)}}return 0}
const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':String(v??0)
function workbook(t){
C=new Map();const o=[]
for(const line of t.split('\n')){
if(!line)continue
const i=line.indexOf('\t'),ref=line.slice(0,i),s=line.slice(i+1),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,f:ref}
if(s[0]=='='){x.ast=parse(s.slice(1));o.push(x)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
C.set(r*32+c,x)}
for(const x of o){x.d=new Set();walk(x.ast,x.d)}
for(const x of o)x.circ=isCirc(x)
return o.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('')}
for(const d of fs.readdirSync(I).sort()){const p=O+'/'+d;fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/values.txt',workbook(fs.readFileSync(I+'/'+d+'/workbook.txt','utf8')))}
