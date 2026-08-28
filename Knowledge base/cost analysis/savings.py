"""JATAYU savings + payback model. Three scenarios, full sensitivity."""
L = 0.01  # 1 lakh = 0.01 crore

# ---------------- per-engagement effector cost (Rs Cr) ----------------
C_MON  = 0.0
C_JAM  = 0.05*L          # Rs 5,000 marginal: power, duty cycle, wear
C_NET  = 2.0*L           # Rs 2 lakh: interceptor / net round, partly recoverable
C_HK_LO = 5.0*L          # micro-missile salvo (Bhargavastra-class)
C_HK_MD = 40.0*L         # blended gun + micro-missile + occasional VSHORAD
C_HK_HI = 120.0*L        # VSHORAD missile engagement

SCEN = {
 # name: (tracks/yr, mix_without, mix_with, hardkill_unit_cost)
 "Conservative": (20, dict(mon=6, jam=6, net=3, hk=5),
                      dict(mon=9, jam=8, net=2, hk=1), C_HK_LO),
 "Base":         (40, dict(mon=10, jam=12, net=6, hk=12),
                      dict(mon=16, jam=18, net=4, hk=2), C_HK_MD),
 "High-threat":  (90, dict(mon=15, jam=25, net=15, hk=35),
                      dict(mon=32, jam=42, net=11, hk=5), C_HK_MD),
}

def mix_cost(m, c_hk):
    return m['mon']*C_MON + m['jam']*C_JAM + m['net']*C_NET + m['hk']*c_hk

print("="*78)
print("CHANNEL 1 — EFFECTOR RIGHT-SIZING")
print("="*78)
eff_sav = {}
for name,(n, w0, w1, chk) in SCEN.items():
    assert sum(w0.values())==n and sum(w1.values())==n, name
    c0, c1 = mix_cost(w0,chk), mix_cost(w1,chk)
    eff_sav[name] = c0-c1
    print(f"{name:14s} {n:3d} tracks/yr | without Rs {c0:6.2f} Cr | with Rs {c1:6.2f} Cr "
          f"| SAVED Rs {c0-c1:6.2f} Cr/yr  ({(c0-c1)/c0*100:.0f}% cut)")

print()
print("="*78)
print("CHANNEL 2 — EXPECTED ASSET LOSS AVOIDED (probabilistic)")
print("="*78)
# expected value of a damaged high-value asset at an IAF station
ASSET_EV = 200.0    # Rs Cr, blended: aircraft / fuel farm / radar head / munitions
P = {"Conservative":(0.002,0.0010), "Base":(0.005,0.0020), "High-threat":(0.020,0.0070)}
asset_sav = {}
for name,(p0,p1) in P.items():
    s = (p0-p1)*ASSET_EV
    asset_sav[name] = s
    print(f"{name:14s} P(success) {p0*100:.1f}% -> {p1*100:.2f}%  x Rs {ASSET_EV:.0f} Cr "
          f"= Rs {s:5.2f} Cr/yr")

print()
print("="*78)
print("CHANNEL 3 — OPERATIONAL DOWNTIME AVOIDED")
print("="*78)
# precautionary shutdowns triggered by unclassified contacts
FLY_HR = 6.0*L        # Rs 6 lakh per fighter flying hour (fuel+maint+depreciation)
SORTIE_HRS_LOST = 5.0 # flying hours lost per 4 h precautionary stand-down
READINESS_MULT = 1.6  # readiness/re-planning overhead multiplier
SHUT = {"Conservative":1, "Base":3, "High-threat":8}
down_sav = {}
for name,k in SHUT.items():
    s = k*SORTIE_HRS_LOST*FLY_HR*READINESS_MULT
    down_sav[name] = s
    print(f"{name:14s} {k} avoided stand-downs x {SORTIE_HRS_LOST} fly-hrs "
          f"x Rs {FLY_HR/L:.0f} L x {READINESS_MULT} = Rs {s:.2f} Cr/yr")

