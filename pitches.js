/* The profiles and events shown on the site.
   For now the website owner adds each approved one here by hand.

   PITCHES
   Add new pitches after the last single (before the taken ones). The Pitches page
   shows Gannon first, then the newest, taking turns between women and men.
   born:       the year they were born. The site works out their age from it.
   gender:     "man", "woman" or "non-binary"
   lookingFor: any of "men", "women", "non-binary", or ["everyone"]
   slides:     how many slide images are in pitches/<id>/ (slide-01.jpg, slide-02.jpg ...), plus a small slide-01-thumb.jpg for each.
               Leave at 0 to show a grey box.
   mediaType:  "slides" or "video"
   length:     how long a video pitch is, such as "2:14" (shown on the Pitches page)
   photos:     image paths (leave empty to show grey boxes)
   taken:      true moves the profile to the Taken page
   quote:      one line from a friend, shown under their photo on the front page and on their card
   quoteBy:    who said it, if not the friend who pitched them (optional)
   reviews:    photo is optional: the path of a picture the reviewer added

   The live profiles are real and come from the friend's own pitch slides.
   Every profile here, Taken ones included, is real and comes from the friend's own pitch slides. */
window.PITCHES = [
  {
    id: "gannon", quote: "I like Gannon, he is OK. You can quote me on that.", quoteBy: "Tim", name: "Gannon", born: 1984, town: "Birmingham", gender: "man", lookingFor: ["women"],
    pitcher: "Becki", mediaType: "slides", slides: 14,
    facts: ["No kids, but likes them", "Great with dogs", "Loves to travel", "Festivals and gigs", "Takes a good photo", "Has all his own teeth"],
    why: [
      "I’ve known Gannon for over 20 years. He’s a great friend and was even the bride’s boy at my wedding.",
      "We have one of those friendships where we can say mean things to each other, and it’s brilliant, because I can be an absolute nightmare and he just turns it straight back on me. Like the time he went round telling people he was my new stepdad.",
      { heading: "Why I’m doing this" },
      "One of my biggest fears is that Gannon will meet a boring girl who won’t want to come dancing, and we’ll see him less.",
      "So one of my hobbies is wing-womaning. I’m atrocious at it. Every time I meet a fun new girl I ask her, “Can you marry Gannon?” Unsurprisingly, this puts her off because I’m far too keen, and by the time she realises how lovely he is, she’s already got a new boyfriend.",
      "So I built him a dating app for his birthday and put his face on a big screen in front of a room full of tech bros. Also not very successful.",
      "So here we are.",
      { heading: "What his friends say" },
      "I’m not very good at saying nice things about Gannon, so I put the main characters in his life into a group chat and asked them. This is what they said.",
      { point: "He’s great fun" },
      "He’s always up for a festival, a gig or a game.",
      { point: "He’s kind" },
      "When a mate broke his leg on a bouncy castle assault course in a friend’s garden this summer, Gannon was the one who went to the hospital with him. More importantly, he sent us all photos of him off his face on painkillers, which was wonderful to see.",
      { point: "He’s brilliant with kids" },
      "He doesn’t have kids of his own, but he’s helped look after his niece since she was a baby and they have the loveliest relationship. He recently sent us a very proud screenshot of her refusing to dissect a chicken in class.",
      { point: "And with dogs" },
      "For those of you who are child-free: this is my dog Kili, a cocker spaniel. Kili regularly chooses to sit with Gannon over me. I’m definitely not jealous about that.",
      { point: "He’s one of the good ones" },
      "Most importantly, he speaks up when someone’s being a knob. He’s not the kind of man who sinks into the background and says nothing when something’s wrong. He’ll always stand up for what’s right.",
      { point: "He loves to travel" },
      "He’s always off on holiday, and he speaks fluent Japanese. He did stupidly get an Irish passport, so now whenever we go away together he has to stand in the longest queue. Brexit means Brexit, Gannon.",
      { point: "He’s generous" },
      "He always supports his friends and he’s definitely bought far more rounds in the pub than my husband has. He also grew his hair out and let me shave it all off to make wigs for children who’d lost their hair, raising hundreds of pounds.",
      { point: "He actually leaves the house" },
      "He skis, he’s a wonderful photographer, he loves a wrestling show, he reads loads and he can hold a proper debate. A genuinely interesting person to hang out with.",
      "Oh, and he goes trampolining.",
      { heading: "So, who’s going to fall head over heels for Gannon?" },
      "If you fancy a life with more dancing, more adventures and a man who’ll actually buy his round, get in touch."
    ],
    photos: ["pitches/gannon/photo-1.jpg", "pitches/gannon/photo-2.jpg", "pitches/gannon/photo-3.jpg"],
    reviews: [
      { name: "Amy", how: "Friend", text: "Easiest, loudest laugh I know. Buys really great presents too: he's had me twice for Secret Santa and has always done an excellent job.", photo: "pitches/gannon/review-5.jpg", photoShape: "wide" },
      { name: "Piers", how: "Friend", text: "Came with me to the hospital when I snapped my shin, stayed until my wife arrived and bought me supplies when I needed them. What a guy!", photo: "pitches/gannon/review-3.jpg" },
      { name: "Tom", how: "Friend", text: "Knows enough Japanese that I don't need to learn any. Very good photographer as well.", photo: "pitches/gannon/review-2.jpg" },
      { name: "Raych", how: "Friend", text: "Feminist! And he shaved his head to save the children." },
      { name: "Tim", how: "Friend", text: "I like Gannon, he is OK. You can quote me on that." },
      { name: "Jess", how: "Friend", text: "Gannon is a good combination of strong, smart, and squishy. He could probably kick ass if the occasion called for it but also seems like he could cuddle as well. He can give good bants and serious chats in equal measure. His hearty laugh warms the room and I can't imagine anyone being disappointed after spending time with Gannon. He always shows up and makes an effort and he's an all round good egg. 10/10." },
      { name: "Tania", how: "Friend", text: "He's super kind and lovely like a teddy bear.", photo: "pitches/gannon/review-1.jpg", photoShape: "wide" },
      { name: "Mary", how: "Becki's Mom", text: "A very nice boy.", photo: "pitches/gannon/review-4.jpg" }
    ]
  },
  {
    id: "ricky", quote: "He organises everything", quoteBy: "his sister", name: "Ricky", born: 1983, town: "Birmingham", gender: "man", lookingFor: ["women"],
    pitcher: "his sister", mediaType: "slides", slides: 10,
    facts: ["Aston Villa fan", "Brilliant dad", "Always up for a plan", "Organises everything", "Loves a good steak"],
    why: [
      "Let’s get the obvious out of the way. He’s bald, he’s over 40 and he thinks a hike starts in the pub. Still reading? Good, you’re exactly his type.",
      "Ricky is the family organiser, mainly because he doesn’t trust anyone else to do it. He’ll book the table, move the table, then ask three times whether he’s paid for the table. He’s 99.9% sure he has. He hasn’t checked.",
      "He’s loyal. He’s supported Aston Villa his whole life, so he’s used to disappointment and he won’t give up on you easily either.",
      "He’s cultured. He went to Rome to see the Colosseum, and his first stop for Italian culture was Wetherspoons at Birmingham Airport.",
      "He’s adventurous. He climbed Scafell Pike, and he still tells people walking is boring. We think someone carried him.",
      "He’s fun. He went into a London cocktail bar dressed as a Christmas tree, and it’s the most festive his love life has looked in years.",
      "He has great taste in food. He’ll order the tomahawk, finish yours and then tell you he’s trying to lose his belly.",
      "Honestly, he’s a good one. He’s a brilliant dad, he looks after everyone and he’d do anything for the people he loves."
    ],
    photos: ["pitches/ricky/photo-1.jpg", "pitches/ricky/photo-2.jpg", "pitches/ricky/photo-3.jpg"],
    reviews: [
      { name: "Wetherspoons", how: "Birmingham Airport", text: "The only man who starts a culture trip with a pint at 9am. Five stars, would pour again." }
    ]
  },
  {
    id: "emma", quote: "Queen of fun", quoteBy: "Becki", name: "Emma", born: 1991, town: "Birmingham", gender: "woman", lookingFor: ["men", "women"],
    pitcher: "Becki", mediaType: "slides", slides: 9,
    facts: ["Queen of dressing up", "Legendary birthdays", "Trained counsellor", "Solo traveller", "Learning burlesque"],
    why: [
      "Right, let me tell you about Emma.",
      "She knows Pat Sharp. Yes, that Pat Sharp. She can sort you dinner.",
      "Her birthdays are legendary. Bottomless brunch dressed as dead cowboys, burlesque nights, limos. If you get an invite, cancel everything else.",
      "She’s the queen of dressing up and her makeup is unreal. Ice queen, scary clown, whatever the theme she smashes it. She’s learning burlesque now too, so you’ll need to up your game.",
      "She’ll tell the work hair policy where to go just to look like a G, and she’ll sign you and your best mate up to get married by Mr T before you’ve even said yes.",
      "She loves travelling and isn’t scared to go off on adventures on her own.",
      "She’s got a degree in English and Theatre, an MA in Writing for Children, and she’s a trained counsellor, so she actually listens. Professionally.",
      "Plan a proper date or don’t bother. She’s worth the effort ❤️"
    ],
    photos: ["pitches/emma/photo-1.jpg", "pitches/emma/photo-2.jpg", "pitches/emma/photo-3.jpg"],
    reviews: []
  },
  {
    id: "agata", quote: "She's alright", quoteBy: "Jon", name: "Agata", born: 1983, town: "Birmingham", gender: "woman", lookingFor: ["men"],
    pitcher: "Becki", mediaType: "slides", slides: 8,
    facts: ["Skated roller derby for Team Poland", "Works for the NHS", "Polish and a proud British citizen", "Up for anything", "Actually texts back"],
    why: [
      "I’ve known a lot of lovely people, and Agata is right up there. She’s Polish, a proud British citizen, and has skated roller derby for Team Poland, so she’s tougher than she looks and a proper team player.",
      "She plays fair. If she’s getting to know you, she’ll be honest and kind with you, even when it’s awkward. No games and no disappearing acts, and she expects the same back.",
      "She’s funny, up for anything (ghost costumes in pumpkin fields and foam sword fights included), and the kind of friend who tells you to leave the house because you’ll be missed, then checks in the next morning.",
      "She knows her worth. She wants someone kind, fun and decent who actually texts back and plans a good date.",
      "Ask her about her cleaning company idea. You won’t regret it."
    ],
    photos: ["pitches/agata/photo-1.jpg", "pitches/agata/photo-2.jpg", "pitches/agata/photo-3.jpg"],
    reviews: [
      { name: "Jon", how: "Friend", text: "She's alright." }
    ]
  },
  {
    // Who he is looking for is not in the slides yet: placeholder to confirm.
    id: "shaun", quote: "Don't let him navigate", quoteBy: "Becki", name: "Shaun", born: 1990, town: "Birmingham", gender: "man", lookingFor: ["women"],
    pitcher: "Becki", mediaType: "slides", slides: 6,
    facts: ["Proud Nickelback fan", "Comes with Luna the dog", "Festival ready", "Says yes to every daft plan"],
    why: [
      "Step right up and meet Shaun, the best day out you’ll ever have.",
      "At Download Festival, I made him miss the last bus back to the campsite. We walked for three hours while I sang Craig David at the security guards. He still talks to me. If that’s not loyalty, I don’t know what is.",
      "He’s a proud Nickelback fan and will not be apologising for it. This is how you remind me he’s a catch.",
      "He says yes to every daft plan, from spray-painting walls to wearing a tin foil hat in public (please don’t ask). He will lie down in a field to say hello to any dog.",
      "Top prize: Luna, the best and softest dog in the world. She comes as part of the package.",
      "One ticket, all rides included. Form an orderly queue."
    ],
    photos: ["pitches/shaun/photo-1.jpg", "pitches/shaun/photo-2.jpg", "pitches/shaun/photo-3.jpg"],
    reviews: []
  },
  {
    id: "ed", quote: "I'm not weird. I am limited edition.", quoteBy: "Ed", name: "Ed", born: 1981, town: "Wolverhampton", gender: "man", lookingFor: ["women"],
    pitcher: "Becki", mediaType: "slides", slides: 10,
    facts: ["Exhibited artist", "Rock and metal fan", "Festival favourite", "Dogs adore him"],
    why: [
      "Ed started out as one of my husband’s mates. I stole him, made him my own, and I’ve never looked back.",
      "He is a genuinely great human. Whenever we go to festivals and gigs, he brings so much joy to the whole group. Everyone has a better time when Ed is there.",
      "He’s properly creative. He’s had his work on show at Wolverhampton Art Gallery with his artist group, EPIK, and he shares poetry and ocean photography. Date Ed and you may end up in one of his paintings.",
      "Music is his happy place. Pantera T-shirts, Alice in Chains, sunglasses on and mohawk up. Take him to a gig and you’ve made his year. Fancy dress party? He goes all out.",
      "He’s the friend who checks in on you. Loyal, thoughtful and an absolute sweetheart. Even the dogs adore him.",
      "He’s looking for a kind, fun girl who loves gigs, art and a good laugh, and nights in as much as nights out. Limited edition, only one in circulation."
    ],
    photos: ["pitches/ed/photo-1.jpg", "pitches/ed/photo-2.jpg", "pitches/ed/photo-3.jpg"],
    reviews: []
  },
  {
    id: "mikee", quote: "A fun, honest gentleman", quoteBy: "Jon", name: "Mikee", born: 1978, town: "Walsall", gender: "man", lookingFor: ["women"],
    pitcher: "Jon", mediaType: "slides", slides: 9,
    facts: ["Saddler for life", "Writes a travel blog", "Am dram star", "Hard-Fi superfan"],
    why: [
      "Mikee is one of the good ones. He’s a fun, honest gentleman, and you don’t come across that combination very often.",
      "He’s Walsall through and through and has followed the Saddlers since he was a lad. He’ll probably be in the ground before the players are. He writes a brilliant blog about the places he visits, so a day out with Mikee always turns into a story. He’s done am dram, he loves a gig, and if there’s a silly costume going he’ll be first in it. He still talks about his elf outfit.",
      "What I like most about him is that he’s the same person whoever he’s with. He’s kind, loyal and quick with a joke, usually at his own expense. People like being around him, and once he’s in your corner he stays there.",
      "If you want someone who’ll make you laugh, treat you properly and take you somewhere new, have a chat with Mikee."
    ],
    photos: ["pitches/mikee/photo-1.jpg", "pitches/mikee/photo-2.jpg", "pitches/mikee/photo-3.jpg"],
    reviews: []
  },
  {
    id: "beccy", quote: "One of the loveliest people I have ever met", quoteBy: "Nass", name: "Beccy", born: 1976, town: "Wokingham", gender: "woman", lookingFor: ["men"],
    pitcher: "Nass", mediaType: "slides", slides: 9,
    facts: ["Played roller derby", "Service engineer", "Theatre and comedy fan", "Volunteers at weekends"],
    why: [
      "Beccy is one of the loveliest people I have ever met. We met through roller derby, and she is the nicest person you will ever meet on (or off) skates.",
      "She’s a proper Brummie who now calls Wokingham home, so you get the best of both worlds. She’s a service engineer by trade, so if something is broken, Beccy sorts it. She’s also studying with the Open University and loves big ideas, from science to stand-up.",
      "Roller derby takes nerve, and Beccy laced up and got stuck in. Whatever the scoreboard said, she was the one smiling, and she was always the first to help others, on the track and off it.",
      "She happily gives up her weekends to volunteer, and rounds up her friends to help too. She’s her friends’ go-to theatre buddy, loves a live comedy night and is a long-time Nerina Pallot fan who also loves a night at ABBA Voyage.",
      "As a partner she listens, she cares and she is fun: the first to check you are OK, with a smile that does not quit.",
      "First date idea: a show, a comedy night or a cat cafe. Lucky is the person who gets to date Beccy."
    ],
    photos: ["pitches/beccy/photo-1.jpg", "pitches/beccy/photo-2.jpg", "pitches/beccy/photo-3.jpg"],
    reviews: []
  },
  {
    id: "kaz", quote: "Just bloody lovely", quoteBy: "Nass", name: "Kaz", born: 1972, town: "Willenhall", gender: "woman", lookingFor: ["men"],
    pitcher: "Nass", mediaType: "slides", slides: 8,
    facts: ["Proper metalhead", "Never misses Download or Bloodstock", "Been on stage with Volbeat", "Door supervisor", "Wolves regular"],
    why: [
      "Kaz is a proper metalhead and just bloody lovely. She never misses Download or Bloodstock, she’s always down the front, and she once ended up on stage with Volbeat, as you do.",
      "When she’s not at a gig she’s at Friday Rock Night, the wrestling or the Wolves, usually surrounded by a crowd of people who adore her. She works as a door supervisor, so she’s tough on the outside, but underneath she’s one of the kindest, most caring people you’ll meet.",
      "If you want someone fun and loyal who’ll look after you and has great taste in music, throw Kaz the horns."
    ],
    photos: ["pitches/kaz/photo-1.jpg", "pitches/kaz/photo-2.jpg", "pitches/kaz/photo-3.jpg"],
    reviews: []
  },
  {
    id: "jon", quote: "Built a pub in his garden", quoteBy: "Becki", name: "Jon", born: 1982, town: "Birmingham", gender: "man", lookingFor: ["women"],
    pitcher: "Becki", mediaType: "slides", slides: 10, taken: true,
    facts: ["Built a pub in his garden", "Landscape gardener", "Cooks and washes up", "Stuck in the 80s", "Comes with Kili the dog"],
    why: [
      "Right, let me tell you about Jon.",
      "He built a pub in his garden. An actual pub, The Iso Bar, with a sign and everything. Date him and your local is ten steps from the back door.",
      "He’s a professional landscape gardener, so yes, he’ll get your bush trimmed.",
      "He cooks AND washes up, and he’ll bring you a cup of tea in the morning. I’ll wait while you pick yourself up off the floor.",
      "Once Jäger Jon arrives, the night gets better. He once rolled a wheelchair into the middle of a campsite and staged the most dramatic fall anyone has ever seen. Nobody there has recovered.",
      "He’s stuck in the 80s because it was a better time back then.",
      "He comes with Kili, the best dog in the world. Belly rubs are part of the deal.",
      "If you fancy a man who’s handy, daft and makes a very fit pirate, Jon’s your man ❤️"
    ],
    photos: ["pitches/jon/photo-1.jpg", "pitches/jon/photo-2.jpg", "pitches/jon/photo-3.jpg"],
    reviews: []
  },
  {
    id: "raych", quote: "Clever, honest and a proper nerd. In the best way.", quoteBy: "Nass", name: "Raych", born: 1986, town: "Walsall", gender: "woman", lookingFor: ["men", "women", "non-binary"],
    pitcher: "Nass", mediaType: "slides", slides: 10, taken: true,
    facts: ["User researcher", "Roller derby family", "Made her own suit of armour", "Two cats", "Plans surprise dates"],
    why: [
      "Raych is clever, honest and a proper nerd. In the best way.",
      "She’s a user researcher who can get anyone talking, and she trains others to do it too. She’s part of the Birmingham roller derby crowd: tough, loyal and always up for a night out with the team. She once built her own suit of armour out of foam, first time trying, and it looks incredible.",
      "Her idea of a perfect birthday is the Ashmolean Museum in Oxford, a wander round old buildings and a good bookshop. She loves a special dinner out, and art and music move her, from the Aphrodite exhibition to a Paris Paloma gig. For one birthday she rounded up her friends for a pastel ghost photoshoot in a pumpkin patch. Sunglasses compulsory.",
      "She tells you straight, always with kindness, so you will always know where you stand. She backs her people, and she was the first to say “I want to pitch my mate too”. She shows up, she cares and she makes everything more fun.",
      "At home it’s two cats, including a little house panther who snores like an engine, plus Christmas decorations, a festive candle and Michael Bublé. And she plans secret dates, from horse riding to a maize maze to painting pottery.",
      "Still looking for her Daniel Jackson: clever, kind and curious. Bonus points if you can quote Stargate."
    ],
    photos: ["pitches/raych/photo-1.jpg", "pitches/raych/photo-2.jpg", "pitches/raych/photo-3.jpg"],
    reviews: []
  }
];

