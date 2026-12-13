// Positions are evaluated from elapsed seconds, the film playhead and pointer.
// Every motif has its own screen-space depth and a soft chapter envelope.
const {sin,cos,PI,exp,pow}=Math, tau=PI*2;
const frac=n=>n-Math.floor(n);
const hash=n=>frac(sin(n*73.41+19.63)*37241.813);
const data=Array.from({length:300},(_,i)=>[hash(i),hash(i+454),hash(i+794),hash(i+1730)]);
const fade=(n,a,b)=>{const u=Math.max(0,Math.min(1,(n-a)/(b-a)));return u*u*(3-2*u)};
const pulse=(a,b,c,d,n)=>fade(n,a,b)*(1-fade(n,c,d));
export function atmosphere(id,layer,scene,view){
  const screenX=u=>w*(view.left+view.width*u);
  const screenY=v=>h*(view.top+view.height*v);
  const g=layer.getContext('2d');
  let w,h,unit,t,p,mx,my,speed;
  function resize(){
    w=innerWidth;h=innerHeight;unit=Math.min(w,h*1.6);
    const dpr=Math.min(devicePixelRatio,1.5,2200/w);
    layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  const stamps=new Map();
  function glow(x,y,r,col,alpha,ratio=1){
    if(alpha<.004 || r<=0)return;
    if(!stamps.has(col)){
      const b=document.createElement('canvas');b.width=b.height=128;
      const c=b.getContext('2d'), grad=c.createRadialGradient(64,64,0,64,64,64);
      for(const [s,a] of [[0,1],[.14,.74],[.4,.28],[.74,.05],[1,0]])grad.addColorStop(s,`rgba(${col},${a})`);
      c.fillStyle=grad;c.fillRect(0,0,128,128);stamps.set(col,b);
    }
    g.globalAlpha=Math.min(1,alpha);g.drawImage(stamps.get(col),x-r,y-r*ratio,2*r,2*r*ratio);
  }
  function stroke(x,y,X,Y,color,width,alpha){
    if(alpha<.004)return;
    g.globalAlpha=Math.min(1,alpha);g.strokeStyle=color;g.lineWidth=width;
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  }
  function glint(x,y,s,a){
    glow(x,y,s*2.5,'220,243,255',a*.6);
    stroke(x-s,y,x+s,y,'white',.9,a);stroke(x,y-1.3*s,x,y+1.3*s,'white',.9,a);
  }
  function stars(strength){
    if(strength<.01)return;
    for(const [a,b,c,d] of data.slice(0,105)){
      const k=strength*pow(.5+.5*cos(t*(.7+2*d)+c*60),2);
      if(d>.9) glint(a*w,b*h*.51,1+2*c,k*.82);
      else glow(a*w,b*h*.5,1.5+c*2,'226,248,255',k*.8);
    }
    const phase=frac((t+1)/6.7);
    if(phase<.12){
      const k=phase/.12,x=w*(.86-.47*k),y=h*(.08+.31*k),a=strength*sin(PI*k);
      for(let j=0;j<22;j++)stroke(x+w*j*.005,y-h*j*.0033,x+w*(j+1)*.005,y-h*(j+1)*.0033,'#f5ffff',1.3,a*(1-j/22)**2);
      glint(x,y,4,a);
    }
  }
  function bloom(x,y,r,q,color,tint,strength){
    const horizon=screenY(.81);
    if(q<0){
      const u=1+q/.85, Y=y+(horizon-y)*(1-u)**2;
      glow(x,Y,9,'255,216,155',.92*strength);
      stroke(x,Y,x,Y+4+32*(1-u),'#ffdfac',1.5,.9*strength);
      return;
    }
    const flash=strength*exp(-q*6),life=strength*(1-fade(q,.65,1.94));
    glow(x,y,r*2.4,color,.5*flash+.12*life);
    glow(x,y,r*.33,'255,236,207',flash);
    for(let i=0;i<156;i++){
      const [a,b,c,d]=data[i];
      const theta=tau*(i/156)+a*.025, len=r*(.76+.24*c)*(i%3===0?.56:1);
      const alpha=life*(.62+.38*cos(d*24+t*13))*(1-fade(q,1+b*.65,2));
      const rad=len*(1-exp(-q*2.76)), before=len*(1-exp(-Math.max(0,q-.11-.05*d)*2.76));
      const X=x+cos(theta)*rad,Y=y+sin(theta)*rad+q*q*r*.13;
      stroke(x+cos(theta)*before,y+sin(theta)*before+(q-.12)**2*r*.13,X,Y,i%3===0?'#ffe7b5':tint,1.35,alpha);
      glow(X,Y,2.4+c*2,color,alpha);if(i%9===0)glow(X,Y,8,color,alpha*.37);
    }
    for(const [a,b,c,d] of data.slice(0,60)){
      const dx=(a-.5)*r*.85*(.35+b)+sin(b*64+t*5)*6,Y=horizon+b*h*.19;
      stroke(x+dx,Y,x+dx+c*18,Y,tint,1+d*2,life*.52*(1-b)*(.5+.5*sin(t*7+a*54)));
    }
  }
  function festival(){
    const lights=1-fade(p,.28,.47),fireflies=fade(p,.32,.48)*(1-.86*pulse(.57,.68,.81,.93,p));
    for(let side=0;side<2;side++){
      glow(w*(side?.84:.16),h*.49,unit*.32,'255,122,43',lights*(.23+.05*sin(t*2.8+side)));
    }
    for(const [a,b,c,d] of data.slice(0,74)){
      const y=frac(b-t*(.021+.049*d)-p*.23),x=w*a+cos(t*.75+b*60)*13-mx*d*38;
      const intensity=(.55+.4*sin(t*2+c*62))*lights*sin(y*PI)*(.45+d);
      glow(x,h*y,c> .84?c*12:2+4*c,'255,176,80',intensity*.75);
      glow(x,h*y,1+c*2,'255,242,173',intensity);
      if(fireflies>.01){
        const X=x+sin(t*.92+c*52)*27,Y=(.55+.43*b)*h+cos(t*1.2+a*12)*24;
        const v=fireflies*pow(.5+.5*cos(t*(1.6+c)+d*54),3);
        glow(X,Y,10+d*14,'192,255,78',v*.56);glow(X,Y,2+3*c,'252,255,147',v);
      }
    }
    const amount=pulse(.57,.66,.84,.94,p);
    if(amount>0){
      g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
      // The burst is evaluated analytically, including launch, drag and gravity.
      for(let i=0;i<3;i++){
        const phase=frac(t/4.8+i/3)*4.8-.85;
        if(phase>1.94)continue;
        bloom(w*[.28,.73,.56][i],h*[.33,.27,.37][i],unit*[.095,.127,.089][i],phase,['255,162,86','255,122,179','148,212,255'][i],['#ffcb87','#ff99bb','#b6daff'][i],amount*(1-.58*pulse(.66,.72,.77,.83,p)));
      }
      g.restore();
    }
    stars(fade(p,.82,.96));
  }
  function winter(){
    const night=fade(p,.79,.955);
    if(night>.001){
      for(let j=0;j<2;j++){
        const strip=g.createLinearGradient(0,0,0,h*.42);
        strip.addColorStop(0,'#82d9ff00');strip.addColorStop(.76,j?'#a08aff3d':'#57ffd46b');strip.addColorStop(1,'#53f7dd00');
        g.fillStyle=strip;
        for(let x=0;x<w;x+=4){
          const u=x/w,v=.23+.11*sin(u*6+t*.54+j*.7)+.06*cos(u*14-t*.38);
          g.globalAlpha=night*(.32+.22*cos(x*.15+sin(u*17+t)*2)+.18*sin(u*78+t));
          g.fillRect(x,h*(v-.28),4.3,h*(.31+.05*cos(x*.28)));
        }
      }
      stars(night);
    }
    const travel=pulse(.24,.4,.54,.74,p), window=pulse(.1,.19,.29,.4,p);
    glow(screenX(.395),screenY(.425),h*.146,'255,204,94',.48*(1-fade(p,.015,.08))*(.93+.07*cos(t*3)));
    for(const [a,b,c,d] of data){
      const z=.16+.84*c**3, fall=.03+.13*z;
      const Y=frac(b+t*fall+sin(t*.69+d*43)*.008-p*z*.22);
      const X=frac(a+t*.009+sin(t*(.54+d*.6)+b*22)*.034*z-p*(.15+travel*1.84)*z);
      const x=X*(w+38)-19-mx*z*19, y=Y*(h+30)-15-my*z*13;
      const alpha=(.54+.4*d)*(1-.62*night)*(1-window*fade(X,.41,.57))*(.88+.12*cos(t*2+b*21));
      if(travel>.02)stroke(x,y,x+(3+speed*25)*travel*z,y-1,'#e7f3ff',z*1.3,alpha*.62*travel);
      glow(x,y,(1+z*5)*(c>.966?2:1),'246,252,255',alpha*(c>.966?.66:1));
      if(c>.97)glow(x,y,27,'195,230,255',alpha*.19);
    }
  }
  function rain(strength,city){
    if(strength<.005)return;
    const slope=city?-.09:-.24;
    for(const [a,b,c,d] of data){
      const q=b+t*(.47+1.04*c), v=frac(q),x=frac(a+slope*q)*(w+50)-25,y=v*(h+85)-40;
      const len=(9+c**3*41)*(1+.3*speed);
      stroke(x,y,x-len*slope,y-len,city?(a>.5?'#ffabe5':'#9cf5ff'):'#effaff',.55+d*.9,(.12+.34*c)*strength);
      if(city && c>.81 && p<.34){
        const cycle=frac(t*(1+d)+a*57),Y=h*(.82+.18*b);
        g.strokeStyle=a>.5?'#ff98d9':'#78f6ff'; g.lineWidth=1;
        g.globalAlpha=(1-cycle)*.52*strength;g.beginPath();g.ellipse(w*(.25+.5*a),Y,(5+d*19)*cycle,cycle*4,0,0,tau);g.stroke();
      }
    }
    g.globalCompositeOperation='source-over';
    for(const [a,b,c,d] of data.slice(0,city?47:31)){
      if(a>.25 && a<.75 && b>.3)continue;
      const q=frac(t*(.062+.072*d)+c*4),y=h*(.025+.96*b)+q**6*180;
      const x=w*a+sin(q*9+c*38)*q**2*2, r=1.3+6*d**3, alpha=strength*pulse(0,.1,.8,1,q);
      if(alpha<.02)continue;
      g.save();g.beginPath();g.ellipse(x,y,r,r*(1.15+.66*q**3),0,0,tau);g.clip();
      const rx=scene.width/w,ry=scene.height/h;
      g.globalAlpha=alpha*.78;
      g.drawImage(scene,(x-4*r)*rx,(y-4*r)*ry,6*r*rx,6*r*ry,x-r,y-r*2,2*r,4*r);
      const rim=g.createLinearGradient(x,y-r,x,y+1.3*r);rim.addColorStop(0,'#001128aa');rim.addColorStop(.53,'#d6f6ff14');rim.addColorStop(1,'#edffffc9');
      g.fillStyle=rim;g.fillRect(x-r,y-r*2,r*2,r*4);g.restore();
      glow(x-r*.35,y-r*.62,r*.42,'222,248,255',alpha*.95);
    }
    g.globalCompositeOperation='lighter';
  }
  function coast(){
    const storm=pulse(.56,.69,.79,.91,p);
    rain(storm,false);
    const sun=(1-storm)*(.92+.08*cos(t*.75));
    const x=w*(.77-.52*p)-mx*34, y=h*(.078+.38*p**4)-my*26;
    glow(x,y,unit*.34,'255,216,135',.33*sun);
    for(const [i,r] of [[.27,17],[.32,5],[.52,31],[.77,15],[.83,57]]){
      glow(x+(w-2*x)*i,y+(h-2*y)*i,r,'146,234,255',sun*.135);
    }
    for(const [a,b,c,d] of data.slice(0,136)){
      const v=pow(.5+.5*sin(t*(1.6+3*c)+d*121),8)*sun;
      if(v<.02)continue;
      const side=1-fade(p,.04,.13),left=pulse(.32,.47,.54,.62,p),end=fade(p,.81,.94);
      const u=.69*side+.08*end+a*(.95-.69*side-.51*left-.1*end);
      const X=screenX(u),Y=screenY(.501+.112*side+.18*left+.245*end+b*(.068+.063*end))+sin(t*.95+a*12)*3;
      if(X < -8 || X>w+8)continue;
      const figure=pulse(.15,.21,.28,.36,p)*(1-fade(Math.abs(u-.53),.1,.17)) + end*(1-fade(Math.abs(u-.38),.03,.06));
      const alpha=v*(1-pulse(.55,.61,.86,.94,p))*(.35+c*.62)*(1-figure);
      stroke(X,Y,X+(1+d*8),Y,'#fffce5',1.2,alpha);
      if(b>.84)glint(X,Y,3+5*d,alpha);
    }
  }
  function city(){
    const dark=1-fade(p,.72,.94), cross=pulse(.35,.52,.76,.91,p);
    rain(1-fade(p,.34,.72),true);
    for(let i=0;i<2;i++){
      const col=i?'255,18,154':'0,215,255';
      const x=w*(i?.83:.17)-mx*27,y=h*(.24+i*.27+.043*cos(.74*t+i));
      const k=dark*(.84+.16*sin(t*(i+2)+5*i));
      glow(x,y,unit*.31,col,.19*k);glow(x,y,w*.24,col,.24*k,.032);
    }
    if(cross>.01)for(const [a,b,c,d] of data.slice(0,32)){
      const q=frac(t*(.22+.23*b)+c),u=q**2.1-0.025,side=d<.5?-1:1;
      const X=w*(.5+side*u*.72),Y=h*(.52+(a-.28)*u*.85);
      const strength=cross*pulse(.2,.42,.94,1,q);
      stroke(X,Y,X-side*w*.092*u,Y-h*(a-.28)*u*.109,d>.5?'#7bfaff':'#ff64be',1.26,strength*.73);
      glow(X,Y,8,d>.5?'66,224,255':'255,80,191',strength*.72);
    }
    glow(w*.27,h*.32,unit*.33,'255,179,118',.39*(1-dark));
  }
  const render={matsuri:festival,snowtrain:winter,seaside:coast,neon:city}[id];
  function paint(clock,progress,x,y,velocity){
    t=clock;p=progress;mx=x;my=y;speed=velocity;
    g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
    render();
  }
  return {resize,paint};
}
