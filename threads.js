// What makes the demo partner follow a conversation instead of answering one line at a time.
// Each story opens with a line, and knows what to say back to a laugh, a "why?", a yes, a no, an "aww" or anything else.
// {me} is your name, :name: is one of Kabu's emojis (see kabus.js), || sends two messages.
const STORIES = [
  { by: "m", say: "A child just called me aunty. I’m 23. I’m not okay",
    lol: ["Don’t laugh!! I have skincare products older than that child :sulk:", "Laugh all you want, UNCLE :eyeroll:"], why: ["Because I was holding a steel tiffin box. That’s all it took. One tiffin"], aww: ["Thank you. At least you still see me as a young maiden"], yes: ["YES? You AGREE with the child?? :angry:"], no: ["Exactly! Tell that to the child"], any: ["I gave the kid my seat and everything. Betrayal", "I went home and looked up “youthful hairstyles”"],
    then: { say: "Okay serious question. Do I look like an aunty", yes: ["I’m blocking you for exactly nine minutes :angry:"], no: ["Correct answer. You may live :kiss:"], lol: ["That’s not an answer, {me}. That’s a cry for help"], any: ["I noticed how you avoided the question :think:"] } },
  { by: "w", say: "A child just called me uncle. I’m 24. I’m not okay",
    lol: ["Don’t laugh!! I still get asked for ID at movies :sulk:", "Laugh all you want, AUNTY :eyeroll:"], why: ["I said “back in my day” as a JOKE. The kid took it seriously"], aww: ["Thank you. I need to lie down with my youth"], yes: ["YES? You AGREE with the child?? :angry:"], no: ["Exactly! Tell that to the child"], any: ["He asked me to open his water bottle. “Uncle, please.” I opened it. I died", "I went home and did ONE push-up out of spite"],
    then: { say: "Okay serious question. Do I look like an uncle", yes: ["Wow. I’m telling my knees you said that :cry:"], no: ["Correct answer. You may live :kiss:"], lol: ["That’s not an answer, {me}. That’s a cry for help"], any: ["I noticed how you avoided the question :think:"] } },
  { by: "o", say: "A child looked at me for a full minute and said “are you a teacher”. I’m 23",
    lol: ["I was CARRYING ONE BOOK :sulk:", "Stop laughing and submit your homework :think:"], why: ["One tote bag and glasses on my head. I’ve become a character"], aww: ["Thank you. I gave the child full marks for observation"], any: ["I said yes. I panicked. Now I have to come back tomorrow"],
    then: { say: "Would I be a nice teacher though", yes: ["Good. You’re class monitor. Report to me :wink:"], no: ["Detention. Bring snacks"], any: ["No talking at the back, {me}"] } },
  { say: "I just saw someone with your exact walk and nearly said hi to a stranger",
    lol: ["I had my hand up and EVERYTHING. I pretended to fix my hair :facepalm:"], why: ["Same slouch. Same speed. Same “I’ve forgotten why I left the house” energy"], aww: ["My heart did a whole jump and then sat back down :shy:"], any: ["They walked like you but they didn’t trip. That’s how I knew"], yes: ["See, you know exactly how you walk"], no: ["You have a walk. Everyone who loves you can spot it from a bus"],
    then: { say: "I miss you in stupid places. Like footpaths", aww: ["Don’t be sweet, I’m in public :shy:"], lol: ["You laugh but I got emotional near a juice stall"], any: ["Come fast, I’m running out of strangers to wave at :hug:"] } },
  { say: "Quick question. If I was a vegetable, would you still love me?",
    yes: ["Good. I’d be a potato. Low effort, goes with everything :cool:"], no: ["WOW. Not even if I was a cute potato? :cry:"], lol: ["This is SERIOUS. I’ve been thinking about it since the bus"], why: ["I saw a very lonely brinjal at the shop and it made me think"], food: ["You’d COOK me?? :shock:"], any: ["I’ll take that as a yes, but only on weekends"],
    then: { say: "And which vegetable would you be. Think carefully, I’m judging", food: ["Of course you would. Of COURSE. I’ve never been so sure of anything :laugh:"], any: ["Interesting. I’d have said ladyfinger. Don’t ask why", "I’m telling my mom this. She’ll agree"] } },
  { say: "I had a whole argument with you in my head just now. You were very rude",
    lol: ["I WON, by the way. You cried a little :cool:"], why: ["You ate the last momo and said “it was looking at me”"], sorry: ["Apology accepted on behalf of Imaginary {me} :hug:"], no: ["That’s EXACTLY what you said in my head :eyeroll:"], yes: ["At least you admit it"], any: ["Imaginary you also needed the last word"],
    then: { say: "We made up though. You bought me ice cream. So now you owe me one in real life", yes: ["Chocolate. Two scoops. I’m writing it in the calendar :love:"], no: ["Imaginary {me} was so much nicer than you :sulk:"], any: ["I don’t make the rules. My brain does"] } },
  { say: "Guess who wore two different socks to work today",
    lol: ["One has PINEAPPLES, {me}. Pineapples :facepalm:"], why: ["It was dark. I was late. They felt similar in spirit"], any: ["Me. It was me. One is grey and one is a Christmas sock"], you: ["YES IT’S ME :cry:"],
    then: { say: "I’ve been sitting with my feet under my chair for three hours", lol: ["I need the toilet and I’m choosing dignity :nervous:"], any: ["If I survive today, I’m buying forty pairs of the same sock"] } },
  { say: "Someone’s ringtone is our song. I’m being so normal about it",
    lol: ["I did a tiny shoulder thing. A man saw :dance:"], which: ["The one you always sing wrong. You KNOW which one"], aww: ["I nearly asked him to not pick up :shy:"], any: ["He let it ring for so long. Either he loves it too or he’s avoiding his boss"],
    then: { say: "Sing it to me tonight. Even the part you don’t know", yes: ["I’ll do the instruments. With my mouth. It’s not optional :party:"], no: ["Coward. I’ll sing then. You’ve made this choice"], any: ["Headphones charged, {me}. No excuses"] } },
  { say: "Reminder: you owe me one hug, two fries and an apology",
    lol: ["The interest is growing. It’s three fries now :cool:"], why: ["Fries: you said “I’m not hungry” and then ate mine. Apology: same incident"], sorry: ["Accepted. That leaves the hug and the fries :hug:"], no: ["I have WITNESSES"], yes: ["Finally, an honest person"], any: ["I’ve submitted the paperwork"],
    then: { say: "Payable in full in {days}", any: ["I’ll be at the station with a small invoice :wink:"], lol: ["I’m bringing a calculator and I’m not joking"] } },
  { say: "What if we opened a momo stall. I’m 80 percent serious",
    yes: ["YES. I’ll handle chutney. You handle people. I can’t talk to people :party:"], no: ["You just broke a very small, very steamy dream :cry:"], lol: ["Laugh now. You’ll be washing steamers in two years :cool:"], why: ["Because we’d never be hungry, {me}. Think BIG"], food: ["See, you’re already doing menu planning"], any: ["The other 20 percent is me remembering I can’t fold a momo"],
    then: { say: "We need a name. I’m thinking “Momo Mia”. Tell me yours", lol: ["I’m printing it on a T-shirt and you can’t stop me"], no: ["Then give me a better one, genius :eyeroll:"], any: ["Hmm. Writing that down. Under “Momo Mia”", "Okay that’s actually good and I hate you for it :mindblown:"] } },
  { say: "The person next to me is reading our chat. Say hi to them",
    hi: ["They smiled!! They looked away very fast but they SMILED :laugh:"], lol: ["They’re pretending to read an ad now"], why: ["No idea. We’re very interesting people"], any: ["They just tilted their head. I think they’re on your side"],
    then: { say: "Should I show them your photo", yes: ["They nodded slowly. That’s a good nod :cool:"], no: ["Too late. They said you look hungry"], any: ["They want to know how we met. I’ve started from the beginning"] } },
  { say: "I have five minutes before my next thing. Entertain me",
    joke: ["That was awful. Give me another one :laugh:"], lol: ["Laughing AT me is not entertainment. Try harder"], no: ["I could’ve dated a clown, you know"], any: ["Two minutes left. You’re doing okay. Not great. Okay :think:", "I’m giving that a six. Seven because you’re cute"],
    then: { say: "Time’s up. I had a nice time. I’d come again", lol: ["Tips go to Kabu"], any: ["Same time tomorrow? I’ll bring better questions :kiss:"] } },
  { say: "I just waved back at someone who wasn’t waving at me",
    lol: ["I turned it into a STRETCH. A big one. With a noise :facepalm:"], why: ["They looked so happy! I thought, wow, a fan"], aww: ["I’m going to live in the lift now"], same: ["We’re the same person. Two cities, one embarrassment :hug:"], any: ["I can never go back to that street"],
    then: { say: "Tell me something embarrassing you did so I feel better", no: ["So you’re just going to leave me here alone with my wave :cry:"], any: ["Okay that helped SO much. Thank you for your sacrifice :laugh:", "Yours is worse. I feel wonderful"] } },
  { say: "My lunch just slid out of my hand and landed face down",
    lol: ["It was PANEER, {me}. Show some respect :cry:"], aww: ["Thank you. We’re holding a small service at 3 :pray:"], why: ["I was typing to you. So in a way, you did this"], food: ["Don’t talk about food near me. I’m grieving"], any: ["The floor had a better lunch than me today"],
    then: { say: "I’ve bought chips. It’s not the same", yes: ["It’s really not :sad:"], lol: ["The packet is 80 percent air. Like my plans"], any: ["Eat something nice tonight and describe it to me slowly :hungry:"] } },
  { say: "There’s a dog outside my office who only likes ME",
    lol: ["I’m not bragging. Okay I’m bragging :cool:"], why: ["I think it’s my energy. Also I had a biscuit"], aww: ["He put his WHOLE head on my shoe :love:"], name: ["I call him Manager. He does nothing and everyone respects him"], any: ["I said bye and he sighed. Out loud. Like you do"],
    then: { say: "What should we name him. Right now he’s Manager", lol: ["He answers to it! He looked up!"], no: ["Manager it is then. He’s got a meeting at four"], any: ["I tried it. He wagged. It’s official :party:", "He looked offended but he’s thinking about it :think:"] } },
  { say: "Be honest. How many tabs do you have open right now",
    number: ["And how many of those are “I’ll read it later”? Exactly :eyeroll:"], lol: ["That laugh has at least forty tabs in it"], no: ["So more than you can count. Got it"], any: ["Your laptop and I should start a support group"],
    then: { say: "I have 61. One of them is playing music and I can’t find it", lol: ["It’s been an hour. It’s a flute. I’m scared :nervous:"], any: ["I’ve started closing them by feeling"] } },
  { by: "m", say: "I spent an hour choosing between two whites. They were the same white",
    lol: ["I got APPROVAL for it. Three people nodded :mindblown:"], why: ["Because one felt sad and one felt like Monday. You wouldn’t get it"], any: ["My eyes have stopped working but my taste is intact :cool:"],
    then: { say: "The client picked blue", lol: ["I went to the washroom and laughed with my forehead on the wall :facepalm:"], aww: ["Thank you. Hold me. From there :hug:"], any: ["I’m fine. I’m designing my resignation letter. It has lovely margins"] } },
  { by: "w", say: "New joke. What’s a train’s favourite snack",
    what: ["Chew chew :laugh:||Please don’t leave me"], no: ["Chew chew :laugh:||Please don’t leave me"], lol: ["I haven’t even SAID it yet. Chew chew :party:"], any: ["Good guess. But no. Chew chew :laugh:"],
    then: { say: "Rate it. Out of ten. My feelings are involved", number: ["I’ll take it. I was ready for a two :shy:"], lol: ["That’s a ten. A laugh is a ten. Those are the rules"], no: ["I have 39 more. You’ve made me bring them out"], any: ["I’m writing that down as a nine :cool:"] } },
  { by: "o", say: "Cloud report: one looks exactly like your nose",
    lol: ["It’s a very good nose. The cloud is honoured :love:"], why: ["I look up, you’re there. It’s a problem, honestly"], aww: ["I took eleven photos of it :shy:"], any: ["It’s drifting east. Your nose is leaving me"],
    then: { say: "Go look at your sky and tell me what you see", no: ["Your loss. Mine’s turned into a duck"], any: ["I can see it. I closed my eyes and I can see it :hug:", "Same sky, {me}. That’s the part I like"] } },
];

