/* ---------- the story after the first eleven jobs ---------- */
/* `say` is one line or a list played in turn; the other step fields are explained in g4_story.js */
const TALE=(()=>{const go=(p,text,o={})=>({p,text,...o});
// Small changes to the 11 jobs already in the game, so the clues are there from the first minute.
const ACT1_PATCH=[
 {job:'Night shift',step:0,say:'Bascombe: You must be Wren. Red jacket, just as I asked in the letter. Borrow something with wheels.',why:'You never say yes. The letter was not sent to you.'},
 {job:'House money',step:1,say:['Sol: So you are Wren. Funny. I had pictured somebody else.','Sol: Take it. But those three by the door think it is theirs.'],why:'Sol is the first to doubt you, and the one who will sell you out.'},
 {job:'Handle with care',step:0,say:'Bascombe: Old dial clocks, very fragile. I give them away, one street at a time. Do not ask.',why:'The forty clocks are for the forty dead.'},
 {job:'Handle with care',step:1,say:'Stallholder: Every one stopped at seventeen minutes past two. Drive like there is soup on the seat.',why:'2:17 is when the Halcyon went down.'},
 {job:'Quick hands',step:2,say:'Kit: All right, all right. Take it. You run like somebody who has had to.',why:'Kit, the thief in yellow, comes back as a friend.'},
 {job:'Low tide',end:'Toll: The tide brings the strangest things. It brought me a child once.',why:'Toll pulled the real Wren from the water.'},
 {job:'Twelve rounds',end:'Dun: You will do. My husband boxed like that. He took the Halcyon.',why:'First time anyone says the name.'},
 {job:'Dead drop',end:'Bascombe: Keep the parcel. It is only a whistle off a child\'s life jacket. It belongs to you, I believe.',why:'He is testing you. You do not recognise it.'},
 {job:'Last ferry',end:'You: The ferry can wait. I think I like it here.',why:'Label was "Wren:". From here on it is "You:".'},
 {job:'Clean slate',end:'You: A key, a kettle and a window on the harbour. That will do.',why:'Label was "Wren:".'}];

const JOBS=[
 // ---------------------------------------------------------------- ACT TWO: LOW WATER
 {act:2,n:'Low Water',pay:900,s:[
  {in:1,world:{hour:22.5,rain:0},text:'Get into any car',say:'You: Quiet night. Too quiet to sleep.'},
  go('north','Follow the radio signal to the north of the city',{say:['Low Water: You are listening to Low Water, for everybody awake who should not be.','Low Water: This one goes out to the stranger in the borrowed jacket.','You: That is a coincidence. That has to be a coincidence.']}),
  {fight:{at:'north',n:3,hp:55},text:'Deal with the men searching the transmitter',say:'Man: Radio girl is gone again. Who is this? Hold on. Red jacket.'},
  go('cinema','The signal has moved. Follow it to the cinema',{time:110,say:'Low Water: You came. That is more than I expected. Wrong hill, though. Try again.'})],
  end:'Low Water: Too slow, borrowed jacket. Sleep well. Lock your door.'},
 {act:2,n:'Forty names',pay:900,s:[
  go('plaza','Meet Nell at the clock tower',{world:{hour:9,rain:.3},say:'Bascombe: Nell keeps the tower clock and the city records. She wants a word. Be careful what you say to her.'}),
  go('park','Go to the memorial in the park',{say:['Nell: Twenty years ago this month the Halcyon went down in the harbour. Forty dead.','Nell: The Trust said fog. I was winding this clock that night. I could count the stars.','Nell: Go and read the stone in the park. Count the names. Then come back and tell me I am mad.']}),
  {fight:{at:'park',n:4,hp:55},text:'Stop the men breaking up the stone',say:'Workman: Trust orders. The stone comes out today. Walk on.'},
  go('plaza','Go back to Nell',{say:'You: Forty names. All from the same six streets.'})],
  end:'Nell: Forty names on the stone. But the ticket office sold forty-one.'},
 {act:2,n:'Small print',pay:1100,s:[
  {room:'loans',text:'Ask Quill about the forty-first ticket',say:'Bascombe: Quill reads contracts for pleasure. If there is a catch, Quill wrote it or knows who did.'},
  go('books','Get the claim papers copied before the shop closes',{time:110,care:45,say:['Quill: Those families owned the east quay. They were sailing to the mainland to put it in writing.','Quill: No owners, no claim. The Trust took it all. But a claim sleeps for twenty years before it dies.','Quill: One child lived. Wren. You have nine days, and then that quay is Dorothea Pell\'s for ever.']}),
  {heat:3,lose:1,text:'Lose Inspector Ruck',say:'Ruck: You in the red jacket. Those papers are police business. Everything about that boat is.'},
  {room:'home',text:'Hide the papers in your room',say:'You: One child lived, and everybody thinks it was me.'}],
  end:'You: I should have said no on the ferry. It was one word.'},
 {act:2,n:'Dinner with the Trust',pay:0,s:[
  go('spire','Meet Dorothea Pell at the Trust tower',{world:{hour:20,rain:0},say:'Pell: This is Dorothea Pell. I own most of what you can see. Come and have dinner. Nobody will hurt you.'}),
  {choice:{flag:'pell',q:'Pell slides an envelope across the table.',opts:[{v:'took',label:'Take the $4,000',cash:4000,say:'Pell: Sensible. You will hear from me once, and you will do what I ask.'},{v:'refused',label:'Push it back',say:'Pell: Pride. Your mother had it too. It did not float.'}]},text:'Decide',say:['Pell: Sell me your claim, Wren. You were six. You owe that quay nothing.','Pell: You trust Bascombe. How sweet. Has he told you what he was the engineer of?']},
  {fight:{at:'plaza',n:4,gun:1,hp:60,dx:-4},when:{pell:'refused'},text:'Get past Pell\'s men at the plaza',say:'Pell\'s man: She said dinner was free. She did not say anything about leaving.'},
  go('garage','Find Bascombe at the garage',{say:'You: The engineer of what?'})],
  end:'Mechanic: He went out. Took his coat, left his tea. He never leaves his tea.'},
 {act:2,n:'The engineer',pay:0,s:[
  {tail:{car:'sedan',col:0x20352e,to:'light',from:'park'},world:{hour:1,rain:1},text:'Follow Bascombe\'s green car without being seen',say:'Low Water: Your boss is out late in the rain. Dark green, one tail light. Do not let him see you.'},
  go('light','Walk up to Bascombe at the lighthouse',{foot:1,say:['Bascombe: I heard you two streets ago. You drive like a gate as well.','Bascombe: Pell told me the Halcyon was going down empty. An insurance job. I opened the valve myself.','Bascombe: Then I heard them singing on the lower deck.']}),
  {choice:{flag:'basc',q:'Bascombe waits for you to say something.',opts:[{v:'hear',label:'"Finish the story."',say:'Bascombe: I bought forty clocks. I wrote a name on the back of each. I could not keep them in the house.'},{v:'leave',label:'Walk away',say:'Bascombe: That is fair. There are forty clocks about this city with names on the back. Somebody should read them.'}]},text:'Decide'}],
  end:'Bascombe: Everything Pell ever paid me is in that ledger. I was only ever waiting for somebody to give it to.'},
 {act:2,n:'Yellow jacket',pay:1300,s:[
  {room:'cafe',world:{hour:15,rain:0},text:'See Yusra at Fathom Coffee',say:'Yusra: Kit has not come in. Nobody misses free cake twice. Something is wrong.'},
  {room:'bar',text:'Ask Sol if he has seen Kit',say:'Yusra: Ask Sol. He hears everything. I sometimes wonder who he repeats it to.'},
  {fight:{at:'dock',n:5,gun:1,hp:58},text:'Get Kit away from Pell\'s men',say:'Sol: Yellow jacket? Down by the dock with some Trust people. You did not hear it from me.'},
  {heat:3,lose:1,ride:'Kit',text:'Lose the police with Kit in the car',say:['Kit: They kept asking about you. Who you are, where you sleep, if you are afraid of boats.','Kit: Funny question, that last one. Left! Go left!']},
  go('cafe','Take Kit back to Fathom Coffee',{ride:'Kit',say:'Kit: You want the radio woman? I have seen her. Grey van, behind the cinema, every night at two.'})],
  end:'Yusra: Two cakes. One each. Sit.'},
 {act:2,n:'Someone is meeting me',pay:0,s:[
  go('cinema','Wait behind the cinema at two in the morning',{world:{hour:2,rain:0},say:'Low Water: Last record of the night. For the one who said yes when they should have said nothing.'}),
  {tail:{car:'van',col:0x6d7276,to:'ferry',from:'cinema'},text:'Follow the grey van without being seen',say:'You: There you are.'},
  go('ferry','Walk up to the woman at the ferry terminal',{foot:1,card:'You are not Wren',say:['Woman: You still have my jacket.','You: You said somebody was meeting you. You said, just say yes.','Woman: I had a letter from a man I had never met, on a boat I could barely stand on. I needed to see who came.','Woman: Eleven jobs, and three lots of men with guns. So now I know. Thank you for that.','Woman: I am Wren.']})],
  end:'Wren: You can shout at me on the way. We have six days left.'},
 // ---------------------------------------------------------------- ACT THREE: THE FORTY-FIRST
 {act:3,n:'What the tide brought',pay:1200,s:[
  go('market','Pick Wren up at the market',{world:{hour:17,rain:0},say:'You: You used me as bait. Wren: Yes. You were very good at it.'}),
  go('light','Drive Wren to the lighthouse',{ride:'Wren',care:60,say:['Wren: Twenty years I have dreamed about that water. I took one ferry in my life since, and I met you.','Wren: Do you want to know why you? You were whistling. Nobody frightened whistles.']}),
  {fight:{at:'light',n:4,gun:1,hp:60},text:'Protect Toll and the lighthouse',say:'Toll: They have come for my log book. Twenty years it sat there, and tonight they want to read!'}],
  end:'Toll: Clear night, no wind, no fog. I wrote it down. Hello, little one. You kept the whistle.'},
 {act:3,n:'What Bascombe burned',pay:0,s:[
  {room:'home',world:{hour:23,rain:.6},text:'Bascombe is waiting in your room',say:'You: Who left my light on?'},
  {fight:{at:'home',n:5,gun:2,hp:60},text:'Get Bascombe out of the hotel',give:[2,24],say:['Bascombe: I knew the first night. Wren wrote back that boats terrify her. You came off that ferry whistling.','Bascombe: The file I burned had her photograph in it. Without it, Wren is whoever I swear she is.','Bascombe: I thought it would keep the real one safe. And I had got used to you. Get down!']},
  go('gym','Take Bascombe to Dry Dock Gym',{ride:'Bascombe',time:75,say:'Bascombe: Only four people know I was coming here. I counted them on the stairs. I do not like the answer.'})],
  end:'Dun: He can sleep in the ring. My husband was on that boat, Bascombe. We will talk when this is over.'},
 {act:3,n:'The fourth person',pay:0,s:[
  {fight:{at:'gym',n:4,hp:62},world:{hour:6,rain:0},text:'Defend the gym, first wave',say:'Dun: Six in the morning and I have visitors. Hands up, chin down.'},
  {fight:{at:'gym',n:5,gun:2,hp:62},text:'Defend the gym, second wave',say:'Kit: More at the front! Bascombe is not in the ring! They took him out the back!'},
  {room:'bar',text:'Go to the Nightjar Bar',say:'You: Yusra, Kit, Dun. And one man who had pictured somebody else.'},
  {choice:{flag:'sol',q:'Sol puts both hands on the bar.',opts:[{v:'spare',label:'Tell him to make it right',say:'Sol: He is at the port, behind the red containers. I will leave the gate open. It is the least I can do.'},{v:'cut',label:'Take his keys and close the bar',say:'Sol: The port. Behind the red containers. I would not go through the gate.'}]},text:'Decide',say:['Sol: I owed Quill eleven thousand. Pell bought the debt. She only ever asked me to listen.','Sol: You were always a rotten Wren. She would have hated this place.']}],
  end:'You: Nobody in this city is who they said on the first night. Including me.'},
 {act:3,n:'Dead weight',pay:1600,s:[
  {fight:{at:'port',n:3,gun:1,hp:60,dx:7},when:{sol:'spare'},text:'Get through the port gate',say:'Sol: Gate is open. Three of them, one gun. That is me and you square.'},
  {fight:{at:'port',n:5,gun:3,hp:62,dx:7},when:{sol:'cut'},give:[2,36],text:'Fight through the port gate',say:'Quill: Thirty-six rounds. On the house. I should not have sold that debt.'},
  go('port','Get Bascombe to the car',{ride:'Bascombe',say:'Bascombe: She offered me a boat out. I told her I have gone off boats.'}),
  go('plaza','Get to the Trust tower before the black Drover does',{ride:'Bascombe',say:'Bascombe: My ledger is in her black car. She will want it in the tower tonight. Cut them off.'}),
  {chase:1,chaseCar:{type:'suv',col:0x1a1c1f},ride:'Bascombe',text:'Stop the black Drover that has the ledger',say:'Bascombe: There. Every payment, every name. Without it I am only an old man talking.'},
  {heat:4,lose:1,ride:'Bascombe',text:'Lose the police',say:'Ruck: All cars. The fake Wren has the engineer. Bring me both of them.'}],
  end:'Bascombe: She called you the fake. So Pell knows. Then there is no use hiding any more.'},
 {act:3,n:'Every light in the city',pay:1800,s:[
  go('books','Meet Wren and Nell at the bookshop',{world:{hour:23,rain:0},say:'Nell: The claim must be made in person, before 2:17 in the morning, twenty years to the minute. That is tomorrow.'}),
  {hold:90,heat:5,text:'Draw every patrol car for 90 seconds',say:['Wren: I need the mast on the north hill for a minute and a half. Every patrol in the city is parked on it.','You: So they need something better to look at.','Low Water: This is Low Water, on every channel. My name is Wren. Pull up a chair.']},
  {heat:3,lose:1,text:'Now disappear',say:'Low Water: I am going to tell you about a clear night with no fog in it.'},
  go('dock','Meet Wren by the dock',{say:'Low Water: Forty people. Tomorrow, at 2:17, come down to the water and hear the rest.'})],
  end:'Wren: That is every window on the hill lit up. They were all listening.'},
 {act:3,n:'Seventeen minutes past two',pay:5000,s:[
  go('cinema','Pick up Wren behind the cinema',{when:{pell:'took'},world:{hour:1.6,rain:1},say:['Pell: You took my envelope. I said you would hear from me once. This is me asking. Drive the other way.','You: Your envelope is in the harbour. It did not float.']}),
  go('cinema','Pick up Wren behind the cinema',{when:{pell:'refused'},world:{hour:1.6,rain:1},say:'Pell: One last offer. Drive the other way. You are nobody. You could be nobody with a great deal of money.'}),
  go('plaza','Get Wren across the city',{ride:'Wren',heat:4,time:85,say:['Wren: If I start shaking when I see the boats, talk to me. About anything.','You: I can whistle.']}),
  go('plaza','Get out and hand Ruck the ledger',{foot:1,truce:1,say:['Ruck: Out of the car. My brother Daniel was a deckhand on that boat. Pell told me this girl\'s family sank it.','You: Page nine. Daniel Ruck, deckhand. She paid four hundred for him. It is her handwriting.','Ruck: All cars, stand down. I said stand down. Go. Go!']}),
  {fight:{at:'ferry',n:3,gun:1,hp:65,dz:-7},when:{sol:'spare'},give:[2,24],text:'Clear the ferry terminal',say:['Pell: Nobody goes through that door tonight.','Sol: I sent two of them home. Told them the bar was open. Go on, whoever you are.']},
  {fight:{at:'ferry',n:5,gun:2,hp:65,dz:-7},when:{sol:'cut'},give:[2,24],text:'Clear the ferry terminal',say:'Pell: Nobody goes through that door tonight.'},
  {choice:{flag:'name',q:'The clerk uncaps a pen. "Name?"',opts:[{v:'hers',label:'"Her name is Wren."'},{v:'mine',label:'"Wren."'},{v:'forty',label:'Read out the forty names',needs:'all forty clocks found'}]},card:'2:16',text:'Answer the clerk',say:'Clerk: One minute left. I need whoever is claiming to say it out loud. Name?'}],
  end:''},
 {act:4,n:'The morning boat',pay:0,s:[
  go('ferry','Go down to meet the morning ferry',{world:{hour:7,rain:0},say:'Pike: Early for once. One passenger, no luggage. Looks a bit lost.'})],
  end:'You: You must be... no. Tell me yourself. What is your name?'}];

const ENDINGS={
 hers:{title:'Her name is Wren',say:['You: Her name is Wren.','Wren: Wren Tallis. I was the forty-first. I am here for the east quay.','Clerk: Sixteen minutes past two. Granted.','Bascombe: Then I will say my part as well. Inspector, bring the cuffs that fit an old man.','Wren: Keep the jacket. You can have it properly now.'],
  after:'Wren owns the quay. Pell and Bascombe are arrested. Low Water plays every night and says hello to you. The tower clock runs again. You keep the red jacket and your own small life, and still nobody has asked your name.'},
 mine:{title:'Wren',say:['You: Wren.','Bascombe: I swear to it. That is Wren Tallis.','Clerk: Sixteen minutes past two. Granted.','Wren: I needed to know who would come for me. I should have looked at who was already there.','Low Water: ...'],
  after:'You own the quay and collect $500 a day. Pell is finished. The real Wren leaves on the next boat, and channel ninety-one is only static from now on. Everybody calls you Wren. Bascombe never looks at you when he says it.'},
 forty:{title:'The forty',say:['You: Ada Pruett, baker. Tomas Pruett, her boy. Josephine Tallis, who could not swim.','Nell: Clerk, the claim passes to any named heir. There are two hundred people outside. They heard the radio.','Clerk: Seventeen past... no. My watch is fast. It is sixteen minutes past. Granted. All of it. To all of you.','Wren: You read my mother\'s name. Nobody has said it out loud in twenty years.','Clerk: And yours? For the witness line.'],
  after:'The quay goes back to all forty families. The player types their own name, or leaves it blank, and from then on the city uses it. The forty clocks start running. This is the true ending.',nameEntry:1}};

// Forty clocks to find, each with a name on the back. Unlocked after "The engineer". Seven belong to people you know.
const CLOCKS=['Ada Pruett, baker','Tomas Pruett, her boy','Josephine Tallis, who could not swim','Edwin Tallis, net maker','Daniel Ruck, deckhand','Anselm Dunmore, boxer','Idris Haddad, who sold coffee from a cart','Lena Ambrose, who wound the tower clock','Eleni Petrakis, singer','Hugh Pike, ticket collector','Bertram Oakes, crane driver','Sunniva Oakes, seamstress','Felix Oakes, aged nine','Odile Marchetti, midwife','Paolo Marchetti, roofer','Constance Birch, teacher','Walter Birch, who kept pigeons','Rashid Noor, sailmaker','Amina Noor, bookkeeper','Yara Noor, aged four','Gwen Lister, welder','Orla Finnegan, fishwife','Patrick Finnegan, her brother','Stefan Kowal, tram driver','Halina Kowal, nurse','Augustus Reed, organ tuner','Mei-Lin Soong, herbalist','Peter Soong, postman','Clara Voysey, sign painter','Jonas Lindahl, carpenter','Britta Lindahl, weaver','Samuel Okoro, diver','Grace Okoro, cook','Emmett Shaw, night watchman','Dolores Vega, dancer','Ignacio Vega, who played for her','Ruth Hallam, laundress','Arthur Hallam, retired','Winifred Moss, landlady','A baby, not yet named'];

// Heard on the car radio between jobs. `from`/`to` are story job numbers (0 is Night shift).
const RADIO=[
 {from:2,to:11,say:'Low Water: It is late and the tide is out. If you are new in town, welcome. If you are pretending, me too.'},
 {from:4,to:11,say:'Low Water: A listener asks who I am. I am whoever is still awake. Next question.'},
 {from:7,to:11,say:'Low Water: Somebody made a noise at the port gate tonight. Hope your ears are all right, borrowed jacket.'},
 {from:12,to:17,say:'Low Water: Clear sky over the harbour. No fog. There is hardly ever any fog, have you noticed?'},
 {from:13,to:17,say:'Low Water: Here is a riddle. What does the city stop to remember, and nobody can tell you why it happened?'},
 {from:16,to:17,say:'Low Water: I took a ferry once. Somebody lent me their coat. I gave them mine. I think about that a lot.'},
 {from:18,to:23,say:'Low Water: To my friend in the red jacket. You are flat on the high notes, but keep whistling.'},
 {from:22,to:23,say:'Low Water: Tomorrow at 2:17. Bring a coat. Bring your grandmother.'},
 {from:24,ending:'hers',say:'Low Water: This is Wren Tallis, live from my own front window. Good evening, Port Ansel.'},
 {from:24,ending:'mine',say:'(static)'},
 {from:24,ending:'forty',say:'Low Water: Forty clocks are ticking down on the quay tonight. It is a terrible racket. I love it.'}];
return{JOBS,ENDINGS,CLOCKS,RADIO,ACT1_PATCH}})();
