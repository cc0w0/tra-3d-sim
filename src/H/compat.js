// 舊版 Safari 缺少 roundRect。此處涵蓋模型使用的單一半徑及四角半徑。
{
  const proto=globalThis.CanvasRenderingContext2D?.prototype;
  if(proto&&!proto.roundRect)Object.defineProperty(proto,'roundRect',{
    configurable:true,writable:true,
    value(x,y,w,h,r=0){
      const radii=Array.isArray(r)?r:[r];
      let [a,b=a,c=a,d=b]=radii;
      if(w<0){x+=w;w=-w;[a,b,c,d]=[b,a,d,c]}
      if(h<0){y+=h;h=-h;[a,b,c,d]=[d,c,b,a]}
      const f=Math.min(1,w/Math.max(a+b,c+d,1e-12),h/Math.max(a+d,b+c,1e-12));
      this.moveTo(x+a*f,y);
      this.arcTo(x+w,y,x+w,y+h,b*f);
      this.arcTo(x+w,y+h,x,y+h,c*f);
      this.arcTo(x,y+h,x,y,d*f);
      this.arcTo(x,y,x+w,y,a*f);
      this.closePath();
    }
  });
}
