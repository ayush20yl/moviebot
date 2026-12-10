// Lumen's deck. Each game deals 5: two "story" (g), one "tone" (t), one "era" (e), one "scope and taste" (s),
// always choosing the ones this player has seen least recently.
// Option: [label, traits, Lumen's mood, Lumen's comment]
export const QUESTIONS = [
  /* ---------- g: what kind of story ---------- */
  { id: 'door', group: 'g', q: "You're walking through a forest at night and find a door standing on its own. It's slightly open. What do you do?", o: [
    ['Walk straight through', { wonder: 2, adrenaline: 1 }, 'delighted', 'Straight through! No map, no plan. You want to be taken somewhere.'],
    ['Knock first', { heart: 1, light: 2 }, 'happy', "You knocked. On a door. In a forest. That's the sweetest thing I've heard all week."],
    ['Look behind it', { mind: 2.5 }, 'intrigued', "Behind it. Of course. You don't want the magic, you want to know how the trick works."],
    ['Turn around and leave', { fear: 2, dark: 1 }, 'sly', 'Smart. You know exactly how these stories end. Which means you secretly love them.']] },
  { id: 'envelope', group: 'g', q: 'A stranger presses an envelope into your hand and vanishes into the crowd. Inside is…', o: [
    ['A hand-drawn map', { wonder: 1.5, adrenaline: 1.5 }, 'delighted', "A map! X marks somewhere you've never been. I can see your feet itching."],
    ['A confession', { dark: 2, mind: 1 }, 'sly', "Someone's secret, in your hands. You like a story with mud on its shoes."],
    ['A love letter, not meant for you', { heart: 2, laugh: 1 }, 'happy', 'A misdelivered love letter. Romance with a side of trouble. Delicious.'],
    ['A photo of you, taken a minute ago', { fear: 2, mind: 1.5 }, 'spooked', "…That one gave even me a chill. Every feather is standing up."]] },
  { id: 'sound', group: 'g', q: 'Late at night in a strange old hotel, you hear something through the wall. Which sound do you follow?', o: [
    ['Laughter', { laugh: 3 }, 'amused', 'Laughter. You want to be in on the joke, not stuck outside the door.'],
    ['A piano, far away', { heart: 1.5, music: 2, old: 0.5 }, 'intrigued', "A piano somewhere in the dark. You're a romantic, whether you admit it or not."],
    ['Footsteps that stop when you stop', { fear: 2.5, adrenaline: 0.5 }, 'spooked', "The footsteps?! Brave or foolish. Either way, I'm turning the lights down."],
    ['Engines revving', { adrenaline: 3 }, 'delighted', 'Engines! Seatbelt on. Tonight is not for sitting still.']] },
  { id: 'mask', group: 'g', q: 'At a masquerade, someone hands you a mask. Whose face is on it?', o: [
    ["A hero's", { adrenaline: 1.5, light: 1, popular: 1, wonder: 0.5 }, 'delighted', 'A hero! You want someone to root for, loudly, with popcorn.'],
    ["A villain's", { dark: 2, fear: 0.5, mind: 0.5 }, 'sly', 'The villain. Naturally. They always get the best lines.'],
    ["A clown's", { laugh: 2, dark: 0.5 }, 'amused', "A clown. Funny… or unsettling. I'll be keeping an eye on you."],
    ['Your own', { real: 2, heart: 1, mind: 0.5 }, 'intrigued', 'Your own face. Interesting. You want a story that looks back at you.']] },
  { id: 'companion', group: 'g', q: "You're setting off on a long journey. Who comes with you?", o: [
    ['A loyal dog', { light: 2, heart: 1 }, 'happy', 'A dog. Loyal, warm, and guaranteed to make you cry at some point.'],
    ['A robot who never stops talking', { wonder: 1.5, laugh: 1, mind: 0.5 }, 'amused', 'A chatty robot. You like the future, as long as it has a sense of humour.'],
    ['A charming liar', { dark: 1, laugh: 1, mind: 1.5 }, 'sly', "A charming liar. You'll never be bored, and you'll never quite trust them. Perfect."],
    ['No one. I travel alone.', { real: 1, dark: 1, adrenaline: 1 }, 'knowing', "Alone. Quiet, determined. I know a few lone wanderers you'd get along with."]] },
  { id: 'power', group: 'g', q: 'You wake up with a superpower, but it only lasts one night. Which one do you hope it is?', o: [
    ['Flying', { wonder: 2, adrenaline: 1, light: 0.5 }, 'delighted', 'Flying! Arms out, wind in your face. You want a film that soars.'],
    ['Reading minds', { mind: 2, dark: 0.5 }, 'intrigued', "Mind reading. Dangerous. You want to know what everyone's hiding. Don't read mine."],
    ['Turning invisible', { dark: 1, laugh: 1, mind: 0.5 }, 'sly', "Invisible. Mischief or espionage? Don't answer. I can guess."],
    ['Turning back time', { heart: 1.5, wonder: 1, mind: 0.5 }, 'knowing', "Turning back time. There's something you'd fix, isn't there? Softie."]] },
  { id: 'train', group: 'g', q: "The night train you're on stops in the middle of nowhere at 3am. What happens next?", o: [
    ['Someone on board has been murdered', { mind: 2, dark: 1 }, 'sly', 'A murder on a train. Classic. Everyone is a suspect, especially the conductor.'],
    ['You meet someone wonderful in the dining car', { heart: 2.5 }, 'happy', "Love in the dining car. Oh, you're a romantic. Don't deny it."],
    ['The doors open and nobody is outside', { fear: 2, mind: 1 }, 'spooked', "Nobody outside. Nobody at all. My feathers just stood on end."],
    ['Bandits on horseback', { adrenaline: 2, old: 1 }, 'delighted', 'Bandits! Hold on to your hat. I love it.']] },
  { id: 'basement', group: 'g', q: "Someone gives you a key with a tag that says: 'Never open the basement.' You…", o: [
    ['Open it immediately', { fear: 2, adrenaline: 0.5 }, 'surprised', 'Immediately?! You are every horror character, and I adore you for it.'],
    ['Wait until everyone is asleep', { fear: 1, mind: 1.5, dark: 0.5 }, 'sly', 'Patient and nosy. A dangerous combination. My favourite kind.'],
    ['Throw the key in the river', { light: 2 }, 'happy', "Into the river. Sensible. You'll make it to the end credits."],
    ['Make a copy and sell it', { laugh: 1.5, dark: 1 }, 'amused', "Monetising the mystery! You'd do very well in a heist film."]] },
  { id: 'creature', group: 'g', q: 'You can meet one creature in the woods tonight. Which one?', o: [
    ['A dragon', { wonder: 2.5, epic: 0.5 }, 'delighted', 'A dragon! Go big or go home.'],
    ['A wolf that talks', { wonder: 1, light: 1, laugh: 0.5 }, 'amused', "A talking wolf. Charming, until it isn't."],
    ["Something you can't quite see", { fear: 2.5 }, 'spooked', "Something you can't see. Brr. I'm hiding behind my own tail."],
    ['A lost astronaut', { wonder: 1.5, mind: 1 }, 'intrigued', 'An astronaut, lost in the woods? Now that is a story.']] },
  { id: 'getaway', group: 'g', q: "You're the getaway driver. What went wrong?", o: [
    ['Nothing. It went perfectly.', { adrenaline: 1.5, laugh: 0.5, popular: 0.5 }, 'sly', "Perfectly? Nothing goes perfectly in a heist. That's the fun."],
    ['The money is fake', { mind: 1.5, laugh: 1 }, 'amused', 'Fake money! Oh, the betrayal. Delicious.'],
    ['Your partner is an undercover cop', { dark: 1.5, mind: 1, adrenaline: 0.5 }, 'surprised', 'An undercover cop! Trust no one, my friend. Not even me.'],
    ['You fell asleep at the wheel', { laugh: 2.5 }, 'amused', "Asleep at the wheel. You'd be the comic relief, and you'd steal the show."]] },
  { id: 'bottle', group: 'g', q: 'A message in a bottle washes up at your feet. It says…', o: [
    ["'Help. Island. Hurry.'", { adrenaline: 1.5, real: 0.5 }, 'surprised', "A rescue! You'd be on that boat before you finished reading."],
    ["'I'll wait for you here every summer.'", { heart: 2.5 }, 'knowing', 'Every summer… oh, that one stings. Lovely.'],
    ['Coordinates and a drawing of a skull', { wonder: 1.5, adrenaline: 1 }, 'delighted', 'Treasure! Pack a shovel. Pack two.'],
    ['Something in your own handwriting', { mind: 2, fear: 1 }, 'spooked', 'Your own handwriting? I need to sit down. I am always sitting down. Still.']] },
  { id: 'role', group: 'g', q: "You've been cast in a film. Which role is yours?", o: [
    ['The hero who saves the day', { adrenaline: 1.5, light: 1, popular: 0.5 }, 'delighted', 'The hero. Big entrance, bigger finish. I can already hear the music.'],
    ['The detective who works it out', { mind: 2.5 }, 'intrigued', 'The detective. You notice things. I noticed you noticing.'],
    ['The best friend with all the jokes', { laugh: 2.5 }, 'amused', 'The funny best friend. The real star, if we are being honest.'],
    ['The one nobody suspects', { dark: 2, mind: 1 }, 'sly', 'The one nobody suspects. Ooh. I suspect you a little now.']] },
  { id: 'midnight', group: 'g', q: 'Your phone buzzes at midnight. Unknown number. The message says…', o: [
    ["'I know what you did.'", { dark: 1.5, fear: 1, mind: 1 }, 'spooked', 'What did you do?! No. Don’t tell me. Let the film tell me.'],
    ["'Are you awake? I can't stop thinking about you.'", { heart: 2.5 }, 'happy', 'Oh! Butterflies. A love story it is, then. Maybe.'],
    ["'The ship leaves at dawn. Bring the map.'", { adrenaline: 1.5, wonder: 1 }, 'delighted', "Adventure is texting you. You'd better answer."],
    ["'lol wrong number'", { laugh: 2, light: 1 }, 'amused', "Wrong number. Life's whole comedy, in three words."]] },
  { id: 'mansion', group: 'g', q: "You're alone in an old mansion. Which room do you explore first?", o: [
    ['The locked study', { mind: 2, dark: 0.5 }, 'intrigued', 'The locked study. Secrets live behind locked doors. You know that.'],
    ['The ballroom', { heart: 1.5, old: 1, music: 0.5 }, 'happy', 'The ballroom. Chandeliers, music, a glance across the room. Swoon.'],
    ['The attic, where the noise came from', { fear: 2.5 }, 'spooked', 'Toward the noise. Why is it always toward the noise?'],
    ['The kitchen, obviously', { laugh: 1.5, light: 1 }, 'amused', "The kitchen. Priorities. I respect a person who explores with snacks."]] },
  { id: 'timemachine', group: 'g', q: 'You find a time machine that works exactly once. Where do you go?', o: [
    ['To see the dinosaurs', { wonder: 2, adrenaline: 1 }, 'delighted', 'Dinosaurs! Bring a camera, and maybe run in a zigzag.'],
    ['To the night your parents met', { heart: 2, laugh: 0.5 }, 'happy', 'Your parents’ first night. Sweet, and a little bit chaotic.'],
    ['To stop something terrible from happening', { real: 1.5, adrenaline: 1, dark: 0.5 }, 'knowing', 'To fix history. Noble. Heavy. I know the kind of story you need.'],
    ['A thousand years into the future', { wonder: 1.5, mind: 1, new: 0.5 }, 'intrigued', "A thousand years ahead. Bold. I hope they still have cinemas."]] },
  { id: 'deal', group: 'g', q: 'A stranger at a bar offers you a deal you cannot refuse. What is the catch?', o: [
    ['You have to rob a casino', { adrenaline: 1, laugh: 1, mind: 1 }, 'sly', 'A casino job. Suits, plans, one thing going wrong. Wonderful.'],
    ['You have to forget someone forever', { heart: 1.5, mind: 1.5 }, 'knowing', 'Forget someone forever. Oof. That one goes straight to the heart.'],
    ['You have to win a fight, tonight', { adrenaline: 2.5 }, 'surprised', 'A fight, tonight! Gloves on. I’ll be in your corner.'],
    ["There's no catch. That's the scary part.", { fear: 1.5, dark: 1, mind: 0.5 }, 'spooked', "No catch… that is the scariest catch of all."]] },
  { id: 'crate', group: 'g', q: "There's a crate on the deck of your ship, and it was not there yesterday. What's inside?", o: [
    ['Gold, lots of it', { adrenaline: 1.5, wonder: 0.5 }, 'delighted', 'Gold! Now everyone on board is your enemy. Exciting.'],
    ['A sleeping creature', { fear: 1.5, wonder: 1 }, 'spooked', "Sleeping. For now. Let's whisper."],
    ['A stowaway with a secret', { heart: 1, mind: 1.5 }, 'intrigued', 'A stowaway with a secret. Who are they running from? I need to know.'],
    ['Something that is ticking', { adrenaline: 2, dark: 0.5 }, 'surprised', 'Ticking?! Cut the red wire. No, the blue one. No!'] ] },
  { id: 'weapon', group: 'g', q: 'Every hero needs a weapon. Pick yours.', o: [
    ['A sword', { epic: 1, wonder: 1, old: 0.5 }, 'delighted', 'A sword. Steel, honour, very dramatic music.'],
    ['A laser', { wonder: 1.5, adrenaline: 1, new: 0.5 }, 'delighted', 'Pew pew. I mean: a fine choice. Pew.'],
    ['Wit', { laugh: 2, mind: 0.5 }, 'amused', 'Wit. The sharpest weapon there is. You and I will get along.'],
    ['A camera', { real: 2, mind: 0.5 }, 'knowing', 'A camera. The truth is the weapon. I like that a lot.']] },
  { id: 'island', group: 'g', q: "You're stranded on a desert island. What washes up first?", o: [
    ['A volleyball, perfect for a best friend', { laugh: 1, heart: 1.5 }, 'happy', 'A volleyball friend. Loneliness has never looked so cute.'],
    ['Wood and rope for a raft', { adrenaline: 1.5, real: 1 }, 'knowing', 'Rope and wood. A survivor. You’d build a house by Tuesday.'],
    ['Another survivor, who is lying about something', { mind: 1.5, dark: 1 }, 'sly', 'Another survivor. With a secret. Paradise just got interesting.'],
    ['A glowing shell that whispers', { wonder: 2, fear: 0.5 }, 'intrigued', 'A whispering shell. Put it to your ear. No, actually, don’t.']] },
  { id: 'school', group: 'g', q: "A letter arrives from a school you never applied to. What kind of school is it?", o: [
    ['A school of magic', { wonder: 2.5, light: 0.5 }, 'delighted', 'A school of magic! Pack your robes. Mind the stairs, they move.'],
    ['A spy academy', { adrenaline: 1.5, mind: 1 }, 'sly', 'Spy school. Gadgets, codenames, a tuxedo. Very you.'],
    ['A cooking school in Paris', { heart: 1, light: 1, foreign: 1, laugh: 0.5 }, 'happy', 'Paris and pastry. Charming. Bring an appetite.'],
    ['One that burned down in 1952', { fear: 2, old: 1 }, 'spooked', 'Burned down in 1952… so who sent the letter?']] },
  { id: 'museum', group: 'g', q: 'You could take one thing from a museum, no questions asked. What is it?', o: [
    ['The crown jewels', { adrenaline: 1, laugh: 1, mind: 1 }, 'sly', 'The crown jewels. Ambitious. Laser grid, rope, perfect timing.'],
    ['A painting with a map hidden behind it', { wonder: 1.5, mind: 1 }, 'intrigued', 'A hidden map. Art and adventure in one frame. Lovely.'],
    ["A mummy's amulet. Cursed, probably.", { fear: 1.5, wonder: 1 }, 'spooked', 'Cursed, probably! You say that like it’s a selling point.'],
    ["Nothing. I'd just stay after closing.", { heart: 1, mind: 1, obscure: 1 }, 'knowing', 'Wandering an empty museum at night. You’re a quiet poet.']] },
  { id: 'party', group: 'g', q: 'You throw a party and one surprise guest arrives. Who is it?', o: [
    ['Your ex', { heart: 1.5, laugh: 1 }, 'surprised', 'Your ex?! Awkward. Delicious. Somebody get popcorn.'],
    ['A famous movie star', { popular: 1.5, laugh: 1, light: 0.5 }, 'delighted', 'A star! Glamour! I’d ask for an autograph, but I only have feathers for hands.'],
    ['A detective with questions', { mind: 2, dark: 0.5 }, 'intrigued', 'A detective. Someone at your party is lying. Was it you?'],
    ['Someone nobody invited, who knows everyone’s name', { fear: 2, mind: 1 }, 'spooked', 'Knows everyone’s name. Nope. No. Lights on, everyone.']] },

  /* ---------- t: tone ---------- */
  { id: 'light', group: 't', q: 'Choose a light to sit beside tonight.', o: [
    ['A candle in a dark room', { fear: 1, heart: 1, old: 1 }, 'intrigued', 'Candlelight. Shadows on the wall. You like a little mystery in the room.'],
    ['A neon sign in the rain', { dark: 2, adrenaline: 0.5, mind: 0.5 }, 'sly', "Neon and rain. You've got a noir heart, my friend."],
    ['Sunlight through leaves', { light: 2.5, heart: 0.5 }, 'happy', "Sunlight. Warm, easy, golden. Nothing that'll keep you up tonight."],
    ['Starlight over nowhere', { wonder: 2, epic: 1 }, 'delighted', 'Starlight. You want to feel small, in the best possible way.']] },
  { id: 'weather', group: 't', q: "Look out of the window. What's the weather doing tonight?", o: [
    ['A thunderstorm', { fear: 1, adrenaline: 1, dark: 1 }, 'surprised', 'Thunder! You want the walls to shake a little.'],
    ['The first snow', { light: 1.5, heart: 1.5 }, 'happy', 'First snow. Blankets, something warm, a story that hugs you back.'],
    ['Thick fog', { mind: 2, fear: 1 }, 'intrigued', "Fog. You can't see what's ahead, and you like it that way."],
    ['A sticky heatwave', { laugh: 1.5, adrenaline: 0.5, new: 0.5 }, 'amused', 'A heatwave. Too hot to think. Something loose and fun, then.']] },
  { id: 'ending', group: 't', q: 'Be honest with me. Which ending do you secretly prefer?', o: [
    ['Everyone makes it home', { light: 2.5 }, 'happy', "Everyone home safe. You have a good heart. I'll protect it tonight."],
    ['Bittersweet, with a lump in your throat', { heart: 2.5, real: 0.5 }, 'knowing', 'Bittersweet. You like to feel things. Keep the tissues within reach.'],
    ['A twist nobody saw coming', { mind: 3 }, 'surprised', "A twist! You want to grab whoever's next to you and shout “what?!”"],
    ['Fade to black. You decide.', { dark: 1, mind: 1, foreign: 1, obscure: 1 }, 'intrigued', "Ambiguous. You'd rather argue about it for a week. An art-house soul."]] },
  { id: 'soundtrack', group: 't', q: 'If tonight had a soundtrack, what would be playing?', o: [
    ['A full orchestra, swelling', { epic: 1.5, wonder: 1, heart: 0.5 }, 'delighted', 'Strings! Horns! Goosebumps! You want something big.'],
    ['A synth beat, late at night', { dark: 1, adrenaline: 1, retro: 0.5 }, 'sly', 'Synths at midnight. Cool, moody, a little dangerous. Nice.'],
    ['An acoustic guitar by a fire', { heart: 1.5, light: 1 }, 'happy', 'A guitar by the fire. Warm hands, warm heart.'],
    ['Silence, then a single violin', { mind: 1, real: 1, obscure: 0.5 }, 'knowing', 'Silence, then one violin. You like films that breathe.']] },
  { id: 'snack', group: 't', q: "What's your snack for tonight's screening?", o: [
    ['Buttery popcorn, extra salt', { popular: 1.5, adrenaline: 0.5, laugh: 0.5 }, 'delighted', 'Popcorn! The classic. You want a proper crowd-pleaser.'],
    ['Dark chocolate. Very dark.', { dark: 1.5, mind: 0.5 }, 'sly', 'Very dark chocolate. Your taste in films too, I suspect.'],
    ['Sour sweets that make you wince', { laugh: 1.5, fear: 0.5 }, 'amused', 'Sour sweets. A little pain, a lot of fun. Noted.'],
    ['A cup of tea', { heart: 1, real: 1, old: 0.5, light: 0.5 }, 'knowing', 'Tea. Gentle, thoughtful. A film to sip slowly.']] },
  { id: 'sky', group: 't', q: 'You get to paint tonight’s sky. What colour?', o: [
    ['Blood orange', { dark: 1, adrenaline: 1, fear: 0.5 }, 'sly', 'Blood orange. Dramatic. Something with teeth, then.'],
    ['Soft pink', { heart: 2, light: 0.5 }, 'happy', 'Soft pink. Oh, you’re lovely. Something tender.'],
    ['Electric green', { wonder: 1.5, laugh: 0.5, new: 0.5 }, 'delighted', 'Electric green! Weird and wonderful. My kind of sky.'],
    ['Deep, endless black', { fear: 1, mind: 1.5 }, 'intrigued', 'Endless black. You like to stare into the deep. So do I.']] },
  { id: 'credits', group: 't', q: 'How do you want to feel when the credits roll?', o: [
    ['Like I could take on the world', { adrenaline: 1.5, light: 1 }, 'delighted', 'Ready to take on the world! I’ll find you something with a punch.'],
    ['Like I need to call my mum', { heart: 2.5 }, 'knowing', 'Like calling your mum. Oh, you want your heart squeezed. Gently.'],
    ['Like I need to watch it again, immediately', { mind: 2.5 }, 'intrigued', 'Rewatch immediately. You want clues you missed the first time.'],
    ['Like sleeping with the lights on', { fear: 2.5 }, 'spooked', 'Lights on all night? You’re braver than I am. I am a light.']] },
  { id: 'tears', group: 't', q: 'What kind of tears are allowed tonight?', o: [
    ['Tears of laughter only', { laugh: 2.5, light: 0.5 }, 'amused', 'Laughing tears only. Easy. I know a hundred of those.'],
    ['One dignified tear', { heart: 1.5, real: 1 }, 'knowing', 'One single, dignified tear. Very elegant of you.'],
    ['Full ugly crying, bring it on', { heart: 3 }, 'happy', 'Full ugly crying! Brave. Blankets and tissues, coming up.'],
    ["None. I'm made of stone.", { adrenaline: 1, dark: 1, mind: 0.5 }, 'sly', 'Made of stone. We’ll see about that.']] },
  { id: 'season', group: 't', q: 'Which season would you live in forever?', o: [
    ['Autumn, crunchy leaves everywhere', { heart: 1, fear: 0.5, mind: 0.5, old: 0.5 }, 'happy', 'Autumn. Scarves, crunchy leaves, a little spookiness. Perfect.'],
    ['Endless summer', { laugh: 1.5, light: 1, adrenaline: 0.5 }, 'delighted', 'Endless summer! Sun on your face, nothing serious tonight.'],
    ['Deep winter', { dark: 1, real: 1, epic: 0.5 }, 'knowing', 'Deep winter. Quiet, heavy, beautiful. I know what you mean.'],
    ['Spring, when everything is new', { light: 1.5, heart: 1 }, 'happy', 'Spring. Fresh starts. Something hopeful, then.']] },
  { id: 'vibe', group: 't', q: 'A friend asks what kind of film night you want. One word.', o: [
    ['Cosy', { light: 2, heart: 0.5 }, 'happy', 'Cosy. Socks on, lights low. Got it.'],
    ['Intense', { adrenaline: 1.5, dark: 1 }, 'surprised', 'Intense! No phones, no blinking.'],
    ['Weird', { mind: 1, obscure: 1.5, wonder: 0.5 }, 'delighted', 'Weird! Finally, someone after my own heart.'],
    ['Hilarious', { laugh: 2.5 }, 'amused', 'Hilarious. I’ll find you something that hurts your stomach.']] },
  { id: 'scent', group: 't', q: 'Pick a scent for the room.', o: [
    ['Smoke and old leather', { dark: 1.5, adrenaline: 0.5, old: 0.5 }, 'sly', 'Smoke and leather. Trench coats and bad decisions.'],
    ['Vanilla and cinnamon', { light: 1.5, heart: 1 }, 'happy', 'Vanilla and cinnamon. That’s a hug in a smell.'],
    ['Old books', { mind: 1.5, old: 1 }, 'intrigued', 'Old books. You like a story with dust on its spine.'],
    ['Sea salt and wind', { wonder: 1, adrenaline: 1 }, 'delighted', 'Sea air! Horizons and adventure.']] },
  { id: 'game', group: 't', q: 'If tonight were a game, which one would it be?', o: [
    ['Chess', { mind: 2.5 }, 'intrigued', 'Chess. Thinking three moves ahead. I see you.'],
    ['Hide and seek in the dark', { fear: 2, laugh: 0.5 }, 'spooked', 'Hide and seek in the dark… and who is counting?'],
    ['Charades', { laugh: 2, light: 0.5 }, 'amused', 'Charades! Silly, loud, everyone joins in. Lovely.'],
    ['Truth or dare', { heart: 1, dark: 0.5, adrenaline: 1 }, 'sly', 'Truth or dare. Risky. Somebody’s confessing something tonight.']] },

  /* ---------- e: era ---------- */
  { id: 'year', group: 'e', q: 'If you could wake up in any time tomorrow, when would it be?', o: [
    ['Long, long ago', { old: 2.5, real: 0.5 }, 'knowing', 'The past. You have an old soul, and old films have a way of finding people like you.'],
    ['Somewhere in the 80s or 90s', { retro: 2.5, laugh: 0.5 }, 'happy', 'The 80s and 90s. Big hair, bigger stakes. Excellent era.'],
    ['Right here, right now', { new: 2.5 }, 'delighted', 'Right now. You want something fresh, still warm from the projector.'],
    ['Far in the future', { wonder: 1.5, mind: 1, new: 0.5 }, 'intrigued', 'The future. Chrome, stars, and questions nobody can answer yet.']] },
  { id: 'attic', group: 'e', q: 'You open a sealed box in your grandmother’s attic. What’s inside?', o: [
    ['A crackling vinyl record', { old: 2, music: 1 }, 'knowing', "Vinyl. Warm crackle, older times. You'll like what I have in mind."],
    ['A dusty VHS tape', { retro: 2.5 }, 'happy', 'A VHS tape! Be kind, rewind. The 80s and 90s are calling.'],
    ['A phone that’s still buzzing', { new: 2, fear: 0.5 }, 'surprised', 'Still buzzing… in an attic?! Something modern, and a little eerie.'],
    ['A brass telescope', { wonder: 2, mind: 0.5 }, 'delighted', 'A telescope. Your head is already somewhere up there.']] },
  { id: 'camera', group: 'e', q: 'How do you take a photograph of tonight?', o: [
    ['A black-and-white film camera', { old: 2.5 }, 'knowing', 'Black and white. Timeless. You have taste, my friend.'],
    ['A Polaroid, shaken', { retro: 2.5 }, 'happy', 'A Polaroid! Shake it. Very 80s, very 90s, very you.'],
    ['My phone, obviously', { new: 2.5 }, 'amused', 'Your phone. Obviously. Something recent, then.'],
    ["I'd paint it instead", { old: 1.5, real: 1, heart: 0.5 }, 'intrigued', 'You’d paint it. A romantic with patience. Rare.']] },
  { id: 'car', group: 'e', q: 'Which car do you drive off into the sunset?', o: [
    ['A 1950s convertible', { old: 2, heart: 0.5 }, 'happy', 'A convertible from the 50s. Scarf in the wind. Glorious.'],
    ['An 80s sports car with pop-up headlights', { retro: 2.5 }, 'delighted', 'Pop-up headlights! Synth music plays automatically.'],
    ['A silent electric car', { new: 2 }, 'knowing', 'Silent and electric. Modern. Something recent, then.'],
    ['A hovercar', { wonder: 1.5, new: 1 }, 'delighted', 'A hovercar! Roads? Where you’re going, you don’t need… well. You know.']] },
  { id: 'dance', group: 'e', q: 'Pick a dance floor.', o: [
    ['A grand ballroom with a big band', { old: 2, music: 1 }, 'happy', 'A ballroom and a big band. Twirl me, darling.'],
    ['A roller disco', { retro: 2, laugh: 0.5, music: 0.5 }, 'amused', 'Roller disco! Glitter and grazed knees. Excellent.'],
    ['A club full of lasers', { new: 1.5, adrenaline: 0.5, music: 0.5 }, 'delighted', 'Lasers and bass. You want something loud and now.'],
    ['A barn dance under the stars', { heart: 1, light: 1, old: 0.5 }, 'happy', 'A barn dance under the stars. Wholesome. I’m smiling.']] },
  { id: 'loveletter', group: 'e', q: 'How do you tell someone you love them?', o: [
    ['Ink on paper, sealed with wax', { old: 2, heart: 1 }, 'knowing', 'Ink and wax. Old-fashioned romance. My feathers are fluttering.'],
    ['A mixtape', { retro: 2.5, heart: 0.5 }, 'happy', 'A mixtape! Side A, side B, every song a secret. Perfect.'],
    ['A text with far too many emojis', { new: 2, laugh: 0.5 }, 'amused', 'Too many emojis. Modern love. Something recent and fun.'],
    ['Show up in the rain and say it', { heart: 1.5, epic: 0.5, retro: 0.5 }, 'delighted', 'In the rain?! Dramatic. Cinematic. I love you for it.']] },
  { id: 'hat', group: 'e', q: 'Pick a hat for tonight.', o: [
    ['A fedora', { old: 2, dark: 0.5 }, 'sly', 'A fedora. Shadows, cigarettes, a dame with a secret.'],
    ['A backwards baseball cap', { retro: 1.5, laugh: 1 }, 'amused', 'Backwards cap. Skateboards and sarcasm. Nice.'],
    ['A beanie', { new: 1.5, real: 0.5 }, 'knowing', 'A beanie. Low-key, now, real. I get it.'],
    ["A wizard's hat", { wonder: 2 }, 'delighted', 'A wizard’s hat! Pointy and powerful. Good choice.']] },
  { id: 'cinema', group: 'e', q: 'What does your dream cinema look like?', o: [
    ['Velvet seats and an organ playing', { old: 2.5 }, 'happy', 'Velvet and an organ. My childhood home! I’m tearing up.'],
    ['A drive-in under the stars', { retro: 1.5, old: 0.5, heart: 0.5 }, 'happy', 'A drive-in! Milkshakes on the dashboard. Bliss.'],
    ['A giant IMAX screen', { new: 1.5, epic: 1, popular: 0.5 }, 'delighted', 'IMAX! Enormous. Finally, a screen as big as my tail.'],
    ['A tiny back-alley screen with twenty seats', { obscure: 2, foreign: 1 }, 'intrigued', 'Twenty seats in an alley. You hunt for hidden treasure.']] },
  { id: 'phone', group: 'e', q: 'Somewhere, a phone is ringing. Which one?', o: [
    ['A rotary phone in the hallway', { old: 2.5 }, 'knowing', 'A rotary phone. Brrring. The past is calling.'],
    ['A chunky brick of a mobile', { retro: 2.5 }, 'amused', 'A brick phone! Big hair, bigger antenna.'],
    ['A smartwatch on your wrist', { new: 2.5 }, 'delighted', 'Your wrist is ringing. Very now.'],
    ['A payphone on an empty street', { dark: 1, retro: 1, fear: 0.5 }, 'spooked', 'A payphone. Empty street. Don’t answer it. Okay, answer it.']] },
  { id: 'lair', group: 'e', q: "Pick a villain's lair.", o: [
    ['A gothic castle on a cliff', { old: 1.5, fear: 1 }, 'spooked', 'A gothic castle. Bats, lightning, a pipe organ. Classic.'],
    ['An 80s skyscraper glowing with neon', { retro: 2, adrenaline: 0.5 }, 'sly', 'An 80s tower in neon. Shoulder pads and machine guns.'],
    ['A glass mansion that runs itself', { new: 1.5, mind: 1 }, 'intrigued', 'A smart glass house. Who’s really in control? Creepy-modern.'],
    ['A base inside a volcano', { adrenaline: 1.5, laugh: 0.5, popular: 0.5 }, 'delighted', 'A volcano lair! Somebody’s getting a white cat.']] },

  /* ---------- s: scope and taste ---------- */
  { id: 'dream', group: 's', q: 'How long should a really good dream last?', o: [
    ['Short and sweet', { brief: 2.5, laugh: 0.5 }, 'happy', 'Short and sweet. Nothing that runs past your bedtime, I promise.'],
    ['Exactly one night', { heart: 0.5 }, 'knowing', 'One night. Not too long, not too short. Balanced, as all things should be.'],
    ['Long enough to forget it’s a dream', { epic: 2.5, wonder: 0.5 }, 'delighted', "Long enough to get lost in. Settle in. This one's going to be big."],
    ["I'd rather stay awake", { real: 2 }, 'intrigued', 'Awake. You want something real. No fairy dust tonight.']] },
  { id: 'lost', group: 's', q: 'Where would you love to get completely lost?', o: [
    ['A city that never sleeps', { dark: 1, adrenaline: 1, new: 0.5 }, 'sly', 'A city at 3am. Neon, sirens, secrets. I know the street.'],
    ["A country whose language you don't speak", { foreign: 3 }, 'delighted', "Somewhere far from home! Subtitles don't scare you. Good: the world is full of treasures."],
    ['An endless old library', { mind: 1.5, old: 1, real: 0.5 }, 'intrigued', 'A library with no end. You like a story with layers.'],
    ['Out on the open sea', { adrenaline: 1, wonder: 1, epic: 1 }, 'surprised', 'The open sea! Big horizons. Bring a bigger boat.']] },
  { id: 'dinner', group: 's', q: 'Where are you having dinner tonight?', o: [
    ["The place everyone's talking about", { popular: 2.5, new: 0.5 }, 'happy', 'Where everyone is going. You want the film the whole world has seen. Fair.'],
    ['My old favourite spot', { popular: 1, old: 1, light: 0.5 }, 'knowing', 'The old favourite. Comfort with a pedigree.'],
    ['A tiny place with no sign', { obscure: 2.5, foreign: 1 }, 'intrigued', "No sign on the door. You're a hidden-gem hunter, I can tell."],
    ["Whatever's in the fridge", { brief: 1, laugh: 1, light: 0.5 }, 'amused', "A fridge raid. Low effort, high joy. Let's keep tonight easy."]] },
  { id: 'mistake', group: 's', q: 'Someone you love is about to make a huge mistake. What do you do?', o: [
    ['Stop them, whatever it takes', { adrenaline: 2, heart: 1 }, 'surprised', "Whatever it takes! You'd jump in front of a train for them."],
    ['Let them learn', { real: 2, heart: 1 }, 'knowing', 'You let them learn. Wise, and a little heartbreaking.'],
    ['Make them laugh until they forget', { laugh: 2, light: 1 }, 'happy', "Laughter as medicine. Good. I'll prescribe the same."],
    ['Find out why first', { mind: 2 }, 'intrigued', 'You want the why. A detective at heart.']] },
  { id: 'sitstill', group: 's', q: 'Be honest. How long can you sit still tonight?', o: [
    ['An hour and a half, tops', { brief: 2.5 }, 'amused', 'Ninety minutes, tops. Snappy it is. No dawdling.'],
    ['A normal film’s worth', { heart: 0.5 }, 'knowing', 'A normal length. Sensible. You’re easy to please.'],
    ['Three hours. Bring snacks.', { epic: 2.5 }, 'delighted', 'Three hours! A true epic. I’ll put the chai on.'],
    ['Until I fall asleep halfway', { brief: 1.5, light: 1, laugh: 0.5 }, 'happy', 'Asleep halfway? Something gentle and short. I’ll tuck you in.']] },
  { id: 'airport', group: 's', q: "You're grabbing a book at the airport. Which one?", o: [
    ['The bestseller everyone is reading', { popular: 2.5 }, 'happy', 'The bestseller. You like to be in on the conversation.'],
    ['A translated novel from far away', { foreign: 2.5, heart: 0.5 }, 'intrigued', 'A translated novel. Curious about the world. Lovely.'],
    ['A thousand-page epic', { epic: 2, wonder: 0.5 }, 'delighted', 'A thousand pages! You’re not afraid of commitment.'],
    ['A thin book of short stories', { brief: 2, obscure: 0.5 }, 'knowing', 'Short stories. Quick, sharp, done. Got it.']] },
  { id: 'holiday', group: 's', q: 'Pick a holiday.', o: [
    ['Somewhere the language and food are new to me', { foreign: 2.5 }, 'delighted', 'New words, new food. The world is your cinema.'],
    ['The beach resort everyone posts about', { popular: 2, light: 0.5 }, 'happy', 'The famous resort. Big, shiny, beloved. Got it.'],
    ['A cabin with no signal', { real: 1, heart: 0.5, obscure: 1 }, 'knowing', 'No signal. Quiet, slow, honest. I know just the mood.'],
    ['A road trip with no plan', { adrenaline: 1, laugh: 1, heart: 0.5 }, 'delighted', 'No plan! Windows down, wrong turns welcome.']] },
  { id: 'friends', group: 's', q: 'Your friends want to watch something. What do you suggest?', o: [
    ['The one everyone is talking about', { popular: 2.5 }, 'happy', 'The one everyone’s talking about. Crowd-pleaser coming up.'],
    ["A strange gem nobody's heard of", { obscure: 2.5 }, 'delighted', 'A strange gem! You’re the friend with the good recommendations.'],
    ['An old favourite I know by heart', { old: 1, popular: 1, light: 0.5 }, 'knowing', 'An old favourite. Comfort viewing. Nothing wrong with that.'],
    ['Something with subtitles. Trust me.', { foreign: 2.5 }, 'sly', '“Trust me.” Ha! Subtitles it is. They’ll thank you later.']] },
  { id: 'telling', group: 's', q: 'How do you like your stories told?', o: [
    ['Fast. Get to the good part.', { brief: 1.5, adrenaline: 1 }, 'amused', 'Get to the good part! No dawdling, I promise.'],
    ['Slow and beautiful', { epic: 1, obscure: 1, real: 0.5 }, 'knowing', 'Slow and beautiful. Long shots, quiet faces. Gorgeous.'],
    ['Twisty and out of order', { mind: 2.5 }, 'intrigued', 'Out of order! You like to piece it together yourself.'],
    ['Straight and true, no tricks', { real: 2.5 }, 'knowing', 'Straight and true. Real lives, real stakes.']] },
  { id: 'gallery', group: 's', q: 'You have one afternoon in a city. Which museum?', o: [
    ['Natural history, with dinosaurs', { wonder: 1.5, light: 1 }, 'delighted', 'Dinosaurs! Big bones, big wonder.'],
    ['A war museum', { real: 2, dark: 0.5 }, 'knowing', 'A war museum. Heavy, important. A true story, then.'],
    ['A modern art gallery', { obscure: 1.5, mind: 1 }, 'intrigued', 'Modern art. You like things that make you squint and think.'],
    ['A wax museum, after closing', { fear: 1.5, laugh: 0.5 }, 'spooked', 'Wax figures after dark. Did that one just move?']] },
  { id: 'road', group: 's', q: 'Choose a road home.', o: [
    ['The motorway, fastest route', { brief: 2, adrenaline: 0.5 }, 'amused', 'Fastest route. Efficient. Short and punchy tonight.'],
    ['The scenic route, however long it takes', { epic: 2, heart: 0.5 }, 'happy', 'The scenic route. Take your time. Long and lovely.'],
    ["A road that isn't on any map", { wonder: 1, mind: 1, obscure: 0.5 }, 'intrigued', 'Off the map. Exactly where the strange films live.'],
    ['The road back to where you grew up', { heart: 1.5, real: 1 }, 'knowing', 'Back where you grew up. Nostalgia. Gentle. Real.']] },
  { id: 'setting', group: 's', q: 'Where should tonight’s story take place?', o: [
    ['Somewhere real, a place you could visit', { real: 2 }, 'knowing', 'Somewhere real. Grounded. Got it.'],
    ["A world that doesn't exist", { wonder: 2.5 }, 'delighted', 'A world that doesn’t exist. My favourite address.'],
    ['Another country, another language', { foreign: 2.5 }, 'intrigued', 'Another country. Passport ready, subtitles on.'],
    ["Doesn't matter, as long as it's famous", { popular: 2 }, 'amused', 'As long as it’s famous! A blockbuster soul. Fine by me.']] }
];
