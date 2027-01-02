# Fog City Cab

**▶ [Play it in your browser](https://lucasmasen.github.io/fog-city-cab/)** (desktop or phone, no install)

A 3D San Francisco taxi driving game that runs in the browser. Single HTML file, three.js.

## Play

Serve this folder with any static web server and open `index.html`, for example:

    python3 -m http.server 8000

## How to play

Drive to the person waving, stop next to them, then take them where they want to go. The faster you deliver, the more the fare pays, and back-to-back on-time rides build a streak.

| Key | Action |
| --- | --- |
| W / S | gas / brake (S again when stopped to reverse) |
| A / D | steer |
| Space | handbrake: drift, or hold with W for a burnout |
| C / V | change camera |
| M | big map (- / + zoom) |
| E | horn |
| 1 | answer a rider's small talk (a few seconds after they speak; they tip about 8% more) |
| comma, period | turn signal left, right (it clicks off after the turn, or press again to cancel) |
| slash | hazard lights: both signals flash until you press it again |
| semicolon | speed limiter: the gas stops pushing at the posted limit (off by default) |
| apostrophe | minimap zoom: normal (380 m), close (220 m), wide (620 m); remembered; with shift it switches between a map that turns with the cab and a fixed north-up map |
| F, G, H | time of day, weather, high beams |
| B, P | change car, garage (paint, upgrades, tunes) |
| O | home (when stopped): shift recap, sleep, furniture |
| L | phone (when stopped): bank, rider messages, daily challenges |
| T | mode: taxi, sprint, free roam |
| Esc | pause: career stats, volume, graphics quality, units mph or km/h with I (H on the pause screen lists every key) |
| N | mute |
| ` (backtick) | photo mode: hide the hud; [ and ] zoom, Enter saves a png of the view |
| R | radio: in play, next station then off; on the pause screen, opens the station list (0 to 5 picks one) |
| U | put the cab back on the road |

Backing up (press S again when stopped) plays a soft reverse beep, like a delivery truck, along with the white reverse lamps. It follows the mute key.

A small blue lamp on the dash (between the two turn arrows) lights while the high beams are on (H).

Gamepad (plug in or press a button, the game says "gamepad connected"): right trigger gas, left trigger or B brake and reverse, left stick steers (analog, with a dead zone), A handbrake, X horn, Y camera, left bumper look back, right bumper high beams, start pause, select big map, d-pad up radio, down time of day, left weather, right next car. In the pause menu X cycles graphics, Y shows the controls and the stick left or right sets the volume.

Touch screens: touch the screen once and on-screen buttons appear while you drive (steer left and right, gas, brake, handbrake, horn, camera, map, pause). The speedometer and fuel dials slide to the middle and the minimap to the top right so thumbs never cover them. Tap the minimap to change its zoom. Tap the title screen to start.

## Features

- The real streets, buildings and hills of San Francisco, with traffic, streetcars, cyclists, pedestrians and working traffic lights.
- Taxi fares with speed-based pay, streaks and a fare summary card after every drop-off (time, speed bonus, tip, average speed).
- Garage with several cars that cost fare money, paint, upgrades with before/after stats, a nicer interior for bigger tips, rims, window tint, roof flags (pennants and a checker flag on an antenna), side-stripe liveries, roof sign styles (the roof light goes dark while a rider is aboard), handling tunes, a cab level, and a 60-second test drive for cars you have not bought.
- Home base: stop the cab and press O (or the home button) to see your shift and rent, sleep till morning to end the shift and start rested (+8% fares for 5 minutes of driving), and buy furniture: a comfy bed (sleep refuels and repairs), an espresso machine (longer, bigger rested bonus) and a better lease (-15% rent). The home screen also has a copy button that puts a one-line shift summary on the clipboard.
- Fuel: the tank drains with throttle and speed, a gauge sits beside the speedo, 12 pump spots (orange F on the minimap) refill the tank when you park beside them for $2 a litre ($1.70 with the fuel card from home), an empty tank cuts the engine, and the garage sells a bigger fuel tank.
- Career ranks: lifetime fares take you from rookie through city driver, local, street smart and veteran to fog city legend. Each new rank pays $20 on arrival; the phone shows your rank and fares to the next one, and the pause screen lists it with your stats.
- Phone: stop the cab and press L (or the phone button) for your bank balance, rent countdown, lifetime earnings, daily challenges, your driver rating tier with progress to the next one, and a message inbox. Riders who loved or hated their ride text you after the drop-off, in the voice of their personality.
- Daily challenges: three goals that change every day (finish fares, earn money, smooth rides, beat the par time, five-star rides, long hauls, in-a-hurry and gentle rides, tourist tours, rush hour fares, night fares, collecting tips). The first one you haven't finished shows on the hud, all three are listed at home, and each pays a cash bonus when done.
- Rating tier changes pop up as a message: a gold one when you climb to a better tier (with the new fare bonus), a red one when a rough ride drops you a tier.
- Trophy shelf: the home screen shows every milestone badge you have earned (19 to collect, $25 each), and a fuel card there cuts pump fuel by 15%.
- Rush hour: when the sky is at sunset (F cycles the time of day) commuters pay 20% more per fare, and night fares pay 10% more. The bonus shows on the hud.
- Rent: every 12 minutes of driving the parking spot costs rent ($120, plus $20 per cab level up to $320). A countdown sits on the hud and the total shows on the pause screen; if you can't cover it your balance goes red until the next fares.
- HUD size: on the pause screen, U (or click the label at the top right) cycles the hud between normal, large and small, handy on small or very large screens. It is saved.
- Accessibility: on the pause screen, O cycles the size of message text (normal, large, huge) and J turns on high contrast, which gives panels a near-solid background and brightens the dim secondary text. Both are saved, and X resets them.
- Cab nickname: at home (O), the your cab card lets you name the cab (up to 16 letters). The name shows on the hud next to the cab level and on the phone.
- Savings account: on the phone's you tab, deposit up to $100 of cash at a time or withdraw it all. Savings earn 2% interest (at most $40) every rent day and are saved with the game.
- Cab loan: on the phone's you tab, borrow $100 at a time (you owe $110, never more than $330 in total) and repay up to $100 whenever you have cash. $55 of the loan is taken on every rent day.
- Tips jar (home furniture, $280): smooth-ride tips are 10% bigger.
- Shift goal: each shift has a cash target ($150, plus $50 per cab level up to $650) shown on the hud next to your shift earnings. Reach it and you get a bonus worth a quarter of the target, once per day. It also shows on the home screen and the phone. The hud also names your active tuning preset when it isn't the balanced one.
- Personal bests: your best shift, best tip, longest drift and fastest courier run are remembered. Beating one shows a toast, and the phone career tab lists them in a card at the top
- Free roam (T until the mode says free roam): no fares, just driving. The hud points you at the nearest landmark you have not photographed yet, with its distance and how many you have done; photo mode (backtick, then Enter) pays $20 for each first photo
- Courier parcel runs: when you have no fare, every few minutes a courier offers a parcel. Stop at the orange pin to collect it, then stop at the second pin to drop it off before the clock runs out. Deliver with more than 40% of the clock left for a 25% fast delivery bonus. It pays about $28 plus $4 per cab level and a little more for distance, shows on the hud and both maps, and the career tab counts deliveries.
- More courier: press I while heading to an uncollected parcel to turn it down for free. Delivering parcels is a daily challenge now and then, badges unlock the moment you deliver (ten fast deliveries earn the express courier badge), and the phone career card shows how much parcels have paid.
- Fragile parcels: about one courier job in three is fragile (+20% pay). Any real knock on the way to the drop cracks it and cuts the pay by 40%, so drive smooth
- Story missions: after a few fares, a short story starts when you have no other job: the lost courier bag (8 fares), a night of three fares (15 fares, after dark) festival day (25 fares), the film crew (35 fares), the market morning (45 fares), the harbour pilot (55 fares), sunrise at the beach (65 fares), moving day (75 fares) and the night owl route (90 fares, after dark) bridge day (100 fares) ballgame day (115 fares), the last ferry (135 fares, 7 minute clock) the countdown night (155 fares, after dark) and kite day (175 fares). Drive to each yellow diamond stop in order, no clock; the last stop pays a one-time bonus. I puts a story off before its first stop; finished stories show on the phone career tab, with two badges
- Rider patience: every pickup has a countdown based on the distance to the rider. At 20 seconds left they get impatient (and the hud shows the seconds); at zero they take another cab and your rating drops 0.03. Reach them with more than 30 seconds left for a $3 prompt pickup bonus. Both counts show on the phone career tab.
- Passing on a fare: I while you are still heading to a pickup turns the rider down (rating -0.04) and finds you another one. Not allowed once they are in the cab.
- Low fuel warnings: at a quarter tank and again near empty the game beeps and the toast names the closest pump and how far it is. The title screen also shows your balance, cab level, rating and whether today's streak is paid.
- Damage and tow: crashes wear down your body condition (bar on the hud), a battered cab loses power, the pump crews repair it while you wait ($3 a percent), and Y calls a $60 tow when the tank is empty.
- Pickup wait meter: the pickup bar shows how long the rider has been standing there once it passes 45 s. Past a minute the tip shrinks by half a percent a second (down to 30% off), and the fare card says when you kept them waiting. Time spent in a taxi rank queue does not count against you.
- Cab wash: the paint gets dirty as you drive (twice as fast in rain, three times in a storm). A 'dirty' label shows on the hud past 25%, riders tip up to 30% less in a grubby cab, and parking beside any pump washes it for $0.15 a percent. Saved with your game.
- Tuning shop in the garage: buy parts per car (gearing, brake balance, camber kit, coilovers, tire pressure, turbocharger with boost gauge, rear wing, steering rack, exhaust sounds) and tune them with sliders that change how the car drives and looks, with live stat bars and one-click presets.
- Career stats (rides, earnings, best fare, miles, time at the wheel) saved in your browser, shown on the pause screen. The fare card says "new best fare!" when a ride beats your record.
- In-car radio (R): five original stations made live with Web Audio (lo-fi beats, synth pop, swing jazz, night-drive synthwave, drumless harbor ambient), each with a DJ intro. Its own volume slider is on the pause screen and your last station is remembered.
- Radio listening time is tracked per station while you drive (muted time does not count). Once your top station has a minute of airtime the phone career tab shows your favourite station, and listening to every station for three minutes each earns the dial surfer badge. A daily challenge asks for a few minutes of radio while driving. With the radio on, the DJ also mentions the weather every few minutes.
- Mileage: the phone career tab shows your fuel economy over the whole career (mpg, or L / 100 km when units are km/h). Heavy throttle burns more, so smooth driving shows up here.
- Calm rides earn a tip: no crashes and no hard braking while you have a passenger pays up to 30% extra.
- Live fare: while a rider is on board the hud shows what the fare is worth right now in dollars, next to the speed multiplier. It drops if you dawdle and climbs when you hurry, and includes every bonus on the ride (before tip).
- Riders sometimes comment on the weather a few seconds into a ride when it is foggy, raining or stormy.
- Wipers swish while it rains, faster in a storm.
- Passengers have personalities (chatty, quiet, hurried, tourist, grumpy, cheery): they greet you, react to crashes and hard braking, say goodbye in their own voice, make a little small talk half way through the ride, point out landmarks you pass (tourist, chatty and cheery riders) or comment on a sunset or night ride, and tip differently.
- - Landmark photos: take a photo mode picture (` then Enter) within about 140 m of a landmark for $20, once per landmark. The city guide on the phone shows which ones you have photographed.
- Shutterbug badge: photograph five different landmarks (see landmark photos above) to earn it.
- Photo count: the phone career tab shows how many pictures you have saved and how many landmarks they cover.
- Horn styles: the garage sells five horn sounds (city beep, bright toot, deep bellow, bike bell, ferry blast). You keep the horn you pick for every car.
- Garage showroom: a button in the garage turns it into a turntable view. The camera slowly circles the parked cab, drag sideways to turn it yourself, and a bottom strip lets you try paint, rims and liveries (buying works the same as in the garage).
Tourist tours: about one rider in six is a tourist who wants a landmark stop first. Park at the stop, they snap photos for a few seconds, then you drive on to their final destination. The whole tour pays 25% more.
- In-a-hurry fares: some riders are late. The par time is about 28% shorter and the fare pays 35% more.
- Quiet ride fares: some riders hate the horn. Leave E alone for the whole ride and the fare pays 15% more with a 50% bigger tip. One honk and the tip is gone.
- Dog fares: now and then a rider brings a dog. The fare pays 12% more, bumps and hard stops scare the dog (it barks), and a calm ride earns a 30% bigger tip (a rough one cuts it by 20%). Counted in the career tab and in a daily challenge.
- Music lover fares: some riders ask for a radio station by name (shown on the hud). Keep that station playing (R) for most of the ride and the fare pays 12% more with a 30% bigger tip; ignore them and the tip drops by 20%. Counted in the career tab and in a daily challenge.
- Sleepy rider fares: some riders doze off in the back. Let them sleep (no big bumps or hard braking) and the fare pays 10% more with a 50% bigger tip; wake them and the tip drops by 30%. Shown on the hud, has its own daily challenge.
- Carsick rider fares: some riders get queasy in corners. Take turns gently (they complain if you whip around bends) and the fare pays 10% more with a 40% bigger tip; make them sick and the tip halves. Shown on the hud, has its own daily challenge.
- Heavy bags fares: some riders load up the boot. The fare pays 18% more, bumps upset them faster, and a smooth ride earns a 40% bigger tip (a rough one cuts it by 30%). Counted in the career tab and in a daily challenge.
- VIP fares: once your rating reaches top rated (4.6+), some riders are VIPs. The fare pays 60% more, but they only tip if the ride stays calm. A VIP daily challenge shows up for top-rated drivers.
- Group fares also have a daily challenge.
- Group fares: now and then a group of friends climbs in. The fare pays 20% more, and the trip log marks it as a group ride.
- Regular riders: give a rider 4 stars or more three times and they become a regular. Regulars call you again with the same face, say hello warmly, and pay 15% more. The phone lists your regulars and how close others are.
- City guide: the phone has tabs (you, trips and messages, city guide). The guide lists every landmark in the city. The first time you drop a rider at one it ticks off and pays a $15 explorer bonus, and seeing all of them pays $250. The guide also shows your most visited place.
- Career tab: the phone also shows your totals (fares, earnings, best fare, tips, miles, time at the wheel), your best on-time streak and how many fares you finished of each type.
- Fare card: the card after each drop-off names the rider type in its heading (for example "quiet fare").
- Business rider fares: someone on a work call wants quiet. Switch the radio off (R) for most of the ride and the fare pays 14% more with a 30% bigger tip; leave the music on and the tip drops by 30%. Shown on the hud, counted in the career tab and in a daily challenge.
- Nervous riders: about one fare in ten is a nervous rider (+12% fare). Every close call with traffic during the ride scares them: no scares gives a x1.4 tip, one scare x0.9, more x0.5. A daily challenge asks for scare-free nervous rides.
- Thrill riders: about one fare in ten wants excitement (+12% fare). Hold a drift with the handbrake during the ride and they tip x1.5; a flat ride tips x0.9. A daily challenge asks for a few of them.
- Scenic riders (+10%): they want to enjoy the view. Stay under about 45 km/h for most of the ride for a x1.5 tip; rushing tips x0.7.
- Celebrating riders (+10%): honk the horn (E) in the last 60 m of the ride for a x1.5 tip; no honk tips x0.8.
- Punctual riders (+10%): finish within 15% of the estimated time for a x1.5 tip; rushing or crawling tips x0.9.
- Eco riders (+10%): keep the pedal on the floor for under a fifth of the ride for a x1.5 tip; a lead foot tips x0.7.
- Fussy riders (+10%): keep the cab body free of any hit all ride for a x1.5 tip; one scrape tips x0.6.
- Stickler riders (+10%): stay under the posted speed limit all ride for a x1.5 tip; speeding for more than three seconds tips x0.7. They only appear with the speed warning on.
- Talkative riders (+10%): they ask up to three small-talk questions; answer each with 1 for a x1.5 tip, ignore them and it tips x0.6.
- Rider guide: the last phone tab explains every rider type (regulars, VIP, group, long haul, tour, hurry, gentle, quiet, heavy bags, dog, music lover, business, sleepy, carsick, nervous, thrill, scenic, celebrating, punctual, eco, fussy, stickler, talkative, booked): the pay bonus, what to do for a tip, and how many of each you have finished.
- Fare offers: the phone's fare offers tab lists three nearby riders with their distance. Take one and you head to that rider next. Booked fares pay 10% more than a rider who flags you down, and there is a daily challenge for them. Ask for new offers any time.
- Gentle rides: some riders ask for a smooth trip. Keep it calm for double tips; a rough ride earns no tip at all.
- Long hauls: about one rider in five wants a trip right across the city. The toast says so, and the fare pays 30% more.
- Driver rating: every rider leaves 1 to 5 stars for a smooth, quick ride. Your running rating (shown on the hud) unlocks better fares: preferred (4.3+) pays 10% more, top rated (4.6+) 20%, elite (4.85+) 30%. Rough rides pull it back down.
- Comfort settings on the pause screen: keyboard steering response (T: normal, sharp, soft) and chase camera distance (Y: close, normal, far). Both are saved. The camera you pick (C or V) is remembered for next time too. X on the pause screen puts hud size, steering, camera distance and camera shake back to normal.
- Camera shake after crashes can be turned off with V on the pause screen (or click the line); it is saved.
- Daily streak: the first fare you finish each day pays a streak bonus of $10 per day in a row (up to $70). Miss a day and it starts over.
- Badges: ten milestones (first fare, 10/50/100 rides, $1,000 and $10,000 earned, on-time streak, 20 miles, a 3-day streak, top rated) unlock once each, pay $25 and are listed under badges on the phone career tab.
- Weekly earnings: the phone career tab draws a bar chart of what you earned each of the last 7 days (today highlighted), with the week total and your best day. A best-day card shows your record for one calendar day.
- Top speed: the phone career tab shows your fastest speed ever. Two more badges use it and your record: lead foot (reach 100 mph) and gentle driver (25 rides without hitting a pedestrian).
- Pause screen with volume and graphics quality; the game also pauses when you switch tabs.
- Graphics that look after themselves: a new player starts on low, and after about 12 seconds of smooth driving the game tries medium. If medium struggles it goes back to low and stays there. When frames fall behind, the picture gets slightly softer until it keeps up, then sharpens again. If it stays under about 24 fps it drops a whole level. Pick a level yourself with K and it stops choosing for you; turn all of it off with F on the pause screen, which also shows the fps.
- Bad weather pay: rain adds 10% and storms 20% to every fare. It shows on the hud, the weather toast, the fare summary card and the phone offers, there is a daily challenge for wet fares, and the career tab counts them.
- Fog: when the weather is fog (G cycles it) a far-off bay foghorn sounds every half minute or so, fares pay 8% more (hud, toast and fare card say fog pay), a first-run tip explains it, a daily challenge asks for fares in thick fog, and the career tab counts them. Ten foggy fares earn the fog city local badge.
- Lost property: about one ride in eight, a happy rider leaves something in the cab. The hud names the landmark to take it to and counts down 10 minutes; a purple square on the minimap marks the spot; stop there for $40 plus $5 per cab level. The career tab counts items returned.
- Taxi meter: with a rider on board the cab ticks softly every 60 metres, like a real fare meter. Turn it off with B on the pause screen.
- Law-abiding challenge: a daily challenge asks for fares finished without a speeding warning on the way to the drop-off (off if you turned the warning off).
- Freeways: 101, 280, 80, the Central Freeway and both bridges have their real lane counts, solid dividers and guardrails you slide along, and green signs before each exit with the real street name. Traffic uses every lane, keeps right-lane cars slower, passes slow ones and takes the ramps. Overpasses and underpasses follow the real map: the right road is on top, with room to drive underneath.
- Speed limits: a limit sign sits beside the speedometer (freeways 55, main streets 35, side streets 25, ramps 15, or 90, 55 and 40 in km/h). Drive well over it and the speed number warms up to amber, then red, with a soft chime after a few seconds. Keep speeding for about seven seconds and you get a ticket: $25, or $40 if you are far over (never more than the cash you have). The phone career tab counts your tickets and fines. Turn the warning and the fines off together with L on the pause screen.
- Police chases: running a red light, crashing into a car or earning a speeding ticket builds heat, shown as up to three stars at the top of the screen. Cruisers with flashing lights and a wailing siren (made with web audio, louder as they close in) spawn out of sight and chase you along the streets. Lose them by staying well out of sight for about eight seconds, or get boxed in (stopped with a cruiser at your door for three seconds) and you are busted: a fine from your cash ($70 to $130, never more than you have) and any fare in the cab is cancelled. Riders react: chatty ones love it, most hate it and tip less. A daily challenge asks you to escape a 2-star chase, the phone career tab counts chases started, escaped and busted, and five escapes earn the escape artist badge. Chases only start from your own offences, and Z on the pause screen turns them off.
- Close calls: slip past another car at over about 35 mph without touching it and you get a "close call" toast and a few dollars (more the faster you go, at most one every four seconds). The phone career tab counts them. Crashing is still expensive, so this is a small reward for confident driving. 25 close calls earn the cool nerves badge.
- Kerb stops: when you drop a rider, stop within about 3 metres of the marker (not just somewhere inside the ring) for a "right at the kerb" +$4 bonus. The phone career tab counts them, and 20 of them earns the kerb crawler badge. It is also a daily challenge now and then.
- Weekly goal: a bigger cash target for the whole week, six shift goals worth (Monday to Sunday, resets every Monday). Your earnings come from the per-day log, so it counts every shift that week. Reach it for a bonus worth a fifth of the target, once per week. Progress shows on the phone bank tab and the home screen, the career tab counts weeks won, and three of them earns the weekly winner badge.
- Weekly goal on the HUD and history: a small `week $x / $y` line sits under the cab panel (it turns green once the goal is reached, and steps aside while a hot spot or lost item line is showing). Weekly totals are saved for eight weeks, and the phone career tab draws the last six as bars against a dashed goal line, with green bars for the weeks you won. Two thin bars along the panel's bottom edge show shift goal (amber) and weekly goal (blue) progress, turning green when reached.
- Last week recap: the first fare of a new week shows a toast with last week's earnings, fare count, whether the goal was reached and the change on the week before. The same card sits on the phone bank tab and the home screen's shift section. Fares per week are saved alongside the weekly totals.
- Red lights: driving through a red light at speed shows a "ran a red light!" warning, bumps the cab, counts on the phone career tab and counts as a violation for the law-abiding challenge.
- Clean record: the phone career tab counts fares in a row with no speeding ticket, red light or pedestrian hit (and your best run). Fifteen in a row earns the squeaky clean badge.
- Airport runs: with the airport permit licence (120 lifetime fares), about four in ten long hauls become airport runs to a stop 6.5 km or more away, paying +10% on top of the long haul bonus and tagged on the fare card.
- Taxi ranks: some pickups at busy landmarks (ferry building, union square, salesforce tower, pier 39, chase center, the ballpark) are rank fares. Wait your turn behind one to three cabs, about four seconds each, with a countdown toast; the fare pays +8% and is tagged taxi rank.
- Street hails: now and then a rider waves you down from the kerb a couple of hundred metres ahead while you are driving. They only wait about 22 seconds, and the fare pays +8% tagged street hail.
- Rider variety: the phone career tab counts how many of the special fare kinds you have finished at least once. Two more badges use the fare tally: jack of all trades (8 different kinds) and long haul hero (10 long hauls).
- Five star run and night shift: the phone career tab counts your current and best run of five-star rides and how many fares you finished after dark. Five in a row earns the five star run badge, 20 night fares the night shift badge (24 badges in all).
- More badges: taxi legend (250 rides), fog city tycoon ($50,000 earned), tip jar ($1,000 in tips) and storm chaser (25 wet fares) bring the total to 28. The phone career tab shows a next badge card naming the first one you have not earned yet.
- Quiet company: a badge for finishing five business rider fares.
- Longest ride: the phone career tab shows the distance of your longest single fare, and the cross town badge (29 total) rewards a fare of 2 miles (3 km) or more.
- Hot spots: every few minutes a landmark fills with crowds. It is ringed in orange on the minimap and big map, with a countdown line on the hud. Riders picked up there pay +20% (about four minutes before the crowd goes home), and new pickups lean toward it. The phone career tab counts hot spot fares, and ten of them earn the where the crowd is badge (30 total).
- Photo mode: press ` (backtick) while driving to hide the whole hud and just see the city; press it again to bring the hud back. Opening any menu also brings it back.
- Selling cars: in the garage, any car you own except the one you are driving can be sold back for half its price.
- Saving goal: in the garage, pick a car you have not bought as your saving goal. The phone and home screen show how close your balance is, and a toast tells you when you can afford it.
- Hourly pace: the fare card shows what the ride paid, tip included, as dollars per hour of driving.
- Shift pace: the home screen's this shift section shows your earnings per hour of driving once you have driven two minutes.
- Best fare of the shift: the home screen's this shift section shows the biggest fare plus tip since you last slept.
- Compass: the street name on the hud is followed by the direction you are heading (N, NE, E and so on), matching the north-up big map.
- Driving tips: a new driver gets a few short blue tips, one at a time and once each (how to drive, what the green marker is, map and camera keys, phone and garage keys, fuel pumps). G on the pause screen turns tips off, or back on to replay them.
- Key rebinding: on the pause screen open controls (H), then drive keys (B). Click a row or press 1 to 5, then the key you want for gas, brake, steer left, steer right or handbrake. A key already used by another drive action swaps with it, keys the game already uses are refused, the arrow keys always work, and D puts the defaults back. Saved with your game.
- Save backup: the phone's you tab (L) has copy save and load save. Copy puts your whole save text on the clipboard; load asks you to paste one back and replaces your current save (a bad paste is refused). Handy for moving to another browser.
- Wax and hose kit: a $450 furniture item on the home screen that makes the cab pick up dirt 40% slower.
- Areas: the hud street line adds `near <landmark>` when you are within 650 m of one. Driving through a landmark's area for the first time pays $8 with a toast, the phone city guide counts areas driven through, and 15 of them unlock the wanderer badge. The big map (M) glows the areas you have driven, the city guide points to the nearest one you have not (compass and distance), and a daily challenge can ask you to discover new areas.
- Five more landmarks (ghirardelli square, lands end, the exploratorium, mount davidson, glen park) join the city guide, the explore bonus, photos, tours and fares.
- City cartographer: a badge for driving through every area of the city (all landmark neighbourhoods).
- Landmark facts: every landmark has a short fact. You get a toast with it the first time you drop a rider there, the phone city guide lists it next to each visited place, and tourists read it from their guidebook at the photo stop.
- Cab insurance (home furniture, $450): body repairs at the pumps cost 40% less.
- Lumbar seat cushion (home furniture, $380): driver energy drains 25% slower, so tips stay good for longer between coffees.
- Steel flask (home furniture, $250): coffee at the pumps costs 40% less.
- Roadside club card (home furniture, $220): a tow on Y costs $25 instead of $60.
- Radio scanner (home furniture, $320): hot spots stay open 6 minutes instead of 4.
- Home sweet home badge: own every piece of home furniture, and the furniture heading on the home screen counts what you own.
- Tyre wear: tread wears with distance, faster when you drift or brake hard. Below 40% the tyres lose grip (up to 20% when bald), the hud shows a tyres line, and a toast warns at 30% and 12%. Park at a pump and the crew fits new tyres for $0.90 a percent. The comfy bed also fits fresh tyres overnight, a $500 tyre rack on the home screen slows wear by 30%, and the phone career tab shows a cab condition card.
- Driver energy: you tire as you drive (about 35 minutes from fresh to worn out, a little slower while rested). A bar shows on the hud below 60%, warnings come at 25% and 10%, and below 25% tips shrink by up to 20%. Park at a pump for coffee and a snack (12 cents a percent), or sleep at home (O). The phone cab condition card shows your energy.
- Java junkie: the phone career tab counts how much energy you have bought at the pumps; 100% in total earns the java junkie badge (30 in all).
- Pump prices: every pump station charges its own price per litre (about 12% under to 20% over the base). A toast shows the price when you park, minimap pins are green when cheap, orange when normal and red when pricey, and the big map prints each price. The phone career tab shows the cheapest and priciest stations, how much fuel you have bought and your average price. Filling 100 litres at green stations earns the penny pincher badge (31 in all).
- Phone options: once you have touched the screen, the pause screen shows two extra toggles. Vibrate on crashes buzzes the phone when you hit something (on by default). Tilt steering (off by default) steers by turning the phone like a wheel, with the angle you hold when you start or resume as straight ahead; iPhones ask for motion access the first time. Reset comfort (X) turns both off.
- Fullscreen: press \ (backslash) to go fullscreen, again to leave it.
- Ride ratings: the phone career tab shows how many of your rides earned 5, 4, 3, 2 and 1 stars as a small bar chart (counted from now on).
- Average fare: after three rides the phone career tab shows what a ride pays on average and what share of your earnings is tips.
- Holiday season: from December 10 to January 2 (your computer's date) every fare pays 5% more, shown on the hud, riders sometimes greet you with holiday cheer, the phone career tab counts holiday fares, 10 of them earn the season's greetings badge, and a daily challenge can ask for holiday fares. On Christmas Eve, Christmas Day, New Year's Eve and New Year's Day riders also tip 15% more.
- Hills: the game counts the height you climb. The phone career tab shows total climbing and the highest point you have reached, rides that climb pay $2 for every 10 m up (a toast shows it), 1,000 m in total earns the hill climber badge, and a daily challenge can ask for a set height of climbing.
- Bridges: drive end to end over the golden gate or the bay bridge and a toast counts the crossing. The phone career tab lists crossings per bridge, a daily challenge asks for them, and crossing both earns the both bridges badge. Crossing empty costs a toll ($4 golden gate, $3 bay bridge, never more than your cash); a rider aboard pays it, and free roam has none.
- Day, sunset and night, plus clear, cloudy, fog, rain and storm weather.

## Edit

The source is `tools/game.src.html`. Run `python3 build.py` inside `tools/` to copy it to `index.html`.

Checks: `node tools/test_helpers.mjs` tests the week key and clamp helpers straight from the game source (plain node, nothing to install), `node src/physics/test.mjs` checks the wasm physics and `python3 tools/test_riders.py` checks the generated rider lines.

Passenger dialogue: `tools/gen_riders.py` builds varied greetings, small talk and farewells for each rider personality from templates (no network, no keys) and writes `tools/riders.json`. `build.py` bakes that file into `index.html`. Edit the templates in the script, run `python3 gen_riders.py`, then `python3 build.py`.

## Data credits

- Roads and buildings: (c) OpenStreetMap contributors, ODbL.
- Elevation and aerial imagery: USGS, public domain.
- `models/Xbot.glb`: from the three.js examples.

Built with Claude Code.
