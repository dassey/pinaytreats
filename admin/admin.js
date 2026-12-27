{
const API='https://api.github.com/repos/dassey/pinaytreats/contents/',BRANCH='main',K='pt-key',BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const $=i=>document.getElementById(i), el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
let key=localStorage.getItem(K)||sessionStorage.getItem(K)||'',data,saved,sha,busy=false,pics=new Map();const shots=new Map();
const S=['ordering','phone','email','notice','pickup'];
const err=t=>{$('err').textContent=t||''};
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)};
async function gh(path,opt={}){
  let r;try{r=await fetch(API+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json'}})}catch{throw Error('No connection to GitHub. Your changes are still here; try again.')}
  if(r.ok)return r.json();
  throw Object.assign(Error(r.status===401?'That key does not work or has expired.':r.status===403||r.status===404?'That key cannot edit this site. It needs Contents: Read and write on pinaytreats.':r.status===409||r.status===422?'The menu was changed somewhere else since you opened it. Copy anything you need, then reload this page.':'GitHub had a problem ('+r.status+'). Try again.'),{status:r.status})}
const put=(path,content,message,s)=>gh(path,{method:'PUT',body:JSON.stringify({message,content,branch:BRANCH,...(s&&{sha:s})})});
async function load(){
  const f=await gh('menu.json?ref='+BRANCH);sha=f.sha;
  saved=new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));data=JSON.parse(saved);saved=JSON.stringify(data)}
const dirty=()=>data&&(JSON.stringify(data)!==saved||pics.size>0);
const touch=()=>{$('save').hidden=!dirty()&&!$('msg').textContent;$('go').disabled=$('undo').disabled=busy||!dirty();if(dirty()&&!busy)$('msg').textContent='Unsaved changes'};
const field=(label,it,k,type='text',opt={})=>{const i=el('input',{type,value:it[k]??'',...opt});i.oninput=()=>{it[k]=type==='number'?(i.value===''?null:+i.value):i.value;touch()};return el('label',{textContent:label},i)};
function render(){
  for(const k of S){const i=$('s-'+k);if(k==='ordering')i.checked=!!data.settings[k];else i.value=data.settings[k]||'';i.oninput=()=>{data.settings[k]=k==='ordering'?i.checked:i.value.trim();touch()}}
  $('items').replaceChildren(...data.items.map((it,n)=>{
    const img=el('img',{alt:'',src:pics.get(it.id)?.url||shots.get(it.image)||(it.image?'../'+it.image:BLANK)}),file=el('input',{type:'file',accept:'image/*',ariaLabel:'Change photo of '+(it.name||'new item')});
    file.onchange=()=>file.files[0]&&shrink(file.files[0]).then(p=>{pics.set(it.id,p);img.src=p.url;err();touch()}).catch(()=>err('That photo could not be read. Try a JPG or PNG.'));
    const num=el('input',{type:'number',min:0,step:1,value:it.stock??'',ariaLabel:'In stock: '+it.name});num.oninput=()=>{it.stock=num.value===''?null:+num.value;touch()};
    const bump=d=>()=>{it.stock=Math.max(0,(it.stock||0)+d);num.value=it.stock;touch()};
    const stk=el('label',{textContent:'In stock'},el('div',{className:'stk'},el('button',{type:'button',textContent:'−',ariaLabel:'One less',onclick:bump(-1)}),num,el('button',{type:'button',textContent:'+',ariaLabel:'One more',onclick:bump(1)})));
    const hid=el('input',{type:'checkbox',checked:!it.hidden});
    const box=el('div',{className:'it'+(it.hidden?' off':'')});hid.onchange=()=>{it.hidden=!hid.checked;box.classList.toggle('off',it.hidden);touch()};
    const move=d=>()=>{const [x]=data.items.splice(n,1);data.items.splice(n+d,0,x);render();touch()};
    box.append(el('label',{className:'ph'},img,'Change photo',file),el('div',{},field('Name',it,'name'),
      el('div',{className:'nums'},field('Price ($)',it,'price','number',{min:0,step:'0.01'}),stk,field('Sold as',it,'unit'),field('Group',it,'category')),field('Description',it,'desc'),
      el('div',{className:'act'},el('label',{className:'chk'},hid,'Show on site'),el('button',{type:'button',textContent:'Move up',disabled:n===0,onclick:move(-1)}),el('button',{type:'button',textContent:'Move down',disabled:n===data.items.length-1,onclick:move(1)}),
        el('button',{type:'button',className:'del',textContent:'Delete',onclick:()=>{if(confirm(`Delete ${it.name||'this item'}?`)){data.items.splice(n,1);pics.delete(it.id);render();touch()}}}))));
    return box}))}
