// 更新版銘柄マスタ検索モジュール。既存アプリのHTMLに <script src="./master-search.js"></script> を追加。
// MasterSearch.load() → MasterSearch.search(query) で使用。
window.MasterSearch = (() => {
  let rows = [], inverted = new Map();
  const norm = v => String(v ?? '').normalize('NFKC').toLowerCase().replace(/[\s\u3000_.,・()（）-]/g, '');
  const grams = s => [...new Set(Array.from({length: Math.max(0,s.length-1)},(_,i)=>s.slice(i,i+2)))];
  function csv(text) {
    const out=[]; let row=[], field='', quote=false;
    text=text.replace(/^\uFEFF/,'');
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quote){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quote=false;else field+=c;}
      else if(c==='"')quote=true;
      else if(c===','){row.push(field);field='';}
      else if(c==='\n'){row.push(field.replace(/\r$/,''));out.push(row);row=[];field='';}
      else field+=c;
    }
    if(field||row.length){row.push(field);out.push(row);}return out;
  }
  async function load(url='./master.csv') {
    const r=await fetch(url);if(!r.ok)throw Error('マスタ取得失敗 HTTP '+r.status);
    const data=csv(await r.text());if(data[0]?.[0]!=='銘柄CD'||data[0]?.[1]!=='正式銘柄名')throw Error('CSV列名不一致');
    rows=data.slice(1).filter(x=>x[0]&&x[1]).map(x=>({code:x[0],name:x[1],key:norm(x[1])}));
    inverted=new Map();
    rows.forEach((r,i)=>grams(r.key).forEach(g=>{if(!inverted.has(g))inverted.set(g,[]);inverted.get(g).push(i);}));
    return rows.length;
  }
  function search(input,limit=8){
    const q=norm(input);if(q.length<2)return [];
    const gs=grams(q),ids=new Set();gs.forEach(g=>(inverted.get(g)||[]).forEach(i=>ids.add(i)));
    const scored=[];
    ids.forEach(i=>{const r=rows[i];let hit=0;gs.forEach(g=>{if(r.key.includes(g))hit++});
      const score=(r.key===q?1000:0)+(r.key.startsWith(q)?300:0)+(r.key.includes(q)?200:0)+hit*10-Math.abs(r.key.length-q.length);
      scored.push({...r,score});});
    scored.sort((a,b)=>b.score-a.score);return scored.slice(0,Math.max(1,Math.min(20,limit)));
  }
  return {load,search,get count(){return rows.length}};
})();
