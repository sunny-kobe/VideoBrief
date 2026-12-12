// 48 kHz stereo, ten seconds. No samples.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <random>
using namespace std;
constexpr int N=480000;
double buf[2][N];
double fade(double a,double b,double x){double s=clamp((x-a)/(b-a),0.,1.);return s*s*(3-2*s);}
double g(double x){return exp(-x*x);}
double wave(double p){return sin(6.28318530718*p);}
void add(int i,double y,double pan=0){
 buf[0][i]+=y*sqrt(.5-.5*pan);buf[1][i]+=y*sqrt(.5+.5*pan);
}
int main(){
 mt19937 rng(20261212);
 auto noise=[&](){return rng()/2147483648.-1;};
 auto bell=[&](double at,double f,double vol,double decay,double pan){
 for(int i=at*48000;i<N;i++){
 double t=i/48000.-at;
 double v=wave(t*f)*exp(-t/decay)+.35*wave(t*f*2.003)*exp(-2*t/decay)+.13*wave(t*f*4.11)*exp(-3*t/decay);
 add(i,vol*v*fade(0,.005,t),pan);
 }};
 bell(.914,1690,.24,.029,.32);bell(.921,792,.17,.053,.32);
 bell(1.002,659.255,.093,.34,.13);bell(1.108,987.77,.074,.55,.31);
 bell(3.415,329.63,.101,.78,-.16);bell(3.468,493.88,.054,.55,.16);
 bell(6.518,164.814,.18,1.46,0);bell(6.75,987.77,.089,1.45,-.28);
 bell(6.806,1318.51,.068,1.33,.28);bell(7.17,1975.53,.044,1.47,.33);
 bell(8.08,1479.98,.041,.85,-.5);bell(9.05,1318.51,.034,.88,.35);
 for(double at:{.913,2.118,3.421,6.547,7.197}){
 for(int i=at*48000;i<N;i++){
 double t=i/48000.-at;bool tap=at<1;
 double f=tap?142:41.2,dec=tap?.031:.34;
 double phase=t*f+(tap?3:5)*(1-exp(-t/(tap?.005:.046)));
 add(i,(tap?.62:.49)*exp(-t/dec)*fade(0,.002,t)*(wave(phase)+.16*wave(2*phase)+noise()*.48*exp(-t/.004)),tap?.29:0);
 }}
 // Panned wind and resonant sweeps
 for(int ch=0;ch<2;ch++){
 double low=0,high=0,air=0,slow=0,phase=0,lp=0,bp=0;
 for(int i=0;i<N;i++){
 double t=i/48000.,side=2*ch-1,x=noise();
 low+=.013*(x-low);high+=.21*(x-high);slow+=.003*(x-slow);air+=.54*(x-air);
 double zoom=g((t-2.074)/.54),door=g((t-3.41)/.28);
 double race=fade(3.23,4.3,t)*fade(6.68,6.07,t),glass=g((t-6.98)/.57);
 double exit=fade(7,8.16,t);
 double cross=g((t-4.862-side*.048)/.134)+g((t-5.703+side*.056)/.139);
 double a=(low-slow)*(.059+.78*zoom+.87*door+.54*race+1.01*glass+.39*exit+1.65*cross);
 a+=(high-low)*(.004+.078*zoom+.21*cross+.08*door+.09*glass+.043*exit*(1+.76*wave(t*.84+side*.19)));
 a+=(air-high)*(.051*g((t-.913)/.013)+.041*door+.027*cross+.014*glass);
 double cut=128+1680*zoom+570*door+543*race+1870*cross+680*glass+exit*(2100+1170*wave(.54*t+side*.12));
 double f=2*sin(3.14159*cut/48000);
 lp+=f*bp;bp+=f*(x-lp-.22*bp);
 a+=bp*(.012*zoom+.016*door+.023*cross+.017*glass+.009*exit);
 phase+=(82.407+24*zoom+85*race+57*cross+49*glass+exit*82.407)/48000;
 a+=wave(phase)*(.022+.048*zoom+.059*race+.039*glass+.018*exit);
 a+=wave(t*41.2034)*(.017+.056*door+.078*race+.065*glass+.038*exit);
 a+=wave(t*61.735+side*.021)*(.015+.031*zoom+.036*race);
 for(int j=0;j<5;j++){
 double freq[]={164.814,246.942,329.63,493.88,739.989};
 double onset=6.78+j*.26;
 a+=wave(t*freq[j]+side*.15*wave(.31*t+j))*(.044-j*.005)*fade(onset,onset+.9,t)*(1+.35*wave(t*.63+j+side*.28));
 }
 buf[ch][i]+=a;
 }}
 for(int i=0;i<N;i++)for(int c=0;c<2;c++){
 for(int k:{1771,3391,5527,8641}){
 int j=i-k-c*367;
 if(j>=0)buf[c][i]+=.137*buf[1-c][j];
 }}
 double peak=.001;
 for(int i=0;i<N;i++)for(int c=0;c<2;c++){
 double t=i/48000.;
 buf[c][i]=tanh(1.67*buf[c][i])*fade(0,.17,t)*fade(10,9.44,t);
 peak=max(peak,abs(buf[c][i]));
 }
 for(int i=0;i<N;i++)for(int c=0;c<2;c++){
 float x=.82*buf[c][i]/peak;fwrite(&x,sizeof(float),1,stdout);
 }
}
