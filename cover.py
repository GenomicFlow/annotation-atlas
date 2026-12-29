"""Generate a branded preview based only on the built-in fictional coordinate demo."""
from pathlib import Path
import json,subprocess
import numpy as np
import matplotlib
matplotlib.use('Agg')
matplotlib.rcParams['svg.fonttype']='none'
import matplotlib.pyplot as plt
from matplotlib.patches import Wedge, Circle, FancyBboxPatch, Rectangle
ROOT=Path(__file__).parent.resolve()
src="const A=require('./atlas-core.js');const [a,b]=A.demo().map((t,i)=>A.parseGB(t,['A','B'][i]));const r=A.audit(a,b,true);console.log(JSON.stringify({a,b,r}));"
raw=json.loads(subprocess.check_output(['node','-e',src],cwd=ROOT,text=True));a,b,r=raw['a'],raw['b'],raw['r'];L=r['length'];colors={'neither':'#394c65','a-only':'#55ecd1','b-only':'#b5a2ff','shared-type':'#4dd7a9','different-types':'#ff7897'}
fig=plt.figure(figsize=(12.8,6.4),dpi=100,facecolor='#071321')
# restrained scientific grid texture
ax0=fig.add_axes([0,0,1,1]);ax0.set_axis_off();ax0.set_xlim(0,1);ax0.set_ylim(0,1)
for x in np.linspace(.50,.99,20):ax0.plot([x,x],[.07,.95],color='#11273a',lw=.55,zorder=0)
for y in np.linspace(.08,.95,20):ax0.plot([.50,1],[y,y],color='#11273a',lw=.55,zorder=0)
fig.text(.055,.90,'GENOMICFLOW   /   REPRODUCIBILITY LAB',color='#6ae6e3',fontsize=12,fontweight='bold')
fig.text(.052,.79,'Annotation',color='#f4f8ff',fontsize=37,fontweight='bold')
fig.text(.052,.68,'Atlas',color='#f4f8ff',fontsize=50,fontweight='bold')
fig.text(.055,.588,'Same coordinate axis. Different annotations.',color='#b4c9d8',fontsize=14)
# metric cards
for x,w,h,num,label,clr in [(0.055,.205,.168,f"{r['jaccard']*100:.1f}%",'Interval coverage Jaccard','#65e8df'),(.28,.183,.168,str(r['exact']),'Exact coordinate signatures','#afa1ff')]:
 ax0.add_patch(FancyBboxPatch((x,.327),w,h,boxstyle='round,pad=0.012,rounding_size=0.013',facecolor='#0e2134',edgecolor='#2a4357',linewidth=1.1));fig.text(x+.015,.414,num,color=clr,fontsize=29,fontweight='bold');fig.text(x+.015,.355,label,color='#d1dce7',fontsize=10)
fig.text(.055,.239,'Compare supplied coordinate coverage.',color='#d9e8f4',fontsize=12,fontweight='bold')
fig.text(.055,.194,'Inspect agreement without inventing biological truth.',color='#91aabd',fontsize=10.6)
fig.text(.055,.070,'FICTIONAL COORDINATE DEMO   ·   RESEARCH PROTOTYPE',color='#87a4b9',fontsize=10,fontweight='bold')
ax=fig.add_axes([.51,.065,.445,.86],facecolor='none');ax.set_aspect('equal');ax.set_axis_off();ax.set_xlim(-1.26,1.26);ax.set_ylim(-1.26,1.26)
for rad in [1.01,.92,.79,.68,.55,.42]:ax.add_patch(Circle((0,0),rad,fill=False,edgecolor='#385365',linewidth=.65,alpha=.75))
for i in range(24):
 angle=np.pi/2-2*np.pi*i/24;x1,y1=np.cos(angle)*1.03,np.sin(angle)*1.03;x2,y2=np.cos(angle)*1.08,np.sin(angle)*1.08;ax.plot([x1,x2],[y1,y2],color='#647e8e',lw=.8)
for rec,ro,fill in [(a,.93,'#5ee9e1'),(b,.79,'#a49aff')]:
 for feat in rec['features']:
  for seg in feat['segments']:
   t1=90-360*seg['end']/L;t2=90-360*seg['start']/L
   ax.add_patch(Wedge((0,0),ro,t1,t2,width=.083,facecolor=fill,edgecolor='#0e2031',linewidth=.55,alpha=.94))
for seg in r['runs']:
 t1=90-360*seg['end']/L;t2=90-360*seg['start']/L
 ax.add_patch(Wedge((0,0),.64,t1,t2,width=.115,facecolor=colors[seg['status']],edgecolor='#071321',linewidth=.6))
ax.text(0,.12,'A / B',ha='center',color='#f3f8ff',fontsize=23,fontweight='bold');ax.text(0,-.045,str(L)+' positions',ha='center',color='#aac3d4',fontsize=12);ax.text(0,-.16,'coordinate frame',ha='center',color='#779cb0',fontsize=10)
fig.savefig(ROOT/'social-preview.png',dpi=100,facecolor=fig.get_facecolor())
fig.savefig(ROOT/'social-preview.svg',facecolor=fig.get_facecolor())
