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
  timezone: "Asia/Kolkata",

  // Optional secret so you can preview future dates on the LIVE site:
  //   https://you.github.io/birthdaypage/?date=2026-12-20&key=THIS_VALUE
  // Leave "" to disable (preview then only works on localhost / file://).
  previewKey: "udidit87",

  intro: "One small note a day, all the way to your birthday. Each one represents something I love about you.",

  // Tap a sticker on the desk to see a little caption. Only stickers listed here are tappable.
stickerNotes: {
  bagel: "bagels near me :)",
  icedCoffee: "an iced capp a day, keeps the doctor away",
  wand: "for our annual HP marathons",
  vinyl: "buying my first record with you <3",
  pillow: "your happy place",
  tickets: "two tickets for the two eras tour concerts",
  sourStraps: "your fav candy that I still need to try",
  pbCups: "reesees",
  bookStack: "wonder if i'll ever catch up to you",
  openBook: "my exam that you helped me through",
  tree: "to many more christmases together hehe",
  bracelet: "to becoming my best friend",
  butterfly: "to remember the olivia rodrigo concert",
  mapleLeaf: "my favorite reason to visit canada :)",
  paperPlane: "all the flights in our future",
  snowflake: "the snow at the spa and the market!",
  music: "to all the songs I will sing for you",
  blizzard: "never too cold for a sweet treat",
  sundae: "i scream, you scream, we all scream for ice cream"
},

// Letters on the friendship-bracelet sticker (up to 9)
braceletText: "26",

};


