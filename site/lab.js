function quadrature() {
  const ring=[0,1,3,2];
  const init=()=>({ab:0,pos:0,invalid:0,history:[0],event:'At rest'});
  function sample(s,ab) {
    const delta=(ring.indexOf(ab)-ring.indexOf(s.ab)+4)%4;
    if(delta===1) s.pos++;
    if(delta===3) s.pos--;
    if(delta===2) s.invalid++;
    s.event=['No change','Forward edge','Invalid jump','Reverse edge'][delta];
    s.ab=ab; s.history=[...s.history.slice(-7),ab];
  }
  function turn(s,d) {sample(s,ring[(ring.indexOf(s.ab)+d+4)%4]);}
  return {init,sample,turn,ring};
}
const m=quadrature();
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const bin=(n,w)=>n.toString(2).padStart(w,'0');

function runScenario(which){let s=m.init(),pass=false,actual='';const ticks=n=>repeat(n,()=>m.tick(s));
    if(which===2) m.sample(s,3);
    else {repeat(4,()=>m.turn(s,1));if(which===1) repeat(4,()=>m.turn(s,-1));}
    pass=s.pos===(which===0?4:0)&&s.invalid===(which===2?1:0);actual='Position '+s.pos+' · '+s.invalid+' invalid jumps';
return {s,pass,actual};}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,kind='',disabled=false)=>'<button data-act="'+esc(action)+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const num=(label,key,value,min,max)=>'<label class="field">'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'"></label>';
const select=(label,key,values,current)=>'<label class="field">'+label+'<select data-field="'+key+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const group=(...parts)=>'<div class="group">'+parts.join('')+'</div>';
const hint=t=>'<p class="hint">'+esc(t)+'</p>';
const tags=a=>'<div class="tags">'+a.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const svg=(w,h,label,body,cls='svgplot')=>'<svg class="'+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const line=(x,y,a,b,col='var(--accent)',sw=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+sw+'" '+extra+'/>';
const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,t,size=12,col='var(--dark)')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Consolas,monospace" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
const pathline=(pts,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+pts.join(' ')+'"/>';
const kicker=t=>`<span class="eyebrow">${esc(t)}</span>`;
const metric=(k,v)=>`<div class="metric"><small>${esc(k)}</small><output>${esc(v)}</output></div>`;
const btns=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const note=t=>`<p class="note">${esc(t)}</p>`;
const fmt=(n)=>String(n).padStart(2,'0');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const info=(tag,title,description)=>`<div class="copy">${kicker(tag)}<h1>${title}</h1>${note(description)}</div>`;
const gridLines=(w,h,nx,ny,color)=>seq(nx+1,i=>line(w*i/nx,0,w*i/nx,h,color,1))+seq(ny+1,i=>line(0,h*i/ny,w,h*i/ny,color,1));
function dialPage(s,m){
  const a=s.pos*Math.PI/8;let scale='';
  for(let i=0;i<64;i++){const t=i*Math.PI/32,r=i%4?118:110;scale+=line(140+r*Math.sin(t),140-r*Math.cos(t),140+123*Math.sin(t),140-123*Math.cos(t),i%4?'#7f948c':'#214b45',i%4?1:2);}
  const face=`<defs><radialGradient id="rim" cx=".38" cy=".24" r=".9"><stop stop-color="#ffffee"/><stop offset=".65" stop-color="#b8c3b3"/><stop offset="1" stop-color="#7b998b"/></radialGradient><linearGradient id="metal" x2=".75" y2="1"><stop stop-color="#eef1d7"/><stop offset=".46" stop-color="#c0cfb5"/><stop offset="1" stop-color="#f6f2dc"/></linearGradient></defs>${scale}${dot(140,144,102,'#658578')}${dot(140,140,101,'url(#rim)')}${dot(140,140,87,'url(#metal)')}${seq(6,i=>`<circle cx="140" cy="140" r="${67+i*3}" fill="none" stroke="#718c7130"/>`)}${line(140+55*Math.sin(a),140-55*Math.cos(a),140+88*Math.sin(a),140-88*Math.cos(a),'#153e34',6)}${label(140,157,s.pos,51,'#163e34')}`;
  return `<div class="dial-stage">${info('Motion decoding','Quadrature dial','Rotate the wheel one edge at a time, or sample an A/B word directly.')}<div class="dial-row"><div class="dial-register">${kicker('Channel level')}${[1,0].map((b,i)=>`<div class="channel-led"><i class="${s.ab&(1<<b)?'hot':''}"></i>${'AB'[i]} <b>${(s.ab>>b)&1}</b></div>`).join('')}</div><div class="wheelblock"><div id="dial" class="dial">${svg(280,280,'Rotary encoder, position '+s.pos,face)}</div>${btns(btn('↶ Reverse','rev'),btn('Forward ↷','fwd'))}</div><div class="dial-register">${kicker('Manual sample')}<div class="gray-switch">${m.ring.map(v=>btn(bin(v,2),'ab:'+v,v===s.ab?'sel':'')).join('')}</div></div></div><div class="dial-strip"><div>${kicker('Edge history')}${tags(s.history.map(v=>bin(v,2)))}</div>${metric('Last transition',s.event)}${metric('Invalid jumps',s.invalid)}</div></div>`;
}
const $=id=>document.getElementById(id);
const cases=[["One forward turn","Four edges add four"],["Reverse the turn","Return to position zero"],["Jump from 00 to 11","Flag error and hold position"]];
let u={s:m.init(),chosen:-1,result:'',pulses:0,word:0};


function clearResult(){u.chosen=-1;u.result='';}
function draw(){
  $('lab').innerHTML=dialPage(u.s,m,u);
  $('result').textContent=u.result;
  $('cases').innerHTML=cases.map(([name,goal],i)=>'<button class="case" data-case="'+i+'"><b>'+esc(name)+'</b><span>'+esc(goal)+'</span></button>').join('');
}
$('reset').onclick=()=>{u.s=m.init();u.pulses=0;u.word=0;clearResult();draw();};
$('cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;
  const id=+b.dataset.case, r=runScenario(id);u.s=r.s;u.pulses=0;u.word=u.s.prev??0;u.chosen=id;
  u.result=(r.pass?'Passed':'Failed')+' · '+r.actual;draw();$('testpop').hidePopover();$('testmenu').focus();};
$('all').onclick=()=>{$('dlgTitle').textContent='All 10 demos';$('dlgBody').innerHTML="<nav class=\"catalog\"><a href=\"https://thinh-2149.github.io/matrix-keypad-scanner/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/matrix-keypad-scanner/preview.jpg\" alt=\"\"><span>Matrix Keypad Scanner</span></a><a href=\"https://thinh-2149.github.io/quadrature-decoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/quadrature-decoder/preview.jpg\" alt=\"\"><span>Quadrature Dial Decoder</span></a><a href=\"https://thinh-2149.github.io/four-lane-sorter/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/four-lane-sorter/preview.jpg\" alt=\"\"><span>Four-Lane Sorting Network</span></a><a href=\"https://thinh-2149.github.io/integer-square-root/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/integer-square-root/preview.jpg\" alt=\"\"><span>Integer Square Root</span></a><a href=\"https://thinh-2149.github.io/run-length-encoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/run-length-encoder/preview.jpg\" alt=\"\"><span>Run-Length Stream Encoder</span></a><a href=\"https://thinh-2149.github.io/dds-wave-generator/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/dds-wave-generator/preview.jpg\" alt=\"\"><span>Digital Waveform Synthesizer</span></a><a href=\"https://thinh-2149.github.io/sram-self-test/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/sram-self-test/preview.jpg\" alt=\"\"><span>SRAM Self-Test Controller</span></a><a href=\"https://thinh-2149.github.io/interrupt-controller/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/interrupt-controller/preview.jpg\" alt=\"\"><span>Priority Interrupt Controller</span></a><a href=\"https://thinh-2149.github.io/byte-copy-dma/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/byte-copy-dma/preview.jpg\" alt=\"\"><span>Byte-Copy DMA Engine</span></a><a href=\"https://thinh-2149.github.io/triggered-logic-analyzer/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/triggered-logic-analyzer/preview.jpg\" alt=\"\"><span>Triggered Logic Analyzer</span></a></nav>";$('dialog').showModal();};
$('close').onclick=()=>$('dialog').close();
$('prev').onclick=()=>location.assign('https://thinh-2149.github.io/matrix-keypad-scanner/');
$('next').onclick=()=>location.assign('https://thinh-2149.github.io/four-lane-sorter/');
function act(action){const s=u.s,[what,arg]=action.split(':');clearResult();
if(what==='ab')m.sample(s,+arg);else m.turn(s,what==='fwd'?1:-1);
  draw();
}
function change(key,value){const s=u.s;clearResult();

  draw();
}
$('lab').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;act(a);if(e.detail===0)$('lab').querySelector('[data-act="'+CSS.escape(a)+'"]')?.focus({preventScroll:true});};

