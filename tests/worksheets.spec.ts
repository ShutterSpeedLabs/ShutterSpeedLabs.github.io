import { expect, test } from '@playwright/test'
import { sims } from '../src/lib/registry'
import { worksheets } from '../src/lib/worksheets'
import { worksheetsHi } from '../src/lib/worksheets-hi'
import { canvasText, equation, latestFrame, openSim } from './helpers'

/**
 * Worksheet answers that a student can read off the simulation:
 * the settings from the question, then what the panel or picture has to show (spaces ignored).
 */
const READINGS: Record<string, [settings: string, shows: string][]> = {
  'unit-circle': [
    ['angle=0', 'sinθ=0.00 cosθ=1.00'],
    ['angle=30', 'sinθ=0.50'],
    ['angle=225', 'sinθ=-0.71 cosθ=-0.71'],
    ['angle=140', 'sinθ=0.64'],
  ],
  'fractions-lab': [
    ['denA=5,denB=8,numA=3,numB=3', '\\dfrac{3}{5}>\\dfrac{3}{8}'],
  ],
  'area-under-curve': [
    ['fn=square', 'exact=2.667'],
    ['fn=square,rule=left,n=4', '1.750'],
    ['fn=square,rule=trap,n=4', '2.750'],
  ],
  'balance-equations': [
    ['a=1,b=4,c=9,x=5', 'left=9 right=9'],
    ['a=3,b=2,c=14,x=4', 'left=14 right=14'],
    ['a=4,b=5,c=18,x=3', 'left=17 right=18'],
    ['a=2,b=3,c=15,x=6', 'left=15 right=15'],
  ],
  'coordinate-plane': [
    ['m=0.5,b=3,px=4', '(4,5.0)'],
    ['m=2,b=3,px=1', '(1,5.0)'],
    ['m=-1,b=4,px=1', '(1,3.0)'],
  ],
  'quadratic-explorer': [
    ['a=1,b=0,c=3', '(0.0,3.0)'],
    ['a=1,b=-5,c=6', 'x=3.00,2.00'],
    ['a=1,b=2,c=5', 'D=-16.00'],
    ['a=1,b=-4,c=1', '(2.0,-3.0)'],
    ['a=1,b=4,c=4', 'D=0.00'],
  ],
  'ratio-percent': [
    ['percent=10,total=80', 'of80=8'],
    ['percent=35,total=60', 'of60=21'],
    ['percent=30,total=40', 'of40=12'],
    ['percent=30,total=150', 'of150=45'],
    ['percent=15,total=80', 'of80=12'],
  ],
  'circle-pi': [
    ['r=4,n=6', 'p=24.00'],
  ],
  'derivative-visualizer': [
    ['fn=square,a=3', "f'(a)=6.00"],
    ['fn=square,a=1,h=1', 'secant=3.00'],
    ['fn=cube,a=-1', "f'(a)=3.00"],
  ],
  'geometry-transformations': [
    ['dx=4,dy=2', "A'(1,1)"],
    ['angle=90', "A'(1,-3)"],
  ],
  'probability-lab': [
    ['rows=8,p=0.5', 'np=4.00'],
    ['rows=12,p=0.25', 'np=3.00'],
  ],
  'data-distributions': [
    ['v1=3,v2=7,v3=7,v4=12,v5=18', '9.4'],
    ['v1=3', 'range=15'],
    ['v1=8,v2=8,v3=8,v4=8,v5=8', 'sigma=0.0'],
    ['v1=4,v2=6,v3=8,v4=10,v5=12', '8.0'],
  ],
  'normal-distribution': [
    ['mean=1,sd=2,x=4', '1.50'],
    ['mean=0,sd=1,x=2', '0.046'],
    ['mean=0,sd=1,x=2', '0.023'],
  ],
  'vectors-matrices': [
    ['a=2,b=0,c=0,d=1.5', 'detM=3.00'],
    ['a=0,b=-1,c=1,d=0', 'detM=1.00'],
    ['a=1,b=2,c=0.5,d=1', 'detM=0.00'],
  ],
  'number-line': [
    ['op=+,start=6,jump=2', '6+2=8'],
    ['op=+,start=10,jump=5', '10+5=15'],
    ['op=-,start=12,jump=4', '12-4=8'],
    ['op=+,start=7,jump=3', '7+3=10'],
  ],
  'place-value': [
    ['number=253', '253=2times100+5times10+3times1'],
  ],
  'shapes': [
    ['sides=3', 'sides=3 Triangle'],
    ['sides=4', 'corners=4'],
    ['sides=8', 'corners=8 Octagon'],
    ['sides=7', 'Heptagon'],
  ],
  'fourier-series': [
    ['wave=square,n=5', '3terms'],
  ],
  'projectile-motion': [
    ['speed=20,angle=45,height=0,gravity=earth', 'range=40.8'],
    ['speed=20,angle=30,height=0,gravity=earth', 'h_{max}=5.1'],
  ],
  'wave-interference': [
    ['separation=3,wavelength=1.5', '2.00'],
    ['separation=3,wavelength=1.2', '2.50'],
  ],
  'circuit-builder': [
    ['mode=series,r1=10,r2=10', 'R_{eq}=20.0'],
    ['mode=parallel,r1=10,r2=10', 'R_{eq}=5.0'],
    ['mode=series,voltage=12,r1=4,r2=8', 'V_1=4.0 V_2=8.0'],
    ['mode=parallel,voltage=12,r1=4,r2=8', '4.50'],
  ],
  'force-ramp': [
    ['angle=30,mass=4,friction=0,applied=0', 'a=4.90'],
    ['angle=25,mass=4,friction=0.2,applied=0', 'a=2.37'],
  ],
  'optics-bench': [
    ['f=15,d0=30', 'd_i=30.0'],
    ['f=10,d0=15', 'd_i=30.0 m=-2.00'],
    ['f=15,d0=10', 'd_i=-30.0 m=3.00'],
  ],
  'collisions-lab': [
    ['m1=2,m2=2,v1=4,v2=0,e=1', "v_2'=4.00"],
    ['m1=2,m2=2,v1=4,v2=0,e=0', "v_1'=2.00 v_2'=2.00"],
    ['m1=2,m2=2,v1=4,v2=0,e=0', '16.0 8.0'],
    ['m1=2,m2=4,v1=4,v2=-2', '=0.0'],
  ],
  'pendulum-springs': [
    ['length=1', '2.01'],
    ['mass=1,k=20', '1.40'],
  ],
  'sound-harmonics': [
    ['n=1,length=2,speed=40', '10.0'],
    ['n=1,length=2', '4.00'],
    ['n=1,length=1.5,speed=60', '20.0'],
  ],
  'solar-system': [
    ['focus=mars', 'T=1.88'],
    ['focus=neptune', 'T=164.80'],
    ['focus=jupiter', 'T^2=140.66 a^3=140.61'],
  ],
  'ac-circuits': [
    ['f=50,L=0.2', 'X_L=62.8'],
    ['L=0.2,C=10', 'f_0=112.5'],
  ],
  'rotational-motion': [
    ['mass=2,radius=1', '1.00'],
    ['mass=2,radius=1,torque=10', '10.00'],
    ['mass=2,radius=2,torque=10', '4.00 2.50'],
  ],
  'half-life': [
    ['halfLife=4,time=4', 'N=60.0'],
    ['halfLife=4,time=8', '2.00 25.0'],
  ],
  'photoelectric-effect': [
    ['metal=sodium,frequency=10', 'E=hf=4.14'],
    ['metal=sodium,frequency=10', '1.86'],
  ],
  'photosynthesis': [
    ['light=0,co2=60', '-0.35'],
    ['light=15,co2=60', 'O_2=0.01'],
  ],
  'osmosis': [
    ['outside=50', 'volume=100\\%'],
    ['outside=100', 'volume=50\\%'],
  ],
  'dna-genetics': [
    ['mother=Tt,father=tt', 'tall:short=2:2'],
  ],
  'logic-gates': [
    ['gate=AND,a=1,b=0', 'Y=0'],
    ['gate=OR,a=1,b=0', 'Y=1'],
    ['gate=NAND,a=1,b=1', 'Y=0'],
    ['gate=NOR,a=0,b=0', 'Y=1'],
  ],
  'neural-network': [
    ['dataset=or,w1=1,w2=1,b=-0.5', '100%'],
    ['dataset=nand,w1=-1,w2=-1,b=1.5', '100%'],
    ['dataset=xor,w1=1,w2=1,b=-0.5', '75%'],
  ],
  'ph-scale': [
    ['ph=7', 'pH=7.0 Neutral'],
    ['ph=2', 'Litmus:red'],
    ['ph=4', '10^{-4}'],
    ['ph=10', 'Turmeric:reddish'],
  ],
  'balancing-equations': [
    ['reaction=propane,c1=1,c2=5,c3=3,c4=4', 'C:3=3 H:8=8 O:10=10'],
    ['reaction=ethane,c1=2,c2=7,c3=4,c4=6', 'C:4=4 H:12=12 O:14=14'],
    ['reaction=photosynthesis,c1=6,c2=6,c3=1,c4=6', 'C:6=6 H:12=12 O:18=18'],
  ],
  'atomic-explorer': [
    ['element=6', 'Z=6'],
    ['element=11,neutrons=12', 'A=23'],
    ['element=17', '2,8,7'],
    ['element=6,neutrons=8', 'A=14'],
  ],
  'periodic-trends': [
    ['z=3', '167'],
    ['z=11', 'group=1 period=3'],
    ['z=19', '243'],
  ],
  'gas-laws': [
    ['amount=1,pressure=100,temp=300', '24.9'],
  ],
  'titration-lab': [
    ['acidVol=25,baseVol=0', 'colourless'],
    ['acidVol=25,baseVol=25', '7.00'],
    ['acidVol=25,baseVol=0', '1.00'],
    ['acidVol=25,baseVol=20', '1.95'],
  ],
  'solutions-concentration': [
    ['solute=glucose,mass=90,volume=2', '0.25'],
    ['solute=urea,mass=60,volume=0.5', '2.00'],
  ],
  'carbon-compounds': [
    ['carbons=1', '16g/mol'],
    ['carbons=4', 'C_{4}H_{10}'],
    ['carbons=3', 'M=44'],
  ],
  'mole-concept': [
    ['substance=water,mass=36', '2.00'],
    ['substance=carbondioxide,mass=44', '1.00'],
    ['substance=oxygen,mass=16', '3.01'],
    ['substance=glucose,mass=45', '0.25'],
    ['substance=carbondioxide,mass=32', '0.73'],
  ],
  'molecular-viewer': [
    ['molecule=ethene', '6atoms'],
    ['molecule=benzene', 'M=78'],
  ],
  'chemical-equilibrium': [
    ['kf=0.6,kr=0.3', '=2.00'],
    ['kf=1.2,kr=0.6', '=2.00'],
  ],
  'times-tables': [
    ['rows=4,cols=6', '4times6=24'],
    ['rows=5,cols=3', '5times3=15'],
    ['rows=7,cols=3', '7times3=21'],
    ['rows=8,cols=1', '8times1=8'],
    ['rows=7,cols=8', '7times8=56'],
  ],
  'clock-time': [
    ['hour=4,minute=0', "4o'clock"],
    ['hour=7,minute=30', '7{:}30 halfpast7'],
    ['hour=9,minute=45', 'quarterto10'],
  ],
  'area-perimeter': [
    ['length=6,width=4', 'area=6times4=24'],
    ['length=6,width=4', 'Perimeter=20cm'],
    ['length=5,width=5', 'Area=25cm²'],
    ['length=5,width=4', 'Area=20cm²'],
  ],
  'states-of-matter': [
    ['temp=0', 'meltingpoint'],
    ['temp=100', 'boilingpoint'],
    ['temp=25', 'liquid(water)'],
  ],
  'day-night': [
    ['hour=12', 'noon'],
    ['hour=18', 'sunset'],
  ],
  'food-chain': [
    ['habitat=grassland,removed=2', 'more▲'],
  ],
  'money': [
    ['price=8,paid=10', '10-8=2'],
    ['price=45,paid=30', '45-30=15'],
    ['price=64,paid=100', '100-64=36'],
  ],
  'water-cycle': [
    ['heat=6,wind=5', '{land}{3}'],
  ],
  'magnets': [
    ['thing=north,distance=5', 'push'],
    ['thing=south,distance=5', 'pull'],
    ['thing=iron,distance=5', 'pull'],
    ['thing=copper,distance=1', 'noforce'],
    ['thing=south,distance=4', 'strength=6'],
  ],
  'light-shadow': [
    ['material=wood', 'darkshadow'],
    ['distance=25,height=15', 'Shadow=60cm'],
    ['distance=50,height=15', 'Shadow=30cm'],
    ['distance=20,height=10', 'Shadow=50cm'],
  ],
  'filters': [
    ['circuit=low,R=1000,C=100', '1592Hz'],
    ['circuit=low,f=1590,R=1000,C=100', '0.707 -3.0dB'],
    ['circuit=low,R=2000,C=100', '796Hz'],
    ['circuit=low,f=1590,R=1000,C=100', 'varphi=-45.0'],
    ['circuit=band,C=100,L=100', '1592Hz'],
  ],
  'beam-bending': [
    ['support=simple,load=10,span=4,at=2', '↑5.0kN'],
    ['support=simple,load=10,span=4,at=2', 'M_{max}=10.0'],
    ['support=simple,load=10,span=4,at=1', '↑7.5kN ↑2.5kN'],
    ['support=cantilever,span=2,load=5,at=2', 'M_{max}=10.0'],
  ],
  'pid-control': [
    ['kp=4,ki=0,kd=0', 'errorleft=19.9'],
    ['kp=1,ki=20,kd=0', 'Unstable!'],
  ],
  'gears': [
    ['n1=12,n2=36', '{36}{12}=3'],
    ['n1=12,n2=36,speed=60', '20rpm'],
    ['n1=12,n2=36,torque=5', '15N·m'],
    ['n1=12,n2=36,idler=yes,speed=60', '20rpm'],
    ['torque=5,speed=60', 'power=31.4'],
    ['n1=30,n2=10,speed=30', '90rpm'],
  ],
  'truss-bridge': [
    ['load=100,at=2', '↑50kN'],
    ['load=100,at=1', '↑75kN ↑25kN'],
    ['load=100,at=2,panel=4,height=3', 'largestpush=133.3'],
    ['load=100,at=2,panel=4,height=6', 'largestpush=66.7'],
    ['load=200,at=2,panel=4,height=3', 'largestpush=266.7'],
  ],
  'rectifier': [
    ['circuit=half,peak=12,capacitor=0', 'ripple=11.30V'],
    ['circuit=bridge,peak=12,capacitor=0', 'ripple=10.60V'],
    ['circuit=bridge,peak=12,capacitor=0', 'average=6.29V'],
    ['circuit=half,peak=12,load=500,capacitor=1000', 'ripple=0.42V'],
    ['circuit=bridge,peak=12,load=500,capacitor=500', 'ripple=0.38V'],
  ],
  'op-amp': [
    ['circuit=inverting,rin=10,rf=50', '=-5'],
    ['circuit=noninverting,rin=10,rf=90', '=10'],
    ['circuit=inverting,rin=10,rf=50,amplitude=3', '=12.0V clippedatthesupply'],
    ['circuit=summing,rin=10,rf=20,amplitude=1,second=2', '=6.0V'],
    ['circuit=noninverting,rin=10,rf=30', '=4'],
    ['circuit=noninverting,amplitude=5,rin=50,rf=70', '=2.4 =12.0V'],
  ],
  'transistor-amplifier': [
    ['bias=30,signal=10,beta=100,rc=2', '=3.00mA'],
    ['bias=30,signal=10,beta=100,rc=2', '=6.0V'],
    ['bias=0,signal=0,beta=100,rc=2', '=12.0V'],
    ['bias=100,signal=0,beta=100,rc=2', '=0.2V'],
    ['bias=30,signal=10,beta=100,rc=2', 'clean,4.0V'],
    ['bias=5,signal=10,beta=100,rc=2', 'topcutoff distorted'],
    ['bias=30,signal=10,beta=200,rc=2', '=0.2V distorted'],
  ],
  'transformer': [
    ['v1=230,n1=460,n2=24', 'V_2=12V'],
    ['supply=dc', 'V_2=0V'],
    ['v1=20,n1=100,n2=1000,load=200', 'V_2=200V'],
    ['v1=230,n1=1000,n2=100,load=10,efficiency=100', 'I_1=0.23A'],
    ['v1=120,n1=500,n2=100,load=12,efficiency=80', '60W 48W'],
    ['v1=120,n1=500,n2=100,load=12,efficiency=80', 'V_2=24V I_1=0.5A'],
  ],
  'three-phase': [
    ['connection=star', 'sumofthethree=0'],
    ['connection=star,line=400,resistance=40', '=231V'],
    ['connection=delta,line=400,resistance=40', 'V_L=400V'],
    ['connection=star,line=208,resistance=20', '=120V'],
    ['connection=delta,line=400,resistance=40', '10.00A 17.32A'],
    ['connection=star,line=400,resistance=40', '=4.00kW'],
    ['connection=delta,line=400,resistance=40', '=12.00kW'],
  ],
  'mohrs-circle': [
    ['sx=60,sy=-20,txy=30,angle=0', '_{max}=50MPa'],
    ['sx=60,sy=-20,txy=30,angle=0', '_1=70 _2=−30'],
    ['sx=80,sy=0,txy=0,angle=45', '_{max}=40MPa =−40MPa'],
    ['sx=50,sy=50,txy=0,angle=30', '_{max}=0MPa'],
    ['sx=0,sy=0,txy=40,angle=45', '_1=40 _2=−40'],
  ],
  'heat-engine': [
    ['cycle=carnot,hot=600,cold=300', '=50.0'],
    ['cycle=otto,ratio=9', '=58.5'],
    ['cycle=diesel,ratio=9,hot=1800', '=48.5'],
    ['cycle=diesel,ratio=18,hot=1800', '=63.7'],
  ],
  'pipe-flow': [
    ['fluid=water,flow=1,wide=50,narrow=25', '_1=0.51 _2=2.04m/s'],
    ['fluid=water,flow=1,wide=50,narrow=25', '_2=148.1kPa'],
    ['fluid=oil,flow=1,wide=50,narrow=25', '=443 smooth(laminar)'],
    ['fluid=water,flow=2,wide=50,narrow=25', '_2=142.2kPa'],
  ],
  'vibration': [
    ['mass=1,stiffness=160,drive=1', '=2.01Hz'],
    ['mass=4,stiffness=160,drive=1', '=1.01Hz'],
    ['mass=1,stiffness=160,damping=6,drive=2', '=2.12'],
    ['mass=1,stiffness=160,damping=3,drive=5', '=0.19'],
    ['mass=2,stiffness=200,drive=1.6', '=1.59Hz'],
  ],
  'sampling': [
    ['signal=3,rate=8,bits=8', '256levels'],
    ['signal=20,rate=44,bits=8', '=40kHz rebuilt=20kHz'],
    ['signal=14,rate=16,bits=4', 'falsewave=2kHz'],
    ['signal=3,rate=8,bits=8', '64kbit/s'],
  ],
  'flip-flops': [
    ['circuit=d,first=1,pulses=1', 'Q=1'],
    ['circuit=jk,first=1,second=1,pulses=5', 'Q=1 toggle'],
    ['circuit=counter,bits=3,first=1,pulses=8', '000_2=0 =7'],
    ['circuit=counter,bits=3,first=1,pulses=5', '101_2=5'],
    ['circuit=shift,bits=4,first=1,pulses=2', '=1100'],
    ['circuit=counter,bits=4,first=1,pulses=20', '0100_2=4'],
  ],
  'root-locus': [
    ['plant=third,a=1,b=4,gain=30', 'unstable s=0.16'],
    ['plant=second,a=2,gain=10', 's=-1.00 3.00j'],
    ['plant=second,a=4,gain=4', 's=-2.00'],
    ['plant=second,a=2,gain=10', 'overshoot=35'],
    ['plant=second,a=2,gain=50', 's=-1.00 7.00j stable'],
    ['plant=third,a=1,b=4,gain=20', 'ontheedge =20'],
    ['plant=third,a=1,b=4,gain=20', 's=0.00 2.00j'],
    ['plant=zero,a=1,b=4,gain=100', 'stableforevery'],
  ],
  'graph-paths': [
    ['method=dijkstra,map=1,step=2', 'visitingC'],
    ['method=dijkstra,map=1,step=10', '21km'],
    ['method=dijkstra,map=4,step=10', '21km'],
  ],
  'motion-graphs': [
    ['start=0,speed=6,acceleration=0,time=5', 'v=u+at=6 =30.0m'],
    ['start=0,speed=5,acceleration=2,time=4', '=13.0m/s'],
    ['start=0,speed=0,acceleration=2,time=5', '=25.0m =10.0m/s'],
    ['start=0,speed=10,acceleration=-2,time=5', '=0.0m/s'],
    ['start=0,speed=10,acceleration=-2,time=5', '=25.0m'],
  ],
  'electric-field': [
    ['q1=2,q2=3,d=1', '=53.9mN'],
    ['q1=2,q2=3,d=2', '=13.5mN'],
    ['q1=5,q2=0,d=2,x=0,y=0', 'E=45.0kN/C'],
    ['q1=3,q2=-3,d=2,x=0,y=0', 'V=0.0kV E=53.9kN/C'],
    ['q1=4,q2=1,d=3,x=0.5,y=0', 'E=0.0kN/C'],
  ],
  'magnetic-current': [
    ['view=wire,current=5,distance=10', '=10.0µT'],
    ['view=force,current=5,magnet=200', 'F=100mN'],
    ['view=coil,current=5,turns=100', '=6.28mT'],
    ['view=motor,current=5,magnet=200,turns=100', '=0.50N·m'],
  ],
  'heating-curve': [
    ['mode=heat,substance=water,mass=0.5,power=1000,start=20,time=10', 'T=100.0'],
    ['mode=heat,substance=water,mass=1,power=1000,start=20,time=5', '=300kJ'],
    ['mode=mix,substance=water,mass=1,hot=80', '50.0'],
  ],
  'reaction-rate': [
    ['order=1,temperature=25,catalyst=yes', '=13.8s'],
    ['order=1,temperature=25,amount=1', '=69.3s'],
    ['order=1,temperature=25,amount=2', '=69.3s'],
    ['order=0,temperature=25,amount=2,time=200', '[A]=0.00 =100.0s'],
  ],
  'reactivity-series': [
    ['mode=salt,metal=fe,other=cu,time=20', 'Fe+Cu'],
    ['mode=salt,metal=ag,other=cu', 'noreaction'],
    ['mode=salt,metal=zn,other=cu', 'Zn+Cu +Cu'],
    ['mode=cell,metal=zn,other=cu', '=1.10V Zn'],
    ['mode=salt,metal=al,other=cu', '2\\,Al+3\\,Cu'],
  ],
  'separating-mixtures': [
    ['mixture=sand,method=filter', 'Sandstaysinthepaper'],
    ['mixture=iron,method=magnet', 'Ironstickstothemagnet'],
    ['mixture=salt,method=filter', 'runsthroughthepapertoo'],
    ['mixture=salt,method=distil', 'Purewaterdripsout'],
    ['mixture=alcohol,method=distil,progress=40', 'T=78'],
    ['mixture=ink,method=paper,progress=80', '{4.4}{8.0} =0.55'],
  ],
  'reaction-energy': [
    ['reaction=ammonium,amount=0.2,water=200', '=-6.1 takesinheat'],
    ['reaction=neutral,amount=0.1,water=200', '=5.71kJ'],
    ['reaction=neutral,amount=0.1,water=200', '=+6.8'],
  ],
  'cell-division': [
    ['kind=meiosis,stage=8,pairs=2', '4cells 2chromosomes'],
    ['kind=mitosis,stage=3', 'Metaphase'],
    ['kind=mitosis,stage=4,pairs=2', 'Anaphase 8chromosomes'],
    ['kind=meiosis,stage=2', 'ProphaseI'],
  ],
  'heart': [
    ['rate=70,stroke=70', '=4.90L/min'],
    ['rate=50,stroke=100', '=1.20s'],
    ['activity=athlete', '=5.00L/min'],
    ['activity=run', '=17.60L/min 17s'],
  ],
  'natural-selection': [
    ['where=dark,start=5,eaten=0,generation=60', '=5.0'],
    ['where=change,start=5,eaten=20,generation=60', '=5.0'],
    ['where=dark,start=50,eaten=20,generation=1', '=55.6'],
  ],
  'reflex': [
    ['mode=reflex,distance=0.8,speed=60', '=26.7ms 55ms'],
  ],
  'pythagoras': [
    ['mode=squares,a=6,b=8', '36+64=100 =10'],
    ['mode=squares,a=5,b=12', '25+144=169 =13'],
    ['mode=ratios,a=4,b=3', '=0.600 =0.800 =0.750'],
    ['mode=tower,far=40,angle=45', '=41.5m'],
  ],
  'two-lines': [
    ['m1=2,c1=1,m2=2,c2=4', 'parallel:nosolution'],
    ['m1=2,c1=1,m2=-1,c2=4', 'x=1,y=3'],
    ['m1=2,c1=1,m2=2,c2=1', 'endlesssolutions'],
  ],
  'solids': [
    ['solid=cuboid,a=6,b=4,h=5', 'V=120cm^3'],
    ['solid=cuboid,a=6,b=4,h=5', 'A=148cm^2'],
    ['solid=cylinder,a=3,h=7', 'V=197.9cm^3'],
    ['solid=cone,a=3,h=4', '=5\\A slant5.0cm'],
    ['solid=sphere,a=3', 'V=113.1cm^3 A=113.1cm^2'],
  ],
  'sequences': [
    ['kind=arithmetic,first=3,difference=4,n=10', '=39'],
    ['kind=arithmetic,first=1,difference=1,n=20', '=210'],
    ['kind=geometric,first=2,ratio=2,n=8', '=256'],
    ['kind=interest,rate=10,n=2', '=1210 1200'],
    ['kind=arithmetic,first=5,difference=3,n=7', '=23'],
    ['kind=interest,rate=8,n=9', '=1999'],
  ],
  'angles-symmetry': [
    ['mode=angle,angle=90', 'rightangle'],
    ['mode=angle,angle=135', 'obtuseangle'],
    ['mode=mirror,shape=square,line=45', '=4 fits'],
    ['mode=mirror,shape=rectangle,line=0', '=2 fits'],
    ['mode=mirror,shape=parallelogram,line=0', '=0 doesnotfit'],
    ['mode=mirror,shape=hexagon,line=90', '=6 fits'],
  ],
  'number-zoom': [
    ['mode=add,a=4,b=-7', '=-3'],
    ['mode=add,a=-3,b=5', '=2'],
    ['mode=zoom,x=3.47', '\\dfrac{7}{100}'],
    ['mode=subtract,a=2,b=-5', '2+5=7'],
    ['mode=zoom,x=3.475', '\\dfrac{5}{1000}'],
    ['mode=zoom,x=3.407', '3.407=3'],
  ],
  'data-charts': [
    ['chart=bar,mango=8,apple=5,banana=6,grapes=3,guava=2', 'Mangoleads'],
    ['chart=bar,mango=8,apple=5,banana=6,grapes=3,guava=2', '=24'],
    ['chart=pie,mango=8,apple=5,banana=6,grapes=3,guava=2', 'Banana:25%'],
  ],
  'digestion-breathing': [
    ['mode=food,place=1', 'Mouth'],
    ['mode=food,place=3', 'Stomach'],
    ['mode=food,place=4', 'Smallintestine'],
    ['mode=food,place=5', 'Largeintestine'],
    ['mode=air,rate=15,depth=0.5', '=7.5L/min'],
    ['mode=air,rate=40,depth=2.5', '=100.0L/min'],
  ],
  'eye-prism': [
    ['mode=eye,eye=short,strength=2,glasses=0,distance=6', 'infrontoftheretina'],
    ['mode=eye,eye=short,strength=2,glasses=-2,distance=6', 'Sharp'],
    ['mode=prism,material=crown,apex=60,incidence=50', 'Violetisbentmore'],
    ['mode=eye,eye=short,strength=2,glasses=-2,distance=6', '=-2.0D Sharp'],
    ['mode=eye,eye=old,glasses=1.5,distance=0.4', 'Sharp'],
    ['mode=prism,material=crown,apex=60,incidence=50', 'n=1.515 n=1.530'],
  ],
  'levers-pressure': [
    ['mode=lever,left=6,leftAt=2,right=4,rightAt=3', 'Inbalance'],
    ['mode=depth,liquid=water,depth=10', '=98.0kPa'],
    ['mode=press,push=100,large=100', '=2000N'],
  ],
  'atom-light': [
    ['from=3,to=2', 'sentout'],
    ['from=1,to=3', 'takenin'],
    ['from=3,to=2', '−3.40eV'],
    ['from=3,to=2', '=1.89eV'],
    ['from=3,to=2', '=656nm'],
    ['from=4,to=2', '=486nm'],
    ['from=2,to=1', '−13.61eV'],
  ],
  'organic-molecules': [
    ['family=alkane,carbons=1', 'CH_{4} methane'],
    ['family=alkane,carbons=4', 'C_{4}H_{10} butane'],
    ['family=alkene,carbons=2', 'ethene'],
    ['family=acid,carbons=2', 'ethanoicacid C_{2}H_{4}O_{2}'],
    ['family=alcohol,carbons=2,position=1', '78°C ethanol'],
    ['family=alcohol,carbons=3,position=2', 'propan-2-ol'],
  ],
  'dna-protein': [
    ['base=A,place=21', 'nottheprotein GAA'],
    ['base=T,place=20', 'Glutamicacid Valine'],
    ['base=T,place=19', 'stopstooearly'],
  ],
  'enzymes': [
    ['enzyme=amylase,temperature=39,ph=7,amount=2', 'heat100\\%'],
    ['enzyme=amylase,temperature=60,ph=7,amount=20', 'haslostitsshape =0\\%'],
    ['enzyme=pepsin,axis=ph,temperature=39,ph=2,amount=20', 'pH100\\%'],
    ['enzyme=amylase,temperature=39,ph=7,amount=2', '=50\\%'],
    ['enzyme=amylase,temperature=39,ph=7,amount=6', '=75\\%'],
  ],
  'epidemic': [
    ['spread=4,days=8,vaccinated=76', 'diesoutbyitself'],
    ['spread=4,days=8,vaccinated=75', '=75\\%'],
    ['disease=measles,vaccinated=94', '=93\\%'],
    ['spread=3,days=8,vaccinated=40', '=1.80'],
  ],
  'kidneys': [
    ['drink=1.5,sweat=0.5,salt=5', '178.5 =1.50L'],
    ['drink=1,sweat=3,salt=5', '100%'],
    ['drink=1,sweat=3,salt=5', '−2.14L'],
  ],
  'circle-theorems': [
    ['mode=centre,a=180,b=0,p=80', '=90^\\circ'],
    ['mode=centre,a=210,b=330,p=80', '=60^\\circ'],
    ['mode=cyclic,a=210,b=330,p=80,q=270', '85° 95°'],
    ['mode=tangent,far=26', '=24.0cm'],
    ['mode=tangent,far=26', '=24.0cm'],
    ['mode=similar,ratio=0.5', '{6}{12} {5}{10} {4}{8}'],
    ['mode=similar,ratio=0.5', '=0.25'],
  ],
  'correlation': [
    ['data=phone,outlier=no,spread=8', 'negativecorrelation'],
    ['data=study,outlier=no,spread=0', 'r=1.00'],
    ['data=study,outlier=yes,spread=8,class=1', 'r=0.44'],
  ],
  'optimum-slopes': [
    ['mode=fence,fence=40,side=10', '40-4x=0 =200'],
    ['mode=fence,fence=40,side=10', '=200'],
    ['mode=box,sheet=30,cut=5', '=2000cm^3'],
    ['mode=box,sheet=30,cut=5', '(30-6x)=0'],
    ['mode=field,law=growth,first=1', 'y(10)=54.6'],
    ['mode=field,law=growth,first=1', 'y(10)=54.6'],
    ['mode=field,law=cooling,first=8', 'y(10)=2.0'],
  ],
  'counting-trees': [
    ['mode=tree,red=3,blue=2,back=no', '3/5'],
    ['mode=tree,red=3,blue=2,back=no', '2/4'],
    ['mode=tree,red=3,blue=2,back=no', '3/5=60.0%'],
    ['mode=choose,n=6,k=2', '=15'],
    ['mode=choose,n=6,k=2', '=30'],
    ['mode=binomial,n=3,k=3,p=50', '12.5% =0.125'],
    ['mode=binomial,n=6,k=2,p=50', '23.4%'],
  ],
}

