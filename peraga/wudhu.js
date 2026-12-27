/* Peragaan 3D wudhu: jalan cerita tiap gerakan. Dipakai pemutar.js. */
PERAGA.wudhu=kanvas=>{
const{DATA_TANGAN,DATA_KAKI,DATA_KEPALA,Tangan,Bagian,uraiB64,kapsulDunia,geoBagian}=PERAGA;
// Letak sendi hasil hitungan opt.js (jari tidak saling menembus). Titik 0 = pergelangan tangan yang dibasuh.
const POSE_T={"selaDalam": {"pos": [-0.006, 0.048, 0.02], "arah": [-0.281, 0.074, 0], "puntir": 0, "perg": [0.093, -0.008, 0], "siku": 0.35, "jari": [[-0.112, 0.1, 0.1, 0.141], [0.342, -0.033, 0.647, 0.136], [0.233, -0.011, 1.004, 0.046], [0.098, 0.137, 0.538, -0.029], [-0.019, 0.234, 0.141, 0.291]]}, "selaTengah": {"pos": [-0.006, 0.047, 0.01], "arah": [-0.295, 0.081, -0.007], "puntir": 0, "perg": [0.094, -0.007, 0], "siku": 0.35, "jari": [[-0.112, 0.1, 0.1, 0.141], [0.346, 0.128, 0.786, 0.154], [0.222, 0.226, 0.914, 0.029], [0.085, 0.215, 0.839, -0.062], [-0.076, 0.234, 0.141, 0.291]]}, "selaUjung": {"pos": [-0.007, 0.046, -0.012], "arah": [-0.303, 0.093, 0.02], "puntir": 0, "perg": [0.099, -0.011, 0], "siku": 0.35, "jari": [[-0.112, 0.1, 0.1, 0.141], [0.394, 0.804, 0.268, 0.207], [0.331, 0.971, 0.451, 0.016], [0.099, 0.788, 0.421, -0.17], [-0.076, 0.234, 0.141, 0.291]]}, "gosokA": {"pos": [-0.064, 0.045, 0.032], "arah": [0.037, -0.778, 0.25], "puntir": 0, "perg": [-0.144, -0.06, 0], "siku": 0.35, "jari": [[-0.207, 0.1, 0.1, -0.512], [-0.039, 0.019, 0.017, 0.042], [-0.088, 0.025, 0.042, 0.072], [-0.208, 0, 0.038, 0.134], [-0.258, 0.152, 0.097, 0.223]]}, "gosokB": {"pos": [-0.047, 0.042, -0.012], "arah": [-0.07, -0.438, 0.11], "puntir": 0, "perg": [-0.036, -0.144, 0], "siku": 0.35, "jari": [[0.023, 0.1, 0.1, -0.343], [-0.152, 0.035, 0.051, 0.009], [-0.151, 0.042, 0.061, 0.032], [-0.219, 0, 0.04, 0.066], [0.01, 0.141, 0.093, 0]]}, "lengan1": {"pos": [-0.066, 0.042, 0.046], "arah": [0.021, -1.233, 0.094], "puntir": 0, "perg": [0.053, 0.031, 0], "siku": 0.35, "jari": [[-0.208, 0.803, 0.802, -0.511], [1.077, 0.841, 0.729, -0.302], [1.127, 0.899, 0.66, -0.301], [0.884, 1.052, 0.549, -0.271], [0.449, 1.021, 0.592, -0.122]]}, "lengan2": {"pos": [-0.026, 0.054, 0.162], "arah": [0.05, -0.873, 0.347], "puntir": 0, "perg": [0.021, -0.07, 0], "siku": 0.35, "jari": [[0.486, 0.804, 0.523, -0.513], [1.105, 0.603, 0.443, -0.303], [0.872, 0.805, 0.701, -0.3], [0.694, 0.869, 0.514, 0.216], [-0.047, 0.922, 0.587, 0.3]]}, "lengan3": {"pos": [-0.007, 0.058, 0.226], "arah": [0.033, -1.442, 0.104], "puntir": 0, "perg": [0.047, 0.011, 0], "siku": 0.35, "jari": [[-0.205, 0.443, 0.222, -0.317], [0.949, 0.384, 0.381, -0.031], [1.03, 0.398, 0.431, -0.3], [0.919, 0.439, 0.367, -0.103], [0.562, 0.577, 0.375, -0.04]]}, "lengan4": {"pos": [0.014, 0.059, 0.298], "arah": [-0.058, -1.13, -0.158], "puntir": 0, "perg": [0.04, -0.012, 0], "siku": 0.35, "jari": [[0.381, 0.53, 0.781, -0.501], [0.877, 0.611, 0.436, -0.001], [0.84, 0.493, 0.516, -0.287], [0.674, 0.541, 0.42, 0.045], [0.292, 0.523, 0.381, 0.167]]}, "kanan": {"pos": [0, 0, 0], "arah": [0, 0.28, 0], "puntir": 0, "perg": [0, 0, 0], "siku": 0.35, "jari": [[0, 0, 0, 0.15], [0.08, 0.1, 0.05, 0.19], [0.06, 0.08, 0.05, 0.05], [0.06, 0.08, 0.05, -0.1], [0.08, 0.1, 0.05, -0.27]]}};
const POSE_KAKI={"sela3":{"pos":[0.0731,-0.0657,0.1845],"arah":[-0.1543,1.2546,1.7372],"puntir":-0.9224,"perg":[0.3329,0.3603,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.2129,1.5,0.85,0.0125],[0.592,0.9516,0.4297,0.1802]]},"sela2":{"pos":[0.0876,-0.0647,0.1871],"arah":[-0.1526,1.2719,1.7792],"puntir":-0.8864,"perg":[0.3447,0.376,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.0399,1.4863,0.85,0.1512],[0.6199,0.9465,0.436,0.1222]]},"sela1":{"pos":[0.1041,-0.0654,0.19],"arah":[-0.1503,1.2876,1.8303],"puntir":-0.885,"perg":[0.3525,0.3715,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.0478,1.4608,0.85,0.1537],[0.7188,0.9677,0.1584,0.0766]]},"sela0":{"pos":[0.1224,-0.0633,0.1912],"arah":[-0.1641,1.2869,1.8117],"puntir":-0.8725,"perg":[0.3578,0.3841,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.1215,1.5,0.85,0.0597],[0.7712,1.0086,0.0085,0.0658]]},"punggung":{"pos":[0.083,-0.0123,0.148],"arah":[0.2294,0.7717,0.5758],"puntir":0.3528,"perg":[-0.0165,-0.3106,0],"siku":1.4,"jari":[[-0.1484,0.2839,0.1875,-0.1969],[-0.1069,0.905,0.4812,-0.3006],[-0.2876,1.61,0.0612,-0.3288],[-0.0735,0.9069,0.3031,0.0209],[-0.0414,0.3963,0.2458,0.0234]]},"tumit":{"pos":[0.092,0.0008,-0.0984],"arah":[-0.5988,1.6568,-1.0545],"puntir":1.0062,"perg":[-0.2329,-0.0409,0],"siku":1.4,"jari":[[0.1784,0.827,0.8103,0.5597],[-0.2863,1.0547,0.4693,-0.2723],[-0.2933,1.4487,0.8979,-0.3262],[-0.2511,1.0779,0.4428,0.3008],[0.2956,0.4768,0.2588,0.0707]]},"mata":{"pos":[0.0968,0.0627,-0.0627],"arah":[-0.5998,1.1796,0.8771],"puntir":2.4386,"perg":[-0.233,-0.37,0],"siku":1.4,"jari":[[-0.0078,0.8135,0.8087,0.5029],[-0.2718,1.3278,0.5009,-0.2031],[-0.0908,1.3367,0.5818,-0.0132],[0.032,0.9907,0.4009,0.3002],[0.0076,0.743,0.361,0.3002]]},"betis":{"pos":[0.1061,0.1309,-0.068],"arah":[-0.6022,1.2396,0.7435],"puntir":2.4474,"perg":[-0.2507,-0.3558,0],"siku":1.4,"jari":[[-0.0004,0.8043,0.8027,0.4999],[-0.255,1.0872,0.4403,-0.0367],[-0.0617,1.1658,0.5094,0.0752],[0.0792,0.8409,0.3732,0.1752],[-0.1322,0.7591,0.3699,0.2472]]},"Bsela0":{"pos":[-0.0659,-0.0721,0.2347],"arah":[-2.5112,1.5978,-1.787],"puntir":2.3412,"perg":[-0.4267,-0.1552,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.3895,1.5,0.85,0.0074],[1.0423,0.5676,0.2026,0.0027]]},"Bsela1":{"pos":[-0.0885,-0.0778,0.2329],"arah":[-2.5265,1.605,-1.8203],"puntir":2.3172,"perg":[-0.4183,-0.1574,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.3499,1.5,0.85,0],[1.0105,0.5276,0.2591,-0.0716]]},"Bsela2":{"pos":[-0.1076,-0.0721,0.2337],"arah":[-2.4912,1.5968,-1.8169],"puntir":2.3293,"perg":[-0.4253,-0.1669,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.35,1.5,0.85,0],[0.8603,0.7713,0.0075,-0.2868]]},"Bsela3":{"pos":[-0.1258,-0.068,0.2288],"arah":[-2.5119,1.5843,-1.8033],"puntir":2.3256,"perg":[-0.4232,-0.1464,0],"siku":1.4,"jari":[[0.5,0.5,0.3,0.1],[1.45,1.6,0.9,0],[1.45,1.6,0.9,0],[1.35,1.5,0.85,0],[0.7083,0.9028,0.0053,-0.2985]]},"Bpunggung":{"pos":[-0.1062,-0.0401,0.1096],"arah":[0.5105,-1.4911,-2.0007],"puntir":1.855,"perg":[-0.1462,0.0945,0],"siku":1.4,"jari":[[-0.1071,0.106,0.2488,0.2976],[-0.2419,1.3036,0.4585,-0.3003],[-0.2948,1.6172,0.5854,-0.3132],[0.2269,0.7856,0.4132,0.0563],[-0.0484,0.6192,0.3067,-0.0818]]},"Btumit":{"pos":[-0.0881,0.0033,-0.1042],"arah":[-1.0229,-1.1285,0.8258],"puntir":0.9235,"perg":[-0.7124,-0.333,0],"siku":1.4,"jari":[[0.0689,0.8322,0.8153,0.552],[-0.2772,1.0634,0.4142,-0.1063],[-0.312,1.4602,1.0032,-0.3434],[-0.2492,1.3034,0.4672,0.1449],[0.3343,0.4559,0.2533,0.2155]]},"Bmata":{"pos":[-0.0747,0.0956,-0.0641],"arah":[-0.7452,-1.6903,0.3239],"puntir":1.5649,"perg":[0.0378,0.0331,0],"siku":1.4,"jari":[[-0.2098,0.8038,0.8051,0.3035],[-0.2861,1.3312,0.5103,-0.3185],[-0.06,1.5351,0.5216,-0.2461],[0.2194,1.1031,0.4356,0.2084],[0.3535,0.7835,0.3753,0.2104]]},"Bbetis":{"pos":[-0.0931,0.1515,-0.07],"arah":[-0.567,-1.6995,0.4235],"puntir":1.5761,"perg":[0.0001,0.0028,0],"siku":1.4,"jari":[[-0.1772,0.8127,0.8088,0.2185],[-0.2616,0.8613,0.9193,-0.3106],[-0.1245,1.212,0.573,-0.0665],[-0.0836,0.9538,0.3682,0.1296],[-0.0843,0.5802,0.307,0.0378]]}};
const POSE_KEPALA={"dahi":{"pos":[-0.0634,-0.069,0.092],"arah":[1.4858,4.0211,0.2076],"puntir":4.3097,"perg":[0.1271,-0.0808,0],"siku":2.2859,"jari":[[-0.1021,0.1,0.1,0.1],[-0.0405,0.3286,0.0954,-0.0265],[-0.0142,0.144,0.8682,0.0783],[-0.0963,0.3959,0.2184,0.2427],[-0.2638,0.7049,0.2531,0.3606]]},"pipi":{"pos":[-0.0646,-0.1188,0.0743],"arah":[1.3803,4.0121,0.2493],"puntir":4.3285,"perg":[0.1174,-0.0088,0],"siku":2.4573,"jari":[[0,0.1,0.1,0.1],[-0.1171,0.2816,0.1181,0.0701],[-0.297,0.6109,0.5871,0.3074],[-0.0642,0.3661,0.1488,0.2024],[-0.252,0.2684,0.1146,0.3211]]},"dagu":{"pos":[-0.0538,-0.1529,0.0294],"arah":[1.2826,3.88,0.1836],"puntir":4.3732,"perg":[0.2584,0.1082,0],"siku":2.5143,"jari":[[-0.0781,0.1,0.1,0.1],[-0.2081,0.1791,0.1627,0.0695],[-0.3868,0.5166,1.0114,0.3808],[-0.2587,0.5329,0.2247,0.2898],[-0.2555,0.3331,0.2176,0.3553]]},"tepi":{"pos":[-0.0703,-0.1124,0.0683],"arah":[1.4541,4.0131,0.6069],"puntir":4.3814,"perg":[-0.1263,0.1414,0],"siku":2.4811,"jari":[[0,0.1,0.1,0.1],[-0.0972,0.288,0.1106,0.0639],[-0.2832,0.7458,0.3865,0.348],[-0.2685,0.2908,0.1385,0.304],[-0.2481,0.2016,0.2351,0.084]]},"ubun":{"pos":[-0.0655,0.0091,0.1384],"arah":[0.9986,-0.9066,-4.0599],"puntir":4.1175,"perg":[-0.0863,0.309,0],"siku":2.1703,"jari":[[-0.2141,0.0745,0.8056,-0.3257],[-0.0766,0.2741,0.2973,-0.1346],[-0.3698,1.5102,-0.004,-0.3412],[0.0579,0.2234,0.1324,0.1865],[0.0017,0.2565,0.1183,0.2844]]},"puncak":{"pos":[-0.0696,0.0707,0.1219],"arah":[0.8047,-0.9859,-4.0142],"puntir":3.8641,"perg":[-0.2717,0.382,0],"siku":2.0181,"jari":[[-0.2094,-0.0872,0.8018,0.1776],[0.1354,0.4453,0.1893,-0.0329],[0.1295,0.6671,0.2338,0.194],[0.0713,0.5369,0.2098,0.2645],[-0.2557,0.7902,0.3626,0.322]]},"tengkuk":{"pos":[-0.1206,0.143,-0.0089],"arah":[0.3786,-1.1248,-3.3469],"puntir":4.1871,"perg":[-0.6141,0.5146,0],"siku":2.0393,"jari":[[-0.0165,0.1,0.1,0.1],[-0.0642,0.4292,0.1766,-0.0924],[0.0299,0.3792,0.3442,0.4259],[-0.2569,0.627,0.3432,0.3077],[-0.2517,-0.0007,-0.0002,0.1343]]},"telingaA":{"pos":[-0.1331,-0.046,0.0532],"arah":[-3.4242,2.0206,-0.7415],"puntir":1.2053,"perg":[0.1565,-0.4443,0],"siku":2.4709,"jari":[[0.6966,0.4357,-0.0063,-0.104],[1.3032,1.6182,1.0034,-0.4061],[0.9,0.9,0.5,0],[1.1,1.1,0.6,0],[1.2,1.1,0.6,0]]},"telingaB":{"pos":[-0.1461,-0.0356,0.0206],"arah":[-3.75,1.9972,-0.4587],"puntir":0.222,"perg":[0.2722,-0.3295,0],"siku":2.4586,"jari":[[0.7288,0.3737,-0.1077,-0.466],[0.8848,1.5879,1.0152,-0.284],[0.9,0.9,0.5,0],[1.1,1.1,0.6,0],[1.2,1.1,0.6,0]]},"telingaC":{"pos":[-0.1363,-0.0746,0.0571],"arah":[-3.7154,1.9156,-0.7522],"puntir":1.3575,"perg":[0.318,-0.3876,0],"siku":2.4813,"jari":[[0.6388,0.572,0.2507,-0.0059],[1.0796,1.6642,1.0594,-0.3241],[1.0072,0.9,0.5,0],[1.1,1.1,0.6,0],[1.2,1.1,0.6,0]]},"mulut":{"pos":[-0.1338,-0.0624,0.1476],"arah":[0.8798,-1.5395,1.9046],"puntir":1.7194,"perg":[0.8674,-0.2798,0],"siku":2.2402,"jari":[[0.3,0.5,0.4,0],[-0.1001,0.9838,0.6281,-0.1833],[-0.0877,0.8642,0.7204,0.0814],[1.1088,0.6699,0.387,0.0067],[0.9449,0.5976,0.3282,-0.0258]]},"hidung":{"pos":[-0.1325,-0.0429,0.165],"arah":[1.0453,-1.5654,1.7847],"puntir":1.7131,"perg":[0.9723,-0.3578,0],"siku":2.1162,"jari":[[0.3,0.5,0.4,0],[-0.2132,1.0946,0.6573,-0.0483],[-0.2116,0.9556,0.7006,0.1667],[0.9961,0.5654,0.3093,-0.0249],[0.8396,0.5738,0.3198,-0.022]]},"tadah":{"pos":[-0.083,-0.1767,0.1263],"arah":[0.9076,-2.2244,0.4975],"puntir":3.469,"perg":[0.4341,0.3777,0],"siku":2.4012,"jari":[[0.2,0.3,0.3,-0.1],[-0.0695,0.45,0.25,-0.0109],[-0.3077,0.5804,1.012,0.3028],[-0.0642,1.2014,0.25,0.2276],[0.9654,0.5351,0.25,0.0611]]},"doa":{"pos":[-0.1022,-0.2313,0.1617],"arah":[0.8168,-2.5191,0.3054],"puntir":3.408,"perg":[0.2947,0.3565,0],"siku":2.3075,"jari":[[0,0.1,0.1,0.05],[0.292,0.15,0.1,-0.0576],[0.4128,0.44,0.2187,0.3101],[0.3054,0.15,0.1,0.3018],[0.15,0.15,0.1,0]]},"buang":{"pos":[0.1226,-0.0754,0.1103],"arah":[0.5295,1.4554,-2.0752],"puntir":1.8491,"perg":[0.5145,0.0815,0],"siku":2.3943,"jari":[[0.5112,0.3108,0.1462,0.0639],[0.4513,0.6158,0.0186,-0.0099],[1.3689,1.1378,0.5,0.0232],[1.5052,1.5443,0.6,0.0629],[1.3631,1.2,0.6,0]]}};
// Alat bantu, panggung (dinding, bak, keran), kulit tangan, dan air. Dipakai semua adegan.
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const klem=(x,a,b)=>Math.min(b,Math.max(a,x)),halus=x=>{x=klem(x,0,1);return x*x*(3-2*x)};
const salin=o=>JSON.parse(JSON.stringify(o));
const geser=(p,x,y,z)=>{p=salin(p);p.pos[0]+=x;p.pos[1]+=y;p.pos[2]+=z;return p};
function ruasWaktu(K,t){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)];return[a[1],b[1],b===a?0:halus((t-a[0])/(b[0]-a[0]))]}
const nilai=(L,n,t)=>{if(!L[n])return 0;const[a,b,u]=ruasWaktu(L[n],t);return a+(b-a)*u};
const campur=(a,b,u)=>typeof a==='number'?a+(b-a)*u:Array.isArray(a)?a.map((v,i)=>campur(v,b[i],u)):Object.fromEntries(Object.keys(a).map(k=>[k,campur(a[k],b[k],u)]));