// How a short reply is read: which branch of a story it belongs to.
const BRANCHES = [
  ["sorry", "sorry|my bad|apolog|forgive|oops"], ["lol", "lo+l+|lmao+|rofl|a*(?:h+a+)+h*|(?:h+e+){2,}h*|hihi|funny|😂|🤣|:laugh:|dead|im dying|cant stop laughing"], ["same", "same|me too|samee|relatable"],
  ["why", "why|how come|what happened|how so|kyu|kyun|what do you mean|explain|and then|then what|then\\?|matlab"], ["which", "which (one|song)|what song"], ["name", "name|whats his name|call him"],
  ["aww", "aww+|aw|cute|so sweet|adorable|poor (you|baby|thing)|oh no|omg|noo+|thats sad|sad|:love:|:hug:|:kiss:|❤|🥺|i love you|miss you"],
  ["yes", "yes|yeah|yep|yup|yess+|ofc|of course|sure|obviously|haan|ha|definitely|always|maybe|okay|ok|true|totally|deal|done"], ["no", "no|nope|nah|nahi|never|not really|no way|absolutely not|dont|stop"],
  ["hi", "hi+|hello+|hey+|namaste"], ["what", "what|idk|i dont know|tell me|dunno|no idea"], ["you", "you|is it you|u"], ["number", "\\d+|one|two|three|four|five|six|seven|eight|nine|ten|hundred|a lot|many"],
];

