from pathlib import Path
import json
import base64
r=Path(__file__).parent
p=r/'research.json';data=json.loads(p.read_text())
if not any(x['id']=='bellehub' for x in data['sources']):
 data['sources'].append(dict(id='bellehub',name='Между нами, девочками — поисковая карточка BelleHub',url='https://bellehub.ru/sosnovyi-bor/parikmakherskie-uslugi-ukhod-za-volosami/leave-in-ukhod-dlia-volos/',kind='Поисковый индекс',note='В поисковой выдаче указан адрес Героев, 78; прямое открытие не удалось. Профильный прайс не подтверждён.'))
for c in data['competitors']:
 if c['id']=='between':c['sources']=['bellehub']
p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
t=(r/'report.template.html').read_text()
for token,filename in [('__FINANCE__','finance.js'),('__PREMIUM_CSS__','premium.css'),('__PERSONAL_HEADER__','personal-header.html'),('__WORKSPACE__','workspace.html'),('__MODALS__','modals.html'),('__ENHANCEMENTS__','enhancements.js')]:
 t=t.replace(token,(r/filename).read_text())
t=t.replace('__PORTRAIT__','data:image/webp;base64,'+base64.b64encode((r/'assets/irina-portrait.webp').read_bytes()).decode())
s=r/'vendor'
t=t.replace('__BOOTSTRAP__',(s/'bootstrap.min.css').read_text()).replace('__VUE__',(s/'vue.global.prod.js').read_text()).replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('</','<\\/'))
(r/'index.html').write_text(t)
print('Built standalone HTML:',len(t.encode()),'bytes')
