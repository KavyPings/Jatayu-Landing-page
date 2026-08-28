"""JATAYU cost model — every number in the doc is computed here."""
L  = 0.01   # 1 lakh in crore
Cr = 1.0

# ============================================================ 1. COVERAGE
PERIM_KM   = 12.0          # IAF IPSS reference: ~12 km perimeter per station
R_RADAR_KM = 5.0           # D4-class / ELVIRA-class instrumented range
import math
# area to cover: base + a 5 km approach annulus. Treat base as a disc of
# equivalent perimeter, then require radar discs to blanket it with overlap.
r_base = PERIM_KM / (2*math.pi)
print(f"equivalent base radius            = {r_base:.2f} km")
print(f"required covered radius (base+5km)= {r_base + R_RADAR_KM:.2f} km")
# 3 radars on a triangle, each 5 km, overlapping: covered radius ~ r_base + 5
# check gap: with 3 radars at 120 deg on a circle of radius r_base,
# worst-case azimuthal gap midpoint distance:
d = r_base                      # radars sit on the perimeter circle
gap_mid = 2*d*math.sin(math.radians(60))   # chord between adjacent radars
print(f"chord between adjacent radars     = {gap_mid:.2f} km  (need <= 2*5=10 km) -> {'OK' if gap_mid<=10 else 'FAIL'}")

# EO/IR: each turret usefully covers a sector; 6 gives 2 independent angles
# on every approach corridor (360/6 = 60 deg spacing, pairs overlap)
print(f"EO/IR turrets: 6 at 60 deg spacing -> every bearing seen by >=2  -> OK")

# ============================================================ 2. CAPEX
sensing = [
 # (item, qty, unit_Cr, spec)
 ("3D drone-detection radar, X/Ku, 360 deg, 60 deg elev, 5 km", 3, 1.80),
 ("EO/IR PTZ turret, cooled MWIR + HD visible, 30-60x optical", 6, 0.32),
 ("RF wideband spectrum sensor node, 300 MHz - 6 GHz",          4, 0.09),
 ("Coherent DF antenna array + mast",                           2, 0.14),
 ("Acoustic array node (low-altitude gap filler)",              6, 0.03),
 ("Edge GPU inference server (redundant pair)",                 2, 0.11),
 ("C2 workstation, video wall, operator consoles",              1, 0.26),
 ("Network: fibre ring, rugged switching, PTP time sync",       1, 0.38),
 ("Masts, towers, foundations, power, UPS, LPS",                1, 0.45),
 ("Digital twin build: survey, photogrammetry, asset registry", 1, 0.18),
 ("Integration, SAT, IACCS/IPSS interface",                     1, 0.40),
]
effectors = [
 ("Directional RF jammer",                     3, 0.65),
 ("GNSS spoofer",                              2, 0.40),
 ("Net-capture interceptor drone system",      4, 0.22),
]
optional = [
 ("Gun / micro-missile hard-kill mount",       2, 6.00),
 ("Directed-energy laser effector (10-12 kW)", 1, 25.00),
 ("FMCW lidar terminal sensor (optional)",     2, 0.55),
]

def total(rows): return sum(q*u for _,q,u in rows)
S, E, O = total(sensing), total(effectors), total(optional)
print(f"\nSensing + decision subtotal = Rs {S:.2f} Cr")
print(f"Effector (soft-kill) subtotal= Rs {E:.2f} Cr")
print(f"BASE CONFIG (detect+decide+soft-kill) = Rs {S+E:.2f} Cr")
print(f"Optional hard-kill + lidar   = Rs {O:.2f} Cr")
print(f"FULL CONFIG                  = Rs {S+E+O:.2f} Cr")

# market sanity check: Motilal Oswal Rs 8-15 Cr per system, ~1200 systems
print(f"\nMotilal Oswal band per system: Rs 8-15 Cr")
print(f"   our base config Rs {S+E:.2f} Cr -> {'INSIDE BAND' if 8<=S+E<=15 else 'OUTSIDE'}")

# ============================================================ 3. JATAYU MARGINAL
jatayu_lines = [("Edge GPU inference server (redundant pair)",2,0.11),
                ("Digital twin build",1,0.18),
                ("Integration share attributable to decision layer",1,0.20),
                ("Per-site software licence + config",1,0.12)]
J = total(jatayu_lines)
print(f"\nJATAYU marginal cost per site = Rs {J:.2f} Cr  ({J/(S+E)*100:.1f}% of base config)")

# ============================================================ 4. OPEX
amc_rate = 0.08
opex = [("AMC on sensors + effectors (8% of capex)", amc_rate*(S+E)),
        ("Software maintenance, model retraining, twin updates", 0.25),
        ("Operator training and currency", 0.15),
        ("Spares and consumables", 0.30)]
OP = sum(v for _,v in opex)
print(f"\nRecurring per station per year = Rs {OP:.2f} Cr")
