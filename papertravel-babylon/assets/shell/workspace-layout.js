// Presentation-only host composition: move existing widgets, never fetch or mutate business data.
const make=(tag,cls,text)=>{const node=document.createElement(tag);node.className=cls;if(text)node.textContent=text;return node;};
export function mountWorkspaceLayout(){
 const body=document.body;if(!body.dataset.shellPage)return;
 const labels={home:'总览',feiyue:'绯月专区',schedule:'日程事务',invest:'投资观察',learn:'学习成长',life:'生活管理'};
 const main=document.querySelector('body > main, body > .shell > main');
 if(main){const crumb=make('div','shell-breadcrumb',labels[body.dataset.shellGroup]||'总览');crumb.setAttribute('aria-label','所属工作区');main.prepend(crumb);}
 if(location.pathname!=='/')return;
 const home=document.getElementById('home'),upcoming=home?.querySelector('.upcoming');if(!upcoming)return;
 const hero=home.querySelector('.home-hero'),metrics=home.querySelector('.dashboard-metrics');
 const due=make('section','home-due-zone'),aside=make('aside','home-due-aside');due.setAttribute('aria-label','到期提醒集中区');
 const billing=make('a','home-billing-slot');billing.href='/expenses/dashboard';billing.setAttribute('aria-label','缴费提醒，进入消费 Dashboard');billing.append(make('p','muted','正在读取缴费提醒…'));
 const prep=make('section','home-prep-slot');prep.setAttribute('aria-label','即将进入准备期');prep.append(make('p','muted','正在读取准备期…'));
 aside.append(billing,prep);due.append(upcoming,aside);hero.after(due);
 document.getElementById('upcoming-heading').textContent='到期提醒';
 const all=make('a','upcoming-link','全部提醒 →');all.href='/reminders';upcoming.querySelector('.upcoming-heading > div').append(all);
 for(const [day,id]of [['overdue','count-overdue'],['today','count-today'],['tomorrow','count-tomorrow']]){
  const count=document.getElementById(id),button=document.querySelector(`#home-day-filter [data-day="${day}"]`);if(count&&button)button.append(count);
 }
 // Counts keep the same IDs; their values are still owned by the original dashboard renderer.
 [...metrics.children].filter(n=>n.querySelector('a')||n.matches('.overdue-stat')||n.textContent.includes('今日 / 明日到期')).forEach(n=>n.remove());
 const finance=document.getElementById('finance-card');metrics.append(finance);
 const calendar=document.getElementById('calendar-home'),dates=make('div','home-date-columns');calendar.before(dates);dates.append(calendar);
 const special=document.getElementById('special-home');if(special)dates.append(special);
 // The existing loader inserts #special-home immediately after the calendar, including when it runs later.
 const financeObserver=new MutationObserver(arrangeFinance);
 function arrangeFinance(){
  financeObserver.disconnect();
  const item=finance.querySelector('.is-billing'),error=finance.querySelector('.is-error');
  if(item)billing.replaceChildren(item);
  else if(error)billing.replaceChildren(make('p','finance-error','消费数据暂不可用'));
  financeObserver.observe(finance,{childList:true,subtree:true});
 }
 arrangeFinance();
 const calendarObserver=new MutationObserver(arrangeCalendar);
 function arrangeCalendar(){
  calendarObserver.disconnect();
  const list=calendar.querySelector('.cal-home-upcoming');
  if(list){prep.replaceChildren(list);const warning=calendar.querySelector('.cal-home-notice');if(warning)prep.prepend(warning.cloneNode(true));}
  else if(!calendar.querySelector('.cal-home-grid')&&calendar.classList.contains('cal-home-card'))prep.replaceChildren(make('p','muted','日程暂不可用，请在下方日程区重试。'));
  calendarObserver.observe(calendar,{childList:true,subtree:true});
 }
 arrangeCalendar();
 // Existing completion/menu handlers stay on the original cards. The visible action
 // dispatches their existing context-menu event, also providing a tap/keyboard target.
 const cards=document.getElementById('upcoming-list');
 const cardsObserver=new MutationObserver(decorateCards);
 function decorateCards(){
  cardsObserver.disconnect();
  for(const card of cards.querySelectorAll('.home-card:not(.more):not(.is-special)')){
   if(card.querySelector('.home-more'))continue;
   const more=make('button','home-more','⋯');more.type='button';more.setAttribute('aria-label','更多操作：'+(card.querySelector('.home-card-title')?.textContent||''));
   more.addEventListener('click',e=>{e.stopPropagation();const r=more.getBoundingClientRect();card.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left,clientY:r.bottom}));});
   card.append(more);
  }
  cardsObserver.observe(cards,{childList:true,subtree:true});
 }
 decorateCards();
 const launcher=home.querySelector('.workspace-launcher'),grid=launcher?.querySelector('.cards');
 if(grid){
  const sets=[['schedule','日程事务',['/aim','/reminders','/calendar','/calendar/special-dates','/planner','/diaries','/self-notes']],['invest','投资观察',['/stockcheck/','/buffett/','/sync-monitor/','/heatmap/']],['learn','学习成长',['/language/','/knowledge/','/study/','/mynet/']],['life','生活管理',['/records/','/resources/','/records/hu-shi/','/health/','/expenses','/subscriptions','/minitools/']]];
  const feiyueLinks=document.querySelectorAll('[data-nav-group="feiyue"] .nav-entry > a');
  sets.unshift(['feiyue',labels.feiyue,Array.from(feiyueLinks,a=>a.getAttribute('href'))]);
  for(const [id,label,urls]of sets){const section=make('section','workspace-group'),title=make('h3','workspace-group-title',label),row=make('div','workspace-group-cards');section.dataset.group=id;
   for(const url of urls){const link=[...grid.children].find(n=>n.getAttribute('href')===url);if(link)row.append(link);}
   if(row.children.length){section.append(title,row);launcher.append(section);if(id==='feiyue')loadFeiyueWhenVisible(section);}
  }
  if(!grid.children.length)grid.remove();
 }
}

function loadFeiyueWhenVisible(section){
 let visible=false,loading=false;
 const observer=new IntersectionObserver(entries=>{
  const entry=entries.at(-1);
  visible=entry.isIntersecting&&entry.intersectionRect.height>0;
  load();
 });
 async function load(){
  if(!visible||document.hidden||loading)return;
  loading=true;
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='/assets/companion/workspace/motion.css';
  const styled=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject;});
  document.head.append(css);
  try{
   const [motion]=await Promise.all([import('/assets/companion/workspace/motion.js'),styled]);
   motion.mountFeiyueWorkspace(section);
   observer.disconnect();document.removeEventListener('visibilitychange',load);
  }catch{
   // Keep the ordinary group and links usable; retry on the next visible visit.
   css.remove();loading=false;
  }
 }
 observer.observe(section);
 document.addEventListener('visibilitychange',load);
}
