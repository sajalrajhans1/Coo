// How the demo partner understands you. It reads the whole message the way people really text
// ("u", "wyd", "khana khaya?"), works out what you mean, remembers what it just asked you,
// and answers like a partner would in that place: your chat, the movie room, or beside a game.
// Lines: "||" sends a second bubble, "~key" means the line asks you something and waits for the answer.
const Chat = (() => {
  /* ---------- Reading a message ---------- */
  const PHRASES = [ // Hinglish and long forms first, then single words
    [/kya kar (rahe|rahi|raha|rhe|rhi|rha) (ho|hai|h)|kya kr (rhe|rhi)|kya karre|kya chal raha/g, "what are you doing"],
    [/kaise ho|kaisi ho|kaisa hai|kaise hai|kaisi hai/g, "how are you"],
    [/khana kha(ya|liya|li|lia)|khaana kha(ya|liya)|kuch kha(ya|liya)/g, "did you eat"],
    [/din kaisa (tha|raha)|kaisa (tha|raha) din|day kaisa (tha|raha)/g, "how was your day"],
    [/(bahut |bohot |bht )?(miss kar (raha|rahi|rha|rhi)|yaad aa (rahi|raha|rhi|rha)|yaad aati)/g, "i miss you"],
    [/kab mil(enge|oge|ogi|na hai)/g, "when will we meet"],
    [/(theek|thik|thk) (hu|hoon|hun)|mast (hu|hoon)|badhiya/g, "i am fine"],
    [/thak gay(a|i)|thaka hua|thaki hui/g, "i am tired"],
    [/bhook lagi|bhukh lagi|bhuk lagi/g, "i am hungry"],
    [/neend aa (rahi|rhi)|neend/g, "i am sleepy"],
    [/so ja(o)?\b|sone ja/g, "go to sleep"],
    [/kuch nahi|kuch nai|kuch ni/g, "nothing"],
    [/i love (u|you) (so|too) much/g, "i love you so much"],
  ];
  const SAME = { u: "you", ya: "you", yu: "you", ur: "your", r: "are", y: "why", n: "and", pls: "please", plz: "please", plss: "please", thx: "thanks", thnx: "thanks", ty: "thanks", tysm: "thanks", gn: "good night", gnight: "good night", gm: "good morning", idk: "i do not know", wyd: "what are you doing", hbu: "how about you", wbu: "what about you", hru: "how are you", ily: "i love you", ilu: "i love you", ilysm: "i love you so much", imy: "i miss you", tc: "take care", rn: "right now", abt: "about", wat: "what", wht: "what", wut: "what", hw: "how", coz: "because", cuz: "because", bcoz: "because", bcz: "because", bc: "because", k: "ok", kk: "ok", okk: "ok", okie: "ok", okiee: "ok", okay: "ok", okayy: "ok", acha: "ok", accha: "ok", achha: "ok", thik: "ok", theek: "ok", yea: "yes", yeah: "yes", yeh: "yes", yep: "yes", yup: "yes", haan: "yes", han: "yes", hmm: "hmm", hm: "hmm", nah: "no", nope: "no", nahi: "no", nai: "no", nhi: "no", luv: "love", gonna: "going to", wanna: "want to", gotta: "got to", lemme: "let me", tmrw: "tomorrow", tmr: "tomorrow", tomo: "tomorrow", bday: "birthday", msg: "message", ppl: "people", sry: "sorry", sorryy: "sorry", sowwy: "sorry", sowry: "sorry", im: "i am", iam: "i am", youre: "you are", dont: "do not", cant: "cannot", didnt: "did not", wont: "will not", isnt: "is not", wasnt: "was not", havent: "have not", doesnt: "does not", ive: "i have", whats: "what is", hows: "how is", wheres: "where is", whos: "who is", thats: "that is", gud: "good", gd: "good", nyt: "night", nite: "night", mrng: "morning", morng: "morning", frnd: "friend", frnds: "friends", gr8: "great", l8r: "later", ltr: "later", brb: "be right back", gtg: "got to go", g2g: "got to go", ttyl: "talk to you later", omw: "on my way", sup: "what is up", wassup: "what is up", wsup: "what is up", whatsup: "what is up", yaar: "", ji: "", na: "", bro: "", dude: "", babe: "", baby: "", bby: "", jaan: "", jaanu: "", love: "love", hun: "", honey: "", sweetheart: "" };
  function read(text) {
    let s = ` ${String(text).toLowerCase().normalize("NFKC").replace(/[’'`´]/g, "").replace(/([a-z])\1{2,}/g, "$1$1")} `;
    s = s.replace(/[^\p{L}\p{N}?!.,/\s]/gu, " ");
    for (const [re, to] of PHRASES) s = s.replace(re, to);
    s = s.split(/(\s+|[?!.,])/).map((w) => (Object.hasOwn(SAME, w) ? SAME[w] : w)).join("");
    s = s.replace(/\b(\w+)(?:\s+\1\b)+/g, "$1"); // "love love" is love
    return s.replace(/\s+/g, " ").replace(/\s+([?!.,])/g, "$1").trim();
  }
  const isQuestion = (s) => /\?\s*$/.test(s) || /^(how|what|why|when|where|who|which|did|do|does|are|is|was|were|will|would|can|could|should|have|has|shall)\b/.test(s);

  /* ---------- What a message can mean ---------- */
  // [what it means, how much it matters, when it fits, replies] Replies: a list, or { a: anywhere, d: chat, m: movie, g: game }.
  // The first fitting meaning in each weight wins, so the specific ones come before the general ones.
  const W = (p) => new RegExp(`(?:^|\\b)(?:${p})(?:\\b|$)`);
  const MEANS = [
    /* Questions about them */
    ["day?", 4, W("how (was|is|has been|did) (your|ur|the) day|how did (your|today) go|how was (work|office|college|class|today|the day)|hows (your )?day|day kaisa"), {
      d: ["Long. Three meetings that could have been one message. It got better the second you texted||How was yours?~day", "Honestly? Okay-ish. I ate lunch at 4 and called it a win||What about yours?~day", "Busy, then boring, then I saw your name pop up and it was fine||Tell me about yours. Properly~day", "Good, actually! I finished the thing I was scared of||Now you. How was it?~day"],
      m: ["Better now. We’re watching a film together, that counts||Tell me properly after this, okay?", "Long. This is the best part of it||How was yours? Quick version, the film is on~day", "Tiring, but this is fixing it. How about yours?~day"],
      g: ["Fine until you started winning||Yours?~day", "Long. Losing to you is not helping||Tell me after this round"] }],
    ["howareyou", 4, W("how are you|how r you|how are u|how you doing|how have you been|you ok|are you ok|are you okay|you good|how is it going|kaise ho|whats up|what is up"), {
      d: ["Better now that you’re here||You?~howareyou", "Good! A little sleepy, a little hungry, a lot of missing you||How are you?~howareyou", "Honestly tired, but okay. Tell me about you~howareyou", "I’m okay. Missing you in the background, like music||How are you feeling?~howareyou"],
      m: ["Good, I’m here with you and a film. Can’t complain||You?~howareyou", "Comfy. Blanket, film, you. How are you?~howareyou"],
      g: ["Focused. Very focused. You should be scared", "Great, I’m about to win||You?~howareyou"] }],
    ["doing?", 4, W("what are you doing|what r you doing|wyd|what you doing|whatcha doing|what are you up to|kya kar|what is going on there"), {
      d: ["Lying on my bed, staring at the ceiling and thinking about you. Very productive||You?~doing", "Pretending to work. Actually texting you||What are you doing?~doing", "Making {drink}. Then I’m going to drink it slowly and miss you||Wbu?~doing", "Just got home. Shoes still on. Talking to you was more important than shoes||You?~doing"],
      m: ["Watching this film with you, silly", "Watching the film. And the side of your face in my head"],
      g: ["Beating you. Hopefully", "Thinking about my next move. Don’t look"] }],
    ["eat?", 4, W("did you eat|have you eaten|had (your )?(food|lunch|dinner|breakfast)|ate (anything|something)|khana|what did you eat|lunch done|dinner done"), {
      d: ["Yes, rajma chawal. You’d be proud||Did you?~eat", "Not yet. I was waiting for someone to ask||You?~eat", "Yes, Maggi. Don’t judge me. Did you eat properly?~eat", "Just finished. Too much rice. Did you eat?~eat"],
      m: ["Popcorn counts as dinner tonight. Did you eat?~eat", "I had dinner before this. Did you, or are you surviving on snacks?~eat"],
      g: ["After this game. Did you?~eat"] }],
    ["sleep?", 4, W("did you sleep|how did you sleep|slept well|sleep well\\?|are you sleepy|are you sleeping|you awake|are you up|still awake|why are you (still )?awake|when will you sleep|sleeping\\?"), {
      d: ["Like a log. A log that woke up twice to check its phone||You?~sleep", "Badly. I dreamt we missed a train together||How did you sleep?~sleep", "Still awake. Obviously. You’re awake||Why are YOU up?~awake", "A little sleepy, but not enough to stop talking to you"],
      m: ["Not yet. The film is keeping me up, and so are you", "If I fall asleep, wake me at the good part"],
      g: ["Sleep is for people who are winning. So, me after this"] }],
    ["reach?", 4, W("reached( home)?\\?|did you reach|you reached|are you home\\?|you home\\?|home yet"), ["Yes! Just reached. Safe and sound||Did you?~reach", "Almost. Five more minutes. I’ll text you the second I’m in", "Yes, finally home. Shoes off, talking to you||You?~reach"] ],
    ["where?", 4, W("where are you|where r you|where (are|r) u|kaha (ho|hai)|kahan ho"), {
      d: ["Home. Finally. On my bed in {city}||Where are you?~where", "In an auto, stuck behind a cow. Classic {city}||You?~where", "Just reached! Safe. Did you reach too?~reach", "Office still. Send help. Or a photo of you"],
      m: ["In the movie room with you. Third seat from the left. Look", "Right here. Watching the same second as you"] }],
    ["busy?", 4, W("are you busy|you busy|are you free|you free|can (we|you) talk|free (now|to talk)|got a minute|is this a bad time"), {
      d: ["Never too busy for you. What’s up?~talk", "A little, but talk to me. I’ll make time~talk", "Free now. I was hoping you’d ask||What’s on your mind?~talk"],
      m: ["I’m all yours. And the film’s", "Free. Watching with you is the plan"] }],
    ["upset?", 4, W("are you (mad|angry|upset|annoyed) (at|with) me|did i (do something|upset you)|are you (mad|angry|upset)|you (seem|sound) (upset|off|angry|quiet)|is everything ok(ay)?|did something happen"), [
      "No! Not at all. I just had a long day||Thank you for asking though", "Not mad. Just tired. Come here", "A tiny bit sulky, but not at you. Work stuff||Tell you later?", "Never at you for long. Everything’s okay, I promise"] ],
    ["think of you", 4, W("i (always |keep )?think(ing)? (about|of) you|thinking (about|of) you|you are (always )?on my mind|i cannot stop thinking about you"), ["I think about you too. All the time. Mostly when I should be working", "Good. Keep doing that. I do too", "That’s funny, I was just thinking about you"] ],
    ["do you?", 2, W("^do you\\??$|^you too\\??$|^do you really\\??$|^really\\??$"), ["Of course I do. Every day", "Yes. Obviously. Ask me harder questions", "Really really"] ],
    ["think about me?", 4, W("do you (think about|miss) me|did you (think about|miss) me|do you still love me|do you love me|you love me\\?|am i (your|the) (favourite|favorite|only)|are you mine"), [
      "Every day. Usually at the worst times, like during meetings", "Obviously. Ask me something harder", "Yes. A normal amount. Okay, an embarrassing amount", "More than I say, and I say it a lot"] ],
    ["like about me?", 4, W("what do you (like|love) about me|why do you (like|love) me|what is (your|ur) favourite thing about me"), [
      "The way you say “one sec” and come back forty minutes later. And your laugh. Mostly your laugh", "You remember small things. Like how I take my {drink}", "You make long-distance feel like short-distance"] ],
    ["favourite?", 3, W("what is (your|ur) (favourite|favorite|fav)|whats (your|ur) (favourite|favorite|fav)|your (favourite|favorite|fav) (\\w+)"), [
      "Hmm. Today? Momos at 2 am. Tomorrow, probably still momos||What’s yours?~fav", "Old Bollywood songs and you. Not in that order||Yours?~fav", "Rainy evenings with {drink}||What’s yours?~fav"] ],
    ["weekend?", 4, W("what (are you doing|is the plan|are your plans|plans|should we do|do we do) (this|for the) weekend|what should we do( today| tonight| tomorrow)?|weekend plans?|plans? for (today|tonight|tomorrow|sunday|saturday)|any plans"), [
      "Sleep till 11, laundry, video call you. In that order||What about you?~plan", "Nothing yet. Want to do a movie night here?~plan", "Lunch with friends, then I’m free. Free for you||What are you doing?~plan"] ],
    ["when meet?", 4, W("when (will|do|can|are) we (meet|see each other)|when are you coming|when will i see you|how many days (left|more)|countdown|kab mil|when is our date|see you soon\\?"), [
      "{days} to go. I’m counting. Kabu is counting too", "In {days}. I already know what I’m wearing", "Not soon enough. {days}. Then a very long hug"] ],
    ["what wearing?", 3, W("what are you wearing|what r you wearing|outfit today"), [
      "The oversized hoodie. The one you keep stealing in your head", "Pyjamas with tiny clouds on them. Very serious look", "Office clothes, but in my heart, pyjamas"] ],

    /* Love */
    ["love you", 5, W("i love you|i love u|love you|love u|lub you|i luv you|pyaar|i adore you|love you so much|i love you so much|i love you more|i love you too"), [
      "I love you more. Don’t argue, I’ve done the maths", "Love you too. Across {km} and back", "Say it again. Slowly", "I love you. Even when you reply late", "Love you. Kabu says he’s tired of carrying it but he’ll keep going :love:"] ],
    ["miss you", 5, W("i miss you|miss you|miss u|missing you|i missed you|miss (your|ur) (voice|face|smile|hugs?|laugh|hands?)|yaad|wish you were here|wish you were (with|next to) me|want you here"), {
      d: ["I miss you too. A stupid amount||{days} to go. Then I’m not letting go of your hand", "Miss you more. My {city} feels too big without you", "Come here. Okay, you can’t. Then call me tonight?~call", "I was just about to text you that||Same. So much"],
      m: ["I wish you were next to me for this. I’d steal your popcorn", "Same. I keep looking at the empty side of the sofa||At least we’re watching the same second"],
      g: ["Miss you too. Still going to beat you though"] }],
    ["want hug", 5, W("(i )?(want|need) (a )?(hug|cuddle|you)|hug me|can i (get )?a hug|i want to see you|want to see you|wish i could (hug|see|hold) you|hold me|kiss you|kiss me|want a kiss"), [
      "Sending the biggest hug. Kabu is carrying it, it’s heavy :hug:", "Come here. Imagine my arms. Tighter. Okay, that’s it", "{days}. Then you get all the hugs I’ve saved up", "I want that too. So badly. Soon"] ],
    ["you are cute", 4, W("you are (so )?(cute|beautiful|pretty|handsome|hot|gorgeous|adorable|sweet|amazing|the best)|you look (so )?(cute|beautiful|pretty|handsome|good|nice)|ur (so )?cute|cutie|so cute you are"), [
      "Stop it. Okay don’t stop", "You’re just saying that because it’s true", "Blushing. In public. Thanks a lot", "Says the cutest person I know"] ],
    ["thank you", 3, W("thank you|thanks|thankyou|tysm|shukriya|dhanyavaad"), [
      "Anytime. Literally anytime", "Always. You don’t have to thank me", "You can thank me with a hug in {days}"] ],
    ["sorry", 4, W("i am sorry|sorry|my bad|i apologise|i apologize|maaf|forgive me"), [
      "It’s okay. Really. Thank you for saying it", "Forgiven. Already. Come here", "Don’t be sorry. Just talk to me, okay?", "It’s fine. We’re fine. I promise"] ],
    ["jealous", 4, W("i am jealous|jealous|who is (she|he|that)|who was (she|he|that)|why were you talking to"), [
      "Jealous? Of who? There’s literally only you", "That’s my colleague. She has a husband and three cats", "You’re cute when you’re jealous. But no need. Ever"] ],
    ["marry", 4, W("marry me|will you marry me|lets get married|when (will|are) we (getting )?married|our wedding"), [
      "Ask me in person. With momos", "Yes. But the wedding has a momo counter, that’s my only condition", "One day. First, one city"] ],
    ["distance hard", 5, W("(long )?distance (is|sucks|is hard|is difficult)|this is hard|it is hard|it is so hard|i cannot do this|so far away|too far|hate (this )?distance|ldr"), [
      "I know. It’s hard. But it’s us, so it’s worth it||{days}. We’ve done harder things", "It is. Some days more than others. Today feels like one of those, huh?~sad", "I hate it too. But I love you more than I hate it"] ],
    ["call me", 4, W("call me|can (we|you) (call|video call|vc|facetime)|video call|let us call|voice note|send a voice note|i want to hear your voice|call\\?"), [
      "Give me ten minutes, I’ll call||Put your headphones in", "Tonight at 10? I’ll call you. Wear something nice. Pyjamas count", "Calling after this. Don’t fall asleep before I do"] ],

    /* How they feel */
    ["tired", 5, W("i am (so |very |really |too |super )?(tired|exhausted|drained|dead|done|sleepy)|so tired|tired af|exhausted|long day|thak|i need (a )?sleep|i am sleepy"), {
      d: ["Aww. Come here. What made it so long?~tired", "Then rest. I mean it. Drink water and lie down||What happened today?~tired", "Tired you is still my favourite you. Sleep early tonight, okay?"],
      m: ["Lie down. I’ll tell you what happens if you fall asleep", "Rest your head. I’ve got the film covered"],
      g: ["Last round then you sleep. Deal?"] }],
    ["sad", 5, W("i am (so |very |really )?(sad|upset|low|down|not okay|not ok|not fine|not good|hurt|heartbroken|crying)|i (feel|am feeling) (sad|low|down|bad|lonely|alone)|i want to cry|i am crying|bad day|worst day|feeling low|i feel alone|i am lonely|lonely"), {
      d: ["Hey. I’m here. What happened?~sad", "Come here. Tell me everything, I’m not going anywhere~sad", "I’m sorry it’s a bad day. Want to talk about it, or want me to distract you?~sad"],
      m: ["Hey, are you okay? We can pause and talk~sad", "Come here. The film can wait. What’s wrong?~sad"],
      g: ["Hey. Forget the game. What happened?~sad"] }],
    ["stressed", 5, W("i am (so |very |really )?(stressed|anxious|nervous|scared|worried|overwhelmed|panicking)|stress|anxiety|deadline|exam|interview|presentation|tension"), [
      "Breathe. In for four, out for four. Now tell me what’s happening~stress", "You’re going to be fine. You always say you won’t be, and then you are||What’s the scary part?~stress", "Hey. One thing at a time. What’s first?~stress"] ],
    ["happy", 4, W("i am (so |very |really )?(happy|excited|good|great|amazing|on top of the world)|good day|great day|best day|i got (it|the job|selected|the internship)|i passed|good news|i did it"), [
      "YES. Tell me everything. Start from the beginning~news", "I knew it! I’m so proud of you||What happened?~news", "That’s my favourite kind of message. Details please~news"] ],
    ["bored", 4, W("i am (so |very )?bored|bored|boring day|nothing to do"), {
      d: ["Then let’s play something. Momo Snatch? I’ll even let you win. Once", "Bored? Tell me something you’ve never told me", "Go to Play. I’ll beat you at Four in a Row, that’ll fix boredom"],
      m: ["Bored? This is the slow part. It gets good, I promise", "Give it ten more minutes. If it’s still boring, you pick next time"] }],
    ["hungry", 4, W("i am (so |very )?hungry|starving|bhook|hungry|want food"), [
      "Eat something! Real food. Not just chips||What are you having?~eatwhat", "Order momos. For both of us. I’ll eat mine through the screen", "Go eat, I’ll wait. Tell me what you got~eatwhat"] ],
    ["sick", 5, W("i am (sick|ill|unwell|not feeling well)|fever|headache|cold|cough|stomach ache|period|cramps|i feel sick|not well"), [
      "Oh no. Have you taken anything? Drink water and lie down. I’m serious~sick", "Aww. I wish I could bring you soup. Did you take medicine?~sick", "Take medicine, drink haldi doodh, and text me every two hours. Did you eat something?~eat"] ],
    ["angry", 4, W("i am (so |very )?(angry|annoyed|irritated|frustrated|pissed)|so annoying|i hate (my|this|people|work|everyone)"), [
      "Uh oh. Who do I have to fight?~angry", "Okay, vent. I’m listening. All of it~angry", "Deep breath. Then tell me who annoyed you~angry"] ],
    ["fine", 2, W("i am (fine|ok|okay|good|alright|well|all right|not bad)|all good|doing (good|fine|well|okay)|i am fine|theek"), [
      "Good. Just fine, or actually good?~howareyou", "Okay. I’ll take fine. For now", "Good! Stay like that"] ],
    ["cannot sleep", 5, W("(i )?(cannot|can not|could not) sleep|not sleepy|insomnia|still awake|up all night|cannot fall asleep"), [
      "Me neither. Talk to me until you can", "Put your phone down for five minutes. Okay, after you finish talking to me", "Should I tell you a very boring story? It works on me"] ],
    ["at work", 3, W("i am (at|in) (work|office|class|college|a meeting|meeting|lecture|the gym|gym)|in (a )?meeting|in class|at office|at work|working|studying"), [
      "Okay, focus! Text me after. Proud of you", "Go go go. I’ll be here when you’re free", "Look at you being productive. Talk later?"] ],
    ["home now", 3, W("i am (home|back)|reached (home)?|just reached|back home|got home|i reached|finally home"), [
      "Yay, safe. That’s all I wanted. Now eat something", "Good. Shoes off, water, then talk to me", "Finally! How was the ride?~ride"] ],
    ["going out", 3, W("i am going (out|to (a )?party|with friends)|going out|with (my )?friends|outing|party tonight"), [
      "Have fun! Text me when you reach. And when you leave", "Okay! Be safe and eat something proper. And take a photo for me", "Fun! Tell me everything after. Every. Thing"] ],
    ["cooking", 3, W("i am cooking|cooking|i made|i cooked|making (dinner|lunch|food|chai|coffee|maggi)"), [
      "Wait, you’re cooking? Photo please. For evidence", "What are you making? Save me some~eatwhat", "Look at you! Chef {me}"] ],

    /* Food, the love language */
    ["momo", 3, W("momo|momos|dumpling"), ["Momos? Without me? Rude. Steamed or fried?~eatwhat", "Momos at 2 am is still on our wish list. Don’t forget", "If you have momos and don’t send a photo, are you even my person?"] ],
    ["chai", 3, W("chai|tea|coffee|kaapi|cold coffee"), ["Make two. One for me. I’ll drink it through the screen", "{drink} buddies forever", "Now I want {drink}. Thanks a lot"] ],
    ["food", 2, W("pizza|biryani|maggi|dosa|idli|paratha|pav bhaji|vada pav|burger|ice ?cream|chocolate|cake|samosa|pani ?puri|golgappe|chole|rajma|paneer|noodles|pasta|zomato|swiggy|ordered|order food"), [
      "Okay, now I’m hungry. Thanks", "Send a photo. I want to suffer properly", "Save me a bite. Or the whole thing. Mostly the whole thing", "Good choice. I approve of this meal"] ],

    /* Things to do together */
    ["play", 4, W("(lets|let us|wanna|want to|should we|can we) play|play (a )?game|game\\?|play with me"), ["Yes! I’m sending you an invite. Warning: I’m good at this", "Okay. Loser sends dessert. Invite coming", "Yes! Check your notifications, I’ve challenged you"], { act: "game" }],
    ["watch", 4, W("(lets|let us|wanna|want to|should we|can we) watch|movie night|watch (a|something|together)|which movie"), ["Yes! Movie night. I’m picking one and sending it to you", "Okay! Inviting you now. I’ll bring imaginary popcorn", "Yes. Sending you a film. Don’t complain about my choice"], { act: "movie" }],
    ["offer", 3, W("want some|want (one|a bite|a slice)|should i (save|order|get) (you|some)|i will save (you )?some|save some for you"), ["Yes please. Save me some, I’ll collect it in {days}", "Always. Send a photo of my share so I know it’s real"] ],
    ["you pick", 3, W("you (pick|choose|decide)|your choice|up to you|anything you want"), ["Okay! Something romantic with good songs. Meet me in Movie Night", "My choice? Momos and a film. Done", "Okay, I pick. No complaining after"] ],
    ["luck", 4, W("wish me luck|i will (try|do my best)|ill do my best|i will try my best|pray for me"), ["You’ve got this. I’m proud of you already", "All the best! Text me the second it’s done", "Good luck. You don’t need it, but take it anyway :pray:"] ],
    ["photo", 3, W("send (me )?(a )?(photo|pic|picture|selfie)|show me|photo please|pic please|i want to see you"), ["Okay, one second. Don’t laugh, my hair is doing its own thing", "Fine. Here. Only because it’s you", "Sending. You’d better send one back"], { act: "photo" }],
    ["joke", 3, W("tell me a joke|say something funny|make me laugh|joke"), ["Why did the pigeon go to the doctor? He had a cooo-ld. I’m sorry. Kabu made me", "My love life is like a train in India. Delayed, but it always arrives. Mostly", "I would tell you a long-distance joke, but you might not get it"] ],
    ["guess what", 5, W("guess what|i have (some )?news|i need to tell you something|something to tell you|you will not believe|you know what happened"), ["WHAT. Tell me. Now~news", "I’m guessing… you miss me? No? Tell me!~news", "Oh no. Good news or bad news?~news"] ],
    ["surprise", 3, W("surprise|i got you something|gift|present for you"), ["A surprise? For me? I’m already crying", "Tell me! No, don’t tell me. No, tell me"] ],
    ["sing", 2, W("sing (for me|a song|something)|sing"), ["Tujhe dekha toh… okay that’s all I know", "I’d sing, but I love you too much to do that to you"] ],

    /* Small news about their day */
    ["slept", 4, W("(i )?slept (so |very |really )?(badly|bad|late|well|good|great|like a baby)|slept at|(could not|did not|didnt|couldnt) sleep (well)?|bad sleep|no sleep|woke up (late|early)|overslept"), ["Aww, why? Too much on your mind?||Nap later if you can, okay?", "Same, I kept waking up. Let’s both sleep early tonight. Deal?", "Lucky you if it was good. Mine was a mess"] ],
    ["got it", 5, W("i got (it|the job|the internship|selected|an offer|promoted|the offer)|got (selected|promoted|the job|the internship|an offer)|i passed|i cleared|i topped|i won"), ["WHAT! I’m so proud of you!||Tell me everything. From the start~news", "I knew it. I KNEW it. Celebration momos when we meet||How do you feel?~news", "Stop. That’s amazing. I’m screaming a little bit||Tell me more~news"] ],
    ["medicine", 4, W("took (a |the |my )?(medicine|tablet|crocin|dolo|paracetamol|pill)|taken (medicine|a tablet)|had (medicine|a tablet)"), ["Good. Now rest and drink lots of water", "Good. Sleep it off. I’ll check on you in a bit", "Okay good. Feel better soon. That’s an order"] ],
    ["good", 1, W("good|great|nice|amazing|awesome|not bad|super|perfect|lovely|fun"), { d: ["Good :smile:", "Love that", "Yay"], m: ["Right?", "Told you"], g: ["Nice. Your move"] }],
    ["rest", 3, W("i will (rest|sleep|lie down|take rest)|going to (rest|lie down)|ill rest|i will take care|okay i will"), ["Good. Rest well. I’ll check on you later", "Thank you. Sleep, and text me when you wake up", "That’s all I wanted. Feel better soon"] ],
    ["say hi", 3, W("(they|she|he|mom|mum|dad|papa|mummy|my friends?) (say|says|said) (hi|hello)|say hi to"), ["Hi to them! Tell them I said hi back", "Aww. Say hi from me too. And from Kabu"] ],
    ["weather", 2, W("weather|raining|rain|so hot|so cold|sunny|cloudy|thand|garmi|baarish"), ["Send me a photo of the sky! I want to see your weather", "Lucky. Here in {city} it’s doing its own thing again", "Rain makes me miss you more. Just saying"] ],
    ["rating", 3, W("\\d+ ?/ ?10|\\d+ out of (10|ten)|ten on ten|out of ten"), { a: ["Fair. I’d give it the same. Plus one for the company", "Agreed. Okay, your turn to pick next time"], g: ["Ten out of ten for me, obviously"] }],
    ["back", 3, W("^back$|i am back|i am here now|back now"), { a: ["Welcome back! I missed you", "Finally! Okay, where were we?"], m: ["Welcome back! You missed a tiny bit. Nothing important", "Yay, you’re back. Sit, it’s getting good"] }],

    /* Conflict, kindly */
    ["worried", 5, W("i was (so )?(worried|scared)|you scared me|i got worried|i was worried about you"), ["I’m sorry I worried you. I’m okay, I promise. I should have messaged", "Aww. I’m here, I’m safe. I’m sorry"] ],
    ["listen", 5, W("just listen|listen to me|i just want to talk|i just want you to listen|can you just listen"), ["Okay. I’m listening. No advice, just me. Go on", "I’m here. Say everything, I’ve got time"] ],
    ["ok fine", 2, W("ok fine|fine then|fine|whatever|if you say so"), { d: ["Is it really fine? You can tell me if it isn’t", "Hmm. That “fine” sounds like it isn’t. Talk to me?"], m: ["Trust me. It gets good", "Okay. Eyes on the screen"], g: ["Fine. Your move"] }],
    ["you ignored", 5, W("you (did not|never|dont|do not) reply|why (did not|didnt|do not|dont) you reply|you ignored me|ignoring me|you are ignoring|you forgot|you didnt call|you did not call|why are you late|late reply|you left me on (read|seen)"), [
      "I’m sorry. I got stuck and I should have told you. I’m here now", "You’re right. That wasn’t fair. I’m sorry", "I wasn’t ignoring you, I promise. Long day. Can I make it up to you?"] ],
    ["fight", 5, W("i am (mad|angry|upset) (at|with) you|i hate you|you never|you always|you do not care|you dont care|you are so annoying|leave me alone|i do not want to talk|whatever"), [
      "Okay. I hear you. I don’t want to fight. Can we talk about what’s really wrong?~sad", "I’m sorry I made you feel that way. Tell me what I did, I want to fix it~sad", "I’m not going anywhere, even when you’re mad. Talk to me?~sad"] ],

    /* Saying hello and goodbye */
    ["good morning", 3, W("good morning|morning|gm|subah"), ["Good morning, sleepyhead. Did you sleep well?~sleep", "Morning! I dreamt about you. You were late, as usual", "Good morning! Drink water. Then text me"] ],
    ["good night", 4, W("good night|goodnight|night night|sleep now|going to sleep|go to sleep|i am going to bed|bed time|sweet dreams|so ja"), [
      "Good night. Sweet dreams. Dream about me, obviously", "Night night. I’ll be in your dreams, I’ve booked the slot", "Sleep well. Text me when you wake up", "Good night! One more day closer. {days} left"] ],
    ["bye", 3, W("bye|got to go|gotta go|talk (to you )?later|ttyl|be right back|cya|see you|later then|chalo"), ["Okay, go! Text me after", "Bye! I’ll miss you in a minute", "Go. Come back soon. I’ll be here"] ],
    ["hi", 1, W("hi|hii|hello|hey|heyy|hiya|oye|yo|namaste|helo|helloo"), {
      d: ["Hiii! I was just thinking about you||How’s your day going?~day", "Hey you. Finally||What are you up to?~doing", "Hi! Missed you. What’s happening?~doing"],
      m: ["Hi! Ready? Get comfy", "Hey! Shh, it’s starting. Okay, hi"],
      g: ["Hi. Prepare to lose"] }],

    /* At the movies */
    ["m:excited", 4, W("so excited|i am excited|cannot wait|can not wait|been waiting|finally watching|lets go|let us go|yay"), { m: ["Me too! I’ve been looking forward to this all day", "Same! Okay, phones away. Except for this chat", "Yay! Get your snacks, I’m pressing nothing until you’re ready"] }],
    ["m:song", 3, W("song|music|this song|dance|singing|soundtrack"), { m: ["This song! I’m dancing in my chair", "Adding this to our playlist right now", "Every couple needs a song. Is this ours?"] }],
    ["m:good", 4, W("this is (so )?(good|great|amazing|beautiful|nice|lovely)|i love this|love this (movie|film|scene|part|song)|good (movie|film)|great (movie|film|scene)|what a (scene|movie|film)|so good"), { m: ["Right?! I told you", "I knew you’d like it. I have great taste. In films and in people", "This part. This part is everything", "Okay, I’m not talking, I’m just watching. It’s so good"] }],
    ["m:boring", 4, W("boring|so slow|this is slow|i am bored|skip|when will it end|is it over|nothing is happening"), { m: ["Give it ten minutes, it gets better, I promise", "You picked it! Okay I picked it. It gets good after this", "Shh. Be patient. The good part is coming"] }],
    ["m:scary", 4, W("scary|i am scared|creepy|horror|so scary|that scared me|jump scare|i cannot look"), { m: ["Hold my hand. I mean it. Okay, imagine it", "I’m covering my eyes too. Tell me when it’s over", "Don’t worry, I’m here. Also I’m hiding behind a pillow"] }],
    ["m:funny", 3, W("so funny|this is funny|hilarious|i am dying|i cannot stop laughing|lol|lmao|haha|hahaha|rofl"), { m: ["I laughed so loud my neighbour knocked", "Okay that was really funny", "Rewind that in your head. Again. Still funny"] }],
    ["m:sad", 4, W("i am crying|crying|so sad|this is sad|tears|emotional|i am not crying|sob"), { m: ["I’m crying too. Don’t look at me", "Here, virtual tissue. And a virtual hug", "Why did they do that. Why"] }],
    ["m:cute", 4, W("so cute|so sweet|romantic|so us|this is us|like us|that is us|adorable|aww"), { m: ["That’s literally us. Except we’d be late", "I want that. With you. In one city", "Okay that made me miss you even more"] }],
    ["m:who", 4, W("who is (that|this|he|she)|who was (that|he|she)|which one is|what is (his|her) name|is that the same"), { m: ["I think that’s the brother? Or the friend? I’m also confused", "That’s the one from the start, with the different hair", "No idea. Let’s pretend we know"] }],
    ["m:what", 4, W("what (just )?happened|i do not get it|i dont get it|confused|explain|what did (he|she|they) say|i missed (that|it)|why did (he|she|they)"), { m: ["Okay so basically, they love each other but nobody is saying it. Classic", "I’ll explain after. I also have questions", "You looked at your phone for two seconds and missed the whole plot"] }],
    ["m:guess", 3, W("i knew it|i called it|plot twist|twist|i told you|didnt see that coming|did not see that coming|no way"), { m: ["You did call it. I’m annoyed you were right", "NO WAY. I did not see that coming", "Okay, detective"] }],
    ["m:pause", 3, W("pause|wait|one sec|one second|bathroom|brb|be right back|hold on"), { m: ["Okay, go! I’ll wait right here", "Pausing in my heart. Come back quick", "Take your time. Get snacks while you’re up"] }],
    ["m:snacks", 3, W("popcorn|snacks?|chips|nachos|munchies"), { m: ["I finished mine in the first ten minutes. Share yours", "Popcorn for me, please. Through the screen. Thank you", "Snack break? I have chips. Very loud chips"] }],
    ["m:sleepy", 4, W("i am sleepy|sleepy|falling asleep|cannot keep my eyes open|yawn|so tired"), { m: ["Don’t sleep! Okay, sleep, but I’m telling you the ending tomorrow", "Rest your head. I’ll keep watching for both of us"] }],
    ["m:hot", 3, W("(he|she) is (so )?(hot|handsome|pretty|beautiful|cute|gorgeous)|is (he|she) (so )?(hot|handsome|pretty|beautiful|cute|gorgeous)|what a (man|woman)|crush"), { m: ["Excuse me. I’m right here", "Fine, yes. But I’m cuter", "Okay, but I can do that hair too, give me a day"] }],
    ["m:ending", 3, W("the end|it is over|ending|loved (it|the ending)|hated (it|the ending)|what a ending|what an ending"), { m: ["That ending! I need a minute", "Okay, rate it out of ten. I say eight~rate", "I’m not okay. Let’s talk about it tomorrow on call"] }],
    ["m:hold", 4, W("hold my hand|cuddle|wish you were next to me|wish you were here|come (sit )?next to me|lean on"), { m: ["Holding your hand. Right now. Feel it?", "I’m on the other side of the sofa. Imagine it", "Next movie night, same sofa. Promise"] }],
    ["m:again", 2, W("watch (it )?again|rewatch|another one|one more (movie|film)|next movie"), { m: ["Yes! Same time tomorrow?", "Okay but I pick next time"] }],

    /* In the games */
    ["g:winning", 4, W("i am winning|i won|won|i will win|going to win|easy|so easy|i am better|beat you|you are going down|going down|you will lose|you are (so )?bad|you suck|noob|loser|you are terrible"), { g: ["Don’t get too comfortable", "You got lucky. Rematch after this", "Okay, okay. You’re good. Don’t tell anyone I said that"] }],
    ["g:cheat", 4, W("you cheated|cheater|cheating|not fair|unfair|that is not fair"), { g: ["I did not cheat! I’m just very talented", "Fair and square. Mostly square", "Cheating? Me? I’m offended. Also, I’m winning"] }],
    ["g:losing", 4, W("i am losing|i lost|you won|you are winning|i suck at this|i am so bad"), { g: ["Aww. I’ll let you win the next one. Maybe", "Good game. You’ll get me next time", "Don’t be sad. Rematch?"] }],
    ["g:letwin", 4, W("i let you win|let you win|i went easy"), { g: ["Sure you did :wink:", "Of course you did. Very generous. Rematch?"] }],
    ["g:again", 3, W("rematch|again|one more|another round|play again"), { g: ["Rematch. Right now. Loser sends dessert", "Yes. This time I’m serious"] }],
    ["g:gg", 3, W("gg|good game|well played|nice game|nice move|good move"), { g: ["Good game! You were actually good", "Thank you, thank you. Hold your applause"] }],
    ["g:hurry", 3, W("hurry|your turn|come on|faster|take your time|slow"), { g: ["I’m thinking! Strategy takes time", "Okay okay, going", "Patience. I’m planning something"] }],
    ["g:luck", 2, W("good luck|best of luck|all the best"), { g: ["Thanks. You’ll need it more", "Luck is for people who aren’t me"] }],

    /* Little words */
    ["me too", 2, W("me too|same here|same|me also|mee too"), ["We really are the same person", "Same brain. I told you", "Of course. We match"] ],
    ["yes", 1, W("yes|yess|of course|sure|definitely|absolutely|obviously"), { d: ["Yay :party:", "Okay! Deal", "Good. I like that answer"], m: ["Yay", "Okay, deal"], g: ["Bring it on"] }],
    ["no", 1, W("no|not really|nope|never"), { d: ["Okay, no it is", "Hmm, fine. Tell me why though?", "Okay. Your loss :wink:"], m: ["Okay okay"], g: ["Scared?"] }],
    ["ok", 1, W("ok|okay|alright|sure|cool|hmm|got it|okie|done|noted"), { d: ["Okay :smile:", "Good", "Okay. Love you", "Okay okay"], m: ["Okay, now watch", "Shh then :wink:"], g: ["Your move"] }],
    ["haha", 1, W("haha|hahaha|hehe|lol|lmao|rofl|hihi|😂|so funny"), ["I knew you’d laugh", "Your laugh is my favourite sound, even in text", "Haha okay, I’m funny. Noted"] ],
    ["aww", 1, W("aww|awww|so sweet|cute|that is so sweet"), ["I know. I’m very sweet. It’s a burden", "Only for you", "Don’t make me blush"] ],
    ["wow", 1, W("wow|omg|oh my god|no way|really\\?|seriously\\?|what\\?|whaat"), ["I know!", "Yes, really", "I was shocked too"] ],
    ["nothing", 1, W("nothing|nothing much|not much|nm|kuch nahi"), ["Nothing? Then talk to me about nothing. I like that too", "Same. Doing nothing and missing you", "Okay. Want to play something?"] ],
    ["idk", 1, W("i do not know|dunno|not sure|i am not sure|maybe"), ["That’s okay. We’ll figure it out", "Take your time. I’m not going anywhere", "Hmm. Want me to decide? I always pick momos"] ],
  ];
  const BOOK = MEANS.map(([id, weight, re, say, more = {}]) => ({ id, weight, re, say, act: more.act }));

  /* ---------- Answers to what they asked you ---------- */
  // Each: good / bad / any, or yes / no / any. The answer can ask the next thing.
  const ANSWERS = {
    day: { good: ["Yay! I love that for you. What was the best part?~best", "Good days suit you. Tell me one thing that made you smile", "See? I told you today would be good"], bad: ["Aww, I’m sorry. What happened?~sad", "Come here. Tell me the worst part, then I’ll tell you something funny~sad", "That sucks. You don’t deserve a bad day. What went wrong?~sad"], any: ["Hmm, okay. Tell me one good thing and one bad thing~best", "Got it. I want the full version on call tonight", "Okay. Did you at least eat properly?~eat"] },
    howareyou: { good: ["Good. That makes me happy", "That’s what I like to hear", "Yay. Stay like that"], bad: ["Hey. What’s going on?~sad", "Aww. Talk to me. What’s wrong?~sad", "I’m here. Tell me"], any: ["Okay. I’m glad you’re here", "Hmm. Tell me more, I want details"] },
    doing: { any: ["Sounds better than what I was doing", "Okay. Can I come? Emotionally?", "Nice. Take a break and talk to me for a bit", "Very productive. Proud of you"], bad: ["Ugh, sounds boring. Want me to distract you?"], good: ["Fun! Send a photo"] },
    eat: { yes: ["Good. What did you have?~eatwhat", "Proud of you. Now water", "Good. That’s all I wanted"], no: ["Go eat. Right now. I’ll wait", "Why not? Eat something, even Maggi counts", "Not allowed. Go eat and come back"], any: ["Hmm. That counts as food, I suppose", "Okay, but eat something proper later"] },
    eatwhat: { any: ["That sounds so good. I’m jealous", "Okay, I’m hungry now. Thanks", "Save me some. Please", "Good choice. I approve"] },
    sleep: { good: ["Good. You needed that", "Lucky. I woke up three times"], bad: ["Aww. Sleep early tonight, okay? Promise me", "Nap later. I’ll allow it"], any: ["Okay. Sleep early tonight anyway"] },
    awake: { any: ["Go to sleep! After saying good night to me", "Okay, five more minutes. Then sleep"] },
    where: { any: ["Okay, stay safe. Text me when you’re home", "Nice. I wish I was there too"] },
    reach: { yes: ["Good. That’s all I needed to know"], no: ["Text me the second you do. Please"], any: ["Okay. Message me when you’re home safe"] },
    talk: { any: ["I’m listening. Go on", "Okay. Tell me everything", "Hmm, I get it. What do you want to do?"] },
    sad: { any: ["That sounds really hard. I’m sorry. I’m right here||Do you want advice, or do you just want me to listen?~listen", "I get why that upset you. You’re allowed to feel like this||Do you want to talk about it, or should I distract you?~listen", "Ugh. I wish I could hug you right now. I’m proud of you for telling me"] },
    listen: { any: ["Okay. I’m listening. Take your time", "Then I’ll just listen. And send you a hug :hug:"] },
    tired: { any: ["That’s a lot. No wonder you’re tired||Eat, shower, sleep. In that order", "Ugh, that sounds exhausting. You did well today. Rest now", "Okay, tonight you do nothing. That’s an order"] },
    stress: { any: ["Okay. You’ve prepared more than you think. You’ve got this", "One step at a time. Start with the smallest bit", "I believe in you. Text me when it’s done, and I’ll send a Kabu :party:"] },
    news: { any: ["WHAT! That’s amazing! I’m so happy for you", "No way. Tell me more. I want every detail", "I’m so proud of you. Celebration momos when we meet"], bad: ["Oh no. I’m sorry. Do you want to talk about it?~sad"] },
    best: { any: ["I love that. Little things are the best things", "Aww. That made me smile too"] },
    sick: { any: ["Okay. Please rest. I’ll check on you later", "Take care of yourself. I mean it", "Drink water. Lots. Promise me"] },
    angry: { any: ["Ugh. They don’t deserve your energy", "That’s so annoying. You’re right to be mad", "Okay, I’m officially angry on your behalf"] },
    ride: { any: ["Glad you’re home. Now rest", "Okay. Next time I’ll be in that auto with you"] },
    call: { yes: ["Okay. Calling you tonight. Don’t fall asleep"], no: ["That’s okay. I’m right here in the chat"], any: ["Okay. Whenever you want, just say call"] },
    plan: { any: ["Nice. Can I come? Virtually?", "Okay. Save some time for me", "Sounds good. Tell me how it goes"] },
    fav: { any: ["Good taste. I knew there was a reason I like you", "Hmm, I’m adding that to my list of you"] },
    rate: { any: ["Fair. Same time next week?", "Okay, you’re a tough critic. I love that"] },
    any: { yes: ["Yay", "I knew it", "Good"], no: ["Oh. Okay, tell me why", "Hmm. Okay"], any: ["Hmm. I like how you think", "Okay. Got it", "Interesting. Tell me more"] },
  };
  // When you turn their question back on them: "and you?"
  const MINE = {
    day: ["Mine was okay. Better now", "Mine? Long. But I’m talking to you now, so it’s fine"],
    howareyou: ["I’m good. Missing you, but good", "Better now that you’re here"],
    doing: ["Lying down, talking to you", "Nothing much. Missing you"],
    eat: ["I did. Dal chawal", "Not yet. Going now, I promise"],
    sleep: ["Like a baby. A baby who misses you", "Badly. Your fault"],
    plan: ["Sleep, then you", "Nothing yet. Movie night?"],
    fav: ["Momos. And you", "Rainy evenings and you"],
    any: ["Same as you, I think", "Me? Just missing you"],
  };

  /* ---------- Saying it ---------- */
  const expect = {}, topic = {};
  const pick = (say, ctx) => (Array.isArray(say) ? say : say[{ dm: "d", movie: "m", game: "g" }[ctx]] ?? say.a ?? say.d);
  const mood = (s) => {
    const good = /\b(good|great|nice|amazing|awesome|fine|fun|best|productive|happy|okay|ok|not bad|alright|chill|relaxed|fantastic|perfect|lovely|well)\b/.test(s), bad = /\b(bad|worst|terrible|tiring|tired|long|hectic|boring|sad|awful|stress|stressful|ugh|meh|horrible|not (good|great|nice|fine)|shit|crap|exhausting|annoying|so so)\b/.test(s);
    return bad ? "bad" : good ? "good" : "any";
  };
  const yesno = (s) => (/^(no|not|never|did not|have not|nothing)\b/.test(s) ? "no" : /^(yes|ok|sure|of course|obviously|i did|i have|done|already|just did|haan)\b/.test(s) ? "yes" : null);
  const asksBack = (s) => /\b(and you|what about you|how about you|you\?|yours\?|and yours|tum|aap)\s*\??$/.test(s) || /^(you|yours|u)\s*\??$/.test(s);

  // The best meaning in a message: each sentence is checked, the one that matters most wins.
  function meaning(s, ctx) {
    const parts = s.split(/[.!?\n]+|,\s+(?=(?:and |but |also )?(?:how|what|did|are|do|i|where|when|why)\b)/).map((p) => p.trim()).filter(Boolean);
    let best = null;
    for (const part of parts.length ? parts : [s]) {
      const q = part + (s.includes("?") && part === parts.at(-1) ? "?" : "");
      for (const b of BOOK) {
        const only = b.id.match(/^([mg]):/)?.[1];
        if (only && only !== ctx[0]) continue;
        if (!b.re.test(q) && !b.re.test(part)) continue;
        const w = b.weight + (only ? 1.5 : 0); // what belongs to this place comes first
        if (!best || w > best.w) best = { ...b, w };
      }
    }
    return best;
  }
  // Returns { id, sure, text } or null. deal(id, list) picks without repeating, fill() puts names in.
  function reply(raw, ctx, deal, fill) {
    const s = read(raw), wait = expect[ctx];
    expect[ctx] = null;
    const found = meaning(s, ctx), short = s.split(" ").length <= 9;
    const say = (id, list) => {
      const line = deal(`chat.${ctx}.${id}`, list), [text, ask] = line.split("~");
      expect[ctx] = ask ? { key: ask, until: Date.now() + 240000 } : null;
      return { id: `chat.${id}`, sure: true, text: fill(text) };
    };
    // They asked you something: this is probably the answer.
    if (wait && Date.now() < wait.until && (!found || found.w < 4 || (found.w === 4 && short && !isQuestion(s)))) {
      const key = wait.key === "eat" && /\b(had|ate|eating|biryani|dal|rice|roti|maggi|pizza|momo|momos|dosa|paneer|chicken|sandwich|salad|khichdi|pasta|noodles|burger|paratha|idli)\b/.test(s) ? "eatwhat" : wait.key;
      const set = ANSWERS[key] ?? ANSWERS.any, kind = (set.yes || set.no ? yesno(s) : null) ?? mood(s), list = set[kind] ?? set.any ?? ANSWERS.any.any;
      const r = say(`${key}.${kind}`, list);
      if (asksBack(s) && kind === "any" && s.split(" ").length <= 4) return say(`mine.${key}`, MINE[key] ?? MINE[{ eatwhat: "eat", awake: "sleep", reach: "where" }[key]] ?? MINE.any);
      if (asksBack(s)) r.text += `||${fill(deal(`mine.${key}`, MINE[key] ?? MINE[{ eatwhat: "eat", awake: "sleep", reach: "where" }[key]] ?? MINE.any))}`;
      return r;
    }
    if (asksBack(s) && topic[ctx]) return say(`mine.${topic[ctx]}`, MINE[topic[ctx]] ?? MINE.any);
    if (found) {
      topic[ctx] = { "day?": "day", howareyou: "howareyou", "doing?": "doing", "eat?": "eat", "sleep?": "sleep", "weekend?": "plan", "favourite?": "fav" }[found.id] ?? null;
      const r = say(found.id, pick(found.say, ctx));
      if (found.act && ctx === "dm") r.act = found.act; // they send the photo, the game or the film
      return r;
    }
    return null;
  }
  // Nothing fits: a plain, kind answer that suits where you are, instead of a random joke.
  const UNSURE = {
    dm: { ask: ["Hmm, good question. Honestly I don’t know. What do you think?", "Ask me that on call tonight, I want to see your face when I answer", "I’ll think about it properly and tell you. Promise"], say: ["Hmm, tell me more", "Wait, explain properly. I want the full story", "I’m listening. Go on", "Okay, and then?", "Aww. Keep talking, I like this"] },
    movie: { ask: ["Hmm, I don’t know. Let’s see what happens", "Good question. Ask me after this scene?"], say: ["Haha, yes", "Mm-hmm. Look at the screen though, this part’s good", "Shh, I’m watching. Okay fine, I’m listening too", "Right?"] },
    game: { ask: ["Focus on the game! Okay fine, I don’t know"], say: ["Talk less, play more", "Haha, sure. Your move"] },
  };
  const unsure = (raw, ctx, deal) => { const s = read(raw), set = UNSURE[ctx] ?? UNSURE.dm, k = isQuestion(s) ? "ask" : "say"; return { id: `chat.unsure.${k}`, sure: false, text: deal(`chat.unsure.${ctx}.${k}`, set[k]) }; };
  // Their own lines can be questions too (a story, a remark): wait for the answer.
  const asked = (ctx, text) => { if (/\?["”]?$/.test(text.split("||").at(-1).trim()) && !expect[ctx]) expect[ctx] = { key: "any", until: Date.now() + 120000 }; };
  const forget = (ctx) => { expect[ctx] = null; topic[ctx] = null; };
  return { read, reply, unsure, asked, forget, meaning, BOOK };
})();
