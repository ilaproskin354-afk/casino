const MIN_SPIN=1000, MAX_TOPUP=1000000, ADMIN_LOGIN='prokartowkin', ADMIN_PASS='po19sa0p9';
const symbols=['🍒','🍋','⭐','🍊','7','💎'];

let state={id:localStorage.getItem('demo_id')||null,name:localStorage.getItem('demo_name')||null,balance:parseInt(localStorage.getItem('demo_balance')||'5000',10),vip_xp:parseInt(localStorage.getItem('demo_vip_xp')||'0',10),vip_level:parseInt(localStorage.getItem('demo_vip_level')||'0',10),inventory:JSON.parse(localStorage.getItem('demo_inventory')||'[]'),shop:JSON.parse(localStorage.getItem('demo_shop')||'[]'),gifts:JSON.parse(localStorage.getItem('demo_gifts')||'[]'),cases:JSON.parse(localStorage.getItem('demo_cases')||'[]'),admin:JSON.parse(localStorage.getItem('demo_admin')||'false')};

if(state.shop.length===0){state.shop=[{id:'case_vip',title:'VIP кейс',price:1200,type:'case',caseId:'vip',icon:'icon_vip.svg'},{id:'case_rare',title:'Rare кейс',price:700,type:'case',caseId:'rare',icon:'icon_diamond.svg'},{id:'case_gold',title:'Gold кейс',price:2500,type:'case',caseId:'gold',icon:'icon_coin.svg'}];}
if(state.cases.length===0){state.cases=[{id:'vip',title:'VIP Case',price:1200,items:['👑 VIP +1m','💎 1200','⚡ XP +100'],icon:'icon_vip.svg'},{id:'rare',title:'Rare Case',price:700,items:['💠 300','🎟 Редкий предмет','⭐ XP +50'],icon:'icon_diamond.svg'},{id:'gold',title:'Gold Case',price:2500,items:['💰 2500','🏆 GOLD SKIN','💫 Мега-эффект'],icon:'icon_coin.svg'}];}
saveState();refreshUI();

const $=id=>document.getElementById(id);
const audSpin=$('aud-spin'),audWin=$('aud-win');
audSpin.volume=0.12; audWin.volume=0.2;

function saveState(){localStorage.setItem('demo_balance',String(state.balance));localStorage.setItem('demo_vip_xp',String(state.vip_xp));localStorage.setItem('demo_vip_level',String(state.vip_level));localStorage.setItem('demo_inventory',JSON.stringify(state.inventory));localStorage.setItem('demo_shop',JSON.stringify(state.shop));localStorage.setItem('demo_gifts',JSON.stringify(state.gifts));localStorage.setItem('demo_cases',JSON.stringify(state.cases));localStorage.setItem('demo_admin',JSON.stringify(state.admin));}
function refreshUI(){ $('balance').textContent=state.balance+' R$';$('big-balance').textContent=state.balance+' R$';$('userName').textContent=state.name||'Гость';$('user-id').textContent=state.id||'—';$('vip-level').textContent=state.vip_level;$('vip-xp').textContent=state.vip_xp;renderShop();renderCases();renderInventory();renderGifts();}
document.querySelectorAll('.nav .tab-btn').forEach(btn=>btn.addEventListener('click',()=>{const tab=btn.getAttribute('data-tab');document.querySelectorAll('.panel-section').forEach(s=>s.classList.add('hidden'));if(tab==='casino')$('casino-panel').classList.remove('hidden');if(tab==='shop')$('shop-panel').classList.remove('hidden');if(tab==='cases')$('cases-panel').classList.remove('hidden');if(tab==='inventory')$('inventory-panel').classList.remove('hidden');if(tab==='gifts')$('gifts-panel').classList.remove('hidden');if(tab==='admin')$('admin-panel').classList.remove('hidden');}));$('casino-panel').classList.remove('hidden');

// Login/register
$('btn-open-login').addEventListener('click',()=>$('modal-login').classList.remove('hidden'));$('closeLogin').addEventListener('click',()=>$('modal-login').classList.add('hidden'));$('saveLogin').addEventListener('click',()=>{const name=$('inpName').value.trim();if(!name)return alert('Введите ник');state.name=name;state.id='UID'+Date.now().toString().slice(-6);localStorage.setItem('demo_name',state.name);localStorage.setItem('demo_id',state.id);state.balance+=2000;saveState();refreshUI();alert('Регистрация (демо) — бонус 2000 R$');$('modal-login').classList.add('hidden');});

// Deposit modal
$('btn-open-deposit').addEventListener('click',()=>$('modal-deposit').classList.remove('hidden'));$('deposit-cancel').addEventListener('click',()=>$('modal-deposit').classList.add('hidden'));$('deposit-do').addEventListener('click',()=>{const v=parseInt($('deposit-amount').value||'0',10);if(!v||v<1)return alert('Введите сумму');if(v>MAX_TOPUP)return alert('Слишком много');state.balance+=v*10;saveState();refreshUI();alert('Пополнение (демо): +'+(v*10)+' R$');$('modal-deposit').classList.add('hidden');});

