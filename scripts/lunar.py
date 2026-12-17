"""Rebuild the geocentric samples. Requires scipy, skyfield, skyfield-data (DE421)."""
import json
from datetime import datetime, timezone
import numpy as np
from numpy import sin, cos, sqrt, pi, cross
from numpy.linalg import norm
from scipy.integrate import solve_ivp
from scipy.interpolate import CubicSpline, CubicHermiteSpline, PchipInterpolator
from scipy.optimize import brentq, root
from skyfield.api import load, load_file
from skyfield_data import get_skyfield_data_path

E, M, S = 398600.4418, 4902.8, 132712440018.
R, L = 6371., 1737.4
Z = np.array([0.,0.,1.])
def unit(x): return x/norm(x)
def rotate(v,n,a): return v*cos(a)+cross(n,v)*sin(a)+n*(v@n)*(1-cos(a))
def loc(lat,lon):
    a,b=np.radians([lat,lon])
    return np.array([cos(a)*cos(b),cos(a)*sin(b),sin(a)])
def grid(a,b,step): return np.linspace(a,b,int(np.ceil((b-a)/step))+1)
def smooth(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)

ts=load.timescale()
ephem=load_file(get_skyfield_data_path()+'/de421.bsp')
def bodies(iso,duration):
    global moon,sun,earth
    d=datetime.fromisoformat(iso).replace(tzinfo=timezone.utc)
    times=grid(-3600,duration+7200,1800)
    epochs=ts.utc(d.year,d.month,d.day,d.hour,d.minute,times)
    moon,sun=[CubicSpline(times,(ephem[name]-ephem['earth']).at(epochs).position.km.T) for name in ('moon','sun')]
    # Greenwich meridian in the same inertial reference frame as DE421.
    t=ts.from_datetime(d)
    earth=lambda sec,lat,lon:t.M.T@loc(lat,lon+15*t.gast+sec*360/86164.0905)

def lambert(p,q,dt,normal):
    # Universal-variable two-body seed for the multi-body boundary value problem.
    r,s=norm(p),norm(q)
    A=np.sign(cross(p,q)@normal)*sqrt(r*s+p@q)
    def tof(z,output=False):
        a=sqrt(z)
        C=(1-cos(a))/z
        B=(a-sin(a))/a**3
        y=r+s+A*(z*B-1)/sqrt(C)
        if output: return (q-(1-y/r)*p)/(A*sqrt(y/E))
        return (y/C)**1.5*B+A*sqrt(y)-sqrt(E)*dt
    return tof(brentq(tof,.001,39),True)

def propagate(t0,t1,p,v):
    def acc(t,Y):
        r=Y[:3]
        a=-E*r/(r@r)**1.5
        for mu,b in ((M,moon(t)),(S,sun(t))):
            x=b-r
            a+=mu*(x/(x@x)**1.5-b/(b@b)**1.5)
        return np.r_[Y[3:],a]
    return solve_ivp(acc,(t0,t1),np.r_[p,v],rtol=3e-10,atol=1e-10,method='DOP853',dense_output=True).sol

