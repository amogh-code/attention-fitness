"""Packs the OSIE photos and eye tracking. Usage: prep_gaze.py <dataset folder> <out.npz>"""
import sys
import scipy.io as sio,numpy as np,glob
from PIL import Image
m=sio.loadmat(sys.argv[1]+'/data/eye/fixations.mat',squeeze_me=True,struct_as_record=False)
f=m['fixations'];print(len(f),f[0].img,len(f[0].subjects));s=f[0].subjects[0];print(vars(s))
imgs=[];rows=[]
for i,x in enumerate(f):
    im=Image.open(sys.argv[1]+'/data/stimuli/'+x.img).convert('RGB')
    if i==0:print(im.size)
    imgs.append(np.asarray(im.resize((128,96),Image.BOX)))
    for j,s in enumerate(x.subjects):
        fx,fy,fd=[np.atleast_1d(v) for v in(s.fix_x,s.fix_y,s.fix_duration)]
        for k in range(len(fx)): rows.append((i,j,k,fx[k],fy[k],fd[k]))
np.savez(sys.argv[2],imgs=np.stack(imgs),fix=np.array(rows,float))
r=np.array(rows,float);print(r.shape,np.nanmedian(r[:,5]),r[:,3].max(),r[:,4].max(),[len(r[r[:,2]==k]) for k in range(12)])