const TILES = [
  /* ---- Days 1-5: fully written examples, so you can hear the tone ---- */
  {
    // Dec 5th
    day: 1,
    kicker: "Day 1",
    title: "The first time we met",
    photo: { src: "media/photos/firstDate.jpg", caption: "the photo YOU took in Times Square" },
    reason: `What better way to start off the countdown than with the first time that we met up. I remember how nervous I was the night before trying on clothes and then even driving to Jersey to pick you up. I was overthinking how I was going to get out of the car and greet you but then you just ended up yelling "GET BACK IN THE CAR!!" at me LOL. The time flew those 2 days and I remember how much fun it was walking around NYC and just talking to you. You made me feel so comfortable and I felt like I could be myself around you. I remember how much fun it was to just be with you for the first time and I knew then that I couldn't wait to make more memories with you.`,
  },
  {
    // Dec 6th
    day: 2,
    kicker: "Day 2",
    title: "Your smile",
    photo: { src: "media/photos/smile.jpg", caption: "What I first noticed about you" },
    reason: `One of the first things I noticed about you was your smile. There's something radiant about it and it's one of my favorite things to witness. That little smirk that comes on your face when you're happy or think you said something clever is something that I love to see. Your name literally means "one with a beautiful smile" and I couldn't have picked a better name for you. I could be feeling down or having a bad day, but if I call you and you're smiling or giggling or just happy, all of that just washes away. Your smile lights up my day and I can't wait to see it every day.`,
    teaser: "Tomorrow: what I first noticed.",
  },
  {
    // Dec 7th
    day: 3,
    kicker: "Day 3",
    title: "A song that reminds me of us",
    song: {
      title: "I feel good about this",
      artist: "The Mowglis",
      apple: "https://music.apple.com/us/song/i-feel-good-about-this/1882787862",     // Share > Copy Link in Apple Music
      spotify: "https://open.spotify.com/track/7d06uajfr1DZUeKVCaE9BS?si=ab0dada395374fc4",  // Share > Copy Song Link in Spotify
      },
    reason: `This song reminds me of you, not just because of how hype and upbeat the song is. But it does embody the way I feel about you. Not just because of how we started getting to know each other in late July but also how we first talked 2 years ago and then went our separate ways. I was looking for someone that made me feel the way you did and was looking for love in the distance and the sidewalks of the cities I visited. Little did I know, that the person I was looking for was you all along. All I had to do was reach and I'm so glad that I (eventually) did haha. I don't know how we became so close so quickly but I feel so good about us two and I'm so excited to see you tomorrow. You make me so happy and I am so grateful to have you in my life. See you soon!!`,
    teaser: "Tomorrow: something you can listen to.",
  },
  {
    // Dec 8th
    day: 4,
    kicker: "Day 4",
    title: "Your obsession with coffee",
    photo: { src: "media/photos/coffee.jpg", caption: "There's nothing that coffee can't fix!" },
    reason: `Today's the day! You might not believe me but something that I love about you is your love of coffee. No matter the day, the weather, the moment, you always are down for some sort of coffee. It's insane how consistently you love it and can have it LOL. Now the real kicker is that being with you has introduced me to Iced Capps. So the reason for putting it on this day is that I can officially have one now that I'm back in Toronto with youu. Thank you for introducing me to it and I can't wait to have one with you again hahah and here's to many more in the future too :).`,
    teaser: "Tomorrow: something you love.",
  },
  {
    // Dec 9th
    day: 5,
    kicker: "Day 5",
    title: "Your support",
    reason: `I love how you support me in everything I do. Whether it's motivating me to study, sending me a good-luck text right before an exam, or calming my nerves in the days leading up to it, you always know what to say. Even in moments I don't think I need support, you're there for me like whenever I remember my baa, you're always open to hearing stories about her and my happy moments with her even though you never even met her. You make me feel heard and supported in ways I can't even explain. When I'm down, just calling you and hearing your voice helps to cheer me up and when I'm happy, you're one of the first people I want to go celebrate with. Thank you for being there for me and supporting me in everything I do and experience in life. I know how much it means to me and I want to be that for you too because I will always be in your corner, whether you're feeling down, happy, angry, frustrated, or anything else.`,
    teaser: "Tomorrow: something that means a lot to me.",
  },

  /* ---- Days 6-26: prompts. Overwrite each `reason`; keep, change or drop the idea. ---- */
  {
    // Dec 10th
    day: 6,
    kicker: "Day 6",
    title: "Spending time with you",
    photo: { src: "media/photos/spendingTime.jpg", caption: "Our first time eating dinner together at 'home' hehe" },
    reason: `Today's the day we're planning on going around your city and exploring, and it's something I look forward to every time we see each other. I love spending time with you and doing things together, no matter what it is. Whether we're relaxing at a spa, watching a movie, eating dinner, playing games, or having deep conversations after being completely silly together, I always love being with you.

What I love even more, though, is how much I enjoy doing nothing with you. Anyone can have fun doing activities together, but it takes a real bond and a different level of comfort to enjoy just doing nothing with someone. Even when we're on a seven-hour FaceTime, sitting in silence doing our own things, or just staying on call while running errands or while you're downstairs with your parents, simply being around you makes me feel calmer. Spending time with you, whether in person or over the phone, is always the highlight of my day, and just enjoying your presence like that means everything to me.`,
    teaser: "Tomorrow: something I always enjoy.",
  },
  {
    // Dec 11th
    day: 7,
    kicker: "Day 7",
    title: "Movie Nights!",
    photo: { src: "media/photos/movie.jpg", caption: "that specific scene in Obsession LOL" },
    reason: `Lights, camera, action! Forgive me for the cringy opening, LOL, but one of my favorite things about you is how much you love watching shows and movies. I know being long distance comes with its own issues when we're trying to watch things together over Discord, Zoom, or whatever else we've tested out. Still, movies and TV shows are such a large part of my life, and I promise we'll figure something out one day where we don't get annoyed by the audio hahaha. Whether it's a horror movie, a sitcom, a rom-com, reality TV, or even Dance Moms, just like life, I want to go through all of it with you <3.

I already look forward to the future when we aren't long distance anymore, and we can just get cozy on our couch after work to watch TV together. That simple idea makes me so happy, and there's truly no one else I'd rather do that with. That's why I'm super excited to spend all day today doing just that as we finish up our Harry Potter marathon! Finding you and getting to share even these small, everyday moments has made me immensely happy, and I'm so grateful I get to do it with you today and hopefully infinitely more times in the future.`,
    teaser: "Tomorrow: grab the popcorn.",
  },

  // HEEEEERRRRREEEEEE

    {
    // Dec 12th
    day: 8,
    kicker: "Day 8",
    title: "Your friends",
    photo: { src: "media/photos/yourPeople.jpg", caption: "from the very first debrief!" },
    reason: `We learn in satsang the concept of "sang evo rang," and honestly, it's true. Each and every one of us picks up quirks and characteristics from the people we spend the most time with. You have so many people in your life that you care for and enjoy time with, but your chosen family is truly your friends (and ofc one day your soulmate).

One of the things I love about you is your friends. The amount of support, care, and concern y'all have for each other is a beautiful thing to see. Since meeting them for the first time after NAAM and playing cards, I knew they were such great people and that you all have such a close bond. I've loved getting to know each and every one of them the couple of times I've hung out with them! Whether it's something as simple as getting coffee downtown, standing in Shruti's doorway, or a game night that goes far into the night, it's always a good time, and I know they care so deeply about you and you about them.

What I love most is that "sang evo rang" goes both ways, and I see you embody so many of their qualities. I see Shruti's consideration in how she makes sure I'm in the loop and is always looking my way to see how I react to things. I see Neer's humor and ability to relate to me, whether it's talking about work or NYC or just laughing along at the same jokes, and her way of being there for you whenever you need it despite usually living so far away. I see Zeel's passion for life and love of telling stories (especially about Ricky LOL). I see Sonali's care and love for you as your first boyfriend haha. I see Esha's lightheartedness and desire to make everyone feel welcome, especially when she went around the table and hugged every single person at North of Brooklyn.

Every single one of your friends has such positive qualities that are reflected in you, and they also show me how genuine and good you all are. You come from a friend group full of love, and I couldn't be happier to witness you in it and be part of all the fun to come with them in the future.`,
    teaser: "Tomorrow: your chosen family.",
  },
   {
    // Dec 13th
    day: 9,
    kicker: "Day 9",
    title: "Our virtual date",
    photo: { src: "media/photos/virtualDate.jpg", caption: "from our candlelit dinner <3" },
    reason: `I flew back yesterday and we are officially long distance again, which is never fun :(. So I wanted to use today's note to remind you of the good parts of the distance, starting with one of our first "proper" virtual dates.

Well, "proper" might be a long stretch considering how we were both dressed and what we were eating LOL. It wasn't long or fancy or even really planned out. I did dim the lights and lit a candle though to set the mood, and you immediately called me out for being "so extra." But honestly, that's exactly why I love that night. And it was extra special because it was the night after you officially agreed to be my girlfriend (after much deliberation ofc :)).

Long distance is hard, but honestly it's made us so much closer. Since we couldn't just hang out all the time, all we really had was talking, and I feel like I got to know the real you so fast because of it. We can literally be on call for hours and I never get bored and would always wanna stay on call longer (just check our call logs and sleep schedules). Whether you're telling me about something crazy that happened or just cooking, getting ready, or running random errands, I love being there for all of it. Even the boring stuff, because it's your boring stuff hehe.

So yeah, the distance sucks sometimes, but I wouldn't ever want to trade what it gave us <3 and just know that one day the distance will disappear.

I love you.`,
    teaser: "Tomorrow: our fanciest FaceTime.",
  },
  {
    // Dec 14th
    day: 10,
    kicker: "Day 10",
    title: "Your sass and light-hearted nature",
    reason: `One thing I love about you is how sassy you are, and with that sass comes the light-heartedness you bring to everything. I will never ever get tired of the countless eye rolls I get from you. From the first time we talked two years ago to every day pretty much since August, I love the banter we've always had and how we can joke and laugh with each other, and sometimes even at each other.

Sometimes I make things bigger than they need to be and put so much weight on stuff, but you make it all feel so light, like I don't need to worry. Whether it was something like our first hug or first kiss, or something bigger like when something serious is going down at work or something emotionally taxing in my seva, you have a way of laughing things off or breaking them down until they feel pretty simple. The complex things become simpler with you, and that's one of the things I love about you.

So never stop being sassy, because not only do you put me in my place LOL, but you also lift me up when I need it and give me confidence with your calm approach to things. Keep being you, because I wouldn't change it for the world. <3`,
    teaser: "Tomorrow: cue the eye roll.",
  },
  {
    // Dec 15th
    day: 11,
    kicker: "Day 11",
    title: "Safe travels!",
    photo: { src: "media/photos/flight.jpg", caption: "a view I'll be seeing a lot more of :)" },
    reason: `You're traveling to India today!! I hope you and your family have a safe flight, and I'm so excited for you to enjoy all the weddings and the FOOD. And ofc to finally see your mom after how long it's been without her!

Traveling is such a big part of my life, and there's no one I'd rather do it with than you. I know you always joke about how I've been to so many places, but trust me, I'd go back to every single one of them with you, because it's never just about the destination, it's about who you're with. And yes, that includes Hawaii. I know I technically already went in June (before we started talking, so it doesn't count LOL), but it's 100% somewhere we'll go together one day, and it'll be a completely different and amazing trip with you there with me :). And I know I get a little crazy with the travel plans I concoct HAHA, but one day they're gonna stick and we're gonna go on so many amazing adventures together. I'm already so happy that we're booking flights and making plans to travel together.

I know calling will be hard over the next couple weeks, but hey, what's another couple flights and time zones added to the distance. I'll be here and ready to talk whenever you have time, and hopefully we can text throughout the day and still call every day, even if it's just for a min :)

Send me all the pictures of you, the weddings and the food so I can enjoy it all vicariously through youu. And text me your flight itinerary pls, when you get to the airport, when you land and all the fun stuff in between. Until we get to travel together, that's how I get to be by your side.

Safe travels, I love you <3`,
    teaser: "Tomorrow: safe travels!",
  },
  {
    // Dec 16th
    day: 12,
    kicker: "Day 12",
    title: "All of Me",
    song: {
    title: "All of Me",
    artist: "John Legend",
    apple: "https://music.apple.com/us/song/all-of-me/679189204",     // Share > Copy Link in Apple Music
    spotify: "https://open.spotify.com/track/3U4isOIWM3VvDubwSI3y7a?si=97cea491fd9441d5",  // Share > Copy Song Link in Spotify
    },
    reason: `There are so many reasons to like or even love someone, but I think one of the most important parts of a lasting relationship is loving someone despite their flaws. No one is truly perfect, but they can be perfect for you. And loving someone is a choice you make every single day, again and again, through all the ups and downs and obstacles life throws our way. I choose to love you, and I know you choose to love me.

I have plenty of flaws, like my food issues, and you have never once made me feel bad about them. Instead, you're curious about the foods I avoid, you check in on how I'm feeling, and you encourage me to eat more. You've even helped me actually do it. It's something I've struggled with for so long, and having that glimmer of hope when I ate the burger, or enjoyed the mushroom gravy on the poutine, or even something as small as the sour cream on the fries at the mall, means more than you know. It might seem like nothing to you, but you encouraging me through those moments and being right there with me means the absolute world to me, and I appreciate you so much for accepting those "flaws."

The same goes for things like my hair and my weight. You encourage me to take the steps to work on them, not because you'd love me any less if I didn't, but because you know they're things I want to work on for myself. I hope I can support you in your goals the same way you lift me up, because I'm so grateful for how accepting you are of ALL OF ME (even with all my curves and all my edges #fockerinlaw) hehe.`,
    teaser: "Tomorrow: something I appreciate about you.",
  },
    {
    // Dec 17th
    day: 13,
    kicker: "Day 13",
    title: "Juli",
    photo: { src: "media/photos/sister.jpg", caption: "thank god we escaped in time phew" },
    reason: `I feel like I've made it immensely clear how close I am to my sister Shreya and Jijaji Vishal, and family is such an important part of my life, just like I know it is in yours. Pretty early on, we talked about what we looked for in someone, and one thing that came up was being family-oriented. We both needed the other to get along with our siblings and parents, or else we were kinda donezo haha.

Something I know is a little silly (and obviously not a dealbreaker) is that I always wanted my partner to have a younger sibling. I grew up as pretty much the youngest on both sides of my family, always seen as the littlest one, so I always wanted to know what it felt like to have a younger sibling of my own. Vishal and I have actually talked about this. He was in the same boat as the youngest of 5, and he got his younger sibling in me. I'm so happy that I get to have one in Juhi.

From our very first interaction, when she came barging into the room, showed me her nails, asked if I liked them and then criticized my creativity, I knew she was funny, creative, and not afraid to make herself known. Then came the burgundy purse with the straps that were a TINYY bit too big, and her not being able to believe "the audacity that MEN have" to criticize a purse she liked. That told me she wasn't afraid to dish the jabs right back. Then she started grabbing the phone from you to quiz me on your go-to sweet treat, or to call you out for how you reacted to certain gifts I got you, and that showed me how much she cares about you and wants what's best for you. It also showed me I'm obviously not in the clear yet and have a lot of work cut out for me, but there's no one better than Juhi to be guarding the door and making sure whoever ends up with you is vetted and trusted haha.

I really admire the relationship you two have: how you can openly talk, argue, grab food for each other, and just be sisters. Especially the day she kept saying "jungli" on that call and your mom kept yelling at her for it LOL. As a younger sibling myself, I know that doesn't come from nowhere. We're largely shaped by our older siblings, and I don't think Juhi would be who she is today without you as her amazing older sister. I'm sure she'd say the same.

Thank you for opening up your world to me and letting me spend time with not only Juhi but also my boy Abhi (especially when we made the same joke at the exact same time LOL). She means the world to you, and I know you mean the world to her too. I hope I get to grow even closer to you both and one day get to call her my own younger sister (despite already having a sister of my own, yea yea yea).

Also, apologies for getting her number behind your back (and for you finding out LOL), but it was for these letters, so I'm also not sorry. I'll tell you the whole story after your birthday, I promise :).`,
    teaser: "Tomorrow: someone who knew you first.",
  },
  {
    // Dec 18th
    day: 14,
    kicker: "Day 14",
    title: "Your resilience",
    reason: `One of the things I admire about you most is your resilience. There was a motivational video I used to love watching when I was younger, and one line from it has always stuck with me: "It doesn't matter how hard you get hit, it matters how hard you can get hit and keep moving forward."

I just wanted to write a little about the strength and composure I've seen in you through the obstacles in your life, like family stuff, health stuff, and most recently the job stuff. I know you were in a rough spot when it first happened, and the emotions behind it aren't linear. But I want you to know I'm so impressed with how diligent you are in applying, how much you try, and how much effort you put into working toward it. When you get knocked down, you find some way to keep going, and I'm so proud of you.

Even without having everything figured out on your end, you never let it stop you from being happy for others and being there for people when they need you, and that's such a valuable trait. And it's not just your own hardships. You pick me up too whenever I'm down about work or stressed about exam prep. I'm right here by your side through this and any other obstacles that come our way.

I admire your resilience so much, and with you in my life, I'm positive we can overcome anything that comes our way. I'm so excited to see what life has in store for us.`,
    teaser: "Tomorrow: something I admire about you.",
  },
{
    // Dec 19th
    day: 15,
    kicker: "Day 15",
    title: "I love you <3",
    photo: { src: "media/photos/obsessed.jpg", caption: "love being with you, no matter what we're doing :)" },
    song: {
      title: "Guess I'm in Love",
      artist: "Clinton Kane",
      apple: "https://music.apple.com/us/song/i-guess-im-in-love/1576261617",
      spotify: "https://open.spotify.com/track/1is8gU4RVcN4J8xItxWoOY?si=6d71d97be6cc43e1",
    },
    reason: `Okay so the song on Day 3 was the song about how I felt when we first started talking, this one is for where we are now :). You can play it while you read this if you'd likee.

So the song literally starts with the words "Oh I'm obsessed" and I'm not even gonna let you ask it this time... yes, I'm obsessed with you. Doesn't matter how many times you ask me "oh so you're obsessed with me?" because the answer is always gonna be yes LOL.

There's a part where he talks about her loving the things he hates about himself and that makes me think of you because that's exactly what you do. You know all the stuff I struggle with and you've never once made me feel bad about it, you just love me through all of it and I didn't really think I'd find that with someone.

He also talks about overthinking the little things in his head and her helping him catch his breath and I appreciate the reassurance you give me and how you're always open to talking about my feelings. You know how much I overthink things and make it way bigger than it needs to be, and somehow you always know how to calm me down and make it feel so much lighter.

And the chorus about getting nervous looking into her eyes and the butterflies is how I feel every single time I'm about to see you. Like the days leading up to seeing you I'm just so excited and counting down and then I see you and it's butterflies all over again. Not the bad nervous don't worry haha, the "I just can't wait to be with you" nervous.

He says it's more than anything he's ever felt before and honestly same. I've never felt this way about anyone and I don't think it's anywhere close to slowing down. I'm so excited to keep loving you and finding even more things to love about you for the rest of our lives :)

So yes, "I found the one I love" <3`,
    teaser: "Tomorrow: headphones recommended.",
  },
  {
    // Dec 20th
    day: 16,
    kicker: "Day 16",
    title: "Seva & satsang",
    photo: { src: "media/photos/sevaAndSatsang.jpg", caption: "probably glad the paint came off LOL" },
    reason: `Satsang is such a cornerstone of both of our lives, and it's honestly so nice knowing we're in the same boat when it comes to it. We do similar seva, and I really appreciate how we're able to help each other out when we're going through the rough points in it. Having someone who just gets it without me having to explain everything does mean a lot.

One thing that I'll always remember is that before we met up for the first time, you took it upon yourself to go do site seva. Just the fact that you wanted to do that, for an entire week, shows how big of a role seva and satsang play in your life. And I honestly admire how well you handle all of your seva too. You juggle so many different hats and somehow stay so cool, calm and collected through all of it, and I really give you props for that. It's something I genuinely do respect about you and hope to learn from.

It also makes me so happy knowing that the morals and values we were raised with are present in both of us and in both of our families. Both our families being so involved in mandir is something I really love about our connection too. I know we both still have a lot to work on, but I'm so excited to keep growing together, not just in life but in our satsang too.

And ofc I'm so excited to do arti with your dad one day and keep him company LOL, no matter how slow he sings. Don't worry, I won't leave him all alone and hopefully get some brownie points in that department hehe.

I see satsang flowing through so many of my friends' relationships and family, and I'm so excited to get to experience that with you. I love that we were able to find each other, even if Prit thinks we got the "premium version" of FERA since we were both RCTLs LOL.`,
    teaser: "Tomorrow: keep the main thing the main thing.",
  },
  {
    // Dec 21st
    day: 17,
    kicker: "Day 17",
    title: "Your competitiveness",
    photo: { src: "media/photos/competitiveness.jpg", caption: "teamwork makes the dream work" },
    reason: `Another thing I love about you is how competitive you can be. From the very first time we met up, you were in it to win it at the Spy Museum in NYC, and I loved competing with you off the rip. It kept things exciting and lighthearted, and it made me realize things would never get boring with you, because no matter what we're doing, you're gonna give it your all.

And it's not even just physical games. It's board games at the cafe we went to, or game night with your friends. I love how competitive you and your friends get, it makes those nights so much more fun. I'm glad I was able to gain some brownie points with them with how I played hehe and I'm very excited for more game nights in the future. Even the GamePigeon games we play, where you wipe the floor with me in every single word-based game LOL. The little frustration whenever you lose and the gloating whenever you win is honestly something I enjoy hahah. I'm sorry for beating you so much at Connect 4 though (can't help myself there :) hehe).

I appreciate getting to spend time together and compete with you, because I think a little healthy competition is always a good thing (gotta stay on my toes), and I love that you always give me a run for my money hahah. Here's to many more games (and losses for you) for the rest of our lives.

P.S. It doesn't matter how many times you beat me btw, because we all know I already won by having you in my life <3`,
    teaser: "Tomorrow: ready... set... go!",
  },
  {
    // Dec 22nd
    day: 18,
    kicker: "Day 18",
    title: "Your happy place",
    photo: { src: "media/photos/sleep.jpg", caption: "my favorite thing to sleep to and wake up to :)" },
    reason: `I love how your happiest place is under your blanket in your bed, all cozied up. It shows that the simplest things in life make you just as happy as the bigger things.

There are days when you're running around ALL day doing a whole bunch, but once you finally get into bed for the night after changing, you get this cute little smile that creeps across your face, and I love it so much. It's honestly one of my favorite things to witness.

Obviously right now we're long distance and I only get to see it over call, but I get so excited to see it in person too, when we're cuddled up and you're just smiling at me. I cannot wait until the distance is over one day and I get to wake up to that amazing smile every single day <3`,
    teaser: "Tomorrow: best read lying down.",
  },
  {
    // Dec 23rd
    day: 19,
    kicker: "Day 19",
    title: "How thoughtful you are",
    reason: `I love how thoughtful you are, especially when it comes to noticing the little changes in my emotions and feelings. When something excites me, like when the Sixers do well or something happens at work, you immediately tune in and listen to everything I have to say. And on the other side of things, when something gets me down, like when that one movie reminded me of my Baa and I started tearing up, or when I get overwhelmed, you notice the change in my tone or my face right away and ask me about it, or you're just there to listen and be there for me.

I also appreciate you planning activities for us that I'd like and asking me what I want to do when we meet up. And I know I told you I wanna eat where you wanna eat (which is still true), but I do want to acknowledge that you adjusting to my needs food-wise is so thoughtful too, and I really appreciate it.

Obviously everyone wants to be loved the way they need right away, but it's always a hard ask for someone to just know what you need without you saying it. So I also really appreciate you listening when I tell you I need reassurance or need something from you. Going out of your way to make me feel loved in that way is thoughtful in itself. I hope I can do that for you too, and love you in the way you deserve and more <3`,
    teaser: "Tomorrow: it's the thought that counts",
  },
  {
    // Dec 24th
    day: 20,
    kicker: "Day 20",
    title: "How you make me feel",
    photo: { src: "media/photos/makeMeFeel.jpg", caption: "you deserve all the flowers in the world <3" },
    reason: `Okay so this is probably not fully encompassing all of my feelings because how do you put into exact words how someone as amazing as you makes me feel haha. But I'm gonna try.

You make me feel comfortable. From that very first trip to New York I felt like I could just be myself around you, and that feeling has never gone away. I don't have to put on a show or be anything other than me, and I didn't realize how rare that was until I found it with you. You love me for who I am and I appreciate that.

You make me feel calm. You know how much I overthink at times and make things way bigger in my head than they need to be, and somehow you're always the one who makes it all feel lighter whenever I bring it up to you. Even just hearing your voice or seeing your smile on call after a long day makes everything disappear.

You make me feel seen. You notice when something's off before I even say it, you remember the little things from all of my yapping sessions LOL, and you love me through the stuff I'm insecure about instead of making me feel bad for it. I appreciate you for noticing me even when I might not have the courage to say things or am hard on myself.

You make me feel happy. Like genuinely happy. A bad day can literally disappear the second I see you smiling or giggling on FaceTime, and the days leading up to seeing you in person are some of my favorite days because I know what's waiting for me on the other side of that flight.

And honestly, overall, you make me feel like the best version of myself. I like who I am when I'm around you. You push me, you believe in me, and you make me want to be better, not because you expect it but because you deserve it :).

So yeah, I still don't think I did it justice describing how you make me feel, but I hope you know that every single day, you make me feel so loved. And I hope I can make you feel the same <3.`,
    teaser: "Tomorrow: the hardest to put into words.",
  },
  {
    // Dec 25th
    day: 21,
    kicker: "Day 21",
    title: "Merry Christmas!",
    photo: { src: "media/photos/christmas.jpg", caption: "our first christmas :)" },
    reason: `Merry Christmas Suli!! This year is technically our first Christmas as a couple, even though we're on opposite sides of the world :(. One thing I love is how much we both love Christmas time and the holidays. Obviously there's loads to celebrate this time of year, like Christmas ofc, Hanukkah, Kwanzaa... oh yea, and ofc your birthday!! Officially 6 days away, and I can't believe you've already gotten through so many of your letters.

I want to dedicate this letter to all the future Christmases we'll get to spend together hehe. I truly loved going to the Christmas market, seeing the tree lighting, and having hot chocolate with you on our first trip. I even loved ice skating (glad I only fell once LOL) and doing all the other winter activities with you on my second visit.

I know we've had a couple convos about where we'd spend future Christmases, and I'm sure we'll come to an agreement, but what matters most is that we're together and get to spend it with either family ◡̈. I love spending the holidays cozied up watching Christmas movies with hot chocolate while it's snowing outside, and I'm so excited to make those memories with you.

But for now, I hope the heat in India isn't bumming you out too much, and I hope you're getting excited to celebrate your birthday in just 6 days!!! I love youu <3`,
    teaser: "Tomorrow: HO HO HO...",
  },
  {
    // Dec 26th
    day: 22,
    kicker: "Day 22",
    title: "Your love of reading",
    reason: `I absolutely admire how much you love reading. I remember when you first told me the crazy number of books you've read, and I'm still astonished every time you say "oh I've read that one" to like every single book haha.

I used to love reading when I was younger, and I know I've lost touch with it because of the sheer amount of other stuff I'm studying, but I hope to get back into it and be able to share that part of your life with you. Or at the very least, get to witness your love of books firsthand. I believe loving someone isn't just about being able to see the world through their eyes, it's about wanting to, and that's exactly what I want to do with you.

I remember how excited you got in the bookstores we went to in NYC and Toronto, writing down the names of the books that caught your eye and telling me all about the ones you'd already read. I know I'll never catch up to you, but I can for sure try :). Plus I'm definitely gonna need to read a lot more if I ever want a chance at beating you in any of those word games haha.

P.S. I know we're only in the first chapter of our relationship and our lives together, but every day I'm excited to turn the page and see what's in store for us next hehe <3`,
    teaser: "Tomorrow: page 22 of 26.",
  },
  {
    // Dec 27th
    day: 23,
    kicker: "Day 23",
    title: "What I'm excited for",
    photo: { src: "media/photos/mirrorPic.jpg", caption: "if I ever found the Mirror of Erised, this is what it would show me <3" },
    reason: `Okay so I know I talk about the future a lot (sorry not sorry LOL) but there's just so much I'm excited for with you.

The little things: grabbing wayyy more Iced Capps together. Making breakfast together, sleeping in, and having more full lazy days where we don't do anything at all. Cuddling up and watching movies, and having a proper Harry Potter marathon where I'm not working through half of it haha. More game nights and hangouts with your friends. And honestly just seeing what our normal evenings and weekends look like when they're ours.

The big things: exploring different cities, countries, and pretty much the whole world with you (including your dream destination of Hawaii :)). Trips with my friends where you're right there with us, like when we go to Portland! Going to weddings together (and yes, that includes dancing together hehe). Continuing to try new foods and working through that part of me with you by my side, because I know I can do it with you. Celebrating with you when that job offer finally comes in, and you celebrating with me when I'm finally done with these exams.

The family things: spending more time with Juhi and Abhi, and with Shreya and Vishal. Seeing what it's like to help your mom in the kitchen, and doing arti with your dad (no matter the pace haha). Having you decorate the Christmas tree with my family one day, and declutter the house with my parents LOL. Just seeing what the fun times and everyday life are like with each other's families, and ideally getting to see both of our families become one big family one day :).

But more than any one thing, I'm just excited to see what life with you is like. The day the distance is finally gone and I get to come home to you. The good days and the hard days, the ups and the downs, I want to enjoy all of it with you. I don't know exactly what every part of our future looks like yet, but I know I want all of it with you.

I love you <3`,
    teaser: "Tomorrow: spoilers for our future.",
  },
  {
    // Dec 28th
    day: 24,
    kicker: "Day 24",
    title: "You make me braver",
    photo: { src: "media/photos/braver.jpg", caption: "so brave of us to be in the dangerous reef at ripley's!" },
    reason: `One thing I don't think I've told you enough is that I love that you make me braver. Not in a big dramatic way, but in all the little ways that actually matter.

Like with my exams. I've ofc been through a bunch of them before I met you, but it's different having you in my corner now. On the days I'm not feeling as prepared or as confident, you're the one reminding me that I can do it, and somehow I end up a lot less scared of failing than I used to be.

Or with food. You push me to step out of my comfort zone in a way no one else really has, and for the first time I actually feel like I can do it, because I'd be doing it with you.

You also push me to take the steps in my life that I keep putting off. Like writing the letter to Bapa about moving out. I know I haven't done it yet, but you keep encouraging me to, and I know I'm working on it. Same with my hair loss stuff. I know I'm still delaying it a bit LOL, but you keep nudging me in the right direction, and I appreciate that so much.

I read a quote once that said "focus on not just finding the perfect partner, but becoming the perfect partner," and you make me want to do exactly that. I want to be a better person, for myself but also for you. We both have things we're working on, but I love that we can have so much fun together and still encourage each other to grow.

And honestly, that's what makes me so confident about us. Life is for sure gonna throw a ton of curveballs our way, but working together as a team makes me feel like we can face anything head on. As long as we keep supporting each other when we need it and pushing each other out of our comfort zones, I know we'll get through it and grow together.

I'm so grateful to have you, not just as my partner, but as someone who cheers me on in my wins and picks me up in my losses. Thank you for making me braver <3`,
    teaser: "Tomorrow: what you make me want to do.",
  },
  {
    // Dec 29th
    day: 25,
    kicker: "Day 25",
    title: "My promises to you",
    photo: { src: "media/photos/promise.jpg", caption: "promise to get more photo booth pics in the future too hehe" },
    reason: `Okay so we're almost at the end of the countdown, and I wanted to write down a few promises to you. Nothing crazy, just some promises I know I can keep and want to do for you and with you, on our best days, our worst days, and everything in between.

I promise to always make time for you. Even when life gets busy with work and exams and whatever else life throws at us, I'll find a way to call, text, and ofc visit.

I promise to keep being "so extra" with you. More candles, more random surprises, more little things just because I want to see you happy and laughing LOL.

I promise to keep stepping out of my comfort zone, with food and everything else, and to keep working on myself, not just for me but for us.

I promise to listen. Whether it's something exciting or something that's weighing on you, I want to hear about all of it, and I'll never make you feel like you have to go through anything alone.

I promise to be your biggest cheerleader. For your job search, for your seva, for every goal you set, I'll be right there celebrating every win with you and picking you up on the hard days.

I promise to always show up for your family in the future the same way you'll show up for mine. I've loved getting to know Juhi, even though it's only been a couple of times (and ofc I'm still waiting on her full approval one day :)), and I can't wait to eventually meet your parents and show them how much you mean to me too.

And I promise that even when we disagree or things get hard, I'll always choose you. Every single day, again and again.

These are just a few, and I'll keep adding to the list for the rest of our lives. Pinky promise, I love you <3`,
    teaser: "Tomorrow: pinky promise.",
  },
  {
    // Dec 30th
    day: 26,
    kicker: "Day 26",
    title: "The last day of 25",
    photo: { src: "media/photos/suli.jpg", caption: "my favorite person <3" },
    reason: `Well... this is itt. The 26th note, and the last one until your birthday tomorrow! It's also your last day of being 25!! Now you'll officially be able to say you're in your mid-to-late 20s like the rest of us :) sorryyy

But in all seriousness, 25 was a pretty big year for you, even though I was only part of half of it. You had some really hard moments this year: losing your job, supporting your cousin through her struggles, and even supporting your sister when she officially told your mom about Abhi.

But it also came with some amazing moments, like getting to go to India and do darshan of Bapa, and even celebrating Shruti's and Zeel's weddings! And even though losing your job was hard, it gave you the time to go do site seva, make the most of the time Maharaj and Swami gave you, and rest and spend more time with your friends and family. Some moments were probably more surprising too (like someone sliding back into your life after two years hehe). But through all the ups and downs, you stayed you and you kept going. You kept showing up for the people you love, and you kept finding things to smile about even when things weren't easy. I'm so proud of you, and you should be too :)

Selfishly though, this year will go down in history for me, because it's the year I got to find you again and grow closer to you. Out of everything that happened to me this year, you're my favorite part by far, not just because of who you are, but because of what you mean to me. You stood by me at my lowest moments and my highest, no matter what was going on in your own life. You made the time to meet up with me, you said yes to being my girlfriend, and you gave me a reason to visit Canada more (and even try Iced Capps hehe).

For 26, I hope you get everything you've been working so hard for and more. I hope you get to celebrate all the wins you deserve, and I hope we get to close the distance a little more and keep growing through life together. I hope I get to be by your side through it all, because after all, it's your world and we're all just living in it <3. I hope you laugh a lot (at my jokes), smile even more (at my silliness), travel a lot (with me :)), sleep in a lot (can't forget your happy place), and ofc keep being exactly who you are.

So enjoy your last day of being 25! Tomorrow's a big day. I love you so much <3`,
    teaser: "Tomorrow: last day of 25",
  },
];

