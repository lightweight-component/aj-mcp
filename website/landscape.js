// Paint on a small integer grid so the scenery stays crisp at any viewport size.
function paint(dark) {
  let ctx
  const ink = '#132e39', mint = '#54f9ac', white = '#fffdeb'
  function rect(x,y,w,h,c) {
    ctx.fillStyle=c
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  const letters={
    A:[62,127,99,99,127,127,99,99],
    J:[31,31,6,6,102,102,126,60],
    '-':[0,0,0,62,62,0,0,0],
    M:[99,119,127,127,107,99,99,99],
    C:[62,127,99,96,96,99,127,62],
    P:[126,127,99,99,127,126,96,96]
  }
  // The wordmark and the scene share a stepped drop shadow.
  const word=document.querySelector('#word')
  ctx=word.getContext('2d')
  ctx.clearRect(0,0,53,10)
  for(const dy of [1,0]) Array.from('AJ-MCP').forEach((letter,i)=>{
    letters[letter].forEach((row,y)=>{
      for(let x=0;x<7;x++) if(row & (64>>x))
        rect(9*i+x+dy,y+dy,1,1,dy?(dark?'#177c71':'#6fcead'):(dark?'#edfff3':ink))
    })
  })
  const canvas=document.querySelector('#world')
  const mobile=matchMedia('(max-width:850px)').matches
  const scale=mobile?Math.min(3,Math.max(2,canvas.clientWidth/176)):Math.min(4.3,canvas.clientWidth/390)
  const w=canvas.width=Math.round(canvas.clientWidth/scale)
  const h=canvas.height=Math.round(canvas.clientHeight/scale)
  ctx=canvas.getContext('2d')
  let seed=701
  function rand(n) {
    seed=(seed*16807)%2147483647
    return Math.floor(seed*n/2147483647)
  }
  const sky=ctx.createLinearGradient(0,mobile?h-172:0,0,h)
  sky.addColorStop(0,dark?'#101936':'#bfeafa')
  sky.addColorStop(.78,dark?'#415486':'#f1ffe8')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,w,h)
  const base=h-(mobile?27:Math.round(h*.21))
  const center=Math.round(w*(mobile?.53:.756))
  const cloud=(x,y,s)=>{
    for(let i=0;i<8;i++){
      const a=rand(8)*s
      rect(x+i*s*4,y-a,8*s,a+2*s,dark?'#364676':'#fffff3')
    }
    rect(x-4*s,y+s,43*s,s,dark?'#273765':'#d7f3f6')
    rect(x+41*s,y+s,5*s,s,dark?'#364676':'#fffff3')
  }
  const top=mobile?h-144:0
  if(dark) for(let i=0;i<w/3;i++){
    const x=rand(w),y=top+rand(base-top)
    if(!mobile&&x<w*.53)continue
    rect(x,y,1,1,i%4?'#889eca':white)
  }
  cloud(center-80,top+25,1)
  cloud(center+30,top+26,2)
  cloud(center-107,base-51,1)
  if(!mobile)cloud(-27,14,1)
  const far=dark?['#424878','#313d68','#23506a','#153850']:['#9bdae1','#73bfcc','#5ebba9','#318c84']
  const start=mobile?0:Math.floor(w*.48)
  for(let j=0;j<4;j++){
    let noise=0
    for(let x=0;x<w;x+=2){
      noise=Math.min(5,Math.max(-5,noise+rand(3)-1))
      const level=Math.sin(x*.053+j*2)*10+Math.cos(x*.111+j)*4+noise
      const y=base-39+j*12+level+Math.max(0,start+22-x)*.62
      rect(x,y,2,h,far[j])
      if(j>1&&rand(3)===1)pine(x,y+3,rand(9)+5,far[j])
    }
  }
  function pine(x,y,size,color) {
    rect(x-1,y-size,2,size,color)
    for(let i=0;i<size*.9;i+=2){
      const r=Math.floor(i*.21*(1+(i%7)/8))
      rect(x-r,y-size+i,2*r+1,2,color)
    }
  }
  const river=base+(mobile?2:4)
  rect(0,river,w,h,dark?'#326389':'#69cfdc')
  for(let i=0;i<w;i++) rect(rand(w),river+rand(h-river),2+rand(10),1,dark?'#5797ae':'#c8f9ef')
  const forest=dark?['#102438','#153952','#1a5260']:['#185355','#217465','#349e71']
  for(let i=0;i<32;i++){
    const x=rand(w*.51+1)
    pine(x,h+5,rand(17)+8,forest[i%3])
  }
  for(let i=0;i<14;i++){
    const x=w-rand(Math.max(8,w-center-50))
    pine(x,base+5,rand(44)+23,forest[i%3])
  }
  for(const [x,size] of [[-58,34],[-50,24],[60,48],[73,69],[82,51]])pine(center+x,base+5,size,forest[0])
  function turf(x,y,len){
    const grass=dark?['#165953','#218575','#65cf89']:['#23865d','#62c955','#bbeb5b']
    for(let i=0;i<len;i+=3){
      const offset=rand(3)
      rect(x+i,y+offset,3,h,dark?'#1b2437':'#464453')
      rect(x+i,y+8+rand(6),3,rand(20),dark?'#2e344c':'#796059')
      rect(x+i,y+4,3,rand(9)+3,forest[0])
      rect(x+i,y+1,3,rand(5)+3,grass[0])
      rect(x+i,y,3,rand(3)+2,grass[1])
      rect(x+i,y-1,3,2,grass[2])
      if(rand(3))rect(x+i,y-rand(4),1,4,grass[1])
      if(rand(7)===2){
        rect(x+i,y-5,1,5,forest[1])
        rect(x+i-1,y-6,3,2,rand(2)?'#ffd34f':'#fff7ce')
      }
    }
  }
  turf(0,h-5,w)
  turf(center-54,base,w-center+55)
  turf(center+43,base-4,w-center)
  // Robot mascot, drawn from back to front.
  ctx.save()
  ctx.translate(center,base)
  const shade='#99c1c9',edge='#547989',orange='#ff8551'
  function box(x,y,a,b,c,r=2){
    rect(x+r,y,a-r*2,b,c)
    rect(x,y+r,a,b-r*2,c)
  }
  function shell(x,y,a,b,c=white){
    box(x,y,a,b,ink,3)
    box(x+2,y+2,a-4,b-4,shade,2)
    box(x+2,y+2,a-7,b-7,c,2)
  }
  box(-29,-2,58,4,forest[0])
  for(let x of [-16,4]){
    box(x,-13,12,11,ink)
    shell(x-3,-9,18,10)
  }
  shell(-19,-35,38,28)
  box(-13,-27,23,13,ink)
  rect(-10,-24,4,4,mint)
  rect(-4,-24,4,4,mint)
  rect(2,-24,4,4,edge)
  shell(16,-32,13,21)
  box(18,-15,10,7,ink)
  rect(20,-13,6,3,edge)
  shell(-32,-31,17,14)
  rect(-2,-89,4,16,ink)
  box(-5,-94,10,10,ink)
  box(-3,-92,6,6,mint,1)
  rect(-2,-91,2,2,white)
  for(let x of [-36,27]){
    box(x,-63,10,21,ink)
    rect(x+2,-60,6,15,edge)
    rect(x+3,-58,3,9,mint)
  }
  shell(-31,-77,63,45)
  box(-27,-69,52,31,edge,4)
  box(-27,-68,51,29,ink,4)
  rect(-23,-66,40,1,'#285062')
  for(let x of [-17,8]){
    box(x,-59,6,11,mint,1)
    rect(x,-59,5,2,'#bdffe1')
  }
  rect(-6,-48,2,2,mint)
  rect(2,-48,2,2,mint)
  rect(-4,-46,6,2,mint)
  rect(12,-74,6,2,shade)
  rect(20,-74,3,2,shade)
  // Coffee mug
  box(-55,-34,12,12,ink)
  rect(-52,-31,6,6,orange)
  rect(-51,-29,4,3,ink)
  box(-49,-38,22,20,ink)
  rect(-47,-36,18,13,orange)
  rect(-45,-23,14,3,'#dc5340')
  rect(-45,-34,3,9,'#ffcf81')
  rect(-39,-32,6,5,white)
  box(-40,-31,8,3,white,1)
  box(-34,-25,11,8,ink)
  rect(-32,-23,7,4,shade)
  for(const x of [-44,-37]){
    for(let i=0;i<6;i++)rect(x+Math.round(Math.sin(i*1.25)*1.7),-43-i*2,2,3,white)
  }
  for(const [x,y] of [[-51,-77],[46,-66],[21,-91]]){
    rect(x-3,y,7,1,dark?'#ffe194':'#13967c')
    rect(x,y-3,1,7,dark?'#ffe194':'#13967c')
  }
  ctx.restore()
  // Feature pictograms
  document.querySelectorAll('article canvas').forEach((icon,i)=>{
    ctx=icon.getContext('2d')
    ctx.clearRect(0,0,24,24)
    const line=dark?'#a5e5de':ink
    if(!i){
      box(14,9,9,9,line)
      rect(16,11,5,5,'#fbb763')
      rect(17,12,3,3,ink)
      box(2,7,16,14,line)
      rect(4,9,12,9,orange)
      rect(5,10,2,6,white)
      rect(1,21,19,2,line)
      for(const x of [6,11]){rect(x,1,2,3,edge);rect(x+1,3,2,3,edge)}
    }else if(i===1){
      for(let j=0;j<3;j++){
        box(2,2+j*7,20,7,line,1)
        rect(4,4+j*7,16,3,'#60d6b6')
        rect(6,4+j*7,3,3,white)
        rect(16,5+j*7,2,2,ink)
      }
    }else{
      box(1,3,22,18,line)
      rect(3,5,18,14,'#41618b')
      rect(3,5,18,3,'#93caff')
      rect(5,6,2,1,ink)
      for(let j=0;j<5;j++)rect(6+Math.min(j,4-j),11+j,2,1,white)
      rect(12,15,6,2,mint)
    }
  })
}
