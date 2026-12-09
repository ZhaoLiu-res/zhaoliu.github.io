const $=s=>document.querySelector(s), zh=document.documentElement.lang.startsWith('zh');
let mode=0,i=1;
const frames=[[[54,13,846,453],[976,14,927,452],[14,569,926,450],[976,569,927,450]],[[10,15,930,725],[976,15,930,725],[10,840,930,725],[976,841,930,724]]];
const labels=zh?[['选择食材','准备铺饭','放置食材','寿司装盘'],['选择食材','放上米饭','铺平米饭','切寿司卷']]:[['Selecting ingredients','Preparing to place the rice','Adding the fillings','Plating the sushi'],['Selecting ingredients','Placing the rice','Spreading the rice','Slicing the roll']];
function shot(n,small){
 const [x,y,w,h]=frames[mode][n],ratio=small?2.04:w/h,hh=Math.min(h,w/ratio),ww=hh*ratio;
 return '<span class="shot" style="--width:'+100*w/h/2.04+'%"><img alt="'+(small?'':labels[mode][n])+'" src="'+(mode?'vr':'desktop')+'.png" style="width:'+191700/ww+'%;height:'+(mode?165900:112500)/hh+'%;left:'+(-100*(x+(w-ww)/2)/ww)+'%;top:'+(-100*(y+(h-hh)/2)/hh)+'%"></span>';
}
function draw(){
 $('.stage').innerHTML=shot(i,false);
 $('#caption').textContent='0'+(i+1)+' / 04     '+labels[mode][i];
 document.querySelectorAll('.modes button').forEach((b,n)=>{b.setAttribute('aria-pressed',mode===n);b.onclick=()=>{mode=n;draw()}});
 document.querySelectorAll('.thumb').forEach((b,n)=>{b.innerHTML=shot(n,true);b.setAttribute('aria-label',labels[mode][n]);b.setAttribute('aria-pressed',i===n);b.onclick=()=>{i=n;draw()}});
}
draw();
document.querySelectorAll('.arrow').forEach((b,n)=>b.onclick=()=>{i=(i+(n?1:3))%4;draw()});
$('#watch').onclick=()=>{let v=$('video');$('#film').showModal();v.src='https://raw.githubusercontent.com/ZhaoLiu-res/vKitchen/main/The%20example%20of%20vKitchen%20%5B720p%5D.mp4';v.play().catch(()=>{})};
$('#film').onclose=()=>{$('video').pause();$('video').removeAttribute('src');$('video').load()};
$('#film button').onclick=()=>$('#film').close();
window.contactEmail='zhaoliu1213@gmail.com';
window.contactCC='zl239@kent.ac.uk';
$('video').addEventListener('error',()=>{if($('video').hasAttribute('src'))$('#film p').firstChild.textContent=zh?'当前无法载入视频，请使用 GitHub 链接。 ':'Video unavailable here. Use the GitHub link. '});