def transfer(t0,tf,p,rp,normal,polar=False):
    # Shoot from Earth and from lunar periapsis, enforcing continuous velocity
    # and position at midcourse. Negative time gives the Earth return solution.
    dt=abs(tf-t0)
    s=np.sign(tf-t0)
    q=moon(tf)
    v=lambert(p,q,dt,normal)*s
    mid=t0+(tf-t0)*.62
    # Estimate incoming excess velocity in the moving lunar frame.
    f=solve_ivp(lambda t,y: np.r_[y[3:],-E*y[:3]/norm(y[:3])**3],(t0,tf),np.r_[p,v],rtol=1e-10,atol=1e-11)
    u=(f.y[3:,-1]-moon(tf,1))*s
    incoming=unit(u)
    axis=unit(cross(q,moon(tf,1)))
    if polar: axis=unit(cross(incoming,Z))
    side=unit(cross(-axis*s,incoming))
    e=1+rp*(u@u)/M
    phi=np.arccos(1/e)
    X=incoming*cos(phi)-side*sin(phi)
    Y=incoming*sin(phi)+side*cos(phi)
    def arcs(x):
        B=rotate(Y,X,x[4])
        P=rotate(X,unit(cross(X,B)),x[3])
        W=rotate(B,unit(cross(X,B)),x[3])
        return (propagate(t0,mid,p,v+x[:3]),propagate(tf,mid,q+rp*P,moon(tf,1)+s*W*x[5]))
    def objective(x):
        a,b=arcs(x)
        return (a(mid)-b(mid))/np.array([1e5]*3+[1.]*3)
    sol=root(objective,[0,0,0,0,0,sqrt(u@u+2*M/rp)],tol=1e-9)
    assert norm(sol.fun)<1e-6,sol
    a,b=arcs(sol.x)
    v=a(t0)[3:]
    print('transfer',t0,tf,'v',round(norm(v),4),'fpa',round(np.degrees(np.arcsin(unit(p)@unit(v))),2),'dv Moon',round(norm(b(tf)[3:]-moon(tf,1)),4),flush=True)
    return lambda t:(a if s*(t-mid)<=0 else b)(t)

def kepler(t,rp,ra,mu):
    a=(rp+ra)/2
    e=1-rp/a
    m=(sqrt(mu/a**3)*t+pi)%(2*pi)-pi
    b=m+np.sign(m)*.65*e
    for _ in range(10): b-=(b-e*sin(b)-m)/(1-e*cos(b))
    return np.arctan2(sqrt(1-e*e)*sin(b),cos(b)-e),a*(1-e*cos(b))

def angle(p,q,n): return np.arctan2(cross(p,q)@n,p@q)
def period(r,mu): return 2*pi*sqrt(r**3/mu)
def blend(p,q,f):
    x=unit(p)
    n=unit(cross(x,q))
    return rotate(x,n,angle(x,q,n)*f)
def parking(start,ins,burn,dep,state,low,sat):
    # Derive the parking orbit backwards from the departure plane, and
    # interpolate the powered segment in angle/radius, matching both velocities.
    p,v=state[:3],state[3:]
    n=unit(cross(p,v))
    w=sqrt(E/(R+low)**3)
    w1=norm(cross(p,v))/norm(p)**2
    a=-(burn-ins)*w-(dep-burn)*(w*.56+w1*.44)
    end=rotate(unit(p),n,a)
    print('parking',ins,round(np.degrees(angle(start,end,n)),2),'plane residual',round(start@n,3),flush=True)
    burnArc=CubicHermiteSpline([burn,dep],[[a+w*(burn-ins),R+low],[0,norm(p)]],[[w,0],[w1,unit(p)@v]])
    ang=angle(start,end,n)
    # The first seconds are radial. Join the gravity turn to orbital speed.
    phase=CubicHermiteSpline([0,15,162,ins],[0,0,.026,ang],[0,0,.00048,w])
    if sat:
        # SP-4029 ascent tables. Derivatives use the inertial speed and
        # flight-path angle. The Apollo 13 profile uses its own staging times.
        first,second=(162.3,549) if ins<720 else (164.3,593.5)
        if ins==704.67:first,second=161.2,550.1
        heights=[0,.08,13.57,66.73,low-4,low]
        times=[0,8,83,first,second,ins]
        height=CubicHermiteSpline(times,heights,[0,.02,.245,.90,.069,0])
        phase=CubicHermiteSpline([0,15,83,first,second,ins],
              [0,0,.0056,.025,ang-(ins-second)*.001113,ang],
              [0,0,.000113,.000407,.001052,w])
    else:
        height=PchipInterpolator([0,8,140,360,ins],[0,.08,48,153,low])
    def at(t):
        if t<ins:
            # Gradually steer into the injection plane before parking.
            f=max(phase(t)/ang,0)
            q=rotate(end,n,ang*(f-1))
            return unit(q+(start-rotate(end,n,-ang))*(1-smooth(f)))*(R+height(t))
        if t<burn: return rotate(unit(p),n,a+(t-ins)*w)*(R+low)
        theta,r=burnArc(t)
        return rotate(unit(p),n,theta)*r
    return at

