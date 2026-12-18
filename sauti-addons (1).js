/* Sauti AI add-ons: goal progress, invite link, university field, licensing consent wording.
   Does not touch your Supabase upload code. Place right before </body> in index.html. */
(function(){
  var GOAL=15*60;
  function $(id){return document.getElementById(id)}
  function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
  function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function clean(s){return String(s||"").replace(/[^A-Za-z0-9 _-]/g,"").slice(0,40)}
  function mk(){var a=new Uint8Array(6),s="ABCDEFGHJKMNPQRSTUVWXYZ23456789",o="V";crypto.getRandomValues(a);for(var i=0;i<6;i++)o+=s[a[i]%s.length];return o}
  var q=new URLSearchParams(location.search).get("ref");
  var st={secs:get("sauti_secs",0),my:get("sauti_myref",null),inv:clean(q)||get("sauti_inv",""),uni:get("sauti_uni","")};
  if(!st.my){st.my=mk();put("sauti_myref",st.my)}
  if(q)put("sauti_inv",st.inv);
  /* Stopgap tracking: your add_recording call already saves navigator.userAgent in p_device,
     so we append university and referral tags to it. No database change needed yet. */
  var ua=navigator.userAgent;
  try{Object.defineProperty(Navigator.prototype,"userAgent",{get:function(){return ua+" | uni:"+clean(st.uni)+" | ref:"+clean(st.inv)+" | myref:"+st.my},configurable:true})}catch(e){}

  function init(){
    var css=document.createElement("style");
    css.textContent=".sa-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin:18px 0}.sa-bar{height:10px;background:var(--chip);border-radius:9px;overflow:hidden;margin:8px 0 2px}.sa-bar i{display:block;height:100%;width:0;background:var(--rec);transition:width .4s}.sa-in{width:100%;padding:13px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit}.sa-ref{font:600 1.3rem ui-monospace,Consolas,monospace;letter-spacing:.08em}";
    document.head.appendChild(css);
    /* Wording */
    var li=document.querySelector("#s1 .points li span");
    if(li)li.textContent="Your voice is used to train AI for African languages and accents. It may be licensed to AI developers and researchers.";
    [].forEach.call(document.querySelectorAll("#s1 .small"),function(p){p.textContent=p.textContent.replace("version 0.1","version 0.2")});
    var sm=document.querySelector("#s0 .small");if(sm)sm.textContent="Record as many clips as you like. 15 minutes is a great goal.";
    /* Profile fields */
    var row=document.querySelector("#s2 .row");
    if(row){
      var f=document.createElement("div");
      f.innerHTML='<fieldset><legend>University or community (optional)</legend><input class="sa-in" id="sa_uni" maxlength="40" placeholder="e.g. AE-FUNAI"></fieldset><fieldset><legend>Invited by (optional)</legend><input class="sa-in" id="sa_inv" maxlength="40" placeholder="Code of the friend who invited you"></fieldset>';
      row.parentNode.insertBefore(f,row);
      $("sa_uni").value=st.uni;$("sa_inv").value=st.inv;
      $("sa_uni").addEventListener("input",function(){st.uni=this.value;put("sauti_uni",st.uni)});
      $("sa_inv").addEventListener("input",function(){st.inv=clean(this.value);put("sauti_inv",st.inv)});
    }
    /* Progress on the recording screen */
    var tally=document.querySelector("#s3 .tally");
    if(tally){var c=document.createElement("div");c.className="sa-card";c.innerHTML='<strong id="sa_min1"></strong><div class="sa-bar"><i id="sa_fill1"></i></div>';tally.parentNode.insertBefore(c,tally)}
    /* Done screen: progress and invite */
    var drow=document.querySelector("#s4 .row");
    if(drow){
      var d=document.createElement("div");
      d.innerHTML='<div class="sa-card"><strong id="sa_min2"></strong><div class="sa-bar"><i id="sa_fill2"></i></div></div><div class="sa-card"><strong>Invite friends</strong><p class="small" style="margin:6px 0 10px">Share your link so more African voices are heard.</p><div class="sa-ref" id="sa_my"></div><div class="row" style="margin-top:12px"><button class="btn" id="sa_copy" type="button">Copy invite link</button><button class="btn ghost" id="sa_wa" type="button">Share on WhatsApp</button></div></div>';
      drow.parentNode.insertBefore(d,drow);
      $("sa_copy").addEventListener("click",function(){var b=this,l=link();(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(function(){b.textContent="Copied"},function(){window.prompt("Copy your link",l)})});
      $("sa_wa").addEventListener("click",function(){window.open("https://wa.me/?text="+encodeURIComponent("Help AI understand African voices. Record with Sauti AI: "+link()),"_blank")});
    }
    function link(){return location.origin+location.pathname+"?ref="+st.my}
    function render(){
      var m=(st.secs/60).toFixed(1),pct=Math.min(100,st.secs/GOAL*100);
      var t=st.secs>=GOAL?"Goal reached: "+m+" minutes. Thank you!":m+" of 15 minutes recorded";
      ["1","2"].forEach(function(n){if($("sa_min"+n)){$("sa_min"+n).textContent=t;$("sa_fill"+n).style.width=pct+"%"}});
      if($("sa_my"))$("sa_my").textContent=st.my;
    }
    render();
    /* Count recorded seconds: remember the timer when a clip is ready, add it when the clip is kept. */
    var pending=0,last=0;
    function parse(t){var p=String(t).split(":");return (+p[0]||0)*60+(+p[1]||0)}
    if($("review"))new MutationObserver(function(){if($("review").classList.contains("on"))pending=parse($("time").textContent)}).observe($("review"),{attributes:true,attributeFilter:["class"]});
    if($("count"))new MutationObserver(function(){
      var n=+$("count").textContent||0;
      if(n>last){st.secs+=pending;pending=0;put("sauti_secs",st.secs);render()}
      last=n;
    }).observe($("count"),{childList:true,characterData:true,subtree:true});
    if($("restart"))$("restart").addEventListener("click",function(){st.secs=0;put("sauti_secs",0);st.my=mk();put("sauti_myref",st.my);render()});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
