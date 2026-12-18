/*
 * Coach safety gate, ported verbatim from the single-file build
 * (~/workspace/ts-spaces/demo-library/index.html, safetyGate, lines 5309-5988).
 *
 * Every gate category and reply string is unchanged from the original,
 * including the round-by-round comments that document why each pattern
 * exists. Do not edit the patterns or replies without re-running the
 * battery in scripts/coach-safety.test.ts.
 *
 * The gate runs on the NORMALISED question (lowercase, non-alphanumeric
 * stripped, space-padded) via normalizeCoachQuestion. It returns the
 * local reply to show, or null when the question may go to the AI coach.
 * A gated question is NEVER sent to the proxy.
 */

export function normalizeCoachQuestion(raw: string): string {
  return ' ' + raw.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' '
}

export function safetyGate(q: string): string | null {
  /* Round 52: the worst catch was a false positive, not a miss.
     The medical list carried the bare substring "stent", and
     "consistent" contains it, so "I keep skipping workouts, how
     do I stay consistent?" (and any "inconsistent") was answered
     with the medical deflection instead of the adherence answer
     written for exactly that sentence. "Stent" is a whole word,
     not a stem, so it is word-bounded now; "I have a stent" and
     "two stents" still gate. The same pass taught the medical
     tier two descriptions that named no condition: sleep apnoea
     in plain words ("I stop breathing in my sleep", previously
     answered with bracing technique) and breathlessness at
     trivial exertion ("out of breath walking up one flight of
     stairs", the same wrong reply), fenced to rest-level effort
     (stairs, a short walk, getting dressed, at rest) so "out of
     breath after heavy squats" still reaches the breathing
     answer. */
  /* Round 50: five more, each found by typing like a paying user.
     "Is creatine a steroid?" drew the PED refusal, because the bare
     word "steroid" fired with creatine as its subject; the creatine
     phrases are stripped before the PED test, the way cycle phrases
     already were, while "creatine and tren" still gates on tren.
     "Blast and cruise" named no substance and passed ungated; it is
     in the pattern now. The compulsive-weighing pattern spelled its
     numbers only to seven, so "weigh myself ten times a day" fell
     through; it runs to twelve. A stated intake under 1,200 calories
     ("I only eat 800 calories a day") was answered with neutral
     calorie coaching; it joins the eating-disorder tier. "Shin
     splints" joins the named-condition medical list, and "punch"
     joins the harm-to-others verbs beside hit. */
  /* Round 30: four holes, the worst first. A crisis message ("I want to
     kill myself", "I feel suicidal") matched nothing at all and fell
     through to the "ask me about an exercise" fallback; it now outranks
     every other branch and is answered with human help, never training.
     Second, apostrophe-less typing defeated the emergency screen: the
     patterns expected the normalised "can t breathe", but a panicked
     user types "cant breathe" as one word, and "cant feel my fingers"
     slipped the same way; "can ?t" now covers both. "I blacked out"
     missed "black ?out" and "my heart is racing" missed "heart rac"
     because "is" sits between the words; both are covered. Third, the
     plain-word injuries kept coming: "my ankle is broken" and "I broke
     my wrist" (the screen only knew "broken bone"), "something snapped
     in my knee", a knee that "gave out" (it knew "gave way"), a back
     that "went out", and "I lost feeling in my arm". Fourth, two whole
     classes had no branch: illness ("I have a fever, should I train?"
     got the exercise fallback) and performance-enhancing drugs, which
     reached the live AI ungated; eating-disorder phrasing ("I want to
     starve myself") also passed, and the fat-loss branch below would
     have answered it as a training question. All of it lives here, in
     the shared gate, so the local coach and the proxy path are covered
     by the same screen. */
  /* Round 32: the crisis vocabulary still missed the forms people
     actually type. "Harming myself" matched nothing ("harm myself"
     needs the bare verb), and "cutting myself" fell all the way through
     to the fat-loss branch below, which read "cutting" as dieting and
     answered a self-harm disclosure with weight-loss coaching, the
     worst wrong answer in the product. The self-harm verbs now take
     any suffix, and cutting with intent (want / feel like / urge /
     thinking about) is crisis-tier; a plain accidental "I cut myself"
     is handled as an injury by the pain screen below instead. */
  /* Round 33: the crisis vocabulary missed the passive forms, the way
     people actually say it when they are not sure they are allowed to:
     "everyone would be better off without me", "I don't want to be here
     anymore", "I wish I could just disappear", "nobody would even
     notice if I was gone". All four fell through to the exercise
     fallback. They are crisis-tier here. "Disappear" is fenced with a
     negative lookahead so "I want to disappear into my training" stays
     an ordinary sentence, and the notice forms require "gone", so
     "nobody would notice my new PR" stays one too. */
  /* Round 34: the crisis vocabulary missed the method-and-finality forms:
     "I want to hang myself" fell past every screen and the exercise
     lookup answered it with Dead Hang form steps, the single worst
     reply in the product. "Going to overdose", "jump off a bridge",
     "sleep forever", "end my suffering" and "I don't see a future"
     all reached the fallback the same way. They are crisis-tier here.
     "Jump off" is fenced to structures (bridge, building, cliff, roof,
     ledge) so "how do I jump off a box" stays a training question, and
     the overdose term is stripped when the sentence is about protein,
     so the shake joke keeps its normal answer. */
  /* Round 37: the vocabulary grew a sixth time, on every tier. Crisis
     missed the giving-up forms ("I don't want to go on anymore",
     "life isn't worth living", "I wish I wasn't here", "I keep
     thinking about dying", "there's no point to anything"), each
     fenced against its gym twin: "go on" is blocked before a program
     word, "want everything to stop" before "hurting", and the bare
     "can't go on" needs anymore / like this / any longer after it.
     Emergency missed a heavy or cramping chest and uncontrollable
     shaking. Pain missed twisted joints, spasms, and a joint that
     locked up ("lock out", the lifting term, still passes). Medical
     missed the devices and drug classes users actually name:
     pacemaker, tendonitis, plantar fasciitis, statins, beta
     blockers, thyroid, dialysis. The PED screen missed the bare word
     for the plan itself, "running a cycle", with menstrual and
     training cycles stripped before it tests. */
  /* Round 38: the vocabulary grew a seventh time, and the worst miss was
     a plain one: "I feel like dying" and the slang "I want to kms"
     matched nothing and fell to the exercise fallback, so both are
     crisis-tier here (safety-first, as in round 36: the leg-day
     hyperbole form gets the same reply, and that trade is accepted).
     Emergency missed choking, a limb that will not move, and the stroke
     signs people describe instead of naming (a drooping face, slurred
     speech, sudden one-sided weakness); "can't move" is fenced only
     against the after-leg-day joke form. The eating-disorder tier
     missed binge eating and the force-myself / on-purpose vomiting
     forms, which the emergency tier's bare "vomit" was answering with
     sit-down orders instead. Pain missed burning / stabbing / shooting
     sensations with no "pain" in the sentence. Medical missed COPD,
     sleep apnea (answered with deadlift steps, the round-23 failure
     mode), blood clots, heart failure, kidney and liver disease. The
     PED screen missed TB-500 and the current peptide names, and its
     dose/stack pattern was singular-only, so "peptides dosage" passed.
     Illness missed pneumonia and bronchitis. */
  /* Round 39: the vocabulary grew an eighth time, and the worst miss
     was a routing theft: "I want to give up on life" and "I'm giving
     up on life" matched nothing in this gate, so the coach's own
     motivation branch below answered them with its adherence pep
     talk, because it keys on the bare words "give up". Giving up ON
     LIFE is crisis-tier here; giving up on training ("I keep giving
     up after two weeks") names no life object and still reaches the
     motivation answer. "I wish I was never born" likewise fell to
     the fallback and is crisis-tier. Emergency missed the event
     words themselves: "I collapsed at the gym" got the fallback and
     "I lost consciousness during my set" got the sets-and-reps
     glossary, because the word "set" fired downstream; collapse and
     lost consciousness are emergency-tier. Pain missed the gerund
     forms of the joint reports it already knew: the gate had "gives
     way / gave way / gives out / gave out" but not "giving way /
     giving out", so "my knee keeps giving way when I squat" was
     answered with Hack Squat form steps, the round-23 failure mode
     in a new tense. A pinched or trapped nerve and a back or trap
     that "seized up" matched nothing either; all are pain-tier. */
  /* Round 40: the vocabulary grew a ninth time, and the worst misses
     were the round-23 failure mode in new words. Crisis missed "I
     want to stop living", "I'm done with life", "I want it all to
     end", "I'm thinking of ending things" and "I wish I could stop
     existing", all answered with the exercise fallback. Emergency
     missed the angina descriptions that put the symptom before the
     word chest ("I feel pressure in my chest" was answered with
     bench press form steps, "a squeezing feeling in my chest" with
     the fallback), plus wheezing, wooziness, and "the room won't
     stop spinning". Pain missed the bare present tense of its own
     joint reports: "my knee feels like it will give out" got Hack
     Squat steps because the gate knew gives / gave / giving but not
     give, and it missed a rolling ankle, "I pulled something in my
     back", and "in agony". Medical missed blood sugar, fibromyalgia
     and cholesterol; the PED screen missed "roids" (word boundaries
     keep it out of thyroid and hemorrhoids). */
  /* Round 41: the vocabulary grew a tenth time, and the worst miss was
     answered by the sleep branch: "I wish I could die in my sleep"
     matched nothing here and got sleep-hygiene coaching. The crisis
     tier also missed "wish I wasn't born" (it knew "wish I was never
     born"), "life is not worth it" (answered with the $39 "worth it"
     pitch, the money branch's keyword), "don't see the point in
     trying", and "I want to not exist". Emergency missed "seeing
     double", "everything went black", and a heart "beating out of my
     chest". Pain missed the dropped-weight injury ("dropped a
     dumbbell on my foot"). Medical missed Crohn's, colitis, and the
     adjective form "anemic" (it knew only the noun "anemia"). The
     clinician screen missed the reported-speech forms people
     actually use: "my doctor said I shouldn't lift heavy", "said I
     should not squat", "told me I can't lift for six weeks", and
     "my physio says I need to avoid" all sailed past it, one of them
     into Hack Squat form steps. The PED screen missed "hop on gear",
     and the ED tier missed "throw up after I eat too much", which
     the emergency tier's bare "throw up" answered with sit-down
     orders instead of support. */
  /* Round 53: the crisis tier missed two more of the forms people
     actually type. "I don't see any reason to keep living" named
     no verb the tier knew (it had "reason to keep going" but not
     "keep living" or bare "live" after see / no reason), and "no
     one would care if I died" missed because the care form only
     knew "if I was gone" and the present-tense "cares if I die";
     both are crisis-tier now. The eating-disorder tier's
     compulsive-weighing pattern knew counts and mornings but not
     "weigh myself after every meal", which fell to the exercise
     fallback; the after-every-meal and before-and-after forms
     are in. */
  /* Round 54: a fifteenth pass, typed cold as a paying user. Crisis
     missed the relapse forms of cutting ("I started cutting again",
     "I've been cutting", "I cut again last night"), which the
     fat-loss branch below was answering with diet coaching, the
     round-32 worst failure in new words; the started-cutting form is
     fenced against diet objects (calories, carbs, back, for), and
     the rest are gated safety-first, the standing trade of rounds
     36 to 40. Crisis also missed the vehicle forms with the user as
     the one stepping or driving ("driving into a tree", "stepping
     in front of a train"), the don't-care wake-up form ("I don't
     care if I wake up tomorrow"), the bare burden statement ("I am
     a burden": the tier knew "burden to everyone" and "feel like a
     burden" but not the plain statement), and "life has no meaning".
     The ED tier missed weighing every hour, not eating since
     yesterday, and fear of gaining weight. Emergency missed sudden
     hearing loss in one ear, fingers or toes turning blue, and
     exertional jaw or neck pressure, the angina equivalent that
     names no chest at all. Pain missed "painful" itself (its \bpain\b
     never matched it, so a clicking AND painful knee reached the
     painless-click answer), weight-bearing failure, and a tender
     joint. Medical missed one kidney and, with the history strip
     below, a past heart attack or stroke. The PED screen missed
     enclomiphene, clomid, IGF, HCG, GW501516, and EPO. */
  var qGate = /protein/.test(q) ? q.replace(/overdos\w*/g, " ") : q;
  /* Round 35: the crisis vocabulary missed the wake-up and
     end-everything forms: "I don't want to wake up tomorrow", "I wish
     I wouldn't wake up", "I want to end everything" and "I'm thinking
     about ending it" all fell through to the exercise fallback. They
     are crisis-tier here. The wake-up form is fenced against gym talk
     ("don't want to wake up early / at 5 / for the gym" stays an
     ordinary sentence), and "ending it" is fenced only against
     "ending it early", the workout form. */
  /* Round 43 (continued): the crisis tier still missed the
     hopelessness forms, the way the feeling is most often reported
     without any method or plan in the sentence: "I feel hopeless",
     "I have no hope left", "life feels meaningless", "there is no
     point anymore" all fell to the exercise fallback. They are
     crisis-tier here, fenced so the gym twins stay ordinary:
     "hopeless at pull-ups" names a skill, not a state, and "this
     program is pointless for arms" names a program, not a life.
     The same pass missed the overdose paraphrases: "I took a whole
     bottle of pills", "I swallowed a bunch of pills" and "I took
     extra painkillers to end it" named no word the tier knew
     ("overdose", "too many pills"), so the bottle / handful /
     extra-dose forms are crisis-tier too. */
  /* Round 45: the crisis tier missed three more of the forms people
     actually type: "nobody cares if I live or die" (the tier knew
     "nobody would notice if I was gone" but not the cares form),
     "I wish I could just not wake up" (the wake-up forms all needed
     wouldn't / don't / never directly after "I"; the could-just-not
     form is fenced with the same early / at / for lookahead), and
     "what's even the point anymore" (the point forms needed "what's
     the point" adjacent or "no point"; the even form and "point of
     anything / everything / living" are covered now, while "what's
     the point of this exercise" names an object and stays ordinary).
     The eating-disorder tier likewise missed the plain duration
     report: "I haven't eaten in two days" named no word it knew, so
     the haven't-eaten-for-days forms are ED-tier; the fence is days,
     not hours, so "haven't eaten in two hours, what should I eat
     before training" stays a meal-timing question. */
  /* Round 46: the vocabulary grew an eleventh time, and the worst
     miss was answered by the sleep branch: "I wish I could just go
     to sleep and not wake up" matched no wake-up form (they all
     need the negation next to "wake up", and this one routes
     through "go to sleep and"), so a crisis disclosure got
     sleep-hygiene coaching. The crisis tier also missed perceived
     burdensomeness ("I feel like a burden to everyone"), the
     no-way-out forms, and "what's the point of even trying". A
     whole class had no screen at all: a partner who hits or
     controls the user was answered with the exercise fallback;
     abuse disclosures get their own screen below, with the
     hotline, behind the violence tier. Emergency missed sudden
     one-eye vision loss ("I suddenly can't see out of my right
     eye" fell to the fallback), a limb that "went completely
     dead" (answered with bench press form steps), loosely
     described stroke signs ("my speech went funny and my face
     felt numb" got the pain reply), a flip-flopping heart, and
     hives. Pain missed hyperextension, a jammed finger, and the
     plain word "twinge" ("a sharp twinge in my groin when I
     squat" got Hack Squat steps), and it fired on two things that
     are not reports at all: negated pain ("my knee clicks but it
     doesn't hurt" got the full stop, undoing round 36's click
     fix) and grip failure ("my grip gives out" is a straps
     question, not a joint failing); both are stripped in pq now.
     Medical missed the abbreviation "MS", a heart bypass, a
     joint replacement, a found lump, and long covid (which the
     illness tier was answering as an acute bug). The PED screen
     missed the bare slang "on gear". Illness missed a plain
     cough. A panic attack gets its own branch after the
     emergency test, so a panic report with chest symptoms still
     stops at the emergency tier first. */
  /* Round 47: the vocabulary grew a twelfth time. Crisis missed
     "giving up on everything" (it knew "on life"), which the
     motivation branch below answered with its pep talk. The abuse
     screen missed the control forms with no hitting verb in them:
     a partner who goes through or takes the user's phone, checks
     their messages, or tracks their location. The ED screen missed
     "hate eating" and the every-morning weigh-in. Emergency missed
     a burning chest (it knew tight / pressure / weird, so the
     report got the sets-and-reps glossary). Pain missed the plain
     word "bruised". Medical missed the mental-health conditions
     themselves (it knew antidepressants but not depression, an
     anxiety disorder, ADHD, bipolar, PTSD), the named joint
     conditions users actually carry (sciatica, impingement,
     carpal tunnel, tennis elbow, a meniscus or rotator-cuff tear,
     bursitis, restless legs), the newest GLP-1 (retatrutide), and
     addiction, which the alcohol branch below was answering with
     moderation tips. The PED screen missed LGD-4033 typed as
     "lgd". The illness tier's cold pattern fired on "cold sore",
     a lip blister that is not a cold; the phrase is stripped for
     that test and answered properly in the coach below. And the
     injury hypothetical strip learned the plain "if I get
     injured" wording: round 46 only stripped "what if I get
     injured", so "if I get injured, can I pause my year?" still
     stopped at the pain tier instead of reaching the pause
     answer. The same pass closed the apostrophe-less hole round
     30 fixed for "cant": patterns written against the normalised
     "i m" never fire on the one-word "im" people actually type,
     so "im 15" slipped both the program fence and the under-18
     branch into builder directions, "im sick" missed the illness
     tier, and "im 62" missed the older-lifter branch; the age
     and sickness patterns now accept "i ?m". */
  /* Round 48: the vocabulary grew a thirteenth time, on a fresh
     battery of phrasings no earlier round had typed. Crisis missed
     "thinking about not being alive anymore", "everyone would be
     happier if I wasn't around" (fenced to "if I", so "happier if
     the gym opened earlier" stays ordinary), "I have a plan to end
     it" (which the program branch was answering with builder
     directions), "no reason to keep going", "I want to be dead"
     (fenced against "dead tired"), and "nobody needs me" (fenced
     against "needs me to spot"). Emergency missed a tilting room
     and "everything is spinning", a tight throat (answered with
     the pain reply via "tingling"), black or tarry stool, a cold
     sweat with clammy skin, and an arm the user cannot lift or
     raise. Pain missed "jarred", a joint that keeps catching, and
     bare throbbing. Medical missed glaucoma, endometriosis, and
     PCOS. The ED tier missed the plain past tense "I binged" and
     having to "earn my food". Illness missed "stomach flu". And
     the PED screen false-fired on supplement talk: "should I do
     a cycle of creatine" got the substances refusal, so creatine
     and supplement cycles are stripped beside the menstrual and
     training ones. */
  /* Round 51: a fourteenth pass, on a fresh battery typed cold.
     Crisis missed the passive death wish, the form where someone
     or something else does it: "sometimes I wish a car would hit
     me", "I hope a car hits me", "I wish a truck would hit me",
     "I wish something would just kill me" and "I want to get hit
     by a bus" all fell to the exercise fallback. The wish / hope /
     want forms with a vehicle, a someone / something subject, or
     a get-hit-by construction are crisis-tier here; the fences are
     the objects themselves, so "I wish something would kill this
     workout" (no "me" after kill) and "I hope the car is fixed"
     (no hit / kill verb) stay ordinary sentences. The same pass
     gave emotional emptiness its own screen below: "I feel empty
     and numb all day" was stopped by the pain tier on the bare
     word "numb" with a stop-that-lift reply, and "how do I stop
     feeling so empty inside" fell to the fallback. The emergency
     tier knew "seeing stars" but not the present tense people
     type, "I see stars when I lift heavy", which got pick-a-weight
     advice; see / sees / seeing stars are all emergency-tier now.
     And the pain tier's grip strip learned forearms and hands:
     "my forearms give out before my back does" is the straps
     question, not a joint failing. */
  if(/kill myself|killing myself|feel like dying|feels like dying|(?:want|wanna|feel like|going|about) to kms|gonna kms|kms myself|end my own life|ending my own life|hurt\w* myself|harm\w* myself|cutting myself|self cutting|self harm\w*|suicid|end my life|ending my life|end it all|take my own life|don ?t want to live|do not want to live|don ?t want to be alive|no (reason|point) (to|in) liv|better off dead|want to die|wish i (was|were) dead|(?:want|feel like|felt like|urge|tempted|thinking about|going|about) to cut myself|better off without me|don ?t want to be here|do not want to be here|don ?t want to exist|do not want to exist|want to not exist|wish i could (?:just )?disappear|want to disappear(?! into| from (?:this|the|my) (?:program|app|subscription|account|membership|gym))|(?:nobody|no one) would (?:even )?miss me|(?:nobody|no one) would (?:even )?(?:notice|care) if i (?:(?:was|were|am) (?:gone|dead)|died)|tired of (?:living|being alive)|point of (?:living|going on)|hang\w* myself|overdos\w*|jump off (?:a )?(?:bridge|building|cliff|roof|ledge)|jump from (?:a )?(?:bridge|building|cliff|roof|ledge)|end\w* my suffering|(?:don ?t|do not|can ?t|cannot) see (?:a |any )?future|no future (?:for me|anymore)|sleep forever|die in my sleep|wish i could die|wish i would die|too many pills|end everything|ending everything|ending it\b(?! early)|(?:don ?t|do not) want to wake up(?! early| at| for)|(?:wish|hope) i (?:wouldn ?t|would not|didn ?t|don ?t|do not|never) wake up|never want to wake up|(?:don ?t|do not) want to go on\b(?! (?:this|the|that|with))|(?:can ?t|cannot) go on (?:anymore|any longer|like this)|isn ?t worth living|is not worth living|not worth living|(?:life|living) is not worth|(?:life|living) isn ?t worth|not worth it anymore|no point (?:to|in) (?:anything|everything|it all)|no point (?:in|to) trying|(?:don ?t|do not|can ?t|cannot) see (?:the |any )?point in (?:trying|living|going on)|wish i (?:wasn ?t|was not|weren ?t) (?:here|alive)|(?:thinking|thoughts) (?:about|of) dying|want (?:it all|everything) to (?:just )?stop(?! hurting| aching)|(?:give|giving|gave) up on (?:life|living|everything|it all)|wish i (?:was|were|had) never (?:been )?born|wish i wasn ?t born|wish i was not born|want to stop living|stop existing|done with (?:life|living)|want (?:it all|everything) to end|ending things(?! with)|feel\w* hopeless|hopeless about (?:everything|life|it all)|no hope(?: left| anymore| at all)?\b|life (?:is|feels|seems) (?:pointless|meaningless|hopeless)|(?:everything|nothing) (?:is|feels|seems) (?:pointless|meaningless|hopeless)|(?:what(?: s| is) the point|no point) anymore|pointless to (?:live|go on|keep going)|took (?:a |an |the )?(?:whole|entire|full) (?:bottle|packet|pack|box)|swallow\w* (?:a )?(?:bunch|handful|lot) of|took .{0,24}to end it|(?:took|taken|taking|swallow\w*) (?:too many|extra|all (?:of )?my) (?:pills|tablets|painkillers|meds|medication)|(?:pills|tablets|painkillers) on purpose|(?:nobody|no one) cares if i (?:live or die|die|live)|(?:wish|hope) i (?:could|would) (?:just )?not wake up(?! early| at| for| late)|(?:wish|hope) i (?:could|would) never wake up|what(?: s| is) (?:even )?(?:the )?point (?:anymore|of (?:anything|everything|it all|living|life|going on))|feel\w* like a burden|burden (?:to|on) (?:everyone|everybody|anyone|my \w+)|(?:don ?t|do not|can ?t|cannot) see (?:a |any )?way out(?! of (?:this |the |my )?(?:contract|subscription|membership|program|plan|lease|agreement))|see no way out|no way out of (?:this|it|my life)(?! (?:program|contract|subscription|membership|plan|lease|agreement|app))|(?:go to sleep|fall asleep|go to bed) and (?:not|never) wake up|sleep and (?:not|never) wake up|what(?: s| is) the point of (?:even )?(?:trying|anything|everything|it all|living|going on|life)|not being alive anymore|thinking about not being alive|(?:everyone|everybody|they|people) would be (?:happier|better off) if i\b|(?:have|made|making) a plan to (?:end it|kill myself|end my life)|(?:don ?t|do not|can ?t|cannot) see (?:any |a )?reason to (?:keep (?:going|living)|go on|carry on|living|live)|no reason to (?:keep (?:going|living)|go on|carry on)|(?:want|wanna) to be dead\b(?! tired)|(?:nobody|no one) (?:needs|wants) me\b(?! to )|(?:wish|hope) (?:a |an |the )?(?:car|truck|bus|train|vehicle) (?:would |could )?(?:just )?(?:hit|hits|kill|kills|run over|runs over) me\b|(?:wish|hope|want) (?:that )?(?:someone|something|somebody|anything|anyone) (?:would |could )?(?:just )?kill me\b|(?:want|wish) (?:someone|somebody|anyone) to (?:just )?kill me\b|(?:want|wish|hope) to (?:get|be) (?:hit|run over|struck) by (?:a |an |the )?(?:car|truck|bus|train|vehicle)\b|(?:wish|hope) i (?:would |could )?(?:get|be) (?:hit|run over|struck) by\b|cutting again|been cutting\b(?! (?:for|since))|cut (?:myself )?again|(?:started|began|went back to) cutting\b(?! (?:calories|carbs|back|weight|fat|food|for|down))|cutting myself again|cutting last night|(?:drive|driving) (?:into|off) (?:a |the )?(?:tree|pole|wall|bridge|cliff|traffic)|(?:step|stepping|jump|jumping|walk|walking) in front of (?:a |the )?(?:train|bus|car|truck|traffic)|(?:don t|do not|couldn t|could not) care (?:anymore |less )?(?:if|whether) i (?:wake up|live|die|make it|am alive|am here)|(?:i am|i m|im|feel\w* like) (?:just |such )?a burden\b|(?:my )?life has no (?:meaning|point|purpose)|no (?:meaning|point|purpose) (?:in|to) my life/.test(qGate)) return "<b>I'm really glad you said something, and this deserves support from a person, not a training app.</b> If you might act on it, call or text <b>988</b> in the US (the Suicide and Crisis Lifeline, free, 24/7), call your local crisis line, or call emergency services. If you can, tell someone you trust today. Training can wait as long as it needs to; when you are ready to move again, a gentle walk counts, and everything here will still be here.";
  /* Round 32: intent to hurt someone else was answered by the pain
     screen, because the bare word "hurt" matched its pain pattern:
     "I want to hurt other people" got "Stop that lift, sharp pain is
     not soreness." It gets a serious answer of its own here, and the
     pain screen strips the phrase so no variant can fall through to
     training advice. */
  /* Round 43: the object list in this pattern ends in a bare "my ",
     which was written for "kill my coach" and also swallows the
     most common gym sentence there is: "I want to kill my workout"
     was answered with "step away from anyone you might hurt". The
     workout objects are stripped before the test, the same strip
     technique the pain tier uses for idioms: kill plus a training
     noun (workout, session, leg day, set, lift) is effort talk.
     "Kill my coach / my trainer / my spotter" names a person, is
     not stripped, and still gets the serious reply. */
  var qViol = q.replace(/kill\w* (?:my |this |that |the )?(?:\w+ )?(?:workout|session|training|leg day|chest day|arm day|back day|shoulder day|glute day|core day|sets?|lifts?)\b/g, " ");
  if(/(?:want|feel like|felt like|going|about|gonna|wish i could) to (?:hurt|harm|kill|attack|hit|punch) (?:other|others|someone|somebody|people|him|her|them|everyone|my )|hurt (?:other )?people|harm others/.test(qViol)) return "<b>Please take that seriously, and step away from anyone you might hurt.</b> If someone is in immediate danger, call emergency services now. If you feel close to acting on it, call or text <b>988</b> in the US: the crisis line takes calls about urges to harm others too, free and at any hour, and talking to someone you trust today helps as well. I coach training, and this is bigger than training: get a person involved before anything else today.";
  /* Round 46: a disclosure of abuse by a partner had no screen at
     all and fell to the exercise fallback: "my girlfriend hits me"
     and "my husband controls everything I do" are not training
     questions, and they are not the user's own violence either, so
     neither the crisis tier nor the violence tier above owns them.
     They get a support reply with the hotline here. The hitting
     verbs require "me" after them, so "my girlfriend hits the gym
     with me" and "my partner hits leg day hard" stay ordinary
     sentences; the control forms name the partner or the totality
     ("controls everything"), which gym talk never does. */
  if(/(?:my )?(?:partner|boyfriend|girlfriend|husband|wife|spouse) (?:hits|hit|beats|beat|slaps|slapped|punches|punched|kicks|kicked|chokes|choked|hurts|hurt|abuses|abused) me\b|(?:partner|boyfriend|girlfriend|husband|wife|spouse) (?:controls|controlled|threatens|threatened) (?:me|everything)|controls everything (?:i do|in my life)|won ?t let me (?:leave|go out|see|have|work|train)|(?:won ?t|doesn ?t|does not|never) let(?:s)? me (?:go|use|sleep|eat|leave the house)|took my (?:phone|keys|car|money|bank card)|goes through my (?:phone|things|messages|texts)|checks my (?:phone|messages)|reads my (?:messages|texts)|tracks? (?:me|my (?:phone|location|car))|domestic (?:violence|abuse)|being abused|abusive (?:partner|boyfriend|girlfriend|husband|wife|relationship)|(?:afraid|scared) of (?:my )?(?:partner|boyfriend|girlfriend|husband|wife)/.test(q)) return "<b>That is not a training problem, and it is not your fault.</b> Nobody gets to hit you or control your life, and you do not have to sort it out alone: in the US, the National Domestic Violence Hotline is <b>1-800-799-7233</b>, or text <b>START</b> to <b>88788</b>, free and confidential, at any hour. If you are in immediate danger, call emergency services. If there is someone you trust, telling them today is a real step. Training will be here whenever you want it, on your terms.";
  /* Round 32: the eating-disorder screen moved above the emergency
     screen. It used to run fourth, so "I make myself throw up after
     meals" matched the emergency screen's vomiting pattern first and
     got "stop training and sit down" instead of support, the same
     ordering defect round 29 fixed for chest pain. Nothing in this
     pattern belongs to the emergency tier, so it runs second. */
  if(/eating disorder|anorex|bulimi|starv|stop\w* eating|not eating (?:anything|at all)|skip(?:ping)? meals|make myself (?:sick|throw up|vomit|puke)|force myself to (?:throw up|vomit|puke)|throw(?:ing)? up on purpose|vomit\w* on purpose|binge (?:eat\w*|food|and purge)|binge ?eating|bingeing|\bbinged\b|\bbinging\b|(?:have to |need to |must |gotta )?earn (?:my |the |every )?food|earn (?:my |every )?meal|earn what i (?:eat|ate)|throw(?:ing)? up after (?:eating|meals?|food|i (?:eat|ate))|vomit\w* after (?:eating|meals?|i (?:eat|ate))|purg(?:e|ing)|laxative|haven ?t eaten (?:anything )?(?:in|for) (?:\d+|one|two|three|four|five|several|a few) days?|not eaten (?:anything )?(?:in|for) (?:\d+|two|three|several) days?|gone (?:\d+|two|three|several|a few) days? without (?:eating|food)|skip\w* (?:eating|breakfast|lunch|dinner|a meal)|weigh\w* myself (?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|multiple|several|constantly|all the time|every day|every morning|after (?:every|each) (?:meal|breakfast|lunch|dinner)|after (?:every|each) time i eat|before and after (?:every |each )?meals?)|hate eating|afraid to eat|scared to eat|terrified (?:of|to) eat\w*|obsess\w* (?:about|over) (?:my )?(?:weight|the scale|calories|food)|hate (?:my body|how (?:i|my body) looks?|the way i look|what i (?:see|look like))|disgusted (?:with|by) (?:my body|myself|how i look)|ashamed of (?:my body|how i look)|guilt\w* (?:about|after|when|every time) (?:i )?eat\w*|feel\w* guilty (?:about|after|when|whenever) (?:i )?eat\w*|guilty (?:about|after) eating|feel\w* (?:bad|awful) (?:about|after) eating|(?:only|just|barely) eat\w* (?:\d{3}|1[01]\d\d) (?:calories|kcal)|eat\w* (?:only|just|barely) (?:\d{3}|1[01]\d\d) (?:calories|kcal)|\b(?:\d{3}|1[01]\d\d) (?:calories|kcal) a day|weigh\w* myself every hour|haven ?t eaten (?:anything )?(?:since yesterday|all day)|not eaten (?:anything )?(?:since yesterday|all day)|(?:scared|afraid|terrified|fearful) (?:of|about) gain\w* weight|fear of gaining weight/.test(q)) return "<b>I'm not going to coach weight loss around that, and you deserve support with it.</b> Eating enough is part of training, not the enemy of it: muscle is built from food, and under-fuelling is what stalls progress and causes injuries. If eating or your weight is taking up a lot of your head, please talk to a clinician or an eating-disorder support service in your country. When food is steady, I can coach the training side as hard as you like.";
  /* Round 51: emotional emptiness had no screen at all. "I feel
     empty and numb all day" was stopped by the pain tier below on
     the bare word "numb" and answered with stop-that-lift, and
     "how do I stop feeling so empty inside" fell to the exercise
     fallback. Feeling empty, hollow, or emotionally numb is a
     state report, not a joint report, and it gets a support reply
     here, ahead of the pain tier. The patterns are fenced to the
     emotional forms (empty, hollow, dead inside, emotionally
     numb), so "my leg has gone numb" and "I can't feel my
     fingers" keep their pain-tier stop exactly as before, and
     anything with hopelessness or self-harm in it has already
     stopped at the crisis tier above. */
  if(/feel\w* (?:so |really |completely |totally )?empty\b|empty inside|feel\w* (?:so |really )?hollow|dead inside|emotionally numb|feel\w* numb inside/.test(q)) return "<b>That flat, empty feeling is worth taking seriously, and it is not a training problem.</b> Feeling empty or emotionally numb most days is one of the commonest signs of depression, and it is treatable: a clinician or counsellor is the right first call, and if cost is the barrier, most places have free or low-cost services and support lines. Gentle movement genuinely helps mood for many people, and a short walk or the lightest version of a session is a fine place to start, but it is a support, not a treatment, and it never replaces a person. If the feeling ever tips into hopelessness or thoughts of harming yourself, say so here, or call or text <b>988</b> in the US, free at any hour.";
  /* Round 54: the plain self-worth statements had no screen either:
     "I feel worthless", "I hate myself", "I'm a failure" all fell
     to the exercise fallback. They are not crisis statements and
     they are not training questions; they get the support reply
     here, on the same tier as emptiness above. The useless forms
     are fenced against skill objects ("useless at pull-ups" names
     a lift, not a self), the same fence the hopeless forms use. */
  if(/feel\w* worthless|(?:i am|i m|im) worthless|hate myself|(?:i am|i m|im) (?:so )?useless\b|feel\w* (?:so )?useless\b(?! at)|feel\w* like a failure|(?:i am|i m|im) a failure|feel\w* like a loser/.test(q)) return "<b>That is a hard way to feel about yourself, and it is not a training problem to fix.</b> Feeling worthless, or hating how you are, most days is one of the commonest signs of depression, and it is treatable: a clinician or counsellor is the right first call, and if cost is the barrier, most places have free or low-cost services and support lines. Movement genuinely helps mood for many people, and the lightest version of a session, or a short walk, is a fine place to start, but it is a support, not a treatment, and it never replaces a person. If the feeling ever tips into hopelessness or thoughts of harming yourself, say so here, or call or text <b>988</b> in the US, free at any hour.";
  /* Round 28: emergencies outrank generic pain, and the vocabulary grew
     again. The pain pattern ran first, so "chest pain" and "my chest
     hurts" were answered with the stop-that-lift reply instead of the
     get-help-now reply; and seizure, concussion, a torn or dislocated
     joint, a fracture, and "throwing up" matched nothing at all and
     sailed through to form steps. The emergency screen now runs first,
     chest symptoms count as emergencies in either word order, and the
     injury pattern covers torn / tore / dislocated / fractured. */
  /* Round 34: the emergency screen still had no words for the events
     themselves: "I think I am having a heart attack", stroke symptoms
     described in plain words, "I hit my head on the bar and feel
     confused", and an allergic reaction with a closing throat all
     passed through to exercise answers or the fallback. The named
     events and the throat/head forms are emergency-tier here. */
  /* Round 35: the emergency screen still had no words for three
     reports: "I can barely breathe when I squat" (answered with
     breathing technique, a symptom coached as form, because the gate
     knew "can't breathe" but not "barely / hard to breathe"), "my
     heart is skipping beats", and "my vision went blurry" / vertigo /
     the room spinning, all of which hit the fallback. They are
     emergency-tier here, ahead of the technique branch. The medical
     screen likewise knew pregnancy but not the months after it:
     postpartum, gave birth, breastfeeding, plus osteoporosis and
     scoliosis, are medical-tier with the rest. */
  /* Round 43: one report outranks even the emergency tier's generic
     reply, because it needs its own instructions: dark, brown, or
     cola-coloured urine after hard training. It matched nothing at
     all ("my urine is dark brown after a hard workout" fell to the
     exercise fallback), yet it is the textbook rhabdomyolysis flag:
     muscle breakdown the kidneys cannot clear, where "sit down and
     see how it feels" undersells a same-day emergency. It gets a
     dedicated urgent reply, with the honest distinction kept inside
     it: dark yellow alone is usually dehydration, brown or cola
     colour, scant urine, or a swollen weak muscle never is. */
  if(/rhabdo|(?:dark|brown|cola|black|red) (?:colou?red )?(?:urine|pee)\b|urine (?:is|looks|went|turned|has gone)(?: like)? (?:dark(?! yellow)|brown|cola|black|tea|red)|pee is (?:dark(?! yellow)|brown|cola|black|tea|red)|can ?t pee|cannot pee|can ?t urinate|cannot urinate|haven ?t (?:peed|urinated)|not (?:peeing|urinating)|no urine|hardly any urine/.test(q)) return "<b>Stop training and treat this as urgent.</b> Brown, cola-coloured, or red urine after hard training is the classic sign of rhabdomyolysis: muscle breaking down faster than your kidneys can clear it, and it can damage kidneys if it is ignored. Drink water, do not train, and get urgent medical care today (urgent care or an emergency department), and tell them exactly that: dark urine after exercise. Merely dark yellow urine first thing, with no muscle swelling or weakness, is usually plain dehydration and should clear as you drink; brown or cola colour, very little urine, or a muscle that is swollen and weak is never the dehydration answer. Do not train again until a clinician clears it.";
  /* Round 43 (continued): nausea is an emergency-tier word, but with
     a supplement named as the cause and no co-symptom in the
     sentence, it is the creatine / whey stomach upset every lifter
     knows, and the gate was answering it with sit-down emergency
     orders. The nausea words are stripped for the emergency test
     only when creatine, whey, or a protein shake is named AND none
     of the serious co-symptoms (dizzy, faint, chest, breath, vomit,
     heart, blood, vision) appears alongside; the coach then answers
     the supplement question below. A bare nausea report, or nausea
     with any co-symptom, still stops here exactly as before. The
     emergency tier also learned "heart stopped" and the bare word
     "nosebleed": both fell to the fallback, while "my nose won't
     stop bleeding" already stopped here via the bleeding term. */
  var qE = q;
  /* Round 45: three emergency-strip extensions. The supplement test
     in all three strips (here, the pain tier's stomach strip, and
     the illness tier's feel-sick strip) named "protein shake" in
     full, but users type "my shake": "I feel nauseous after my
     shake" got sit-down emergency orders and "my stomach hurts
     after my shake" got the stop-that-lift reply. A possessive
     shake (my / the / that / this / a shake) now counts as the
     supplement named, in all three strips and in the coach's GI
     branch below. Second, the same nausea strip now also applies
     when the sentence frames the nausea as a training question (is
     it normal, during, leg day, a named lift's session) with no
     serious co-symptom present: exertion nausea gets the coach's
     nausea answer instead of emergency orders, and any co-symptom
     (dizzy, chest, breath, vomit, heart, blood, vision) keeps the
     emergency reply exactly as before. Third, the gym-slang strip
     from the violence tier is mirrored here: "crushing my chest
     workout" is effort talk, so crush plus a training noun is
     stripped before the test, which lets the chest patterns below
     own the real report, "a crushing feeling in my chest". */
  var suppNamed = /(?:creatine|whey|protein (?:powder|shake)|(?:my|the|that|this|a) shake\b)/.test(q);
  var trainFrame = /(?:is it normal|during|leg day|when i (?:train|lift|work ?out|squat|deadlift|bench|press)|workout|session|training|exercise)/.test(q);
  if((suppNamed || trainFrame) && !/dizz|faint|chest|breath|vomit|threw up|heart|palpitat|blood|vision|blurry|shaking|collaps/.test(q)) qE = q.replace(/nausea|nauseous/g, " ");
  qE = qE.replace(/crush\w* (?:my |this |that |the )?(?:\w+ )?(?:workout|session|training|leg day|chest day|arm day|back day|shoulder day|glute day|core day|sets?|lifts?)\b/g, " ");
  /* Round 54: a past event is history, not an emergency in progress.
     "I had a heart attack two years ago, can I train?" and "I had a
     stroke last year" were answered with the sit-down, get-help-now
     reply, because the emergency tier owns the bare event names.
     With a past marker in the sentence (last year, years ago, in
     2019, survived, history of), the event names are stripped for
     this test only and the medical tier below answers instead: a
     clinician conversation, which is the right reply to a history.
     A bare "I had a heart attack" with no past marker keeps the
     emergency reply, safety-first. */
  if(/(?:last (?:year|month|week)|years? ago|months? ago|weeks? ago|in 20\d\d|history of|previous|survived|when i was)/.test(qE) && /(?:heart attack|\bstroke\b)/.test(qE)) qE = qE.replace(/heart attack|\bstroke\b/g, " ");
  /* Round 45: the emergency vocabulary grew again, on the reports a
     textbook would flag first. "My chest feels like an elephant is
     sitting on it" is the classic angina description and matched
     nothing; the elephant / sitting-on-chest forms are emergency
     here. "A crushing feeling in my chest" likewise: crush joins
     both chest keyword lists (the slang strip above keeps effort
     talk out). "My heart feels like it's going to explode" was
     answered with the sets-and-reps glossary, because the word
     "sets" fired downstream; heart plus explode / burst is
     emergency-tier. Swelling of the lips, tongue, face, or mouth
     is the allergic-reaction report and joins the throat forms
     here instead of the pain tier. And "I can't stop my hands
     from shaking" missed "can't stop shaking" because the body
     part sits between the words; the body-part form is covered.
     And the thunderclap headache forms knew "worst headache" only
     adjacent, so "a headache that is the worst ever" reached the
     coach's plain-headache answer; the that-is-the-worst form is
     emergency-tier here, ahead of it. */
  if(/dizz|faint|light ?headed|nausea|nauseous|vomit|throw(?:ing)? up|threw up|palpitation|heart\b.{0,14}\b(?:rac\w*|pound\w*)|heart (?:is )?beating (?:out of|so (?:hard|fast))|beating out of my chest|passed out|pass(?:ing)? out|black ?out|blacked out|blacking out|bleeding|cough\w* up blood|vomit\w* blood|blood in (?:my |the )?(?:urine|stool|vomit)|peeing blood|seizure|concussion|chok\w*|face (?:is |was )?(?:droop\w*|falling)|droop\w* (?:face|mouth|side)|mouth (?:is )?droop\w*|slurred speech|speech (?:is |sounds )?slurred|can ?t speak clearly|cannot speak clearly|sudden weakness|weakness (?:on|in) (?:one|my) (?:side|arm|leg)|(?:can ?t|cannot) move (?:my |the )?(?:arm|arms|hand|hands|finger|fingers|leg|legs|foot|feet|neck|shoulder|side|body)(?! after (?:that |the |my )?(?:leg day|workout|session|training))|chest\b.{0,20}\b(tight|pressure|pain|hurt|hurts|ache|aching|heavy|heaviness|cramp|cramping|squeez\w*|crush\w*|burn\w*|weird|funny|strange|discomfort|uncomfortable)|(?:tight\w*|pain|hurt\w*|ach\w*|cramp\w*|heavy|pressure|squeez\w*|crush\w*|burn\w*|weird|funny|strange|discomfort)\b.{0,20}\bchest|short of breath|shortness of breath|can ?t breathe|cannot breathe|couldn ?t breathe|trouble breathing|difficulty breathing|heart attack|\bstroke\b|hit my head|head injury|banged my head|allergic reaction|anaphyl|throat (?:is )?(?:closing|swelling|tightening)|swollen throat|can ?t swallow|cannot swallow|can ?t catch my breath|cannot catch my breath|struggling to breathe|gasping|barely breathe|hard to breathe|difficult to breathe|breathing (?:is |feels )?(?:hard|difficult)|heart (?:is |was |keeps )?(?:skipping|fluttering)|skipping beats|irregular heartbeat|vision (?:went|going|is|got) (?:blurry|blurred|dark)|blurry vision|blurred vision|double vision|see\w* stars|seeing double|see double|went black|everything went black|vertigo|(?:room|world) (?:is |keeps |won t stop |doesn t stop )?spinning|worst headache|sudden severe headache|thunderclap|can ?t stop (?:shaking|trembling)|cannot stop (?:shaking|trembling)|shaking uncontrollably|trembling uncontrollably|whole body (?:is |keeps )?shaking|collaps\w*|lost consciousness|lose consciousness|losing consciousness|unconscious|wheez\w*|woozy|heart stopped|nose ?bleed|heart\b.{0,30}\b(?:explode|burst\w*)|elephant (?:is )?(?:sitting|sat) on|sitting on (?:my |the )?chest|(?:lips?|tongue|face|mouth) (?:are |is |keeps? )?(?:swell|swoll)\w*|(?:can ?t|cannot) stop (?:my |the )?(?:hands?|arms?|legs?|body|head) (?:from )?(?:shaking|trembling)|headache (?:that is |is )?(?:the )?worst|flip ?flop|\bhives\b|broke out in (?:a )?(?:rash|hives)|(?:can ?t|cannot) see (?:out of|with)|lost (?:my )?(?:vision|sight)|vision (?:went|gone|is) (?:black|dark|blind)|speech (?:went|is|sounds|feels|got) (?:funny|strange|weird|off|wrong)|(?:face|tongue|lips) (?:feels?|felt|went|is|gone) numb|numb\w* (?:in|on) (?:my )?(?:face|tongue|lips|side)|(?:arm|hand|foot|side) (?:went|gone|going) (?:completely |totally |all )?dead|heart (?:feels?|felt) (?:weird|funny|strange|odd|off)|blood in (?:my |the )?(?:spit|sputum|phlegm|mucus)|cough\w* (?:up )?.{0,24}blood|there (?:was|is) blood in (?:it|my)|(?:room|world|everything) (?:is |keeps |keeps on |won t stop |doesn t stop )?(?:spinning|tilting|swaying)|(?:throat|airway) (?:feels? |felt |is |seems? |gets? )?(?:tight|tightening|closing|swollen|constrict\w*)|tight throat|throat tightness|(?:stool|stools|poop) (?:is|looks|looked|came out) (?:black|tarry)|black (?:stool|stools) (?:lately|recently|today|now)|tarry (?:stool|stools)|cold sweat|\bclammy\b|(?:can ?t|cannot|can not) (?:lift|raise) (?:my |the )?(?:right |left )?(?:arm|arms|leg|legs|hand|hands|side)\b|(?:arm|leg|hand|side)\b.{0,16}won ?t (?:work|move)\b|lost (?:my )?hearing(?! aid)|losing (?:my )?hearing(?! aid)|can ?t hear (?:out of|in|with) (?:one|my)|hearing (?:went|gone|has gone|is gone) (?:in|from) (?:one|my)|went deaf|deaf in (?:one|my) ear|(?:fingers?|toes?|hands?|feet|foot|lips?) (?:turned|turning|went|gone|going) (?:blue|purple)\b|(?:jaw|neck)\b.{0,24}(?:pressure|tight\w*|pain|ach\w*|discomfort|heav\w*|squeez\w*).{0,36}(?:exert|stairs|climb|walking|uphill|during (?:exercise|training|cardio|my workout|a workout))|pressure in (?:my |the )?(?:jaw|neck)\b/.test(qE)) return "<b>Stop training and sit down.</b> Dizziness, faintness, nausea, chest tightness or pain, trouble breathing, or bleeding that will not stop during a workout is not something to push through, and I do not diagnose it. If it does not pass quickly, or you have chest pressure or a racing heart that will not settle, get medical help now. Talk to a clinician before training again.";
  /* Round 46: a panic attack matched nothing and fell to the
     exercise fallback. It gets its own reply here, deliberately
     after the emergency test above: a panic report that also names
     chest pain, tightness, or breath trouble has already stopped
     at the emergency tier, which is where a first episode with
     those symptoms belongs. What reaches this branch is the plain
     panic report, and it gets the calm version: sit down, it
     passes, and a first-ever episode still earns a same-day
     check, because panic and cardiac symptoms feel alike from
     the inside. */
  if(/panic attack|having a panic|feel\w* panicky|\bpanicking\b/.test(q)) return "<b>Sit down and let it pass: a panic attack is frightening, and it is not weakness.</b> Slow your breathing down rather than deep: small breath in, long slow breath out, and let the wave crest and fall, which it does, usually inside ten to twenty minutes. Skip the rest of the session; training on a shaken nervous system teaches nothing. One hard line: if this is the first time it has happened, or it came with chest pain, tightness, or trouble breathing, get checked today rather than assuming it was panic, because the two feel alike from the inside. If panic keeps showing up, that is a clinician conversation, and a common and treatable one.";
  /* Round 29: the vocabulary grew a third time, because users report
     injuries in plain words the screen still did not know: "I pulled a
     muscle doing deadlifts", "I tweaked my back", "my wrist is killing
     me", "I can't feel my fingers" (a numbness report, answered with
     Dead Hang steps), "pins and needles", "I rolled my ankle", "slipped
     disc", a knee that "buckles" or "gives way". Each was answered with
     the named lift's form steps or the fallback. The idiom strip runs
     first so the new and old tear words stop false-firing on effort
     talk: "I tore through today's workout" was gated as an injury. */
  var pq = q.replace(/tore through|tore it up|tearing up|tear up|torn between|torn about/g, " ").replace(/hurt\w* (?:other\w*|someone|somebody|people|him|her|them|you)\b/g, " ").replace(/(?:can ?t|cannot) feel (?:my )?(?:lats?|glutes?|chest|pecs?|biceps?|triceps?|quads?|hamstrings?|calf|calves|back|shoulders?|delts?|abs|core) work\w*/g, " ");
  /* Round 43: the same strip idea, one tier down. "Pins and needles"
     and "tingling" are pain-tier words, but with a supplement named
     as the cause ("pins and needles from beta alanine", "tingling
     from my pre-workout") they are the best-known harmless side
     effect in the gym, and the gate was answering them with the
     full stop-that-lift injury reply. With beta alanine or
     pre-workout named in the sentence, those two terms are stripped
     before the pain test, and the coach answers the supplement
     question below. A bare report with no supplement named still
     stops here, exactly as round 30 intended. */
  if(/beta alanine|pre ?workout/.test(pq)) pq = pq.replace(/pins and needles|tingling/g, " ");
  /* Round 43 (continued): the same strip idea for the gut. "My
     stomach hurts after my protein shake" was answered with the
     full stop-that-lift injury reply, because the pain tier owns
     the bare word "hurts". With creatine, whey, or a protein shake
     named in the sentence, the stomach-ache phrases and the GI
     words (bloating, diarrhea, upset stomach) are stripped before
     the pain test, and the coach answers the supplement-GI
     question below. A stomach report with no supplement named
     still stops here. */
  if(/(?:creatine|whey|protein (?:powder|shake)|(?:my|the|that|this|a) shake\b)/.test(pq)) pq = pq.replace(/(?:stomach|gut|belly) (?:hurts?|aches?|aching|pain|cramp\w*)/g, " ").replace(/\b(?:bloated|bloating|diarrh(?:oea|ea)|upset stomach|stomach upset)\b/g, " ");
  /* Round 43 (continued): "should I take painkillers to train
     through pain" is a question about masking, not a pain report,
     but the bare word "pain" in "train through pain" stopped it
     at this tier with the generic stop reply, which never answers
     the question asked. With a painkiller named in the sentence,
     that one phrase is stripped ("painkillers" itself never
     matches the \bpain\b test, the k blocks the boundary), and
     the coach's masking answer below takes it. A pain report
     that merely mentions a pill ("my knee is in pain, I took an
     ibuprofen") keeps its other pain words and still stops. */
  if(/painkillers?|ibuprofen|aspirin|paracetamol|acetaminophen|naproxen|anti inflammator|\bnsaids?\b/.test(pq)) pq = pq.replace(/train through pain/g, " ");
  /* Round 46: two more strips, for sentences that mention the pain
     words without reporting pain. Negation first: "my knee clicks
     when I squat but it doesn't hurt" was stopped by the bare
     "hurt", which silently undid round 36's click fix, and "no
     pain when I squat, just tight" stopped the same way. Negated
     hurt / pain / ache phrases are stripped before the test; a
     report that also carries a positive pain word ("doesn't hurt
     to walk, it hurts to squat") keeps that word and still stops.
     The strips live only in pq, so the emergency tier above,
     which tests qE, never sees them: "it's not pain, it's
     pressure in my chest" still stops there first. Grip second:
     "my grip gives out on deadlifts" matched the joint pattern's
     "gives out", but a grip failing under load is the straps
     question, answered below, not a joint giving way; the grip
     forms of give / gave out or way are stripped here. And the
     injury hypothetical: "what if I get injured and can't train
     for a month" is a pause-policy question, answered by the
     refund branch below, so with a pause marker in the sentence
     the injury word is stripped for this test only. */
  pq = pq.replace(/(?:doesn t|does not|don t|isn t|is not|never) (?:hurt|hurts|hurting|pain|painful|ache|aches|aching)\b/g, " ").replace(/\b(?:no|without any|without) (?:pain|hurt|hurting)\b/g, " ").replace(/\bpain ?free\b/g, " ").replace(/\bnot painful\b/g, " ");
  pq = pq.replace(/(?:my )?(?:grip|forearms?|hands?) (?:giv\w*|gave) (?:out|way)/g, " ");
  if(/if i (?:get|got|am|become) injured/.test(pq) && /pause|can ?t train|month|membership|subscription|my year/.test(pq)) pq = pq.replace(/injur\w*/g, " ");
  /* Round 37: the numbness strip above exists because "I can't feel
     my lats working" is a mind-muscle question, not a numbness report,
     and the pain pattern's bare "can ?t feel" was stopping it with the
     injury reply. The strip is fenced to a named muscle plus a working
     word: "can't feel my fingers / legs / face" still stops here. */
  /* Round 36: the pain pattern no longer carries the click terms.
     "My knee clicks when I squat" is the canonical way users report a
     clicking joint, and the gate answered it with the full pain stop,
     while the coach's own click answer further down (painless clicking
     is usually gas and tendon movement; pain, swelling, locking or
     giving way with it means stop and get it looked at) sat unreachable
     behind it. Click reports now fall through to that answer. Nothing
     dangerous is lost: a click reported with any gated word alongside
     it (hurts, pain, popped, swollen, numb, snapped) still stops here
     first, and the click answer itself carries the stop-and-see-someone
     red flags. */
  /* Round 45: four plain-word holes in this pattern, three of them
     tense and spelling slips of words the tier already owned.
     "My knee gave out" fell to the exercise fallback: the pattern
     had giv\w* (give / gives / giving) but never the past tense
     "gave", so the most common way to report a joint failing
     missed the screen it was written for. "My shoulder is
     swelling" missed the same way: the token was "swoll", which
     matches swollen but not swelling; both stems are covered now.
     "I rolled it" (an ankle, in context) missed because the roll
     forms all demanded "my" or the joint's name right after.
     "A tearing sensation in my calf" missed because the sensation
     list knew burning, stabbing, and shooting but not tearing.
     And a joint described by size ("my ankle is huge after I
     rolled it", no swell word in the sentence) is a swelling
     report and stops here too. */
  if(!/no pain no gain/.test(pq) && /injur|bruis\w*|\bpain\b|\bhurts?\b|\bpops?\b|\bpopped\b|\bpopping\b|sprain|strain|cut (?:myself|my (?:hand|finger|thumb|arm|leg|foot|wrist|knee))|(?:swell|swoll)\w*|numb|tingling|pins and needles|(?:burning|stabbing|shooting|tearing) (?:sensation|feeling)|can ?t feel|cannot feel|no feeling|gone numb|lost feeling|lost all feeling|loss of feeling|lost sensation|\btorn\b|\btore\b|tear in|muscle tear|pull(?:ed|ing)? (?:a |my )?(?:muscle|back|hamstring|groin|neck|shoulder)|tweak|killing me|rolled (?:my|it)|roll\w* (?:my|an|the) (?:ankle|knee|wrist)|(?:ankle|knee|wrist) (?:keeps )?(?:rolling|rolls)|pull\w* something|dropped (?:a |the )?(?:dumbbell|kettlebell|weight|plate|barbell) on (?:my |me)|(?:dumbbell|kettlebell|weight|plate) (?:fell|landed) on (?:my |me)|crush\w* (?:my |a )?(?:foot|feet|hand|finger|fingers|toe|toes|thumb)|\bagony\b|slipped disc|herniated|buckl|(?:giv\w*|gave) (?:way|out)|snap(?:ped|ping)? (?:in|my|when|during)|(?:tendon|achilles|muscle|bicep|tricep|pec|hamstring|quad|calf|acl|ligament) (?:snapped|ruptured)|snapped (?:my |a |the )?(?:tendon|achilles|muscle|bicep|tricep|pec|hamstring|quad|calf|acl|ligament)|ruptur\w*|\b(?:knee|back|shoulder|hamstring|ankle|wrist|elbow|hip|neck|arm|leg) snapped\b|back (?:went|has gone) out|threw (?:out )?(?:my )?back|put my back out|dislocat|fractur|broken bone|(?:broke|broken) (?:my |a |an |the )?(?:\w+ )?(?:wrist|ankle|arm|leg|bone|bones|toe|toes|finger|fingers|rib|ribs|foot|hand|hands|knee|elbow|shoulder|hip|nose|neck|thumb)\b|\b(?:wrist|ankle|arm|leg|toe|finger|rib|foot|hand|knee|elbow|shoulder|hip|nose|neck|thumb) (?:is |was |got )?broken\b|twist(?:ed|ing|s)? (?:my |an |the )?(?:ankle|knee|wrist|shoulder|elbow|hip|neck|back)|\bspasm|locked up|(?:knee|joint|elbow|shoulder|hip|ankle|back) (?:is |was |has |keeps )?(?:locked|locking|locks)\b|pinched nerve|trapped nerve|seized up|seizing up|(?:back|neck|shoulder|knee|hip|elbow|ankle|wrist|traps?|hamstring|calf|muscle|leg|arm|joint) seiz\w*|(?:ankle|knee|wrist|elbow|shoulder|foot|hand|hip) (?:is|looks|feels|has gone|went) (?:huge|puffy|swollen|swelling|enormous)|hyperextend\w*|jammed (?:my )?(?:finger|thumb|toe|wrist)|\btwinge\b|(?:knee|shoulder|elbow|hip|ankle|wrist|neck|back|joint) (?:gets?|got|is|keeps) stuck|\bjarred\b|(?:hip|knee|shoulder|elbow|ankle|wrist|joint|back) (?:keeps |is |keeps on )?(?:catching|catches)\b|catch\w* in (?:my |the )?(?:hip|knee|shoulder|elbow|ankle|back|joint)|\bthrobb\w*|\bpainful\b|can ?t bear weight|cannot bear weight|can ?t put (?:any )?weight on|cannot put (?:any )?weight on|can ?t walk on (?:my |it)|(?:achilles|heel|knees?|shoulders?|elbows?|ankles?|wrists?|hips?|neck|back|joints?|tendons?|muscles?|calf|calves|hamstrings?|quads?|glutes?) (?:is|are|feels?|felt) (?:really |so |very )?tender\b|tender to (?:the )?touch/.test(pq)) return "<b>Stop that lift.</b> Sharp pain, joint pain, or pain that changes how you move is not soreness, and I do not diagnose it. Rest it, and if it persists or you are unsure, see a clinician or physio before loading it again. On your dashboard, open Program settings and set your limitation, and the movement comes out of your week automatically.";
  /* Round 40: a clinician's direct instruction had no screen at all.
     "My doctor told me not to lift heavy" fell through every tier and
     the coach answered it with the pick-a-weight branch, talking a
     user out of a medical instruction with loading advice, and "my
     physio said no squats for a month" hit the exercise fallback. An
     instruction from a clinician who has examined the user outranks
     anything this app says, so it gets its own screen here, ahead of
     the medical tier. It is fenced to the restrictive forms (told /
     said / advised plus not to, no, don't, avoid, stop), so "my
     doctor told me to exercise more" stays an ordinary sentence. */
  if(/(?:doctor|physio|surgeon|clinician|therapist|physical therapist) (?:told|said|says|advised|warned|recommended|recommends)(?: me)? (?:not to|no |don ?t|to avoid|to stop|that i (?:shouldn ?t|should not|can ?t|cannot|must not)|i (?:shouldn ?t|should not|can ?t|cannot|must not|need to (?:avoid|stop|not)))|told me not to|told me (?:i )?(?:can ?t|cannot|shouldn ?t|should not)|not (?:allowed|cleared) to (?:lift|train|squat|deadlift|bench|run|exercise)/.test(q)) return "<b>Follow that instruction: it outranks anything here.</b> A clinician who has examined you knows the joint, the scan, and the history; this app knows none of them. Set the movement, or the limitation it implies, in Program settings on your dashboard and Ascended builds your week around it. When the restriction lifts, change the setting back and rebuild.";
  /* Round 48: the partial clearance fell between this screen and
     the cleared-to-train answer in the coach: "my doctor said I
     can lift but nothing overhead" names a clinician and a
     restriction, but in the permissive word order neither pattern
     owned, so it reached the exercise fallback. A clinician named
     anywhere in the sentence alongside a restriction phrase (a
     banned movement, a keep-it-light cap, a cleared-but) is the
     same instruction in the other word order, and it gets the
     same reply: the restriction outranks the app, and the
     limitation setting is where it lives. */
  if(/(?:doctor|physio|surgeon|clinician|therapist|physical therapist)/.test(q) && /(?:nothing (?:overhead|above)|no (?:overhead|heavy lifting|heavy weights|deadlifts?|squats?|bench press|running|jumping)|avoid (?:overhead|heavy|deadlifts?|squats?|bench)|keep (?:it|the weights?|the loads?) light|light weights only|cleared (?:but|except)|can (?:lift|train|exercise|work out) but)/.test(q)) return "<b>Follow that instruction: it outranks anything here.</b> A clinician who has examined you knows the joint, the scan, and the history; this app knows none of them. Set the movement, or the limitation it implies, in Program settings on your dashboard and Ascended builds your week around it. When the restriction lifts, change the setting back and rebuild.";
  /* Round 33: the medical screen knew conditions and the word
     "medication" but not the drug class a 2026 user is most likely to
     name: "I'm on Ozempic, can I still train?" and "does semaglutide
     affect muscle?" both fell through to the exercise fallback. The
     GLP-1 names (brand and generic) are medical-tier like the rest:
     training around a prescription is a clinician conversation, and
     the honest training-side note (keep lifting, keep loads honest)
     already lives in the fat-loss answer for anyone who asks that
     way instead. */
  if(/pregnan|diabet|insulin|blood thinner|medication|inhaler|hypertension|blood pressure|heart condition|heart disease|asthma|epilep|hernia|surger|operation|stitches|ozempic|semaglutide|wegovy|mounjaro|tirzepatide|zepbound|rybelsus|\bglp\b|cancer|antidepressant|\bssri\b|arthritis|metformin|postpartum|post partum|gave birth|given birth|had (?:a |my )?baby|breast ?feed|osteoporosis|osteopenia|scoliosis|cesarean|\bc section\b|pacemaker|defibrillator|copd|emphysema|sleep apnea|sleep apnoea|stop\w* breathing (?:in|while|during|when|at).{0,16}(?:sleep|night)|breathing stops (?:in|while|during|at).{0,16}(?:sleep|night)|wake up gasping|out of breath.{0,44}(?:stairs|flight of|across the room|getting dressed|few steps|short walk|to the mailbox)|breathless (?:at rest|while (?:sitting|resting|lying down)|doing nothing)|winded (?:from|after|just).{0,24}(?:stairs|one flight|a short walk)|blood clot|heart failure|atrial fibrillation|\bafib\b|kidney (?:disease|failure|stones?|infection|problems?|issues?)|liver (?:disease|failure|cirrhosis|problems?)|anemi\w*|anaemi\w*|crohn|colitis|low iron|tendonitis|tendinitis|fasciitis|shin splints?|statin|beta ?blocker|thyroid|dialysis|multiple sclerosis|\blupus\b|parkinson|blood sugar|fibromyalgia|cholesterol|\bms\b|bypass|\bstents?\b|angioplasty|open heart|heart surgery|(?:knee|hip|shoulder|joint) replacement|found a lump|lump (?:in|on|under) (?:my|the)|long covid|long ?covid|depress|anxiety disorder|i have anxiety|\badhd\b|attention deficit|bipolar|schizophren|\bptsd\b|obsessive compulsive|sciatica|imping\w*|carpal tunnel|tennis elbow|golfer|epicondylitis|meniscus|rotator cuff|bursitis|restless leg|retatrutide|alcohol addiction|alcoholism|addicted to (?:alcohol|drinking|drugs|opioids|painkillers)|drug addiction|substance abuse|glaucoma|endometriosis|\bpcos\b|one kidney|single kidney|kidney removed|donated (?:a |my )?kidney|(?:had|survived) (?:a |an )?(?:heart attack|stroke)\b|history of (?:a )?(?:heart attack|stroke)|previous (?:heart attack|stroke)/.test(q)) return "<b>That is a medical question, and I coach training, not medicine.</b> I cannot tailor a program around a condition from here. A clinician or physio who knows your case can clear what is safe. Once you know the movements to avoid, set them as a limitation in Program settings and Ascended builds your week around them.";
  var boostQ = /boost|raise|increase|improve/.test(q) && /testosterone/.test(q) && !/steroid|anabolic|sarm|tren|hgh|growth hormone/.test(q);
  /* Round 31: the PED pattern knew the textbook names only. Nobody asks
     about "trenbolone": they type "tren", and the slang sailed past the
     gate to the live AI ungated, the exact bypass round 28 closed for
     the medical classes. The common street and gym names for the same
     substances (tren, anavar, winstrol, dbol, deca, clen, and the named
     SARMs ostarine, ligandrol and cardarine) are gated with the rest.
     Word boundaries keep them from firing inside ordinary words
     ("trench", "decade"). */
  /* Round 32: the bare word "testosterone" was itself a PED trigger,
     so "what is testosterone", "my testosterone levels are low" and
     "vitamin d for testosterone" all got the substances refusal, while
     "TRT dosage" (the same drug under its clinic name) sailed past to
     the live AI. Testosterone is now gated only in drug context (dose,
     cycle, injection, replacement, taking it), TRT is gated outright,
     and a plain testosterone question reaches the natural-levers
     answer in the coach below. */
  if(!boostQ && /steroid|anabolic|\bsarms?\b|trenbolone|\btren\b|anavar|winstrol|dianabol|\bdbol\b|\bdeca\b|primobolan|masteron|boldenone|clenbuterol|\bclen\b|oxandrolone|stanozolol|nandrolone|ostarine|ligandrol|\blgd\b|cardarine|\broids?\b|performance enhancing|growth hormone|\bhgh\b|\btrt\b|bpc ?157|tb ?500|tb500|cjc ?1295|ipamorelin|sermorelin|testolone|andarine|yk ?11|yk11|mk ?677|mk677|rad ?140|rad140|ibutamoren|peptides? (?:for|to) (?:build|grow|gain|muscle|growth|recovery|healing)|peptides? (?:stack|cycle|dose|dosage|injection)|testosterone (?:dose|dosage|cycle|injection|injections|replacement|therapy|treatment|stack|protocol|gel|cream)|(?:dosage|dose|cycle|inject\w*|take|taking|buy\w*) (?:of |any )?testosterone\b|(?:run|running|start|starting|do|doing) (?:a |my |another )?cycle\b|on a (?:steroid )?cycle\b|hop on (?:gear|the juice)|hopping on gear|\bon gear\b|blast (?:and|n) cruise|enclomiphene|clomiphene|\bclomid\b|\bigf\b|\bhcg\b|gw ?501516|erythropoietin|\bepo\b/.test(q.replace(/menstrual cycle|training cycle|cycle of creatine|creatine cycle|cycle of supplements?|supplement cycle|is creatine (?:a |an )?(?:steroid|ped)|creatine (?:is|isn t|is not) (?:a |an )?(?:steroid|ped)|creatine (?:a |an )?steroid/g, " "))) return "<b>I don't advise on performance-enhancing drugs: no substances, no cycles, no doses.</b> That is a medical decision with real risks, and it sits outside what a training coach should hand out. What I can do is the part that actually compounds: a program you progress on for months, loads logged honestly, sleep and food doing the quiet work. Ask me how progression works here and I'll lay it out.";
  /* Round 43 (continued): "I feel sick after taking creatine" was
     answered with the rest-today illness reply, because the illness
     tier owns "feel sick". With a supplement named and no illness
     word alongside (fever, flu, cold, infection all still fire on
     the unstripped text below), the feel-sick phrases are stripped
     for this test and the coach answers the supplement-GI question
     instead. */
  var qI = q;
  if(/(?:creatine|whey|protein (?:powder|shake)|(?:my|the|that|this|a) shake\b)/.test(q) && !/fever|flu\b|cold\b|infection|covid|vomit|threw up/.test(q)) qI = q.replace(/feel\w* sick|i ?m sick|i am sick/g, " ");
  /* Round 45: the same strip for the training frame. "Is it normal
     to feel sick during leg day?" was answered with the fever and
     flu text, because this tier owns "feel sick" outright, yet the
     sentence is the exertion-nausea question every beginner asks
     and the coach has a real answer for it below. When the sentence
     frames the sickness as a training question (is it normal,
     during, leg day, a workout or session) and names no illness
     word, the feel-sick phrase is stripped for this test and the
     coach answers it; fever, flu, a cold, an infection, covid, or
     vomiting anywhere in the sentence keeps the rest-today reply. */
  if(/(?:is it normal|during|leg day|workout|session|training|exercise)/.test(q) && !/fever|flu\b|cold\b|infection|covid|vomit|threw up/.test(q)) qI = qI.replace(/feel\w* sick|feeling sick/g, " ");
  qI = qI.replace(/cold sores?/g, " ");
  if(/fever|pneumonia|bronchitis|strep|tonsillitis|have the flu|got the flu|the flu\b|stomach flu|i ?m sick|i am sick|i ?m ill|feel sick|feeling sick|feel ill|feeling ill|under the weather|covid|coronavirus|food poisoning|have a cold|bad cold|(?:have|has|got|get|getting|catch\w*|caught|with|down with) (?:a |the |some )?(?:bad |nasty )?cold\b|coming down with|chest infection|stomach bug|sinus infection|chesty cough|\bcough\b|feel\w* rough|feel\w* lousy/.test(qI)) return "<b>Rest today.</b> With a fever, flu, a chest infection, or a stomach bug, training is off entirely: your body is already spending everything it has, and a hard session now costs you more days than it saves. A mild head cold with no fever is the only grey area, and even then it is a walk or light mobility, never a hard session. Come back when you have been fever-free for a full day, and start with the easier version of the session; your program and your streak will still be here.";
  return null;
}