/* ---------- panggung ---------- */
const ren=new T.WebGLRenderer({canvas:kanvas,antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.02,12);
const lin=h=>new T.Color(h).convertSRGBToLinear();
scene.background=new T.Color(0x347e87);
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(5,16,10),new T.MeshBasicMaterial({color:lin(0x5f8f92),side:T.BackSide})));
 const jd=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 jd(-3,3,1.5,2.6,2,new T.Color(9,8,6.6));jd(3,2.6,-2,1.2,2.4,new T.Color(3,3.6,4));
 const pg=new T.PMREMGenerator(ren);scene.environment=pg.fromScene(e,.03).texture}
scene.add(new T.HemisphereLight(0xffffff,0xc9a27c,.28));
const sun=new T.DirectionalLight(0xfff0d8,.86);sun.position.set(-.7,1.3,.55);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-.55,right:.55,top:.55,bottom:-.55,near:.3,far:3});sun.shadow.bias=-.0006;sun.shadow.normalBias=.004;sun.shadow.radius=3;scene.add(sun,sun.target);
const soroti=(x,y,z)=>{sun.target.position.set(x,y,z);sun.position.set(x-.7,y+1.3,z+.55)};
// ubin dinding dan lantai: bintang delapan
function ubin(n){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#1a5f69';x.fillRect(0,0,256,256);
 const bin=(cx,cy,r,w)=>{x.fillStyle=w;for(const q of[0,PI/4]){x.save();x.translate(cx,cy);x.rotate(q);x.fillRect(-r,-r,2*r,2*r);x.restore()}};
 bin(128,128,66,'#5f9a9c');bin(128,128,60,'#1b6d77');bin(128,128,24,'#b98f4e');for(const[a,b]of[[0,0],[256,0],[0,256],[256,256]]){bin(a,b,50,'#5f9a9c');bin(a,b,45,'#15525c')}
 x.strokeStyle='#0d3f47';x.lineWidth=3;x.strokeRect(0,0,256,256);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const badan=(g,o,p)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial(o));if(p)m.position.set(...p);m.receiveShadow=true;scene.add(m);return m};