async function shrink(f){
  const u=URL.createObjectURL(f),im=new Image();im.src=u;try{await im.decode()}finally{URL.revokeObjectURL(u)}
  const r=Math.min(1,1200/Math.max(im.naturalWidth,im.naturalHeight)),c=el('canvas',{width:Math.round(im.naturalWidth*r),height:Math.round(im.naturalHeight*r)}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
  const b=await new Promise((y,n)=>c.toBlob(b=>b?y(b):n(),'image/jpeg',.82));return{url:URL.createObjectURL(b),bytes:new Uint8Array(await b.arrayBuffer())}}
function problem(){
  for(const i of data.items){if(!i.name.trim())return'Every item needs a name.';if(typeof i.price!=='number'||!(i.price>=0))return`${i.name}: enter a price.`;if(!Number.isInteger(i.stock)||i.stock<0)return`${i.name}: stock must be a whole number, 0 or more.`}
  const s=data.settings;if(s.ordering&&!s.phone&&!s.email)return'Add a phone or email before you take orders.'}
$('go').onclick=async()=>{
  const p=problem();if(p)return err(p);err();busy=true;$('edit').inert=true;$('msg').textContent='Saving…';touch();
  try{
    for(const [id,p] of pics){const it=data.items.find(i=>i.id===id);if(!it){pics.delete(id);continue}const path=`images/${id}-${Date.now()}.jpg`;await put(path,b64(p.bytes),'Add photo');it.image=path;shots.set(path,p.url);pics.delete(id)}
    const out=await put('menu.json',b64(new TextEncoder().encode(JSON.stringify(data,null,2)+'\n')),'Update menu',sha);sha=out.content.sha;saved=JSON.stringify(data);
    $('msg').textContent='Saved. The site updates in a minute or two.'}
  catch(e){err(e.message);$('msg').textContent='Not saved'}
  busy=false;$('edit').inert=false;touch()};
$('undo').onclick=()=>{if(confirm('Drop all unsaved changes?')){data=JSON.parse(saved);pics.clear();$('msg').textContent='';err();render();touch()}};
$('new').onclick=()=>{data.items.unshift({id:'item-'+Date.now().toString(36),name:'',desc:'',unit:'',price:null,stock:0,category:'',image:'',hidden:false});render();touch();$('items').querySelector('input[type=text]').focus()};
$('out').onclick=()=>{if(dirty()&&!confirm('Sign out and drop unsaved changes?'))return;saved=null;data=null;localStorage.removeItem(K);sessionStorage.removeItem(K);location.reload()};
$('login').onsubmit=e=>{e.preventDefault();key=$('key').value.trim();start(true)};
addEventListener('beforeunload',e=>{if(dirty())e.preventDefault()});
async function start(fresh){
  err();try{await load()}catch(e){$('login').hidden=false;return err(e.message)}
  if(fresh)($('keep').checked?localStorage:sessionStorage).setItem(K,key);
  $('key').value='';$('login').hidden=true;$('edit').hidden=$('out').hidden=false;render();touch()}
key?start():$('login').hidden=false;
}
