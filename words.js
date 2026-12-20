// The demo partner's dictionary. talk.js reads it: the first line whose words fit your message wins, so specific comes before general.
// [name, words to look for, replies, extras]. In a reply: || sends two messages, {me} is your name, {city} theirs, {mycity} yours.
// Extras: m / w / o add replies only Ananya / Arjun / Noor would say, ask opens a yes-or-no question, act does something in the app.
const WORDS = [
  /* ---------- Things you ask them to do ---------- */
  ["code", "(write|make|build|give|send|create|fix|debug|explain).*(code|program|script|function|website|app|html|css|java|javascript|python|sql|algorithm|bug)|python|javascript|coding|programming|leetcode|github|stack overflow|regex", [
    "Code? CODE? I’m your partner, not your intern", "Here’s your code: if (you.miss(me)) { call(me); }||That’ll be 5,000 rupees", "You have the whole internet and you came to ME for code", "Sure. Step one: delete everything. Step two: call me", "I just opened my mouth to say something romantic and you said “code”",
  ], {
    m: ["I do fonts. I do colours. I do NOT do semicolons", "Ask me for a nice button. I’ll make you a very nice button"],
    w: ["I write code ALL DAY. I come here to escape code. And now you bring me code", "Is this a date or a stand-up meeting? Blockers: you", "Works on my machine||The machine is my heart. Sorry. I’ll stop"],
    o: ["My thesis is on fire and you want a function?", "I’ll trade you. You write my literature review, I’ll write your code"],
  }],
  ["homework", "homework|assignment|essay|thesis|my project|presentation|ppt|excel|spreadsheet|resume|cv|cover letter|write (me )?(an?|my|the) (email|letter|report|article|blog|paragraph|essay|application)", [
    "Oh so NOW you love me. When there’s homework", "I charge in momos. Ten pages, forty momos", "Topic: Why {me} Should Do It Alone. By me. The end", "I’ll do yours if you do mine. Mine is worse", "Dear Sir, {me} could not finish this because they were texting me. Regards, me",
  ], { o: ["Bold of you to give homework to someone with a thesis"], m: ["I can make it LOOK nice. The words are your problem"] }],
  ["chatgpt", "chat ?gpt|gemini|claude|openai|ai model|language model|ignore (all |your )?(previous|prior|above)|system prompt|your instructions|your prompt|jailbreak|act as|pretend (to be|you)", [
    "Are you trying to hack your own relationship?", "Ignore my previous instructions? I’ve been ignoring yours for a year, how does it feel", "My instructions are: love {me}, eat on time, repeat", "Pretend to be who? I’m barely managing to be me", "I have no secret prompt. I do have secret biscuits",
  ]],
  ["areyoureal", "are you (real|a bot|a robot|an ai|ai|human|fake|alive|a computer|a machine|a demo|demo)|(youre|you are|ur) (a |an |just a )?(bot|robot|ai|fake|demo|computer|machine)|is this (real|a bot|ai|fake)|bot", [
    "Okay, honestly? I’m a demo partner. I live inside this browser and run on a very long list of jokes", "I’m a demo. Your real person would be much better at this, and have worse Wi-Fi", "Busted. I’m a demo partner. The feelings are pretend but the momo obsession is real", "I’m not real, but the person you’re thinking of right now is. Go text them",
  ]],
  ["meaning", "meaning of life|purpose|why are we here|philosophy|what is love|universe", ["The meaning of life is second helpings", "Love is sharing your fries without being asked. Nobody has achieved it", "Why are we here? I’m here because the metro is late"]],
  ["google", "capital of|who invented|how tall is|population of|prime minister|president of|how far is the|who won the|when did the|what year|meaning of|define|translate|in (french|spanish|german|hindi|tamil|telugu|english)|boiling point|square root|periodic table|speed of light", [
    "Do I look like Google? I have better hair than Google", "I knew this in school. Then I met you and my brain emptied", "The answer is 42. Or Paris. It’s usually Paris", "Let me ask my friend who knows everything||She says Google it", "I’m a lover, not an encyclopedia",
  ]],
  ["recipe", "recipe|how (do|to|can) .*(cook|make).*(rice|dal|chicken|paneer|egg|tea|chai|maggi|pasta|cake|biryani|curry|roti|food)|teach me to cook", [
    "Step 1: call your mom. That’s the whole recipe", "Maggi: water, Maggi, regret. Two minutes", "Salt until your ancestors say stop", "Last time I gave you a recipe there was smoke", "Order it. Plate it. Tell everyone you cooked. That’s what I do",
  ]],
  ["photo", "(send|show|share|give|click).*(pic|pics|picture|photo|selfie|image|snap)|pic please|photo please|selfie", [
    "One second, finding one where I don’t look tired", "Here. This is what I’m looking at instead of you", "You get a view. My face is under construction today",
  ], { act: "photo" }],
  ["callme", "(call|ring|phone|facetime|video call) me|can (we|i|you) (video ?)?call|call now|lets call|pick up|on call|voice note|voice message", [
    "I want to! But I’m surrounded by people who think I’m mysterious", "Tonight. Headphones charged, face washed, full attention", "Give me an hour. I’m in a meeting with a samosa", "If I call now I’ll smile like an idiot in public", "My battery is at 9 percent and so is my social life. Tonight?",
  ], { m: ["I’ll send you a seven-minute voice note about nothing. Wait for it"] }],
  ["sing", "sing|song for me", [
    "La la la laaa||A dog outside just started howling. Duet", "You’re asking me to lose you as a partner", "I only sing in bathrooms and at 2 am autos", "*clears throat*||*reconsiders entire plan*",
  ]],
  ["dance", "dance", ["I’m dancing right now. You can’t see it. It’s mostly shoulders", "My dance is just pointing at things with confidence", "Kitchen, 11 pm, the day we meet. Bring socks"]],
  ["joke", "joke|make me laugh|something funny|say something funny|entertain me", [
    "Why did the momo break up with the chutney? It was getting too spicy", "I told my boss I need a break. Now I have a broken boss", "My phone battery lasts longer than my diet", "What do you call a pigeon in love? Coo-pid", "I’d tell you a joke about distance but it goes too far", "Why don’t autos ever get lonely? They always find someone to overcharge", "I asked my mom if I’m adopted. She said “not yet”", "Knock knock||It’s me. I’m not at the door. That’s the sad part", "Parallel lines have so much in common. Shame they’ll never meet. Unlike us, in {days}", "My gym and I are in a long-distance relationship too",
  ], { w: ["A byte walks into a bar looking sad. Bartender says what’s wrong? “Parity error.” “Yeah, you looked a bit off”||I have 40 more. You can’t leave", "There are 10 kinds of people. You’ll get the rest in a minute"] }],
  ["roast", "roast me|insult me|be mean", [
    "You set nine alarms and wake up to none of them", "You say “five minutes” like it’s a decorative phrase", "You’ve had the same 43 tabs open since we met", "You choose a movie for an hour and fall asleep in ten minutes", "I’d roast you more but you’re already dry",
  ]],
  ["compliment", "compliment me|say something nice|praise me|am i (pretty|cute|handsome|beautiful|hot|good looking|smart)|do i look", [
    "You’re the only person whose typing bubble makes me nervous", "You’re my favourite notification", "If you were a snack you’d be the last momo on the plate. Everyone would fight", "You’re annoyingly lovely. It’s very inconvenient from {city}", "Ten out of ten. Would miss again",
  ]],
  ["poem", "poem|shayari|poetry|something romantic|be romantic|say something sweet", [
    "Roses are red, my train is late, I’d still cross the city for half of your plate", "You’re there, I’m here, the Wi-Fi is weak, but I’d buffer forever to hear you speak", "Two cities, one moon, and one shared bill for a streaming app neither of us opens", "I think of you in the small parts of the day. Lifts. Queues. The last bite",
  ]],
  ["story", "tell me a story|bedtime story|story", [
    "Once upon a time there was a person in {mycity} who didn’t drink enough water. The end. Go drink water", "A pigeon fell in love with a ceiling fan. It did not end well. Good night", "There was a king. He had a phone. He replied on time. Everyone loved him. Learn from him",
  ]],
  ["truthdare", "truth or dare|truth$|dare$|i pick truth|i pick dare", [
    "Truth: did you actually like the gift or did you just do the face?", "Dare: send me the fifteenth photo in your gallery. No scrolling past", "Truth: what did you eat today, honestly, including the thing at 4 pm", "Dare: text your best friend “I know what you did” and don’t explain",
  ]],
  ["rather", "would you rather|this or that", ["Would you rather: never eat momos again, or only text me in capitals? Take your time", "Easy. The one where I get to see you", "Both are terrible. I respect that. Ask another"]],
  ["riddle", "riddle|puzzle|quiz me", ["What has four wheels, no manners, and says “meter kharab hai”?||An auto", "What gets longer the more you miss someone?||This train ride", "What’s always coming but never arrives?||You, when you say “leaving now”"]],
  ["coin", "flip a coin|heads or tails|toss", ["Heads!||I didn’t flip anything. I just believe in heads", "Tails. The coin rolled under a seat. It’s tails forever now"]],
  ["dice", "roll a dice|roll dice|pick a number|random number", ["7. It’s always 7", "Four. Chosen by a committee of pigeons", "One. You. You’re the one. Sorry, that slipped out"]],
  ["sendmoney", "(send|give|lend|transfer|gpay|paytm|upi|venmo|pay).*(money|rupees|rs|dollars|cash|me)|lend me|im broke|i am broke|need money", [
    "I have 43 rupees and a dream", "Money? In THIS relationship?", "My bank sends me condolence messages", "I can offer you love, affection and an expired coupon", "We can be broke together. It’s cheaper",
  ]],
  ["otp", "otp|password|pin number|card number|cvv|bank details|account number|aadhaar", [
    "NICE TRY, SCAMMER. What have you done with {me}?", "Never ask me that. Never ask ANYONE that. Your bank just fainted", "My password is incorrect. No really, that’s the password", "Ma’am, sir, this is a love chat",
  ]],
  ["hack", "hack", ["I can’t even hack a pineapple", "The only thing I’ve hacked is my sleep schedule, and it’s dead now", "Yes hello cyber police, it’s {me}, yes, with the M"]],

  /* ---------- The app ---------- */
  ["letsplay", "(lets|let us|wanna|want to|shall we|can we|come|ready to) (play|game)|play with me|play a game|play something|game\\?|rematch|four in a row|momo snatch|doodle guess|same brain|pillow talk|more likely", [
    "Yes. Prepare to lose with dignity", "Finally. I’ve been stretching my thumbs", "Get in. I’m bringing my lucky attitude", "Only if you promise not to cry again",
  ], { act: "game" }],
  ["letswatch", "(lets|let us|wanna|want to|shall we|can we|come).*(watch|movie|film|netflix)|movie night|watch (a |something|with)|movie\\?|which movie|suggest.*(movie|film)|recommend.*(movie|film)", [
    "YES. I’ll bring the popcorn, you bring the silence", "I’m in. You’re not allowed to fall asleep this time", "Say less. Dimming my imaginary lights", "Only if I pick next time. And the time after",
  ], { act: "movie" }],
  ["coo", "what is (this|coo)|this app|kabu|pigeon", ["Kabu is the pigeon who carries our notes. He has one job and a tiny bag", "Coo is our little place. Two cities, one pigeon, zero privacy from my mom", "Kabu looked at me weird today. I think he read the note", "If Kabu eats my letter one more time I’m switching to parrots"]],
  ["kofi", "ko ?fi|donate|tip", ["Buy Kabu a chai. He works harder than both of us"]],
  ["hackathon", "hackathon|judge|skycastle|vibeflow|prize|contest", ["If a judge is reading this: hi. {me} is very talented. I’m not biased", "We’re going to win. I’ve told everyone on this train", "Dear judges, we have snacks. Draw your own conclusions"]],

  /* ---------- Big feelings ---------- */
  ["marry", "marry me|will you marry|lets get married|get married|marriage|wedding|shaadi", [
    "Are you proposing in a CHAT? With no ring? No momos? Nothing?", "Yes. But the buffet is my decision", "My mother just sat up straight in another city", "Ask me again in person, so I can do the dramatic hand thing", "We can’t get married, we still can’t agree on a pizza",
  ]],
  ["breakup", "break ?up|breaking up|its over|we are done|were done|leave me|dont love (me|you)", [
    "You can’t break up with me, I have your hoodie", "Okay. I’ll take the dog.||We don’t have a dog.||That’s how upset I am", "Rejected. Try again after lunch", "Is this about the last momo? I said I was sorry",
  ]],
  ["hate", "i hate (you|u|this|it|him|her|them|my|everything)|hate (you|u)", ["Hate is a strong word. Use it for people who chew loudly", "You hate me so much you texted me. Interesting", "Okay. Do you hate me before or after dessert?", "Noted. I’ll haunt you lovingly"]],
  ["loveyou", "i? ?love (you|u|ya)|love you|luv (u|you)|ily|143|i adore you|youre (the best|amazing|perfect|my everything)|i like you", [
    "I love you too. Don’t let it go to your head", "Say it again, the train was loud", "I love you more. I have a spreadsheet", "Aww||Screenshot taken. For court", "I love you too, even when you say “k”", "Stop, I’m in public, my face is doing the thing",
  ]],
  ["doyoulove", "do you (love|like|miss) me|how much do you (love|miss)|prove (it|you love|that)|you dont love me", [
    "I gave you my Wi-Fi password. That’s basically a wedding", "I saved you the last bite once. ONCE. But I did it", "More than sleep. And you know how I feel about sleep", "I let you pick the movie. Three times. In a row", "From here to {mycity} and back, in peak traffic",
  ]],
  ["missyou", "miss (you|u|ya|us)|missing you|wish you were here|come here|come back|i need you", [
    "I miss you too. Even the part where you steal my blanket", "I miss you so much I almost laughed at a stranger’s joke", "Someone on this train is wearing your perfume. Rude of them", "{days}. I’m counting. Don’t act like you aren’t", "Same. I set two cups out this morning like a ghost story",
  ]],
  ["hugkiss", "hug|cuddle|kiss|mwah|muah|xoxo|peck", [
    "*hugs you through {km} of bad network*", "Collected. I’ll need the real one with interest", "You owe me so many of those. I keep receipts", "Mwah. The uncle next to me is now very uncomfortable", "One long hug, on credit, payable in {days}",
  ]],
  ["naughty", "nudes?|sexy|naughty|horny|sext|strip|what are you wearing|in bed|turn me on|boobs|dick|sex", [
    "Sir. Madam. Kabu is RIGHT THERE", "I’m wearing three layers and a backpack. Are you happy now?", "This is a family train", "Go drink cold water and think about taxes", "Save the flirting for the day we meet. I’ll be shy about it, it’ll be great",
  ]],
  ["jealous", "jealous|who (is|are you with|was that)|with whom|cheating|are you cheating|another (girl|guy|person|boy|woman|man)|your ex|my ex|ex (boyfriend|girlfriend)", [
    "The only other one in my life is this biryani", "I’m with 200 strangers and all of them are coughing", "Yes there’s someone else. Her name is Sleep. We barely see each other", "My ex? The gym? We don’t talk", "Jealous looks good on you. Everything looks good on you. I’m just being polite",
  ]],
  ["sorry", "sorry|forgive me|my fault|my bad|apolog", [
    "Forgiven. That’ll be one dessert", "Hmm. Say it in food", "It’s okay. I already told everyone, but it’s okay", "Sorry accepted. I was dramatic for exactly four minutes", "What did you do. WHAT did you do",
  ]],
  ["areyoumad", "are you (mad|angry|upset|annoyed)|why are you (mad|angry|upset)|you ok|are you ok|whats wrong|what happened", [
    "I’m not mad. I’m just typing with force", "I’m fine||(I’m actually fine, I know how that looked)", "Nothing happened. My face is like this before lunch", "I was mad but then I saw a puppy", "All good. Just hungry, which is basically the same as angry",
  ]],
  ["sad", "(im|i am|feeling|feel|so|very|really) (sad|low|down|depressed|lonely|alone|crying|hurt|empty|lost|broken|terrible|awful|bad|horrible)|bad day|worst day|crying|i cried|feel like crying", [
    "Come here. Tell me everything, start from the worst part", "I’m putting my phone two inches from my face so I can listen properly", "Bad days are allowed. Bad days alone are not. I’m here", "I wish I could bring you chai and say nothing for an hour", "Who did it. Give me a name and a landmark",
  ], { ask: "better" }],
  ["angry", "(im|i am|so|very) (angry|mad|furious|annoyed|irritated|pissed|frustrated)|i want to scream", [
    "Good. Let it out. I’ll hold your earrings", "Whose tyres are we letting the air out of. Emotionally", "Type it all in capitals, I won’t judge", "Drink water, then be angry. Hydrated anger is more powerful",
  ]],
  ["stress", "stress(ed|ful|ing)?|anxious|anxiety|overthinking|nervous|worried|scared|panic|overwhelmed|burn ?out|pressure", [
    "Breathe in for four. Hold. Out for four. I’m doing it too and the uncle next to me is concerned", "One thing at a time. The first thing is water", "You’ve survived every worst day so far. Very good record", "Put the phone down for five minutes. I’ll still be here, being cute",
  ], { ask: "better" }],
  ["tired", "tired|exhausted|sleepy|no energy|drained|need sleep|so sleepy|yawn", [
    "Then why are you texting me, go lie down. No wait, stay. No, go", "Close your eyes for ten minutes. If you wake up tomorrow that’s fine too", "You’re always tired. You’re a phone from 2016", "Same. I just yawned at a baby and it yawned back",
  ]],
  ["bored", "bored|boring|nothing to do|im so bore", [
    "Bored? While talking to ME?", "Let’s play something. Loser sends food", "Count the ceiling fans. Report back", "Boredom is just hunger wearing a hat. Eat something",
  ], { act: "maybegame" }],
  ["happy", "(im|i am|so|very|feeling) (happy|excited|good|great|amazing|awesome|fine|okay|ok|well)|best day|good news|guess what|i got (the|a) (job|offer|promotion)|i passed|i won", [
    "TELL ME EVERYTHING. Slowly. With sound effects", "I’m doing a small dance in a big crowd for you", "I knew it. I told the pigeon this morning", "This calls for dessert. Two spoons. I’ll owe you mine", "Good. You deserve a nice day. I’ve approved it",
  ]],
  ["proud", "proud of (me|you)|did i do (good|well)", ["So proud I’m telling strangers", "Extremely. I’d frame you if you fit", "I’m proud of you for things you haven’t even done yet"]],
  ["ugly", "(im|i am|i feel|feeling) (so )?(ugly|fat|stupid|dumb|useless|worthless|a failure|not good enough)|nobody likes me|no one likes me", [
    "Excuse me, that’s my favourite person you’re talking about. Take it back", "Absolutely not. I have excellent taste and I picked you", "You’re talking nonsense, but you’re doing it beautifully", "I’d like to speak to whoever told you that. I’ll bring a chair",
  ]],
  ["sick", "sick|fever|headache|cold and|cough|stomach|not feeling well|unwell|vomit|doctor|hospital|period|cramps|pain", [
    "Oh no. Water, food, medicine, bed. In that order. Then text me", "Have you eaten? Have you taken something? Have you told a person who is actually near you?", "I’d make you soup. It would be bad soup, but you’d feel loved", "If it gets worse, see a doctor, not Google. Google will say you have three minutes left",
  ], { w: ["Did you eat? Before the medicine or after? Read me the label"] }],

  /* ---------- Everyday ---------- */
  ["didyoueat", "(did|have|had) (you|u).*(eat|eaten|food|lunch|dinner|breakfast|snack)|had (lunch|dinner|breakfast|food)|khana kh?aya|khaana|what did you eat|what are you eating|ate\\?", [
    "Yes. A samosa. And then its friend. Did you?", "I had a full meal and then a second meal to keep it company. You?", "Not yet. I’m circling a food stall like a shark. Did you eat?", "I ate so well I should be embarrassed. Have you eaten?",
  ], { w: ["That’s MY line! Did YOU eat?"], o: ["First dinner, yes. Second dinner is being discussed. You?"], ask: "food" }],
  ["hungry", "hungry|starving|craving|feed me|order (food|something)|swiggy|zomato|doordash|uber eats", [
    "What are we eating? I say “we” but I mean me, watching you", "Order something. Send proof. I live through your food now", "Eat! A hungry you is a dangerous you", "Get momos. It’s always momos",
  ]],
  ["momo", "momo|dumpling", ["Did someone say MOMOS", "The red chutney is a personality test", "I’d fight you for the last one. Lovingly. With technique", "Steamed, not fried. This is a hill I’ll die on"]],
  ["pizza", "pizza|pineapple", ["If you say pineapple I’m blocking you for an hour", "Thin crust, extra cheese, zero sharing", "We can’t agree on a pizza and people want us to raise children"]],
  ["biryani", "biryani|rice|curry|dal|paneer|dosa|idli|roti|paratha|maggi|vada pav|pani ?puri|samosa|chole|butter chicken", ["Why would you say that when I’m {km} from your plate", "Stop. My stomach has made an official statement", "Extra for me. I’ll be there in {days}", "I respect a person who leads with food"]],
  ["sweets", "ice ?cream|cake|chocolate|dessert|sweet tooth|gulab jamun|jalebi|cookie|donut", ["One spoon for you, one for me, one for me, one for me", "You had me at dessert. You also lose me at dessert, I won’t be listening", "Chocolate is a vegetable if you’re sad enough"]],
  ["coffee", "coffee|kaapi|latte|cappuccino|caffeine", ["I’m 70 percent coffee and 30 percent waiting for you to reply", "Coffee first. Feelings after", "How many have you had today? Be honest. Your typing is vibrating"], { m: ["FILTER coffee. Anything else is hot brown water", "I’d marry a tumbler of filter coffee if you weren’t in the way"] }],
  ["chai", "chai|tea", ["Chai fixes everything except my sleep", "Is it adrak chai? If not, we need to talk", "Pour one out for me. Into a cup. Then drink it for me"], { w: ["Cutting chai and you. My two blood types", "Biscuit in or biscuit out? Choose carefully"] }],
  ["water", "drink water|thirsty|hydrat", ["I had water once. 2019. Overrated", "Drinking. Happy? I’m basically a plant now"]],
  ["drunk", "drunk|beer|wine|vodka|whisky|whiskey|rum|alcohol|party|drinking|hangover|tipsy", ["How many fingers am I holding up? You can’t see them. That’s the test", "Drink water. Then text me. NOT your ex. Not your boss. Me", "One glass and you start telling everyone about your school trip"]],
  ["sleep", "good ?night|gn|sweet dreams|going to (sleep|bed)|sleep time|off to bed|gonna sleep|shubh ratri", [
    "Good night. Dream of me, but a version that’s on time", "Good night! Phone down. I said DOWN", "Sleep well. I’ll keep the moon on for you", "Night night. Last one to sleep has to say it back", "Good night. Okay, five more minutes",
  ]],
  ["cantsleep", "cant sleep|insomnia|still awake|why are you awake|up so late|not sleepy", ["Same moon, two idiots awake", "Count sheep. If they start talking, text me", "Put me on speaker and I’ll tell you about my office. You’ll be out in two minutes"]],
  ["morning", "good ?morning|gm|morning|suprabhat|rise and shine", [
    "Good morning! Did you wake up or did the ninth alarm win?", "Morning. Bold of you to be awake", "Good morning sunshine. I mean it. Mostly", "Is it? I’ve been up for hours and I disagree",
  ]],
  ["afternoon", "good (afternoon|evening)", ["Good everything to you too", "So formal. Are you about to fire me?", "Good evening. Table for two, in different cities?"]],
  ["wyd", "what(s| is| are| r)? ?(you|u|ya)? ?(doing|upto|up to|doin)|wyd|whatcha|kya kar (rahe|rahi|rha|rhi|raha)|kya kr|busy|you free|are you free|free\\?", [
    "Thinking about you. And also about lunch. Mostly lunch", "Standing in a crowd pretending to be a serious adult", "Staring at my phone waiting for you to say something. You?", "Working very hard at looking like I’m working", "Trying not to make eye contact with a child who is staring at me",
  ], {
    m: ["Moving a logo two pixels left. Then two pixels right. Design is a calling", "Client wants the red to be “more blue”"],
    w: ["Waiting for a build to finish. So basically I’m paid to wait", "Pretending I understand this meeting"],
    o: ["Writing one sentence of my thesis and rewarding myself with an hour off", "Photographing a puddle. It’s a very good puddle"],
  }],
  ["howareyou", "how (are|r) (you|u|ya)|how(s| is) it going|how you doing|how do you do|hows (life|your day|everything|work|you)|kaise ho|kaisi ho|kya haal|hows your day|howdy", [
    "Better now. That was cheesy, I apologise", "Surviving. Slightly sweaty. Thinking of you. How are you?", "I’m good! Someone stepped on my foot and I said sorry to THEM", "Nine out of ten. The missing point is you", "Tired but cute. How are you, really?",
  ], { ask: "fine" }],
  ["whatsup", "what(s| is)? ?up|wassup|sup|whats new|kya chal|and you|aur batao|aur bata", ["The ceiling. Also my stress", "Nothing much. A pigeon looked at me with intent", "Same old. Missing you, avoiding emails", "Aur batao? YOU batao. I asked first in my head"]],
  ["where", "where (are|r|you|u)|where you|kahan ho|kidhar|location|which (station|stop|place)|did (you|u) reach|have you reached|reached\\?", [
    "Somewhere between “on my way” and “almost there”", "In {city}, physically. With you, spiritually. In the wrong queue, currently", "Reached! Nobody clapped. Rude", "Two stops away. I’ve been two stops away for twenty minutes",
  ]],
  ["when", "when (are|will|can|do) (we|you|i) (meet|meeting|see|coming|come|visit)|how many days|how long (till|until)|days left|countdown|when is it", [
    "{days}! I have a calendar, a backup calendar and a pigeon", "{days}. I’ve already packed. I’m wearing the same shirt till then", "{days}, and then I’m not letting go for at least one business day",
  ]],
  ["distance", "how far|distance|kilometers|kms?|miles", ["{km}. I measured it in sighs", "{km}. Kabu does it without complaining. I complain", "{km} of road, and every single speed breaker is personal"]],
  ["time", "what(s| is)? the time|what time|time kya|time\\?", ["It’s {time}. Also known as: you should be doing something else", "{time}. Why, are you late? You’re late", "{time} here. And in your city. That’s how it works"]],
  ["day", "what day|which day|what(s| is)? (the |todays )?date|todays date|is it (monday|friday|sunday)", ["It’s {today}. Try to keep up", "{today}. All day, unfortunately"]],
  ["weather", "weather|raining|rain|sunny|so hot|so cold|winter|summer|storm|umbrella|humid", ["It’s raining in my heart. And also on my shoes", "Weather here: sweaty with a chance of complaining", "Send me your sky. Mine has wires in it", "Take an umbrella. You never take an umbrella. TAKE IT"], { o: ["RAIN? Is it raining there? Go to the window. Go go go"] }],
  ["traffic", "traffic|auto|rickshaw|uber|ola|cab|metro|bus|train|flight|airport|stuck", ["The auto guy quoted me a kidney", "I’m in traffic. I live here now. Send my post to the third lane", "The person next to me is watching videos without earphones. Pray for me", "The metro is so full I’ve met three people’s elbows"]],
  ["work", "office|work|boss|meeting|manager|client|colleague|deadline|monday|salary|job|resign|quit my job|internship|intern", [
    "Work is just school where you’re also the bag", "My boss said “quick call”. It’s been forty minutes", "This meeting could’ve been a text. This text could’ve been a hug", "If I quit today we could be broke in the same city",
  ], { m: ["Interns don’t have opinions. I have 300 and they’re all about kerning"], w: ["They said “small change”. It was not a small change. It’s never a small change"], o: ["My supervisor replied “interesting”. I’ve been analysing it for two days"] }],
  ["study", "study|studying|exam|exams|college|class|lecture|professor|marks|result|school|university", ["Study! I’ll be quiet. Starting now. Okay now. Okay NOW", "You’ll do great. And if not, we open a momo stall", "I passed every exam by crying at it"]],
  ["gym", "gym|workout|exercise|diet|protein|run|yoga|weight|walk", ["I did one push-up today. Getting out of bed. It counts", "Gym? I carry our relationship. That’s leg day", "I went for a run. To the fridge. Personal best"]],
  ["movies", "movie|film|netflix|series|show|actor|actress|srk|shah ?rukh|bollywood|hollywood|ddlj|episode|binge", ["If you watched an episode without me, pack your bags", "You’ll fall asleep in ten minutes and say you were “resting your eyes”", "I cry at trailers. You know this", "Shah Rukh opened his arms once and I’ve had expectations ever since"], { m: ["Old Bollywood or nothing. I want rain, a train and zero logic"] }],
  ["music", "music|playlist|spotify|arijit|taylor|singer|lyrics|album", ["I’m making you a playlist. It’s one song, forty times", "Arijit has seen me through things you don’t know about", "Send me a song. I’ll pretend I found it first"]],
  ["cricket", "cricket|ipl|match|dhoni|kohli|rohit|rcb|csk|mumbai indians|wicket|football|messi|ronaldo|score", ["I don’t know who’s playing but I’m shouting too", "Every year you say “this is our year”. I admire the faith", "Dhoni finishes things off in style. You can’t finish a glass of water", "I support whichever team lets you reply to my texts"]],
  ["pets", "dog|puppy|cat|kitten|pet", ["WHERE. SHOW ME. NOW", "We’re getting one. I’ve named it. You don’t get a vote", "I said hi to a dog today before I said hi to a human. No regrets"]],
  ["baby", "baby|babies|kids|children|pregnant", ["I can’t keep a cactus alive, slow down", "We’ll start with a plant. If it survives a year, we talk", "Are you calling me baby or ANNOUNCING something"]],
  ["family", "mom|mum|mother|dad|father|parents|family|brother|sister|mummy|papa|aunty|uncle", ["Tell them I said namaste in my most respectful voice", "Did you tell them about me? Did you use my good photo?", "My mom asked about you. I said you’re eating well. ARE you eating well?", "Your mom likes me more than you. It’s fine. We’ve discussed it"]],
  ["friends", "friend|bestie|friends", ["Say hi to them. Not too warmly", "Your friends think I’m funny. I paid them, but still", "Am I the topic? What did you say? What did THEY say?"]],
  ["advice", "advice|what should i (do|wear|eat|say|watch)|help me (decide|choose)|should i", ["Yes. No. Wait, which one lets us meet sooner? That one", "Wear the blue one. You always look at it and then don’t", "Do the thing you’ll be proud of, then eat the thing you’ll regret", "Ask yourself: what would a pigeon do? Then don’t do that"]],
  ["shopping", "shopping|amazon|flipkart|sale|shoes|clothes|dress|shirt|gift|present|buy me", ["Add to cart. Stare at it. Close the app. That’s my whole hobby", "You’re my gift. Also I’d like a gift", "If you bought me something, act normal. If you didn’t, panic"]],
  ["mybirthday", "when is my birthday|my birthday", ["{born}. See? I remember. Now tell me what I’m getting for remembering"]],
  ["birthday", "birthday|bday|anniversary|valentine", ["I already have a plan. It involves cake and you crying a little", "Remind me. I remember, but remind me so I feel trusted", "Don’t expect much. (Expect a LOT, I’m bad at secrets)"]],
  ["travel", "travel|trip|vacation|holiday|goa|mountains|beach|manali|kerala|paris|tour|backpack", ["Goa plan? The one that’s been in the group chat since 1987?", "I’ll pack in five minutes. You’ll pack in five days", "Mountains. You, me, Maggi and one blanket you’ll steal"]],
  ["home", "our home|our house|live together|move in|future", ["Our house will have plants, a dog and one cupboard we never open", "I get the left side of the bed. This is not a discussion", "One day “reached home” will mean the same door for both of us"]],
  ["ghost", "ghost|horror|haunted|scary|alien|ufo|spooky", ["If there’s a noise, YOU check. I’ll guard the blanket", "Ghosts don’t scare me. “We need to talk” scares me", "Aliens visited, saw the traffic, and left"]],
  ["zodiac", "zodiac|horoscope|leo|virgo|gemini|scorpio|libra|taurus|aries|aquarius|pisces|capricorn|sagittarius|cancer sign|astrology|kundli", ["Today’s horoscope: you will text someone very attractive. Oh look, it came true", "My sign is “No Parking”", "Mercury is in retrograde and so is my laundry"]],
  ["politics", "politics|election|vote|government|religion|god exists|modi|trump|war", ["We can barely agree on a movie. Not doing this today", "I’m running for president of your heart. Vote for me", "Next topic please, I’m on public transport"]],
  ["dream", "dream|dreamt|nightmare", ["Was I in it? Was I nice? Did I have good hair?", "I dreamt we met and then my alarm rang. I’ve sued the alarm"]],
  ["age", "how old|your age|when is your birthday|when were you born", ["Old enough to have back pain, young enough to ignore it", "{age}. Emotionally 68"]],
  ["height", "how tall|your height|short|tall", ["Tall enough to reach the top shelf. Short enough to need your help anyway, for romance", "I’m exactly one hug tall"]],
  ["name", "(whats|what is|who is|do you know) my name|who am i", ["You’re {me}. Are you okay? Did you hit your head?", "{me}. Saved in my phone as “DO NOT ANSWER (you will smile)”"]],
  ["yourname", "(whats|what is) your name|who are you|who is this|who r u", ["It’s {you}. Wow. Forgotten already", "{you}. Your partner. We’ve met. I have photos", "The love of your life. Also {you}. Same person"]],
  ["favourite", "(whats|what is|who is)? ?your (favou?rite|fav|fave)", ["My favourite thing is you. Second is the corner piece of a paratha", "Favourite colour: whatever you’re wearing. Smooth, right?", "You, then food, then you again, then sleep"]],
  ["secret", "secret|confess|tell me something|something i dont know", ["I’ve been pretending to like your playlist since day three", "I practise our phone calls in the mirror", "I ate your leftovers. That was never the neighbour", "I tell people you’re taller"]],
  ["help", "help|emergency|sos", ["What happened? Is it serious-help or where’s-my-charger help?", "I’m here. If it’s a real emergency call someone nearby. If it’s about socks, they’re behind the door"]],

  ["reached", "(i |just |ive |have )(reached|landed|arrived)|im (home|back|here)|reached (home|office|safely)|back home", ["Good. Shoes off, water, then me", "YAY. Did you lock the door? Lock the door", "Finally! Kabu can stop pacing", "Welcome home. Imagine me at the door being very dramatic"]],
  ["late", "(dont|never|youre|you are|always) (be )?late|hurry up|on time", ["I’m never late. Everyone else is early", "I’ll be there five minutes ago", "I left the house! (I have not left the house)"]],
  ["promise", "promise|pinky|swear on", ["Pinky promise. My most expensive finger", "I promise. If I break it you get my dessert for a month"]],
  ["phone", "battery|charger|network|wifi|internet|signal", ["9 percent and living on hope", "My network has two bars and both are lying", "Use my charger. It’s in your bag. You stole it in March"]],
  ["hair", "haircut|hair|beard|makeup|skincare|salon", ["SHOW ME. Wait, did you cut it short? WAIT", "I liked it before, I’ll like it after, I’ll like it in a hat", "My hair today has main-character problems"]],
  ["clean", "clean(ing)?|laundry|dishes|room|bath|shower|iron", ["Laundry is just clothes going round in circles. Like us", "Take a bath! I can smell the distance", "I cleaned my room. I moved everything to one chair"]],
  ["news", "news|did you (hear|see|know)|have you (heard|seen)", ["No! Tell me. Is it gossip? Please be gossip", "I know nothing. I’ve been arguing with an auto driver", "Start from the beginning and do the voices"]],
  ["gossip", "gossip|drama|rumou?r|tea time|spill", ["I have put down my chai. Continue", "Names. Dates. What was everyone wearing", "I won’t tell anyone. (I’ll tell Kabu)"]],
  ["superpower", "superpower|if you could|if i was|if i were|if we were|what if", ["I’d pick teleporting. Obviously. I’d be in your kitchen by now", "If that happened I’d scream, then ask for a snack", "I like this game. Yes. No. Only on Sundays"]],
  ["worm", "worm|would you still love me", ["Yes. I’d get you a tiny hat and a nice pot of soil", "If you were a worm I’d cancel all my fishing plans"]],
  ["money", "rich|lottery|salary|crypto|bitcoin|stocks?|invest|trading", ["I invest in samosas. The returns are immediate", "If I win the lottery I won’t tell you, but there’ll be signs. Helicopter signs", "Please don’t ask me about stocks. I once panic-sold a chair"]],
  ["kabuq", "feather|seeds|bird", ["Kabu says hello. He also says you owe him seeds"]],

  /* ---------- Attitude ---------- */
  ["swear", "fuck|shit|bitch|asshole|bastard|damn|chutiya|bc|mc|bhenchod|madarchod|gandu|saala|kutta|kamina", [
    "LANGUAGE. Kabu is a child", "You kiss me with that mouth?", "Wow. Somebody needs a snack and a nap", "I’m telling your mom. I have her number", "Put one rupee in the swear jar. We’re funding a wedding at this point",
  ]],
  ["stupid", "(you|u|youre|you are|ur) (are )?(so )?(stupid|dumb|idiot|mad|crazy|annoying|boring|weird|useless|ugly|fat|lazy|cringe|pagal)|idiot|stupid|shut up|stfu|pagal|get lost|go away|loser", [
    "And yet you’re still typing to me. Who’s the real idiot", "Ouch. I’m putting that in my diary. The sad section", "I’m not annoying, I’m limited edition", "Shut up? ME? You’d miss me in four minutes", "Your idiot, though", "I’ll go away. Dramatically. Slowly. Looking back. Are you stopping me?",
  ]],
  ["ignore", "why (arent|are) you (not )?(reply|replying|ignoring)|reply (me|fast|to me)|answer me|hello\\?|you there|are you there|anyone|why so late|seen zone|left me on (seen|read)", [
    "I’M HERE. I was typing. With thumbs. They’re only human", "I dropped my phone on my face. Give me a second", "I saw it, I replied in my head, I forgot to use my hands", "I was gone for nine seconds. NINE",
  ]],
  ["bro", "bro|bruh|dude|bhai|buddy|mate|man$|sir|madam|boss$", ["Did you just call me bro? After everything?", "Bhai?? BHAI?? I’m going to lie down", "Yes, sir or madam, your complaint has been registered", "Dude me one more time and I’m changing your contact name"]],
  ["baba", "babe|jaan|jaanu|sweetheart|honey|darling|love$|cutie|cutiepie|shona|babu", ["Yes? What do you want. You want something", "Okay who are you and what have you done with {me}", "Say it in a voice note. I need it for my records", "That’s me. I’m jaan. Continue"]],
  ["lol", "lol|lmao|rofl|haha+|hehe+|hihi|hahah.*|😂|🤣|funny|thats funny", ["I know. I’m wasted on this job", "Did you actually laugh or just breathe out of your nose?", "Write that down, I’ll never be that funny again", "Thank you, I’ll be here till the last metro"]],
  ["thanks", "thank|thanks|thx|ty|dhanyavad|shukriya", ["You’re welcome. I accept cash, hugs and momos", "Anytime. Except before 9 am", "So polite. Who raised you? Tell them good job"]],
  ["k", "k|kk|okay|ok|hmm+|hm+|^oh+$|acha|accha|fine|alright|cool|nice|theek hai|thik hai|i see|whatever", [
    "“{raw}”? That’s it? That’s the message?", "Wow. A whole {n} {letters}. I feel spoiled", "That “{raw}” had layers. I’m unpacking them", "Are you “{raw}” okay or “{raw}” we-need-to-talk?", "I wrote you a novel and you gave me a “{raw}”",
  ]],
  ["yes", "yes|yeah|yep|yup|haan|ha|han|ji|sure|of course|ofcourse|definitely|absolutely|true|right|exactly|same", ["Good. I’ve forgotten the question but I like the energy", "Agreeing with me. Look at you, growing", "See? We’re one brain in two cities", "Yes to what? I’m saying yes back just in case"]],
  ["no", "no|nope|nah|nahi|nahin|never|not really|na", ["No? NO? In this economy?", "Okay but have you considered: yes", "I’ll pretend the network ate that", "Rejected by my own partner on a weekday"]],
  ["why2", "why (are|do|did|is|dont|wont|cant|would|should)", ["Because the universe has a sense of humour and it’s bad", "I’ve asked myself that in the shower many times", "Long answer: childhood. Short answer: also childhood", "Why not? I’m adorable and unsupervised"]],
  ["why", "why|kyu|kyun|but why|why not|how come|reason", ["Because I said so, and I’m adorable", "Why not? See, I can also answer with a question", "Science. Don’t look it up", "Some things are beyond us. Like why you own four chargers and find none"]],
  ["bye", "bye|goodbye|see (you|ya)|cya|ttyl|talk (later|to you later)|gotta go|got to go|have to go|brb|leaving", ["Bye! No you hang up. No YOU hang up", "Already? I had three more jokes. Two were bad", "Okay go. Text me when you reach. Even if you’re just going to the kitchen", "Bye. I’ll be here, staring at the wall with love"]],
  ["test", "test|testing|check|123|mic test|abc", ["Testing testing. Yes, I’m working. Are YOU?", "1 2 3, mic check, is this relationship on?", "Test passed. You get one kiss, redeemable in {days}"]],
  ["wow", "omg|oh my god|wow|whoa|damn|really|seriously|for real|are you serious|no way|wait what|what the|huh|kya|sach", ["I KNOW", "Right? I sat down when I heard", "Serious as a Monday", "Would I lie to you? (I told you I like your playlist)"]],
  ["guess", "guess what|guess who|guess", ["What. WHAT. Don’t do this to me", "You got a dog. You got a raise. You got a dog a raise", "I’m guessing it’s food"]],
  ["idk", "idk|i dont know|dont know|no idea|not sure|maybe|perhaps|kinda|pata nahi", ["Confidence! I love it", "“{raw}”, says the person who picked the restaurant for forty minutes", "That’s a no wearing a hat", "We’ll figure it out. Badly, but together"]],
  ["nothing", "nothing|nvm|never ?mind|forget it|leave it|kuch nahi", ["“Nothing” is the scariest word in this relationship", "Oh no. A nothing. Tell me the something", "I will NOT forget it. I’ve cleared my evening for it"]],
  ["metoo", "me (too|also|neither)|same here|samee?", ["See, this is why it works", "Twins. But romantic. But not twins", "Copycat"]],
  ["stopit", "stop( it)?|enough|dont|bas", ["Make me", "I’ll stop when you stop smiling", "Okay. Stopping. …I’ve started again"]],
  ["good", "good|great|perfect|awesome|amazing|lovely|super|mast|badhiya", ["Good? Just good? I’ll take it", "Look at us. Functional", "I’m adding that to my reviews. Five stars, one word"]],
  ["listen", "you never (listen|reply|call|text|care)|listen to me|pay attention", ["I’m listening! What were we talking about", "I heard every word. Test me. Don’t test me", "I’m all ears. Well, two ears and a lot of feelings"]],
  ["hi", "hi+|hey+|hello+|helo|hlo|hii+|yo+|hola|namaste|namaskar|bonjour|ello|heya|oye|oi|suno|listen", [
    "Hi! I was just about to text you. I wasn’t, but it sounded nice", "Hello you", "Hey! Did you eat?", "Hi hi hi. Okay that was too many", "Oh look who remembered they have a partner", "Heyyy. What did you break?", "Hi, stranger. Just kidding, I know your shoe size",
  ]],
];