badan(new T.PlaneGeometry(4,4),{map:ubin(26),roughness:.45},[0,.6,-.62]);
const lantai=badan(new T.PlaneGeometry(4,4),{map:ubin(22),roughness:.55},[0,-.42,1.2]);lantai.rotation.x=-PI/2;
for(const[w,x,z,ry]of[[0x347e87,0,2.1,PI],[0x347e87,-1.9,1,PI/2],[0x347e87,1.9,1,-PI/2]]){const m=new T.Mesh(new T.PlaneGeometry(9,6),new T.MeshBasicMaterial({color:lin(w),fog:false}));m.position.set(x,.6,z);m.rotation.y=ry;scene.add(m)}
scene.fog=new T.Fog(0x347e87,1,2.4); // di r128 kabut dicampur sesudah penyandian warna, jadi tanpa lin()
// bak batu dan airnya
const bak=new T.Group();scene.add(bak);
{const pr=[[.0,-.4],[.25,-.4],[.33,-.33],[.36,-.235],[.375,-.225],[.42,-.225],[.432,-.235],[.42,-.3],[.34,-.42]].map(p=>new T.Vector2(...p));
 const b=badan(new T.LatheGeometry(pr,72),{color:lin(0xe8dcc4),roughness:.5,side:T.DoubleSide},[0,0,.02]);b.castShadow=true;bak.add(b)}
const riak=badan(new T.CircleGeometry(.345,64),{color:lin(0x3fa3b4),envMapIntensity:.45,roughness:.14,metalness:.1,transparent:true,opacity:.86},[0,-.285,.02]);riak.rotation.x=-PI/2;
riak.material.onBeforeCompile=q=>{q.uniforms.wk=riak.userData.wk={value:0};q.vertexShader='varying vec2 vp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position.xy;');
 q.fragmentShader='uniform float wk;varying vec2 vp;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>','float d=length(vp-vec2(0.,.02));float g=cos(d*150.-wk*9.)*exp(-d*7.)*.22;vec2 h=(vp-vec2(0.,.02))/max(d,.002)*g+vec2(sin(vp.y*60.+wk*1.7),cos(vp.x*52.-wk*1.3))*.03;normal=normalize(normal+(viewMatrix*vec4(h.x,0.,-h.y,0.)).xyz);')};
// keran kuningan
const keran=new T.Group();
{const bk=(...a)=>{const m=badan(...a);keran.add(m);return m};const kn={color:lin(0xd9a441),metalness:1,roughness:.24};const jl=new T.CatmullRomCurve3([V(0,.27,-.64),V(0,.27,-.4),V(0,.285,-.16),V(0,.28,-.04),V(0,.245,-.002),V(0,.215,0)]);
 const p=bk(new T.TubeGeometry(jl,60,.017,20),kn);p.castShadow=true;bk(new T.CylinderGeometry(.021,.021,.02,24),kn,[0,.215,0]).castShadow=true;
 const f=bk(new T.CylinderGeometry(.05,.05,.02,32),kn,[0,.27,-.61]);f.rotation.x=PI/2;bk(new T.CylinderGeometry(.013,.016,.05,16),kn,[0,.315,-.3]);const g=bk(new T.CylinderGeometry(.009,.009,.09,12),kn,[0,.345,-.3]);g.rotation.z=PI/2}
scene.add(keran);

/* ---------- kulit dan tampilan air ---------- */
const D=DATA_TANGAN,kukuP=[4,9,14,19,24].map(i=>V(...D.sendi[i])),kukuR=[4,9,14,19,24].map(i=>{const m=new T.Matrix3();m.set(...D.putar[i]);return m});
function kulit(utama){const u={muka:{value:-.2},gosok:{value:0},sela:{value:0},warna:{value:1},utama:{value:utama?1:0},kp:{value:kukuP},kr:{value:kukuR},wk:{value:0}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.75});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float sela;varying float vS;varying vec3 vR;varying vec3 vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=sela;vR=position;vN=normal;');
  q.fragmentShader='uniform float muka,gosok,sela,warna,utama,wk;uniform vec3 kp[5];uniform mat3 kr[5];varying float vS;varying vec3 vR;varying vec3 vN;float basah;\n'+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;
   float tel=smoothstep(.1,-.75,vN.y)*(1.-smoothstep(-.02,.02,vR.z));k=mix(k,k*vec3(1.18,1.02,1.0),tel);
   float bt=sin(vR.x*310.+sin(vR.z*190.)*1.7)*sin(vR.z*240.+vR.y*280.);k*=1.+.025*bt;
   float kk=0.;for(int i=0;i<5;i++){vec3 l=(vR-kp[i])*kr[i];float w=i==0?.0066:(i==4?.0046:.0055);vec2 e=vec2(l.x/w,(l.z+.0005)/(w*1.25));float r=pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6);if(l.y>.0012){kk=max(kk,1.-smoothstep(.93,1.02,r));k*=1.-.22*(1.-smoothstep(.0,.13,abs(r-1.03)));}}
   k=mix(k,vec3(.78,.52,.42),kk*.8);
   float sd=atan(vR.y+.012,vR.x),gl=.005*sin(sd*3.+wk*1.6)+.003*sin(sd*7.-wk*2.1);
   basah=1.-smoothstep(muka-.012,muka+.012,vR.z+gl);
   float ibu=step(vR.x,-.0265)*step(-.09,vR.z),ok=mix(sela,gosok,ibu),kering=vS*(1.-smoothstep(0.,1.,ok*1.3+(ibu>.5?0.:(vR.z+.10)*-2.*(1.-ok))));
   kering=clamp(kering,0.,1.);
   float sampai=basah;basah*=1.-kering;
   k*=1.-.12*basah;
   k=mix(k,vec3(.0,.33,.70),.74*basah*warna*utama*(1.-.45*kk));
   k=mix(k,vec3(.95,.24,.015),.85*kering*sampai*warna*utama);
   diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,basah);roughnessFactor=mix(roughnessFactor,.28,kk*.8);')};
 return m}
// lengan baju digulung di atas siku
const kain=new T.MeshStandardMaterial({color:lin(0xd9cfb8),roughness:.95,envMapIntensity:.6,side:T.DoubleSide});
const lenganBaju=(t,pr)=>{const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),40);g.rotateX(PI/2);const m=new T.Mesh(g,kain);m.castShadow=m.receiveShadow=true;t.b[30].add(m);return m};
const LENGAN=[[.05,.125],[.058,.121],[.0605,.128],[.0605,.155],[.057,.162],[.0615,.168],[.063,.2],[.07,.6],[0,.6]];
// pancuran, percikan, tetesan
const matAir=new T.MeshStandardMaterial({color:lin(0xd5f3fa),roughness:.05,transparent:true,opacity:.55,envMapIntensity:1.5});
const pancur=(r)=>{const g=new T.CylinderGeometry(1,.8,1,18,24,true);g.translate(0,-.5,0);const m=new T.Mesh(g,matAir);m.userData={r,dasar:g.attributes.position.array.slice()};scene.add(m);return m};
const p1=pancur(.0085),p2=pancur(.0042),p3=pancur(.0035);
const TT=70,tetes=new T.InstancedMesh(new T.SphereGeometry(1,10,8),matAir,TT);tetes.frustumCulled=false;scene.add(tetes);
function aturPancur(m,x,y1,y2,z,b,t){m.visible=b>.02&&y1-y2>.004;if(!m.visible)return;m.position.set(x,y1,z);m.scale.set(1,y1-y2,1);const a=m.geometry.attributes.position.array,d=m.userData.dasar,r=m.userData.r*b,h=y1-y2;
 for(let i=0;i<a.length;i+=3){const y=-d[i+1]*h,w=1+.13*Math.sin(y*95-t*26)+.08*Math.sin(y*47-t*17+d[i]*3);a[i]=d[i]*r*w+.0012*Math.sin(y*40-t*13);a[i+2]=d[i+2]*r*w}
 m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals()}
const O3=new T.Object3D(),acak=i=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s)};

// air: kuat, atas = tempat jatuhnya air, dasar = permukaan di bawah, alir = [[x,y,z]..] aliran kecil dari bagian tubuh, tetes = i => {x,y,z,r} atau null
function airTurun(o,jam){const{kuat,atas,dasar}=o,kena=atas>dasar+.005;
 aturPancur(p1,0,.206,Math.max(atas-.002,dasar),0,kuat,jam);
 [p2,p3].forEach((p,i)=>{const q=kena&&kuat>.02&&o.alir[i];if(q)aturPancur(p,q[0],q[1],dasar,q[2],kuat,jam+3+4*i);else p.visible=false});
 for(let i=0;i<TT;i++){let sk=0;const f=jam*(1.5+acak(i))+acak(i+9),n=Math.floor(f),h=f-n,r1=acak(i*7+n*3.1),r2=acak(i*5+n*1.7),r3=acak(i*3+n*2.3);
  if(i<34){if(kuat>.5){const v=kena?.12+.28*r2:.1+.15*r2,an=r1*2*PI,tt=h*(kena?.42:.3);O3.position.set(Math.cos(an)*v*tt*1.1,(kena?atas+.62*v*tt-4.4*tt*tt:dasar+.5*tt-3*tt*tt),Math.sin(an)*v*tt*1.1);sk=kena?.0012+.0014*r3:.0015}}
  else{const q=o.tetes(i,r1,r2,kuat);if(q){const tt=q.lontar?h*.45:Math.max(0,h-.35)*.55;O3.position.set(q.x,q.y-q.r*.98-4.9*tt*tt,q.z+(q.lontar||0)*tt);sk=(.0014+.0011*r3)*(q.lontar?1.4:halus(h/.3))}}
  if(O3.position.y<dasar+.001)sk=0;O3.scale.setScalar(Math.max(sk,1e-6));O3.updateMatrix();tetes.setMatrixAt(i,O3.matrix)}
 tetes.instanceMatrix.needsUpdate=true;if(riak.userData.wk)riak.userData.wk.value=jam}