$('lab').onchange=e=>{
  const t=e.target;if(!t.dataset.field)return;
  const v=t.tagName==='INPUT'?Math.max(+t.min,Math.min(+t.max,Math.trunc(Number(t.value)||0))):Number(t.value);
  change(t.dataset.field,v);
};

let dialDrag=null;
function angle(e,r){return Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY);}
$('lab').onpointerdown=e=>{
  const d=e.target.closest('#dial');if(!d)return;const r=d.getBoundingClientRect();
  dialDrag={id:e.pointerId,r,last:angle(e,r),rem:0};$('lab').setPointerCapture(e.pointerId);
};
$('lab').onpointermove=e=>{
  if(!dialDrag||dialDrag.id!==e.pointerId)return;
  const p=dialDrag,next=angle(e,p.r),delta=next-p.last;
  p.rem+=Math.atan2(Math.sin(delta),Math.cos(delta));p.last=next;
  const quantum=Math.PI/8,steps=Math.trunc(p.rem/quantum);
  if(steps){p.rem-=steps*quantum;repeat(Math.abs(steps),()=>m.turn(u.s,Math.sign(steps)));clearResult(u);draw();}
};
$('lab').onpointerup=$('lab').onpointercancel=()=>{dialDrag=null;};

draw();
const samplePanel=document.querySelector('.record');
let recording;
function showSamples(){
    if(!recording)return;
    const first=document.querySelector('#first-cycle');
    const offset=Math.min(recording.rows.length-1,Math.max(0,Math.floor(Number(first.value)||1)-1));
    first.value=offset+1;
    const rows=recording.rows.slice(offset,offset+16);
    document.querySelector('#recorded').innerHTML='<table><thead><tr>'+recording.signals.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    document.querySelector('#trace-status').textContent=`Icarus Verilog · cycles ${offset+1}–${offset+rows.length} of ${recording.rows.length}. Port values are hexadecimal.`;
}
samplePanel.addEventListener('toggle',async()=>{
    if(!samplePanel.open || recording)return;
    try{
        const revision=document.querySelector('meta[name="revision"]').content;
        const response=await fetch('samples.json?v='+encodeURIComponent(revision));
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.json();
        if(data.revision!==revision || !data.rows.length)throw Error('Trace revision unavailable');
        recording=data;
        document.querySelector('#first-cycle').max=recording.rows.length;
        showSamples();
    }catch(error){document.querySelector('#trace-status').textContent='Trace unavailable. Close and reopen to retry.';}
});
document.querySelector('#first-cycle').addEventListener('change',showSamples);