// What they say when you only react (“haha”, “why?”, “and then?”) to something that was not a story.
const FOLLOW = {
  lol: ["I’m serious!! Okay I’m 40 percent serious :laugh:", "You’re laughing but I was there. I lived it", "Glad my suffering is useful to someone :eyeroll:", "That laugh better have been out loud", "I can hear that laugh from {city} :love:", "Stop, now I’m laughing and a stranger is worried"],
  why: ["Because that’s how my day is going, {me}. No logic. Just events", "Good question. I’ll ask my brain when it’s back from lunch :think:", "Long story. It has a goat in it", "I’ll tell you on call. It needs hand movements"],
  aww: ["Stop it, I’m blushing in a lift :shy:", "Don’t be nice to me, I’ll cry on this keyboard", "Okay you’re allowed to say that again :love:"],
  yes: ["See, this is why I keep you :wink:", "Good. We agree. Mark the date", "Knew it. I know you too well"],
  no: ["Rude. But okay :sulk:", "I’ll ask again tomorrow with snacks", "You say no like it’s going to stop me"],
  ok: ["That’s my “{raw}”. Get your own :eyeroll:", "You’re busy, na? Go. I’ll be here being adorable", "I felt that “{raw}” in my bones. Everything good?", "Okay okay, I’ll let you work. Five minutes though"],
  more: ["So then I just stood there. Nodding. For no reason :facepalm:", "And that’s the whole story. I’ve told it better in my head", "Then I thought of you and felt better. The end :hug:"],
};