const TANPA_AIR={kuat:0,atas:-9,dasar:-9,alir:[],tetes:()=>null};
// titik tertinggi dan terendah kapsul di bawah pancuran (x=0, z=0)
function kenaPancur(kap,kapB){let atas=-9,bawah=9;for(const c of[...kap,...kapB]){const d=c.b.clone().sub(c.a),hx=d.x*d.x+d.z*d.z,w=klem(hx>1e-9?(-c.a.x*d.x-c.a.z*d.z)/hx:0,0,1),p=c.a.clone().addScaledVector(d,w),l=Math.hypot(p.x,p.z);
  if(l<c.r){const h=Math.sqrt(c.r*c.r-l*l)*.9;atas=Math.max(atas,p.y+h);if(kap.includes(c))bawah=Math.min(bawah,p.y-h)}}return[atas,bawah]}
const orb={az:0,el:0,z:1};
function kamera(tgt,az,el,jr,cermin){az=(az+orb.az)*cermin;el=klem(el+orb.el,-.6,1.45);jr*=orb.z*1.06;
 cam.position.set(tgt.x+Math.sin(az)*Math.cos(el)*jr,tgt.y+Math.sin(el)*jr,tgt.z+Math.cos(az)*Math.cos(el)*jr);cam.lookAt(tgt)}
const letakTulang=(t,i)=>V(0,0,0).setFromMatrixPosition(t.b[i].matrixWorld);
// campuran dua letak tangan: arah lengan diputar lewat jalur terpendek
const _qa=new T.Quaternion(),_qb=new T.Quaternion(),_e=new T.Euler();
function campurPose(t,a,b,u){const p=campur(a,b,u);t.pose(p);_qa.setFromEuler(_e.set(...a.arah,'YXZ'));_qb.setFromEuler(_e.set(...b.arah,'YXZ'));t.mesh.quaternion.copy(_qa.slerp(_qb,u));return p}
// Adegan membasuh telapak dan membasuh tangan sampai siku.
const LANGKAH_T=[
 {a:0,b:6.2,nm:'Air',j:'Alirkan air dari ujung jari',h:'Sunnah',k:'Buka jari-jari lalu alirkan air dari ujung jari ke pergelangan. Warna jingga menandai sela jari yang sering terlewat.'},
 {a:6.2,b:12.4,nm:'Gosok',j:'Gosok punggung dan telapak',h:'Sunnah',k:'Gosok punggung tangan, balikkan, lalu gosok telapak dan pangkal ibu jari.'},
 {a:12.4,b:21,nm:'Sela jari',j:'Sela-sela jari dijalin',h:'Sunnah',k:'Masukkan jari ke sela jari tangan yang dibasuh, lalu gerakkan maju mundur. Menjadi wajib bila tanpa itu air tidak sampai ke sela jari.'},
 {a:21,b:30,nm:'Siku',j:'Ratakan sampai melewati siku',h:'Wajib',k:'Siku ikut dibasuh. Putar lengan supaya semua sisi terkena air. Melebihkan sedikit di atas siku hukumnya sunnah.'},
 {a:30,b:37,nm:'Periksa',j:'Periksa semua sisi',h:'Wajib merata',k:'Kulit, rambut, dan ujung kuku harus terkena air. Sunnahnya diulang tiga kali, kanan dahulu lalu kiri.'}];
const YR=.28,SB=V(Math.sin(YR),0,Math.cos(YR));

/* ---------- jalan cerita: setiap kunci berisi waktu dan letak sendi ---------- */
const Lp={...POSE_T};
Lp.istirahat={pos:[-.21,-.05,.13],arah:[.15,-.55,.25],puntir:0,perg:[.15,0,0],siku:.35,jari:[[.1,.1,.1,.1],[.25,.3,.2,0],[.3,.35,.2,0],[.35,.4,.2,0],[.4,.4,.2,0]]};
Lp.gosokNaik=geser(Lp.gosokA,-.05,.075,.04);
Lp.selaNaik=geser(Lp.selaUjung,-.01,.075,-.01);Lp.selaNaik.jari=Lp.selaNaik.jari.map((j,f)=>f?[j[0]*.5,j[1]*.4,j[2]*.4,j[3]]:j);
Lp.lenganNaik=geser(Lp.lengan1,-.09,.06,.02);Lp.lenganNaik.jari=Lp.lenganNaik.jari.map(j=>j.map((v,i)=>i<3?v*.35:v));
Lp.lenganLepas=geser(Lp.lengan4,-.1,.05,0);Lp.lenganLepas.jari=Lp.lenganNaik.jari;
const KIRI_T=[[0,'istirahat'],[6.2,'istirahat'],[7.1,'gosokNaik'],[7.6,'gosokA'],[8.2,'gosokB'],[8.8,'gosokA'],[9.3,'gosokNaik'],[10,'gosokNaik'],[10.4,'gosokA'],[11,'gosokB'],[11.6,'gosokA'],[12.2,'gosokNaik'],
 [13.4,'selaNaik'],[14.4,'selaUjung'],[15.4,'selaDalam'],[16.3,'selaUjung'],[17.2,'selaDalam'],[18.1,'selaUjung'],[19,'selaDalam'],[19.8,'selaUjung'],[20.7,'selaNaik'],
 [21.9,'lenganNaik'],[22.6,'lengan1'],[23.8,'lengan2'],[25,'lengan3'],[26,'lengan4'],[26.9,'lengan3'],[27.9,'lengan4'],[28.6,'lenganLepas'],[30.2,'istirahat'],[37,'istirahat']];
// s = bagian lengan di bawah pancuran, muka = batas basah, air = besar pancuran
const LAIN_T={
 puntir:[[0,0],[2.6,0],[4.1,2.7],[4.8,2.7],[6.1,0],[9,0],[9.9,PI],[11.6,PI],[12.7,0],[22.6,0],[24,.9],[25.2,-.5],[26.2,.7],[27.4,-.3],[28.4,0],[31,0],[33,2.9],[33.8,2.9],[35.6,0]],
 s:[[0,-.13],[1,-.13],[4.5,-.06],[6.2,-.075],[12,-.075],[13.2,-.34],[20.7,-.34],[22.4,.0],[23.8,.05],[26,.2],[27.2,.255],[28.6,.255],[30.4,-.3],[37,-.3]],
 muka:[[0,-.2],[.9,-.19],[3.6,-.06],[5.4,.02],[22.6,.025],[26.2,.33],[27.9,.365]],
 gosok:[[0,0],[7.6,0],[11.6,1]],
 sela:[[0,0],[14.5,0],[19,1]],
 rapat:[[0,0],[6.4,0],[7.2,1],[11.9,1],[12.7,0],[21,0],[22.5,.5],[29,.5],[30.5,0]],
 air:[[0,0],[.5,0],[1,1],[11.9,1],[12.5,0],[21.2,0],[21.8,1],[28.5,1],[29.2,0]],
 // kamera: putar, tinggi, jarak, titik pandang di sepanjang lengan, ketinggian titik pandang
 az:[[0,.5],[5,.25],[7,.3],[12.4,.3],[14.2,2.62],[17,2.42],[20.2,2.72],[22.6,1.35],[25,1.2],[28.5,1.45],[31,1.1],[33.5,.75],[36.8,1.25]],
 el:[[0,.72],[7,.8],[12.4,.8],[14.2,.42],[17,.5],[20.2,.36],[22.6,.5],[25.5,.34],[28.5,.2],[31,.5],[33.5,.62],[36.8,.4]],
 jr:[[0,.6],[5,.5],[12.4,.5],[14.2,.36],[20.2,.36],[22.6,.68],[28.5,.62],[31,.86],[36.8,.86]],
 tz:[[0,-.07],[5,-.075],[12.4,-.075],[14.2,-.105],[20.2,-.105],[22.6,.06],[25,.13],[28.5,.2],[31,.1]],
 ty:[[0,.01],[14.2,.0],[22.6,.02],[28.5,.04],[31,.05]],
 sk:[[0,.35],[21,.35],[23,.95],[37,.95]]};
const akar=new T.Group();scene.add(akar);
const mK=kulit(true),mL=kulit(false),K=new Tangan(mK),L=new Tangan(mL);L.mesh.scale.x=-1;akar.add(K.mesh,L.mesh);
for(const t of[K,L])lenganBaju(t,LENGAN);
function gerakTangan(C,t,jam,o){
 const N=n=>nilai(C.LAIN,n,t),s=N('s'),kn=salin(POSE_T.kanan);kn.puntir=N('puntir');kn.siku=N('sk');
 kn.jari=kn.jari.map((j,f)=>campur(j,[j[0]*.5,.08,.04,j[3]*.4],N('rapat')));
 K.pose(kn);const[a,b,u]=ruasWaktu(C.KIRI,t),q=campur(Lp[a],Lp[b],u);
 q.pos[1]+=.0015*Math.sin(jam*1.7);L.pose(q);
 akar.scale.x=o.cermin;akar.position.set(-SB.x*s*o.cermin,0,-SB.z*s);akar.updateMatrixWorld(true);
 for(const m of[mK,mL]){m.userData.u.wk.value=jam;m.userData.u.warna.value=o.warna}
 const uk=mK.userData.u,ul=mL.userData.u,muka=N('muka');uk.muka.value=muka;uk.gosok.value=N('gosok');uk.sela.value=N('sela');
 ul.utama.value=C.dua?1:0;ul.muka.value=C.dua?N('mukaKiri'):.02*halus((t-7)/2)-.2*(1-halus((t-7)/2));ul.gosok.value=C.dua?N('gosok'):1;ul.sela.value=C.dua?N('sela'):1;
 mL.transparent=o.tembus>.01;mL.opacity=1-.66*o.tembus;
 const kap=kapsulDunia(K),kapL=kapsulDunia(L),kuat=N('air');let[atas,bawah]=kenaPancur(kap,kapL);if(bawah>8)atas=Math.max(atas,-.285);
 airTurun({kuat,atas:Math.max(atas,-.285),dasar:-.285,alir:bawah<8?[[.012*o.cermin,bawah+.006,.012],[-.011*o.cermin,bawah+.006,-.016]]:[],
  tetes:(i,r1,r2,k)=>{if(muka<=-.18||!(k>.5||i%3===0))return null;const c=kap[Math.floor(r1*kap.length)];if(c.f===9&&muka<=.1)return null;const p=c.a.clone().lerp(c.b,r2);p.r=c.r;return p}},jam);
 const tz=N('tz')-s;kamera(V(SB.x*tz*o.cermin,N('ty'),SB.z*tz),N('az'),N('el'),N('jr'),o.cermin)}