/* EVENTS: the in-person Pitch Your Friend nights.
   date is YYYY-MM-DD. venue starts with the place's name, then a comma and the address.
   link is the organiser's own booking page. The buttons on the event page open it.
   price is optional and shows on the "Next up" card on the front page. */
/* The organiser's checklist for pitchers, shared by nights that use the same wording. */
var VALENTINES_PITCHER_INFO = [
      "Please arrive close to 7pm so we can introduce you to the equipment and run through any issues.",
      "Make your slides in whatever you like (Canva, PowerPoint, Keynote, Google Slides). Send them to hello@garethlewis.co at least 24 hours before the event, as Google Slides or PowerPoint.",
      "Be mindful of your friend's privacy. Don't include anything they'd be mortified to see, and check with them which contact details are OK to share. An Instagram handle might be fine, a home address is not!",
      "Questions or accessibility needs? Email hello@garethlewis.co."
];

window.EVENTS = [
  { id: "cambridge", link: "https://www.eventbrite.co.uk/e/pitch-your-friend-irl-dating-night-in-cambridge-tickets-2004116502408",
    name: "Pitch Your Friend Cambridge", date: "2027-01-21", doors: "7pm", pitches: "8pm", ends: "10pm", price: "From £10",
    photo: "events/cambridge.jpg", photoPosition: "center 42%", photoAlt: "Someone pitching their friend into a microphone at an earlier Pitch Your Friend night, with the room laughing along",
    venue: "The Tivoli, Cambridge", tags: ["From £10", "In person"],
    organiser: "Gareth Lewis Marketing & Events", contact: "hello@garethlewis.co",
    about: [
      "Friends pitch their single friends live on stage to an audience of singles. A dating event in Cambridge like no other. Who would you pitch?",
      "Cuffing season is here, and the apps just aren't providing. Join us at The Tivoli in Cambridge for a live dating night unlike anything else out there.",
      "Friends take to the stage with a 3 to 5 minute slide presentation, making the case for their single friend to a room full of people ready to be convinced. It's warm, funny and surprisingly moving. Part live show, part matchmaking, part brilliant night out.",
      "Whether you're single, pitching a friend, or just after a fun evening and some new faces, there's a place for you. There are social mixers between each set of pitches and after the show, so plenty of time to meet people.",
      "Want to pitch your friend? Make a short slide deck (Google Slides, Canva, PowerPoint) showing off the best things about them, take the mic and deliver your pitch. Pitcher tickets include a spot for you and up to two guests.",
      "Joining the audience? Sit back and enjoy the show, then meet someone new in the mixers, whether you're single or not.",
      "Ladies, bringing a wingman? If you've got a single male friend who needs a nudge, get him to book alongside you and email hello@garethlewis.co. They'll refund £5 off your order."
    ],
    pitcherInfo: [
      "Please arrive close to 7pm so we can run through the tech.",
      "Send your slides to hello@garethlewis.co by 10pm the day before, as Google Slides or PowerPoint.",
      "Be mindful of your friend's privacy. Check with them what to share, and don't include anything they'd be mortified by!",
      "Questions or accessibility needs? Email hello@garethlewis.co."
    ] },
  { id: "valentines-birmingham", link: "https://www.eventbrite.co.uk/e/valentines-pitch-your-friend-in-birmingham-tickets-2004952975321",
    name: "Valentine's Pitch Your Friend Birmingham", date: "2027-02-04", doors: "7pm", pitches: "7:30pm", ends: "9:30pm", price: "From £10",
    photo: "events/valentines-birmingham.jpg", photoAlt: "A full room watching someone pitch their friend on stage at an earlier Pitch Your Friend night",
    venue: "BOX Brindleyplace, 1-2 The Waters Edge, Brindley Place, Birmingham B1 2HL", tags: ["From £10", "In person"],
    organiser: "Gareth Lewis Marketing & Events", contact: "hello@garethlewis.co",
    about: [
      "Dating in 2027 can be a slog. Pitch Your Friend is a laugh! Hype up your bestie and meet new people.",
      "Who doesn't have app fatigue? Join us at BOX Brindleyplace for a Valentine's dating experience like no other. You get the chance to pitch your friend to a room full of awesome other singles.",
      "If you're pitching, all you need is a 3 to 5 minute slide deck (Google Slides, PowerPoint, whatever you prefer) that shows off the best things about your friend. Then take the mic and give your pitch to the room. You might just be playing cupid!",
      "There's time for mingling in the break and after the pitches, so plenty of time to work your charm if someone catches your eye.",
      "Not pitching? No worries. There are plenty of spots in the audience, and you still get to join in with the mingling.",
      "Please note the event space is up a flight of stairs."
    ],
    pitcherInfo: VALENTINES_PITCHER_INFO },
  { id: "valentines-london", link: "https://www.eventbrite.co.uk/e/valentines-pitch-your-friend-in-london-tickets-2006001000994",
    name: "Valentine's Pitch Your Friend London", date: "2027-02-05", doors: "7pm", pitches: "7:30pm", ends: "10pm", price: "From £10",
    photo: "events/valentines-london.jpg", photoAlt: "A packed room at The London Art Bar watching the pitches at an earlier Pitch Your Friend night",
    venue: "The London Art Bar, 300 High Holborn, London WC1V 7JH", place: "The London Art Bar, Holborn", tags: ["From £10", "In person"],
    organiser: "Gareth Lewis Marketing & Events", contact: "hello@garethlewis.co",
    about: [
      "Dating in 2027 can be a slog. Pitch Your Friend is a laugh! Hype up your bestie and meet new people.",
      "Who doesn't have app fatigue? Join us at The London Art Bar for a Valentine's dating experience like no other. You get the chance to pitch your friend to a room full of awesome other singles. It's a great way to meet new people, make new friends, and who knows what else could happen!",
      "If you're pitching, all you need is a 3 to 5 minute slide deck (Google Slides, PowerPoint, whatever you prefer) that shows off the best things about your friend. Then take the mic and give your pitch to the room. You might just be playing cupid!",
      "There's time for mingling in the break and after the pitches, so plenty of time to work your charm if someone catches your eye.",
      "Not pitching? No worries. There are plenty of spots in the audience, and you still get to join in with the mingling.",
      "Please note the event space is up a flight of stairs. Refunds are available up to 7 days before the event."
    ],
    pitcherInfo: VALENTINES_PITCHER_INFO }
];

