/* Like Coffee. Plate order matches the three original cup illustrations.
   The same UV drawing runs in the browser and on the Blender print surfaces. */
function printCup(ctx, mark, design, columns = 30) {
 const W=ctx.canvas.width,H=ctx.canvas.height
 const ink=['#0e1428','#e4edf2','#0e1428'][design]
 ctx.fillStyle=ink
 ctx.fillRect(0,0,W,H)
 function heart(x,y,w,h){
   ctx.save()
   ctx.translate(x,y)
   ctx.scale(w/100,h/80)
   ctx.beginPath()
   ctx.moveTo(50,80)
   ctx.bezierCurveTo(45,64,0,45,0,22)
   ctx.bezierCurveTo(0,-5,35,-11,50,27)
   ctx.bezierCurveTo(65,-11,100,-5,100,22)
   ctx.bezierCurveTo(100,45,55,64,50,80)
   ctx.closePath()
   ctx.fillStyle='#ff9212'
   ctx.fill()
   ctx.restore()
 }
 // Lockups with the descriptor above, below, or with the short wordmark.
 const bounds = [[449,296,502,272],[448,280,505,268],[448,335,505,178]][design]
 const w = W*(design===2?.192:.195)
 const h = H*(design===2?.143:.218)
 for (const mid of [0,.5,1]){
   const x=mid*W
   ctx.drawImage(mark,...bounds,x-w/2,H*(design===2?.136:.133),w,h)
   if (design===2){
     const scale = 1 + (30-columns)/54
     heart(x-W*.167*scale,H*(.627-.223*scale),W*.334*scale,H*.446*scale)
     ctx.fillStyle='#ff4200'
     ctx.fillRect(x-W*.105,H*.925,W*.21,H*.101)
   }
 }
 if(design===2)return
 const step=W/columns
 const start=.438*H
 const rows=Math.max(2,Math.round(columns/3.75))
 const dy=(H-start)/rows
 for(let row=0;row<rows;row++){
   for(let j=0;j<columns;j++){
     const x=step*j,y=start+dy*row
     if((row+j)%2===0)heart(x+step*.059,y+dy*.038,step*.882,dy*.635)
     else{
       ctx.fillStyle='#ff4200'
       ctx.fillRect(x+step*.21,y+dy*.014,step*.58,dy*.88)
     }
   }
 }
}
if(typeof module!=='undefined')module.exports=printCup