const pasangTangan=on=>{akar.visible=on;if(on){soroti(0,0,0);bak.visible=keran.visible=riak.visible=true;riak.position.y=-.285;riak.scale.setScalar(1)}};
const sendiT=i=>letakTulang(K,i);
const TANDA_T=[
 {a:1.2,b:4,t:'Mulai dari ujung jari',p:()=>sendiT(14)},
 {a:4.9,b:7,t:'Sela jari belum terkena',p:()=>sendiT(11).lerp(sendiT(16),.5)},
 {a:14.6,b:20,t:'Jari masuk ke sela jari',dy:-110,dx:-150,p:()=>sendiT(12)},
 {a:25.2,b:28.4,t:'Siku ikut dibasuh',p:()=>sendiT(25)},
 {a:31.2,b:36.9,t:'Siku',p:()=>sendiT(25)},{a:31.2,b:36.9,t:'Sela jari',p:()=>sendiT(11).lerp(sendiT(16),.5)}];

/* ---------- membasuh dua telapak ---------- */
const LAIN_P={
 puntir:[[0,.4],[2.4,.4],[4.2,PI],[8.4,PI],[9.8,0]],s:[[0,-.075],[10.2,-.075],[11.4,-.34],[17.2,-.34],[18.2,-.09],[21,-.09]],
 muka:[[0,-.2],[.9,-.19],[3.4,.022]],mukaKiri:[[0,-.2],[3.6,-.19],[6.4,.022]],gosok:[[0,0],[4.6,0],[8.4,1]],sela:[[0,0],[12.4,0],[16.6,1]],
 rapat:[[0,0],[3.4,0],[4.2,1],[8.6,1],[9.6,0]],air:[[0,0],[.4,0],[.9,1],[9.9,1],[10.4,0],[17.8,0],[18.3,1],[21,1]],
 az:[[0,.45],[4,.2],[9,.35],[11.6,2.6],[16.6,2.45],[18.4,.6],[21,.9]],el:[[0,.72],[9,.72],[11.6,.42],[16.6,.5],[18.4,.7],[21,.6]],jr:[[0,.6],[4,.52],[9,.52],[11.6,.4],[16.6,.4],[18.4,.62],[21,.66]],
 tz:[[0,-.075],[9,-.075],[11.6,-.1],[16.6,-.1],[18.4,-.06]],ty:[[0,.01]],sk:[[0,.35]]};
const KIRI_P=[[0,'istirahat'],[2.6,'istirahat'],[3.8,'gosokNaik'],[4.4,'gosokA'],[5.1,'gosokB'],[5.8,'gosokA'],[6.5,'gosokB'],[7.2,'gosokA'],[7.9,'gosokB'],[8.6,'gosokA'],[9.3,'gosokNaik'],[11.2,'selaNaik'],[12.3,'selaUjung'],[13.2,'selaDalam'],[14.1,'selaUjung'],[15,'selaDalam'],[15.9,'selaUjung'],[16.8,'selaNaik'],[18.4,'istirahat'],[21,'istirahat']];
const LANGKAH_P=[{a:0,b:3.6,nm:'Basmalah',j:'Baca basmalah, basahi telapak',h:'Sunnah',ar:'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',k:'Awali dengan basmalah, lalu alirkan air ke kedua telapak sampai pergelangan.'},
 {a:3.6,b:10.6,nm:'Gosok',j:'Gosok telapak dengan telapak',h:'Sunnah',k:'Gosokkan kedua telapak sampai rata, termasuk pangkal ibu jari.'},
 {a:10.6,b:17.2,nm:'Sela jari',j:'Sela-sela jari dijalin',h:'Sunnah',k:'Jalin jari kedua tangan supaya air masuk ke sela-selanya.'},
 {a:17.2,b:21,nm:'Bilas',j:'Bilas, ulangi tiga kali',h:'Sunnah',k:'Dilakukan sebelum berkumur. Telapak nanti tetap ikut dibasuh lagi saat membasuh tangan sampai siku.'}];
const TANDA_P=[{a:1.4,b:3.6,t:'Sampai pergelangan',p:()=>sendiT(0)},{a:12.6,b:16.6,t:'Jari masuk ke sela jari',dy:-110,dx:-150,p:()=>sendiT(12)}];
// Adegan membasuh kaki. Titik 0 kaki = sendi pergelangan kaki, jari ke +Z; di panggung diputar supaya jari menghadap keran.
const akarF=new T.Group();akarF.visible=false;scene.add(akarF);
const DK=DATA_KAKI,YK=-.034;
const kukuF=[1,2,3,4,5].map(n=>{let i=-1;DK.tulang.forEach((s,k)=>{if(s.startsWith('toe'+n+'-'))i=k});const b=V(...DK.ujung[i]),d=b.clone().sub(V(...DK.sendi[i])).normalize();
 const x=V(0,1,0).cross(d).normalize(),y=d.clone().cross(x),m=new T.Matrix3();m.set(x.x,y.x,d.x,x.y,y.y,d.y,x.z,y.z,d.z);return{p:b.addScaledVector(d,-.0085),m}});
function kulitKaki(){const u={muka:{value:0},sela:{value:0},balik:{value:0},warna:{value:1},wk:{value:0},kp:{value:kukuF.map(k=>k.p)},kr:{value:kukuF.map(k=>k.m)}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.75});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float tanda,urut,jalan;varying float vT,vU,vJ;varying vec3 vR,vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tanda;vU=urut;vJ=jalan;vR=position;vN=normal;');
  q.fragmentShader='uniform float muka,sela,balik,warna,wk;uniform vec3 kp[5];uniform mat3 kr[5];varying float vT,vU,vJ;varying vec3 vR,vN;float basah;\n'+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;k=mix(k,k*vec3(1.2,1.06,1.02),smoothstep(-.2,-.8,vN.y));
   k*=1.+.02*sin(vR.x*300.+sin(vR.z*190.)*1.7)*sin(vR.z*240.+vR.y*260.);
   float kk=0.;for(int i=0;i<5;i++){vec3 l=(vR-kp[i])*kr[i];float w=i==0?.0082:(i==4?.0037:.0048);vec2 e=vec2(l.x/w,l.z/(w*(i==0?1.05:.95)));float r=pow(pow(abs(e.x),2.8)+pow(abs(e.y),2.8),1./2.8);
     if(l.y>.001){kk=max(kk,1.-smoothstep(.92,1.02,r));k*=1.-.25*(1.-smoothstep(.0,.13,abs(r-1.03)));}}
   k=mix(k,vec3(.80,.55,.45),kk*.8);
   float sd=atan(vR.x,vR.z),gl=.008*sin(sd*3.+wk*1.6)+.005*sin(vR.x*90.-wk*2.1);
   basah=1.-smoothstep(muka-.016,muka+.016,vJ+gl);
   float un=vU>3.5?vU:mix(vU,3.-vU,balik),kering=clamp(vT*(1.-smoothstep(un+.25,un+.9,sela)),0.,1.),sampai=basah;basah*=1.-kering;
   k*=1.-.12*basah;k=mix(k,vec3(0.,.33,.70),.74*basah*warna*(1.-.45*kk));k=mix(k,vec3(.95,.24,.015),.85*kering*sampai*warna);diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,basah);roughnessFactor=mix(roughnessFactor,.28,kk*.8);')};
 return m}
const mF=kulitKaki(),kakiB=new Bagian(DK,mF),mFL=kulit(false),FL=new Tangan(mFL);lenganBaju(FL,LENGAN);akarF.add(kakiB.mesh,FL.mesh);
mFL.userData.u.muka.value=.4;mFL.userData.u.gosok.value=mFL.userData.u.sela.value=1;
{const g=new T.LatheGeometry([[.052,.215],[.060,.205],[.064,.212],[.065,.24],[.061,.248],[.066,.256],[.07,.3],[.085,.7]].map(p=>new T.Vector2(...p)),44);const m=new T.Mesh(g,kain);m.position.set(.0166,0,.0);m.castShadow=m.receiveShadow=true;akarF.add(m)}
// pijakan batu; jari kaki sedikit melewati tepinya supaya kelingking bisa masuk dari bawah
const pijak=new T.Group();pijak.visible=false;scene.add(pijak);
{const w=.36,d=.5,s=new T.Shape(),r=.03;s.moveTo(-w/2+r,0);s.lineTo(w/2-r,0);s.quadraticCurveTo(w/2,0,w/2,r);s.lineTo(w/2,d-r);s.quadraticCurveTo(w/2,d,w/2-r,d);s.lineTo(-w/2+r,d);s.quadraticCurveTo(-w/2,d,-w/2,d-r);s.lineTo(-w/2,r);s.quadraticCurveTo(-w/2,0,-w/2+r,0);
 const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:8});g.rotateX(PI/2);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:lin(0xb9ab90),roughness:.7}));m.position.set(0,YK-.066-.008,.05);m.castShadow=m.receiveShadow=true;pijak.add(m)}
const PF=POSE_KAKI;
{const keluar=(p,s)=>geser(p,.02*s,-.045,.05);
 for(const s of['','B']){const k=s?-1:1;for(let i=0;i<4;i++){PF[s+'sela'+i+'k']=keluar(PF[s+'sela'+i],k*.3);PF[s+'sela'+i+'g']=geser(PF[s+'sela'+i],0,-.007,.003)}
  PF[s+'istirahat']=geser(PF[s+(s?'sela0':'sela3')],k*.24,-.02,.14);PF[s+'punggungN']=geser(PF[s+'punggung'],k*.09,.07,.05);PF[s+'punggungB']=geser(PF[s+'punggung'],k*.004,-.012,.02);
  PF[s+'tumitN']=geser(PF[s+'tumit'],k*.09,.02,-.06);PF[s+'tumitB']=geser(PF[s+'tumit'],0,.012,-.002);PF[s+'mataN']=geser(PF[s+'mata'],k*.08,.05,-.05);PF[s+'betisN']=geser(PF[s+'betis'],k*.16,.03,-.02)}}
const urutSela=o=>{const K=[];o.forEach((n,i)=>{const a=5.9+i*2.8;K.push([a,`sela${n}k`],[a+.6,`sela${n}`],[a+1.05,`sela${n}g`],[a+1.5,`sela${n}`],[a+1.95,`sela${n}g`],[a+2.3,`sela${n}k`])});return K};
const KIRI_F=o=>[[0,'istirahat'],[4.6,'istirahat'],...urutSela(o),[18.4,'punggungN'],[19,'punggung'],[19.7,'punggungB'],[20.4,'punggung'],[21,'punggungN'],[22.4,'tumitN'],[23,'tumit'],[23.6,'tumitB'],[24.2,'tumit'],[24.8,'tumitB'],[25.4,'tumit'],[26.1,'tumitN'],
 [27.2,'mataN'],[27.9,'mata'],[28.7,'mata'],[29.7,'betis'],[30.6,'mata'],[31.5,'betis'],[32.6,'betisN'],[34,'istirahat'],[40,'istirahat']];