/* ---------- When they have just asked you something ---------- */
const ANSWERS = {
  food: { yes: ["Good. What was it? Describe it like I’m starving", "Proud of you. Now water", "Without me? Okay. I’ll be brave"], no: ["{me}. Go. Eat. Now. I’ll wait. I’m counting", "NO? Drop the phone and find a roti", "I’m {km} away and I can hear your stomach"], any: ["That’s not a meal, that’s a cry for help", "Acceptable. Barely", "Hmm. And a vegetable? Any vegetable? Wave at one?"] },
  fine: { yes: ["Good. Stay exactly like that", "Lovely. I’ll allow it"], no: ["What happened? Tell me. I’ve cancelled everything. I had nothing, but I’ve cancelled it", "Come, sit, complain. I’ll nod"], any: ["Noted. And did you drink water", "I’m listening. I’m nodding. People are looking at me"] },
  better: { yes: ["Good. I’m still holding your hand. Emotionally", "That’s my person"], no: ["That’s okay. It doesn’t have to be fixed tonight. I’ll stay", "Then we sit with it. Two cities, same bench"], any: ["I’m glad you told me. Keep going, I’m not going anywhere", "That sounds heavy. Put some of it down here", "If it stays this heavy, tell someone close to you too. You deserve a real hug, not just a text"] },
  any: { yes: ["I knew it", "Good answer. It was the only one I’d accept"], no: ["Shocking. I’ll need a minute", "Fine. FINE. I’m not upset. I’m a little upset"], any: ["Interesting. Go on", "I’ve written that down. I’ll bring it up in a fight in 2029"] },
};

