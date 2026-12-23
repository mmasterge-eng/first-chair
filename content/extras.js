/* Exercises written for First Chair. Add new ones at the END of a list:
   IDs come from position, and saved progress is tied to them.
   Sources work as in levels.js: "p24" is a guide page, "v:..." needs checking.

   blank: ___ marks each gap; answers fill the gaps in order.
   order: items are listed in the correct order.   */
(function () {
  const MANUAL = "v:Alpine Technical Manual";
  const LIST = "v:National Assessment Activity List";
  const C = window.CONTENT;
  C.extras = [];
  const add = (level, module, rows) => rows.forEach((r, i) => C.extras.push({ ...r, id: `${level}-${module}-x${i + 1}`, level, module }));
  const blank = (prompt, answers, wrong, why, src) => ({ type: "blank", prompt, answers, wrong, why, src });
  const order = (prompt, items, why, src) => ({ type: "order", prompt, items, why, src });
  const match = (prompt, pairs, why, src) => ({ type: "match", prompt, pairs, why, src });
  const multi = (prompt, right, wrong, why, src) => ({ type: "multi", prompt, right, wrong, why, src });

  add("L2", "integrated", [
    blank("The ___ remains stable while the ___ move freely beneath it.", ["torso", "legs"], ["skis", "arms"], "This is the sixth Indicator of Integration.", "p4"),
    blank("A ___ relationship is visible through the ___ between turns.", ["countered", "transition"], ["square", "finish"], "The 26/27 wording puts the counter in the transition.", "p3"),
    blank("The lower legs show similar ___ angles.", ["forward"], ["edge", "hip", "sideways"], "It’s the second Indicator of Integration.", "p3"),
    multi("Which turns show the Indicators of Integration in the Level 2 clinic outcomes?", ["Wedge", "Wedge Christie", "Basic Parallel"], ["Javelin turn", "Falling leaf"], "The other two are activities that isolate particular skills.", "p11"),
    match("Match each part of DIRT to its question.", [["Duration", "How long?"], ["Intensity", "How much?"], ["Rate", "How fast?"], ["Timing", "When?"]], "DIRT describes how a movement happens, not just which movement it is.", MANUAL),
    order("Put the Center Line turns in order, starting with the first milestone.", ["Wedge", "Wedge Christie", "Basic Parallel", "Dynamic Parallel"], "The skills stay equally important along the way. Their DIRT changes.", "p42"),
    multi("What should you know about an Integrated activity before you demonstrate it?", ["Turn size", "Speed", "Ski performance"], ["Pole length", "Boot flex"], "You use these to guide the demo and to compare yourself to the ideal.", "p33"),
  ]);

  add("L2", "individual", [
    match("Match each activity to what it highlights.", [["Pivot slip", "Leg rotation with released edges"], ["Javelin turn", "Balance on the outside ski"], ["White Pass turn", "Starting the turn on the new inside ski"], ["Falling leaf", "Fore/aft control in a sideslip"]], "Each one isolates a skill so you can feel it clearly.", LIST),
    blank("Emphasize select skills without ___ the others.", ["neglecting"], ["copying", "exaggerating", "naming"], "Even in an Individual activity, every skill keeps working.", "p14"),
    multi("What do you identify for each Individual activity?", ["Task parameters", "Tactics", "Application of fundamentals"], ["Your likely score", "The best ski width"], "The camp group works these out together.", "p37"),
    match("Match each clinic to the activities it trains.", [["Precision Skiing 201", "Integrated"], ["Precision Skiing 202", "Individual"], ["Precision Skiing 203", "Versatility"]], "Together they cover the whole skiing scorecard.", "p10-15"),
    blank("Describe a related tactical or technical ___ and its ___ on the performance.", ["focus", "impact"], ["score", "limit"], "You need to explain the activity as well as ski it.", "p36"),
    match("Match each skill to what it manages.", [["Edge control", "Tipping the skis"], ["Rotary control", "Turning the skis"], ["Pressure control", "Force on the skis"]], "These are the three skiing skills.", MANUAL),
  ]);

  add("L2", "versatility", [
    multi("What do Versatility activities ask you to vary?", ["Turn shape", "Turn size", "Line"], ["Boot flex", "Binding position"], "You vary them at different speeds, on groomed and ungroomed snow.", "p15"),
    multi("What affects your performance in a Versatility activity?", ["Tactical decisions", "Equipment", "Terrain and snow conditions"], ["Years of membership", "Your group’s size"], "You should be able to describe how each one changed your run.", "p35"),
    blank("Hold the same ___ width while you change speed and turn shape.", ["corridor"], ["stance", "shoulder", "ski"], "Corridors give you a clear way to check accuracy.", "p105"),
    blank("___ at the end of a turn affects the ___ of the next one.", ["Braking", "initiation"], ["Poling", "name"], "Hard braking late in the turn costs you the start of the next.", "p89"),
    multi("Which lines through bumps does the guide list?", ["Large-radius turns", "Short, round turns", "Fall-line (zipper) line"], ["Straight traverse only", "Uphill skating"], "Skiing all three shows options as well as control.", "p116"),
    match("Match each term to its meaning.", [["Turn shape", "How round or complete the arc is"], ["Turn size", "How big the arc is"], ["Line", "The path you choose down the slope"]], "You can change one and keep the others the same.", MANUAL),
  ]);

  add("L2", "ma", [
    order("Put the movement analysis steps in order.", ["Observe", "Describe", "Evaluate", "Prescribe"], "You need to see and describe before you can judge or fix.", "p17"),
    blank("Compare the observed performance with the ___ performance.", ["desired"], ["average", "fastest", "previous"], "The gap between the two is what your prescription addresses.", "p18"),
    multi("Which choices do you make about how to open an analysis?", ["Body or skis", "Big picture or details", "Prescription or description"], ["Left turns or right turns", "Boots or poles"], "None of them is the only right way. Pick what works for you.", "p19"),
    match("Match each statement to its part of an analysis.", [["Observation", "“The tails slide out after the fall line.”"], ["Cause and effect", "“The legs stop turning, so the skis drift wide.”"], ["Comparison", "“The ideal turn is rounder than this one.”"], ["Prescription", "“Keep guiding both skis through the finish.”"]], "A complete analysis uses all four.", MANUAL),
    multi("Pick the ski performances, not the body movements.", ["Skis bend into an arc", "Tails skid", "Edges carve"], ["Knees flex", "Hips counter"], "Cause and effect links one from each group.", MANUAL),
    blank("Level 2 analyses cover ___ fundamentals for ___ skiers.", ["multiple", "intermediate"], ["single", "expert"], "Level 3 moves on to advanced and expert skiers.", "p17-21"),
  ]);

  add("L2", "tu", [
    order("Build the technical chain, from first cause to final result.", ["Body movements", "Ski performance", "Ski-snow interaction", "External forces", "The skier’s motion"], "This chain is the core of Technical Understanding 201.", "p23-24"),
    multi("What describes the skier’s resulting motion?", ["Speed", "Momentum", "Turn shape", "Turn size"], ["Boot flex", "Snow temperature"], "These are outcomes. Equipment and snow influence them.", "p24"),
    multi("Pick the ski performances the guide compares.", ["Carving", "Brushing", "Sideslipping", "Ski bending"], ["Angulating", "Flexing the knees"], "The other two are body movements.", "p24"),
    match("Match each claim to what it leaves out.", [["“Turning the legs makes a turn.”", "Where skis point isn’t always where they travel"], ["“More edge angle creates more turning.”", "Speed and ski orientation matter too"], ["“More pressure slows you down.”", "Pressure can come with acceleration"], ["“Finishing the turn controls speed.”", "Gradual turning differs from late braking"]], "All four are plausible but incomplete.", "p24"),
    match("Match each of Newton’s laws to skiing.", [["First law", "You go straight unless a force acts"], ["Second law", "More force, more acceleration"], ["Third law", "The snow pushes back equally"]], "Together they explain why you need the snow to turn.", MANUAL),
    match("Match each fundamental to its focus.", [["Fore/aft", "Pressure along the length of the ski"], ["Ski to ski", "Pressure toward the outside ski"], ["Edge angle", "Inclination and angulation"], ["Rotation", "Legs turning separately from the upper body"]], "The fifth regulates how much pressure is created.", MANUAL),
    blank("Movements do not have ___ outcomes.", ["fixed"], ["good", "visible", "early"], "The result depends on what the movement changes at the ski and snow.", "p24"),
    match("Match each term to its meaning.", [["Inclination", "The whole body leans into the turn"], ["Angulation", "Joints create angles to stay balanced"], ["Centripetal force", "The inward force that changes direction"], ["Momentum", "Mass times velocity"]], "You’ll use these words to explain what you see.", MANUAL),
    multi("Which joint movements does the guide list for the feet and legs?", ["Flex and extend", "Rotate", "Evert and invert"], ["Sidecut", "Camber"], "Sidecut and camber describe the ski.", "p109"),
  ]);

  add("L2", "teaching", [
    multi("What can you change when a lesson plan isn’t working?", ["Pacing", "Feedback", "Choice of activities", "Group management"], ["The student’s goal, without asking", "The student’s motivation"], "The plan adapts to the student, not the other way round.", "p27"),
    blank("Connect a student’s big-picture ___ to at least one Alpine Skiing ___.", ["goals", "Fundamental"], ["fears", "Run"], "That link gives your progression direction and focus.", "p27"),
    multi("Which terrain features can make a skill easier to teach?", ["Convex rollers", "Ridges", "Concave features", "Flatter slopes"], ["Lift mazes", "Parking lots"], "Pick the feature that does some of the teaching for you.", "p30"),
    blank("Balance feedback, ___ and active ___.", ["questioning", "listening"], ["lecturing", "skiing"], "Together they help you check learning and personalize the lesson.", "p39"),
    multi("Which are the guide’s pacing questions?", ["Allow more practice time?", "Clarify the activity’s relevance?", "Change the level of challenge?"], ["Skip the reflection?", "Follow the plan no matter what?"], "The fourth asks whether to apply the skill somewhere new.", "p30"),
    multi("What are the three parts of the Learning Connection?", ["Technical skills", "Teaching skills", "People skills"], ["Racing skills", "Sales skills"], "Every clinic in the guide says which of these it highlights.", "p7"),
    blank("Use accurate ___ to clarify activities and minimize ___ description.", ["demonstrations", "verbal"], ["schedules", "silent"], "Show more, say less.", "p39"),
  ]);

  add("L1", "skiing", [
    blank("Both skis maintain ___ with the snow.", ["contact"], ["speed", "angles", "distance"], "It’s the first Indicator of Integration.", "p3"),
    multi("Which turns explore the Indicators of Integration at Level 1?", ["Wedge Turns", "Wedge Christies"], ["Dynamic Parallel", "Pivot slips"], "These two are the focus of Precision Skiing 101.", "p8"),
  ]);
  add("L1", "ma", [
    multi("What can a Wedge Turn analysis look at?", ["Turn phases", "Speed", "Turn shape", "Ski-snow interaction"], ["Ski brand", "Trail name"], "Then you prioritize one Skiing Fundamental.", "p8"),
    blank("Link ___ and ski performance through cause and ___.", ["body", "effect"], ["pole", "speed"], "This link is the heart of any analysis.", "p8"),
  ]);
  add("L1", "teaching", [
    blank("Teach a peer in the ___ zone using the Teaching/Learning ___.", ["beginner", "Cycle"], ["expert", "Ladder"], "It’s a learning outcome of Precision Skiing 101.", "p8"),
    multi("Which topics are left to other training, not Precision Skiing 101?", ["Equipment orientation", "Getting up from a fall", "Riding lifts safely"], ["Teaching beginners to ski", "Teaching novice skiers"], "The guide points you to e-learning and new hire training for these.", "p8"),
  ]);
  add("L3", "skiing", [
    order("Order the Level 3 Integrated demonstrations as the guide lists them.", ["Wedge", "Wedge Christie", "Basic Parallel", "Dynamic Parallel"], "Level 3 adds Dynamic Parallel.", "p64"),
    blank("DIRT changes without changing the balance of skill ___ and application of ___.", ["blending", "fundamentals"], ["testing", "tactics"], "You should be able to explain this across all four turns.", "p42"),
  ]);
  add("L3", "ma", [
    multi("What do you compare against expert demonstrators on video?", ["Speed", "Turn shape", "Momentum"], ["Ski length", "Pole grip"], "Then you relate body and ski performance.", "p50"),
    blank("Evaluate a skill to ___ relationship, then prescribe a ___ change.", ["skill", "specific"], ["speed", "general"], "Level 3 looks at how fundamentals affect each other.", "p68"),
  ]);
  add("L3", "tu", [
    multi("Which claims does Technical Understanding 301 test?", ["“Pressure should peak at the apex of the turn.”", "“Always move forward into the new turn.”", "“Short turns require quicker leg rotation.”"], ["“Finishing the turn controls speed.”", "“More edge angle creates more turning.”"], "The other two are tested in Technical Understanding 201.", "p55"),
    blank("Movements, skis, snow and motion form a continuous ___ loop.", ["feedback"], ["safety", "training", "lift"], "Each one shapes the next.", "p54"),
  ]);
  add("L3", "teaching", [
    multi("Which variables does Teaching 302 use to adjust the challenge?", ["Speed", "Turn shape", "Terrain"], ["Boot size", "Lesson price"], "The aim is to keep students engaged, confident and reflecting.", "p60"),
    blank("Personalize activity ___ toward each student’s individual ___.", ["parameters", "goals"], ["names", "skis"], "Level 2 plans for the group’s goal. Level 3 personalizes further.", "p61"),
  ]);
  add("AT", "skiing", [
    multi("Which are clear, measurable ways to judge a demo’s accuracy?", ["Ski performance", "Line", "Turn size", "Corridor"], ["Confidence", "Style"], "Measurable parameters make self-assessment honest.", "p75"),
    blank("Trainer demos should be inspirational, consistent and ___.", ["accurate"], ["fast", "simple", "original"], "The demo is your visual communication.", "p75"),
  ]);
  add("AT", "ma", [
    order("Expand an analysis in the order the guide suggests.", ["Cert 1 standard", "Cert 2 standard", "Cert 3 standard"], "It teaches you to match depth to the instructor you’re training.", "p81"),
    multi("What belongs in an Alpine Trainer analysis?", ["A prescription for change", "How fundamentals interact", "Support from biomechanics or physics"], ["A ski recommendation", "A lesson price"], "All three are part of the learning outcome.", "p81"),
  ]);
  add("AT", "clinic", [
    multi("Pick the Safe Space elements named in the guide.", ["My Truth, my experience", "Track data, and be aware of meaning making", "Intention and impact", "Make “I” statements"], ["Speed and rhythm", "Line and shape"], "Clinic Leading 402 is built around these four.", "p84"),
    blank("Integrate the needs of ___ with the needs of clinic ___.", ["organizations", "participants"], ["examiners", "sponsors"], "Clinic Leading 401 trains this balance.", "p82"),
  ]);
})();