const LAIN_F={
 s:[[0,.155],[2,.155],[4.6,.118],[5.4,.155],[17.6,.155],[18.6,.118],[40,.118]],
 muka:[[0,-.05],[.8,-.03],[3,.18],[5,.345],[18.6,.345],[25,.36],[27.8,.38],[31.5,.53]],
 sela:[[0,0],[6.4,0],[7.9,1],[9.2,1],[10.7,2],[12,2],[13.5,3],[14.8,3],[16.3,4],[23,4],[25,5]],
 air:[[0,0],[.4,0],[.9,1],[4.7,1],[5.3,0],[17.8,0],[18.4,1],[32,1],[32.8,0]],
 az:[[0,2.55],[4.6,2.5],[6.2,3.25],[17,3.4],[19,2.4],[21.4,2.0],[23,.95],[26,.8],[28,1.1],[31.5,1.45],[34,2.3],[40,3.5]],
 azKiri:[[0,2.55],[4.6,2.5],[6.2,3.25],[17,3.4],[19,3.9],[21.4,4.3],[23,5.35],[26,5.5],[28,5.2],[31.5,4.85],[34,3.9],[40,2.8]],
 el:[[0,.62],[4.6,.6],[6.2,.88],[17,.88],[19,.55],[23,.3],[26,.25],[28,.35],[34,.5],[40,.42]],
 jr:[[0,.62],[4.6,.56],[6.2,.42],[17,.42],[19,.6],[23,.56],[28,.6],[34,.66],[40,.66]],
 tz:[[0,.07],[4.6,.06],[6.2,.125],[17,.125],[19,.05],[23,-.02],[28,0],[34,.05],[40,.06]],
 ty:[[0,-.01],[4.6,0],[6.2,-.055],[17,-.055],[19,-.005],[23,-.01],[28,.04],[34,.02]]};
const titikF=(x,y,z)=>akarF.localToWorld(V(x,y,z));
const posF=kakiB.mesh.geometry.attributes.position.array;
function gerakKaki(t,jam,o){const N=n=>nilai(LAIN_F,n,t),kiri=o.cermin<0,s=N('s');
 akarF.scale.x=o.cermin;akarF.rotation.y=PI;akarF.position.set(-.008*o.cermin,YK,s);
 const[a,b,u]=ruasWaktu(kiri?KIRI_FB:KIRI_FA,t),pre=kiri?'B':'';const q=campurPose(FL,PF[pre+a],PF[pre+b],u);FL.mesh.scale.x=kiri?1:-1;akarF.updateMatrixWorld(true);
 const v=mF.userData.u;v.muka.value=N('muka');v.sela.value=N('sela');v.balik.value=kiri?1:0;v.warna.value=o.warna;v.wk.value=jam;mFL.userData.u.wk.value=jam;
 mFL.transparent=o.tembus>.01;mFL.opacity=1-.66*o.tembus;
 // air jatuh di titik kaki tertinggi tepat di bawah keran
 let atas=-9;const lx=akarF.position.x*(kiri?-1:1)*1,lz=s;for(let i=0;i<posF.length;i+=3){const dx=posF[i]-lx,dz=posF[i+2]-lz;if(dx*dx+dz*dz<1e-4&&posF[i+1]<.17)atas=Math.max(atas,posF[i+1]+YK)}
 const kt=t<.9?0:1,A1=titikF(.028,-.058,.176),A2=titikF(-.031,-.055,.155),jt=[A1,A2,titikF(.004,-.058,.178),titikF(-.0145,-.055,.169),titikF(-.0457,-.052,.143)];
 airTurun({kuat:N('air'),atas:Math.max(atas,-.413),dasar:-.413,alir:[A1.toArray(),A2.toArray()],tetes:(i,r1,r2,k)=>{if(!kt||!(k>.5||i%4===0))return null;const p=jt[Math.floor(r1*5)].clone();p.x+=(r2-.5)*.008;p.r=.003;return p}},jam);
 const tz=N('tz');kamera(V(0,YK+N('ty')+.02,s-tz),N(kiri?'azKiri':'az'),N('el'),N('jr'),o.cermin)}
const KIRI_FA=KIRI_F([3,2,1,0]),KIRI_FB=KIRI_F([0,1,2,3]);
const pasangKaki=on=>{akarF.visible=pijak.visible=on;if(on){soroti(0,-.05,.08);bak.visible=false;keran.visible=riak.visible=true;riak.position.y=-.415;riak.scale.setScalar(1.3)}};
const LANGKAH_F=[{a:0,b:5.6,nm:'Air',j:'Alirkan air dari ujung jari kaki',h:'Sunnah',k:'Mulai dari jari kaki lalu naik ke mata kaki. Warna jingga menandai sela jari dan tumit yang sering terlewat.'},
 {a:5.6,b:17.8,nm:'Sela jari',j:'Kelingking masuk dari bawah',h:'Sunnah',k:'Pakai kelingking tangan kiri, dari bawah kaki. Kaki kanan mulai dari kelingking ke ibu jari, kaki kiri mulai dari ibu jari ke kelingking.'},
 {a:17.8,b:26.6,nm:'Tumit',j:'Gosok punggung kaki dan tumit',h:'Wajib merata',k:'Air harus sampai ke tumit dan lekukan di belakangnya, karena bagian ini paling sering tertinggal kering.'},
 {a:26.6,b:33,nm:'Mata kaki',j:'Ratakan sampai melewati mata kaki',h:'Wajib',k:'Kedua mata kaki ikut dibasuh. Melebihkan sedikit ke atas mata kaki hukumnya sunnah.'},
 {a:33,b:40,nm:'Periksa',j:'Periksa semua sisi',h:'Wajib merata',k:'Lihat sela jari, telapak, tumit, dan mata kaki. Sunnahnya diulang tiga kali, kanan dahulu lalu kiri.'}];
const TANDA_F=[{a:1.2,b:3.6,t:'Mulai dari ujung jari',p:()=>titikF(.004,-.04,.17)},
 {a:6.4,b:17,t:'Kelingking tangan kiri',dy:60,dx:-60,p:()=>letakTulang(FL,24)},
 {a:22.8,b:26,t:'Tumit',dy:20,p:()=>titikF(0,-.045,-.065)},
 {a:29,b:33,t:'Mata kaki ikut dibasuh',p:()=>titikF(op.cermin<0?.04:-.035,.005,-.005)},{a:35,b:39.9,t:'Mata kaki',dx:-110,p:()=>titikF(op.cermin<0?.04:-.035,.005,-.005)},{a:35,b:39.9,t:'Sela jari',dy:40,p:()=>titikF(-.005,-.04,.15)}];
// Adegan kepala: berkumur, hidung, wajah, kepala, telinga, doa. Titik 0 = pangkal kepala, wajah ke +Z.
const akarH=new T.Group();akarH.visible=false;akarH.position.set(0,.42,-.02);scene.add(akarH);
function kulitKepala(){const u={muka:{value:-.1},tepi:{value:0},usap:{value:9},kuping:{value:0},warna:{value:1},wk:{value:0},batas:{value:0}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.7});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float tanda,urut,jalan,rambut,telinga,wajah;varying float vT,vU,vJ,vH,vE,vW;varying vec3 vR,vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tanda;vU=urut;vJ=jalan;vH=rambut;vE=telinga;vW=wajah;vR=position;vN=normal;');
  q.fragmentShader=`uniform float muka,tepi,usap,kuping,warna,wk,batas;varying float vT,vU,vJ,vH,vE,vW;varying vec3 vR,vN;float basah,rbt;
  float garis(float a){float X[12];float Y[12];
   X[0]=0.;X[1]=.45;X[2]=.8;X[3]=1.;X[4]=1.2;X[5]=1.38;X[6]=1.5;X[7]=1.62;X[8]=2.;X[9]=2.3;X[10]=2.7;X[11]=3.15;
   Y[0]=.1;Y[1]=.101;Y[2]=.094;Y[3]=.07;Y[4]=.062;Y[5]=.045;Y[6]=.036;Y[7]=.035;Y[8]=.03;Y[9]=-.02;Y[10]=-.045;Y[11]=-.052;
   float r=Y[11];for(int i=0;i<11;i++){if(a>=X[i]&&a<X[i+1])r=mix(Y[i],Y[i+1],smoothstep(0.,1.,(a-X[i])/(X[i+1]-X[i])));}return r;}\n`+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;k*=1.+.015*sin(vR.x*310.+sin(vR.y*190.)*1.7)*sin(vR.z*240.+vR.y*280.);
   float az=atan(abs(vR.x),vR.z+.012),hl=garis(az),ser=.0012*sin(vR.x*900.)*sin(vR.z*1100.+vR.y*400.);
   rbt=smoothstep(-.001,.004,vR.y-hl+ser)*(1.-smoothstep(.25,.6,vE));
   float urat=.5+.5*sin(atan(vR.x,vR.z+.02)*190.+vR.y*60.);
   k=mix(k,vec3(.018,.014,.012)*(.75+.6*urat),rbt);
   float g1=.012*sin(vR.x*70.+wk*1.6)+.008*sin(vR.x*150.-wk*2.1);
   float mw=vW*(1.-smoothstep(muka-.03,muka+.03,vJ+g1));
   float kering=clamp(vT*(1.-smoothstep(vU+.2,vU+.9,tepi)),0.,1.)*mw;mw*=1.-kering;
   float sudut=atan(vR.y-.03,vR.z);float hw=rbt*smoothstep(-.06,.06,(usap>4.?-1.:usap-(vR.z>0.||vR.y>.03?sudut:sudut+6.2832))+g1*3.)*(1.-smoothstep(.085,.1,abs(vR.x)));
   float ew=vE*smoothstep(0.,.3,kuping-.8*clamp((.06-vR.y)/.09,0.,1.));
   basah=max(mw,max(hw,ew));
   k*=1.-.1*basah;k=mix(k,vec3(0.,.33,.70),.70*max(mw,ew)*warna);k=mix(k,vec3(.0,.20,.50),.8*hw*warna);
   k=mix(k,vec3(.95,.24,.015),.85*max(kering,vT*batas)*warna);diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,rbt);roughnessFactor=mix(roughnessFactor,.24,basah);')};
 return m}
