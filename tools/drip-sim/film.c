// Thin film of ink running down a wall (lubrication theory). SI inside, mm at the edges.
//   dh/dt = -div F - E,  F = M (rho g - grad p),  p = -gamma lap h - Pi(h),  M = h^3/(3 mu) * yield factor
// s = solids (resin + dye) per area, carried by the same flow: it thickens the ink as solvent leaves, and it is the colour you see.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef double R;
static int nx,ny;static R dx,*h,*s,*rhs,*M,*pp,*Fx,*Fy,*a1,*b1,*c1,*d1,*e1,*r1,*nz,*wt;/* wt: 1 on dry wall, falling to 0 where ink has been: ink advances only against its full contact angle, but never pulls back off wall it has wet */
#define I(j,i) ((j)*nx+(i))
static R rho,gam,ms,b0,phi0,solv,tyX,tev,th,hs=2e-5,G=9.81;static int part;static R kap=2.4;/* friction right at the edge of the drip, below what the grid can see (down to about a micron) */
static inline R sq(R x){return x*x;}
// same ink law as the app (rheoEv), from the share of solvent gone. conc = solids / film
static void ink(R conc,R c0,R*mu,R*ty){R L=c0/(conc>1e-9?conc:1e-9);if(L>1)L=1;if(L<.05)L=.05;R b=b0/L;if(b>.92)b=.92;R ph=phi0/L;if(ph>.6)ph=.6;R m=ms*exp(9*b/fmax(.08,1-.9*b))*pow(fmax(.03,1-ph/.62),-1.55);*mu=m>200?200:m;*ty=(ph>0?3*sq(ph/.62)/fmax(.05,1-ph/.62):0)+tyX;}
static void penta(R*a,R*b,R*c,R*d,R*e,R*r,int n){ // a,b lower2,lower1, c diag, d,e upper; solution in r
 for(int i=0;i<n-1;i++){R w=b[i+1]/c[i];c[i+1]-=w*d[i];d[i+1]-=w*e[i];r[i+1]-=w*r[i];if(i<n-2){w=a[i+2]/c[i];b[i+2]-=w*d[i];c[i+2]-=w*e[i];r[i+2]-=w*r[i];}}
 r[n-1]/=c[n-1];r[n-2]=(r[n-2]-d[n-2]*r[n-1])/c[n-2];for(int i=n-3;i>=0;i--)r[i]=(r[i]-d[i]*r[i+1]-e[i]*r[i+2])/c[i];}
