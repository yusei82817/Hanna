(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let angle="DEG", ans=0, history=[];
  const fmt = n => { if(!Number.isFinite(n))return String(n); if(Object.is(n,-0))n=0; return Number(n.toPrecision(12)).toString(); };
  function calculate() {
    const expression=$("expression").value.trim();
    try {
      const value=HannaMath.evaluate(expression,{angle,ans});
      ans=value; $("result").textContent=fmt(value); $("error-message").textContent="";
      history.unshift({expression,result:fmt(value)}); history=history.slice(0,40); renderHistory();
    } catch(e) {$("error-message").textContent=e.message;}
  }
  function renderHistory(){
    $("history-count").textContent=history.length+"件";
    $("history-list").innerHTML="";
    if(!history.length){$("history-list").innerHTML='<p class="empty-state">計算履歴はまだありません。</p>';return;}
    history.forEach(item=>{const el=document.createElement("div");el.className="history-item";const ex=document.createElement("div");ex.className="history-expression";ex.textContent=item.expression;const re=document.createElement("div");re.className="history-result";re.textContent="= "+item.result;el.append(ex,re);el.addEventListener("click",()=>{$("expression").value=item.expression;$("expression").focus();});$("history-list").append(el);});
  }
  function insertAtCursor(text){const input=$("expression"),start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;input.setRangeText(text,start,end,"end");input.focus();}
  $("keypad").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const action=b.dataset.action;if(action==="calculate"){calculate();return;}if(action==="clear"){$("expression").value="";$("result").textContent="0";$("error-message").textContent="";$("expression").focus();return;}if(action==="backspace"){const i=$("expression"),s=i.selectionStart??i.value.length,en=i.selectionEnd??s;if(s!==en)i.setRangeText("",s,en,"end");else if(s>0)i.setRangeText("",s-1,s,"end");i.focus();return;}if(b.dataset.insert)insertAtCursor(b.dataset.insert);});
  $("expression").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();calculate();}if(e.key==="Escape"){$("expression").value="";$("error-message").textContent="";}});
  document.querySelectorAll("[data-angle]").forEach(b=>b.addEventListener("click",()=>{angle=b.dataset.angle;document.querySelectorAll("[data-angle]").forEach(x=>x.classList.toggle("active",x===b));$("display-angle").textContent=angle;}));
  $("clear-history").addEventListener("click",()=>{history=[];renderHistory();});
  $("copy-result").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("result").textContent);$("copy-result").textContent="コピーしました";setTimeout(()=>$("copy-result").textContent="結果をコピー",1200);}catch{$("copy-result").textContent="コピー不可";}});
  $("use-answer").addEventListener("click",()=>insertAtCursor("ans"));
  $("toggle-advanced").addEventListener("click",()=>$("function-reference").classList.toggle("hidden"));
  document.querySelectorAll(".mode-tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".mode-tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".mode-panel").forEach(x=>x.classList.toggle("active",x.id===b.dataset.mode+"-panel"));if(b.dataset.mode==="graph")drawGraph();}));
  function parseMatrix(id){const rows=$(id).value.trim().split(/\n+/).map(line=>line.split(/[ ,]+/).filter(Boolean).map(Number));if(!rows.length||rows.some(r=>r.some(n=>!Number.isFinite(n))))throw Error("行列の数値を確認してください");if(rows.some(r=>r.length!==rows[0].length))throw Error("各行の列数をそろえてください");return rows;}
  function det(m){if(m.length!==m[0].length)throw Error("行列式には正方行列が必要です");if(m.length===1)return m[0][0];if(m.length===2)return m[0][0]*m[1][1]-m[0][1]*m[1][0];let s=0;for(let c=0;c<m.length;c++){const minor=m.slice(1).map(r=>r.filter((_,j)=>j!==c));s+=(c%2?-1:1)*m[0][c]*det(minor);}return s;}
  function matrixText(m){return m.map(r=>r.map(fmt).join("\t")).join("\n");}
  document.querySelectorAll("[data-matrix]").forEach(b=>b.addEventListener("click",()=>{try{const a=parseMatrix("matrix-a"),op=b.dataset.matrix;let out;if(op==="detA")out=String(fmt(det(a)));else if(op==="transpose")out=matrixText(a[0].map((_,i)=>a.map(r=>r[i])));else{const z=parseMatrix("matrix-b");if(op==="add"){if(a.length!==z.length||a[0].length!==z[0].length)throw Error("加算には同じサイズの行列が必要です");out=matrixText(a.map((r,i)=>r.map((v,j)=>v+z[i][j])));}else{if(a[0].length!==z.length)throw Error("Aの列数とBの行数を一致させてください");out=matrixText(a.map(r=>z[0].map((_,j)=>r.reduce((s,v,k)=>s+v*z[k][j],0))));}}$("matrix-result").textContent=out;}catch(e){$("matrix-result").textContent="エラー: "+e.message;}}));
  const units={
    length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254},
    mass:{kg:1,g:.001,mg:.000001,t:1000,lb:.45359237,oz:.028349523125},
    time:{s:1,min:60,h:3600,day:86400,ms:.001},
    area:{"m²":1,"km²":1e6,"cm²":.0001,"ha":10000,"acre":4046.8564224},
    volume:{"m³":1,L:.001,mL:.000001,"cm³":.000001,gal:0.003785411784},
    speed:{"m/s":1,"km/h":1/3.6,mph:.44704,knot:.514444},
    pressure:{Pa:1,kPa:1000,MPa:1e6,bar:100000,atm:101325,psi:6894.757293},
    energy:{J:1,kJ:1000,cal:4.184,kcal:4184,Wh:3600,kWh:3600000,eV:1.602176634e-19}
  };
  const labels={length:"長さ",mass:"質量",time:"時間",area:"面積",volume:"体積",speed:"速度",pressure:"圧力",energy:"エネルギー"};
  function setUnits(){const cat=$("unit-category").value;let names=cat==="temperature"?["°C","°F","K"]:Object.keys(units[cat]);["unit-from","unit-to"].forEach(id=>{$(id).innerHTML="";names.forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;$(id).append(o);});});if(names.length>1)$("unit-to").selectedIndex=1;convert();}
  function convert(){const cat=$("unit-category").value,v=Number($("unit-value").value),from=$("unit-from").value,to=$("unit-to").value;if(!Number.isFinite(v)){ $("unit-output").textContent="—";return;}let result;if(cat==="temperature"){let c=from==="°F"?(v-32)*5/9:from==="K"?v-273.15:v;result=to==="°F"?c*9/5+32:to==="K"?c+273.15:c;}else{result=v*units[cat][from]/units[cat][to];}$("unit-output").textContent=fmt(result)+" "+to;$("conversion-note").textContent=labels[cat]||"温度"; }
  $("unit-category").addEventListener("change",setUnits);$("unit-value").addEventListener("input",convert);$("unit-from").addEventListener("change",convert);$("unit-to").addEventListener("change",convert);setUnits();
  function drawGraph(){
    const canvas=$("graph-canvas"),rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.max(300,rect.width),h=Math.max(200,rect.height);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
    const xmin=Number($("x-min").value),xmax=Number($("x-max").value),count=Math.max(50,Math.min(3000,Number($("samples").value)||500));if(!(xmax>xmin)){$("graph-status").textContent="x最大はx最小より大きい値にしてください。";return;}
    let pts=[],ymin=Infinity,ymax=-Infinity;try{for(let i=0;i<count;i++){const x=xmin+(xmax-xmin)*i/(count-1),y=HannaMath.evaluate($("graph-expression").value,{angle,ans,variables:{x}});if(Number.isFinite(y)&&Math.abs(y)<1e8){pts.push({x,y});ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}else pts.push(null);}}catch(e){$("graph-status").textContent="数式エラー: "+e.message;return;}
    if(!Number.isFinite(ymin)){ $("graph-status").textContent="描画できる範囲がありません。";return;}if(ymax===ymin){ymax+=1;ymin-=1;}const pad=(ymax-ymin)*.12;ymin-=pad;ymax+=pad;const px=x=>(x-xmin)/(xmax-xmin)*w,py=y=>h-(y-ymin)/(ymax-ymin)*h;
    ctx.clearRect(0,0,w,h);ctx.strokeStyle="#edf0f5";ctx.lineWidth=1;ctx.font="10px sans-serif";ctx.fillStyle="#96a1b1";
    for(let i=0;i<=10;i++){const x=w*i/10;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.fillText(fmt(xmin+(xmax-xmin)*i/10),x+3,h-7);}
    for(let i=0;i<=8;i++){const y=h*i/8;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();ctx.fillText(fmt(ymax-(ymax-ymin)*i/8),4,y-3);}
    ctx.strokeStyle="#aab5c4";ctx.lineWidth=1.2;const zeroY=py(0),zeroX=px(0);if(zeroY>=0&&zeroY<=h){ctx.beginPath();ctx.moveTo(0,zeroY);ctx.lineTo(w,zeroY);ctx.stroke();}if(zeroX>=0&&zeroX<=w){ctx.beginPath();ctx.moveTo(zeroX,0);ctx.lineTo(zeroX,h);ctx.stroke();}
    ctx.strokeStyle="#3978e8";ctx.lineWidth=2.2;ctx.beginPath();let started=false;for(const p of pts){if(!p){started=false;continue;}const x=px(p.x),y=py(p.y);if(!started){ctx.moveTo(x,y);started=true;}else ctx.lineTo(x,y);}ctx.stroke();$("graph-status").textContent="描画完了 · x ∈ ["+fmt(xmin)+", "+fmt(xmax)+"] · "+count+" samples";
  }
  $("plot-graph").addEventListener("click",drawGraph);window.addEventListener("resize",()=>{if($("graph-panel").classList.contains("active"))drawGraph();});
  $("graph-expression").addEventListener("keydown",e=>{if(e.key==="Enter")drawGraph();});

  // API widgets are loaded only when the user opens and runs one.
  const apiWidgets = [
    {id:"weather",name:"現在の天気",cat:"気象",icon:"WX",desc:"位置情報の許可後、Open-Meteoから現在の気象データを取得します。",source:"https://open-meteo.com/",run:async()=>{const p=await getPosition();return fetchJSON(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`);}},
    {id:"marine",name:"海洋・波浪情報",cat:"気象・海洋",icon:"SEA",desc:"指定地点の波高・波向・水温などを取得します。初期地点は静岡付近です。",source:"https://open-meteo.com/en/docs/marine-weather-api",input:"緯度,経度",placeholder:"34.97,138.38",run:async v=>{const [lat,lon]=parseCoords(v);return fetchJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period&timezone=auto`);}},
    {id:"air",name:"大気質",cat:"環境",icon:"AQ",desc:"指定地点のPM2.5・PM10・二酸化窒素などを取得します。",source:"https://open-meteo.com/en/docs/air-quality-api",input:"緯度,経度",placeholder:"34.97,138.38",run:async v=>{const [lat,lon]=parseCoords(v);return fetchJSON(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,nitrogen_dioxide,ozone,european_aqi&timezone=auto`);}},
    {id:"earthquake",name:"地震情報",cat:"地球科学",icon:"EQ",desc:"USGSの過去1日分の地震データを取得します。",source:"https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php",run:async()=>fetchJSON("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson")},
    {id:"iss",name:"ISS現在位置",cat:"宇宙",icon:"ISS",desc:"国際宇宙ステーションの現在位置を取得します。",source:"https://wheretheiss.at/",run:async()=>fetchJSON("https://api.wheretheiss.at/v1/satellites/25544")},
    {id:"ip",name:"自分のIPアドレス",cat:"ネットワーク",icon:"IP",desc:"接続元IPとおおまかなネットワーク情報を表示します。",source:"https://ipapi.co/",run:async()=>fetchJSON("https://ipapi.co/json/")},
    {id:"itunes",name:"iTunes検索",cat:"メディア",icon:"♫",desc:"曲名・アーティスト名などでAppleのカタログを検索します。",source:"https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/",input:"検索キーワード",placeholder:"YOASOBI",run:async v=>fetchJSON("https://itunes.apple.com/search?limit=15&term="+encodeURIComponent(v||"music"))},
    {id:"time",name:"世界時計",cat:"時刻",icon:"UTC",desc:"指定したタイムゾーンの現在時刻を取得します。",source:"https://worldtimeapi.org/",input:"タイムゾーン",placeholder:"Asia/Tokyo",run:async v=>fetchJSON("https://worldtimeapi.org/api/timezone/"+encodeURIComponent(v||"Asia/Tokyo"))},
    {id:"currency",name:"為替レート",cat:"金融データ",icon:"FX",desc:"Frankfurter APIの最新公開為替レートを取得します。",source:"https://www.frankfurter.app/",input:"基準通貨（3文字）",placeholder:"USD",run:async v=>fetchJSON("https://api.frankfurter.app/latest?from="+encodeURIComponent((v||"USD").toUpperCase()))},
    {id:"country",name:"国・地域データ",cat:"地理",icon:"国",desc:"国名・通貨・人口・地域などを検索します。",source:"https://restcountries.com/",input:"国名またはコード",placeholder:"Japan",run:async v=>fetchJSON("https://restcountries.com/v3.1/name/"+encodeURIComponent(v||"Japan"))},
    {id:"pokemon",name:"ポケモン図鑑",cat:"ゲームデータ",icon:"PK",desc:"PokéAPIからポケモンの基本データを取得します。",source:"https://pokeapi.co/",input:"名前または図鑑番号",placeholder:"pikachu",run:async v=>fetchJSON("https://pokeapi.co/api/v2/pokemon/"+encodeURIComponent((v||"pikachu").toLowerCase()))},
    {id:"anime",name:"アニメ検索",cat:"メディア",icon:"AN",desc:"Jikan APIを使ってMyAnimeListのアニメ情報を検索します。",source:"https://jikan.moe/",input:"作品名",placeholder:"Frieren",run:async v=>fetchJSON("https://api.jikan.moe/v4/anime?q="+encodeURIComponent(v||"Frieren")+"&limit=10")},
    {id:"books",name:"書籍検索",cat:"メディア",icon:"BK",desc:"Open Libraryの書籍カタログを検索します。",source:"https://openlibrary.org/developers/api",input:"書名・著者",placeholder:"The Little Prince",run:async v=>fetchJSON("https://openlibrary.org/search.json?q="+encodeURIComponent(v||"The Little Prince")+"&limit=10")},
    {id:"publicbooks",name:"パブリックドメイン書籍",cat:"メディア",icon:"PD",desc:"GutendexからProject Gutenbergの書籍を検索します。",source:"https://gutendex.com/",input:"検索語",placeholder:"Shakespeare",run:async v=>fetchJSON("https://gutendex.com/books/?search="+encodeURIComponent(v||"science"))},
    {id:"dog",name:"ランダム犬画像",cat:"動物",icon:"DOG",desc:"Dog CEO APIからランダムな犬画像URLを取得します。",source:"https://dog.ceo/dog-api/",run:async()=>fetchJSON("https://dog.ceo/api/breeds/image/random")},
    {id:"cat",name:"猫の豆知識",cat:"動物",icon:"CAT",desc:"Cat Fact APIから猫に関する短い情報を取得します。",source:"https://catfact.ninja/",run:async()=>fetchJSON("https://catfact.ninja/fact")},
    {id:"advice",name:"ランダムアドバイス",cat:"ランダム",icon:"TIP",desc:"Advice Slip APIから短いアドバイスを取得します。",source:"https://api.adviceslip.com/",run:async()=>fetchJSON("https://api.adviceslip.com/advice")},
    {id:"trivia",name:"トリビア問題",cat:"学習",icon:"Q",desc:"Open Trivia Databaseから選択式クイズを取得します。",source:"https://opentdb.com/",run:async()=>fetchJSON("https://opentdb.com/api.php?amount=5&type=multiple")},
    {id:"numbers",name:"数字の雑学",cat:"学習",icon:"123",desc:"入力した数字に関する豆知識を取得します。",source:"http://numbersapi.com/",input:"数字",placeholder:"42",run:async v=>{const n=encodeURIComponent(v||"42");return fetchText("https://numbersapi.com/"+n+"/trivia");}},
    {id:"agify",name:"名前から年齢推定",cat:"統計",icon:"AGE",desc:"名前の統計データから推定年齢を取得します。個人の年齢を判定するものではありません。",source:"https://agify.io/",input:"名前",placeholder:"Alex",run:async v=>fetchJSON("https://api.agify.io/?name="+encodeURIComponent(v||"Alex"))},
    {id:"genderize",name:"名前の統計データ",cat:"統計",icon:"GEN",desc:"名前に関連付けられた統計上の性別推定値を取得します。個人の属性を判定するものではありません。",source:"https://genderize.io/",input:"名前",placeholder:"Alex",run:async v=>fetchJSON("https://api.genderize.io/?name="+encodeURIComponent(v||"Alex"))},
    {id:"nationalize",name:"名前と国籍の統計",cat:"統計",icon:"NAT",desc:"名前に関連付けられた国別の統計的推定値を取得します。個人の国籍を判定するものではありません。",source:"https://nationalize.io/",input:"名前",placeholder:"Alex",run:async v=>fetchJSON("https://api.nationalize.io/?name="+encodeURIComponent(v||"Alex"))},
    {id:"crypto",name:"暗号資産価格",cat:"金融データ",icon:"₿",desc:"CoinGeckoの公開マーケットデータを取得します。",source:"https://www.coingecko.com/en/api",input:"コインID",placeholder:"bitcoin",run:async v=>fetchJSON("https://api.coingecko.com/api/v3/simple/price?ids="+encodeURIComponent(v||"bitcoin")+"&vs_currencies=usd,jpy")},
    {id:"holidays",name:"祝日カレンダー",cat:"日付",icon:"日",desc:"指定した国・年の祝日一覧を取得します。",source:"https://date.nager.at/Api",input:"国コード,年",placeholder:"JP,2026",run:async v=>{const [c,y]=((v||"JP,2026").split(","));return fetchJSON("https://date.nager.at/api/v3/PublicHolidays/"+(y||"2026").trim()+"/"+(c||"JP").trim().toUpperCase());}},
    {id:"breweries",name:"ブルワリー検索",cat:"場所データ",icon:"BR",desc:"Open Brewery DBから地域名などで醸造所データを検索します。",source:"https://www.openbrewerydb.org/",input:"都市名",placeholder:"Portland",run:async v=>fetchJSON("https://api.openbrewerydb.org/v1/breweries?by_city="+encodeURIComponent(v||"Portland")+"&per_page=10")},
    {id:"products",name:"商品サンプルデータ",cat:"開発者ツール",icon:"PR",desc:"DummyJSONの商品サンプルデータを取得します。",source:"https://dummyjson.com/",input:"検索語",placeholder:"phone",run:async v=>fetchJSON("https://dummyjson.com/products/search?q="+encodeURIComponent(v||"phone"))},
    {id:"posts",name:"投稿サンプルデータ",cat:"開発者ツール",icon:"TXT",desc:"JSONPlaceholderの投稿サンプルを取得します。",source:"https://jsonplaceholder.typicode.com/",input:"投稿ID（空欄で一覧）",placeholder:"1",run:async v=>fetchJSON("https://jsonplaceholder.typicode.com/posts"+(v?"/"+encodeURIComponent(v):"?_limit=10"))},
    {id:"randomuser",name:"ランダムユーザー",cat:"開発者ツール",icon:"USR",desc:"Random User Generatorからテスト用の架空ユーザーデータを取得します。",source:"https://randomuser.me/",run:async()=>fetchJSON("https://randomuser.me/api/")},
    {id:"universities",name:"大学検索",cat:"教育",icon:"UNI",desc:"国名から大学データを検索します。",source:"https://universities.hipolabs.com/",input:"国名（英語）",placeholder:"Japan",run:async v=>fetchJSON("https://universities.hipolabs.com/search?country="+encodeURIComponent(v||"Japan"))},
    {id:"countriesnow",name:"国別の人口データ",cat:"統計",icon:"POP",desc:"CountriesNow APIから国別の人口データを取得します。",source:"https://countriesnow.space/",input:"国名（英語）",placeholder:"Japan",run:async v=>fetchJSON("https://countriesnow.space/api/v0.1/countries/population" ) .then(data=>{const rows=data.data||[];return rows.filter(x=>x.country.toLowerCase().includes((v||"Japan").toLowerCase()));})}
  ];
  function getPosition(){return new Promise((resolve,reject)=>{if(!navigator.geolocation){reject(Error("このブラウザーでは位置情報を利用できません。"));return;}navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude}),e=>reject(Error("位置情報を取得できませんでした: "+e.message)),{enableHighAccuracy:false,timeout:10000});});}
  function parseCoords(v){const a=(v||"34.97,138.38").split(",").map(Number);if(a.length!==2||a.some(n=>!Number.isFinite(n))||Math.abs(a[0])>90||Math.abs(a[1])>180)throw Error("緯度,経度の形式で入力してください。");return a;}
  async function fetchJSON(url){const r=await fetch(url);if(!r.ok)throw Error("API応答エラー: HTTP "+r.status);return r.json();}
  async function fetchText(url){const r=await fetch(url);if(!r.ok)throw Error("API応答エラー: HTTP "+r.status);return await r.text();}
  let activeApi=null;
  const dock=$("api-dock"),backdrop=$("api-backdrop"),viewer=$("api-viewer");
  function toggleDock(open){dock.classList.toggle("open",open);backdrop.classList.toggle("show",open||viewer.classList.contains("open"));dock.setAttribute("aria-hidden",String(!open));$("api-dock-toggle").setAttribute("aria-expanded",String(open));}
  function closeViewer(){viewer.classList.remove("open");viewer.setAttribute("aria-hidden","true");backdrop.classList.toggle("show",dock.classList.contains("open"));}
  function showApi(api){activeApi=api;$("api-view-title").textContent=api.name;$("api-view-description").textContent=api.desc;$("api-view-controls").innerHTML="";if(api.input){const label=document.createElement("label");label.textContent=api.input;const input=document.createElement("input");input.id="api-widget-input";input.placeholder=api.placeholder||"入力してください";input.value=api.placeholder||"";label.append(input);$("api-view-controls").append(label);}$("api-output").textContent="「実行・更新」を押すとデータを取得します。";$("api-source").textContent="データ提供元: "+api.source;viewer.classList.add("open");viewer.setAttribute("aria-hidden","false");toggleDock(false);}
  async function runApi(){if(!activeApi)return;const button=$("api-run");button.disabled=true;button.textContent="取得中…";$("api-output").textContent="APIに接続しています…";try{const value=await activeApi.run($("api-widget-input")?.value||"");$("api-output").textContent=typeof value==="string"?value:JSON.stringify(value,null,2);}catch(e){$("api-output").textContent="取得に失敗しました。\n"+e.message+"\n\n時間をおいて再試行するか、入力内容・API側の利用制限・通信環境を確認してください。";}finally{button.disabled=false;button.textContent="実行・更新";}}
  function renderApiList(query=""){const list=$("api-widget-list");list.innerHTML="";const filtered=apiWidgets.filter(a=>(a.name+" "+a.cat+" "+a.desc).toLowerCase().includes(query.toLowerCase()));filtered.forEach(api=>{const b=document.createElement("button");b.className="api-widget-item";const icon=document.createElement("span");icon.className="api-widget-icon";icon.textContent=api.icon;const text=document.createElement("span");const name=document.createElement("span");name.className="api-widget-name";name.textContent=api.name;const cat=document.createElement("span");cat.className="api-widget-category";cat.textContent=api.cat;text.append(name,cat);b.append(icon,text);b.addEventListener("click",()=>showApi(api));list.append(b);});$("api-count").textContent=filtered.length+" / "+apiWidgets.length+" widgets";}
  $("api-dock-toggle").addEventListener("click",()=>toggleDock(!dock.classList.contains("open")));$("api-dock-close").addEventListener("click",()=>toggleDock(false));$("api-view-close").addEventListener("click",closeViewer);backdrop.addEventListener("click",()=>{toggleDock(false);closeViewer();});$("api-run").addEventListener("click",runApi);$("api-search").addEventListener("input",e=>renderApiList(e.target.value));document.addEventListener("keydown",e=>{if(e.key==="Escape"){toggleDock(false);closeViewer();}});
  renderApiList();
  $("display-mode").textContent="SCIENTIFIC";renderHistory();
})();