def aim(tf,t0,start,r,fpa):
    # Choose departure argument for the specified flight time and burn.
    q=moon(tf)
    n=unit(cross(start,q))
    if n[2]<0:n=-n
    def initial(a): return rotate(unit(q),n,-a)*r
    def residual(a):
        p=initial(a)
        return unit(p)@unit(lambert(p,q,tf-t0,n))-sin(np.radians(fpa))
    a=brentq(residual,1.8,4.2)
    return initial(a),n

def other(idx,start,tf,low):
    w=sqrt(E/(R+low)**3)
    dur=178
    t0=1600
    for _ in range(5):
        p,n=aim(tf,t0,start,R+low+45,4.)
        t0=540+dur+((angle(start,p,n)-.33-1.18*w*dur)%(2*pi))/w
    return t0-dur,t0,p,n

def raised(start,dep,state):
    # Ellipses joined at perigee. Durations span integer anomalistic periods.
    p,v=state[:3],state[3:]
    n=unit(cross(p,v))
    ins=970
    turns=[0,1,1,2,2,2,2,2,2,2,2,3,3,4,4,4,4]
    ap=[36500,41762,41603,71351,127600]
    times=np.cumsum([0]+[period(R+(ap[j]+230)/2,E) for j in turns])
    times=times*(dep-ins)/times[-1]+ins
    print('ellipses',times/86400,flush=True)
    h=PchipInterpolator([0,8,140,360,ins],[0,.08,50,154,230])
    def at(t):
        if t<ins:
            return blend(start,p,(max(0,t-15)/(ins-15))**2.25)*(R+h(t))
        j=min(len(turns)-1,np.searchsorted(times,t,side='right')-1)
        a,r=kepler((t-times[j])*period(R+(ap[turns[j]]+230)/2,E)/(times[j+1]-times[j]),R+230,R+ap[turns[j]],E)
        return rotate(unit(p),n,a)*r
    return at

def surface(t,lat,lon):
    x=-unit(moon(t))
    n=unit(cross(moon(t),moon(t,1)))
    a,b,c=loc(lat,lon)
    return x*a+cross(n,x)*b+n*c

def lunar_arc(idx,tf,approach,end,back):
    p=unit(approach(tf)[:3]-moon(tf))
    n=unit(cross(p,approach(tf)[3:]-moon(tf,1)))
    land,lat,lon={10:(369939.9,.674,23.473),13:(end,38.24,-35),21:(end,44.12,-19.51),26:(end,-69.37,32.35),31:(376949.3,26.13222,3.63386)}[idx]
    rise=617843.2 if idx==31 else 447720.79
    tei=805796 if idx==31 else 487498
    if back:
        dest=unit(back(tei)[:3]-moon(tei))
        normal=unit(cross(dest,back(tei)[3:]-moon(tei,1)))
    # Fit the nearest whole number of revolutions to historical manoeuvres.
    def arc(t0,t1,x,y,pole,altitude,ra,turns):
        phase=angle(x,y,pole)
        inclination=np.arcsin(np.clip(y@pole,-1,1))
        dt=t1-t0
        total=(turns+phase/(2*pi))*period(L+(altitude+ra)/2,M)
        def at(t):
            f=(t-t0)/dt
            a,r=kepler(f*total,L+altitude,L+ra,M)
            u=rotate(x,pole,a)
            return rotate(u,unit(cross(rotate(x,pole,phase),pole)),inclination*smooth(f))*r
        return at
    def count(dt,h):return round(dt/period(L+h,M))
    if idx==26:
        # Successive reductions of the apolune following lunar capture.
        heights=[18074,4313,1437,177,100]
        durations=[1.06,2.9,5.15,1.9]
        intervals=[]
        t0=tf
        for high,days in zip(heights,durations):
            dt=period(L+(high+110)/2,M)*round(days*86400/period(L+(high+110)/2,M))
            intervals.append((t0,t0+dt,high))
            t0+=dt
    elif idx in (10,31):
        intervals=[(tf,tf+2*period(L+212,M),314)]
    else: intervals=[]
    t0=intervals[-1][1] if intervals else tf
    on=surface(land,lat,lon)
    # Allow for velocity loss on approach, reaching zero lateral speed at touchdown.
    brake=754.89 if idx==10 else 739.9 if idx==31 else 850
    arrive=arc(t0,land-brake/2,p,on,n,110,110,count(land-t0,110))
    descent=PchipInterpolator([0,30,120,brake,4166 if idx in (10,31) else 1700],
                             [0,.06,1.5,10.74 if idx==31 else 15.2,110])
    if back: leave=arc(rise,tei,surface(rise,lat,lon),dest,normal,110,110,count(tei-rise,110))
    def at(t):
        for a,b,high in intervals:
            if t<=b:
                f,r=kepler(t-a,L+110,L+high,M)
                return moon(t)+rotate(p,n,f)*r
        if t<land:
            # Gradually arrest horizontal motion on final descent.
            remaining=land-t
            tau=t if remaining>=brake else land-brake/2-remaining**2/(2*brake)
            x=arrive(tau)
            alt=descent(min(remaining,descent.x[-1]))
            return moon(t)+unit(x)*(L+alt)
        if t<=rise or not back:return moon(t)+surface(t,lat,lon)*L
        return moon(t)+unit(leave(rise+(t-rise)*smooth((t-rise)/750)))*(L+110*smooth((t-rise)/1300))
    return at

