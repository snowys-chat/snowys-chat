// Four-neighbor A* on a static collision grid. Paths never cut through corners.
export function makeNavigation(obstacles){
 const step=2,side=41,origin=-40,total=side*side;
 const open=new Uint8Array(total);
 const point=i=>[origin+(i%side)*step,origin+Math.floor(i/side)*step];
 for(let i=0;i<total;i++){const [x,z]=point(i);open[i]=!obstacles.some(o=>o.b<1.7&&o.b+o.h>0&&Math.abs(x-o.x)<o.w/2+.55&&Math.abs(z-o.z)<o.d/2+.55);}
 function nearest(x,z){let best=-1,d=Infinity;for(let i=0;i<total;i++)if(open[i]){const [px,pz]=point(i),n=(x-px)**2+(z-pz)**2;if(n<d){d=n;best=i;}}return best;}
 function path(x,z,tx,tz){const start=nearest(x,z),goal=nearest(tx,tz);if(start<0||goal<0||start===goal)return [];const cost=new Float32Array(total).fill(Infinity),prev=new Int32Array(total).fill(-1),closed=new Uint8Array(total);const queue=[start];cost[start]=0;const h=i=>Math.abs(i%side-goal%side)+Math.abs(Math.floor(i/side)-Math.floor(goal/side));while(queue.length){let k=0;for(let j=1;j<queue.length;j++)if(cost[queue[j]]+h(queue[j])<cost[queue[k]]+h(queue[k]))k=j;const current=queue.splice(k,1)[0];if(closed[current])continue;if(current===goal){const result=[];let n=goal;while(n!==start&&n>=0){result.push(point(n));n=prev[n];}return result.reverse();}closed[current]=1;const col=current%side;for(const n of [col>0?current-1:-1,col<side-1?current+1:-1,current-side,current+side]){if(n<0||n>=total||!open[n]||closed[n]||cost[n]<=cost[current]+1)continue;const [ax,az]=point(current),[bx,bz]=point(n);if(obstacles.some(o=>o.b<1.7&&o.b+o.h>0&&Math.abs((ax+bx)/2-o.x)<o.w/2+.55&&Math.abs((az+bz)/2-o.z)<o.d/2+.55))continue;cost[n]=cost[current]+1;prev[n]=current;queue.push(n);}}return [];}
 return {path};
}
