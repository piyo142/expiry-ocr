/* iPad master selection UI; requires master-search.js and existing #material */
(()=>{'use strict';
const input=document.getElementById('material');if(!input){console.error('原材料名欄 #material がありません');return;}
const wrap=document.createElement('section');wrap.id='master-ui';wrap.style.cssText='padding:12px;border:1px solid #a9b6c5;border-radius:12px;margin:12px 0;background:#fff';
const title=document.createElement('label');title.textContent='原材料マスタ検索（銘柄名・銘柄CD）';title.htmlFor='master-query';title.style.fontWeight='bold';
const search=document.createElement('input');search.id='master-query';search.type='search';search.placeholder='例：もち麦';search.style.cssText='width:100%;padding:12px;font-size:17px;box-sizing:border-box';
const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='原材料マスタを読み込み中…';
const choices=document.createElement('div');choices.id='master-choices';choices.style.cssText='display:grid;gap:6px;max-height:320px;overflow:auto';
const selected=document.createElement('p');selected.textContent='原材料未選択';
wrap.append(title,search,status,choices,selected);input.parentNode.insertBefore(wrap,input);
let ready=false,timer=null,code='';
function reset(){code='';input.dataset.masterCode='';selected.textContent='原材料未選択';}
function render(){choices.replaceChildren();if(!ready)return;const q=search.value.trim();if(q.length<2){status.textContent='2文字以上入力してください';return;}
const list=MasterSearch.search(q,8);status.textContent=list.length+'件の候補を表示';
for(const item of list){const b=document.createElement('button');b.type='button';b.textContent=item.name+'（銘柄CD：'+item.code+'）';b.style.cssText='text-align:left;padding:12px;border:1px solid #b4c9dc;border-radius:8px;background:#eef6ff;color:#17324d';
b.addEventListener('click',()=>{input.value=item.name;input.dataset.masterCode=item.code;code=item.code;selected.textContent='確定：'+item.name+'（'+item.code+'）';choices.replaceChildren();status.textContent='原材料を選択しました';input.dispatchEvent(new Event('change',{bubbles:true}));});choices.appendChild(b);}}
search.addEventListener('input',()=>{clearTimeout(timer);reset();timer=setTimeout(render,180)});
input.addEventListener('input',()=>{if(code&&input.value!==selected.textContent.replace(/^確定：/,'').split('（')[0])reset()});
(async()=>{try{if(!window.MasterSearch)throw Error('master-search.js が読み込まれていません');const n=await MasterSearch.load('./master.csv');ready=true;status.textContent=n.toLocaleString()+'件の原材料マスタを読み込みました。2文字以上入力してください。';}catch(e){status.textContent='読み込みエラー：'+e.message;}})();
})();
