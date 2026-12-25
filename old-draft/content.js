// Everything personal lives here. Text is inserted as HTML, so write &lt; and &amp; for < and &.
const SITE = {
  name: 'Your Name',
  role: 'Your role, in one line',

  about: [
    'Write two or three sentences here: who you are, what you build, and what you are looking for.',
    'By day, that is. Nights are private.',
  ],

  projects: [
    { name: 'Project one', text: 'What it does, who it is for, and your part in it.', tech: 'Tools you used', url: '' },
    { name: 'Project two', text: 'What it does, who it is for, and your part in it.', tech: 'Tools you used', url: '' },
    { name: 'Project three', text: 'What it does, who it is for, and your part in it.', tech: 'Tools you used', url: '' },
  ],

  skills: {
    languages: ['Add', 'yours', 'here'],
    frameworks: ['Add', 'yours', 'here'],
    tools: ['Add', 'yours', 'here'],
  },

  // Put the PDF next to index.html and write its file name here, e.g. 'resume.pdf'.
  resume: '',

  contact: { email: '', github: '', linkedin: '' },

  // In Spotify: playlist > Share > Copy link. The playlist must be public.
  // Names and covers load from Spotify. These three are other people's, as stand-ins.
  playlists: [
    'https://open.spotify.com/playlist/5Ztdkf3JtCcnVnheG351jL',
    'https://open.spotify.com/playlist/0aZ7zcgXkZ4i8b6gi7CWjL',
    'https://open.spotify.com/playlist/2Ahzxhos3EPPW8X2V6ywxD',
  ],

  trash: [
    { file: 'IMG_0327.jpg', image: 'assets/clues/rooftop.svg',
      alt: 'A caped figure with two pointed ears crouches on a rooftop ledge in front of a full moon',
      text: 'Self-timer, 3:27 AM, 62 floors up. Delete. Ears are showing.' },
    { file: 'headgear_v14.png', image: 'assets/clues/sketch.svg',
      alt: 'Blueprint of a mask with tall pointed ears, with handwritten notes', text: 'Superseded by v15.' },
    { file: 'garage_cam_04.jpg', image: 'assets/clues/garage.svg',
      alt: 'Security camera still of a long finned car under a cover, parked in a cave behind a waterfall',
      text: 'Tell the insurance company it is a hatchback.' },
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
    { file: 'do_not_open.app', signal: true },
  ],
};