const plain = (tex: string) =>
  tex
    .replace(/\\(?:text|mathrm)\{([^}]*)\}/g, '$1')
    .replace(/\\theta/g, 'θ')
    .replace(/\\(?:qquad|quad| )/g, ' ')
    .replace(/\\(sin|cos|det|sigma|times)/g, '$1')
    .replace(/\s+/g, '')

test.describe('Worksheet answers match the simulation', () => {
  for (const [id, readings] of Object.entries(READINGS)) {
    test(id, async ({ page }) => {
      for (const [settings, shows] of readings) {
        const query = new URLSearchParams(settings.split(',').map((pair) => pair.split('=')))
        await openSim(page, id, `?${query}`)
        // Some simulations take a moment to settle, such as a cell losing water.
        await expect
          .poll(
            async () => {
              const shown = plain(await equation(page)) + '|' + canvasText(await latestFrame(page)).replace(/\s+/g, '')
              return shows.split(' ').filter((part) => !shown.includes(part))
            },
            { message: `${settings} should show ${shows}`, timeout: 15000 },
          )
          .toEqual([])
      }
    })
  }
})

test('every worksheet is complete in both languages', () => {
  for (const { id } of sims) {
    const en = worksheets[id]
    const hi = worksheetsHi[id]
    expect(en.questions.length, id).toBe(10)
    expect(new Set(en.questions.map(([question]) => question)).size, id).toBe(10)
    for (const part of ['objectives', 'activity', 'questions'] as const) expect(hi[part].length, `${id} ${part}`).toBe(en[part].length)
    hi.questions.forEach(([question], i) => expect(question, `${id} question ${i + 1}`).toMatch(/[\u0900-\u097f]/))
  }
})

