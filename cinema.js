import { atmosphere } from './weather.js';
import { createReel } from './reel.js';

const film = document.documentElement.dataset.film;
const $ = q => document.querySelector(q);
const path = `films/${film}/`;
const config = {
  matsuri: {
    en: 'Summer Festival', seal: '夏',
    names: ['Torii','Lantern Street','Riverside','Fireworks','Afterglow'],
    last: ['那一瞬间，整条河都亮了。','最后一点火光，落在她的袖口。'],
    mark: '<path d="M3 8Q20 13 37 8M5 12Q20 16 35 12M6 19H34M12 14L10 34M28 14L30 34M20 14V19M7 34H14M26 34H33"/><circle cx="20" cy="25" r="3" fill="currentColor" stroke="none"/>'
  },
  snowtrain: {
    en: 'Snow Country Express',
    names: ['Platform','Frosted Glass','Tunnel','Frozen Lake','Aurora'],
    last: ['窗里的灯，沿着冰面又亮了一遍。','她把围巾拉低了一点，仰起脸。'],
    mark: `<g transform="translate(20 20)">${Array.from({length:6},(_,i)=>`<path transform="rotate(${i*60})" d="M0 0V-18M-5 -14L0 -9L5 -14M0 -6L5.2 -3"/>`).join('')}</g>`
  },
  seaside: {
    en: 'Seaside Town', seal: '海',
    names: ['Downhill','Sea Breeze','Lighthouse','Sunshower','Rainbow'],
    last: ['第一滴雨，落在渔船的篷布上。','她收起伞，看见海的另一边。'],
    mark: '<path d="M3 22Q9 18 17 22T35 21M5 27Q10 24 17 27T33 26M9 32Q13 30 17 32T29 32M10 17A10 10 0 0 1 30 17M20 2V4M6 8L8 10M34 8L32 10"/>'
  },
  neon: {
    en: 'Neon City', names: ['Backstreet','Crossing','Skybridge','High Rise','Daybreak'],
    last: ['最后一班夜车，从楼群间划过。','她合上伞。天边亮起了另一种颜色。'],
    mark: '<path stroke-width="2.8" d="M3 32L12 8H17L23 25L29 8H36L27 32H21L16 17L10 32Z"/>'
  }
}[film];
const icon = (d, size=22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const glyph = {
  play: icon('<path fill="currentColor" stroke="none" d="M7 4.8Q7 3.6 8.3 4.3L20 11.4Q21 12 20 12.6L8.3 19.7Q7 20.4 7 19.2Z"/>'),
  pause: icon('<path stroke-width="3.6" d="M8 6V18M16 6V18"/>'),
  replay: icon('<path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/>'),
  list: icon('<rect x="3" y="4" width="6" height="6" rx="1"/><path d="M13 5h8m-8 4h6M3 14H9V20H3ZM13 15h8m-8 4h6"/>',19),
  hide: icon('<path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  show: icon('<path d="M3 3l18 18M9 5.5Q16 3 22 12l-3 3.5M6 8l-4 4q6 9 14 5"/>'),
  full: icon('<path d="M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15"/>',20),
  small: icon('<path d="M3 9H8V4M16 4V9H21M21 15H16V20M8 20V15H3"/>',20),
  close: icon('<path d="M5 5L19 19M19 5L5 19"/>'),
  down: icon('<path d="M12 2v19M6 15l6 6 6-6"/>',18)
};
const mark = `<svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${config.mark}</svg>`;
const title = document.title;
document.body.innerHTML = `
  <main id="stage" aria-label="${title}">
    <canvas id="film"></canvas><canvas id="weather"></canvas><div class="shade"></div>
    <header><a class="brand" href="./" title="返回合集" aria-label="返回循光而行合集">${mark}<div>${title}<small>${config.en}</small></div></a>
      <div class="actions">
        <button id="chapters" aria-label="章节" aria-haspopup="dialog">${glyph.list}<span>章节</span></button><i></i>
        <button id="clean" title="纯画面 (H)" aria-label="纯画面">${glyph.hide}</button>
        <button id="full" title="全屏 (F)" aria-label="全屏">${glyph.full}</button>
      </div>
    </header>
    <article aria-live="polite"></article>
    <footer>
      <button id="play" aria-label="播放">${glyph.play}</button>
      <time id="now">00:00</time>
      <div class="track"><div class="line"><i></i><b></b></div><input type="range" min="0" value="0" step="1" aria-label="影片进度"><div class="points"></div><div id="peek"><img alt=""><span></span></div></div>
      <time id="duration"></time>
      <button id="next" aria-label="下一章"><span>向下滚动</span>${glyph.down}</button>
    </footer>
    <dialog aria-label="选择章节"><div class="head">章节目录<button aria-label="关闭">${glyph.close}</button></div><nav></nav></dialog>
  </main><div id="scroller"></div><div id="opening">${mark}<strong>${title}</strong><small>${config.en}</small></div>`;

const manifest = await (await fetch(path+'frames/manifest.json')).json();
const {chapters, fps} = manifest;
const end = manifest.count - 1, distance = end * 40;
const clamp = x => Math.max(0, Math.min(x, 1));
const pad = n => String(n).padStart(2,'0');
const clock = n => `00:${pad(Math.floor(n/fps))}`;
const name = n => manifest.pattern.replace('%04d',String(n+1).padStart(4,'0'));
const frameUrl = (n,uhd) => `${path}${uhd?'uhd':'frames'}/${name(n)}`;
const chapterFrame = i => Math.round(end*i/(chapters.length-1));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('#stage'), canvas = $('#film'), player = $('#play'), dialog = $('dialog');
const range = $('input'), line = $('.line'), next = $('#next'), peek = $('#peek');
const clean = $('#clean'), full = $('#full');
const photos = createReel(canvas, end, frameUrl, film);
const weather = atmosphere(film, $('#weather'), canvas, photos.view);
const tabMark=mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor',getComputedStyle(stage).getPropertyValue('--accent').trim()).replace('1.7','2.8');
$('#tab-icon').href='data:image/svg+xml,'+encodeURIComponent(tabMark);
range.max = end;
$('#duration').textContent = clock(end);
$('#scroller').style.height = `calc(100dvh + ${distance}px)`;
const seq = chapters.map((c,i)=> {
  const short = c.no.split('·').pop().trim();
  const caption = document.createElement('section');
  const text = c.text || config.last[i-3];
  const words = film==='snowtrain' && i===0 ? ['雪落在','没有人的车站'] : [c.title];
  const chars = words.map(row=>`<span>${[...row].map(ch=>`<i>${ch}</i>`).join('')}</span>`).join('');
  caption.innerHTML = `<div class="label"><b>第${'一二三四五'[i]}幕</b><em></em>${short}<small>${config.names[i]}</small></div>
    <h1 aria-label="${c.title}">${chars}${config.seal?`<sup aria-hidden="true">${config.seal}</sup>`:''}</h1><p>${text}</p>`;
  $('article').append(caption);
  const button = document.createElement('button');
  button.innerHTML = `<img src="${frameUrl(chapterFrame(i),false)}" alt=""><span><small>${pad(i+1)} &nbsp; ${config.names[i]}</small>${c.title}</span>`;
  button.onclick = () => {dialog.close(); jump(i)};
  $('nav').append(button);
  const point = document.createElement('button');
  point.style.left = `${100*i/(chapters.length-1)}%`;
  point.innerHTML = `<span>${short}</span>`;
  point.ariaLabel = c.no; point.onclick = () => jump(i);
  point.onfocus = () => preview(i); point.onblur = hidePreview;
  $('.points').append(point);
  return {caption, point, button, chars: [...caption.querySelectorAll('h1 i')]};
});
let frame=clamp(scrollY/distance)*end, last=-1, chapter=-1, playing=false, hidden=false;
let pointer=null, prev=performance.now(), time=0, vx=0, vy=0, tx=0, ty=0, rush=0;
function resize(){
  photos.resize(); weather.resize(); last=-1;
}
resize(); addEventListener('resize',resize);
function go(n){ scrollTo({top:clamp(n/end)*distance,behavior:'instant'}); }
function play(state){
  playing=state;
  player.innerHTML = state?glyph.pause:frame>=end-.01?glyph.replay:glyph.play;
  player.title=player.ariaLabel=state?'暂停':frame>=end-.01?'重播':'播放';
}
function stop(){ if(playing) play(false); }
function toggle(){
  if(playing) return stop();
  if(frame>=end-.01) { frame=0; go(0); }
  play(true);
}
function jump(i){
  stop(); hidePreview();
  const n=chapterFrame(i);
  if(i===0 && frame>=end-.01) frame=0;
  go(n);
}
player.onclick=toggle;
next.onclick=()=>jump((chapter+1)%chapters.length);
range.oninput=()=>{stop(); frame=+range.value; go(frame)};
range.onpointerdown=stop;
let previewIndex=-1;
function preview(i){
  if(i===previewIndex) return;
  const rect=range.getBoundingClientRect(), edge=peek.offsetWidth/2+10;
  previewIndex=i; peek.style.left=`${Math.max(edge-rect.left,Math.min(rect.width*i/4,innerWidth-edge-rect.left))}px`;
  peek.querySelector('img').src=frameUrl(chapterFrame(i), false);
  peek.querySelector('span').textContent=chapters[i].no;
  peek.classList.add('on');
}
function hidePreview(){previewIndex=-1;peek.classList.remove('on')}
$('.track').onpointermove=e=>{
  if(e.pointerType!=='mouse' || e.buttons) return hidePreview();
  const r=range.getBoundingClientRect();
  const p=(e.clientX-r.left)/r.width, i=Math.round(p*4);
  Math.abs(p-i/4)*r.width < 32 ? preview(i) : hidePreview();
};
$('.track').onpointerleave=hidePreview;
$('#chapters').onclick=()=>{stop(); dialog.showModal(); seq[chapter].button.focus({preventScroll:true})};
$('.head button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
function cleanMode(){
  hidden=!hidden; stage.classList.toggle('clean',hidden);
  clean.innerHTML=hidden?glyph.show:glyph.hide;
  clean.title=clean.ariaLabel=hidden?'显示界面 (H)':'纯画面 (H)';
  for(const q of ['footer','.brand','#chapters','#full']) $(q).inert=hidden;
}
clean.onclick=cleanMode;
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{
  try{ document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen() }
  catch{full.title='浏览器不支持全屏，请使用 F11'}
};
document.onfullscreenchange=()=>{
  full.innerHTML=document.fullscreenElement?glyph.small:glyph.full;
  full.title=full.ariaLabel=document.fullscreenElement?'退出全屏':'全屏';
};
addEventListener('keydown',e=>{
  if(dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.key==='Escape' && hidden) return cleanMode();
  if(e.code==='KeyH') return cleanMode();
  if(e.code==='KeyF') return full.click();
  if(e.code==='Space' && !e.target.closest('button')) {e.preventDefault();if(!e.repeat) toggle();return}
  if(['Home','End','PageDown','PageUp','ArrowUp','ArrowDown'].includes(e.key))stop();
  if(e.target===range) return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)) {e.preventDefault();jump(Math.max(0,Math.min(4,chapter+(e.key==='ArrowLeft'?-1:1))))}
});
addEventListener('wheel',stop,{passive:true});
stage.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || e.target.closest('a,button,dialog,footer') || dialog.open) return;
  stop();
  if(e.pointerType==='touch') return;
  pointer={x:e.clientX,y:e.clientY,s:scrollY,id:e.pointerId};
  stage.setPointerCapture(e.pointerId); stage.classList.add('drag');
};
stage.onpointermove=e=>{
  if(e.pointerType==='touch') return;
  tx=e.clientX/innerWidth-.5; ty=e.clientY/innerHeight-.5;
  if(pointer && pointer.id===e.pointerId){
    const dx=e.clientX-pointer.x, dy=pointer.y-e.clientY;
    pointer.axis ||= Math.max(Math.abs(dx),Math.abs(dy))>4 ? (Math.abs(dx)>Math.abs(dy)?'x':'y') : null;
    const offset=pointer.axis==='x'?dx/innerWidth:pointer.axis==='y'?dy/innerHeight:0;
    go((pointer.s/distance+offset*.55)*end);
  }
};
stage.onlostpointercapture=()=>{pointer=null;stage.classList.remove('drag')};
let tap;
stage.addEventListener('pointerdown',e=>{tap=e.isPrimary && e.target===stage ? [e.clientX,e.clientY] : null});
stage.onclick=e=>{
  if(hidden && e.target===stage && tap && Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<5)cleanMode();
  tap=null;
};
function ui(n){
  const p=n/end;
  const i=chapters.findLastIndex(c=>p>=c.at), c=chapters[i];
  if(i!==chapter){
    chapter=i;
    stage.dataset.chapter=i;
    seq.forEach(({caption,button,point},j)=>{
      caption.hidden=i!==j;
      for(const item of [point,button])item.setAttribute('aria-current',String(i===j));
    });
    next.innerHTML=i===4?`<span>回到片头</span>${glyph.replay}`:`<span>${i?'下一章':'向下滚动'}</span>${glyph.down}`;
    next.ariaLabel=i===4?'回到片头':'下一章';
  }
  const {caption,chars}=seq[i];
  const enter=i?clamp((p-c.at)/.042):1, leave=i===4?1:clamp((c.end-p)/.037);
  const a=reduced.matches?1:Math.min(enter,leave);
  caption.style.opacity=1-(1-a)**2;
  caption.style.translate=`0 ${(1-a)**2*(enter<leave?16:-13)}px`;
  chars.forEach((el,j)=>{
    const remaining=(1-clamp(a*1.38-j/chars.length*.38))**2;
    el.style.opacity=1-remaining;
    el.style.transform=remaining?`translateY(${remaining*.38}em)`:'none';
  });
  const f=Math.round(n);
  range.value=f;range.setAttribute('aria-valuetext',`${c.no} ${clock(f)}`);
  line.style.setProperty('--progress',`${p*100}%`);
  $('#now').textContent=clock(f);
  if(!playing && (n===end || last===end)) play(false);
}
function tick(now){
  const dt=Math.min(.08,(now-prev)*.001); prev=now;
  const calm=reduced.matches;
  const old=frame;
  if(playing){
    frame=Math.min(end,frame+dt*fps);go(frame);
    if(frame===end)stop();
  }else{
    const target=clamp(scrollY/distance)*end;
    frame+=(target-frame)*(calm?1:1-Math.exp(-dt*(pointer?22:10)));
    if(Math.abs(target-frame)<.015) frame=target;
  }
  if(last!==frame){
    photos.seek(Math.round(frame),Math.sign(frame-old),playing);
    ui(frame); last=frame;
  }
  if(!calm){
    time+=dt;
    const damping=1-Math.exp(-4*dt);
    vx+=(tx-vx)*damping; vy+=(ty-vy)*damping;
    rush+=(Math.min(1,Math.abs(frame-old)/(100*dt||1))-rush)*damping;
    const zoom=1.012+Math.sin(time*.46)*.002+rush*.012;
    canvas.style.transform=`translate3d(${-vx*.008*innerWidth}px,${-vy*.008*innerHeight}px,0) scale(${zoom})`;
    weather.paint(time,frame/end,vx,vy,rush);
  }
  requestAnimationFrame(tick);
}
reduced.onchange=()=>{canvas.style.transform='';resize()};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) photos.trim(); else {last=-1;prev=performance.now();photos.resume()}
});
await Promise.all([photos.start(Math.round(frame)),document.fonts.ready]);
ui(frame);
document.body.classList.remove('intro');
requestAnimationFrame(tick);
