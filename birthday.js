const $ = (s) => document.querySelector(s);
const screens = ["#lockScreen", "#passScreen", "#birthdayScreen"];
function showScreen(selector) {
  screens.forEach(s => $(s).classList.toggle("active", s === selector));
  if (selector === "#birthdayScreen") window.scrollTo({top:0,behavior:"smooth"});
}
let pin = "", busy = false;
const dots = [...document.querySelectorAll(".pin-dots i")];
function updateDots(){ dots.forEach((d,i)=>d.classList.toggle("filled",i<pin.length)); }
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300);}
async function checkSession(){
  try { const r=await fetch("/api/session",{credentials:"same-origin"}); if(r.ok){showScreen("#birthdayScreen");} } catch(e) {}
}
function openPass(){pin="";updateDots();$("#keypad").hidden=true;$("#errorMsg").textContent="";showScreen("#passScreen");}
$("#openSurprise").addEventListener("click",openPass);
$("#heartOrbit").addEventListener("click",openPass);
$("#heartOrbit").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openPass();}});
$("#backToLock").addEventListener("click",()=>showScreen("#lockScreen"));
function revealKeypad(){ $("#keypad").hidden=false; $("#keypad").scrollIntoView({behavior:"smooth",block:"nearest"}); }
$("#photoKey").addEventListener("click",revealKeypad);
$("#photoKey").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();revealKeypad();}});
async function submitPin(){
  if(pin.length!==4||busy)return;
  busy=true;$("#errorMsg").textContent="Checking your little secret…";
  try{
    const r=await fetch("/api/unlock",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({passcode:pin})});
    if(r.ok){pin="";updateDots();showScreen("#birthdayScreen");launchPetals(55);toast("The garden is yours, Harshitha ♡");}
    else {pin="";updateDots();$("#errorMsg").textContent="Not quite… try that secret code again.";$("#keypad").animate([{transform:"translateX(0)"},{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(0)"}],260);}
  }catch(e){$("#errorMsg").textContent="Couldn't connect. Please try again.";}
  finally{busy=false;}
}
$("#keypad").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||busy)return;
  if(b.dataset.digit!==undefined){if(pin.length<4)pin+=b.dataset.digit;updateDots();if(pin.length===4)submitPin();}
  if(b.dataset.action==="clear"){pin="";updateDots();}
  if(b.dataset.action==="back"){pin=pin.slice(0,-1);updateDots();}
});
document.addEventListener("keydown",e=>{
  if(!$("#passScreen").classList.contains("active")||$("#keypad").hidden)return;
  if(/^[0-9]$/.test(e.key)&&pin.length<4){pin+=e.key;updateDots();if(pin.length===4)submitPin();}
  if(e.key==="Backspace"){pin=pin.slice(0,-1);updateDots();}
});
$("#celebrateBtn").addEventListener("click",()=>{launchPetals(100);toast("Make a wish and let it sparkle ✨");});
$("#restartBtn").addEventListener("click",async()=>{
  try{await fetch("/api/logout",{method:"POST",credentials:"same-origin"});}catch(e){}
  showScreen("#lockScreen");window.scrollTo({top:0,behavior:"smooth"});
});
function launchPetals(count){
  const symbols=["✿","♥","✧","❀","♡"];
  for(let i=0;i<count;i++){
    const p=document.createElement("span");p.className="petal"+(Math.random()>.55?" heart-petal":"");
    p.textContent=symbols[Math.floor(Math.random()*symbols.length)];
    p.style.left=Math.random()*100+"vw";p.style.setProperty("--drift",(Math.random()*180-90)+"px");
    p.style.animationDuration=(5+Math.random()*6)+"s";p.style.opacity=.45+Math.random()*.5;
    document.body.appendChild(p);setTimeout(()=>p.remove(),12000);
  }
}
function makeGarden(){
  const field=$("#flowerField");const blooms=["✿","❀","✽","✾","✻"];
  for(let i=0;i<65;i++){
    const f=document.createElement("span");f.className="flower";f.textContent=blooms[i%blooms.length];
    f.style.setProperty("--left",Math.random()*100+"%");
    f.style.setProperty("--bottom",Math.random()*44+"%");
    f.style.setProperty("--size",(12+Math.random()*18)+"px");
    f.style.setProperty("--duration",(2+Math.random()*3)+"s");
    f.style.color=["#f7a8c3","#ffe0a5","#d8b5ef","#fff0d2","#e98ca7"][i%5];
    f.style.animationDelay=(-Math.random()*4)+"s";field.appendChild(f);
  }
}
function makeSky(){
  const stars=$("#stars"),flies=$("#fireflies");
  for(let i=0;i<100;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*100+"%";s.style.animationDelay=(-Math.random()*4)+"s";stars.appendChild(s);}
  for(let i=0;i<24;i++){const f=document.createElement("i");f.className="firefly";f.style.left=Math.random()*100+"%";f.style.top=Math.random()*100+"%";f.style.animationDelay=(-Math.random()*8)+"s";flies.appendChild(f);}
}
makeSky();makeGarden();checkSession();
