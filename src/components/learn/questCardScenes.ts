// Decorative, language-independent previews of the authored Grade 2 missions.
// All markup is authored here; never interpolate user or remote content.
const path = (d: string, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const circle = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label = (x: number, y: number, value: string, size = 20) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#344b60" stroke="none" font-size="${size}" font-weight="800">${value}</text>`;
const group = (x: number, y: number, body: string, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const gem = path('M-12 0-6-8H6L12 0 0 14Z', '#78c9e1') + path('M-12 0H12M-6-8 0 14 6-8');
const star = path('M0-12 4-4 13-3 6 4 8 13 0 8-8 13-6 4-13-3-4-4Z', '#f5cc63');
const water = path('M40 119q17-12 34 0t34 0t34 0t34 0t34 0t30 0M52 134q17-10 34 0t34 0t34 0t34 0t30 0', 'none', 'stroke="#6ab4c7"');
const rock = path('M-24 9-18-9 5-15 24-3 27 10Z', '#b1c6c8');
const log = rect(-42, -9, 84, 18, '#d6aa78') + circle(36, 0, 9, '#efd0a2') + path('M-32-2H23M-26 4H17');
const lantern = path('M-8-25v-7q8-9 16 0v7') + rect(-17,-24,34,48,'#f7cc72',10) + path('M-17-13H17M-17 12H17M0-24V24') + path('M-6 25H6M0 26v8');
const cart = path('M-36-12H36L26 18H-26Z','#b4a7cf') + circle(-21,24,7,'#718399') + circle(21,24,7,'#718399') + group(-16,-21,gem,.75) + group(5,-25,gem,.85) + group(22,-17,gem,.65);
const owl = path('M-25-15-25-42-8-28Q0-33 8-28L25-42V-15Q37 28 0 34-37 28-25-15Z','#b39bc9') + circle(-11,-7,13,'#fff2d3') + circle(11,-7,13,'#fff2d3') + circle(-10,-7,3,'#344b60') + circle(10,-7,3,'#344b60') + path('M-5 3H5L0 11Z','#e9b15e') + path('M-17 17-10 23M17 17 10 23M-12 34v5M12 34v5');
const mole = path('M-30 29Q-38-20 0-25 38-20 30 29Z','#a99d93') + circle(-20,-17,8,'#a99d93') + circle(20,-17,8,'#a99d93') + path('M-11-3v2M11-3v2') + path('M-7 5Q0 17 7 5Z','#e7aca4') + path('M-30 20-10 29-30 32M30 20 10 29 30 32','#efd1bc');
const beaver = path('M23 18Q66-7 55 30 42 47 20 32Z','#a98061') + path('M33 18 49 34M43 11 54 24M32 32 51 15') + path('M-25 31Q-38-12 0-20 35-9 25 31Z','#bd946f') + circle(-20,-25,9,'#bd946f') + circle(20,-25,9,'#bd946f') + circle(0,-11,27,'#caa27c') + circle(-9,-14,3,'#344b60') + circle(9,-14,3,'#344b60') + path('M-5-4H5L0 1Z','#344b60') + rect(-7,3,14,12,'#fff8e8',2) + path('M0 3v12');
const deer = path('M-18-30-24-50m6 20 3-22m-7 10-12-6M18-30 24-50m-6 20-3-22m7 10 12-6') + path('M-22-13-42-27-38-8-22-3M22-13 42-27 38-8 22-3','#d4a071') + path('M-22 12Q-35 49 0 48 35 49 22 12','#d4a071') + path('M-23-24Q0-35 23-24L20 6Q0 33-20 6Z','#e6b586') + circle(-10,-8,3,'#344b60') + circle(10,-8,3,'#344b60') + path('M-6 5H6L0 11Z','#344b60') + path('M-12 42v12M12 42v12');
const dragon = path('M16 22Q62 39 57 0L47 17 23 5','#8bc6a3') + path('M-19 6-43-25-44 10-27 17M17 6 40-25 43 10 27 17','#b6a7dc') + path('M-24 28Q-35-11 0-22 34-9 24 28Z','#8bc6a3') + path('M-22-19-19-44-4-30M5-30 20-44 23-15','#8bc6a3') + rect(-25,-30,50,40,'#9bd5b0',18) + circle(-10,-15,3,'#344b60') + circle(10,-15,3,'#344b60') + path('M-6-3Q0 2 7-3') + path('M-12 28v8M12 28v8');
const sparkles = group(63,42,star,.55) + group(218,28,star,.45) + path('M75 100l-7 7M215 93l9 5','none','stroke="#72ad98"');
const gate = path('M-34 49V-22Q0-61 34-22V49Z','#b5a4d4') + path('M-23 49V-17Q0-44 23-17V49Z','#fff4d7') + circle(15,14,3,'#e5b95a');

export const questCardScenes: Record<string, string> = {
 // Stepping-Stone River: stones, thawing ice, tools, and the dam.
 'G02-03-L01': water + [0,1,2].map(i => group(77+i*64,100-i*25,rock) + label(77+i*64,104-i*25,String(120+i*10),14)).join('') + path('M72 63Q100 24 131 45m-9-11 11 11-16 3','none','stroke="#4b8c7d"'),
 'G02-03-L02': group(138,87,beaver,.8) + path('M98 29 159 23 183 55 175 130H94L82 67Z','#bbe5ee','fill-opacity=".65"') + path('M100 33 115 56 103 76M160 32 148 66 161 86','none','stroke="#fffaf0"') + circle(210,33,15,'#f7cc72') + path('M191 54 172 73M206 58 190 91','none','stroke="#e2b451"'),
 'G02-03-L03': path('M57 113Q140 143 221 111L208 95H72Z','#d9b58a') + path('M68 112 197 100M80 124 211 111M77 101 191 124') + path('M107 97 126 51 138 56 120 102Z','#d9a378') + path('M117 45 126 29 159 41 151 57Z','#8ca8b7') + rect(165,54,36,30,'#fff5d8') + label(183,75,'?',22),
 'G02-04-L01': water + [0,1,2].map(i => group(143,68+i*22,log,1.3)).join('') + group(76,40,log,.7),
 'G02-04-L02': water + rect(124,44,32,83,'#d7ae7a') + [0,1,2].map(i => group(82,105-i*21,rock,.65)).join('') + [0,1].map(i => group(198,105-i*21,rock,.65)).join('') + path('M75 37H204m-10-7 10 7-10 7','none','stroke="#688d74"'),
 'G02-04-L03': water + group(89,70,beaver,1.1) + rect(155,64,65,62,'#e2be8c') + [0,1,2,3].map(i => path(`M${163+i*16} 66v58`)).join('') + path('M153 87h69M153 109h69') + sparkles,
 // Mirror Lake: visible tools and effects, never a solution to a check.
 'G02-05-L01': water + path('M117 24H155V39L178 96Q188 125 138 127 91 125 99 97L119 39Z','#f5fbef') + path('M106 83Q139 94 171 83L180 108Q181 126 138 126 97 124 99 108Z','#89d3bf') + rect(115,18,43,12,'#d7ac7f',3) + circle(131,99,5,'#daf1d3') + circle(149,110,4,'#daf1d3') + circle(185,48,7,'#a1d9cf') + circle(197,27,4,'#a1d9cf'),
 'G02-05-L02': water + path('M70 110H211L190 129H91Z','#d7ac7f') + path('M140 22v89') + path('M136 27 81 98H136Z','#fff9e7') + path('M147 31 205 98H147Z','#b9dbe5') + group(120,75,star,.6) + group(168,79,star,.65) + group(157,52,star,.35),
 'G02-05-L03': water + circle(99,66,35,'#d9f2ef') + label(99,73,'2 + 3',17) + circle(188,52,24,'#e8dff5') + label(188,61,'?',27) + path('M64 125Q138 69 213 125','none','stroke="#efd082" stroke-width="9"') + path('M213 28l9-7m-1 26 12 1M172 17l-3-8'),
 'G02-06-L01': path('M49 83H231','none','stroke="#76b7c8"') + group(94,55,star,1.5) + group(94,111,star,.9) + path('M156 36 180 71 204 36Z','#b6a3d9') + path('M156 125 180 93 204 125Z','#d8c9e9') + path('M139 28V132','none','stroke="#8bbcc7" stroke-dasharray="4 6"'),
 'G02-06-L02': water + path('M131 35Q161 27 155 57 133 66 131 35Z','#f3d279') + [72,202].map(x => group(x,103,rock,1.15)+group(x-11,89,gem,.6)+group(x+10,88,gem,.6)).join('') + path('M118 75 92 83m68-8 28 8','none','stroke="#6b9ca4"'),
 'G02-06-L03': rect(73,24,135,105,'#b5a4d4',24) + rect(83,34,115,85,'#e1f2f1',18) + group(141,76,owl,.95) + path('M89 37 101 60 91 79M192 40 180 60 192 76','none','stroke="#fffdf2"') + sparkles,
 // Crystal Mine.
 'G02-07-L01': path('M42 133H237M50 126H229') + group(89,96,cart,1.05) + group(188,96,cart,.8) + path('M39 71 72 22 115 41M177 32 208 19 241 71','none','stroke="#afa7ba"'),
 'G02-07-L02': path('M58 31H222M58 85H222','none','stroke="#826e72"') + [0,1].map(row => [0,1,2].map(col => group(87+col*53,55+row*52,lantern,.55)).join('')).join(''),
 'G02-07-L03': rect(136,27,86,103,'#fff4dc') + path('M136 57H222M136 84H222M136 108H222M174 27V130') + group(155,43,gem,.6) + label(197,49,'?',19) + label(197,77,'?',19) + rect(56,85,60,43,'#d6b084') + group(86,102,gem,.85),
 'G02-08-L01': [0,1,2].map(i => {const x=77+i*64; return circle(x,72,28,'#fff2b5') + group(x-11,61,path('M0 0Q-28-25-22 1-13 11 0 0','#e2f3ed')) + group(x+11,61,path('M0 0Q28-25 22 1 13 11 0 0','#e2f3ed')) + rect(x-9,53,18,33,'#a5c682',9) + circle(x,49,10,'#b6a7d3') + group(x,110,gem,.65); }).join(''),
 'G02-08-L02': group(198,78,gate,1.05) + group(89,98,cart,1.15) + path('M39 135H234M136 112h26m-9-7 9 7-9 7','none','stroke="#8b7da3"'),
 'G02-08-L03': path('M66 129V42L91 20H189L215 42V129Z','#b5a4d4') + path('M80 127V43L111 31V127M200 127V43L169 31V127','#dfd4ed') + group(140,96,mole,.95) + [91,190].map(x => circle(x,75,9,'#efcd75')).join('') + sparkles,
 // Shape Forest.
 'G02-09-L01': path('M73 126V65L140 20 207 65V126Z','#b1c9a1') + path('M91 126V73L140 42 189 73V126Z','#fff6d9') + [[73,126],[73,65],[140,20],[207,65],[207,126]].map(([x,y])=>circle(x,y,7,'#f3cd6c')).join(''),
 'G02-09-L02': path('M44 102Q64 9 152 29 223 48 238 131L44 102Z','#b8c8a4') + path('M62 106Q82 38 148 49 204 61 218 126Z','#f9edcf') + path('M63 108 219 131') + circle(116,86,20,'#b9a4da') + path('M100 73 132 99M101 99 131 73') + group(178,106,log,.55),
 'G02-09-L03': rect(71,32,137,92,'#fff3d5',14) + path('M94 103 119 55 144 103Z','#a8c9a2') + label(176,78,'?',37) + path('M187 108 215 65 229 78 194 113Z','#b59bd3') + group(224,48,star,.6),
 'G02-10-L01': path('M64 31 113 42 166 28 216 39V128L165 117 113 131 64 118Z','#fff6d9') + path('M113 42V131M166 28V117','none','stroke="#cfbd91"') + path('M84 103V65H145V95H194','none','stroke="#678f7b" stroke-width="5" stroke-dasharray="6 6"') + group(84,103,star,.55) + path('M188 89 201 96 188 103','#d5a2a2') + path('M146 66 135 83H157Z','#a2bc8b'),
 'G02-10-L02': path('M45 111H235','none','stroke="#8ba379"') + path('M62 121H141V76H209','none','stroke="#bc9770" stroke-width="12"') + group(81,86,mole,.7) + path('M128 42h37m-10-8 10 8-10 8M192 60V27m-8 10 8-10 8 10','none','stroke="#638d81" stroke-width="5"') + path('M215 122V78l22 7-22 11','#e4b46b'),
 'G02-11-L01': group(151,78,deer,.9) + [57,77,204,224].map(x=>rect(x,72,12,60,'#d9b080',2)).join('') + path('M51 90H95M198 90H240') + rect(73,118,129,17,'#f1d078',2) + [0,1,2,3,4,5,6,7].map(i=>path(`M${82+i*15} 119v${i%2?6:10}`)).join('') + sparkles,
 // Tangled Tower.
 'G02-11-L02': group(90,79,gate) + group(194,79,gate) + path('M90 69v39m-20-25h40M73 83l-9 18h18Zm34 0-9 18h18Z','#edcb78') + path('M180 101q14 16 28 0M194 98V71m0 11q-20-20-20 5m20-5q20-20 20 5','none','stroke="#62aab9"'),
 'G02-11-L03': path('M54 128V105H88V83H122V61H156V39H192V128Z','#c3afd9') + circle(190,48,30,'#fff7df') + path('M190 28V48L206 57') + rect(68,31,48,40,'#fff8e6') + path('M68 44H116M79 27v9M104 27v9') + group(92,56,star,.45),
 'G02-12-L01': rect(156,24,66,100,'#fff6dc') + path('M168 45H211M185 45V112M168 66H211M168 87H211M168 108H211') + path('M49 87H135L127 129H57Z','#d6ae7f') + group(77,75,gem,.8) + group(110,69,lantern,.5) + path('M59 104H126M63 115H122'),
 'G02-12-L02': group(80,88,gate,.9) + group(204,88,gate,.9) + rect(111,37,58,82,'#fff6df') + [0,1,2].map(i => group(127,54+i*23,star,.37)).join('') + group(151,100,star,.37) + path('M134 20h21m-8-7 8 7-8 7','none','stroke="#7f9c76"'),
 'G02-13-L01': path('M49 26Q140 58 231 26','none','stroke="#8d7e96"') + group(82,73,lantern,.9) + group(140,92,lantern,1.1) + group(202,73,lantern,.9) + group(49,101,star,.5) + group(235,110,star,.4),
 'G02-13-L02': group(141,87,dragon,1.15) + path('M58 90Q29 50 70 39 96 40 84 57 70 71 56 58M197 55q30-27 38 1 3 19-21 34','none','stroke="#ba97cc" stroke-width="5"') + path('M66 22l5 9M213 108l10 7','none','stroke="#daaa51"') + sparkles,
};
