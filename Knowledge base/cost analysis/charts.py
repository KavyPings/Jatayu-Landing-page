import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
import matplotlib.patheffects as pe
OUT="/sessions/kind-peaceful-rubin/mnt/SIH landing page/Knowledge base/cost analysis/"
NAVY="#1F497D"; BLUE="#0070C0"; AMBER="#D98324"; ALERT="#A4243B"; GREEN="#3F7D5C"
MUTED="#5E5E5E"; LINE="#D8E0E8"; W="#FFFFFF"
plt.rcParams.update({"font.family":"sans-serif","font.sans-serif":["DejaVu Sans"]})

# ---------------- CHART 1: where the money goes ----------------
fig,ax=plt.subplots(figsize=(8.4,4.6),dpi=200); fig.patch.set_facecolor(W); ax.set_facecolor(W)
items=[("Radar x3",5.40,BLUE),("EO/IR turrets x6",1.92,BLUE),
       ("Soft-kill effectors",3.63,AMBER),("Masts / power / civil",0.45,MUTED),
       ("Network + C2",0.64,MUTED),("RF sensing + DF",0.64,BLUE),
       ("Integration + SAT",0.40,MUTED),("Acoustic x6",0.18,BLUE),
       ("JATAYU decision layer",0.72,GREEN)]
items=sorted(items,key=lambda x:x[1])
y=np.arange(len(items))
bars=ax.barh(y,[v for _,v,_ in items],color=[c for _,_,c in items],height=.62)
ax.set_yticks(y); ax.set_yticklabels([n for n,_,_ in items],fontsize=9.5,color=NAVY)
for b,(n,v,c) in zip(bars,items):
    ax.text(v+.12,b.get_y()+b.get_height()/2,f"₹{v:.2f} Cr",va="center",
            fontsize=9.5,color=c,weight="bold")
ax.set_xlim(0,6.6); ax.tick_params(length=0)
for s in ("top","right","left","bottom"): ax.spines[s].set_visible(False)
ax.grid(axis="x",color=LINE,lw=.8); ax.set_axisbelow(True)
ax.set_xlabel("₹ crore per air force station",fontsize=9.5,color=MUTED)
ax.set_title("Where the ₹13.66 Cr goes — and how little of it is Jatayu",
             fontsize=12.5,color=NAVY,weight="bold",loc="left",pad=14)
jy=[n for n,_,_ in items].index("JATAYU decision layer")
ax.annotate("only 5.3% of the installation —\nand the part that decides\nwhat everything else does",
            xy=(0.70,jy-0.42),xytext=(2.55,jy-0.62),
            fontsize=10,color=GREEN,weight="bold",va="center",linespacing=1.45,
            arrowprops=dict(arrowstyle="-|>",color=GREEN,lw=1.7,
                            connectionstyle="arc3,rad=0.22"))
fig.tight_layout(); fig.savefig(OUT+"chart_cost_stack.png",dpi=200,
                                facecolor=W,bbox_inches="tight",pad_inches=.06)
plt.close(fig)

# ---------------- CHART 2: payback curves ----------------
fig,ax=plt.subplots(figsize=(8.4,4.6),dpi=200); fig.patch.set_facecolor(W); ax.set_facecolor(W)
CAP,OPX=0.72,0.25
t=np.linspace(0,5,400)
scen=[("High-threat",19.11,ALERT),("Base",6.44,BLUE),
      ("Conservative",1.02,GREEN),("Stress floor (1 engagement/yr)",0.40,MUTED)]
for (name,ann,c),dy in zip(scen,(-1.5,-2.6,-1.5,-2.6)):
    cum=-CAP+(ann-OPX)*t
    ax.plot(t,cum,color=c,lw=2.4,label=f"{name} — ₹{ann:.2f} Cr/yr")
    idx=np.argmax(cum>=0)
    if cum[-1]>=0 and idx>0:
        ax.plot(t[idx],0,marker="o",ms=8,color=W,mec=c,mew=2.4,zorder=5)
        ax.annotate(f"{t[idx]*12:.0f} mo",xy=(t[idx],0),xytext=(t[idx],dy),
                    fontsize=9.5,color=c,weight="bold",ha="center",
                    path_effects=[pe.withStroke(linewidth=3.2,foreground=W)])
ax.axhline(0,color=NAVY,lw=1.4)
ax.set_xlim(0,5); ax.set_ylim(-3.6,30)
ax.set_xlabel("years after commissioning",fontsize=9.5,color=MUTED)
ax.set_ylabel("cumulative net benefit  (₹ crore, one station)",fontsize=9.5,color=MUTED)
ax.set_title("Payback on the Jatayu decision layer (₹0.72 Cr retrofit)",
             fontsize=12.5,color=NAVY,weight="bold",loc="left",pad=14)
for s in ("top","right"): ax.spines[s].set_visible(False)
ax.spines["left"].set_color(LINE); ax.spines["bottom"].set_color(LINE)
ax.grid(color=LINE,lw=.8); ax.set_axisbelow(True)
ax.tick_params(colors=MUTED,labelsize=9)
lg=ax.legend(fontsize=9.5,loc="upper left",bbox_to_anchor=(0.31,1.0),frameon=True,facecolor=W,edgecolor="none",framealpha=0.95); lg.get_frame().set_linewidth(0)
fig.tight_layout(); fig.savefig(OUT+"chart_payback.png",dpi=200,
                                facecolor=W,bbox_inches="tight",pad_inches=.06)
plt.close(fig); print("charts ok")