// Things worth remembering: what to look for, and how they ask about it later.
const REMEMBER = [
  ["sick", "sick|fever|headache|cough|stomach|unwell|cramps|throat", ["How’s the body now? Any better? Did you drink water :sick:", "Update on the patient please. Did the medicine help?"]],
  ["exam", "exam|viva|interview|presentation|audition", ["How did the {x} thing go?? I’ve been holding my breath :nervous:", "Okay tell me about the {x}. Start with the good part"]],
  ["sad", "im (?:so |really |very )?(?:sad|low|upset|lonely)|bad day|im crying|i cried|feeling (?:low|sad|lonely)", ["Checking on you. Is it a little lighter now? :hug:", "Hey. You were low earlier. I didn’t forget"]],
  ["work", "boss|deadline|meeting|client|office", ["Is your work thing over? Do I need to fight someone :angry:", "Did that work drama end or is there a season two"]],
  ["food", "i (ate|had|am eating|ordered|cooked|made)|im eating", ["I’m still thinking about what you ate. I’ve had only biscuits :hungry:", "Is there any of your food left or did you finish it like a champion"]],
  ["tired", "tired|exhausted|sleepy|no sleep|didnt sleep", ["Did you rest? Lying down with the phone doesn’t count :sleep:", "You said you were tired. Why are you still awake and cute"]],
  ["trip", "trip|travel|flight|train to|going to", ["So? Did you pack? I know you haven’t packed :suitcase:"]],
];