test.describe('Teacher page', () => {
  test('search, class and subject narrow the list', async ({ page }) => {
    await page.goto('/teachers/')
    const rows = page.locator('.ws-row:visible')
    await expect(rows).toHaveCount(sims.length)
    await page.fill('#ws-search', 'lens')
    await expect(rows).toHaveCount(1)
    await page.fill('#ws-search', '')
    await page.selectOption('#ws-class', '1')
    await page.selectOption('#ws-subject', 'math')
    // Number line, place value, shapes and money.
    await expect(rows).toHaveCount(4)
    await page.selectOption('#ws-subject', 'physics')
    await expect(rows).toHaveCount(0)
    await expect(page.locator('#ws-count')).toContainText('No worksheet matches')
  })

  test('the student copy hides the answers and the teacher copy shows them', async ({ page }) => {
    await page.goto('/teachers/')
    await page.click('.ws-row[href="#unit-circle"]')
    await expect(page.locator('.questions > li')).toHaveCount(10)
    await expect(page.locator('.answer')).toHaveCount(0)
    expect(await page.locator('.ws').textContent()).not.toContain('3π/2')
    expect(await page.locator('.questions .line').count()).toBeGreaterThanOrEqual(10)
    await expect(page.locator('.ws-who')).toContainText('Name')

    await page.click('.copies a >> text=With answers')
    await expect(page.locator('.answer')).toHaveCount(10)
    await expect(page.locator('.ws')).toContainText('3π/2')
    await expect(page.locator('.ws table')).toContainText('CBSE')
    await expect(page).toHaveTitle(/answers/)

    await page.click('.back')
    await expect(page.locator('#list')).toBeVisible()
    await expect(page.locator('#sheet')).toBeHidden()
    await page.goBack()
    await expect(page.locator('.answer')).toHaveCount(10)
  })

  test('only the sheet is printed, on white paper, from dark mode too', async ({ page }) => {
    await page.goto('/teachers/#ph-scale')
    await page.emulateMedia({ media: 'print' })
    for (const part of ['.site-header', '.sheet-bar', '.site-footer', '#list']) await expect(page.locator(part)).toBeHidden()
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.locator('.ws')).toHaveCSS('color', 'rgb(22, 32, 46)')
  })

  test('a Hindi worksheet links to the Hindi simulation', async ({ page }) => {
    await page.goto('/teachers/?lang=hi#gas-laws')
    await expect(page.locator('.questions')).toContainText('केल्विन')
    await expect(page.locator('.ws-link a')).toHaveAttribute('href', '/sims/gas-laws/?lang=hi')
  })

  for (const lang of ['en', 'hi']) {
    test(`a student copy fits two pages and an answer copy one (${lang})`, async ({ page }) => {
      await page.emulateMedia({ media: 'print' })
      // The width of US Letter between the margins; A4 is a little narrower but longer.
      await page.setViewportSize({ width: 710, height: 1000 })
      await page.goto(`/teachers/?lang=${lang}`)
      await expect(page.locator('.ws-row')).toHaveCount(sims.length)
      const byHeight = await page.evaluate(async (ids) => {
        const sizes: { hash: string; height: number }[] = []
        for (const hash of ids.flatMap((id) => [id, `${id}/answers`])) {
          location.hash = hash
          await new Promise((done) => addEventListener('hashchange', done, { once: true }))
          sizes.push({ hash, height: document.querySelector<HTMLElement>('.ws')!.offsetHeight })
        }
        return sizes.sort((a, b) => b.height - a.height)
      }, sims.map((sim) => sim.id))
      // Printing takes a while, so only the longest of each kind go through it.
      const longest = [byHeight.filter((s) => !s.hash.includes('/')), byHeight.filter((s) => s.hash.includes('/'))]
      for (const { hash } of longest.flatMap((sizes) => sizes.slice(0, 3))) {
        await page.goto(`/teachers/?lang=${lang}#${hash}`)
        await expect(page.locator('.ws')).toBeVisible()
        for (const format of ['A4', 'Letter']) {
          const pdf = (await page.pdf({ format })).toString('latin1')
          expect(pdf.match(/\/Type\s*\/Page\b/g)!.length, `${hash} on ${format}`).toBeLessThanOrEqual(hash.includes('/') ? 1 : 2)
        }
      }
    })
  }
})