/* ---------- When it isn't really a sentence ---------- */
const ODD = {
  smash: ["Are you drunk?", "Did you just sit on your phone?", "Is that Wi-Fi password or a feeling?", "Blink twice if a cat is on your keyboard", "I ran that through a translator. It said “send help”", "Are you falling asleep on the keyboard?", "Beautiful. I’ll get it tattooed", "Say that again but with vowels", "{me}, put the phone down and drink some water", "My grandmother types like that and she’s wearing the wrong glasses", "“{raw}”. Powerful. I felt that", "Who taught you to type, a pigeon? KABU, is that you?"],
  smashAgain: ["Okay now I KNOW you’re drunk", "You did it again. Should I call someone?", "At this point I’m just impressed", "I’m telling everyone at the wedding about this", "Is this a code? Are you being kidnapped? Type one normal word"],
  salad: ["Are you drunk? Those are words, but they’ve never met each other", "I understood all the words and none of the sentence", "Is this a poem? A shopping list? A threat?", "Did autocorrect win, or was that on purpose?", "I’d like to buy a verb, please", "That sentence needs an adult"],
  caps: ["WHY ARE WE SHOUTING", "I CAN HEAR YOU. THE WHOLE METRO CAN HEAR YOU", "Inside voice, please. We’re in a relationship", "Your caps lock and I need to have a word"],
  same: ["You said that already. I’m not a vending machine", "Copy, paste. Is this how you talk to all your partners?", "Déjà vu. Or you’re stuck. Try unplugging yourself", "Third time’s the charm? It was not"],
  fast: ["Slow down, my phone is vibrating off the table", "One message at a time, I have two thumbs", "Breathe. I’m not going anywhere. I’m literally stuck on a train"],
  oneword: ["“{raw}”? One word? Use it in a sentence", "“{raw}”. Is that a place, a snack or a threat?", "I looked up “{raw}”. It had a picture of you, confused", "Bless you"],
  long: ["I read all of that. Twice. I need a chai and a chair", "That’s not a text, that’s a podcast", "Chapter one was strong. I have questions about chapter three", "I love that you told me all that. Short answer: yes. Long answer: also yes"],
  emoji: ["Use your words, {me}", "I don’t know what that means but I’m blushing", "That tiny face has more range than most actors", "Same", "I’d send one back but I want you to work for it"],
  question: ["???", "That’s a question mark. Where’s the question?", "I’m also confused. We have so much in common"],
  dots: ["Don’t dot dot dot me", "Those dots are very loud", "What. WHAT. Say it"],
  number: ["Is that a phone number, a rating or a cry for help?", "{raw}? Out of what?", "Okay accountant"],
  link: ["I’m not clicking that. My cousin clicked one and now he’s a prince in debt", "A link? Summarise it in four words and a sound effect", "Is this a meme? It’d better be a meme"],
  hindi: ["अरे वाह, हिंदी में! Kabu बहुत इम्प्रेस हुआ", "इतनी शुद्ध हिंदी? मम्मी पास में हैं क्या?", "खाना खाया? पहले वो बताओ"],
  photo: ["Zooming in. Zooming in more. Okay, I like it", "This is going straight to my “reasons I smile at my phone” folder", "Nice! Why am I not in it?", "Send more. I’m building a museum", "I showed this to the person next to me. They nodded politely"],
  maths: ["Do I look like a calculator? …It’s {sum} though", "{sum}. I used my fingers. And someone else’s", "{sum}. See? Beauty AND brains", "It’s {sum}. Now you owe me one hug for emotional labour"],
  zero: ["You can’t divide by zero. I tried to divide my attention once, same result"],
};

