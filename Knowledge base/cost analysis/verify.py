"""Independent re-derivation of every figure quoted in the cost doc."""
L=0.01; ok=True
def chk(label, got, want, tol=0.02):
    global ok
    good = abs(got-want)<=tol
    ok &= good
    print(f"{'OK ' if good else 'FAIL'} {label:56s} got {got:9.3f}  doc {want:9.3f}")

# capex
sens=3*1.80+6*0.32+4*0.09+2*0.14+6*0.03+2*0.11+1*0.26+1*0.38+1*0.45+1*0.18+1*0.40
eff =3*0.65+2*0.40+4*0.22
opt =2*6.00+1*25.00+2*0.55
chk("Config A (sensing+decision)", sens, 10.03)
chk("Effector subtotal", eff, 3.63)
chk("Config B (base)", sens+eff, 13.66)
chk("Config C (full)", sens+eff+opt, 51.76)
chk("Jatayu marginal", 2*0.11+0.18+0.20+0.12, 0.72)
chk("Jatayu % of Config B", (0.72/(sens+eff))*100, 5.3, 0.1)

# geometry
import math
rb=12/(2*math.pi); chk("equivalent base radius (km)", rb, 1.91, 0.01)
chk("chord between radars (km)", 2*rb*math.sin(math.radians(60)), 3.31, 0.01)

# opex
chk("AMC (8% of capex)", 0.08*(sens+eff), 1.09, 0.01)
chk("Total recurring", 0.08*(sens+eff)+0.25+0.15+0.30, 1.79, 0.01)

# development / programme
dev=12*18*L*2+2.00+3.00+0.60
chk("One-time development", dev, 9.92)
chk("Programme (dev + 30 x 0.72)", dev+30*0.72, 31.52)

# savings channels
C_JAM,C_NET,C_HK=0.05*L,2*L,40*L
def mix(m,c): return m[1]*C_JAM+m[2]*C_NET+m[3]*c
base_w0,base_w1=(10,12,6,12),(16,18,4,2)
chk("Base mix cost WITHOUT", mix(base_w0,C_HK), 4.93)
chk("Base mix cost WITH",    mix(base_w1,C_HK), 0.89)
chk("Base effector saving",  mix(base_w0,C_HK)-mix(base_w1,C_HK), 4.04)
chk("Base total saving", 4.04+0.60+1.44+0.36, 6.44)
chk("Conservative total",0.22+0.20+0.48+0.12, 1.02)
chk("High-threat total",12.07+2.60+3.84+0.60, 19.11)

# payback
J,JO=0.72,0.25
for nm,s,want in (("Conservative",1.02,11.2),("Base",6.44,1.4),("High-threat",19.11,0.5)):
    chk(f"site payback months [{nm}]", J/(s-JO)*12, want, 0.15)
for nm,s,want in (("Conservative",1.02,16.4),("Base",6.44,2.0),("High-threat",19.11,0.7)):
    chk(f"programme payback months [{nm}]", (dev+30*0.72)/(30*(s-JO))*12, want, 0.15)

# full-system payback
for nm,s,want in (("Base",6.44,2.94),("High-threat",19.11,0.79)):
    chk(f"full-suite payback yrs [{nm}]", 13.66/(s-1.79), want, 0.02)

# stress
chk("stress floor payback yrs", J/((40*L-0.05*L)-JO), 4.82, 0.05)
chk("pessimistic payback months", J/(2*(40*L-0.05*L)-JO)*12, 15.7, 0.2)
chk("low case payback months", J/((3*(40*L-0.05*L)+0.48)-JO)*12, 6.0, 0.2)

# break-even
chk("break-even Rs Cr/yr", J+JO, 0.97)
chk("break-even blended hard-kills", (J+JO)/(40*L-0.05*L), 2.4, 0.05)
chk("break-even VSHORAD engagements", (J+JO)/(120*L-0.05*L), 0.8, 0.05)

# sensitivity
for chk_cost,want_s,want_t,want_p in ((5*L,0.54,2.94,3.2),(40*L,4.04,6.44,1.4),(120*L,12.04,14.44,0.6)):
    s=mix(base_w0,chk_cost)-mix(base_w1,chk_cost)
    t=s+0.60+1.44+0.36
    chk(f"sens saving @ Rs {chk_cost/L:.0f}L", s, want_s)
    chk(f"sens total  @ Rs {chk_cost/L:.0f}L", t, want_t)
    chk(f"sens payback mo @ Rs {chk_cost/L:.0f}L", J/(t-JO)*12, want_p, 0.15)

# 10-yr NPV + fleet
r=0.08
npv=-J+sum((6.44-JO)/(1+r)**t for t in range(1,11)); chk("NPV retrofit 10yr", npv, 40.82, 0.05)
npv2=-13.66+sum((6.44-1.79)/(1+r)**t for t in range(1,11)); chk("NPV full suite 10yr", npv2, 17.54, 0.05)
ann=30*(6.44-JO); chk("fleet annual saving", ann, 185.61, 0.1)
chk("fleet 10yr undiscounted", ann*10, 1857, 2)
chk("fleet 10yr NPV", -31.52+sum(ann/(1+r)**t for t in range(1,11)), 1215, 2)
chk("59x return ratio", ann*10/(dev+30*0.72), 59, 0.5)

# context
chk("programme as % of Rs 52000 Cr", (dev+30*0.72)/52000*100, 0.06, 0.005)
chk("programme in Su-30MKI units", (dev+30*0.72)/590, 0.05, 0.005)
chk("Config B inside Motilal band 8-15", 1.0 if 8<=sens+eff<=15 else 0.0, 1.0)

print("\n"+("ALL FIGURES VERIFIED" if ok else "*** MISMATCH FOUND ***"))
