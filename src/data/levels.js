export const firstDrops = {
  id: 1, name: 'First Drops',
  hub: { x: 0, z: 0, surface: 26.35, radius: 3 },
  destination: { x: 0, z: -40, surface: 28.5, radius: 4 },
  hoverSeconds: 2, hoverSpeed: 1.2, maxHeight: 7
}
export const chapters=[firstDrops.name,'Soggy Chai Run','Gale Force','Blackout at the Clinic','Granny’s Flying Laundry','Lightning Turbo','The Final Mayhem']
export const stations=[
 {x:-5.18,z:-3.6,y:26.32,r:1.56},
 {x:-17.3,z:-16.36,y:28.32,r:2.04},
 {x:21.97,z:.21,y:18.32,r:3.1}
]
const roof=(x,z,surface)=>({x,z,surface,radius:4})
export const levels=[
 {...firstDrops,cargo:'books',mass:1,count:1,goals:[firstDrops.destination]},
 {id:2,name:chapters[1],cargo:'chai',mass:1.25,count:3,goals:[firstDrops.destination,roof(-18.84,-37.35,27),roof(18.8,-37.54,28)]},
 {id:3,name:chapters[2],cargo:'rations',mass:3,count:2,goals:[roof(0,-65,29)],chimney:{x:-7,z:-29,r:2.1,h:43}},
 {id:4,name:chapters[3],cargo:'medicine',mass:1,count:1,goals:[roof(0,-65,28.5)],limit:180}
]
export const course=[
 [0,34],[-2,35],[-5,36],[-2,36],[2,34],[5,33],[3,32],[-1,34],[-4,34],[0,32]
].map(([x,y],i)=>({x,y,z:-81+i*9,radius:4.35,surface:y-3}))
levels.push(
 {id:5,name:chapters[4],cargo:'tiffin',mass:1.4,count:1,goals:[roof(0,-64,28.5)]},
 {id:6,name:chapters[5],cargo:'turbo',mass:1.8,count:1,goals:[roof(0,-70,29.4)]},
 {id:7,name:chapters[6],cargo:null,mass:0,count:10,goals:[],course}
)
