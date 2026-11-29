/* ======================================================================
   content.js — THE ONLY FILE YOU NEED TO EDIT.

   1. Fill in CONFIG.
   2. Replace the sample TILES (one per day) and the FINALE.
   3. Drop your media into media/photos, media/audio, media/video and
      reference it by path, e.g.  photo: "media/photos/day01.jpg"
   4. Run  node tools/check.js  to catch typos and missing files.

   Every tile can have any combination of these fields (all optional
   except `day`):

     day          1..26   which tile this is (1 = startDate, 2 = the next day...)
     kicker       small label above the title: "A memory", "A song", "A voice note"
     title        the headline
     reason       the text. Blank line = new paragraph. Plain text, no HTML.
     photo        "media/photos/x.jpg"  — or a list of them — or
                  { src: "...", caption: "..." }
     video        "media/video/x.mp4"   (+ optional poster: "media/photos/p.jpg")
     audio        "media/audio/x.m4a"   — or { src: "...", label: "..." }
     link         { label: "Listen on Spotify", url: "https://..." }
     signoff      a closing line in script-y italics: "Love you."
     teaser       shown in the header while this tile is the NEXT one to open
     sample       true  = shows a yellow "sample" warning. Delete it once the
                  tile is really yours.

   Use backtick strings (`like this`) for multi-line text. Avoid putting a
   backtick inside the text itself.
   ====================================================================== */

const CONFIG = {
  herName: "Suli",
  yourName: "Udit",

  startDate: "2026-12-05",   // tile 1 opens this day  (YYYY-MM-DD)
  birthday: "2026-12-31",    // the finale opens this day
  turning: 26,

  // Tiles open at this hour (0 = midnight, 6 = 6 AM, ...)
  unlockHour: 0,

  // null  -> opens at that hour on HER device's clock, wherever she is.
  //          (Canada until the 15th, then India: it just follows her.)
  // "Asia/Kolkata" (or any IANA name) -> opens at one fixed moment for everyone.
  timezone: null,

  // Optional secret so you can preview future dates on the LIVE site:
  //   https://you.github.io/birthdaypage/?date=2026-12-20&key=THIS_VALUE
  // Leave "" to disable (preview then only works on localhost / file://).
  previewKey: "",

  intro: "One small tile a day, all the way to your birthday. Each one represents something I love about you.",
};