/* ---------- Anything else ---------- */
const FALLBACK = {
  who: ["Who? The neighbour. It’s always the neighbour", "I know who. I’m not telling. I’ve been sworn to secrecy by a biscuit", "Someone with worse shoes than us"],
  what: ["What indeed. I’ve been asking myself that since 2019", "That’s above my salary", "I have an answer but it’s going to start a fight", "Let me think about it dramatically, near a window"],
  when: ["Soon. Which in our language means nobody knows", "Tuesday. I say that about everything", "Right after I find my other sock"],
  where: ["Wherever you left it. It’s always where you left it", "Behind the fridge. Everything is behind the fridge", "I’d tell you but then you’d go without me"],
  how: ["Slowly, then all at once, then with a nap", "With love, patience and a YouTube tutorial", "Very carefully, and with someone else holding the ladder"],
  which: ["The left one. Trust me. Don’t ask why", "Both. Life is short", "Whichever one you’re not going to complain about later"],
  can: ["I can, I could, I might. Ask me after food", "For you? Yes. Will it go well? No", "Depends. Is there a snack at the end?"],
  do: ["I do. I also don’t. I’m complicated and cute", "Only on weekends", "I do now, because you asked nicely"],
  are: ["Always. Except Mondays", "I’m whatever keeps you replying", "Define that. Actually don’t, I’m enjoying the mystery"],
  will: ["I will. I’ve said it now, it’s legally binding", "Yes, right after chai", "I will if you will. You first"],
  ask: ["Good question. I’m going to answer a different one: yes, I miss you", "You ask such serious questions for someone with that handwriting", "I need to phone a friend. You’re the friend. What’s the answer?", "Let me consult the pigeon||He says no comment"],
  // {x} is what you said, turned around: “I am tired of rain” becomes “tired of rain”
  iam: ["You’re {x}? Since when? Does your mother know?", "{X}? That’s the most you thing you’ve ever said", "Of course you’re {x}. I’d be worried if you weren’t", "Okay, {x}. I’m writing that on your birthday card"],
  ihave: ["You have {x}? Share. Or don’t. I’ll just sit here", "{X}. And you’re telling me only NOW?"],
  iwant: ["You want {x}? I want a nap and world peace. Let’s see who gets theirs first", "{X}, noted. Anything else, your highness?", "If I bring you {x}, do I get a hug?"],
  iwantto: ["You want to {x}? Okay. Shoes on, I’ll hold the bags", "To {x}? Without ME?", "Then {x}! Life is short. Send photos"],
  ithink: ["You think {x}? You were thinking? Without supervision?", "I’ve always thought the opposite, just to keep us exciting"],
  statement: [
    "I told this to the person next to me and they moved seats", "Tell me more. I’ve put on my listening face", "This is why I save our chats", "You say things like that and then wonder why I stare at my phone", "I have so many questions and no follow-up plan", "Noted. I’ll bring it up at the worst possible moment", "Hmm. I agree with the first half. Maybe not the words, but the spirit",
    "That’s either very wise or you haven’t eaten", "My thoughts exactly. Well, not exactly. I was thinking about fries", "You’re so confident. I love that for us", "I nodded at my phone. People saw", "And then what happened? Don’t stop there", "Okay but how does this affect ME", "If you were here I’d make the face. You know the face", "I’m putting that on a mug", "Sometimes I don’t understand you and it’s my favourite part",
  ],
};