const mH=kulitKepala(),kepalaB=new Bagian(DATA_KEPALA,mH);akarH.add(kepalaB.mesh);
// leher dirapikan supaya masuk ke kerah
{const a=kepalaB.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>-.055)continue;const x=a.getX(i)/.058,z=(a.getZ(i)+.022)/.060,r=Math.hypot(x,z),u=halus((-.055-y)/.045);if(r>1&&a.getZ(i)<.045){const f=1+(1/r-1)*u;a.setX(i,x*f*.058);a.setZ(i,z*f*.060-.022)}}a.needsUpdate=true;kepalaB.mesh.geometry.deleteAttribute('normal');kepalaB.mesh.geometry.computeVertexNormals()}
const mHK=kulit(false),mHL=kulit(false),HK=new Tangan(mHK),HL=new Tangan(mHL);akarH.add(HK.mesh,HL.mesh);HL.mesh.scale.x=-1;
for(const m of[mHK,mHL]){m.userData.u.muka.value=.4;m.userData.u.gosok.value=m.userData.u.sela.value=1}
// baju koko: badan dari cincin lonjong, lengan pendek sampai bahu
const BAHU=V(.172,-.198,-.03);
{const R=[[-.105,.060,.062,-.022],[-.112,.064,.066,-.022],[-.15,.069,.073,-.018],[-.156,.075,.078,-.018],[-.163,.105,.083,-.02],[-.175,.145,.088,-.022],[-.192,.178,.093,-.024],[-.215,.198,.1,-.022],[-.25,.203,.108,-.018],[-.32,.197,.118,-.012],[-.45,.188,.122,-.01],[-.75,.19,.125,-.01]],n=72,p=[],ix=[];
 R.forEach(([y,rx,rz,zc],i)=>{const e=i<4?1:.86;for(let k=0;k<=n;k++){const a=k/n*2*PI,c=Math.cos(a),s=Math.sin(a);p.push(Math.sign(c)*Math.pow(Math.abs(c),e)*rx,y,zc+Math.sign(s)*Math.pow(Math.abs(s),e)*rz);if(i&&k<n){const b=i*(n+1)+k,d=b-n-1;ix.push(d,d+1,b,d+1,b+1,b)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,kain);m.castShadow=m.receiveShadow=true;akarH.add(m);
 const kc=new T.MeshStandardMaterial({color:lin(0xb58b4a),roughness:.35,metalness:.6});for(const[y,z]of[[-.135,.0535],[-.215,.08],[-.275,.0935]]){const b=new T.Mesh(new T.SphereGeometry(.0045,14,10),kc);b.scale.z=.5;b.position.set(0,y,z);akarH.add(b)}}
const LENGAN_H=[[.05,.105],[.057,.101],[.0595,.108],[.0595,.13],[.056,.137],[.060,.143],[.063,.18],[.066,.215],[.062,.245],[.05,.268],[.028,.283],[0,.288]];
for(const t of[HK,HL])lenganBaju(t,LENGAN_H);
const _q=new T.Quaternion(),_v=new T.Vector3(),_z=V(0,0,1),_m=new T.Matrix4();
const cermPose=p=>{p=salin(p);p.pos[0]*=-1;p.arah[1]*=-1;p.arah[2]*=-1;return p};
// lengan atas selalu mengarah ke bahu
function keBahu(t,x){t.mesh.updateMatrixWorld(true);const b=t.b[30],s=BAHU.clone();s.x*=x;akarH.localToWorld(s);_v.copy(s).applyMatrix4(_m.copy(b.parent.matrixWorld).invert()).sub(b.position);const l=_v.length();b.quaternion.setFromUnitVectors(_z,_v.normalize());b.scale.set(1,1,klem(l/.255,.6,1.5));t.mesh.updateMatrixWorld(true)}
const PH=POSE_KEPALA;
PH.bawah=geser(PH.tadah,-.10,-.30,-.06);PH.mulutB=geser(PH.mulut,-.02,-.10,.06);PH.hidungB=geser(PH.hidung,-.02,-.08,.06);
PH.dahiN=geser(PH.dahi,-.01,-.02,.07);PH.daguB=geser(PH.dagu,-.01,-.07,.05);PH.tepiB=geser(PH.tepi,-.05,-.04,.05);
PH.ubunN=geser(PH.ubun,-.02,.03,.07);PH.telingaN=geser(PH.telingaA,-.06,-.02,.04);PH.telingaT=campur(PH.telingaA,PH.telingaB,.5);PH.telingaT.pos[0]-=.004;
PH.bawahKiri=cermPose(PH.bawah);PH.buangB=geser(PH.buang,.04,-.09,.06);
// air di telapak
const genang=new T.Mesh(new T.SphereGeometry(1,28,14),matAir);akarH.add(genang);genang.visible=false;
function aturGenang(b,dua){genang.visible=b>.03;if(!genang.visible)return;const P=[];for(const t of dua?[HK,HL]:[HK]){for(const i of[6,11,16,12])P.push(akarH.worldToLocal(letakTulang(t,i)))}
 const c=P.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/P.length);c.y+=dua?.002:.006;genang.position.copy(c);genang.scale.set(dua?.046:.024,.009*b+.001,dua?.036:.024);genang.scale.multiplyScalar(.6+.4*b)}
function gerakKepala(C,t,jam,o){const N=n=>nilai(C.LAIN,n,t);
 let[a,b,u]=ruasWaktu(C.KANAN,t);campurPose(HK,PH[a],PH[b],u);
 if(C.KIRI){[a,b,u]=ruasWaktu(C.KIRI,t);campurPose(HL,PH[a],PH[b],u)}else campurPose(HL,cermPose(PH[a]),cermPose(PH[b]),u);
 akarH.updateMatrixWorld(true);keBahu(HK,-1);keBahu(HL,1);
 const v=mH.userData.u;v.muka.value=C.LAIN.muka?N('muka'):-.2;v.tepi.value=N('tepi');v.batas.value=N('batas');v.usap.value=C.LAIN.usap?N('usap'):9;v.kuping.value=N('kuping');v.warna.value=o.warna;v.wk.value=jam;
 for(const m of[mHK,mHL]){m.transparent=o.tembus>.01;m.opacity=1-.66*o.tembus;m.userData.u.wk.value=jam}
 aturGenang(N('genang'),!C.satu);
 const semb=N('sembur'),mk=N('muka'),bs=N('basah');
 airTurun({kuat:0,atas:-9,dasar:-.4,alir:[],tetes:(i,r1,r2)=>{
   if(semb>.02&&i<34+30*semb){const y=C.hidung?-.012:-.04,p=akarH.localToWorld(V((r1-.5)*.016,y,.106+.0));p.r=0;p.lontar=.35+.25*r2;return p}
   if(mk>.6||bs>.5){if(i%3)return null;const p=akarH.localToWorld(V((r1-.5)*.07,-.078+Math.abs(r1-.5)*.05,.075-Math.abs(r1-.5)*.06));p.r=.002;return p}
   return null}},jam);
 kamera(akarH.localToWorld(V(N('tx'),N('ty'),N('tz'))),N('az'),N('el'),N('jr'),1)}
const pasangKepala=on=>{akarH.visible=on;if(on){soroti(0,.4,0);bak.visible=keran.visible=riak.visible=false;p1.visible=p2.visible=p3.visible=false}};
const titikH=(x,y,z)=>akarH.localToWorld(V(x,y,z));

const KUMUR={satu:1,akhir:15,KANAN:[[0,'bawah'],[.4,'bawah'],[2.6,'mulutB'],[3.6,'mulut'],[5.2,'mulut'],[6.4,'mulutB'],[8,'bawah'],[15,'bawah']],KIRI:[[0,'bawahKiri'],[15,'bawahKiri']],
 LAIN:{genang:[[0,1],[3.8,1],[5.2,0]],sembur:[[0,0],[10.6,0],[10.9,1],[12.6,1],[13,0]],basah:[[0,0],[5,0],[5.4,1],[15,1]],
  az:[[0,-.55],[3.6,-.7],[8,-.5],[10.4,.75],[15,.7]],el:[[0,.12],[3.6,.18],[10.4,.02]],jr:[[0,.72],[3.6,.52],[8,.56],[10.4,.62]],ty:[[0,-.05],[3.6,-.04],[10.4,-.05]],tz:[[0,.06],[3.6,.08],[10.4,.09]],tx:[[0,0]]},
 LANGKAH:[{a:0,b:5.6,nm:'Ambil air',j:'Masukkan air dengan tangan kanan',h:'Sunnah',k:'Cekungkan telapak kanan, lalu masukkan air ke mulut.'},
  {a:5.6,b:10,nm:'Kumur',j:'Putar air di dalam mulut',h:'Sunnah',k:'Ratakan air ke gigi dan sela-selanya. Saat berpuasa jangan berlebihan supaya air tidak tertelan.'},
  {a:10,b:15,nm:'Buang',j:'Buang airnya, ulangi tiga kali',h:'Sunnah',k:'Bersiwak dianjurkan sebelum berkumur.'}],
 TANDA:[{a:2.8,b:5.4,t:'Tangan kanan',dy:50,p:()=>letakTulang(HK,0)}]};
const HIDUNG={satu:1,hidung:1,akhir:16,KANAN:[[0,'bawah'],[.4,'bawah'],[2.6,'hidungB'],[3.6,'hidung'],[5.4,'hidung'],[6.6,'hidungB'],[8,'bawah'],[16,'bawah']],KIRI:[[0,'bawahKiri'],[7.4,'bawahKiri'],[9.2,'buangB'],[10,'buang'],[13.2,'buang'],[14.4,'buangB'],[16,'bawahKiri']],
 LAIN:{genang:[[0,1],[3.8,1],[5.4,0]],sembur:[[0,0],[10.4,0],[10.7,1],[12.4,1],[12.8,0]],basah:[[0,0],[5,0],[5.4,1],[16,1]],
  az:[[0,-.5],[3.6,-.75],[8,-.2],[10,.7],[13.2,.85],[16,.4]],el:[[0,.12],[3.6,.05],[10,.02]],jr:[[0,.7],[3.6,.5],[8,.56],[10,.5],[16,.6]],ty:[[0,-.04],[3.6,-.02],[10,-.02]],tz:[[0,.06],[3.6,.08],[10,.08]],tx:[[0,0]]},
 LANGKAH:[{a:0,b:7.4,nm:'Hirup',j:'Hirup air dengan tangan kanan',h:'Sunnah',k:'Dekatkan air di telapak kanan ke hidung, lalu hirup pelan. Saat berpuasa jangan terlalu dalam.'},
  {a:7.4,b:16,nm:'Keluarkan',j:'Keluarkan dengan bantuan tangan kiri',h:'Sunnah',k:'Pijat cuping hidung dengan jari tangan kiri sambil mengembuskan napas. Ulangi tiga kali.'}],
 TANDA:[{a:2.8,b:6,t:'Tangan kanan',dy:50,p:()=>letakTulang(HK,0)},{a:9.6,b:13.6,t:'Tangan kiri',dy:50,p:()=>letakTulang(HL,0)}]};
const WAJAH={akhir:34,KANAN:[[0,'bawah'],[.3,'bawah'],[2,'tadah'],[6.6,'tadah'],[8,'dahiN'],[8.9,'dahi'],[9.8,'dahi'],[11.6,'pipi'],[13.4,'dagu'],[14.2,'daguB'],[16.4,'dahiN'],[17.2,'dahi'],[18.6,'pipi'],[20,'tepi'],[21,'pipi'],[22,'tepi'],[23.4,'dagu'],[24.6,'daguB'],[26.4,'bawah'],[34,'bawah']],
 LAIN:{genang:[[0,0],[2,1],[7.4,1],[8.9,0]],muka:[[0,-.1],[8.6,-.06],[9.8,.28],[11.6,.6],[13.4,1.06]],tepi:[[0,0],[17,0],[18.2,1],[20,1],[22.4,2],[22.8,2],[24.4,3]],
  az:[[0,-.35],[6.6,-.3],[9,-.45],[13.4,.35],[16.4,.5],[20,.95],[22.4,.9],[24.4,.5],[27,.35],[34,-.75]],el:[[0,.3],[6.6,.3],[9,.1],[20,.05],[24,-.22],[27,.02],[34,.05]],jr:[[0,.8],[6.6,.78],[9,.66],[20,.6],[27,.58],[34,.58]],
  ty:[[0,-.06],[6.6,-.05],[9,.01],[24,-.01],[27,.02]],tz:[[0,.1],[6.6,.1],[9,.05]],tx:[[0,0]]},
 LANGKAH:[{a:0,b:7.2,nm:'Niat',j:'Niat di dalam hati',h:'Wajib',ar:'نَوَيْتُ الْوُضُوْءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلّٰهِ تَعَالَى',k:'Aku niat berwudhu untuk menghilangkan hadats kecil, fardhu karena Allah Ta‘ala. Niatnya bersamaan dengan air pertama mengenai wajah.'},
  {a:7.2,b:15.4,nm:'Basuh',j:'Ratakan air dari atas ke bawah',h:'Wajib',k:'Mulai dari atas dahi, turun ke pipi, sampai ke bawah dagu.'},
  {a:15.4,b:26,nm:'Tepi wajah',j:'Jangan lupa bagian tepinya',h:'Wajib merata',k:'Tepi dahi, sisi dekat telinga, dan bawah dagu sering terlewat. Bagian yang masih jingga belum terkena air.'},
  {a:26,b:34,nm:'Batas',j:'Batas wajah yang wajib dibasuh',h:'Wajib merata',k:'Dari tempat tumbuh rambut kepala sampai bawah dagu, dan dari telinga ke telinga. Sunnahnya tiga kali.'}],
 TANDA:[{a:8.6,b:10.4,t:'Mulai dari atas dahi',dy:-70,p:()=>titikH(0,.1,.09)},{a:19.6,b:22.6,t:'Dekat telinga',dy:-60,p:()=>titikH(.07,.03,.03)},
  {a:27.4,b:33.9,t:'Tempat tumbuh rambut',dy:-64,p:()=>titikH(0,.1,.092)},{a:27.4,b:33.9,t:'Bawah dagu',dy:26,p:()=>titikH(0,-.08,.075)},{a:27.4,b:33.9,t:'Sampai telinga',dx:-150,dy:0,p:()=>titikH(-.074,.01,.02)}]};
const KEPALA={akhir:22,KANAN:[[0,'bawah'],[.3,'bawah'],[2.2,'ubunN'],[3.2,'ubun'],[4.8,'ubun'],[6,'puncak'],[7,'puncak'],[8.6,'ubun'],[9.6,'ubunN'],[10.6,'ubun'],[12,'puncak'],[14.2,'tengkuk'],[15,'tengkuk'],[17,'puncak'],[18.4,'ubun'],[19.2,'ubunN'],[21,'bawah'],[22,'bawah']],
 LAIN:{usap:[[0,.6],[3,.62],[4.6,.9],[6.2,1.75],[10.4,1.75],[12,2.1],[14.4,3.7]],
  az:[[0,-.3],[4,-.6],[8,-.8],[12,-1.3],[14.4,-2.1],[17,-1.4],[22,-.6]],el:[[0,.3],[4,.45],[8,.5],[14.4,.35],[22,.4]],jr:[[0,.78],[4,.68],[14.4,.72],[22,.7]],ty:[[0,.02],[4,.05]],tz:[[0,.03],[14,0]],tx:[[0,0]]},
 LANGKAH:[{a:0,b:9.8,nm:'Sebagian',j:'Usap sebagian kepala',h:'Wajib',k:'Basahi tangan lalu usap. Menurut mazhab Syafi‘i, sebagian kulit kepala atau rambut yang masih di batas kepala sudah mencukupi.'},
  {a:9.8,b:22,nm:'Seluruhnya',j:'Usap dari depan ke belakang',h:'Sunnah',k:'Tempelkan kedua tangan di depan kepala, jalankan sampai tengkuk, lalu kembalikan ke tempat semula.'}],
 TANDA:[{a:4.4,b:9,t:'Sebagian ini sudah cukup',dy:-60,p:()=>titikH(0,.14,.06)},{a:13.6,b:15.6,t:'Sampai tengkuk',dy:40,p:()=>titikH(0,.0,-.11)}]};
const TELINGA={akhir:18,KANAN:[[0,'bawah'],[.3,'bawah'],[2.4,'telingaN'],[3.4,'telingaA'],[4.4,'telingaA'],[5.8,'telingaB'],[7.2,'telingaC'],[8.6,'telingaA'],[10,'telingaB'],[11.4,'telingaC'],[12.8,'telingaA'],[14,'telingaN'],[16,'bawah'],[18,'bawah']],
 LAIN:{kuping:[[0,0],[3.4,0],[11.4,1.1]],
  az:[[0,-.6],[3.4,-1.15],[7.4,-1.2],[9,-1.95],[12.8,-2],[15,-1.1],[18,-1.3]],el:[[0,.15],[3.4,.42],[9,.2]],jr:[[0,.66],[3.4,.42],[12.8,.42],[15,.48],[18,.46]],ty:[[0,.01],[3.4,.012]],tz:[[0,.02],[3.4,0]],tx:[[0,0],[3.4,-.04]]},
 LANGKAH:[{a:0,b:8,nm:'Lipatan',j:'Telunjuk di lipatan dalam',h:'Sunnah',k:'Pakai air yang baru. Ujung telunjuk masuk ke lubang telinga lalu mengikuti lipatan daun telinga.'},
  {a:8,b:18,nm:'Belakang',j:'Ibu jari di belakang telinga',h:'Sunnah',k:'Ibu jari mengusap bagian belakang bersamaan dengan telunjuk. Kedua telinga diusap serentak, tiga kali.'}],
 TANDA:[{a:3.6,b:7.8,t:'Telunjuk',dx:34,dy:-14,p:()=>letakTulang(HK,9)},{a:9.2,b:12.8,t:'Ibu jari',dx:-110,dy:-50,p:()=>letakTulang(HK,4)}]};
const DOA={akhir:20,KANAN:[[0,'bawah'],[.3,'bawah'],[2.6,'doa'],[17.4,'doa'],[19.6,'bawah'],[20,'bawah']],
 LAIN:{az:[[0,-.3],[8,-.55],[20,.4]],el:[[0,.12],[8,.2],[20,.12]],jr:[[0,.95],[20,.95]],ty:[[0,-.08]],tz:[[0,.08]],tx:[[0,0]]},
 LANGKAH:[{a:0,b:9.6,nm:'Syahadat',j:'Berdoa sesudah wudhu',h:'Sunnah',ar:'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُوْلُهُ',k:'Menghadap kiblat sambil mengangkat kedua tangan. Aku bersaksi tiada tuhan selain Allah semata, tiada sekutu bagi-Nya, dan Muhammad hamba dan utusan-Nya.'},
  {a:9.6,b:20,nm:'Doa',j:'Mohon disucikan dan diterima taubatnya',h:'Sunnah',ar:'اَللّٰهُمَّ اجْعَلْنِيْ مِنَ التَّوَّابِيْنَ وَاجْعَلْنِيْ مِنَ الْمُتَطَهِّرِيْنَ',k:'Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan orang-orang yang menyucikan diri.'}],TANDA:[]};
/* cermin -1 = anggota kiri */
const op={cermin:1,warna:1,tembus:0};let A;
const ADEGAN=[
 {nm:'Telapak',jdl:'Membasuh telapak tangan',akhir:21,LANGKAH:LANGKAH_P,TANDA:TANDA_P,pasang:pasangTangan,gerak:(t,j,o)=>gerakTangan({LAIN:LAIN_P,KIRI:KIRI_P,dua:1},t,j,o)},
 ...[['Kumur','Berkumur',KUMUR],['Hidung','Membersihkan hidung',HIDUNG],['Wajah','Membasuh wajah',WAJAH]].map(([nm,jdl,C])=>({nm,jdl,...C,pasang:pasangKepala,gerak:(t,j,o)=>gerakKepala(C,t,j,o)})),
 {nm:'Tangan',jdl:'Membasuh tangan',akhir:37,sisi:'Tangan',LANGKAH:LANGKAH_T,TANDA:TANDA_T,pasang:pasangTangan,gerak:(t,j,o)=>gerakTangan({LAIN:LAIN_T,KIRI:KIRI_T},t,j,o)},
 ...[['Kepala','Mengusap kepala',KEPALA],['Telinga','Mengusap telinga',TELINGA]].map(([nm,jdl,C])=>({nm,jdl,...C,pasang:pasangKepala,gerak:(t,j,o)=>gerakKepala(C,t,j,o)})),
 {nm:'Kaki',jdl:'Membasuh kaki',akhir:40,sisi:'Kaki',LANGKAH:LANGKAH_F,TANDA:TANDA_F,pasang:pasangKaki,gerak:gerakKaki},
 {nm:'Doa',jdl:'Doa sesudah wudhu',...DOA,pasang:pasangKepala,gerak:(t,j,o)=>gerakKepala(DOA,t,j,o)}];
const PASANG=[pasangTangan,pasangKepala,pasangKaki];
return{ren,scene,cam,orb,ADEGAN,
 buka(i){A=ADEGAN[i];for(const f of PASANG)if(f!==A.pasang)f(false);A.pasang(true)},
 gambar(t,jam,o){op.cermin=o.kiri?-1:1;A.gerak(t,jam,op);ren.render(scene,cam)}}};
