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
  $("display-mode").textContent="SCIENTIFIC";renderHistory();
})();