def sample(f,times):
    return [[round(float(t),3),*[round(float(x),3) for x in f(t)[:3]]] for t in times]

def generate(idx):
    iso,site,tf,end,low={
        31:('1971-07-26T13:34',(28.61,-80.60),282906,1062713,172.64),
        10:('1969-07-16T13:32',(28.61,-80.60),273169,703115,191),
        11:('1970-04-11T19:13',(28.61,-80.60),277680,514481,183),
        13:('1970-11-10T14:44',(45.92,63.34),420000,565380,200),
        21:('2013-12-01T17:30',(28.25,102.03),403860,1107660,200),
        26:('2023-07-14T09:05',(13.72,80.23),1909500,3468420,230)
    }[idx]
    bodies(iso,end)
    start=earth(0,*site)
    back=None
    ins=540
    normal=Z
    print(idx,flush=True)
    if idx==10:
        ins,burn,dep=709.33,9856.2,10213.03
        p=earth(dep,9.98,-164.84)*(R+334.5)
    elif idx==31:
        ins,burn,dep=704.67,10202.9,10563.61
        # Seed angle compensates for the subsequent three-body correction (7.43 deg at TLI).
        p,normal=aim(tf,dep,start,R+173.679*1.852,8.10)
    elif idx==11:
        ins,burn,dep=759.83,9346.3,9707.15
        p=earth(dep,-8.92,167.21)*(R+337.9)
    elif idx==26:
        ins,burn,dep=970,1503100,1503600
        p,normal=aim(tf,dep,start,R+230,0)
    else:burn,dep,p,normal=other(idx,start,tf,low)
    approach=transfer(dep,tf,p,L+(254 if idx==11 else 110),normal,idx==26)
    # NASA timestamps the TLI state ten seconds after S-IVB cutoff.
    cutoff=dep-10 if idx in (10,11,31) else dep
    if cutoff<dep:
        drift=propagate(dep,cutoff,*np.split(approach(dep),2))
    if idx==26:
        park=raised(start,dep,approach(dep))
        times=np.r_[grid(0,ins,6)[:-1],grid(ins,dep,90)]
    else:
        park=parking(start,ins,burn,cutoff,drift(cutoff) if cutoff<dep else approach(dep),low,idx in (10,11,31))
        times=np.r_[grid(0,ins,4)[:-1],grid(ins,dep,24)]
    times=np.r_[times[:-1],grid(dep,dep+5000,44)[:-1],grid(dep+5000,tf-16000,600)[:-1],grid(tf-16000,tf,80)]
    if idx in (10,11,31):
        if idx==10: entry,coords,sea,ret=702185.7,(-3.17,171.99),(13.31,-169.15),487498
        elif idx==31: entry,coords,sea,ret=1061934.7,(10.,-171.),(26.13,-158.13),805796
        else: entry,coords,sea,ret=513645.7,(-28.23,173.44),(-21.63,-165.36),286190
        dest=earth(entry,*coords)*(R+122)
        if idx!=11:
            back=transfer(entry,ret,dest,L+110,-Z)
        else:
            # Coast through perilune, then target entry from the PC+2 burn.
            flyby=propagate(tf,ret,*np.split(approach(tf),2))
            x=flyby(ret)[:3]
            v=-lambert(dest,x,entry-ret,-Z)
            def residual(dv):return (propagate(entry,ret,dest,v+dv)(ret)[:3]-x)/1e5
            sol=root(residual,np.zeros(3),tol=1e-8)
            assert norm(sol.fun)<1e-6
            back=propagate(entry,ret,dest,v+sol.x)
            print('PC+2',norm(back(ret)[3:]-flyby(ret)[3:]),flush=True)
        times=np.r_[times,grid(tf,ret,54)[1:],grid(ret,ret+12000,80)[1:],grid(ret+12000,entry-6600,540)[1:],grid(entry-6600,entry,42)[1:],grid(entry,end,12)[1:]]
        splash=earth(end,*sea)
        descent=PchipInterpolator([0,80,170,305,end-entry],[122,61,44,12,0])
    else:
        ret=end
        times=np.r_[times,grid(tf,end,94)[1:]]
    if idx!=11: around=lunar_arc(idx,tf,approach,end,back)
    def path(t):
        if t<=cutoff:return park(t)
        if t<dep:return drift(t)[:3]
        if t<=tf:return approach(t)[:3]
        if t<=ret:return flyby(t)[:3] if idx==11 else around(t)
        if t<=entry:return back(t)[:3]
        f=(t-entry)/(end-entry)
        power=10.96*(end-entry)/(norm(dest)*np.arccos(unit(dest)@splash))
        return blend(dest,splash,1-(1-f)**power)*(R+descent(t-entry))
    if idx!=11:
        landing=369939.9 if idx==10 else 376949.3 if idx==31 else end
        times=np.r_[times,grid(landing-1000,landing,5)]
    times=np.unique(np.r_[times,burn,grid(dep-40,dep+40,2)])
    times=times[np.r_[True,np.diff(times)>0.001]]
    points=sample(path,times)
    pos=np.array(points)[:,1:]
    print('max speed',round(max(norm(np.diff(pos,axis=0),axis=1)/np.diff(times)),3),flush=True)
    cad=grid(0,end,3600)
    date=datetime.fromisoformat(iso).replace(tzinfo=timezone.utc)
    year=grid(-182.625*86400,182.625*86400,2*86400)
    epochs=ts.utc(date.year,date.month,date.day,date.hour,date.minute,year)
    annual=(ephem['earth']-ephem['sun']).at(epochs).position.km.T
    assert np.all(np.diff(times)>0)
    assert max(norm(np.diff(pos,axis=0),axis=1)/np.diff(times))<11.2
    assert np.min(norm(pos,axis=1))>R-.01
    assert np.min(norm(pos-moon(times),axis=1))>L-.01
    return dict(epoch=iso+'Z',annual=np.round(annual,1).tolist(),moon=sample(moon,cad),sun=sample(sun,cad),path=points,
                insertion=ins,burn=round(burn,2),cutoff=round(cutoff,2),dep=round(dep,2),capture=tf,ret=ret,end=end)

if __name__=='__main__':
    import sys
    for i in map(int,sys.argv[1:] or [10,11,13,21,26,31]):
        data=generate(i)
        with open(f'assets/lunar-{i}.js','w') as f:
            f.write(f'lunarData[{i}]='+json.dumps(data,separators=(',',':'))+';\n')