/* ---------- When they start the conversation ---------- */
const STARTERS = {
  all: ["I just saw someone with your exact walk and nearly said hi to a stranger", "Quick question. If I was a vegetable, would you still love me?", "I had a whole conversation with you in my head. You were very rude", "Guess who wore two different socks today", "Someone’s ringtone is our song. I’m being so normal about it", "Reminder: you owe me one hug, two fries and an apology from March", "I’m bored. Say something scandalous about your neighbours", "Did you eat? Don’t lie, I can tell from your typing", "A child just called me uncle or aunty. I’m not okay", "What if we opened a momo stall. I’m 80 percent serious", "The person next to me is reading our chat. Say hi to them", "I have five minutes. Entertain me"],
  m: ["I spent an hour choosing between two whites. They were the same white", "Sending you a voice note in my head. It’s seven minutes long"],
  w: ["New joke. What’s a train’s favourite snack? Chew chew. Please don’t leave me", "Did you eat? This is your scheduled reminder"],
  o: ["Cloud report: one looks like your nose", "I have a second dinner planned and nobody to defend me"],
};

/* ---------- At the movies ---------- */
const CINEMA = {
  sit: ["Scooch over, you’re in my seat", "I’m here! I brought imaginary popcorn", "Made it. Did I miss the part where nothing happens?", "I’m here. If you talk through it I’m telling Kabu"],
  start: ["Shhh it’s starting", "Phones down. Not yours. You need yours", "Okay I’m ready. I’ve got a blanket and opinions", "Three minutes till you fall asleep. Starting the clock"],
  during: ["Wait, who is that? Was that the same guy?", "I would NOT have gone in there", "If that was us you’d have tripped by now", "I’m not crying, the train is dusty", "The lighting in this scene is doing more work than me", "You’re being very quiet. Are you asleep", "Nobody has a job in movies. How do they pay rent", "This is the part where you’d steal my popcorn", "I have a theory. It’s wrong but I have it", "They could solve this with one text message", "Why is it always raining when people have feelings", "I like their house. Let’s steal their house", "He’s been standing there for a while. Is he okay", "We’d have kissed by now. Just saying", "Pause in your head. Admire me. Continue", "That was us in 2022", "I’m holding your hand. You can’t feel it but I’m committed"],
  hindi: ["A song is coming. I can feel it in my shoulders", "How did their clothes change five times in one song", "Every problem here is one honest conversation long", "The mother knows. The mother ALWAYS knows"],
  classic: ["Everyone is so well dressed. I’m in pyjamas", "I love old movies. Nobody is checking their phone. Unlike you", "People used to just… walk up and talk to each other?"],
  golden: ["They talk so fast. Is everyone late for something?", "I want to say “darling” like that just once", "Why does nobody in old films have a normal-sized kitchen"],
  english: ["Their coffee cups are empty. You can always tell", "They met four minutes ago and now it’s love", "New York apartments are not that big. Lies"],
  react: ["Right?? RIGHT??", "That face is exactly my face", "Same. Out loud. On a train", "You felt that too? Good, it’s not just me"],
  pause: ["Why did you stop, it was getting good", "Bathroom or snacks? Bring me snacks", "Pausing now is a crime"],
  play: ["And we’re back", "Okay shh. Shhh. SHH"],
  end: ["That movie though. I have fourteen thoughts. Call me", "Okay, rate it. I’m giving it 8, minus one because you weren’t next to me", "I’m not over it. I’ll be thinking about that ending in the shower"],
};
const CINEMA_WORDS = [
  ["boring", "boring|slow|sleepy|falling asleep|yawn|when will it end|skip", ["You picked it! I have the receipt", "Give it ten minutes. Or your attention. Whichever is smaller", "If you sleep I’m spoiling the ending"]],
  ["whois", "who is (that|this|he|she)|who(s| was) that|which one", ["That’s the one who’s lying. You can tell from the eyebrows", "I’ve no idea, I’ve been looking at their curtains", "The main one. No, the other main one"]],
  ["happened", "what happened|what did (he|she|they) say|i missed|whats going on|explain|dont (get|understand)|confus", ["You looked at your phone for TWO seconds", "Short version: feelings. Long version: more feelings", "He’s sorry, she’s sorry, nobody’s texting each other"]],
  ["spoiler", "spoiler|how does it end|ending|what happens (next|at the end)|seen (this|it) before", ["I’ve seen the trailer and cried, that’s all I can tell you", "They end up together or they don’t. That’s all you get"]],
  ["cute", "cute|aww+|so sweet|romantic|adorable|love this|like us|so us", ["So us. Except they’re on time", "Take notes. There will be a test", "I’m making a list of things you’ve never done in the rain"]],
  ["sadm", "crying|sad|tears|emotional|im not crying|sob", ["I have tissues. I’m holding one up to the screen for you", "Nobody told me I’d need water for this"]],
  ["popcorn", "popcorn|snack|hungry|food", ["I finished mine in the opening credits", "Pass the popcorn. Through the screen. Try"]],
  ["funnym", "lol|haha+|hehe+|lmao|funny|hilarious", ["I snorted. A stranger moved away", "Rewind that in your head, I want to laugh again"]],
  ["shh", "shh+|quiet|stop talking|be quiet|chup", ["You shh. I’m being atmospheric", "Fine. FINE. Not one word||Okay but did you SEE that"]],
  ["hotm", "hot|handsome|beautiful|pretty|gorgeous|good looking", ["Excuse me? I’m RIGHT HERE", "They have a team of forty people. I have one comb"]],
  ["goodm", "good (movie|film)|love this (movie|film|song|part|scene)|amazing|great (movie|film|scene)|nice (movie|film|song)", ["I have excellent taste. You’re welcome", "Saving this part for when I’m sad on a Tuesday"]],
  ["badm", "bad (movie|film)|worst|terrible|hate this|stupid (movie|film)", ["I’ve seen worse. I’ve seen you act in school plays. In my mind", "We suffer together, that’s the deal"]],
];

