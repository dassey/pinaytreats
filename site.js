{
const $=i=>document.getElementById(i), el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const money=n=>'$'+(Number.isInteger(+n)?+n:(+n).toFixed(2));
const cart=new Map();let data={settings:{},items:[]},cat='All';
$('yr').textContent=new Date().getFullYear();
const open=()=>!!(data.settings.ordering&&(data.settings.phone||data.settings.email));
const setQty=(it,n,from)=>{n=Math.max(0,Math.min(it.stock,n));n?cart.set(it.id,n):cart.delete(it.id);draw();
  const c=document.querySelector(`[data-id="${CSS.escape(it.id)}"]`);(c?.querySelector(`[data-b="${from}"]:not(:disabled)`)||c?.querySelector('.add button:not(:disabled)'))?.focus()};
function draw(){
  const shown=data.items.filter(i=>!i.hidden),cats=['All',...new Set(shown.map(i=>i.category).filter(Boolean))];
  if(!cats.includes(cat))cat='All';
  $('cats').replaceChildren(...cats.map(c=>{const b=el('button',{type:'button',textContent:c,onclick:()=>{cat=c;draw()}});b.setAttribute('aria-pressed',c===cat);return b}));
  $('grid').replaceChildren(...shown.filter(i=>cat==='All'||i.category===cat).map(it=>{
    const q=cart.get(it.id)||0,gone=it.stock<1,tag=gone?'Sold out':it.stock<=3?`Only ${it.stock} left`:'';
    const pic=el('div',{className:'pic'},el('img',{src:it.image||'images/hero.jpg',alt:it.name,loading:'lazy'}));
    if(tag)pic.append(el('span',{className:'tag',textContent:tag}));
    const a=el('article',{className:gone?'gone':''},pic,el('div',{className:'row'},el('h3',{textContent:it.name}),el('span',{className:'price',textContent:money(it.price)})),el('p',{className:'unit',textContent:it.unit||''}),el('p',{textContent:it.desc||''}));
    a.dataset.id=it.id;
    if(open()&&!gone){
      const w=el('div',{className:'add'});
      if(!q)w.append(el('button',{type:'button',textContent:'Add to order',ariaLabel:`Add ${it.name} to order`,onclick:()=>setQty(it,1,'+')}));
      else{const m=el('button',{type:'button',textContent:'−',ariaLabel:`One less ${it.name}`,onclick:()=>setQty(it,q-1,'-')}),p=el('button',{type:'button',textContent:'+',ariaLabel:`One more ${it.name}`,disabled:q>=it.stock,onclick:()=>setQty(it,q+1,'+')});m.dataset.b='-';p.dataset.b='+';w.append(el('div',{className:'step'},m,el('span',{textContent:q}),p))}
      a.append(w)}
    return a}));
  const L=lines();$('bar').hidden=!L.length;
  $('bar').textContent=`Review order · ${L.reduce((s,l)=>s+l.q,0)} · ${money(total())}`;
}
const lines=()=>data.items.filter(i=>cart.has(i.id)).map(i=>({...i,q:cart.get(i.id)}));
const total=()=>Math.round(lines().reduce((s,l)=>s+l.q*l.price,0)*100)/100;
const message=()=>['Hi Pinay Treats! I would like to order:',...lines().map(l=>`${l.q} x ${l.name} (${l.unit}) ${money(l.q*l.price)}`),`Total: ${money(total())}`,$('who').value&&`Name: ${$('who').value}`,$('when').value&&`Pickup: ${$('when').value}`,$('note').value&&`Notes: ${$('note').value}`].filter(Boolean).join('\n');
$('bar').onclick=()=>{
  const row=(a,b)=>el('div',{className:'line'},el('span',{textContent:a}),el('span',{textContent:b}));
  $('lines').replaceChildren(...lines().map(l=>row(`${l.q} × ${l.name}`,money(l.q*l.price))),row('Total',money(total())));
  const s=data.settings,k=[];
  if(s.phone)k.push(el('button',{className:'btn',type:'button',textContent:'Text this order',onclick:()=>{location.href=`sms:${s.phone.replace(/[^\d+]/g,'')}?&body=${encodeURIComponent(message())}`}}));
  if(s.email)k.push(el('button',{className:'btn'+(s.phone?' alt':''),type:'button',textContent:'Email this order',onclick:()=>{location.href=`mailto:${encodeURIComponent(s.email).replace('%40','@')}?subject=${encodeURIComponent('Pinay Treats order')}&body=${encodeURIComponent(message())}`}}));
  const c=el('button',{className:'btn alt',type:'button',textContent:'Copy'});c.onclick=async()=>{try{await navigator.clipboard.writeText(message());c.textContent='Copied'}catch{c.textContent='Could not copy'}};k.push(c);
  $('send').replaceChildren(...k);$('dlg').showModal()};
fetch('menu.json?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{
  data=d;const s=d.settings;
  if(s.notice){$('notice').textContent=s.notice;$('notice').hidden=false}
  const c=[];if(s.phone)c.push(el('a',{href:'tel:'+s.phone.replace(/[^\d+]/g,''),textContent:s.phone}));if(s.email){if(c.length)c.push(' · ');c.push(el('a',{href:'mailto:'+s.email,textContent:s.email}))}
  $('contact').append(...c);
  const how=open()?[['Pick your dishes','Tap Add to order on anything in stock.'],['Send your order',(s.phone&&s.email?'Text or email':s.phone?'Text':'Email')+' it to us with your pickup time.'],['Pick it up',s.pickup||'We will reply with the pickup place and how to pay.']]:[['Ordering opens soon','Have a look at the menu for now and check back.']];
  $('how').append(...how.map(([a,b])=>el('li',{},el('b',{textContent:a}),b)));draw();
}).catch(()=>{$('grid').replaceChildren(el('p',{textContent:'The menu did not load. Please refresh the page.'}))});
}