const TILES = [
  /* ---- Days 1-5: fully written examples, so you can hear the tone ---- */
  {
    day: 1,
    kicker: "Reason 1",
    title: "Your laugh",
    photo: { src: "media/photos/sample-1.svg", caption: "Swap this for a photo of her laughing." },
    reason: `I love the way you laugh. It starts small and then takes over your whole face, and somehow the whole room gets lighter.

Specific beats flowery every time. Mention the time it happened, what was funny, where you were.`,
    sample: true,
  },
  {
    day: 2,
    kicker: "Reason 2",
    title: "The small things",
    reason: `You remember the tiny stuff. How I take my coffee, the name of my coworker I mentioned once, the song I hummed in the car three weeks ago.

It makes me feel known, and that is one of the best feelings there is.`,
    teaser: "Tomorrow: something you can listen to.",
    sample: true,
  },
  {
    day: 3,
    kicker: "A voice note",
    title: "Press play",
    audio: { src: "media/audio/sample.wav", label: "Sample sound. Replace with your own recording." },
    reason: `Record yourself saying today's reason out loud. Hearing your voice is a big deal when you're far apart.

iPhone Voice Memos export as .m4a, which plays fine here. Drop the file in media/audio/.`,
    sample: true,
  },
  {
    day: 4,
    kicker: "A memory",
    title: "The day we met",
    photo: { src: "media/photos/sample-1.svg", caption: "Where it happened, and what she was wearing." },
    reason: `Tell the story of the first time you saw her, in three or four sentences. What did you notice first? What did you think after?`,
    sample: true,
  },
  {
    day: 5,
    kicker: "A song",
    title: "On repeat",
    link: { label: "Listen together", url: "https://open.spotify.com/" },
    reason: `A song that reminds you of her, and the reason why. Link it with the button below (Spotify, YouTube, Apple Music, anything).`,
    sample: true,
  },

  /* ---- Days 6-26: prompts. Overwrite each `reason`; keep, change or drop the idea. ---- */
  {
    day: 6,
    kicker: "Reason 6",
    title: "How you treat people",
    reason: `Idea: a moment you watched her be kind to someone who couldn't do anything for her. Waiters, strangers, her little cousins. Describe it.`,
    sample: true,
  },
  {
    day: 7,
    kicker: "A little coupon",
    title: "Good for one...",
    reason: `Idea: a redeemable coupon for next time you're together. "Good for one dinner, cooked by me, menu chosen by you." Make it something you will actually do.`,
    sample: true,
  },
  {
    day: 8,
    kicker: "Reason 8",
    title: "Your strength",
    reason: `Idea: a hard thing she handled well, and what it showed you about her.`,
    sample: true,
  },
  {
    day: 9,
    kicker: "A memory",
    title: "Our first adventure",
    photo: "media/photos/sample-1.svg",
    reason: `Idea: a trip, a road, a long walk. A photo plus what made it ours.`,
    sample: true,
  },
  {
    day: 10,
    kicker: "Reason 10",
    title: "Something only I know",
    reason: `Idea: a quirk nobody else sees. The face she makes when she's concentrating, the way she hums while she cooks.`,
    sample: true,
  },
  {
    day: 11,
    kicker: "Travel day",
    title: "Safe travels",
    reason: `Idea: she probably flies around today (Dec 15), so keep this one short and calm. "By the time you read this you're in the air or somewhere in the airport. Drink water. I love you. I'll be thinking of you the whole way."`,
    teaser: "Tomorrow: a little welcome to the other side of the world.",
    sample: true,
  },
  {
    day: 12,
    kicker: "Reason 12",
    title: "You make me braver",
    reason: `Idea: something you did, or tried, because of her.`,
    sample: true,
  },
  {
    day: 13,
    kicker: "Reason 13",
    title: "What you taught me",
    reason: `Idea: one thing she taught you, maybe without meaning to.`,
    sample: true,
  },
  {
    day: 14,
    kicker: "Reason 14",
    title: "Your people",
    reason: `Idea: how she loves her family. She's with them now, so say something that makes her smile at the dinner table.`,
    sample: true,
  },
  {
    day: 15,
    kicker: "A favorite",
    title: "My favorite photo of us",
    photo: "media/photos/sample-1.svg",
    reason: `Idea: the photo you'd save if you could only keep one, and what's happening just outside the frame.`,
    sample: true,
  },
  {
    day: 16,
    kicker: "Reason 16",
    title: "Your talent",
    reason: `Idea: something she's really good at that she doesn't give herself credit for.`,
    sample: true,
  },
  {
    day: 17,
    kicker: "A video",
    title: "Hello from here",
    // video: "media/video/hello.mp4",
    reason: `Idea: a 30-second selfie video. Show her what you're doing right now. Uncomment the "video:" line above and point it at your file. Keep videos small (under ~20 MB).`,
    sample: true,
  },
  {
    day: 18,
    kicker: "Reason 18",
    title: "When I knew",
    reason: `Idea: the moment you realized this was serious. The exact moment, if you can find it.`,
    sample: true,
  },
  {
    day: 19,
    kicker: "Reason 19",
    title: "Our inside joke",
    reason: `Idea: the one that makes zero sense to anyone else. Explain it for the record.`,
    sample: true,
  },
  {
    day: 20,
    kicker: "Reason 20",
    title: "How you go after things",
    reason: `Idea: something she's working toward, and why you believe she'll get there.`,
    sample: true,
  },
  {
    day: 21,
    kicker: "A promise",
    title: "I promise",
    reason: `Idea: three small, true promises. Not grand ones, the kind you can keep on an ordinary Tuesday.`,
    sample: true,
  },
  {
    day: 22,
    kicker: "Looking ahead",
    title: "What I'm excited for",
    reason: `Idea: concrete things you want to do together next. Places, meals, a lazy Sunday.`,
    sample: true,
  },
  {
    day: 23,
    kicker: "Reason 23",
    title: "Light blue",
    reason: `Idea: her favorite color. Tie it to a memory. The sky on a particular day, something she wore, why it will always make you think of her.`,
    sample: true,
  },
  {
    day: 24,
    kicker: "Reason 24",
    title: "Next time I see you",
    reason: `Idea: what the first ten minutes of being together again will look like.`,
    sample: true,
  },
  {
    day: 25,
    kicker: "Reason 25",
    title: "What I'm proud of you for",
    reason: `Idea: something from this past year, big or small.`,
    teaser: "Tomorrow: the last numbered one.",
    sample: true,
  },
  {
    day: 26,
    kicker: "Reason 26",
    title: "You, at 26",
    reason: `Idea: tonight is the last night of being 25. Say what you love about who she is right now, and one wish for the year ahead.`,
    teaser: "Then comes the big one.",
    sample: true,
  },
];


/* The birthday tile. It opens on CONFIG.birthday. If the handwritten letter
   sends her to this page, this is where she lands. */
const FINALE = {
  kicker: "The last tile",
  title: "Happy birthday",
  teaser: "The last one. Come find it on your birthday.",
  photo: { src: "media/photos/sample-1.svg", caption: "Your favorite photo of the two of you." },
  reason: `Happy 26th birthday.

If you're here, you probably found the letter. (Thank you, [sister's name], for the delivery.) I wanted to be there this morning. Since I can't, I wanted you to have something that's only yours.

Write the real thing here. A few paragraphs: what this year has meant, what you hope for hers, and one thing you're looking forward to doing when you see her.`,
  signoff: "Happy birthday, my love.",
  sample: true,
};