/* The birthday tile. It opens on CONFIG.birthday.*/
// Placeholder shown at midnight, until you're on call with her.
var FINALE = {
  kicker: "The last note, for now",
  title: "Not yet!",
  reason: `Happy Birthday Suli!! I know it's past midnight, but you're not allowed to see the letter yet until you're on call with me like you promised (sorry not sorry <3)`,
  teaser: "Tomorrow: the big day!",
};

// ===== THE REAL LETTER =====
// To show it: delete the "/*" line right below this one AND the "*/" line right after the letter.
// Then change ?v=53 to ?v=54 in index.html (4 places) and push.
/*
var FINALE = {
  kicker: "The last note, for now",
  title: "Happy 26th birthday!",
  photo: { src: "media/photos/birthday.jpg", caption: "the night I asked you to be mine - thank god you said yes haha <3" },
  acrostic: true,
  reason: `It's finally your birthday!! Happy 26th Birthday, Suli!! 26 notes for 26 days and now we're at the very last one. I honestly can't believe we made it here (and I'm so glad you didn't manage to sneak into any of them early, even after changing the date on your phone LOL nice try tho).

Looking back at everything I've written this month, I realized every single note was really just a different way of saying the same thing. Your smile, your sass and the countless eye rolls, your resilience, your thoughtfulness, your competitiveness, your love of books. How you support me, how you accept ALL of me, how you make me braver, and how you make me feel so comfortable and calm and seen. 26 reasons to tell you how much you mean to me and what I love about you, and trust me, I could've kept going hehe.

Only a few months ago I was nervously driving to Jersey, overthinking how I was even gonna say hi to you and whether I should get out of the car and hug you haha. Since then there's been candlelit FaceTimes, Iced Capps, ice skating, game nights, seven-hour calls and a couple flights and rental car upgrades :). And somewhere in all of that, you went from the girl I couldn't stop talking to, to my favorite person to wake up to and the last person I talk to before bed.

Very few people get to find someone who feels like home, and I still can't believe I get to have that with you. Long distance, flights, time zones (while in India) and all, being with you just feels easy, even with all the hard parts. It just feels right.

Even though I can't be there with you today (which honestly sucks :( ), I hope you feel how loved you are. By your family, by Juhi, by your friends, and ofc by me, all the way from the other side of the world. I'm counting down the days until I can celebrate with you properly, in person, right next to you.

You deserve your best year yet. I hope 26 is full of wins, crazy adventures, lazy mornings, and sooo much laughter (mostly at my jokes hehe). And whatever this year brings, the good days and the hard ones, I'll be right there in your corner through all of it.

Our story is only on its first chapter, but it's already my favorite one. I can't wait to keep turning the pages with you, year after year and birthday after birthday.

Until I get to see you again, I'll be counting down the days, just like you counted down these notes and were sooo eager to get to the next one LOL. I love you so much, Suli <3 Now make a wish and blow out your candles :)`,
  hint: "One more surprise... I wrote you something before I could even say those three words out loud. It's been closer to you than you think... check the pocket of your small Coach purse :)",
  teaser: "Tomorrow: the big day!",
};
*/

// /* The birthday tile. It opens on CONFIG.birthday.*/
// const FINALE = {
//   kicker: "The last tile",
//   title: "Happy birthday",
//   teaser: "",
//   photo: { src: "media/photos/sample-1.svg", caption: "Your favorite photo of the two of you." },
//   reason: ``,
//   signoff: "",
//   sample: true,
// };
