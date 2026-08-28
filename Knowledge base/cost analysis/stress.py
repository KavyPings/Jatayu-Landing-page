L = 0.01
J_SITE, J_OPEX = 0.72, 0.25
FULL_CAPEX, FULL_OPEX = 13.66, 1.79

print("="*78); print("STRESS TEST — what if almost nothing goes right?"); print("="*78)
cases = [
 ("Absolute floor: 1 hard-kill/yr downgraded to jam, no other benefit", 40*L-0.05*L, 0,0,0),
 ("Pessimistic: 2 hard-kills downgraded, no asset/downtime/manpower gain", 2*(40*L-0.05*L),0,0,0),
 ("Low: 3 hard-kills downgraded + 1 stand-down avoided", 3*(40*L-0.05*L),0,0.48,0),
]
for lbl,e,a,d,m in cases:
    tot=e+a+d+m; net=tot-J_OPEX
    if net<=0:
        print(f"{lbl}\n   saving Rs {tot:.2f} Cr/yr -> NEVER pays back (below Rs {J_OPEX} Cr opex)\n")
    else:
        print(f"{lbl}\n   saving Rs {tot:.2f} Cr/yr | net Rs {net:.2f} | payback {J_SITE/net:.2f} yr "
              f"({J_SITE/net*12:.1f} mo)\n")

print("="*78); print("BREAK-EVEN THRESHOLD"); print("="*78)
print(f"Jatayu retrofit needs Rs {J_SITE+J_OPEX:.2f} Cr/yr saving to clear year 1.")
for c,lbl in ((40*L,"blended hard-kill Rs 40 L"),(120*L,"VSHORAD Rs 120 L"),(5*L,"micro-missile Rs 5 L")):
    print(f"   = {(J_SITE+J_OPEX)/(c-0.05*L):.1f} engagements/yr downgraded, at {lbl}")

print()
print("="*78); print("FULL-SYSTEM PAYBACK (whole Rs 13.66 Cr suite, not just Jatayu)"); print("="*78)
TOT = {"Conservative":1.02,"Base":6.44,"High-threat":19.11}
for k,v in TOT.items():
    net = v-FULL_OPEX
    if net<=0:
        print(f"{k:14s} saving Rs {v:5.2f} Cr/yr < opex Rs {FULL_OPEX} Cr -> does not self-fund on savings alone")
    else:
        print(f"{k:14s} net Rs {net:5.2f} Cr/yr | payback {FULL_CAPEX/net:5.2f} yr")

print()
print("="*78); print("10-YEAR NPV, base scenario, 8% discount"); print("="*78)
r=0.08
for label, capex, opex, ann in (("Jatayu retrofit only", J_SITE, J_OPEX, 6.44),
                                ("Full C-UAS suite", FULL_CAPEX, FULL_OPEX, 6.44)):
    npv=-capex
    for t in range(1,11): npv += (ann-opex)/((1+r)**t)
    print(f"{label:22s} NPV(10yr) = Rs {npv:7.2f} Cr | BCR = {(npv+capex)/capex:5.1f}x")

print()
print("="*78); print("FLEET VIEW — 30 stations, base scenario, 10 years"); print("="*78)
DEV, N = 9.92, 30
prog = DEV + N*J_SITE
ann  = N*(6.44-J_OPEX)
npv=-prog
for t in range(1,11): npv += ann/((1+r)**t)
print(f"programme cost Rs {prog:.2f} Cr | annual fleet saving Rs {ann:.2f} Cr")
print(f"10-yr NPV Rs {npv:.2f} Cr | undiscounted 10-yr saving Rs {ann*10:.0f} Cr")
print(f"ratio of 10-yr saving to programme cost = {ann*10/prog:.0f}x")

print()
print("="*78); print("CONTEXT CHECKS"); print("="*78)
print(f"Rs 52,000 Cr DAC clearance (Jul 2026) -> programme is {prog/52000*100:.3f}% of it")
print(f"Rs 12,000 Cr 5-yr C-UAS addressable market -> programme is {prog/12000*100:.2f}%")
print(f"One Su-30MKI = Rs 590 Cr -> programme = {prog/590:.2f} aircraft")
print(f"Rs 1,981 Cr emergency procurement -> programme is {prog/1981*100:.1f}%")