// Build reels (mobile speed tweak)
function buildReel(reelEl){reelEl.innerHTML='';for(let i=0;i<20;i++){const s=document.createElement('div');s.className='symbol';s.textContent=symbols[Math.floor(Math.random()*symbols.length)];reelEl.appendChild(s);}}
buildReel($('reel1'));buildReel($('reel2'));buildReel($('reel3'));

let adminUnlimited=false;

// Spin with variable speed and nicer easing
function spin(times=1){if(!state.admin||!adminUnlimited){if(state.balance<MIN_SPIN){alert('Недостаточно средств');return;}state.balance-=MIN_SPIN;}saveState();refreshUI();audSpin.currentTime=0;audSpin.play();const reels=[$('reel1'),$('reel2'),$('reel3')];const baseDuration = (window.innerWidth < 600) ? 700 : 1000;reels.forEach((r,idx)=>{r.style.transition = 'transform '+(baseDuration/1000 + idx*0.2)+'s cubic-bezier(.08,.9,.3,1)';r.style.transform = 'translateY(-1200px)';setTimeout(()=>{buildReel(r);r.style.transition='none';r.style.transform='translateY(0)';}, baseDuration + idx*220);});setTimeout(()=>{const win=Math.random()<0.28;if(win){const prize=MIN_SPIN+Math.floor(Math.random()*(MIN_SPIN*6));state.balance+=prize;state.vip_xp+=20;showWin(prize);audWin.currentTime=0;audWin.play();spawnConfetti();}else{state.vip_xp+=5;}checkVipLevel();saveState();refreshUI();}, baseDuration + 600);}
$('btn-spin').addEventListener('click',()=>spin(1));$('btn-spin10').addEventListener('click',()=>spin(10));

function showWin(amount){$('last-result').textContent='WIN +'+amount+' R$';const light=$('win-light');light.classList.add('win');setTimeout(()=>light.classList.remove('win'),1200);}

function spawnConfetti(){const c=document.createElement('div');c.className='confetti';for(let i=0;i<30;i++){const p=document.createElement('div');p.className='piece';p.style.left=Math.random()*100+'%';p.style.background=['#ffd86b','#ff7a7a','#6be0ff','#9bff8a'][Math.floor(Math.random()*4)];p.style.top='-10%';p.style.animationDelay=(i*30)+'ms';c.appendChild(p);}document.querySelector('.machine').appendChild(c);setTimeout(()=>c.remove(),1600);}

// VIP leveling
function checkVipLevel(){const threshold=100+state.vip_level*100;if(state.vip_xp>=threshold){state.vip_level+=1;state.vip_xp=0;alert('VIP уровень повышен до '+state.vip_level);}}

// Render shop with icons
function renderShop(){const el=$('shop-list');el.innerHTML='';state.shop.forEach(item=>{const box=document.createElement('div');box.className='shop-item';const ic=document.createElement('img');ic.src=item.icon;ic.onerror=function(){this.style.display='none'};box.appendChild(ic);const title=document.createElement('div');title.innerHTML='<strong>'+item.title+'</strong>';box.appendChild(title);const price=document.createElement('div');price.className='muted small';price.textContent=item.price+' R$';box.appendChild(price);const buy=document.createElement('button');buy.className='btn ghost';buy.textContent='Купить';buy.onclick=()=>{if(state.balance<item.price)return alert('Недостаточно R$');state.balance-=item.price;if(item.type==='case'){state.gifts.push({type:'case',caseId:item.caseId,title:item.title,ts:Date.now()});}else{state.inventory.push(item);}saveState();refreshUI();alert('Куплено: '+item.title);};box.appendChild(buy);el.appendChild(box);});}

// Render cases with icons
function renderCases(){const el=$('cases-list');el.innerHTML='';state.cases.forEach(ca=>{const box=document.createElement('div');box.className='case';const img=document.createElement('img');img.src=ca.icon;img.onerror=function(){this.style.display='none'};box.appendChild(img);const title=document.createElement('div');title.innerHTML='<strong>'+ca.title+'</strong>';box.appendChild(title);const price=document.createElement('div');price.className='muted small';price.textContent='Цена: '+ca.price+' R$';box.appendChild(price);const open=document.createElement('button');open.className='btn';open.textContent='Открыть';open.onclick=()=>{if(state.balance<ca.price)return alert('Недостаточно R$');state.balance-=ca.price;saveState();openCaseAnimation(ca);};box.appendChild(open);el.appendChild(box);});}

// Render inventory with icons
function renderInventory(){const el=$('inventory-list');el.innerHTML='';if(state.inventory.length===0){el.innerHTML='<div class=\"muted small\">Инвентарь пуст</div>';return;}state.inventory.forEach((it,idx)=>{const d=document.createElement('div');d.className='inv-item';const img=document.createElement('img');img.src=it.icon||'icon_skin.svg';img.style.width='48px';img.style.height='48px';img.onerror=function(){this.style.display='none'};d.appendChild(img);const span=document.createElement('div');span.textContent=it.title||it;d.appendChild(span);const use=document.createElement('button');use.className='btn ghost';use.textContent='Использовать';use.onclick=()=>{alert('Использован: '+(it.title||it));state.inventory.splice(idx,1);saveState();refreshUI();};d.appendChild(use);el.appendChild(d);});}