int main(int ac,char**av){
 // film out V(mm3) rho ms gam tev b0 phi0 tyX solv angle rough W(mm) L(mm) dx(mm) T(s) evapScale seed flat(mm)
 char*out=av[1];R V=atof(av[2])*1e-9;rho=atof(av[3]);ms=atof(av[4]);gam=atof(av[5]);tev=atof(av[6]);b0=atof(av[7]);phi0=atof(av[8]);tyX=atof(av[9]);solv=atof(av[10]);th=atof(av[11])*M_PI/180;R rough=atof(av[12]),W=atof(av[13])*1e-3,L=atof(av[14])*1e-3;dx=atof(av[15])*1e-3;R T=atof(av[16]),ev=atof(av[17]);srand(atoi(av[18]));R flat=ac>19?atof(av[19])*1e-3:0;
 nx=lround(W/dx);ny=lround(L/dx);size_t n=nx*ny;
#define A(p) p=calloc(n+8,sizeof(R))
 A(h);A(s);A(rhs);A(M);A(pp);A(Fx);A(Fy);A(nz);A(wt);int m=(nx>ny?nx:ny)+8;a1=calloc(m,8);b1=calloc(m,8);c1=calloc(m,8);d1=calloc(m,8);e1=calloc(m,8);r1=calloc(m,8);
 // patchy wall: the grip varies over about a millimetre
 {int k=(int)(1.2e-3/dx)+1,gx=nx/k+3,gy=ny/k+3;R*g=malloc(gx*gy*8);for(int i=0;i<gx*gy;i++)g[i]=2.0*rand()/RAND_MAX-1;for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){R u=(R)i/k,v=(R)j/k;int a=u,b=v;u-=a;v-=b;u=u*u*(3-2*u);v=v*v*(3-2*v);nz[I(j,i)]=(g[b*gx+a]*(1-u)+g[b*gx+a+1]*u)*(1-v)+(g[(b+1)*gx+a]*(1-u)+g[(b+1)*gx+a+1]*u)*v;}}
 R c0=1-solv*.9;/* solids share of the fresh ink, in the app's own terms */R E0=ev*.0;
 // ink on the wall: the bottom 5 mm of a line, and the surplus gathered on its lower edge
 if(getenv("KAP"))kap=atof(getenv("KAP"));R y0=6e-3,cx=W/2;if(flat>0){for(int j=0;j<ny;j++)for(int i=0;i<nx;i++)h[I(j,i)]=j*dx<60e-3?flat:hs;}
 else{R lc=sqrt(gam/rho/G),hm=2*lc*sin(th/2),rx=sqrt(V/(M_PI/2*hm*1.25)),ry=rx*1.25,sum=0;for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){R q=sq((i*dx+dx/2-cx)/rx)+sq((j*dx-y0)/ry);R v=q<1?(1-q):0;h[I(j,i)]=v;sum+=v;}
  R k=V/(sum*dx*dx);for(size_t i=0;i<n;i++)h[i]=h[i]*k+hs;R f=6e-5;for(int j=0;j<ny;j++){R y=j*dx;R e=y<1.5e-3?0:y<6e-3?1:0;for(int i=0;i<nx;i++)h[I(j,i)]=fmax(h[I(j,i)],hs+e*f);}}
 for(size_t i=0;i<n;i++)s[i]=c0*(h[i]-hs)+hs*c0;
 for(size_t i=0;i<n;i++)wt[i]=h[i]>3*hs?.015:1;R t=0,dt=1e-5,tout=0;R B0=gam*2*(1-cos(th))*2/(hs);FILE*fl;char nm[300];sprintf(nm,"%s.csv",out);fl=fopen(nm,"w");fprintf(fl,"t,head,width,hmax,vol,dt\n");long step=0;int snap=0;R*h0=malloc(n*8),lastHead=0,tstop=0;
 while(t<T){
  int jmax=0;for(int j=ny-1;j>=0&&!jmax;j--)for(int i=0;i<nx;i++)if(h[I(j,i)]>4*hs){jmax=j;break;}int J=jmax+(int)(4e-3/dx);if(J>ny-3)break;
  // pressure
  for(int j=0;j<=J+1&&j<ny;j++)for(int i=0;i<nx;i++){int l=i?i-1:0,r=i<nx-1?i+1:nx-1,u=j?j-1:0,d=j<ny-1?j+1:ny-1;R c=h[I(j,i)],lap=(h[I(j,l)]+h[I(j,r)]+h[I(u,i)]+h[I(d,i)]-4*c)/(dx*dx),q=hs/c,B=B0*wt[I(j,i)]*(1-rough*nz[I(j,i)]);pp[I(j,i)]=-gam*lap-B*(q*q*q-q*q);}
  R um=0,Mm=0;
  for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){R c=h[I(j,i)],mu,ty;ink(s[I(j,i)]/c,c0,&mu,&ty);
   int r=i<nx-1?i+1:i,d=j<ny-1?j+1:j,l=i?i-1:0,u=j?j-1:0;R gx=(pp[I(j,r)]-pp[I(j,l)])/(2*dx),gy=rho*G-(pp[I(d,i)]-pp[I(u,i)])/(2*dx),tw=c*sqrt(gx*gx+gy*gy)+1e-12,b=ty/tw,Y=b<1?1-1.5*b+.5*b*b*b:0;if(Y<.002)Y=.002;{R z=c/hs,f=z>1.3&&z<7?(z<2?(z-1.3)/.7:z>5?(7-z)/2:1):0;Y/=1+kap*f;}M[I(j,i)]=c*c*c/(3*mu)*Y;if(M[I(j,i)]>Mm)Mm=M[I(j,i)];}
  for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){int k=I(j,i);Fx[k]=i<nx-1?-.5*(M[k]+M[k+1])*(pp[k+1]-pp[k])/dx:0;if(j<J){R mf=.5*(M[k]+M[k+nx]);Fy[k]=mf*(rho*G-(pp[k+nx]-pp[k])/dx);R uu=fabs(Fy[k])/(.5*(h[k]+h[k+nx]));if(uu>um)um=uu;}else Fy[k]=0;}
  // step size: a quarter cell at the fastest point, and the grip term stays stable
  R want=fmin(.22*dx/(um+1e-6),2e-3);{R Dm=0;for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){int k=I(j,i);R c=h[k];if(c<8*hs){R q=hs/c,D=M[k]*B0*wt[k]*(3*q*q*q-2*q*q)/c;if(D>Dm)Dm=D;}}if(Dm>0)want=fmin(want,.35*dx*dx/Dm);}
  dt=fmin(dt*1.15,want);
  // solvent leaves from the open surface
  for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){int k=I(j,i);R div=(Fx[k]-(i?Fx[k-1]:0)+Fy[k]-(j?Fy[k-nx]:0))/dx;R free=1-s[k]/h[k];R E=h[k]>1.5*hs?ev*fmax(0,free)/(solv*.9):0;rhs[k]=-dt*(div+E);}
  // solids go with the flow (upwind)
  memcpy(h0,h,(J+1)*nx*8);
  // implicit surface tension, one direction at a time
  R q=dt*gam/(dx*dx*dx*dx);
  for(int j=0;j<=J;j++){int o=j*nx;for(int i=0;i<nx;i++){R mr=i<nx-1?.5*(M[o+i]+M[o+i+1])*q:0,ml=i?.5*(M[o+i]+M[o+i-1])*q:0;a1[i]=i>1?ml:0;b1[i]=i>0?-(3*ml+mr):0;c1[i]=1+3*(ml+mr);d1[i]=i<nx-1?-(ml+3*mr):0;e1[i]=i<nx-2?mr:0;if(i==0){c1[i]-=mr*1;}if(i==nx-1){c1[i]-=ml*1;}if(i==1)b1[i]+=ml;if(i==nx-2)d1[i]+=mr;r1[i]=rhs[o+i];}penta(a1,b1,c1,d1,e1,r1,nx);for(int i=0;i<nx;i++)rhs[o+i]=r1[i];}
  int nj=J+1;for(int i=0;i<nx;i++){for(int j=0;j<nj;j++){int k=I(j,i);R mr=j<nj-1?.5*(M[k]+M[k+nx])*q:0,ml=j?.5*(M[k]+M[k-nx])*q:0;a1[j]=j>1?ml:0;b1[j]=j>0?-(3*ml+mr):0;c1[j]=1+3*(ml+mr);d1[j]=j<nj-1?-(ml+3*mr):0;e1[j]=j<nj-2?mr:0;if(j==0)c1[j]-=mr;if(j==nj-1)c1[j]-=ml;if(j==1)b1[j]+=ml;if(j==nj-2)d1[j]+=mr;r1[j]=rhs[k];}penta(a1,b1,c1,d1,e1,r1,nj);for(int j=0;j<nj;j++)rhs[I(j,i)]=r1[j];}
  R mx=0;for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){int k=I(j,i);R rel=fabs(rhs[k])/(h[k]+5*hs);if(rel>mx)mx=rel;}
  if(mx>.25){dt*=.4;continue;}
  for(int k=0;k<(J+1)*nx;k++){h[k]+=rhs[k];if(h[k]<.5*hs)h[k]=.5*hs;}
  {static R*ns;if(!ns)ns=malloc(n*8);for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){int k=I(j,i);
    #define CC(q) fmin(1,s[q]/h0[q])
    R fr=Fx[k]>0?Fx[k]*CC(k):i<nx-1?Fx[k]*CC(k+1):0,fl_=i?(Fx[k-1]>0?Fx[k-1]*CC(k-1):Fx[k-1]*CC(k)):0,fd=j<J?(Fy[k]>0?Fy[k]*CC(k):Fy[k]*CC(k+nx)):0,fu=j?(Fy[k-nx]>0?Fy[k-nx]*CC(k-nx):Fy[k-nx]*CC(k)):0;ns[k]=s[k]-dt*(fr-fl_+fd-fu)/dx;if(ns[k]<0)ns[k]=0;}memcpy(s,ns,(J+1)*nx*8);for(int k=0;k<(J+1)*nx;k++)if(s[k]>h[k])s[k]=h[k];}
  for(int k=0;k<(J+1)*nx;k++)if(h[k]>3.2*hs&&wt[k]>.015){wt[k]*=1-fmin(.5,dt/.06);if(wt[k]<.015)wt[k]=.015;}
  t+=dt;step++;
  if(t>=tout){int hj=0;R hm=0,vol=0;for(int j=0;j<=J;j++)for(int i=0;i<nx;i++){R c=h[I(j,i)];if(c>4*hs&&j>hj)hj=j;if(c>hm)hm=c;vol+=c-hs;}int w=0;for(int j=hj;j>0&&j>hj-(int)(5e-3/dx);j--){int c=0;for(int i=0;i<nx;i++)c+=h[I(j,i)]>4*hs;if(c>w)w=c;}
   R head=hj*dx-y0;fprintf(fl,"%.3f,%.3f,%.3f,%.4f,%.4f,%.2e\n",t,head*1e3,w*dx*1e3,hm*1e3,vol*dx*dx*1e9,dt);fflush(fl);tout+=.1;if(head>lastHead+1e-6){lastHead=head;tstop=t;}if(t-tstop>6&&t>8)break;
   if((int)(t*2)>=snap*2){sprintf(nm,"%s-%02d.bin",out,snap++);FILE*f=fopen(nm,"wb");int hd[2]={nx,ny};fwrite(hd,4,2,f);for(size_t k=0;k<n;k++){float v=h[k]*1e3;fwrite(&v,4,1,f);}for(size_t k=0;k<n;k++){float v=s[k]*1e3;fwrite(&v,4,1,f);}fclose(f);}}
 }
 sprintf(nm,"%s-end.bin",out);FILE*f=fopen(nm,"wb");int hd[2]={nx,ny};fwrite(hd,4,2,f);for(size_t k=0;k<n;k++){float v=h[k]*1e3;fwrite(&v,4,1,f);}for(size_t k=0;k<n;k++){float v=s[k]*1e3;fwrite(&v,4,1,f);}fclose(f);
 fprintf(stderr,"%s t=%.1f steps=%ld head=%.1fmm\n",out,t,step,lastHead*1e3);return 0;}