/* PLACES: where each profile's town is, so the home page can work out distances.
   [latitude, longitude]. Visitors search by postcode, which is looked up live.
   Once profiles come from a spreadsheet, each one will store its own position
   from the postcode on the pitch form, and this table can go. */
window.PLACES = {
  "Bath": [51.3811, -2.3590], "Belfast": [54.5973, -5.9301], "Birmingham": [52.4862, -1.8904], "Brighton": [50.8225, -0.1372],
  "Bristol": [51.4545, -2.5879], "Cambridge": [52.2053, 0.1218], "Cardiff": [51.4816, -3.1791], "Church Stretton": [52.5390, -2.8090],
  "Coventry": [52.4068, -1.5197], "Derby": [52.9225, -1.4746], "Edinburgh": [55.9533, -3.1883], "Glasgow": [55.8642, -4.2518],
  "Hereford": [52.0565, -2.7160], "Leeds": [53.8008, -1.5491], "Leicester": [52.6369, -1.1398], "Liverpool": [53.4084, -2.9916],
  "London": [51.5072, -0.1276], "Ludlow": [52.3676, -2.7180], "Manchester": [53.4808, -2.2426], "Newcastle": [54.9783, -1.6178],
  "Norwich": [52.6309, 1.2974], "Nottingham": [52.9548, -1.1581], "Oxford": [51.7520, -1.2577], "Plymouth": [50.3755, -4.1427],
  "Sheffield": [53.3811, -1.4701], "Shrewsbury": [52.7073, -2.7553], "Southampton": [50.9097, -1.4044], "Stoke-on-Trent": [53.0027, -2.1794],
  "Telford": [52.6784, -2.4453], "Walsall": [52.5862, -1.9829], "Willenhall": [52.5847, -2.0590], "Wokingham": [51.4112, -0.8339], "Wolverhampton": [52.5870, -2.1288], "Worcester": [52.1920, -2.2200], "York": [53.9600, -1.0873]
};
