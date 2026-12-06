const WORKSPACE_KEY='gpro-irina-volokitina-workspace-v2';
const THEME_KEY='gpro-irina-volokitina-theme';
const taskDefinitions=[
 {id:'market',title:'Исследование рынка подготовлено',detail:'Конкуренты, прайсы и Instagram-аудит',done:true},
 {id:'brief',title:'Дополнить бриф о своём проекте',detail:'Опыт, услуги, график и текущие возможности',done:false},
 {id:'pricing',title:'Рассчитать свой прайс',detail:'Длина, густота, время и расход материалов',done:false},
 {id:'purchases',title:'Собрать смету и условия аренды',detail:'Закупки, оснащение и рабочее место',done:false},
 {id:'businessplan',title:'Подготовить итоговый бизнес-план',detail:'На основе подтверждённых исходных данных',done:false}
];
function readLocalWorkspace(){try{const value=JSON.parse(localStorage.getItem(WORKSPACE_KEY)||'null');return value&&typeof value==='object'?value:{};}catch{return {};}}
function readTheme(){try{return localStorage.getItem(THEME_KEY)==='dark'?'dark':'light';}catch{return 'light';}}
const savedWorkspace=readLocalWorkspace();
const legacyData=baseApp.data;
baseApp.data=function(){
 const d=legacyData.call(this);
 const validModel=Object.fromEntries(Object.entries({visits:[5,60],ticket:[1500,7000],material:[5,45],rent:[0,40000],other:[0,20000]}).map(([k,b])=>[k,Number.isFinite(savedWorkspace.model?.[k])&&savedWorkspace.model[k]>=b[0]&&savedWorkspace.model[k]<=b[1]?savedWorkspace.model[k]:d.model[k]]));
 return {...d,model:validModel,portrait:'__PORTRAIT__',theme:readTheme(),profileOpen:false,compareOpen:false,commandOpen:false,commandQuery:'',compareIds:Array.isArray(savedWorkspace.compareIds)?[...new Set(savedWorkspace.compareIds)].filter(id=>d.competitors.some(c=>c.id===id)).slice(0,3):[],notes:typeof savedWorkspace.notes==='string'?savedWorkspace.notes.slice(0,5000):'',tasks:taskDefinitions.map(t=>({...t,done:typeof savedWorkspace.tasks?.[t.id]==='boolean'?savedWorkspace.tasks[t.id]:t.done})),readingProgress:0,animatedCounts:{names:0,profiles:0,prices:0},storageMessage:'Сохраняется в этом браузере',workspaceSaveTimer:null,lastModalFocus:null,nav:[{id:'workspace',title:'Мой проект'},...d.nav]};
};
Object.assign(baseApp.computed,{
 compared(){return this.compareIds.map(id=>this.competitors.find(c=>c.id===id)).filter(Boolean);},
 completedTasks(){return this.tasks.filter(t=>t.done).length;},
 taskProgress(){return Math.round(this.completedTasks/this.tasks.length*100);},
 commandResults(){const q=this.commandQuery.trim().toLocaleLowerCase('ru');return this.nav.filter(n=>!q||(n.title+' '+(n.id==='workspace'?'Ирина профиль заметки шаги':'' )).toLocaleLowerCase('ru').includes(q));}
});
Object.assign(baseApp.methods,{
 navIcon(id){return {workspace:'user',overview:'grid',competitors:'users',prices:'chart',instagram:'camera',channels:'layers',strategy:'spark',model:'wallet',next:'checklist',sources:'book'}[id]||'grid';},
 goTo(id){this.profileOpen=false;const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});this.active=id;}},
 goTop(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},
 toggleTheme(){this.theme=this.theme==='light'?'dark':'light';},
 movePortrait(event){if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--mx',((event.clientX-r.left)/r.width-.5)*2);event.currentTarget.style.setProperty('--my',((event.clientY-r.top)/r.height-.5)*2);},
 resetPortrait(event){event.currentTarget.style.setProperty('--mx',0);event.currentTarget.style.setProperty('--my',0);},
 toggleCompare(id){if(this.compareIds.includes(id)){this.compareIds=this.compareIds.filter(x=>x!==id);return;}if(this.compareIds.length>=3){this.notify('Можно сравнить до трёх записей. Уберите одну из выбранных.');return;}this.compareIds.push(id);this.notify('Добавлено в сравнение');},
 clearComparison(){this.compareIds=[];},
 async openComparison(){if(this.selected)this.closeDrawer();this.commandOpen=false;this.profileOpen=false;this.lastModalFocus=document.activeElement;this.compareOpen=true;document.body.style.overflow='hidden';await nextTick();this.$refs.compareModal?.focus();},
 closeComparison(){this.compareOpen=false;document.body.style.overflow='';this.lastModalFocus?.focus?.();},
 selectPrimaryComparison(){this.compareIds=['kulaeva','maria','darya'];},
 async openCommand(){if(this.selected)this.closeDrawer();this.compareOpen=false;this.profileOpen=false;this.lastModalFocus=document.activeElement;this.commandQuery='';this.commandOpen=true;document.body.style.overflow='hidden';await nextTick();this.$refs.commandInput?.focus();},
 closeCommand(){this.commandOpen=false;document.body.style.overflow='';this.lastModalFocus?.focus?.();},
 commandGo(id){this.closeCommand();this.goTo(id);},
 scheduleWorkspaceSave(){this.storageMessage='Сохранение…';if(this.workspaceSaveTimer)clearTimeout(this.workspaceSaveTimer);this.workspaceSaveTimer=setTimeout(()=>this.persistWorkspace(),450);},
 workspaceSnapshot(){return {project:'Волокитина Ирина Николаевна — услуги для волос',reportDate:'2026-12-06',notes:this.notes,tasks:Object.fromEntries(this.tasks.map(t=>[t.id,t.done])),compareIds:[...this.compareIds],model:{...this.model},updatedAt:new Date().toISOString()};},
 persistWorkspace(){try{localStorage.setItem(WORKSPACE_KEY,JSON.stringify(this.workspaceSnapshot()));this.storageMessage='Изменения сохранены в этом браузере';}catch{this.storageMessage='Браузер не разрешил сохранение. Скачайте копию.';}},
 downloadNotes(){const completed=this.tasks.map(t=>(t.done?'[x] ':'[ ] ')+t.title).join('\n');const chosen=this.compared.map(c=>'- '+c.name+' / '+c.status+' / '+(c.price?'от '+this.money(c.price):'прайс не подтверждён')).join('\n')||'Не выбраны';const text='РАБОЧИЕ ЗАМЕТКИ ИРИНЫ ВОЛОКИТИНОЙ\nСосновый Бор\nИсследование от 06.12.2026\n\nМОИ ЗАМЕТКИ\n'+(this.notes||'Пока без заметок')+'\n\nШАГИ ПРОЕКТА\n'+completed+'\n\nВЫБРАННЫЕ КОНКУРЕНТЫ\n'+chosen+'\n\nОтметки и заметки введены пользователем.\n';this.saveFile('\uFEFF'+text,'Irina_Volokitina_Notes.txt','text/plain;charset=utf-8');},
 downloadWorkspace(){this.persistWorkspace();this.saveFile(JSON.stringify(this.workspaceSnapshot(),null,2),'Irina_Volokitina_Workspace.json','application/json;charset=utf-8');},
 trapModalFocus(event){const panel=this.commandOpen?this.$refs.commandModal:this.compareOpen?this.$refs.compareModal:null;if(!panel||event.key!=='Tab')return;const nodes=[...panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea,[tabindex="0"]')].filter(e=>e.getClientRects().length);const first=nodes[0],last=nodes[nodes.length-1];if(!first)return;if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
});
baseApp.watch={
 theme(value){document.body.dataset.theme=value;document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',value);try{localStorage.setItem(THEME_KEY,value);}catch{}},
 notes(){this.scheduleWorkspaceSave();},
 tasks:{deep:true,handler(){this.scheduleWorkspaceSave();}},
 compareIds:{deep:true,handler(){this.scheduleWorkspaceSave();}},
 model:{deep:true,handler(){this.scheduleWorkspaceSave();}}
};
const legacyMounted=baseApp.mounted;
baseApp.mounted=function(){
 legacyMounted.call(this);document.body.dataset.theme=this.theme;document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',this.theme);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduce&&'IntersectionObserver'in window){document.documentElement.classList.add('motion-ready');this.revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');this.revealObserver.unobserve(e.target);}}),{threshold:.04});document.querySelectorAll('main section').forEach(section=>{section.classList.add('reveal-section');this.revealObserver.observe(section);});}
 const start=performance.now();const animate=now=>{const progress=reduce?1:Math.max(0,Math.min((now-start)/1000,1));const ease=1-Math.pow(1-progress,3);this.animatedCounts={names:Math.round(31*ease),profiles:Math.round(6*ease),prices:Math.round(2*ease)};if(progress<1)requestAnimationFrame(animate);};requestAnimationFrame(animate);
 let scheduled=false;this.scrollHandler=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{const h=document.documentElement.scrollHeight-innerHeight;this.readingProgress=h>0?Math.min(100,Math.max(0,window.scrollY/h*100)):0;scheduled=false;});};addEventListener('scroll',this.scrollHandler,{passive:true});this.scrollHandler();
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();this.commandOpen?this.closeCommand():this.openCommand();return;}if(e.key==='Escape'){if(this.commandOpen)this.closeCommand();else if(this.compareOpen)this.closeComparison();else this.profileOpen=false;return;}this.trapModalFocus(e);});
 document.addEventListener('click',e=>{if(this.profileOpen&&!e.target.closest('.profile-button,.profile-popover'))this.profileOpen=false;});
 this.beforePrint=()=>{document.querySelectorAll('.reveal-section').forEach(e=>e.classList.add('revealed'));this.detailStates=[...document.querySelectorAll('details')].map(el=>[el,el.open]);this.detailStates.forEach(([el])=>el.open=true);};this.afterPrint=()=>this.detailStates?.forEach(([el,open])=>el.open=open);addEventListener('beforeprint',this.beforePrint);addEventListener('afterprint',this.afterPrint);
 try{localStorage.getItem(WORKSPACE_KEY);}catch{this.storageMessage='Браузер не разрешил сохранение. Скачайте копию.';}
};
createApp(baseApp).mount('#app');
