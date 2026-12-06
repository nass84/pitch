/* The profiles and events shown on the site.
   For now the website owner adds each approved one here by hand.

   PITCHES
   born:       the year they were born. The site works out their age from it.
   gender:     "man", "woman" or "non-binary"
   lookingFor: any of "men", "women", "non-binary", or ["everyone"]
   slides:     how many slide images are in pitches/<id>/ (slide-01.png, slide-02.png ...).
               Leave at 0 to show a grey box.
   mediaType:  "slides" or "video"
   length:     how long a video pitch is, such as "2:14" (shown on the Pitches page)
   photos:     image paths (leave empty to show grey boxes)
   taken:      true moves the profile to the Taken page
   quote:      one line from the friend, shown under their photo on the front page
   reviews:    photo is optional: the path of a picture the reviewer added

   Gannon's profile is real and comes from Becki's pitch slides.
   Everyone else is made up, to fill the page for testing. Their photos are free
   Unsplash pictures of strangers (unsplash.com/license), loaded straight from
   Unsplash. Swap them for real profiles before the site goes public. */
window.PITCHES = [
  {
    id: "gannon", quote: "Cooks a ridiculous curry", name: "Gannon", born: 1984, town: "Birmingham", gender: "man", lookingFor: ["women"],
    pitcher: "Becki", mediaType: "slides", slides: 14,
    facts: ["No kids, but likes them", "Great with dogs", "Loves to travel", "Festivals and gigs", "Takes a good photo", "Has all his own teeth"],
    why: [
      "Gannon and I have been friends since at least 2010, and I have been his wing woman for most of that time. I even came up with a dating app because of him.",
      "He's fun: always up for a festival or a gig, and he will dance. He's kind: when a mate snapped his shin, Gannon went to hospital with him and stayed until his wife arrived. He's generous: he shaved his head for charity, and he buys the best Secret Santa presents going.",
      "No kids, but he's great with them, and with dogs. He loves to travel, knows a fair bit of Japanese, takes a very good photo and reads actual books. He's a feminist and an LGBTQ+ ally. He is also employed, has hair, and has all his own teeth."
    ],
    photos: ["pitches/gannon/photo-1.jpg", "pitches/gannon/photo-2.jpg", "pitches/gannon/photo-3.jpg"],
    reviews: [
      { name: "Amy", how: "Friend", text: "Easiest, loudest laugh I know. Buys really great presents too: he's had me twice for Secret Santa and has always done an excellent job.", photo: "pitches/gannon/review-1.jpg" },
      { name: "Piers", how: "Friend", text: "Came with me to the hospital when I snapped my shin, stayed until my wife arrived and bought me supplies when I needed them. What a guy!" },
      { name: "Tom", how: "Friend", text: "Knows enough Japanese that I don't need to learn any. Very good photographer as well.", photo: "pitches/gannon/review-2.jpg" },
      { name: "Raych", how: "Friend", text: "Feminist! And he shaved his head to save the children." },
      { name: "Tim", how: "Friend", text: "I like Gannon, he is OK. You can quote me on that." }
    ]
  },
  { id: "amelia", quote: "Will beat you at pub quiz", name: "Amelia", born: 1990, town: "London", gender: "woman", lookingFor: ["men"], pitcher: "Sarah", mediaType: "slides", slides: 0,
    facts: ["Pub quiz captain", "Dog person"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Priya", how: "Colleague", text: "The first person you would want on your pub quiz team." }] },
  { id: "sam", quote: "Genuinely the kindest person", name: "Sam", born: 1995, town: "Birmingham", gender: "non-binary", lookingFor: ["everyone"], pitcher: "Jo", mediaType: "video", length: "1:52", slides: 0,
    facts: ["Climber", "Never late"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1611695434369-a8f5d76ceb7b?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Mo", how: "Climbing partner", text: "Calm, funny and never late. A rare combination." }, { name: "Elsie", how: "Sister", text: "The one everybody rings when something goes wrong." }] },
  { id: "john", quote: "Makes a Sunday roast so good you will cancel your other plans.", name: "John", born: 1984, town: "Birmingham", gender: "man", lookingFor: ["men"], pitcher: "Peter", mediaType: "slides", slides: 0,
    facts: ["Makes a mean roast"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Dee", how: "Old flatmate", text: "Makes the best Sunday roast in the Midlands and will tell you so." }] },
  { id: "rebecca", quote: "Knows every word to every song at karaoke, and will make you join in.", name: "Rebecca", born: 1997, town: "Leeds", gender: "woman", lookingFor: ["women", "non-binary"], pitcher: "Hannah", mediaType: "video", length: "2:30", slides: 0,
    facts: ["Karaoke regular"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1548382131-e0ebb1f0cdea?w=900&h=1100&fit=crop&crop=faces&q=80"], reviews: [] },
  { id: "tom", quote: "Laughs at his own jokes. Annoyingly, they’re good.", name: "Tom", born: 1988, town: "Manchester", gender: "man", lookingFor: ["women"], pitcher: "Kate", mediaType: "video", length: "1:48", slides: 0,
    facts: ["Runs marathons, slowly"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1583264277168-58ceba4b84e7?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Kate", how: "Best mate", text: "Will drive two hours to help you move a sofa." }] },
  { id: "aisha", quote: "Bakes for the whole office and swims in lakes in January.", name: "Aisha", born: 1993, town: "Bristol", gender: "woman", lookingFor: ["men"], pitcher: "Zara", mediaType: "slides", slides: 0,
    facts: ["Bakes", "Wild swimmer"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Zara", how: "Sister", text: "Funniest person in any room, including this one." }] },
  { id: "dan", quote: "Still cycles 40 miles on a Sunday and makes the best bacon sandwich in Shropshire.", name: "Dan", born: 1953, town: "Shrewsbury", gender: "man", lookingFor: ["women"], pitcher: "Rob", mediaType: "video", length: "2:05", slides: 0,
    facts: ["Dad jokes"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1566761284295-af58908238bb?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Rob", how: "Friend for 30 years", text: "Solid gold. Terrible at pool." }] },
  { id: "grace", quote: "Plays the fiddle at every ceilidh going and dances at the rest.", name: "Grace", born: 1999, town: "Edinburgh", gender: "woman", lookingFor: ["everyone"], pitcher: "Isla", mediaType: "slides", slides: 0,
    facts: ["Plays the fiddle"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1562337404-3044c84ac061?w=900&h=1100&fit=crop&crop=faces&q=80"], reviews: [] },
  { id: "marcus", quote: "Grows tomatoes for the whole street and remembers everyone’s birthday.", name: "Marcus", born: 1949, town: "London", gender: "man", lookingFor: ["men", "women"], pitcher: "Yemi", mediaType: "video", length: "3:10", slides: 0,
    facts: ["Gardener"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1608649672519-e8797a9560cf?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Yemi", how: "Neighbour", text: "Grows tomatoes for the whole street." }] },
  { id: "ellie", quote: "Has walked every hill in Shropshire, usually with a spaniel.", name: "Ellie", born: 1992, town: "Church Stretton", gender: "woman", lookingFor: ["men"], pitcher: "Fran", mediaType: "slides", slides: 0,
    facts: ["Hill walker", "Has a spaniel"], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1570840934347-4dc56c98b8ef?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Fran", how: "Housemate", text: "Makes every walk an adventure." }] },
  { id: "priya", quote: "Brilliant company and a demon at karaoke.", name: "Priya", born: 1975, town: "Shrewsbury", gender: "woman", lookingFor: ["men"], pitcher: "Anita", mediaType: "slides", slides: 0, taken: true,
    facts: [], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1749189516333-168cfd97de0b?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Carol", how: "Neighbour", text: "Brilliant company and a demon at karaoke." }] },
  { id: "leo", quote: "Better than he thinks he is.", name: "Leo", born: 1981, town: "Edinburgh", gender: "man", lookingFor: ["everyone"], pitcher: "Fin", mediaType: "video", length: "2:20", slides: 0, taken: true,
    facts: [], why: ["Sample profile. A few short paragraphs written by the friend would go here."], photos: ["https://images.unsplash.com/photo-1656338997878-279d71d48f6e?w=900&h=1100&fit=crop&crop=faces&q=80"],
    reviews: [{ name: "Fin", how: "Brother", text: "Better than he thinks he is." }] }
];

/* EVENTS: the in-person Pitch Your Pals nights. These three are made up for testing.
   date is YYYY-MM-DD.
   link is the organiser's own website or booking page. The buttons on the event page open it.
   The example.com links are placeholders. */
window.EVENTS = [
  { id: "birmingham", link: "https://example.com/pitch-your-pals-birmingham", name: "Pitch Your Pals Birmingham", date: "2027-01-14", doors: "7pm", pitches: "7:30pm",
    venue: "The Jam House, St Paul's Square, Birmingham", tags: ["Free to attend", "18+"], organiser: "Becki",
    about: "Sample text from the organiser. A few lines about the night: how many pitches, how long each one is, and what happens afterwards." },
  { id: "shrewsbury", link: "https://example.com/pitch-your-pals-shrewsbury", name: "Pitch Your Pals Shrewsbury", date: "2027-01-27", doors: "7pm", pitches: "7:30pm",
    venue: "Venue name, Shrewsbury", tags: ["Tickets £5", "LGBTQ+ friendly"], organiser: "Anita",
    about: "Sample text from the organiser." },
  { id: "church-stretton", link: "https://example.com/pitch-your-pals-church-stretton", name: "Pitch Your Pals Church Stretton", date: "2027-02-09", doors: "6:30pm", pitches: "7pm",
    venue: "Venue name, Church Stretton", tags: ["Free to attend"], organiser: "Fran",
    about: "Sample text from the organiser." }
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
  "Telford": [52.6784, -2.4453], "Wolverhampton": [52.5870, -2.1288], "Worcester": [52.1920, -2.2200], "York": [53.9600, -1.0873]
};