// What they say to your reaction to their very first hello.
const GREET = {
  m: { hi: ["Hi hi hi. Say something nice, the metro is late :wave:"], lol: ["What’s funny, my face or my tiffin. Be careful :side:"], aww: ["Stop, I’ll smile at the whole platform :shy:"], why: ["Because it’s MONDAY somewhere, {me}"], yes: ["Then come fast. I’ll hold a spot for you on the platform"], no: ["Rude. The train is nicer to me than you :sulk:"], any: ["I’m standing near the door so I can type to you properly"],
    then: { say: "What are you up to? Tell me everything. I have six stops", no: ["Nothing?? Share it, I’d love some nothing"], lol: ["I said six stops, {me}. That’s plenty of time to be honest"], any: ["And you’re doing that without me? Bold :eyeroll:", "I’m picturing it. You look cute doing it :love:"] } },
  w: { hi: ["Hi hi hi. The chai uncle says hi too :wave:"], lol: ["What’s funny, my hair or my chai. Be careful :side:"], aww: ["Stop, I’ll smile at the whole coach :shy:"], why: ["Family thing, then back. I’d take the longer route if it went past you"], yes: ["Then come fast. I’ve put my bag on your seat"], no: ["Rude. The chai is warmer than you :sulk:"], any: ["The window is dirty but the view is doing its best"],
    then: { say: "What are you up to? Tell me everything. I have four hours", no: ["Nothing?? Share it, I’d love some nothing"], lol: ["I said four HOURS, {me}. Start from breakfast"], any: ["And you’re doing that without me? Bold :eyeroll:", "I’m picturing it. You look cute doing it :love:"] } },
  o: { hi: ["Hi hi hi. A cow just looked at me the way you do :wave:"], lol: ["What’s funny, me or the trees. Be careful :side:"], aww: ["Stop, I’ll smile at the whole coach :shy:"], why: ["I needed to see something that isn’t a screen. Then I opened a screen to tell you"], yes: ["Then come fast. I’ve saved you the window"], no: ["Rude. The trees are nicer to me than you :sulk:"], any: ["I keep turning to tell you things and it’s just a man with a newspaper"],
    then: { say: "What are you up to? Tell me everything. No network tunnel is coming, I checked", no: ["Nothing?? Share it, I’d love some nothing"], lol: ["I’m serious! Start from breakfast"], any: ["And you’re doing that without me? Bold :eyeroll:", "I’m picturing it. You look cute doing it :love:"] } },
};

