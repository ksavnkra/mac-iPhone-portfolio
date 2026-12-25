// Everything personal lives here. Replace anything in [square brackets].
export const SITE = {
  name: 'Keshav',
  fullName: 'Keshav Nakra', // shown on the lock screen
  role: '[Your role]',
  city: '[Your city]',
  photo: 'assets/me.webp', // lock screen and Contact card, e.g. 'assets/me.png'

  about: [
    '[Two or three sentences: who you are, what you build, and what you are looking for.]',
    '[One short paragraph about the work you are proudest of.]',
    'That is by day, anyway. Nights are private.',
  ],

  // image: a screenshot, e.g. 'assets/projects/one.png'. url and code: links, or '' to grey the button out.
  // night: the same project told as a Gotham case, for the resume in Cave HD.
  projects: [
    { name: '[Project one]', text: '[What it does, who it is for, and your part in it.]', kind: '[Web app]', tools: '[Tools]', year: '[Year]', night: '[The same project as a Gotham case: who was in trouble, what you built, how it ended.]', image: '', url: '', code: '' },
    { name: '[Project two]', text: '[What it does, who it is for, and your part in it.]', kind: '[Web app]', tools: '[Tools]', year: '[Year]', night: '[The same project as a Gotham case: who was in trouble, what you built, how it ended.]', image: '', url: '', code: '' },
    { name: '[Project three]', text: '[What it does, who it is for, and your part in it.]', kind: '[Web app]', tools: '[Tools]', year: '[Year]', night: '[The same project as a Gotham case: who was in trouble, what you built, how it ended.]', image: '', url: '', code: '' },
  ],

  certificates: [{ name: '[Certificate one]', url: '' }, { name: '[Certificate two]', url: '' }],

  // kind must be Language, Framework or Tool: the tabs filter on it.
  skills: [
    { name: '[Language 1]', kind: 'Language', use: '[What you build with it]', seen: '[Project one]' },
    { name: '[Language 2]', kind: 'Language', use: '[What you build with it]', seen: '[Project two]' },
    { name: '[Framework 1]', kind: 'Framework', use: '[What you build with it]', seen: '[Project one]' },
    { name: '[Framework 2]', kind: 'Framework', use: '[What you build with it]', seen: '[Project three]' },
    { name: '[Tool 1]', kind: 'Tool', use: '[What you use it for]', seen: '[Project two]' },
    { name: '[Tool 2]', kind: 'Tool', use: '[What you use it for]', seen: '[Project three]' },
  ],

  resume: '', // put the PDF next to index.html and write its name here, e.g. 'resume.pdf'

  contact: { email: '', github: '', linkedin: '' },

  // youtube: the id in the video's address, youtube.com/watch?v=THIS_PART. spotify: link to the real playlist, or ''.
  // These songs are stand-ins until the real playlists are added.
  playlists: [
    { name: '[Playlist 1]', spotify: '', tracks: [
      { title: 'Heroes Tonight', artist: 'Janji, Johnning', album: 'NCS', length: '3:28', youtube: '3nQNiWdeH2Q' },
      { title: 'Mortals', artist: 'Warriyo, Laura Brehm', album: 'NCS', length: '3:49', youtube: 'yJg-Y5byMMw' },
      { title: 'Invincible', artist: 'DEAF KEV', album: 'NCS', length: '4:33', youtube: 'J2X5mJ3HDYE' },
      { title: 'Symbolism', artist: 'Electro-Light', album: 'NCS', length: '4:51', youtube: '__CRWE-L45k' },
      { title: 'Blank', artist: 'Disfigure', album: 'NCS', length: '3:29', youtube: 'p7ZsBPK656s' },
    ] },
    { name: '[Playlist 2]', spotify: '', tracks: [
      { title: 'On & On', artist: 'Cartoon, Jéja, Daniel Levi', album: 'NCS', length: '3:27', youtube: 'K4DyBUG242c' },
      { title: 'Sky High', artist: 'Elektronomia', album: 'NCS', length: '3:58', youtube: 'TW9d8vYrVFQ' },
      { title: 'Feel Good', artist: 'Syn Cole', album: 'NCS', length: '3:02', youtube: 'q1ULJ92aldE' },
    ] },
    { name: '[Playlist 3]', spotify: '', tracks: [
      { title: 'My Heart', artist: 'Different Heaven, EH!DE', album: 'NCS', length: '4:27', youtube: 'jK2aIUmmdP4' },
      { title: 'Future', artist: 'JJD', album: 'NCS', length: '4:34', youtube: 'n1ddqXIbpa8' },
    ] },
  ],

  // Cave HD in Finder. The way in: its hint names Alfred, and Alfred's messages point to receipt.txt in the Trash.
  // The password is the only thing on that receipt he bought one of. A joke, not security: anyone can read this file.
  cavePassword: /^shark\s*repell[ea]nt/i,

  // The Messages chat, oldest first: [day], ['A', what Alfred wrote] or ['K', what Keshav wrote].
  // The last one also arrives as a notification after unlocking.
  chat: [
    ['Yesterday 4:02 PM'],
    ['A', 'Good morning, Master Keshav. It is 4 PM.'],
    ['K', 'five more minutes'],
    ['A', 'You said that at noon.'],
    ['A', 'When the interviewers ask what you do at night, please say “side projects”. Every developer says it.'],
    ['K', 'and my greatest weakness?'],
    ['A', 'Not “sunrise”, sir.'],
    ['K', 'I forgot the Cave HD password again'],
    ['A', 'I have changed it to the only thing you bought one of. The receipt is in the Trash.'],
    ['K', 'you can’t just text me that'],
    ['A', 'Nobody reads your messages, Master Keshav. Nobody knows you are Batman.'],
    ['Today'],
    ['A', 'Master Keshav, you have an interview at 10. Please remove the cape first.'],
  ],

  // The yellow note on the desktop. Siri gives in on the third ask.
  sticky: 'Do not ask Siri “Are you Batman?” 3 times.',

  // Shown under the clock.
  calendar: {
    day: [['Stand-up', '9:30 AM. Awake since yesterday.'], ['Interview', '10:00 AM. No cape.'], ['Code review', '2:00 PM. Explain the “batarang” commit.']],
    night: [['Patrol', '10:00 PM. Bring the good rope.'], ['Rooftop, Jim', '1:00 AM. Leave while he is talking.'], ['Sleep', '5:00 AM. Cancelled.']],
  },

  trash: [
    { file: 'IMG_0327.jpg', image: 'assets/clues/IMG_0327.webp', alt: 'A flask, binoculars and coiled rope on a wet rooftop ledge beside a stone gargoyle, with boot prints leading to the edge and a full moon over the city', text: 'Quiet night. Left the flask up there again.' },
    { file: 'headgear_v14.png', image: 'assets/clues/headgear_v14.webp', alt: 'A half-built armoured black helmet on a workbench, next to a cracked older one and technical drawings', text: 'v13 did not survive Tuesday. Still catches on door frames.' },
    { file: 'garage_cam_04.jpg', image: 'assets/clues/garage_cam_04.webp', alt: 'Security camera still of a long, low car under a cover, parked in a cave behind a waterfall, with bats on the ceiling', text: 'Tell the insurance company it is a hatchback.' },
    { file: 'dry_cleaning.jpg', image: 'assets/clues/dry_cleaning.webp', alt: 'A wardrobe of identical black suits, the last one torn and burnt, above polished shoes and one pair of muddy boots', text: 'Pick up the last one. If they ask, it was a barbecue.' },
    { file: 'breakfast_4pm.jpg', image: 'assets/clues/breakfast_4pm.webp', alt: 'A silver breakfast tray on an unmade bed in late afternoon light, with an ice pack, a bandage roll and black gloves', text: 'Alfred calls this breakfast. It is 4 PM.' },
    { file: 'gala_exit.jpg', image: 'assets/clues/gala_exit.webp', alt: 'A full champagne glass and an untied black bow tie left on a table at a ball, with the balcony doors open behind them', text: 'Stayed eleven minutes. A new record.' },
    { file: 'house_plans.jpg', image: 'assets/clues/house_plans.webp', alt: 'A grand library with a hinged bookcase standing open on a stone staircase, and wet boot prints coming out of it', text: 'Remind guests the bookcase is decorative.' },
    { file: 'receipt.txt', text: `Memory cloth, black, 40 yd
Paint, black, 12 gal
Paint, very very black, 12 gal
Grappling line, 200 m
Shark repellent, 1 can

Bill to: Applied Sciences, basement level
Describe as: camping equipment` },
    { file: 'voicemail_from_A.txt', text: `"Good morning, sir. Or good afternoon, as you will be hearing this.

The dry cleaner has asked about the claw marks again. I told them you have a cat. They asked what kind.

Dinner is in the refrigerator. It has been there since Tuesday."` },
    { file: 'sleep_schedule.txt', text: `05:30  Bed
09:00  Board meeting (sleep there)
13:00  Explain bruises (polo?)
18:00  Gala. Leave early. Use window.
22:00  Jogging
22:05  Still jogging, if anyone asks` },
  ],
};
