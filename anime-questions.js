// Kiko's deck. Each game deals 5: two "story" (g), one "tone" (t), one "commitment" (e: era and length), one "taste" (s),
// always choosing the ones this player has seen least recently.
// Option: [label, traits, Kiko's mood, Kiko's comment]
export const ANIME_QUESTIONS = [
  /* ---------- g: what kind of story ---------- */
  { id: 'a-train', group: 'g', q: "You fall asleep on the last train and wake up at a station that isn't on any map. What's waiting on the platform?", o: [
    ['A cat in a tiny station-master hat', { wonder: 2, light: 1 }, 'delighted', 'A cat in a hat! You want the world a little enchanted and very polite.'],
    ['A hooded figure holding a sign with your name', { mind: 2, dark: 1 }, 'intrigued', 'They know your name. You love it when the story knows more than you do.'],
    ['Nobody. Just footsteps', { fear: 2.5 }, 'spooked', 'Footsteps and no feet. All nine of my tails just went stiff.'],
    ['Your childhood best friend, not a day older', { heart: 2, mind: .5 }, 'knowing', 'Oof. Straight to the heart. You want a story that aches a little.']] },
  { id: 'a-sword', group: 'g', q: 'A sword falls out of the sky and lands in front of you. It is humming. You…', o: [
    ['Pull it out, obviously', { adrenaline: 2.5 }, 'delighted', 'Obviously! Main character energy. I can already hear your opening theme.'],
    ['Ask it what it wants', { wonder: 1.5, mind: 1 }, 'intrigued', 'You talk to the sword. Polite to cursed objects. That’s how you survive a fantasy world.'],
    ['Sell it and open a bakery', { life: 2, laugh: 1 }, 'amused', 'A bakery! You’d rather knead dough than slay dragons. Honestly? Respect.'],
    ['Walk away. That’s how curses start', { dark: 1, fear: 1, mind: 1 }, 'sly', 'Wise. Every cursed-sword story starts with someone touching the sword.']] },
  { id: 'a-transfer', group: 'g', q: 'A new student transfers into your class and sits next to you. What’s their secret?', o: [
    ['They’re an alien. Or a god. Possibly both', { wonder: 2, laugh: 1 }, 'delighted', 'A god in a school uniform. Chaos with homework. I approve.'],
    ['They’ve lived this exact day a hundred times', { mind: 2.5 }, 'intrigued', 'A time loop! You want a story that folds back on itself. Clever fox, you.'],
    ['They’re the best player in the country, in hiding', { sport: 2.5, adrenaline: .5 }, 'surprised', 'A secret ace! Somebody’s about to get recruited to the team.'],
    ['No secret. They’re just very kind', { heart: 1.5, life: 1.5 }, 'happy', 'Just kind. That’s the rarest power of all, and you know it.']] },
  { id: 'a-power', group: 'g', q: 'You wake up with one superpower. It’s…', o: [
    ['Talking to animals', { light: 2, wonder: 1 }, 'happy', 'Talking to animals! Then we can chat properly. Hello, friend.'],
    ['Reading minds, and you can’t switch it off', { mind: 1.5, laugh: 1.5 }, 'amused', 'Every thought, all day. Comedy and chaos. Mostly comedy.'],
    ['Stopping time for ten seconds', { adrenaline: 1.5, mind: 1 }, 'intrigued', 'Ten seconds. Just enough for a dramatic entrance. You’ve thought about this.'],
    ['Seeing how everyone will die', { dark: 2.5, fear: .5 }, 'spooked', 'Oh. Oh no. You picked the cursed one on purpose, didn’t you?']] },
  { id: 'a-robot', group: 'g', q: 'A giant robot kneels in front of you and opens its cockpit. The world needs a pilot. You say…', o: [
    ['Finally. I’ve trained my whole life for this', { mecha: 2.5, adrenaline: 1 }, 'delighted', 'Into the cockpit! Engines humming, music swelling. Yes!'],
    ['Why me? Why is it always a teenager?', { mecha: 1, mind: 1, dark: 1 }, 'knowing', 'The reluctant pilot. You want the robot and the existential crisis.'],
    ['Does it make tea?', { laugh: 2, light: 1 }, 'amused', 'A tea-making robot. Honestly, that’s the dream.'],
    ['Can my friends come too?', { heart: 1, adrenaline: 1, light: 1 }, 'happy', 'Of course they can. Every great crew starts with “can my friends come?”']] },
  { id: 'a-village', group: 'g', q: 'You inherit a little house in a seaside village. On the first night you notice…', o: [
    ['The neighbours brought far too much food', { light: 2, life: 1.5 }, 'happy', 'Too much food and nosy, lovely neighbours. You want somewhere warm to land.'],
    ['A shrine nobody visits, with fresh offerings', { wonder: 1.5, fear: 1 }, 'intrigued', 'Fresh offerings. For whom? I might know. I won’t say.'],
    ['A boat that only appears at high tide', { wonder: 2, mind: .5 }, 'delighted', 'A ghost boat at high tide. You want a little everyday magic.'],
    ['Someone has been living there all along', { fear: 2, mind: 1 }, 'spooked', 'All along?! I’m sleeping with a lamp on tonight. Thanks.']] },
  { id: 'a-letter', group: 'g', q: 'There’s a letter in your shoe locker. It says…', o: [
    ['Meet me on the roof after school', { heart: 2.5 }, 'delighted', 'The roof! After school! I’m blushing on your behalf.'],
    ['I know what you did', { mind: 1.5, dark: 1.5 }, 'sly', 'Ooh. Secrets and blackmail. You like it tangled.'],
    ['Join our club. We have snacks', { laugh: 1.5, life: 1.5 }, 'amused', 'Snacks were the deciding factor. Same, honestly.'],
    ['Run.', { fear: 2, adrenaline: 1 }, 'spooked', 'Just “run”? No name? My fur is standing up.']] },
  { id: 'a-rival', group: 'g', q: 'Your rival beats you at the thing you love most. That night you…', o: [
    ['Train until sunrise', { sport: 1.5, adrenaline: 1.5 }, 'delighted', 'Training montage! Cue the music. You were made for an arc like this.'],
    ['Make a very clever plan', { mind: 2, dark: .5 }, 'sly', 'A plan. With layers. You’d look great with a little evil smile.'],
    ['Ask them to teach you', { heart: 1.5, life: 1 }, 'happy', 'Rivals to friends. My favourite kind of story.'],
    ['Eat an entire cake about it', { laugh: 2, life: .5 }, 'amused', 'Grief cake. Valid. Very valid.']] },
  { id: 'a-door', group: 'g', q: 'A glowing door opens in your wardrobe. On the other side is a world where…', o: [
    ['Magic is real and you’re terrible at it', { wonder: 2, laugh: 1 }, 'amused', 'Bad at magic in a magic world. The best kind of hero.'],
    ['You’re the villain, apparently', { dark: 1.5, laugh: 1, wonder: .5 }, 'sly', 'Reborn as the villain! Delicious. You like a story with a wink.'],
    ['Everyone has a level, and yours is 1', { adrenaline: 1.5, wonder: 1 }, 'delighted', 'Level 1! Nowhere to go but up. Grind time.'],
    ['It’s your own town, but quieter and kinder', { life: 2, light: 1 }, 'happy', 'A softer version of home. You want somewhere to breathe.']] },
  { id: 'a-lift', group: 'g', q: 'Four strangers are stuck in a broken lift. To pass the time they…', o: [
    ['Start singing. It’s actually good', { music: 2.5, light: .5 }, 'delighted', 'Harmonies in a lift! That’s how a band is born.'],
    ['Work out which one is lying', { mind: 2.5 }, 'intrigued', 'One of them is lying. You noticed first. Of course you did.'],
    ['Tell ghost stories', { fear: 2 }, 'spooked', 'In a lift. In the dark. You monster. I love it.'],
    ['Become friends for life', { heart: 1, life: 1.5 }, 'happy', 'Friends forever, all because the lift broke. Sweet.']] },
  { id: 'a-umbrella', group: 'g', q: 'Someone steals your umbrella at the train station. You…', o: [
    ['Investigate. Timetables, footprints, everything', { mind: 2.5 }, 'intrigued', 'A full investigation over an umbrella. Detective brain, activated.'],
    ['Walk home in the rain like it’s a music video', { heart: 1, music: 1.5 }, 'delighted', 'Slow motion, rain, a piano somewhere. Very dramatic. Very you.'],
    ['Share your coat with someone else who’s soaked', { heart: 2, light: 1 }, 'happy', 'And that’s how a love story starts. In the rain. Under one coat.'],
    ['Swear revenge on the umbrella thief', { dark: 1, laugh: 1.5, adrenaline: .5 }, 'amused', 'Revenge! Over an umbrella! Okay, drama queen. I adore it.']] },
  { id: 'a-spirit', group: 'g', q: 'A small fluffy spirit follows you home and won’t leave. You…', o: [
    ['Name it and feed it rice balls', { light: 2.5 }, 'happy', 'Rice balls! You know the way to a spirit’s heart. Ask me how I know.'],
    ['Ask what it’s running from', { wonder: 1, dark: 1, mind: 1 }, 'intrigued', 'Running from something. Good instinct. Something is always coming.'],
    ['Look it up in an old book of yokai', { wonder: 1.5, mind: 1 }, 'thinking', 'Research first. I respect a scholar. Page 74, by the way.'],
    ['Hide under the blanket', { fear: 2 }, 'spooked', 'The blanket protects you from everything. Science.']] },
  { id: 'a-wish', group: 'g', q: 'There’s a tournament. The prize is one wish. You enter because…', o: [
    ['I want to be the strongest. That’s it', { adrenaline: 2.5 }, 'delighted', 'The strongest! No backstory needed. Just fists and glory.'],
    ['Someone I love needs that wish', { heart: 2, adrenaline: 1 }, 'knowing', 'Fighting for someone else. That’s the one that makes me cry.'],
    ['I want to know who built the wish machine', { mind: 2, wonder: .5 }, 'intrigued', 'Who built it! You’re the one who’ll find the twist.'],
    ['A friend signed me up as a joke', { laugh: 2, sport: .5 }, 'amused', 'Accidental contestant. The underdog. Everyone’s favourite.']] },
  { id: 'a-message', group: 'g', q: 'Your phone gets a message from yourself, sent ten years from now. It says…', o: [
    ['Don’t trust anyone', { mind: 1.5, dark: 1.5 }, 'sly', 'Paranoia from the future. Delightful. Trust me, though. Obviously.'],
    ['Say yes when they ask', { heart: 2.5 }, 'delighted', 'Say yes! To what?! Oh, I’m invested now.'],
    ['Buy shares in giant robots', { mecha: 1.5, laugh: 1.5 }, 'amused', 'Financial advice from the future: robots. Noted.'],
    ['The world ends on Thursday', { dark: 1, adrenaline: 1, mind: 1, fear: .5 }, 'spooked', 'Thursday?! That’s so soon. Quick, pick something good to watch.']] },

  /* ---------- t: tone ---------- */
  { id: 'a-feel', group: 't', q: 'When the last episode ends, how do you want to feel?', o: [
    ['Like I could run through a wall', { adrenaline: 2.5 }, 'delighted', 'Through a wall! I’ll find you something with a scream-along finale.'],
    ['Like I need a hug', { heart: 2, dark: .5 }, 'knowing', 'Tissues ready. I know exactly the kind of ache you mean.'],
    ['Like I need to sit in the dark and think', { mind: 2, dark: 1 }, 'thinking', 'Staring at the ceiling at 2 a.m. My favourite after-feeling.'],
    ['Like the world is gentle after all', { light: 2.5 }, 'happy', 'Gentle. Warm. Like a blanket fresh out of the dryer.']] },
  { id: 'a-weather', group: 't', q: 'Pick the weather for your evening.', o: [
    ['A summer festival, with fireworks', { heart: 1.5, life: 1 }, 'delighted', 'Yukata, fireworks, someone almost saying something important. Yes.'],
    ['A thunderstorm', { adrenaline: 1, dark: 1.5 }, 'sly', 'Thunder! Something dramatic is definitely about to happen.'],
    ['Snow on a quiet town', { light: 1.5, heart: 1 }, 'happy', 'Snow. Hot drinks. Soft lights. You want something cosy.'],
    ['Fog that hides something', { fear: 1.5, mind: 1 }, 'spooked', 'What’s in the fog? Don’t answer that.']] },
  { id: 'a-snack', group: 't', q: 'What are you eating while you watch?', o: [
    ['Three packs of instant ramen', { adrenaline: 1.5, epic: 1 }, 'amused', 'Three packs! You’re settling in for a long one. Hero fuel.'],
    ['A homemade bento', { life: 1.5, light: 1 }, 'happy', 'Little octopus sausages. Rice in a smile. You’re precious.'],
    ['Ice cream straight from the tub', { heart: 2 }, 'knowing', 'Ice cream from the tub. Feelings are on the menu tonight.'],
    ['Nothing. I’ll forget to eat', { mind: 2 }, 'intrigued', 'Too gripped to eat. I know a few shows that’ll do that.']] },
  { id: 'a-tears', group: 't', q: 'Crying at anime is…', o: [
    ['The whole point', { heart: 2.5 }, 'knowing', 'The whole point. A fox after my own heart.'],
    ['Acceptable if a dog is involved', { light: 1.5, heart: 1 }, 'amused', 'Only for dogs. Fair. I cry for foxes, personally.'],
    ['Only during the training arc', { adrenaline: 1.5, sport: 1 }, 'amused', 'Crying because they finally landed the move! Same. Every time.'],
    ['Never happened. Something in my eye', { laugh: 1.5, dark: .5 }, 'sly', 'Mm-hm. Something in your eye. For three episodes.']] },
  { id: 'a-villain', group: 't', q: 'The best villains are…', o: [
    ['Right. Just a little bit', { dark: 2, mind: 1 }, 'knowing', 'A villain with a point. Dangerous taste. I love it.'],
    ['Terrifying and never explained', { fear: 2.5 }, 'spooked', 'No reason, no backstory, just dread. Shivers.'],
    ['Secretly lonely', { heart: 2 }, 'thinking', 'A lonely villain. You see the person behind the cape.'],
    ['Accidentally lovable', { laugh: 2.5 }, 'amused', 'The villain who keeps failing and you root for them anyway. Perfect.']] },
  { id: 'a-sound', group: 't', q: 'Which sound do you want to hear tonight?', o: [
    ['A guitar riff that gives you goosebumps', { music: 2.5, adrenaline: .5 }, 'delighted', 'Goosebumps on the first chord. Let’s find you a band.'],
    ['Cicadas and a wind chime', { light: 1.5, life: 1.5 }, 'happy', 'Cicadas, a wind chime, a lazy summer afternoon. Bliss.'],
    ['A blade being drawn', { adrenaline: 2 }, 'sly', 'Shhhing! I felt that in my tails.'],
    ['A door creaking upstairs', { fear: 2.5 }, 'spooked', 'Upstairs. Where nobody is. Why would you want that? Okay. Okay.']] },
  { id: 'a-friendship', group: 't', q: 'The power of friendship…', o: [
    ['Solves everything, as it should', { light: 1.5, adrenaline: 1 }, 'delighted', 'Friendship beam, full power! A classic for a reason.'],
    ['Is real, but it costs something', { heart: 1.5, dark: 1 }, 'knowing', 'Friendship with a price. That’s the kind that hurts beautifully.'],
    ['Is a lie told by people who want something', { dark: 2, mind: 1 }, 'sly', 'Cynical! Ooh. You want schemers and betrayals.'],
    ['Works best with snacks and a club room', { life: 2, laugh: 1 }, 'amused', 'A club room, a kettle, zero plot. Heaven.']] },
  { id: 'a-sky', group: 't', q: 'Pick a colour for tonight’s sky.', o: [
    ['Neon pink and electric blue', { mecha: 1.5, adrenaline: 1, new: .5 }, 'delighted', 'Neon city skies. Something sleek and loud.'],
    ['Deep red', { dark: 2, fear: .5 }, 'sly', 'A red sky. Something terrible is coming, and you’re excited.'],
    ['Soft lavender', { heart: 1.5, light: 1 }, 'happy', 'Lavender dusk. Romantic. Gentle. Lovely choice.'],
    ['Full of stars you can’t name', { wonder: 2.5 }, 'delighted', 'Unnamed stars. You want to get lost somewhere new.']] },

  /* ---------- e: commitment, era and length ---------- */
  { id: 'a-commit', group: 'e', q: 'How long are you willing to commit?', o: [
    ['One evening. A film', { film: 3, brief: 1 }, 'happy', 'One perfect evening. I know some films that’ll stay with you for years.'],
    ['One weekend. Twelve episodes', { brief: 2.5 }, 'delighted', 'A weekend binge. Short, sharp, finished. Smart.'],
    ['A few weeks. I like to settle in', { epic: 1.5 }, 'knowing', 'A few weeks with new friends. You want to move in.'],
    ['Forever. Hundreds of episodes', { epic: 3 }, 'surprised', 'Hundreds?! You absolute legend. Pack snacks.']] },
  { id: 'a-era', group: 'e', q: 'If you could live inside one era of anime, you’d pick…', o: [
    ['Hand-drawn cels from the 80s and 90s', { old: 2.5 }, 'knowing', 'Hand-painted cels. Grainy, glowing, gorgeous. An old soul.'],
    ['The early 2000s, flip phones and all', { old: 1, popular: .5 }, 'amused', 'Flip phones and frosted tips. Peak nostalgia.'],
    ['Whatever aired last season', { new: 2.5 }, 'delighted', 'Fresh off the broadcast! You want what everyone’s talking about now.'],
    ['Any era, as long as it’s good', { obscure: 1 }, 'thinking', 'No era snobbery. Good. That widens my search a lot.']] },
  { id: 'a-tapes', group: 'e', q: 'You find a box of old video tapes in your grandmother’s attic. You…', o: [
    ['Watch every single one tonight', { old: 2.5 }, 'delighted', 'Every tape! Tracking lines and all. You love the classics.'],
    ['Digitise them, obviously', { new: 1, mind: .5 }, 'thinking', 'Practical. Modern. A little bit nerdy. Good.'],
    ['Pick the one labelled DO NOT WATCH', { fear: 2, old: .5 }, 'spooked', 'DO NOT WATCH. And you watched. Of course you did.'],
    ['Leave them be. Some things are hers', { heart: 1.5, life: .5 }, 'happy', 'Respecting Grandma’s secrets. That’s very sweet.']] },
  { id: 'a-season', group: 'e', q: 'What season is it in your favourite stories?', o: [
    ['Spring. Cherry blossoms. New beginnings', { heart: 1, life: 1.5 }, 'happy', 'Cherry blossoms! Petals in your hair and a new school year.'],
    ['Summer. Something big is about to happen', { adrenaline: 1.5, epic: .5 }, 'delighted', 'Summer! Adventures, festivals, a mystery by the sea.'],
    ['Autumn. Things are ending', { heart: 1, dark: 1, brief: .5 }, 'knowing', 'Autumn. Bittersweet goodbyes. You like it a little sad.'],
    ['Winter. Quiet, cold, beautiful', { light: 1, obscure: 1 }, 'thinking', 'Winter quiet. Something small and lovely that not everyone finds.']] },
  { id: 'a-3am', group: 'e', q: 'It’s 3 a.m. One more episode?', o: [
    ['Obviously. And then another', { epic: 2, adrenaline: .5 }, 'amused', 'And another and another. You need a long series. I have just the thing.'],
    ['I’d rather finish it in one sitting', { film: 2, brief: 1 }, 'happy', 'One sitting, beginning to end. Sounds like a film night.'],
    ['No. One a week, the old way', { old: 1, brief: 1 }, 'knowing', 'One a week. Patience! You’re rarer than a white fox.'],
    ['I fell asleep two hours ago', { light: 1.5, brief: 1 }, 'amused', 'Asleep with the remote on your chest. Something gentle, then.']] },
  { id: 'a-classic', group: 'e', q: 'Someone recommends “a classic from 1988”. You feel…', o: [
    ['Excited. Old is gold', { old: 2.5 }, 'delighted', 'Old is gold! I have a whole vault of hand-drawn treasures.'],
    ['Suspicious. Does it hold up?', { new: 2 }, 'sly', 'Fair. You want modern polish. Crisp animation it is.'],
    ['Ready, if the art is gorgeous', { old: 1, wonder: 1 }, 'happy', 'Art first. You have the eyes of a painter.'],
    ['Seen it. Twice', { old: 1, obscure: 1.5 }, 'surprised', 'Twice?! Okay, expert. I’ll dig deeper for you.']] },
  { id: 'a-shelf', group: 'e', q: 'Your anime shelf is mostly…', o: [
    ['Box sets of very long series', { epic: 2.5, popular: .5 }, 'amused', 'A shelf that bends in the middle. Proud of you.'],
    ['Films. Finished, beautiful films', { film: 2.5 }, 'happy', 'Films! Every one a little world you can hold.'],
    ['Short series nobody else has heard of', { brief: 1.5, obscure: 1.5 }, 'sly', 'The secret shelf. I like your taste already.'],
    ['Whatever’s trending, lovingly displayed', { new: 1.5, popular: 1.5 }, 'delighted', 'Fresh merch, fresh shows. Living in the now!']] },

  /* ---------- s: taste ---------- */
  { id: 'a-crowd', group: 's', q: 'When everyone online is talking about the same show, you…', o: [
    ['Join in. I love a shared obsession', { popular: 2.5 }, 'delighted', 'Shared obsession! Theories, memes, screaming together. Fun.'],
    ['Wait for the noise to die down', { popular: 1, mind: .5 }, 'knowing', 'Patient. You’ll watch the good stuff in peace.'],
    ['Go find something nobody’s heard of', { obscure: 2.5 }, 'sly', 'A gem hunter. My favourite kind of human.'],
    ['Already watched it. Last season', { new: 1.5, popular: 1 }, 'amused', 'Ahead of the curve. Show-off. Lovingly.']] },
  { id: 'a-club', group: 's', q: 'Your school makes everyone join a club. You pick…', o: [
    ['Volleyball', { sport: 2.5 }, 'delighted', 'Volleyball! Jump serves and team huddles. Let’s go.'],
    ['The light music club', { music: 2.5 }, 'delighted', 'Light music! Tea, cake and a guitar you can barely play.'],
    ['The mysterious club with one member', { mind: 1.5, obscure: 1 }, 'intrigued', 'One member. A locked room. A mystery. Perfect.'],
    ['Cooking club. For the snacks', { life: 2, laugh: .5 }, 'amused', 'Cooking club! Feed me too, please.']] },
  { id: 'a-art', group: 's', q: 'Pick an art style.', o: [
    ['Painted skies and tiny details', { wonder: 1.5, film: 1 }, 'happy', 'Every cloud painted by hand. You want beauty.'],
    ['Sharp, slick, explosive fights', { adrenaline: 2, new: .5 }, 'delighted', 'Sakuga! Every frame a punch. Yes.'],
    ['Soft pastels and round faces', { light: 2, life: .5 }, 'happy', 'Soft and round, like me. Good choice.'],
    ['Gritty, scratchy, unsettling', { dark: 1.5, fear: 1 }, 'sly', 'Rough lines, dark corners. You like it raw.']] },
  { id: 'a-sidekick', group: 's', q: 'Pick a sidekick.', o: [
    ['A talking cat with opinions', { laugh: 1.5, wonder: 1 }, 'amused', 'A cat with opinions. Second only to a fox with opinions.'],
    ['A robot that’s learning to feel', { mecha: 1.5, heart: 1 }, 'knowing', 'A robot learning to feel. Oh, that one gets me.'],
    ['A silent swordsman', { adrenaline: 2 }, 'sly', 'Silent and deadly. Very cool. Very brooding.'],
    ['A ghost only you can see', { fear: 1, heart: 1, wonder: .5 }, 'intrigued', 'A ghost friend. Spooky and sweet. Lovely.']] },
  { id: 'a-hobby', group: 's', q: 'You have one week to become obsessed with something. It’s…', o: [
    ['A sport', { sport: 2.5 }, 'delighted', 'A sport! Sweat, rivals, a team that becomes family.'],
    ['An instrument', { music: 2.5 }, 'delighted', 'An instrument! Calloused fingers and a big concert at the end.'],
    ['Building robots', { mecha: 2.5 }, 'surprised', 'Robots! Big ones, hopefully. Very big.'],
    ['Cooking', { life: 2 }, 'happy', 'Cooking! Steam, sizzle and lots of tasting.']] },
  { id: 'a-opening', group: 's', q: 'The opening theme starts. Skip or sing?', o: [
    ['Sing. Every single time', { music: 2, popular: .5 }, 'delighted', 'Every time! Off-key and proud. My kind of person.'],
    ['Skip. I’m here for the story', { mind: 1, epic: .5 }, 'knowing', 'Straight to the story. Focused. Efficient.'],
    ['Depends. Is it the first episode?', { brief: 1 }, 'thinking', 'Only the first time. A reasonable fox.'],
    ['Air guitar', { music: 1.5, laugh: 1 }, 'amused', 'Air guitar! On the sofa! Love it.']] },
  { id: 'a-cafe', group: 's', q: 'You find a tiny café down an alley that isn’t on any map. Do you tell your friends?', o: [
    ['No. It’s mine', { obscure: 2.5 }, 'sly', 'Yours alone. A secret-keeper. Like me.'],
    ['Yes! Everyone must go!', { popular: 2 }, 'delighted', 'Everyone! You like sharing good things. Lovely.'],
    ['Only my best friend', { heart: 1, obscure: 1 }, 'happy', 'Just one person. That’s romantic, actually.'],
    ['I write a review and become famous', { popular: 1, laugh: 1 }, 'amused', 'Café critic! Fame! Free cake! Bold.']] }
];