// A question they add after answering on one of these topics, so it turns into a conversation. Topic names are from words.js.
const TAILS = {
  work: { say: "Who do I need to glare at? Give me a name", no: ["Protecting them, I see. Noted :side:"], lol: ["I’m practising the glare right now. A lady moved seats"], any: ["Never liked them. Never met them. Never liked them :angry:", "Okay. Added to the list. It’s alphabetical"] },
  study: { say: "How much is left? Don’t lie", lol: ["That’s the laugh of someone on page one :side:"], no: ["Nothing left?? Who ARE you :starry:"], any: ["Do twenty minutes, then come back and I’ll say something nice", "You can do that. You once ate nine momos. You can do anything"] },
  stress: { say: "What’s the biggest thing on your mind? Just one", no: ["Okay. Then we just sit here for a bit :hug:"], any: ["That’s a lot for one head. Pick the smallest piece and do only that today", "I’m glad you said it. It’s smaller now that there are two of us holding it :hug:"] },
  tired: { say: "Did you at least lie down today", yes: ["Good. Do it again. With feeling :sleep:"], no: ["Then go horizontal. Now. I’ll wait here :yawn:"], any: ["That’s not a yes. Bed. Go"] },
  bored: { say: "Pick one: I tell you a secret, or we play something", no: ["Neither?? You’re very hard to entertain :sulk:"], any: ["Good choice. Open Play, I’ll race you there. The secret is that I practise :wink:"] },
  happy: { say: "Tell me the whole thing from the start", no: ["Keeping it to yourself? Fine, I’ll be happy without the details"], lol: ["You can’t even type properly. I love this :party:"], any: ["I’m smiling like an idiot at my phone :dance:", "More. Give me the small details. What did your face do"] },
  sad: { say: "Do you want me to listen, or make you laugh? Both are free", lol: ["There it is. That’s the sound I wanted :hug:"], no: ["Neither is okay too. I’ll just be here :hug:"], any: ["Okay. I’m here, and I’m not going anywhere :hug:"] },
  sick: { say: "Have you taken something for it", yes: ["Good. Now sleep. I’ll be checking :side:"], no: ["{me}. Medicine. Then come back and complain to me properly :sick:"], any: ["Drink water while I look worried from here"] },
  momo: { say: "Serious question. Red chutney or mayo", no: ["No chutney at ALL? I need to sit down :shock:"], lol: ["This is not a laughing matter. Families have broken over this"], any: ["Correct answer. I was ready to leave you over this :momo:", "Hmm. I’ll allow it. Only because it’s you"] },
  chai: { say: "How much sugar do you take these days", no: ["No sugar?? Who hurt you :shock:"], number: ["That’s not chai, that’s a dessert :laugh:"], any: ["I’ll remember that for when I make it for you. Badly :chai:"] },
  coffee: { say: "How many cups today? Honest number", no: ["None? And you’re still this nice? Suspicious"], number: ["Your heart is typing this, isn’t it :nervous:"], any: ["So, too many. Got it"] },
  pizza: { say: "Pineapple on it. Yes or no. This decides our future", yes: ["I love you but we’re getting separate pizzas :eyeroll:"], no: ["Good. We can get married"], any: ["You’re avoiding the question. That means yes"] },
  biryani: { say: "And where do you stand on the aloo", yes: ["Kolkata just blew you a kiss :kiss:"], no: ["You’ve made an entire city cry"], any: ["I’ll accept that, but I’m ordering for both of us"] },
  hungry: { say: "What’s near you? Something hot, I hope", no: ["Nothing? Biscuit. Banana. Anything. Go :hungry:"], any: ["Get that. And send me proof. I want to suffer too :hungry:"] },
  music: { say: "Send me one song that’s been stuck in your head", no: ["Empty head? I could’ve told you that :silly:"], any: ["Playing it now. I get you a little more after this :sing:", "I know that one! I know exactly four words of it"] },
  movies: { say: "What did you last cry at? A film, not me", no: ["Never cried at a film? Your heart has a screen protector"], lol: ["You cried at an ad, didn’t you. I know you :laugh:"], any: ["Same. I had popcorn and tears in one hand"] },
  weather: { say: "Is it nice out? Go look and tell me", no: ["Then stay in and talk to me. Better plan :hug:"], yes: ["Then go stand in it for one minute. For me"], any: ["I’m jealous of your sky. It gets to see you"] },
  pets: { say: "If we got one, what would we call it", no: ["No pet? We’ll discuss this in person. With a puppy in the room :pray:"], any: ["That’s the best name I’ve ever heard. I’m telling everyone", "It would never come when we called that. Perfect"] },
  travel: { say: "Window or aisle? Choose carefully", lol: ["Not funny. I will fight you for that window"], any: ["Fine. But I get your shoulder to sleep on :suitcase:"] },
  family: { say: "Did they ask about me", yes: ["What did you say?? Was I described as “responsible” :starry:"], no: ["Not even once? I’m wearing my good shirt next time :sulk:"], any: ["Tell them I eat properly. It’s a lie but tell them"] },
  dream: { say: "Was I in it", yes: ["Did I look good :cool:"], no: ["Then why are you telling me :sulk:"], any: ["I’ll take that as yes. I was wearing the blue shirt"] },
  gym: { say: "Be honest, how many minutes of that was standing near a mirror", lol: ["That laugh has at least twenty minutes in it"], number: ["Respectable. I once did a sit-up by falling"], any: ["Good for you. I carried two grocery bags and I’m basically an athlete"] },
  shopping: { say: "How much did it cost. Round down for my heart", lol: ["Oh no. OH no :shock:"], number: ["Okay. Okay okay. Was it at least pretty"], any: ["I’ll pretend I didn’t hear that. Send a photo"] },
  friends: { say: "Which one of them likes me the most", no: ["NONE of them?? After everything I’ve not done for them :cry:"], any: ["I knew it. Great taste. Tell them I said hi :wave:"] },
};

// Kabu emojis they sometimes add at the end of an answer, by topic.
const GARNISH = {
  loveyou: "love heart", doyoulove: "heart", missyou: "hug cry", hugkiss: "kiss hug", hungry: "hungry", didyoueat: "hungry momo", momo: "momo", pizza: "hungry", biryani: "hungry", sweets: "hungry", coffee: "chai", chai: "chai", sleep: "moon sleep", tired: "yawn", sad: "hug", sick: "sick", angry: "nervous", mybirthday: "party gift", birthday: "party", dance: "dance", sing: "sing", photo: "shy", naughty: "hide shy", jealous: "side", joke: "laugh", roast: "cool", travel: "suitcase", when: "suitcase", weather: "umbrella", phone: "phone", callme: "phone", bored: "yawn", sorry: "hug", thanks: "shy", bye: "wave", hi: "wave", morning: "chai", code: "nervous", homework: "eyeroll", marry: "shock love", breakup: "cry", hate: "cry", swear: "shock", ghost: "hide", wow: "starry", proud: "party", happy: "dance", stress: "hug", guess: "think", secret: "hide", ignore: "sulk", compliment: "kiss", poem: "letter", areyoureal: "side", ugly: "love", help: "yes", money: "facepalm", sendmoney: "silly",
};
