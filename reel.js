// Keep decoded frames in a small window. The canvas retains the last good
// exposure until a closer one is ready; a late load must never rewind it.
export function createReel(canvas, end, url, film) {
  // Source-space focal points at each chapter and halfway through each shot.
  const focus={
    matsuri: [.5,.5,.53,.52,.46,.5,.51,.52,.50],
    snowtrain:[.51,.54,.68,.61,.49,.5,.5,.5,.5],
    seaside:[.65,.66,.56,.58,.64,.55,.52,.43,.43],
    neon:[.5,.5,.5,.5,.5,.5,.5,.57,.65]
  }[film];
  const view={left:0,top:0,width:1,height:1};
  const ctx = canvas.getContext('2d',{alpha:false});
  const cache = new Map(), pending = new Set(), failed = new Set();
  let goal=0, shown=-1, sharp=false, direction=1, timer, still=false, big=false;
  const key=(n,hd)=>n+(hd?end+1:0);
  function draw(bitmap,n,hd){
    const w=canvas.width, h=canvas.height;
    const scale=Math.max(w/bitmap.width,h/bitmap.height);
    const x=bitmap.width*scale,y=bitmap.height*scale;
    const u=n/end*(focus.length-1), i=Math.min(Math.floor(u),focus.length-2), k=u-i;
    const center=focus[i]+(focus[i+1]-focus[i])*k*k*(3-2*k);
    const left=(w-x)/2-(center-.5)*Math.min(x,1.5*(x-w));
    Object.assign(view,{left:left/w,top:(h-y)/(2*h),width:x/w,height:y/h});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(bitmap,left,(h-y)/2,x,y);
    shown=n; sharp=hd;
    canvas.dataset.frame=n; canvas.dataset.source=bitmap.width;
  }
  function resize(){
    const ratio=Math.min(devicePixelRatio,3840/innerWidth,2216/innerHeight);
    canvas.width=Math.round(innerWidth*ratio); canvas.height=Math.round(innerHeight*ratio);
    big=canvas.width>1920 || canvas.height>1108;
    shown=-1;
    best();
  }
  function best(){
    if(shown===goal && sharp)return;
    let distance=shown===-1?Infinity:Math.abs(goal-shown), item;
    for(const entry of cache.values()){
      const d=Math.abs(goal-entry.n);
      if(d<distance || (d===0 && entry.hd && !sharp)){
        distance=d; item=entry;
      }
    }
    if(item)draw(item.im,item.n,item.hd);
  }
  function prune(limit=big?6:12){
    let uhd=0;
    const all=[...cache.values()].sort((a,b)=>Math.abs(a.n-goal)-Math.abs(b.n-goal)||b.hd-a.hd);
    all.forEach(({n,hd,im},i)=>{
      if(i<limit && (!hd || ++uhd<=(big?5:1)))return;
      im.close(); cache.delete(key(n,hd));
    });
  }
  async function load(n,hd){
    const k=key(n,hd);
    if(n<0 || n>end || pending.has(k) || cache.has(k) || failed.has(k))return;
    pending.add(k);
    try{
      const response=await fetch(url(n,hd),{cache:'force-cache'});
      if(!response.ok)throw Error(response.status);
      const im=await createImageBitmap(await response.blob());
      cache.set(k,{im,n,hd}); best(); prune(document.hidden?1:undefined);
    }catch(err){
      failed.add(k);console.warn('Frame unavailable',n,hd,err);
    }finally{pending.delete(k)}
  }
  function pump(){
    if(document.hidden)return;
    const todo=[[goal,still||big]];
    if(failed.has(key(goal,still||big))) todo.push([goal,!(still||big)]);
    for(const offset of (big?[1,2,-1]:[1,2,-1,3,4,-2,5,6]))todo.push([goal+direction*offset,big]);
    for(const [n,hd] of todo){
      if(pending.size>=3)break;
      const k=key(n,hd);
      if(n<0 || n>end || cache.has(k) || pending.has(k) || failed.has(k))continue;
      load(n,hd).then(pump);
    }
  }
  function seek(n,dir,playing){
    if(n!==goal || shown<0){
      direction=dir || direction; goal=n;still=false;
      clearTimeout(timer); best(); pump();
      if(!big)timer=setTimeout(()=>{still=true;pump()},playing?165:100);
    }else if(!pending.size && shown!==n)pump();
  }
  return { resize, seek, view, resume:pump, trim:()=>prune(1),
    async start(n){
      goal=n; still=true;
      await load(n,true);
      if(shown<0)await load(n,false);
      if(shown<0)throw Error('No first frame');
      pump();
    }
  };
}
