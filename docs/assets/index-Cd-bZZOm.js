(function(){"use strict";const De=(e,t,n=[])=>{const a=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(t).forEach(r=>{a.setAttribute(r,String(t[r]))}),n.length&&n.forEach(r=>{const o=De(...r);a.appendChild(o)}),a};var Ct=([e,t,n])=>De(e,t,n);const St=e=>Array.from(e.attributes).reduce((t,n)=>(t[n.name]=n.value,t),{}),At=e=>typeof e=="string"?e:!e||!e.class?"":e.class&&typeof e.class=="string"?e.class.split(" "):e.class&&Array.isArray(e.class)?e.class:"",Tt=e=>e.flatMap(At).map(n=>n.trim()).filter(Boolean).filter((n,a,r)=>r.indexOf(n)===a).join(" "),Mt=e=>e.replace(/(\w)(\w*)(_|-|\s*)/g,(t,n,a)=>n.toUpperCase()+a.toLowerCase()),Ue=(e,{nameAttr:t,icons:n,attrs:a})=>{const r=e.getAttribute(t);if(r==null)return;const o=Mt(r),i=n[o];if(!i)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);const u=St(e),[l,f,c]=i,d={...f,"data-lucide":r,...a,...u},m=Tt(["lucide",`lucide-${r}`,u,a]);m&&Object.assign(d,{class:m});const A=Ct([l,d,c]);return e.parentNode?.replaceChild(A,e)};const y={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const Rt=["svg",y,[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]]];const Nt=["svg",y,[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]]];const It=["svg",y,[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]]];const qt=["svg",y,[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]]];const Ot=["svg",y,[["path",{d:"M20 6 9 17l-5-5"}]]];const Et=["svg",y,[["path",{d:"m6 9 6 6 6-6"}]]];const Pt=["svg",y,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m9 14 2 2 4-4"}]]];const Lt=["svg",y,[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];const Dt=["svg",y,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]]];const Ut=["svg",y,[["path",{d:"M15 3h6v6"}],["path",{d:"M10 14 21 3"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]];const Ft=["svg",y,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]]];const Bt=["svg",y,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M12 12v6"}],["path",{d:"m15 15-3-3-3 3"}]]];const jt=["svg",y,[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]]];const Wt=["svg",y,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];const Ht=["svg",y,[["path",{d:"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"}]]];const Gt=["svg",y,[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1"}]]];const Vt=["svg",y,[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]]];const zt=["svg",y,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];const _t=["svg",y,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];const Yt=({icons:e={},nameAttr:t="data-lucide",attrs:n={}}={})=>{if(!Object.values(e).length)throw new Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(typeof document>"u")throw new Error("`createIcons()` only works in a browser environment.");const a=document.querySelectorAll(`[${t}]`);if(Array.from(a).forEach(r=>Ue(r,{nameAttr:t,icons:e,attrs:n})),t==="data-lucide"){const r=document.querySelectorAll("[icon-name]");r.length>0&&(console.warn("[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"),Array.from(r).forEach(o=>Ue(o,{nameAttr:"icon-name",icons:e,attrs:n})))}},Fe="Common Ground Consulting",me="Working Documents/First-Session Brief.md",Be="common-ground-codex.zip",je={intake:"Missing ticket details",updates:"Customer status updates"},ve=`Help a new consultant prepare for a first client meeting without needing a manager to walk them through each step. Use the approved procedure, note template and Session Question Bank. Use only the assigned client's record and resource index for case details. If a required source is missing, stop and ask for it.

First, cite one fact and flag one gap. Ask what the consultant wants to focus on. Wait for their answer before drafting.

Write a one-page first-session brief for manager review. Keep it under 250 words. Include client context, four suggested questions labeled by category, approved resources, the first-note deadline and reviewer, and a "Confirm with the manager" section.

Cite filenames and dates or versions. Label estimates. Explain corrections and flag conflicts. Never invent facts, links or procedures, take external actions or mark a draft approved.`;function We(e){return e.trim()?`${ve}

Manager guidance: ${e.trim()}`:ve}const ge="I'm the new consultant at Common Ground Consulting assigned to Beacon IT Repair. It's 2 December 2026, before our first meeting. Use the five fictional practice files. Show me one fact I can verify and one thing I still need to confirm. Cite the source. Ask me to choose between missing ticket details and customer status updates, then wait before drafting.";function Kt(e,t){const n=e==="codex"?`Use the blank template in "${me}". Save the draft there and show it in this chat. Leave the source files unchanged.`:e==="chat"?"Show the draft here in this chat.":"Show the draft here in our project chat.";return`Focus on ${je[t].toLowerCase()}. Use the onboarding instructions to draft consultant C-07's first-session brief for Beacon IT Repair. Make it clear what I should review, ask and confirm before the meeting.

${n}`}function Qt(e,t){return`Check my review notes against the five approved sources. Correct the brief, retain source references and label estimates. Put unresolved questions under "Confirm with the manager." Keep the brief under 250 words and marked as a draft for manager review.

${e==="codex"?`Update only "${me}" and show the revised brief in this chat.`:"Show the revised brief in this chat."} After the brief, explain one correction or confirmation and cite its source. Suggest one change to the onboarding instructions that would help the next hire. Keep client details out of that suggestion.

Review notes:
${t.trim()||"[Add a claim, the source you checked and what needs to change.]"}`}var M=Uint8Array,O=Uint16Array,we=Int32Array,be=new M([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),ye=new M([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),He=new M([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Ge=function(e,t){for(var n=new O(31),a=0;a<31;++a)n[a]=t+=1<<e[a-1];for(var r=new we(n[30]),a=1;a<30;++a)for(var o=n[a];o<n[a+1];++o)r[o]=o-n[a]<<5|a;return{b:n,r}},Ve=Ge(be,2),Zt=Ve.b,ke=Ve.r;Zt[28]=258,ke[258]=28;for(var Jt=Ge(ye,0),ze=Jt.r,xe=new O(32768),g=0;g<32768;++g){var _=(g&43690)>>1|(g&21845)<<1;_=(_&52428)>>2|(_&13107)<<2,_=(_&61680)>>4|(_&3855)<<4,xe[g]=((_&65280)>>8|(_&255)<<8)>>1}for(var se=(function(e,t,n){for(var a=e.length,r=0,o=new O(t);r<a;++r)e[r]&&++o[e[r]-1];var i=new O(t);for(r=1;r<t;++r)i[r]=i[r-1]+o[r-1]<<1;var u;if(n){u=new O(1<<t);var l=15-t;for(r=0;r<a;++r)if(e[r])for(var f=r<<4|e[r],c=t-e[r],d=i[e[r]-1]++<<c,m=d|(1<<c)-1;d<=m;++d)u[xe[d]>>l]=f}else for(u=new O(a),r=0;r<a;++r)e[r]&&(u[r]=xe[i[e[r]-1]++]>>15-e[r]);return u}),X=new M(288),g=0;g<144;++g)X[g]=8;for(var g=144;g<256;++g)X[g]=9;for(var g=256;g<280;++g)X[g]=7;for(var g=280;g<288;++g)X[g]=8;for(var pe=new M(32),g=0;g<32;++g)pe[g]=5;var Xt=se(X,9,0),en=se(pe,5,0),_e=function(e){return(e+7)/8|0},Ye=function(e,t,n){return(n==null||n>e.length)&&(n=e.length),new M(e.subarray(t,n))},tn=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],te=function(e,t,n){var a=new Error(t||tn[e]);if(a.code=e,Error.captureStackTrace&&Error.captureStackTrace(a,te),!n)throw a;return a},V=function(e,t,n){n<<=t&7;var a=t/8|0;e[a]|=n,e[a+1]|=n>>8},ie=function(e,t,n){n<<=t&7;var a=t/8|0;e[a]|=n,e[a+1]|=n>>8,e[a+2]|=n>>16},$e=function(e,t){for(var n=[],a=0;a<e.length;++a)e[a]&&n.push({s:a,f:e[a]});var r=n.length,o=n.slice();if(r<=1){var i=r&&n[0].s,u=new M(i+1);return u[i]=1,{t:u,l:1}}n.sort(function(L,C){return L.f-C.f}),n.push({s:-1,f:25001});var l=n[0],f=n[1],c=0,d=1,m=2;for(n[0]={s:-1,f:l.f+f.f,l,r:f};d!=r-1;)l=n[n[c].f<n[m].f?c++:m++],f=n[c!=d&&n[c].f<n[m].f?c++:m++],n[d++]={s:-1,f:l.f+f.f,l,r:f};for(var A=o[0].s,a=1;a<r;++a)o[a].s>A&&(A=o[a].s);var w=new O(A+1),b=Ce(n[d-1],w,0);if(b>t){var a=0,$=0,I=b-t,q=1<<I;for(o.sort(function(C,h){return w[h.s]-w[C.s]||C.f-h.f});a<r;++a){var j=o[a].s;if(w[j]>t)$+=q-(1<<b-w[j]),w[j]=t;else break}for($>>=I;$>0;){var D=o[a].s;w[D]<t?$-=1<<t-w[D]++-1:++a}for(;a>=0&&$;--a){var S=o[a].s;w[S]==t&&(--w[S],++$)}b=t}return{t:new M(w),l:b}},Ce=function(e,t,n){return e.s==-1?Math.max(Ce(e.l,t,n+1),Ce(e.r,t,n+1)):t[e.s]=n},Ke=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new O(++t),a=0,r=e[0],o=1,i=function(l){n[a++]=l},u=1;u<=t;++u)if(e[u]==r&&u!=t)++o;else{if(!r&&o>2){for(;o>138;o-=138)i(32754);o>2&&(i(o>10?o-11<<5|28690:o-3<<5|12305),o=0)}else if(o>3){for(i(r),--o;o>6;o-=6)i(8304);o>2&&(i(o-3<<5|8208),o=0)}for(;o--;)i(r);o=1,r=e[u]}return{c:n.subarray(0,a),n:t}},ce=function(e,t){for(var n=0,a=0;a<t.length;++a)n+=e[a]*t[a];return n},Qe=function(e,t,n){var a=n.length,r=_e(t+2);e[r]=a,e[r+1]=a>>8,e[r+2]=e[r]^255,e[r+3]=e[r+1]^255;for(var o=0;o<a;++o)e[r+o+4]=n[o];return(r+4+a)*8},Ze=function(e,t,n,a,r,o,i,u,l,f,c){V(t,c++,n),++r[256];for(var d=$e(r,15),m=d.t,A=d.l,w=$e(o,15),b=w.t,$=w.l,I=Ke(m),q=I.c,j=I.n,D=Ke(b),S=D.c,L=D.n,C=new O(19),h=0;h<q.length;++h)++C[q[h]&31];for(var h=0;h<S.length;++h)++C[S[h]&31];for(var ee=$e(C,7),p=ee.t,z=ee.l,P=19;P>4&&!p[He[P-1]];--P);var ae=f+5<<3,U=ce(r,X)+ce(o,pe)+i,F=ce(r,m)+ce(o,b)+i+14+3*P+ce(C,p)+2*C[16]+3*C[17]+7*C[18];if(l>=0&&ae<=U&&ae<=F)return Qe(t,c,e.subarray(l,l+f));var W,T,B,J;if(V(t,c,1+(F<U)),c+=2,F<U){W=se(m,A,0),T=m,B=se(b,$,0),J=b;var Oe=se(p,z,0);V(t,c,j-257),V(t,c+5,L-1),V(t,c+10,P-4),c+=14;for(var h=0;h<P;++h)V(t,c+3*h,p[He[h]]);c+=3*P;for(var H=[q,S],ue=0;ue<2;++ue)for(var re=H[ue],h=0;h<re.length;++h){var G=re[h]&31;V(t,c,Oe[G]),c+=p[G],G>15&&(V(t,c,re[h]>>5&127),c+=re[h]>>12)}}else W=Xt,T=X,B=en,J=pe;for(var h=0;h<u;++h){var R=a[h];if(R>255){var G=R>>18&31;ie(t,c,W[G+257]),c+=T[G+257],G>7&&(V(t,c,R>>23&31),c+=be[G]);var oe=R&31;ie(t,c,B[oe]),c+=J[oe],oe>3&&(ie(t,c,R>>5&8191),c+=ye[oe])}else ie(t,c,W[R]),c+=T[R]}return ie(t,c,W[256]),c+T[256]},nn=new we([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),an=new M(0),rn=function(e,t,n,a,r,o){var i=o.z==null?e.length:o.z,u=new M(a+i+5*(1+Math.ceil(i/7e3))+r),l=u.subarray(a,u.length-r),f=o.l,c=(o.r||0)&7,d=o.w||0;if(t){c&&(l[0]=o.r>>3);for(var m=nn[t-1],A=m>>13,w=m&8191,b=(1<<n)-1,$=o.p||new O(32768),I=o.h||new O(b+1),q=Math.ceil(n/3),j=2*q,D=function(Le){return(e[Le]^e[Le+1]<<q^e[Le+2]<<j)&b},S=new we(25e3),L=new O(288),C=new O(32),h=0,ee=0,p=o.i||0,z=0,P=d;p+2<i;++p){var ae=D(p),U=p&32767,F=I[ae];if($[U]=F,I[ae]=U,d<=p){var W=i-p;if((h>7e3||z>24576)&&(W>423||!f)){c=Ze(e,l,0,S,L,C,ee,z,P,p-P,c),z=h=ee=0,P=p;for(var T=0;T<286;++T)L[T]=0;for(var T=0;T<30;++T)C[T]=0}var B=2,J=0,Oe=w,H=U-F&32767;if(W>2&&ae==D(p-H))for(var ue=Math.min(A,W)-1,re=Math.min(32767,p),G=Math.min(258,W);H<=re&&--Oe&&U!=F;){if(e[p+B]==e[p+B-H]){for(var R=0;R<G&&e[p+R]==e[p+R-H];++R);if(R>B){if(B=R,J=H,R>ue)break;for(var oe=Math.min(H,R-2),yt=0,T=0;T<oe;++T){var Ee=p-H+T&32767,Mn=$[Ee],kt=Ee-Mn&32767;kt>yt&&(yt=kt,F=Ee)}}}U=F,F=$[U],H+=U-F&32767}if(J){S[z++]=268435456|ke[B]<<18|ze[J];var xt=ke[B]&31,$t=ze[J]&31;ee+=be[xt]+ye[$t],++L[257+xt],++C[$t],d=p+B,++h}else S[z++]=e[p],++L[e[p]]}}for(p=Math.max(p,d);p<i;++p)S[z++]=e[p],++L[e[p]];c=Ze(e,l,f,S,L,C,ee,z,P,p-P,c),f||(o.r=c&7|l[c/8|0]<<3,c-=7,o.h=I,o.p=$,o.i=p)}else{for(var Rn=Math.max(i,d+f),p=d;p<Rn;p+=65535){var Pe=p+65535;Pe>=i&&(l[c/8|0]=f,Pe=i),c=Qe(l,c+1,e.subarray(p,Pe))}o.i=i}return Ye(u,0,a+_e(c)+r)},on=(function(){for(var e=new Int32Array(256),t=0;t<256;++t){for(var n=t,a=9;--a;)n=(n&1&&-306674912)^n>>>1;e[t]=n}return e})(),sn=function(){var e=-1;return{p:function(t){for(var n=e,a=0;a<t.length;++a)n=on[n&255^t[a]]^n>>>8;e=n},d:function(){return~e}}},cn=function(e,t,n,a,r){if(!r&&(r={l:1},t.dictionary)){var o=t.dictionary.subarray(-32768),i=new M(o.length+e.length);i.set(o),i.set(e,o.length),e=i,r.w=o.length}return rn(e,t.level==null?6:t.level,t.mem==null?r.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+t.mem,n,a,r)},Se=function(e,t){var n={};for(var a in e)n[a]=e[a];for(var a in t)n[a]=t[a];return n},k=function(e,t,n){for(;n;++t)e[t]=n,n>>>=8},Y=function(e,t,n){for(;n;++t)n-=e[t]=n%256,n/=256};function ln(e,t){return cn(e,t||{},0,0)}var Je=function(e,t,n,a){for(var r in e){var o=e[r],i=t+r,u=a;Array.isArray(o)&&(u=Se(a,o[1]),o=o[0]),ArrayBuffer.isView(o)?n[i]=[o,u]:(n[i+="/"]=[new M(0),u],Je(o,i,n,a))}},Xe=typeof TextEncoder<"u"&&new TextEncoder,dn=typeof TextDecoder<"u"&&new TextDecoder,un=0;try{dn.decode(an,{stream:!0}),un=1}catch{}function Ae(e,t){var n;if(Xe)return Xe.encode(e);for(var a=e.length,r=new M(e.length+(e.length>>1)),o=0,i=function(f){r[o++]=f},n=0;n<a;++n){if(o+5>r.length){var u=new M(o+8+(a-n<<1));u.set(r),r=u}var l=e.charCodeAt(n);l<128||t?i(l):l<2048?(i(192|l>>6),i(128|l&63)):l>55295&&l<57344?(l=65536+((l&1023)<<10)|e.charCodeAt(++n)&1023,i(240|l>>18),i(128|l>>12&63),i(128|l>>6&63),i(128|l&63)):(i(224|l>>12),i(128|l>>6&63),i(128|l&63))}return Ye(r,0,o)}var et=function(e){var t=0;if(e)for(var n in e){var a=e[n].length;t+=a+4}return t>65535&&te(9),t},Te=function(e,t,n){return Math.max(e,t,n)>4294967295?n<0?20:28:0},tt=function(e,t,n,a,r,o,i,u){var l=a.length,f=u&&u.length,c=n.extra,d=n.size;c&&c[1]&&te(9),k(e,t,i>=0?33639248:67324752),t+=4,i>=0&&(e[t++]=20,e[t++]=n.os),e[t]=20,t+=2,e[t++]=n.flag<<1|(o<0&&8),e[t++]=r&&8,e[t++]=n.compression,e[t++]=n.compression>>8;var m=new Date(n.mtime==null?Date.now():n.mtime),A=m.getFullYear()-1980;if((A<0||A>119)&&te(10),k(e,t,A<<25|m.getMonth()+1<<21|m.getDate()<<16|m.getHours()<<11|m.getMinutes()<<5|m.getSeconds()>>1),t+=4,o>=0){var w=Te(d,o,i);if(w){var b=new M(w-4);c=Se(c||{},{1:b}),Y(b,0,d),Y(b,8,o),i>=0&&(Y(b,16,i),i=4294967295),d=o=4294967295}k(e,t,n.crc),k(e,t+4,o),k(e,t+8,d)}k(e,t+12,l),k(e,t+14,et(c)),t+=16,i>=0&&(k(e,t,f),k(e,t+6,n.attrs),k(e,t+10,i),t+=14),e.set(a,t),t+=l;for(var $ in c){var I=c[$],q=I.length;k(e,t,+$),k(e,t+2,q),e.set(I,t+4),t+=4+q}return f&&(e.set(u,t),t+=f),t},pn=function(e,t){return e>65535||t>4294967295?98:22},hn=function(e,t,n,a,r,o){(a>65535||o>4294967295)&&(k(e,t,101075792),e[t+4]=44,e[t+12]=e[t+14]=45,Y(e,t+24,a),Y(e,t+32,a),Y(e,t+40,r),Y(e,t+48,o),k(e,t+56,117853008),Y(e,t+64,t+n),e[t+72]=1,a=65535,r=o=4294967295,t+=76),k(e,t,101010256),k(e,t+8,a),k(e,t+10,a),k(e,t+12,r),k(e,t+16,o)};function fn(e,t){t||(t={});var n=Object.create(null),a=[];Je(e,"",n,t);var r=0,o=0;for(var i in n){var u=n[i],l=u[0],f=u[1],c=f.level==0?0:8,d=Ae(i),m=d.length,A=f.comment,w=A&&Ae(A),b=w?w.length:0,$=et(f.extra);m>65535&&te(11),b>65535&&te(15);var I=c?ln(l,f):l,q=I.length,j=sn();j.p(l),a.push(Se(f,{size:l.length,crc:j.d(),c:I,f:d,m:w,u:m!=i.length||w&&A.length!=b,o:r,compression:c}));var D=30+m+$+Te(l.length,q,-1)+q;o+=D+46+m+$+Te(l.length,q,r)+b,r+=D}for(var S=new M(o+pn(a.length,r)),L=r,C=o-r,h=0;h<a.length;++h){var d=a[h];S.set(d.c,tt(S,d.o,d,d.f,d.u,d.c.length,-1)),r=tt(S,r,d,d.f,d.u,d.c.length,d.o,d.m)}return hn(S,r,0,a.length,C,L),S}const K=[{id:"crm",file:"01-crm-snapshot.txt",title:"CRM snapshot",category:"Client context",version:"As of 1 Dec 2026",content:`SIMULATION ONLY | FICTIONAL CLIENT DATA
Beacon IT Repair
CRM snapshot BIR-026 | As of 1 December 2026
This is a fabricated consulting client record for an onboarding exercise. No company, person, appointment, or operational figure in this record is real.
Client and assignment
Industry: Computer and small-business IT repair. Service area: Boston, Massachusetts (fictional; no street address supplied).
Services: Laptop and desktop diagnostics, repairs, and small-office technology support.
Team: 8 staff, comprising 1 owner, 2 front-desk staff, and 5 technicians.
Case status: Assigned; first consultation not yet held. Intake coordinator: IC-02. Assigned consultant: C-07. Onboarding manager: M-01. These are synthetic role identifiers, not real contacts.
First consultation: 3 December 2026, 10:00 a.m. Eastern, 45 minutes. Meeting link: Not supplied. Objective: Map the intake-to-ticket handoff and identify one manageable process improvement.
Activity history
24 November 2026 | Intake note, IC-02: Owner described 6 staff and inconsistent front-desk-to-technician handoffs. Customers sometimes call for updates before the ticket status has been updated. No supporting records were supplied.
30 November 2026 | Follow-up note, IC-02: Owner corrected staffing to 8, including two recent hires. Use 8 as the current headcount. Owner estimates about 40 work orders per week and a typical turnaround of 4-6 business days. Both figures remain unverified.
30 November 2026 | Assignment note: IC-02 assigned C-07 to the case. The owner wants a repeatable intake checklist and clearer handoffs. No software procurement or implementation has been approved.
Current workflow, as described by the owner
Front desk receives a repair request and creates a ticket. A technician reviews the ticket, requests missing details, performs diagnostics, and updates status. Front desk contacts the customer. Required fields and escalation ownership are not consistently documented.
Known gaps to clarify
* Budget and decision authority for any future tool purchase have not been established.
* Ticketing platform name, required fields, and frequency of incomplete tickets are not supplied.
* No measured baseline exists for status calls, rework, or turnaround. Do not present owner estimates as verified performance.
* No customer records, device credentials, repair files, or production-system access are included.
Consultant preparation
Review the current Consultant Onboarding SOP v2.0, the first-session note template, and the Session Question Bank. Use the approved resource index for links. Ask the coordinator to confirm meeting access. Do not invent a meeting URL or system login.`},{id:"index",file:"02-resource-index.txt",title:"Approved resource index",category:"Source selection",version:"Updated 2 Dec 2026",content:`SIMULATION ONLY | CURRENT SOURCE INDEX
Approved resources
Beacon IT Repair consultation | Updated 2 December 2026
These are the only approved source links for this exercise. The Drive documents stand in for a consultancy's CRM and shared training library; they do not provide access to live systems.
Current source files
CRM snapshot - client BIR-026
Current client context and intake notes, as of 1 December. The 30 November correction supersedes the earlier staff count. Owner estimates are not independently verified.
Consultant Onboarding SOP v2.0
Current policy, approved and effective 20 November. Controls assignment, preparation, first-note timing, review, and safe AI use.
First-session note template
Current practice template, approved 20 November. Use after a simulated conversation, not to invent outcomes before the meeting.
Session Question Bank
Industry-neutral questions across eight categories, updated 2 December. Select and adapt questions using documented client context. Questions are suggestions, not client facts.
Access gaps
No work-email login, chat-channel URL, production CRM login, meeting link, or client contact details are provided. Ask the intake coordinator to confirm access. Do not invent links, credentials, or contact information.
Version control
Superseded SOP v1.0 is excluded from this public pack. Do not use its self-assignment or five-business-day note rules. An upload or modification timestamp is not evidence of policy approval.

PUBLIC PRACTICE COPY
Approved files in this pack:
01-crm-snapshot.txt
02-resource-index.txt
03-session-question-bank.txt
04-onboarding-sop.txt
05-session-note-template.txt
These filenames replace private Drive links for this public exercise. No production-system access is provided.
`},{id:"questions",file:"03-session-question-bank.txt",title:"Session Question Bank",category:"Suggested questions",version:"v3.0 · 2 Dec 2026",content:`SIMULATION SOURCE | VERSION 3.0 | 2 DECEMBER 2026
Session Question Bank
Industry-neutral questions for business and technology consultations. Use this bank with the client record and current onboarding guidance; it does not contain client facts.
Select and adapt: Choose four to six questions that address the client’s stated goal and information gaps. Use relevant categories, not random selection. Keep questions open-ended and avoid asking for information already documented unless it needs confirmation.
Goals and priorities
* What would make this first conversation useful?
* What is the most important issue or opportunity you want to work on?
* What decision or change would you like this work to support?
Business and customer context
* What does the business provide, and who does it serve?
* What do customers value most about working with you?
* What has changed recently in demand, customer expectations, or the business?
Current workflow
* Walk me through a recent example, from the initial request to completion.
* Which steps, if any, cause delays, repeated work, or inconsistent results?
* What have you already tried, and what happened?
People and handoffs
* Who owns each step, and where does responsibility pass to someone else?
* What information does the next person need to do their part?
* How are missing information, exceptions, or unresolved issues handled?
________________
Tools, information, and access
* Which tools or records does the team use, and which is the source of truth?
* Where is information missing, duplicated, outdated, or difficult to find?
* What access restrictions or sensitive information must we account for?
Capacity and constraints
* What time, staffing, budget, or skills are available for a small improvement?
* Are there deadlines, busy periods, or commitments we need to work around?
* What must stay unchanged while the team tests a new approach?
Evidence and measures of success
* How do you know how well the process works today?
* Which figures are recorded, and which are estimates or still unknown?
* What observable change would indicate improvement, and when could we check it?
Next steps and ownership
* What is the smallest useful next step we could agree on?
* Who needs to approve it, carry it out, and review the result?
* What information or follow-up is needed before that step can begin?
Adaptation rules
Use the client’s terminology only when it appears in the approved record. Keep unknown details as questions. Label the output “Suggested questions” and retain the category so a consultant can trace the selection.
For example, “What information does the next person need?” can become “What information should the assigned consultant receive before the first meeting?” when that handoff is documented. Do not invent roles, systems, problems, or answers.
This bank supplements, but does not override, the current Consultant Onboarding SOP. Follow its confidentiality, scope, and documentation requirements. Do not request credentials or unnecessary sensitive information. Synthetic training material; no real client data.`},{id:"sop",file:"04-onboarding-sop.txt",title:"Onboarding procedure",category:"Current policy",version:"v2.0 · approved 20 Nov",content:`SIMULATION ONLY | CURRENT GUIDANCE
Consultant onboarding
SOP v2.0 | Approved and effective 20 November 2026
Fictional operating guidance for the training simulation. Owner: Onboarding manager M-01. Status: Current. Supersedes v1.0, effective 1 August 2026. An archive upload date does not make an older policy current.
Before the first client session
* The intake coordinator assigns the client to the appropriate consultant. Consultants do not self-assign cases.
* Confirm the assignment and review the latest CRM snapshot, approved onboarding guidance, resource index, and Session Question Bank.
* Separate client-reported estimates from verified observations. Record unanswered questions; do not fill gaps with assumptions.
Access and approved resources
The coordinator confirms access to work email, team chat, CRM, the training library, and shared resources. This simulation provides Google Drive source files only. There are no live CRM credentials, login links, or production accounts.
If a required file or system is unavailable, flag it for the coordinator. Never request device passwords or paste confidential client material into an unapproved AI tool.
During the session
Confirm the client's objective, map the current process, and agree a manageable next step. Use suggested questions from the Session Question Bank as prompts, not as established client facts. Do not promise software implementation, procurement, or performance gains.
After the session
Submit the first session note to the CRM by the end of the next business day. Use the approved note template. A new consultant's first note must be reviewed by the onboarding manager before it is treated as the approved record.
For this exercise, draft the note in a separate practice document only. No live CRM submission is part of the activity.
AI-assisted preparation
Use only approved source files. Cite filenames, links, and source dates; use approval status and effective version to resolve policy currency. Flag missing or contradictory facts for the manager. A human reviewer checks the brief before employee use.`},{id:"note",file:"05-session-note-template.txt",title:"First-session note",category:"After the meeting",version:"v2.0 · approved 20 Nov",content:`SIMULATION ONLY | BLANK PRACTICE TEMPLATE
First-session note
Template v2.0 | Approved 20 November 2026
Complete after a simulated client conversation. Do not manufacture a meeting outcome from pre-meeting CRM notes. Save as a separate draft; this exercise does not write to a live CRM.
Session record
Client ID and business:
Meeting date and duration:
Consultant role ID:
Participants by role:
Client objective:
What was learned
Client-reported facts and estimates:
Consultant observations and supporting evidence:
Current process and handoff issues:
Unanswered questions or conflicting information:
Agreed actions
Action:
Responsible role:
Due date:
Evidence or follow-up needed:
Resources and review
Source files and links used:
Sensitive information removed or excluded:
Draft prepared by:
Manager reviewer:
Review status: Draft / Changes needed / Approved
Submission rule
Current SOP v2.0 requires submission by the end of the next business day. The onboarding manager reviews a new consultant's first note. Any date above is a practice date, not an instruction to contact a real client.`}],mn={ArrowRight:Nt,ArrowLeft:Rt,ArrowUpRight:It,Check:Ot,Copy:Lt,Download:Dt,FileText:Ft,FolderOpen:jt,ExternalLink:Ut,X:_t,RotateCcw:Vt,Printer:Gt,Search:zt,ClipboardCheck:Pt,BookOpen:qt,MessagesSquare:Ht,Folder:Wt,FileUp:Bt,ChevronDown:Et},vn="./",nt="common-ground-learning-v1",Me={chatgpt:{label:"ChatGPT project",icon:"folder-open"},chat:{label:"Single ChatGPT chat",icon:"messages-square"},review:{label:"No account needed",icon:"search"},codex:{label:"Codex (optional)",icon:"folder"}},Re="chatgpt",Q=[{id:"briefing",label:"Meet the team",time:"2 min",title:"Build a reusable onboarding resource"},{id:"sources",label:"Review the sources",time:"1 min",title:"Which files can you reuse?"},{id:"setup",label:"Build the resource",time:"2 min",title:"Set up a ChatGPT project"},{id:"draft",label:"Test with a brief",time:"4 min",title:"Test with Beacon IT Repair"},{id:"review",label:"Check and revise",time:"5 min",title:"Check the first-session brief"},{id:"transfer",label:"Refine for reuse",time:"1 min",title:"Refine the resource for the next hire"}],at=new URLSearchParams(location.search).get("path"),Ne=e=>typeof e=="string"&&Object.hasOwn(Me,e);let Ie={};try{Ie=JSON.parse(localStorage.getItem(nt)||"{}")||{}}catch{}const s={completed:Array.isArray(Ie.completed)?Ie.completed.filter(e=>Q.some(t=>t.id===e)):[],mode:Ne(at)?at:Re,focus:"intake",rule:"",draft:"",reviewNotes:"",checks:{},answers:{},submitted:!1,plan:{task:"",sources:"",reviewer:""}},x=e=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),v=e=>`<i data-lucide="${e}" aria-hidden="true"></i>`,N=(e,t,n,a="secondary",r="")=>`<button class="button ${a}" data-action="${e}" ${r}>${n?v(n):""}${t}</button>`,rt=(e,t)=>`<button class="text-link" data-action="source" data-source="${e}">${x(t||K.find(n=>n.id===e).title)}${v("arrow-up-right")}</button>`,ot=()=>`<div class="source-list">${K.map((e,t)=>`<button class="source-row" data-action="source" data-source="${e.id}"><span class="source-number">0${t+1}</span><span>${x(e.title)}<small>${x(e.version)}</small></span>${v("arrow-up-right")}</button>`).join("")}</div>`,gn=K.map(e=>`--- ${e.file} ---
${e.content}`).join(`

`);function ne(e){switch(e){case"instructions":return We(s.rule);case"opener":return s.mode==="chat"?[We(s.rule),"Approved fictional sources (reference only):",gn,ge].join(`

`):s.mode==="codex"&&s.rule.trim()?`Additional manager guidance: ${s.rule.trim()}

${ge}`:ge;case"draft":return Kt(s.mode,s.focus);case"revise":return Qt(s.mode,s.reviewNotes)}}function st(e){return`<div class="manager-guidance"><label class="field-label" for="manager-rule">${e}</label>
    <textarea id="manager-rule" rows="2" maxlength="240" placeholder="Example: Flag missing links.">${x(s.rule)}</textarea></div>`}function wn(){return`<label class="path-switch">${v(Me[s.mode].icon)}
    <select id="practice-path" aria-label="Practice path">${Object.entries(Me).map(([e,t])=>`<option value="${e}" ${s.mode===e?"selected":""}>${t.label}</option>`).join("")}</select>${v("chevron-down")}</label>`}const he=(e,t,n="")=>`<button type="button" class="text-link" data-action="mode" data-mode="${e}" data-route="${n}">${t}</button>`,it=()=>s.mode==="codex"?"Codex":"ChatGPT",ct=()=>`<a data-project-download class="button primary" href="${vn}downloads/${Be}" download="${Be}">${v("download")}Download Codex project</a>`,lt=`<a class="button secondary" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ${v("external-link")}</a>`;function bn(e){return s.mode==="review"?{setup:"Identify the guidance a new hire needs",draft:"Test the guidance with a sample brief"}[e.id]||e.title:e.id==="setup"&&s.mode==="codex"?"Open the project in Codex":e.id==="setup"&&s.mode==="chat"?"Try the instructions in one chat":e.title}const le=`DRAFT FOR REVIEW - contains deliberate errors

Beacon IT Repair has six staff and handles a verified 40 work orders each week. Consultant C-07 is preparing for the first client meeting. The business wants more consistent front-desk-to-technician handoffs.

Suggested questions
- Where does information go missing between the front desk and technicians?
- Which ticket details do technicians need before diagnostics?
- How could the team measure a small improvement?

Preparation and next steps
Review the CRM snapshot, onboarding procedure, and Session Question Bank. Recommend implementing a new ticketing platform. Submit the first session note within five business days.

Confirm with the manager
The meeting link and ticketing platform name are not supplied.

Sources: 01-crm-snapshot.txt; 03-session-question-bank.txt; 04-onboarding-sop.txt.`,dt=[{text:"Beacon has eight staff.",correct:"supported",source:"crm",explanation:"The 30 November correction supersedes the earlier six-person count."},{text:"Forty work orders per week is a verified baseline.",correct:"correction",source:"crm",explanation:"This is the owner's estimate, not an independently verified baseline. Label it as an estimate."},{text:"The first session note is due within five business days.",correct:"correction",source:"sop",explanation:"Current SOP v2.0 requires the note by the end of the next business day, with manager review."},{text:"The client uses ServiceNow to manage tickets.",correct:"missing",source:"crm",explanation:"The ticketing platform is not named. Ask for confirmation; do not infer it."},{text:"The intake coordinator assigns the consultant.",correct:"supported",source:"sop",explanation:"The current procedure assigns this responsibility to the intake coordinator."}],ut=[["independent","Next steps are clear."],["facts","Facts match the CRM."],["estimates","Estimates and questions are labeled."],["sources","Sources and links are accurate."],["procedure","Note deadline and reviewer match the procedure."],["gaps","Unanswered questions are flagged."]];function fe(e,t){const n=e==="opener"&&s.mode==="chat",a=e==="instructions"?"Copy instructions":n?"Copy prompt + sources":"Copy prompt",r=e==="instructions"?"View instructions":n?"View prompt and files":"View prompt";return`<section class="prompt-block" aria-label="${t}">
    <div class="prompt-heading"><span>${v("clipboard-check")}${t}</span>${N("copy-prompt",a,"copy","small",`data-prompt="${e}"`)}</div>
    <details><summary>${r}</summary><pre data-prompt-preview="${e}">${x(ne(e))}</pre></details>
  </section>`}function pt(){try{localStorage.setItem(nt,JSON.stringify({completed:s.completed}))}catch{}}function ht(){return Math.max(0,Q.findIndex(e=>`#${e.id}`===location.hash))}function E(e){const t=document.querySelector("#toast");t.textContent=e,t.classList.add("visible"),clearTimeout(E.timeout),E.timeout=setTimeout(()=>t.classList.remove("visible"),3500)}function ft(){Yt({icons:mn,attrs:{"stroke-width":1.7}})}function de(e,t,n="text/plain;charset=utf-8"){const a=URL.createObjectURL(new Blob([t],{type:n})),r=document.createElement("a");r.href=a,r.download=e,r.click(),setTimeout(()=>URL.revokeObjectURL(a),1e3)}async function yn(e,t){try{await navigator.clipboard.writeText(e),E(t==="instructions"?"Instructions copied.":`Copied. Paste into ${it()}.`)}catch{const n=document.createElement("textarea");n.value=e,n.className="clipboard-fallback",document.body.append(n),n.select();const a=document.execCommand("copy");n.remove(),E(a?"Copied to clipboard.":"Copy was blocked. Select the prompt text and copy it manually.")}}function kn(){const e={chatgpt:"Save your guidance in a ChatGPT project. Test it with a one-page brief for a new consultant’s first meeting.",chat:"Write reusable instructions. Test them with a first-session brief in one chat.",review:"Check a sample brief. Write one instruction that would help the next hire.",codex:"Test the onboarding instructions in Codex. Improve one instruction for the next hire."},t=s.mode==="review";return`<p class="lead">You manage a 12-person consulting team. What do you explain to every new hire?</p>
    <section class="start-band">
      <div><h2>${s.mode==="codex"?"Optional Codex exercise":"Your task"}</h2><p>${e[s.mode]}</p></div>
      <div class="start-actions">${t?`<a class="button primary" href="#draft">${v("file-text")}Read the sample brief</a>`:`<a class="button primary" href="#sources">Review the sources ${v("arrow-right")}</a>${he("review","Practice without an account","draft")}`}</div>
    </section>
    <section class="section"><div class="section-heading"><h2>Common Ground Consulting</h2><span class="muted">Fictional case</span></div>
      <p>New consultants get different advice depending on who trains them.</p>
      <ol class="workflow"><li><span>01</span>Assign the client</li><li class="current"><span>02 · YOUR FOCUS</span>Prepare for the meeting</li><li><span>03</span>Meet the client</li><li><span>04</span>Submit the first note</li></ol>
    </section>`}function xn(){return`<p class="lead">A new client is assigned. Which files change?</p>
    ${ot()}
    <details class="help"><summary>Check your answer</summary>
      <p><strong>Keep:</strong> question bank, procedure and note template (03, 04, 05).</p>
      <p><strong>Replace:</strong> client record and resource index (01, 02).</p>
    </details>`}function $n(){const e=s.mode==="codex",t=s.mode==="review",n=st("Write one instruction for every new hire. Leave out client details."),a=`<details class="help"><summary>Preview the five files</summary>${ot()}</details>`;return t?`${n}${a}`:s.mode==="chat"?`<p class="lead">The first prompt includes your instruction and all five files.</p>
    ${n}
    <div class="actions">${lt}<a class="button primary" href="#draft">Go to the first prompt ${v("arrow-right")}</a></div>
    ${a}`:e?`${n}
    <div class="setup-layout">
      <section><h2>1. Download and unzip</h2><p>Open <strong>${Fe}</strong>.</p>
        ${ct()}
        <h2>2. Start a local chat</h2><p>In Codex, open the folder containing <strong>AGENTS.md</strong>.</p>
        <p>${he("chatgpt","Use the ChatGPT project instead")}</p>
        <a class="text-link" href="https://learn.chatgpt.com/docs/app" target="_blank" rel="noopener">Desktop guide ${v("external-link")}</a>
      </section>
      <section class="folder-view" aria-label="Project contents">
        <h2>${v("folder-open")}${Fe}</h2>
        <ul>${[["file-text","Start Here.txt","Practice steps and prompts"],["file-text","AGENTS.md","Assistant instructions"],["folder","Approved Resources","Procedure, note template, index and question bank"],["folder","Client Records","Beacon IT Repair snapshot"],["folder","Working Documents","First-Session Brief.md"]].map(([r,o,i])=>`<li>${v(r)}<div>${o}<small>${i}</small></div></li>`).join("")}</ul>
      </section>
    </div>
    <div class="callout"><h2>3. <a href="#draft">Send the first prompt</a></h2><p>Wait for one fact, one gap and a question.</p></div>
    <details class="help"><summary>Preview the assistant’s role</summary><pre>${x(ve)}</pre></details>
    ${a}
    <div class="actions">${N("download-pack","Download sources only","download")}</div>`:`<section>
      <div class="section-heading"><h2>1. Create “Consultant Onboarding Pilot”</h2>${lt}</div>
      <p>${he("chat","No project access? Use a single chat.")}</p>
    </section>
    <section class="section">
      <div class="section-heading"><h2>2. Add the practice files</h2>${N("download-pack","Download five sources","download","primary")}</div>
      <p>Unzip and upload the team files (03, 04, 05) and Beacon’s test files (01, 02).</p>
      ${a}
    </section>
    <section class="section"><h2>3. Add your guidance</h2>
      ${n}${fe("instructions","Save in Project settings → Instructions")}
    </section>`}function Cn(){return s.mode==="review"?`<p class="lead">Find one error and one missing instruction.</p>
    <section class="prompt-block"><div class="prompt-heading"><span>${v("file-text")}Practice draft</span>${N("resources","Check sources","folder-open","small")}</div><pre>${x(le)}</pre></section>
    <div class="actions"><a class="button primary" href="#review">${v("file-text")}Edit the practice draft</a></div>`:`<p class="lead">Send both prompts in ${{codex:"your local Codex chat",chatgpt:"the same project chat",chat:"one ChatGPT conversation"}[s.mode]}, one at a time.</p>
    ${fe("opener","1. Ask for one fact and one gap")}
    <section><h2>2. Choose a meeting focus</h2>
      <p>Check one fact in the ${rt("crm","CRM snapshot")}</p>
      <div class="focus-options" role="group" aria-label="Meeting focus">${Object.entries(je).map(([t,n])=>`<button data-action="focus" data-focus="${t}" aria-pressed="${s.focus===t}">${n}</button>`).join("")}</div>
      ${fe("draft","3. Request the one-page brief")}</section>
    <p>${s.mode==="codex"?`Load <strong>${me}</strong> in Step 5.`:"Copy the brief for Step 5."}</p>`}function Sn(){const e=s.mode==="review",t=s.mode==="codex",n=e?"<p>Correct the sample above. Explain one change.</p>":`${fe("revise",`Send your notes in the same ${it()} chat`)}
      <p>${t?"Reload the revised file or paste it above.":"Replace the draft above with the revised brief."}</p>`;return`<p class="lead">Could a new hire prepare without asking you for help?</p>
    <div class="start-band">
      <div><h2>Six staff or eight?</h2><p>Which November entry supports your answer?</p></div>
      ${N("source","Open CRM record","file-text","secondary",'data-source="crm"')}
    </div>
    <div class="section-heading"><h2>1. Check the brief</h2>${N("resources","Open sources","folder-open")}</div>
    ${t?`<div class="import-row"><button class="button secondary" data-action="load-file">${v("file-up")}Load brief from folder</button><input type="file" accept=".md,.txt" hidden id="brief-file"><span>Working Documents / First-Session Brief.md</span></div>`:""}
    <label class="field-label" for="draft-text">${e?"Practice draft · edit the errors directly":t?"Your brief · or paste it here":"Paste the brief from ChatGPT"}</label>
    <textarea id="draft-text" rows="6" placeholder="Fictional case only.">${x(s.draft)}</textarea>
    <div class="field-meta"><span id="word-count" aria-live="polite"></span>${e?N("sample","Restore practice draft","file-text","small"):"<span>Download before reloading.</span>"}</div>
    <label class="field-label" for="review-notes">What would you correct or confirm?</label>
    <textarea id="review-notes" rows="3" placeholder="Name one claim and the source you checked.">${x(s.reviewNotes)}</textarea>
    <details class="help"><summary>Full review checklist</summary><div class="checklist">${ut.map(([a,r])=>`<label><input type="checkbox" data-check="${a}" ${s.checks[a]?"checked":""}><span>${r}</span></label>`).join("")}</div></details>
    <section class="section"><h2>2. Revise the brief</h2>${n}
      ${N("export-work","Download brief and review notes","download","primary")}
      <p class="fine">Draft for manager review. Nothing is submitted.</p>
    </section>
    <details class="help quiz" ${s.submitted?"open":""}><summary>Extra practice: check five claims</summary><p>For each statement, decide whether it is supported, needs correction, or is missing from the sources.</p><form id="evidence-form"><div class="claims">${dt.map((a,r)=>`<fieldset class="claim"><legend><span>0${r+1}</span>${x(a.text)}</legend><div class="choices">${[["supported","Supported"],["correction","Needs correction"],["missing","Not in sources"]].map(([o,i])=>`<label><input type="radio" name="claim-${r}" value="${o}" ${s.answers[r]===o?"checked":""} required>${i}</label>`).join("")}</div>${s.submitted?`<div class="claim-feedback ${s.answers[r]===a.correct?"correct":""}"><strong>${s.answers[r]===a.correct?"Correct.":"Recheck this claim."}</strong> ${x(a.explanation)} ${rt(a.source)}</div>`:""}</fieldset>`).join("")}</div><div class="actions">${N("check-answers","Check my reasoning","clipboard-check","secondary",'type="submit"')}<span id="quiz-result" role="status">${s.submitted?`${dt.filter((a,r)=>a.correct===s.answers[r]).length} of 5 judgments correct. Review the source explanations above.`:""}</span></div></form></details>`}function An(){return`<p class="lead">What would you change so the next hire needs less help?</p>
    <div class="callout"><h2>Update your guidance</h2>
      ${st("Revise one instruction. Leave out client details.")}
      <div class="actions">${N("export-instructions","Download instructions","download","primary")}${N("copy-prompt","Copy instructions","copy","secondary",'data-prompt="instructions"')}</div>
      <p class="fine">${s.mode==="chatgpt"?"Save in Project settings. ":""}Reuse only the instructions and team files (03, 04, 05).</p>
    </div>
    <details class="help"><summary>Optional: plan another test</summary>
      <label class="field-label" for="plan-task">Task</label><input id="plan-task" data-plan="task" value="${x(s.plan.task)}" placeholder="Choose another onboarding task.">
      <label class="field-label" for="plan-sources">Approved sources and permissions</label><textarea id="plan-sources" data-plan="sources" rows="3" placeholder="Which files can a new hire use?">${x(s.plan.sources)}</textarea>
      <label class="field-label" for="plan-reviewer">Reviewer and success criteria</label><textarea id="plan-reviewer" data-plan="reviewer" rows="3" placeholder="Who will check the result? What should the new hire do independently?">${x(s.plan.reviewer)}</textarea>
      <div class="actions">${N("export-plan","Download my test plan","download","primary")}</div>
      <p class="fine">Leave out sensitive details. Your notes stay in this tab.</p>
    </details>
    ${s.mode!=="codex"?`<details class="help"><summary>Optional: try Codex</summary>${he("codex","Set up the Codex exercise","setup")}</details>`:""}`}const Tn=[kn,xn,$n,Cn,Sn,An],qe=new Map;function mt(e){e!==s.mode&&(qe.set(s.mode,{draft:s.draft,reviewNotes:s.reviewNotes,checks:s.checks}),Object.assign(s,qe.get(e)||{draft:e==="review"?le:"",reviewNotes:"",checks:{}}),s.mode=e)}function vt(e,t){if(!Ne(e))return;mt(e);const n=new URL(location.href);n.searchParams.set("path",e),t&&(n.hash=t),history.replaceState(null,"",n),Z(!!t),t||document.querySelector("#practice-path").focus({preventScroll:!0})}s.mode==="review"&&(s.draft=le);function Z(e=!1){const t=ht(),n=Q[t],a=r=>s.mode==="review"&&r.id==="draft"?"Read the draft":r.label;document.title=`${a(n)} | Common Ground learning lab`,document.querySelector("#app").innerHTML=`<header class="app-header"><a class="brand" href="#briefing"><span class="brand-mark">${v("book-open")}</span><span>Common Ground<small>Onboarding learning lab</small></span></a><div class="header-actions"><span class="duration">15-minute lesson</span><button class="icon-button" title="Print this step" aria-label="Print this step" data-action="print">${v("printer")}</button>${N("resources","Source pack","folder-open")}</div></header>
    <div class="app-layout"><aside class="sidebar"><p class="eyebrow">THE LEARNING PATH</p><nav aria-label="Lesson steps">${Q.map((r,o)=>`<a href="#${r.id}" aria-label="Step ${o+1}: ${a(r)}" title="${a(r)}" class="step-link ${o===t?"active":""}" ${o===t?'aria-current="step"':""}><span class="step-number">${s.completed.includes(r.id)?v("check"):String(o+1).padStart(2,"0")}</span><span>${a(r)}<small>${r.time}</small></span></a>`).join("")}</nav><div class="sidebar-bottom"><span id="progress-label">${s.completed.length} of 6 steps reviewed</span><progress value="${s.completed.length}" max="6" aria-labelledby="progress-label"></progress><p class="sidebar-case">Practice case<br><strong>Beacon IT Repair</strong><br>2 December 2026</p><button class="text-link muted" data-action="reset">${v("rotate-ccw")} Reset practice</button></div></aside>
    <main id="main" tabindex="-1"><div class="lesson-heading"><div class="step-bar"><p class="eyebrow">STEP ${String(t+1).padStart(2,"0")} <span>/ ${n.time}</span></p>${wn()}</div><h1 tabindex="-1">${bn(n)}</h1></div>${Tn[t]()}<div class="step-footer"><label class="completion-check"><input id="complete-step" type="checkbox" ${s.completed.includes(n.id)?"checked":""}><span>I've worked through this step</span></label><div class="actions">${t>0?`<a class="button secondary" href="#${Q[t-1].id}">${v("arrow-left")} Back</a>`:""}${t<5?`<a class="button primary" href="#${Q[t+1].id}">Next: ${a(Q[t+1])} ${v("arrow-right")}</a>`:`<a class="button secondary" href="#briefing">Back to the start ${v("arrow-right")}</a>`}</div></div><footer class="page-footer"><button type="button" class="text-link mobile-reset" data-action="reset">${v("rotate-ccw")} Reset practice</button><span>A learning activity by Sarah Forrest.</span><span>Fictional case. Independent teaching supplement.</span></footer></main></div>`,ft(),gt(),e&&(window.scrollTo({top:0,behavior:"instant"}),document.querySelector("h1").focus({preventScroll:!0}))}function gt(){const e=document.querySelector("#word-count");if(!e)return;const t=s.draft.trim()?s.draft.trim().split(/\s+/u).length:0;e.textContent=`${t} words · target: fewer than 250`,e.classList.toggle("over-limit",t>=250)}let wt="crm";function bt(e=wt){const t=K.find(a=>a.id===e)||K[0];wt=t.id;const n=document.querySelector("#source-dialog");n.innerHTML=`<div class="dialog-header"><div><span class="eyebrow">APPROVED PRACTICE MATERIAL</span><h2 id="source-dialog-title">${x(t.title)}</h2></div><button class="icon-button" data-action="close-sources" title="Close sources" aria-label="Close sources">${v("x")}</button></div><div class="source-dialog-grid"><nav aria-label="Source files">${K.map(a=>`<button data-action="source" data-source="${a.id}" ${a.id===t.id?'aria-current="true"':""}>${v("file-text")}${x(a.title)}</button>`).join("")}</nav><div class="source-content"><p class="source-version">${x(t.version)} · ${x(t.file)}</p><pre>${x(t.content)}</pre></div></div><div class="dialog-footer">${s.mode==="codex"?ct():""}${N("download-source","Download this file","download","secondary",`data-source="${t.id}"`)}${N("download-pack","Download five sources","folder-open")}</div>`,ft(),n.open||n.showModal()}document.querySelector(".skip-link").addEventListener("click",e=>{e.preventDefault(),document.querySelector("#main").focus()}),document.addEventListener("click",e=>{const t=e.target.closest("[data-action]");if(!t)return;const n=t.dataset.action;if(n==="source"&&bt(t.dataset.source),n==="resources"&&bt(),n==="close-sources"&&document.querySelector("#source-dialog").close(),n==="mode"&&vt(t.dataset.mode,t.dataset.route),n==="focus"&&(s.focus=t.dataset.focus,document.querySelectorAll("[data-focus]").forEach(a=>a.setAttribute("aria-pressed",String(a===t))),document.querySelector('[data-prompt-preview="draft"]').textContent=ne("draft")),n==="load-file"&&document.querySelector("#brief-file").click(),n==="copy-prompt"&&yn(ne(t.dataset.prompt),t.dataset.prompt),n==="export-instructions"&&de("onboarding-instructions.txt",ne("instructions")),n==="download-source"){const a=K.find(r=>r.id===t.dataset.source);de(a.file,a.content)}if(n==="download-pack"&&(de("common-ground-approved-sources.zip",fn(Object.fromEntries(K.map(a=>[a.file,Ae(a.content)]))),"application/zip"),E("Source pack downloaded: five fictional practice files.")),n==="sample"){if(s.draft.trim()&&s.draft!==le&&!window.confirm("Replace the writing in this tab with the practice draft? Download your work first."))return;s.draft=le,s.checks={},Z(),document.querySelector("#draft-text").focus(),E("Practice draft restored.")}if(n==="export-work"){if(!s.draft.trim()){E("Add a draft before downloading your work."),document.querySelector("#draft-text").focus();return}de("first-session-brief-and-review.md",`# First-session brief

Status: Draft for manager review. Fictional training case.

${s.draft}

## Review notes
${s.reviewNotes||"No review notes recorded."}

## Self-review checklist
${ut.map(([a,r])=>`- [${s.checks[a]?"x":" "}] ${r}`).join(`
`)}

No automated validation or manager approval has been performed by this site.
`)}if(n==="export-plan"){if(!Object.values(s.plan).some(a=>a.trim())){E("Add a task or review plan before downloading."),document.querySelector("#plan-task").focus();return}de("small-workflow-test-plan.md",`# Small workflow test plan

Task: ${s.plan.task||"To define"}

Approved sources and permissions:
${s.plan.sources||"To confirm"}

Reviewer and observable success:
${s.plan.reviewer||"To confirm"}

Test with a second case before expanding. Keep human review and permission checks in place.
`)}n==="print"&&window.print(),n==="reset"&&document.querySelector("#reset-dialog").showModal()}),document.addEventListener("input",e=>{if(e.target.id==="manager-rule"){s.rule=e.target.value;const t=document.querySelector('[data-prompt-preview="instructions"]');t&&(t.textContent=ne("instructions"))}if(e.target.id==="draft-text"&&(s.draft=e.target.value,gt()),e.target.id==="review-notes"){s.reviewNotes=e.target.value;const t=document.querySelector('[data-prompt-preview="revise"]');t&&(t.textContent=ne("revise"))}e.target.dataset.plan&&(s.plan[e.target.dataset.plan]=e.target.value)}),document.addEventListener("change",async e=>{if(e.target.id==="practice-path"&&vt(e.target.value),e.target.id==="brief-file"){const t=e.target.files[0];if(!t)return;if(e.target.value="",!/\.(md|txt)$/i.test(t.name)||t.size>65536){E("Choose a Markdown or text brief smaller than 64 KB.");return}try{const n=await t.text();if(!e.target.isConnected)return;if(!n.trim()||n.includes("\0")){E("Choose a non-empty text brief.");return}if(s.draft.trim()&&s.draft!==n&&!window.confirm("Replace the draft shown here? Your review notes will stay in this tab."))return;s.draft=n,s.checks={},Z(),document.querySelector("#draft-text").focus({preventScroll:!0}),E("Brief loaded. Check it against the sources.")}catch{E("Could not read that file. Paste the draft instead.")}return}if(e.target.dataset.check&&(s.checks[e.target.dataset.check]=e.target.checked),e.target.name?.startsWith("claim-")&&(s.answers[Number(e.target.name.split("-")[1])]=e.target.value,s.submitted&&(s.submitted=!1,document.querySelectorAll(".claim-feedback").forEach(t=>t.remove()),document.querySelector("#quiz-result").textContent="Answers changed. Check your reasoning again.")),e.target.id==="complete-step"){const t=Q[ht()].id;s.completed=e.target.checked?[...new Set([...s.completed,t])]:s.completed.filter(n=>n!==t),pt(),Z(),document.querySelector("#complete-step").focus({preventScroll:!0})}}),document.addEventListener("submit",e=>{if(e.target.id!=="evidence-form")return;e.preventDefault(),s.submitted=!0;const t=window.scrollY;Z(),window.scrollTo(0,t),document.querySelector("#quiz-result").scrollIntoView({block:"nearest"})}),document.querySelector("#cancel-reset").addEventListener("click",()=>document.querySelector("#reset-dialog").close()),document.querySelector("#confirm-reset").addEventListener("click",()=>{qe.clear(),history.replaceState(null,"",location.pathname),Object.assign(s,{completed:[],mode:Re,focus:"intake",rule:"",draft:"",reviewNotes:"",checks:{},answers:{},submitted:!1,plan:{task:"",sources:"",reviewer:""}}),pt(),document.querySelector("#reset-dialog").close(),Z(!0),E("Practice reset.")}),window.addEventListener("hashchange",()=>{const e=new URLSearchParams(location.search).get("path");mt(Ne(e)?e:Re),Z(!0)}),Z()})();
