/* Hanna Math Engine: safe tokenizer + Pratt parser. No eval(). */
(function (global) {
  "use strict";
  const FUNCTIONS = new Set(["sin","cos","tan","asin","acos","atan","sqrt","cbrt","abs","log","ln","exp","floor","ceil","round","min","max","pow"]);
  function tokenize(source) {
    const s = String(source).replace(/π/g,"pi").replace(/×/g,"*").replace(/÷/g,"/");
    const raw = []; let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) { i++; continue; }
      const rest = s.slice(i);
      const num = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
      if (num) { raw.push({type:"number", value:Number(num[0])}); i += num[0].length; continue; }
      const id = rest.match(/^[a-zA-Z_][a-zA-Z_0-9]*/);
      if (id) { raw.push({type:"id", value:id[0].toLowerCase()}); i += id[0].length; continue; }
      if ("+-*/^()%!,".includes(s[i])) { raw.push({type:s[i], value:s[i]}); i++; continue; }
      throw new Error("使用できない文字: " + s[i]);
    }
    const out = [];
    const ends = t => t && (t.type==="number" || t.type==="id" || t.type===")" || t.type==="!");
    const starts = t => t && (t.type==="number" || t.type==="id" || t.type==="(");
    for (const t of raw) {
      const prev = out[out.length-1];
      if (ends(prev) && starts(t)) {
        const isFunctionCall = prev.type==="id" && FUNCTIONS.has(prev.value) && t.type==="(";
        if (!isFunctionCall) out.push({type:"*",value:"*"});
      }
      out.push(t);
    }
    return out;
  }
  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("階乗は0〜170の整数に対応します");
    let r=1; for(let i=2;i<=n;i++) r*=i; return r;
  }
  function evaluate(source, options) {
    const opts=options||{}, angle=opts.angle||"DEG", vars=opts.variables||{};
    const tokens=tokenize(source); let pos=0;
    const peek=()=>tokens[pos], take=()=>tokens[pos++];
    const toRad=x=>angle==="DEG"?x*Math.PI/180:x;
    const fromRad=x=>angle==="DEG"?x*180/Math.PI:x;
    const constants={pi:Math.PI,e:Math.E,tau:Math.PI*2,ans:Number(opts.ans||0)};
    function call(name,args) {
      const a=args[0], b=args[1];
      const f={
        sin:x=>Math.sin(toRad(x)),cos:x=>Math.cos(toRad(x)),tan:x=>Math.tan(toRad(x)),
        asin:x=>fromRad(Math.asin(x)),acos:x=>fromRad(Math.acos(x)),atan:x=>fromRad(Math.atan(x)),
        sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,log:Math.log10,ln:Math.log,exp:Math.exp,
        floor:Math.floor,ceil:Math.ceil,round:Math.round,min:Math.min,max:Math.max,pow:Math.pow
      }[name];
      if(!f) throw new Error("未知の関数: "+name);
      if(["min","max"].includes(name)){if(!args.length)throw new Error(name+"には引数が必要です");return f(...args);}
      const expected=name==="pow"?2:1;
      if(args.length!==expected)throw new Error(name+"の引数の数が違います");
      return f(...args);
    }
    function primary() {
      const t=take(); if(!t)throw new Error("数式が途中で終わっています");
      if(t.type==="number")return t.value;
      if(t.type==="+" )return expression(25);
      if(t.type==="-")return -expression(25);
      if(t.type==="("){const v=expression(0);if(!peek()||take().type!==")")throw new Error("閉じ括弧 ) がありません");return v;}
      if(t.type==="id"){
        if(FUNCTIONS.has(t.value)){
          if(!peek()||peek().type!=="(")throw new Error(t.value+" の後に ( が必要です");
          take();const args=[];if(peek()&&peek().type!==")"){do{args.push(expression(0));if(!peek()||peek().type!==",")break;take();}while(true);}
          if(!peek()||take().type!==")")throw new Error("関数の ) がありません");
          return call(t.value,args);
        }
        if(Object.prototype.hasOwnProperty.call(vars,t.value))return Number(vars[t.value]);
        if(Object.prototype.hasOwnProperty.call(constants,t.value))return constants[t.value];
        throw new Error("未知の変数: "+t.value);
      }
      throw new Error("数式を確認してください");
    }
    function expression(minBp) {
      let left=primary();
      while(peek()){
        const op=peek().type;
        if(op==="!"){if(30<minBp)break;take();left=factorial(left);continue;}
        const bp={"+":[10,11],"-":[10,11],"*":[20,21],"/":[20,21],"%":[20,21],"^":[30,30]}[op];
        if(!bp||bp[0]<minBp)break;
        take();const right=expression(bp[1]);
        if(op==="+")left+=right;else if(op==="-")left-=right;else if(op==="*")left*=right;else if(op==="/"){if(right===0)throw new Error("0で割ることはできません");left/=right;}else if(op==="%")left%=right;else left=Math.pow(left,right);
      }
      return left;
    }
    if(!tokens.length)throw new Error("数式を入力してください");
    const value=expression(0);
    if(pos<tokens.length)throw new Error("予期しない入力: "+tokens[pos].value);
    if(typeof value!=="number"||Number.isNaN(value))throw new Error("計算できない数式です");
    return value;
  }
  global.HannaMath={evaluate,tokenize};
})(window);