// Render gifts (kept simple)
function renderGifts(){const el=$('gifts-list');el.innerHTML='';if(state.gifts.length===0){el.innerHTML='<div class=\"muted small\">Подарков нет</div>';return;}state.gifts.forEach((g,idx)=>{const row=document.createElement('div');row.className='gift';const d=new Date(g.ts);const canOpen=Date.now()-g.ts>=30*24*60*60*1000;row.innerHTML='<div><strong>'+g.title+'</strong><div class=\"muted small\">Создан: '+d.toLocaleDateString()+'</div></div>';const right=document.createElement('div');if(canOpen){const btn=document.createElement('button');btn.className='btn';btn.textContent='Открыть';btn.onclick=()=>{const reward=1000+Math.floor(Math.random()*5000);state.balance+=reward;state.gifts.splice(idx,1);saveState();refreshUI();alert('Подарок открыт: +'+reward+' R$');};right.appendChild(btn);}else{const span=document.createElement('div');span.className='small muted';span.textContent='Откроется позже';right.appendChild(span);}row.appendChild(right);el.appendChild(row);});}

// Case open animation and reward
function openCaseAnimation(ca){const stage=$('case-stage');stage.innerHTML='<div class=\"case-box\"><div class=\"case-lid\"></div><div class=\"case-body\"></div></div><div class=\"reward\"></div>';stage.classList.remove('hidden');const lid=stage.querySelector('.case-lid');const rewardEl=stage.querySelector('.reward');setTimeout(()=>{lid.style.transform='translateY(-120px) rotateX(60deg)';},80);setTimeout(()=>{const drop=ca.items[Math.floor(Math.random()*ca.items.length)];if(!isNaN(parseInt(drop))){state.balance+=parseInt(drop);rewardEl.textContent='+'+drop+' R$';}else{state.inventory.push({title:drop,icon:ca.icon});rewardEl.textContent=drop;}rewardEl.style.opacity=1;rewardEl.style.transform='scale(1)';spawnCaseConfetti(ca);saveState();refreshUI();},600);setTimeout(()=>{lid.style.transform='';rewardEl.style.opacity=0;rewardEl.style.transform='scale(0.6)';stage.classList.add('hidden');},2800);}
function spawnCaseConfetti(ca){const c=document.createElement('div');c.className='confetti';const colors = ca.id==='vip' ? ['#ff00ff','#aa00ff','#dd55ff'] : ca.id==='rare' ? ['#0088ff','#00bbff','#44ddff'] : ['#ffcc00','#ffee55','#ffdd33'];for(let i=0;i<40;i++){const p=document.createElement('div');p.className='piece';p.style.left=Math.random()*100+'%';p.style.background=colors[Math.floor(Math.random()*colors.length)];p.style.top='-10%';p.style.animationDelay=(i*20)+'ms';c.appendChild(p);}document.querySelector('.machine').appendChild(c);setTimeout(()=>c.remove(),2200);}

// Admin controls
$('admin-unlimited').addEventListener('change',e=>adminUnlimited=e.target.checked);$('admin-add-balance').addEventListener('click',()=>{state.balance+=10000;saveState();refreshUI();alert('Добавлено 10000 R$');});$('admin-give-case').addEventListener('click',()=>{state.gifts.push({title:'Админский кейс',ts:Date.now()});saveState();refreshUI();alert('Кейс добавлен');});

// Logo upload
document.querySelector('#file-img').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;document.querySelector('.logo img').src=URL.createObjectURL(f);alert('Лого применено локально');});

// Export / Import
document.getElementById('export-json').addEventListener('click',()=>{
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'casino_state.json'; a.click();
});
document.getElementById('export-csv').addEventListener('click',()=>{
  // export inventory as CSV for example
  let rows = [['type','id','title','price']];
  state.shop.forEach(s=>rows.push(['shop',s.id,s.title,s.price]));
  state.inventory.forEach((it,idx)=>rows.push(['inventory',idx,it.title,'']));
  const csv = rows.map(r=>r.map(c=>'\"'+String(c).replace(/\"/g,'\"\"')+'\"').join(',')).join('\\n');
  const blob = new Blob([csv], {type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='casino_export.csv'; a.click();
});
document.getElementById('import-file').addEventListener('change',async (e)=>{
  const f = e.target.files && e.target.files[0]; if(!f) return;
  const text = await f.text();
  try{
    const obj = JSON.parse(text);
    // basic merge
    state = Object.assign(state, obj);
    saveState(); refreshUI(); alert('Импорт JSON выполнен (частичное слияние).');
  } catch(err){
    alert('Не удалось импортировать JSON: ' + err.message);
  }
});

// init
refreshUI();