print()
print("="*78)
print("CHANNEL 4 — OPERATOR TASK-SATURATION RELIEF")
print("="*78)
POST = 12.0*L          # fully-loaded cost of one operator post per year
POSTS = {"Conservative":1, "Base":3, "High-threat":5}
man_sav = {}
for name,k in POSTS.items():
    s = k*POST
    man_sav[name] = s
    print(f"{name:14s} {k} posts x Rs {POST/L:.0f} L = Rs {s:.2f} Cr/yr")

print()
print("="*78)
print("TOTAL ANNUAL SAVING PER STATION")
print("="*78)
TOT = {}
for name in SCEN:
    t = eff_sav[name]+asset_sav[name]+down_sav[name]+man_sav[name]
    TOT[name] = t
    print(f"{name:14s} eff {eff_sav[name]:6.2f} + asset {asset_sav[name]:5.2f} "
          f"+ down {down_sav[name]:5.2f} + man {man_sav[name]:4.2f} = Rs {t:6.2f} Cr/yr")

print()
print("="*78)
print("PAYBACK — JATAYU AS A RETROFIT ON AN EXISTING C-UAS SUITE")
print("="*78)
J_SITE = 0.72          # marginal per-site cost, Rs Cr (from model.py)
J_OPEX = 0.25          # software maintenance share, Rs Cr/yr
for name in SCEN:
    net = TOT[name]-J_OPEX
    yrs = J_SITE/net
    print(f"{name:14s} net saving Rs {net:6.2f} Cr/yr | payback {yrs*12:5.1f} months "
          f"({yrs:.2f} yr)")

print()
print("="*78)
print("PAYBACK — WHOLE PROGRAMME (national development + 30 stations)")
print("="*78)
DEV = [("Core engineering team (12 FTE x 2 yr @ Rs 18 L)", 12*18*L*2),
       ("Bench + pilot hardware (radar, EO/IR, SDR, compute)", 2.00),
       ("Field trials, integration, certification, SAT", 3.00),
       ("Twin toolchain, datasets, model training infra", 0.60)]
D = sum(v for _,v in DEV)
for k,v in DEV: print(f"   {k:52s} Rs {v:5.2f} Cr")
print(f"   {'ONE-TIME DEVELOPMENT':52s} Rs {D:5.2f} Cr")
N = 30
roll = N*J_SITE
print(f"   {'Rollout: 30 stations x Rs 0.72 Cr':52s} Rs {roll:5.2f} Cr")
print(f"   {'TOTAL PROGRAMME':52s} Rs {D+roll:5.2f} Cr")
for name in SCEN:
    ann = N*(TOT[name]-J_OPEX)
    yrs = (D+roll)/ann
    print(f"\n{name:14s} fleet saving Rs {ann:7.2f} Cr/yr")
    print(f"{'':14s} programme payback = {yrs:.2f} yr ({yrs*12:.1f} months)")

print()
print("="*78)
print("SENSITIVITY — base scenario, hard-kill unit cost swept")
print("="*78)
n, w0, w1, _ = SCEN["Base"]
for chk,lbl in ((C_HK_LO,"micro-missile Rs 5 L"),(C_HK_MD,"blended Rs 40 L"),
                (C_HK_HI,"VSHORAD Rs 120 L")):
    s = mix_cost(w0,chk)-mix_cost(w1,chk)
    tot = s+asset_sav["Base"]+down_sav["Base"]+man_sav["Base"]
    print(f"  hard-kill @ {lbl:22s} -> effector saving Rs {s:5.2f} Cr | "
          f"total Rs {tot:5.2f} Cr/yr | site payback {J_SITE/(tot-J_OPEX)*12:4.1f} mo")

print()
print("Break-even: minimum annual saving to justify Rs 0.72 Cr in 1 yr = "
      f"Rs {J_SITE+J_OPEX:.2f} Cr/yr")
print(f"  = {(J_SITE+J_OPEX)/ (C_HK_MD-C_JAM):.1f} avoided blended hard-kill engagements")
print(f"  = {(J_SITE+J_OPEX)/ (C_HK_HI-C_JAM):.1f} avoided VSHORAD engagements")
