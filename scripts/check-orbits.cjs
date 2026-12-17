// Run with node scripts/check-orbits.cjs. No browser or package install needed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const R = 6371, L = 1737.4
const length = p => Math.hypot(...p)
const sub = (p, q) => p.map((x, i) => x - q[i])
const position = row => row.slice(1)
const nearest = (rows, t) => rows.reduce((a,b) => Math.abs(a[0]-t) < Math.abs(b[0]-t) ? a : b)
const near = (x, expected, tolerance) => assert(Math.abs(x-expected) < tolerance, x+' vs '+expected)

for (const id of [10,11,13,21,26,31]) {
  const file = fs.readFileSync(path.join(__dirname,'..','assets','lunar-'+id+'.js'),'utf8')
  const d = JSON.parse(file.trim().split('=')[1].slice(0,-1))
  const rows = d.path
  assert.equal(rows[0][0], 0)
  assert.equal(rows.at(-1)[0], d.end)
  near(length(position(rows[0])), R, .01)
  for (const row of d.moon) near(length(position(row)), 384400, 31000)
  for (const row of d.sun) near(length(position(row)), 149597871, 2700000)
  let j = 0, minAltitude = Infinity
  for (let i=1; i<rows.length; ++i) {
    const t = rows[i][0], dt = t-rows[i-1][0], p = position(rows[i])
    assert(dt>0 && length(p)>=R-.01)
    assert(length(sub(p, position(rows[i-1])))/dt < 11.2, 'Speed discontinuity at '+t)
    while (d.moon[j+1][0]<t) ++j
    const a=d.moon[j], b=d.moon[j+1]
    const moon=position(a).map((x,k)=>x+(b[k+1]-x)*(t-a[0])/(b[0]-a[0]))
    minAltitude=Math.min(minAltitude,length(sub(p,moon))-L)
  }
  // Hourly linear Moon samples have up to about 5 km of chord error.
  near(minAltitude, id===11?254:0, 7)
  if (id===10 || id===11 || id===31) {
    near(length(position(rows.at(-1))),R,.01)
    const injection = position(nearest(rows,d.dep))
    const vel=sub(position(nearest(rows,d.dep+2)),position(nearest(rows,d.dep-2))).map(x=>x/4)
    const angle=Math.asin(injection.reduce((n,x,k)=>n+x*vel[k],0)/length(vel)/length(injection))*180/Math.PI
    near(length(vel),10.833,.04)
    near(angle,id===31?7.43:id===10?7.37:7.635,.2)
    if (id===31) {
      near(d.cutoff-d.burn,350.71,.1)
      near(length(injection)-R,173.679*1.852,.1)
      near(length(position(nearest(rows,d.insertion)))-R,172.64,.1)
    }
    if (id===10) {
      near(d.cutoff-d.burn,346.83,.1)
      near(length(injection)-R,334.5,.1)
      near(length(position(nearest(rows,d.insertion)))-R,191,.1)
    }
  }
  console.log(id, rows.length, 'samples passed')
}
