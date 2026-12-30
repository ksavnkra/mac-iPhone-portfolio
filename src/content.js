// Everything personal lives here.
export const SITE = {
  name: 'Keshav',
  fullName: 'Keshav Nakra', // shown on the lock screen
  role: 'Software Engineer, Full-Stack and Backend Developer',
  city: 'Alwar, Rajasthan',

  about: [
    'I’m a final-year computer science student at Chitkara University and an intern at Envision AI Tech in Alwar. I build web apps from the database to the interface. I graduate in June 2027 and I’m looking for a full-time software job from then on.',
    'The work I’m proudest of is Angelia, a service that delivers webhooks. I tested it by killing its workers and its queue while 500 events came in. All 500 still arrived.',
    'That is by day, anyway. Nights are private.',
  ],

  // image: a screenshot, e.g. 'assets/projects/one.png'. url and code: links, or '' to grey the button out.
  // night: the same project told as a Gotham case, for the resume in Cave HD.
  projects: [
    {
      name: 'Dialogos', kind: 'Web app', year: '2026', tools: 'TypeScript, React, WebRTC, Yjs, Fastify, PostgreSQL',
      text: 'An interview room for two: a video call and one shared code editor. You both type at once and run the code in six languages. If the call drops, you keep typing.',
      night: 'Two people had to talk and the line kept going dead. I gave them one room, two seats and one page to write on. The line went dead again. Nobody lost a word.',
      image: 'assets/projects/dialogos.webp', url: 'https://dialogos.n4kr4.in', code: 'https://github.com/ksavnkra/Dialogos',
    },
    {
      name: 'Angelia', kind: 'Web app', year: '2026', tools: 'TypeScript, React, Fastify, BullMQ, Redis, PostgreSQL',
      text: 'A webhook delivery service. An app posts an event once. Angelia sends it to everyone who asked, tries again when one fails, and keeps every attempt on record.',
      night: 'Messages left Gotham and never arrived. Now each one is sent again until it lands. Then somebody kept cutting the power. That was me, testing.',
      image: 'assets/projects/angelia.webp', url: 'https://angelia.n4kr4.in', code: 'https://github.com/ksavnkra/Angelia',
    },
    {
      name: 'NIT', kind: 'Command line tool', year: '2026', tools: 'C++, OpenSSL',
      text: 'A small version control system, inspired by Git. It stages and commits files, and keeps each one under its SHA-1 hash, so the same content is saved only once.',
      night: 'Somebody kept changing the evidence. Now every file is kept under its own fingerprint. Change one letter and the fingerprint gives you away.',
      image: 'assets/projects/nit.webp', url: '', code: 'https://github.com/ksavnkra/NIT',
    },
  ],

  // kind must be Language, Framework or Tool: the tabs filter on it.
  skills: [
    { name: 'TypeScript', kind: 'Language', use: 'Both sides of my web apps', seen: 'Dialogos, Angelia' },
    { name: 'JavaScript', kind: 'Language', use: 'This portfolio', seen: 'This Mac' },
    { name: 'Python', kind: 'Language', use: 'Scripts and automation', seen: 'Ask me' },
    { name: 'C++', kind: 'Language', use: 'Systems programming, data structures', seen: 'NIT' },
    { name: 'Java', kind: 'Language', use: 'Object-oriented programming', seen: 'Ask me' },
    { name: 'SQL', kind: 'Language', use: 'Tables, queries and transactions', seen: 'Dialogos, Angelia' },
    { name: 'React', kind: 'Framework', use: 'Interfaces, like this one', seen: 'This Mac' },
    { name: 'Node.js', kind: 'Framework', use: 'Servers, queues and live connections', seen: 'Dialogos, Angelia' },
    { name: 'Express', kind: 'Framework', use: 'REST APIs with login', seen: 'GitHub' },
    { name: 'PostgreSQL', kind: 'Tool', use: 'The data behind my apps', seen: 'Dialogos, Angelia' },
    { name: 'MongoDB', kind: 'Tool', use: 'The data of a shop billing system', seen: 'GitHub' },
    { name: 'Redis', kind: 'Tool', use: 'Job queues', seen: 'Angelia' },
    { name: 'Docker', kind: 'Tool', use: 'Running a whole app on one server', seen: 'Dialogos, Angelia' },
    { name: 'AWS', kind: 'Tool', use: 'Cloud basics', seen: 'Ask me' },
    { name: 'Git', kind: 'Tool', use: 'Every project. I also wrote a small one', seen: 'NIT' },
    { name: 'Postman', kind: 'Tool', use: 'Testing REST APIs', seen: 'Ask me' },
  ],

  resume: 'Keshav-Nakra-Resume.pdf', // in public/. Its text is design/resume.html, which says how to print it again

  contact: { email: 'keshav10.nakra@gmail.com', github: 'https://github.com/ksavnkra', linkedin: 'https://www.linkedin.com/in/ksavnkra' },

  // Spotify shows what is in spotify.json. After changing playlists on Spotify, copy them in again with
  // npm run spotify -- https://open.spotify.com/user/q0oqu6cmwfm61m3ryo5knei93
  // "while it compiles" exists only there, made by hand.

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
