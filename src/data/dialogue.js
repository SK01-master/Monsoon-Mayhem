export const firstDropsDialogue = {
  speaker: 'Clara',
  opening: 'Good morning, Pixel. The monsoon has arrived and the roads are now rivers. You’re our entire delivery team.',
  takeoff: 'Up with W. Gently. The rain is only getting started.',
  delivered: 'Clean drop, and the books are still dry!'
}
export const failure='We’ve got you. Dry off those rotors and try again.'
export const scripts=[
 {opening:['Clara',firstDropsDialogue.opening],takeoff:['Clara',firstDropsDialogue.takeoff],delivered:['Clara',firstDropsDialogue.delivered]},
 {opening:['Luca','Three flasks, three buildings. If rain gets in the chai, it becomes soup.'],
 crows:['Luca','The crows are hiding from the rain under that water tank. Fly over it.'],
 low:['Clara','Twenty percent. Find a charging pad before you go for a swim.']},
 {opening:['Clara','Red alert, Pixel. A heavy box and this wind mean slow turns, so plan early.'],
 mill:['Luca','I just saw my awning fly past! Stay low behind the mill chimney.']},
 {opening:['Dr. Weber','The storm has cut our power, and our medicine is nearly gone. Can you reach us?'],
 storm:['Clara','Pixel, this is the one. Watch the lightning and avoid the walls.'],
 route:['Luca','Follow the lanterns. We’re lighting your way.'],
 delivered:['Dr. Weber','It’s here. Thank you, little one.'],
 return:['Clara','Come home, Pixel. You’ve earned a full charge.']}
]
scripts.push(
 {opening:['Granny Greta','Yoo-hoo, flying blender! Come here, my laundry needs a ride!'],
 warning:['Clara','Do not stop for her. She still has our last drone.'],
 caught:['Granny Greta','Got one! You’ll look lovely beside my teapot.']},
 {opening:['Professor Klaus','My turbo is powered by lightning! I have tested it zero times. Magnificent!'],
 smoke:['Clara','Professor, why is it smoking in the rain?'],
 answer:['Professor Klaus','That is the confidence escaping.'],
 bass:['DJ Felix','Thunder on drums, me on bass! Fly, little orange mosquito!']},
 {opening:['Baron Bruno','Bow before the Drone King! Not even this storm can stop my golden beauty!'],
 backwards:['Luca','It’s flying backwards into the storm, Bruno.'],
 caw:['Captain Otto','My sky, my storm. Pay the tax in vada pav.'],
 lost:['Baron Bruno','I allowed you to win. My remote is merely wet.']}
)
