export const extraMovies=[
 ["All the Bright Places","tt3907584","2020","Romantic drama","Two teenagers map the overlooked corners of Indiana as they learn what each has been carrying.","Indiana"],
 ["Avengers: Infinity War","tt4154756","2018","Superhero epic","Allies scattered across Earth and space race to keep the Infinity Stones from Thanos.","Wakanda"],
 ["Superman","tt5950044","2025","Superhero adventure","Clark Kent faces a crisis of public trust while Lex Luthor turns Metropolis against him.","Metropolis"],
 ["Get Out","tt5052448","2017","Psychological horror","A weekend with his girlfriend’s family leaves Chris questioning every encounter.","The Armitage estate"],
 ["The Skin I Live In","tt1189073","2011","Psychological thriller","A plastic surgeon’s experiments draw a captive woman into his private obsession.","El Cigarral"],
 ["The Truman Show","tt0120382","1998","Satirical drama","Small glitches in a picture-perfect seaside town lead Truman to investigate his own life.","Seahaven"],
 ["The Number 23","tt0481369","2007","Mystery thriller","A book about the number 23 begins to read like a record of its reader’s life.","The bookshop"],
 ["Searching","tt7668870","2018","Screenlife thriller","A father searches his missing daughter’s laptop and finds a life he barely recognizes.","Margot’s desktop"],
 ["Kingsman: The Secret Service","tt2802144","2014","Spy action","A London teenager enters an underground intelligence service through a lethal recruitment test.","Savile Row"],
 ["Primer","tt0390384","2004","Science fiction","Two engineers discover that their garage-built device can send its contents back in time.","The garage"],
 ["Project Almanac","tt2436386","2015","Found-footage sci-fi","Friends assemble a time machine from old blueprints and start revising their own recent past.","The basement"],
 ["The Matrix","tt0133093","1999","Cyberpunk sci-fi","A hacker follows a stranger out of the simulated world he has mistaken for reality.","The Nebuchadnezzar"],
 ["The Prestige","tt0482571","2006","Mystery drama","Two London magicians stake their lives on rival versions of an impossible trick.","The London stage"],
 ["Enemy","tt2316411","2013","Psychological thriller","A professor spots his exact double in a film and sets out to find the actor.","Toronto"],
 ["Source Code","tt0945513","2011","Sci-fi thriller","A soldier relives eight minutes on a Chicago commuter train to identify a bomber.","The Chicago train"],
 ["Brothers","tt0765010","2009","Family drama","A Marine returns from captivity to find that his younger brother has stepped in to care for his family.","The Cahill home"],
 ["Bhool Bhulaiyaa","tt0995031","2007","Horror comedy","A psychiatrist visits an ancestral palace where the legend of Manjulika has unsettled the household.","The ancestral palace"],
 ["Bhagam Bhag","tt0805184","2006","Comedy mystery","A theatre troupe looking for a leading lady in London gets caught in a murder investigation.","The London theatre"],
 ["Uncut Gems","tt5727208","2019","Crime thriller","A jeweller stakes his future on a rare black opal and a basketball bet.","The Diamond District"],
 ["Tenet","tt6723592","2020","Sci-fi espionage","An operative follows weapons moving backwards through time into an international conspiracy.","The Oslo freeport"],
 ["No Smoking","tt0995740","2007","Surreal thriller","A chain-smoker enters a secretive rehabilitation programme and discovers the price of breaking its rules.","Prayogshala"],
];
export const extraSeries=[
 ["Dexter","tt0773262","2006–2013","Crime drama","A Miami blood-spatter analyst hides his own killings behind a meticulously rehearsed routine.","Miami Metro"],
 ["From","tt9813792","2022","Mystery horror","New arrivals find that every road leads back to the same town, and shelter matters after sunset.","The township"],
 ["Dark","tt5753856","2017–2020","Sci-fi mystery","A missing child exposes connections between four families across generations.","Winden"],
 ["Daredevil","tt3322312","2015–2018","Superhero crime drama","Matt Murdock defends Hell’s Kitchen in court by day and on its rooftops by night.","Hell’s Kitchen"],
 ["Loki","tt9140554","2021–2023","Sci-fi adventure","A variant of Loki falls into the custody of the bureaucracy that polices time itself.","The TVA"],
 ["VisionQuest","tt23112594","2026","Marvel series","White Vision’s search for identity continues after the events of WandaVision.","Marvel Television"],
 ["Gen V","tt13159924","2023","Superhero satire","At Godolkin University, young superheroes compete for rankings while investigating what lies beneath the campus.","Godolkin University"],
 ["Peacemaker","tt13146488","2022","Superhero action comedy","Christopher Smith returns home and joins a covert team investigating Project Butterfly.","Evergreen"],
];
export function posterRow([title,id,year,genre,summary,venue]:string[]){return [title,id,id,year,genre,summary,venue];}


export const seedFilms=[
 ["Saw","saw","tt0387564","2004","Horror","Two strangers wake in a locked room with a tape, a timer and a choice.","Jigsaw’s workshop"],
 ["Everything Everywhere All at Once","everything-everywhere","tt6710474","2022","Sci-fi adventure","A laundromat owner facing an audit tumbles through the lives she might have lived.","The multiverse"],
 ["The Amazing Spider-Man 2","amazing-spider-man-2","tt1872181","2014","Superhero drama","Peter tries to keep Gwen close as Electro turns New York’s power grid against him.","New York City"],
 ["The Dark Knight","dark-knight","tt0468569","2008","Crime thriller","A new district attorney gives Gotham hope. The Joker makes that hope his target.","Gotham City"],
 ...extraMovies.map(posterRow),
];
export const seedSeries=[
 ["The Flash","the-flash","tt3107288","2014–2023","Superhero series","A lightning strike gives Barry Allen extraordinary speed and a second chance to investigate his mother’s death.","Central City"],
 ["Supernatural","supernatural","tt0460681","2005–2020","Supernatural horror","Sam and Dean Winchester cross America in their father’s Impala, hunting the things behind local legends.","The Impala"],
 ["The Boys","the-boys","tt1190634","2019–","Superhero satire","A team of vigilantes takes on Vought, the company behind America’s celebrity superheroes.","Vought Tower"],
 ...extraSeries.map(posterRow),
];