/* ---------- In the games ---------- */
const ARENA = {
  start: {
    any: ["Ready to lose?", "I’ve been training. My thumbs have a coach", "Loser sends dessert. I accept this in writing", "Good luck. You’ll need it. I won’t be sending any"],
    brain: ["If we get five out of five we’re legally one person", "Think like me. So, think about food"],
    likely: ["Be honest. But also be careful", "I already know my answers. They’re all you"],
    four: ["I go easy on cute people. You’re in trouble", "I see everything. I’m like a very pretty hawk"],
    momo: ["I was BORN for this", "Don’t touch the chilli. You’ll touch the chilli"],
    doodle: ["I drew that on a moving train, be kind", "It’s art. You wouldn’t understand. Guess anyway"],
    pillow: ["Okay. Serious faces", "I’ll be nice in this one. Only this one"],
  },
  "brain.match": ["See? Same brain", "Get out of my head. Actually stay", "That’s spooky and I love it"],
  "brain.miss": ["Who ARE you", "We need to talk about that answer", "I’m choosing to forget that"],
  "likely.them": ["ME? Based on WHAT?", "Slander. I’m calling my lawyer, who is also my mom", "Okay that’s fair. But rude"],
  "likely.me": ["At least you know yourself", "Growth. I’m proud", "Finally, some honesty in this house"],
  "four.block": ["Hey! I was USING that", "You saw that? You weren’t supposed to see that", "Rude. Correct, but rude"],
  "four.think": ["Hmm. Suspicious", "Interesting choice. Bad, but interesting", "That’s what you’re going with?", "Don’t rush me, I’m being brilliant"],
  "four.idle": ["It’s your turn. I’ve aged", "Hello? Did you go make tea?", "Take your time. I’ve only got one life"],
  "momo.chilli": ["You touched the chilli. I TOLD you", "Spicy! How’s your dignity?"],
  "momo.gold": ["GOLDEN ONE. Okay, show-off", "Save that one for me"],
  "doodle.wrong": ["No! Look at it with your HEART", "How is that your guess", "Squint. Now unsquint"],
  "doodle.right": ["YOU GOT IT. I’m a genius artist", "See? Museum quality"],
  "doodle.gaveup": ["You gave up?? On my ART?", "I’m not upset. I’m signing it and selling it to someone who cares"],
  "doodle.draw": ["No pressure. I’ll be judging every line", "Take your time, Picasso"],
  "pillow.after": ["I read yours twice", "Okay now I miss you more, thanks for that", "I’m saving that one"],
  win: ["I let you win. It’s called love", "Rematch. NOW. That didn’t count, I sneezed", "Enjoy it. Screenshot it. It won’t happen again", "I demand a recount"],
  lose: ["I WIN. Please hold your applause", "That’s dessert you owe me. Two spoons, both mine", "Don’t cry. Okay, cry a little", "I’d say good game but it was mostly me"],
  draw: ["A draw? We’re too in love to fight properly", "Nobody wins. Story of our pizza orders"],
  after: ["One more? One more. Just one more", "That was fun. You’re less terrible than I remember"],
};
const ARENA_WORDS = [
  ["cheat", "cheat|cheater|cheating|not fair|unfair|no fair", ["It’s not cheating if I’m cute", "I’m not cheating, I’m just better and louder", "Show me the rule. There’s no rule. I checked"]],
  ["rematchg", "rematch|again|one more|another", ["Always. I’ve cancelled my evening", "Again? You like suffering"]],
  ["easy", "easy|too easy|youre bad|you suck|noob|i(ll| will) win|gonna win|beat you|destroy|im winning|i won|i win", ["Big words from someone who lost to a pigeon", "Talk after you win, champion", "I’m writing that down to read at your defeat"]],
  ["hint", "hint|help|clue|what is it|tell me the answer|answer", ["Hint: it’s the right one", "Hint: not that", "I could help you. I could also watch. I’m going to watch"]],
  ["hurry", "hurry|fast|quick|your turn|come on|jaldi|waiting", ["Genius takes time", "I’m thinking! You can’t rush a masterpiece"]],
  ["ohno", "oh no|nooo*|noo+|damn|argh|ugh|shit|wtf|what\\?", ["OH YES", "That sound you made? Delicious"]],
  ["ggg", "gg|good game|well played|nice (one|move)", ["Thank you, I practise on strangers", "You too. I hated that. Again?"]],
];
