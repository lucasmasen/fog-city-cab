# plan

fog city cab is built a little every day with claude code. a daily build agent reads this file to pick its work, and a 9am check-in updates it.

## focus
mode: big

## big project
repo: lucasmasen/fog-city-cab (this repo)
goal: make fog-city-cab as complete as possible as a driving and lifestyle game, with great ux and ui. keep enhancing it every day: always pick the next unchecked roadmap item below (or a clear ux/ui fix you notice), build it fully, then check it off. add new items to the end of the roadmap when you think of better ones.
roadmap:
- [x] garage upgrade (lucas asked 12/8; started: cars cost money, new saves start with the city cab, old saves grandfathered; done: stat bars, before/after numbers, interior (tips) upgrade, cab level in hud, 4 roof sign styles; done also: rims, tinted windows, liveries, test drive; done also: fuel tank upgrade): a garage already exists (press P: cars, paint, upgrades, tunes) but every car is free. turn it into real cab progression: cars cost fare money (start with only the city cab), cab-specific upgrades with clear before/after stats (engine, brakes, handling, tires, a bigger fuel tank, a nicer interior that raises tips), visible upgrades on the car (rims, roof sign styles, liveries, tinted windows), a test drive button, and a 'cab level' shown in the hud. keep existing saves working: players who already have cars keep them.
- [ ] tuning shop (lucas asked 12/8; done 12/10 15h: hud tune name; done 12/8 23h: parts + sliders for gearing, brake bias, camber (tilts wheels), coilovers (stiffness, height, dampers), tire pressure, turbo with boost gauge and sounds, rear wing, steering lock, exhaust choice, live stat bars, presets set sliders, reset button; left: per-car check in a real browser, ): today the garage has only 3 preset tunes (balanced, drift, track). add a real tuning screen per car with sliders that change how it drives and looks: camber (front/rear, tilts the wheels visibly, trades grip for drift), suspension stiffness and ride height (car body sits lower and rolls less), spring/damper feel, tire pressure, brake bias, gear ratios / final drive (top speed vs acceleration), steering lock, and a turbo you can buy that adds boost with spool and blow-off sounds (web audio) plus a boost gauge in the hud. also: exhaust sound choices, and a downforce/spoiler option. show live stat bars as sliders move, save tunes per car, keep the 3 presets as one-click starting points, and add a reset button. tuning parts cost fare money. make each change actually feel different when driving.
- [ ] driving feel: tune steering, braking and camera so it feels good on keyboard and gamepad -- done: gamepad support (analog steering, triggers, buttons, pause menu); done: braking feel, brake-camera fov, keyboard steering assist at speed; left: hands-on check in a browser
- [ ] fare loop: pickup, destination marker, timer, tip for speed and smooth driving, fare summary screen -- done: summary card, smooth-driving tip
- [ ] hud: speedometer, cash, shift clock, next destination, clean readable layout -- done: speedometer, cash, shift clock + earnings, destination arrow; done: hud size setting; left: layout check on a real small screen
- [x] minimap with route to the next pickup or drop-off
- [ ] title screen, pause menu and settings (volume, graphics quality, controls) -- done: units mph/km/h; pause, volume, graphics, controls help page, mouse-clickable pause menu
- [x] save game in the browser (cash, upgrades, stats, high scores)
- [x] day and night cycle and fog rolling in, with lighting changes
- [x] sound: engine pitch, horn, city ambience, ui clicks, radio stations with simple generated music
- [ ] earnings and spending (done: daily streak bonus; done: milestone badges; done: fuel + pumps; done: repairs after crashes (body %, power loss, smoke, pump repair), tow on Y; done: rent due every 12 min of driving, countdown on the hud)
- [x] home base: a small apartment screen to rest, end the shift, upgrade furniture (O when stopped: shift recap, sleep, rested bonus, bed/espresso/lease)
- [ ] in-game phone ui (done: phone on L with bank, rent, challenges, rider message inbox, recent trips list; done: tabs + city guide with landmark visits and explorer bonus; done: fare offers tab)
- [x] passenger personalities and short dialogue, ratings that unlock better fares -- done: six personalities with greeting, crash/brake reactions, farewell, tip multiplier; left: ratings that unlock better fares
- [ ] side jobs and daily challenges (done: three daily challenges with cash rewards, hud line, listed at home; done: long haul fares (+30%, daily challenge); done: rush hour fare bonus + daily challenge; done: tourist tours with a photo stop and +25% fare; done: in-a-hurry and gentle-ride fares with challenges; done: VIP fares for top-rated drivers (+60%, tip only for calm rides) with a challenge; done: group fares (+20%) with a challenge, decline a rider with I; done: regular riders (+15%, phone list, challenge); done: phone fare offers tab (pick a rider, booked fares +10%, challenge); done: quiet ride fares (no horn, +15%, bigger tip, hud tag, challenge); done: bad weather pay (+10% rain, +20% storm) with a daily challenge; done: heavy bags fares (+18%, tip depends on a smooth ride) with a challenge; done: dog fares (+12%, bark, calm tip bonus) with a challenge; done: music lover fares (+12%, keep their radio station on, tip bonus) with a challenge; done: sleepy rider fares (+10%, let them doze for a big tip, hud tag) with a challenge; done: carsick rider fares (+10%, cornering-sensitive tip) with a challenge; done 12/13 22h: courier parcel runs (pick up at one landmark, drop at another, hud, maps, career card, badge); left: more job types)
- [x] traffic cars and pedestrians that react, with simple traffic lights (already in: ai traffic with following and junction yielding, signals, pedestrians who get hit, bikes, trams)
- [ ] touch controls and a phone-friendly layout (done: on-screen buttons on first touch, dials and minimap move clear of thumbs, readme; left: pause menu and garage check on a real phone, pinch/tilt options)
- [x] stats screen: total miles, fares, best tips, money earned (on the pause screen)
- [ ] performance pass: keep 60fps on a normal laptop (done: fps readout on pause screen, auto-lower graphics when slow with toggle; left: profile draw calls and traffic/ped counts in a real browser)
- [x] first-run driving tips (done 12/12: hints once each, G toggle on pause screen)
- [x] weekly goal (done 12/13 17h: Monday to Sunday target, bonus, phone and home cards, badge; done 12/13 18h: hud line and progress bars, six-week history chart)
- [ ] ideas next: speed limits with a gentle warning (done 12/12 11h: limit sign, warning, pause toggle; done 12/12 12h: law-abiding daily challenge, photo mode on backtick; done 12/12 13h: speeding tickets; done 12/12 14h: drive key rebinding page; done 12/12 17h: close calls; done 12/12 18h: red light warning + career count), airport run job (needs real browser check)
- [x] area exploring (done 12/14: hud names the area, first-visit bonus $8, city guide card, wanderer badge; done 12/14 11h: explore daily challenge, driven areas glow on the big map, nearest new area card)
- [x] readme: what it is, how to play, controls, feature list, credits
notes: edit tools/game.src.html, then run python3 build.py inside tools/ to regenerate index.html, and commit both. never add places tied to lucas's own life (his school, home, street) as named locations or callouts. keep osm/usgs credits in the readme.

## today's request
none
<!-- one-day override from the quiz, e.g. "add a pause menu" or "start a rhythm game". cleared after it's done. -->

## log
<!-- the build agent adds one line per run: date, repo, what changed -->
2026-12-08 18h Pacific: lifetime stats saved, pause screen (esc) with volume and graphics, auto-pause on hidden tab, fare summary card, title-screen career line, README how-to-play and features. 7 commits.
2026-12-08 19h Pacific: smooth-ride tip on fares, controls help page, clickable pause menu, shift clock on the hud, readme. 6 commits (quota stopped short: finishing real items only).
2026-12-08 20h Pacific: in-car radio with 3 generated stations (lo-fi, synth pop, jazz), R key, hud widget, pause-menu radio volume, saved station, ducking under horn; respawn moved to U; garage: cars now cost money, old saves keep theirs. 11 commits.
2026-12-08 21h Pacific: garage stat bars, before/after upgrade numbers, interior upgrade (tips), cab level on hud and garage, roof sign styles. 4 commits (no browser check possible: cdn blocked in sandbox, syntax-checked only).
2026-12-08 22h Pacific: garage rims (5 styles), window tint, side-stripe liveries, 60s test drive, readme. 5 commits (visual check not possible in sandbox, syntax-checked only).
2026-12-08 23h Pacific: tuning shop: per-car parts and sliders (gearing, brake bias, camber with visible tilt, coilovers, tire pressure, turbo + boost gauge, rear wing, steering lock, exhaust), live stat bars, presets set sliders. 8 commits (syntax-checked only, no browser in sandbox).
2026-12-09 08h Pacific: fuel system (tank, gauge, empty cut-out, 12 pump stations with map pins, auto refuel), fuel tank upgrade, plan checkoffs. 6 commits (syntax-checked only).
2026-12-09 09h Pacific: body damage from crashes (hud bar, power loss, bonnet smoke, saved), repairs at the pumps, tow on Y when out of fuel, controls page and readme. 3 commits (syntax-checked only).
2026-12-09 10h Pacific: rent day (every 12 min of driving, scales with cab level, hud countdown, one-minute warning, pause-screen total, readme). 3 commits (syntax-checked only).
2026-12-09 11h Pacific: gamepad support (analog steer, triggers, buttons, pause menu), camera looks into turns, readme. 4 commits (syntax-checked only).
2026-12-09 12h Pacific: driving feel: soft final stop and more bite when braking, camera narrows on hard brakes, keyboard steering assist at highway speed. 3 commits (syntax-checked only).
2026-12-09 13h Pacific: passenger personalities (six types) with greetings, ride reactions, farewells and personality tips, readme. 4 commits (syntax-checked only).
2026-12-09 14h Pacific: fixed tip stat never counting, driver rating (1-5 stars per ride, running average, fare tiers, hud + fare card), readme. 3 commits (syntax-checked only).
2026-12-09 15h Pacific: touch controls (on-screen buttons shown on first touch), phone hud layout, readme. 3 commits (syntax-checked only).
2026-12-09 16h Pacific: home base (O): shift recap, sleep till morning ends the shift with a rested fare bonus, furniture (bed, espresso machine, better lease), home button, readme. 3 commits (syntax-checked only).
2026-12-09 17h Pacific: daily challenges (three goals a day, saved, cash rewards, hud line, listed at home), readme. 3 commits (syntax-checked only).
2026-12-09 18h Pacific: long haul fares (cross-city riders pay 30% more), long haul daily challenge, readme. 3 commits (syntax-checked only).
2026-12-09 19h Pacific: rush hour (sunset fares +20%, night +10%, hud line), rush hour daily challenge, readme. 2 commits (syntax-checked only).
2026-12-09 20h Pacific: two new daily challenges (night owl fares, tip collector), readme. 3 commits (syntax-checked only; daily target already met).
2026-12-09 21h Pacific: in-game phone (L): bank, rent, challenges, inbox of rider messages by personality, readme. 3 commits (syntax-checked only).
2026-12-09 22h Pacific: tourist tour fares (landmark stop with photos, then destination, +25%), tour daily challenge, readme. 2 commits (syntax-checked only; daily target already met).
2026-12-09 23h Pacific: phone driver rating card (tier, fare bonus, stars to next tier), readme. 1 commit (syntax-checked only; daily target already met).
2026-12-10 08h Pacific: new fare types: in-a-hurry (tight clock, +35%) and gentle ride (double tips if smooth), two daily challenges, readme. 4 commits (syntax-checked only).
2026-12-10 09h Pacific: VIP fares unlocked at top rated (+60% pay, tip only if calm), VIP daily challenge, phone rating card line, readme, traffic roadmap item checked off. 4 commits (syntax-checked only).
2026-12-10 10h Pacific: phone recent trips list, I to turn down a rider before boarding, group fares (+20%) with a daily challenge, readme. 4 commits (syntax-checked only).
2026-12-10 11h Pacific: regular riders (three 4-star rides, same face, +15%, warm greeting, phone list, daily challenge), readme. 6 commits (syntax-checked only).
2026-12-10 12h Pacific: phone tabs (you, trips and messages, city guide), landmark visit tracking, city guide list, first-visit explorer bonus, readme. 5 commits (syntax-checked only).
2026-12-10 13h Pacific: fare-type tally saved, phone career tab (totals, best streak, fares by type), readme. 4 commits (syntax-checked only; stopped short of quota: remaining roadmap items need browser checks or bigger design).
2026-12-10 14h Pacific: phone fare offers tab (three nearby riders, take one, booked fares +10%, booked daily challenge and career tally), readme. 5 commits (syntax-checked only).
2026-12-10 15h Pacific: shift goal (cash target by cab level, once-a-day bonus, hud progress, home and phone cards), hud tune preset name, readme. 5 commits (syntax-checked only).
2026-12-10 16h Pacific: quiet ride fares (no honking, +15% fare, bigger tip), quiet daily challenge, hud rider-type tag, readme. 5 commits (syntax-checked only).
2026-12-10 17h Pacific: units setting (mph or km/h, I or click on the pause screen) for speedometer, distances and pump hints, phone career favourite stop card, readme. 5 commits (syntax-checked only).
2026-12-10 18h Pacific: performance watch (fps on pause screen, auto step graphics down when slow, F toggle), readme. 3 commits (syntax-checked only).
2026-12-10 19h Pacific: bad weather pay (rain +10%, storm +20%) on hud, toast, fare card and phone offers, wet daily challenge, career wet-fare count, readme. 6 commits (syntax-checked only; below quota of 6 plus this one).
2026-12-10 20h Pacific: heavy bags fares (+18% pay, smooth ride tip bonus, bump reactions, hud tag, trip list and career tally, daily challenge), readme. 7 commits (syntax-checked only; below quota of 8, remaining roadmap items need a real browser).
2026-12-10 21h Pacific: camera shake toggle, daily play streak bonus (+ phone card), milestone badges on the phone, more passenger lines, weather comments from riders, readme. 7 commits (syntax-checked only; below quota of 10, remaining roadmap items need a real browser).
2026-12-10 22h Pacific: title screen lists garage, home, phone and units keys and shows balance, cab level, rating, streak status; low fuel warnings beep and name the nearest pump, readme. 4 commits (syntax-checked only; below quota, remaining roadmap items need a real browser).
2026-12-10 23h Pacific: hud size setting on the pause screen (normal, large, small, saved), rating tier up/down messages, readme. 2 commits (syntax-checked only; quota of 12 not met, remaining roadmap items need a real browser).
2026-12-11 08h Pacific: dog passenger fares (+12%, bark sound, calm tip bonus, hud tag, daily challenge, career tally), readme. 4 commits (syntax-checked only; quota 4).
2026-12-11 09h Pacific: music lover fares (rider asks for a radio station, +12% fare and bigger tip if it plays most of the ride, hud tag, daily challenge, career tally), readme. 4 commits (syntax-checked only; quota 4).
2026-12-11 10h Pacific: sleepy rider fares (doze off, wake on bumps or hard braking, +10% fare, tip bonus if undisturbed, hud tag, daily challenge), readme. 3 commits (syntax-checked only; quota 4, one real feature).
2026-12-11 11h Pacific: carsick rider fares (cornering makes them queasy, +10% fare, tip by gentle turns, hud tag, daily challenge), readme. 2 commits (syntax-checked only; quota 4, one real feature).
2026-12-11 12h Pacific: kindOf() refactor of the fare-type chain, phone rider guide tab (every rider type, bonus, tip hint, your count), fare card heading names the rider type, readme. 3 commits (syntax-checked only; quota 4, stopped short: fare types are saturated, remaining roadmap items need a real browser).
2026-12-11 13h Pacific: pause screen comfort settings (keyboard steering response T, chase camera distance Y), camera choice remembered, readme. 4 commits (syntax-checked only; quota 4).
2026-12-11 14h Pacific: new best fare badge on the fare card, pause screen reset comfort settings (X), readme. 3 commits (syntax-checked only; quota 4, stopped short: remaining roadmap items need a real browser).
2026-12-11 15h Pacific: sell cars in the garage (half price), lost property side job (rider leaves an item, return it to a landmark, hud + minimap pin, career count), readme. 4 commits (syntax-checked only; quota 4).
2026-12-11 16h Pacific: six more badges (16 total), fuel card furniture (-15% pump fuel), home trophy shelf, readme. 3 commits (syntax-checked only; quota 3).
2026-12-11 17h Pacific: fareFor() refactor of the fare formula, live fare in dollars on the hud during rides, readme. 3 commits (syntax-checked only; quota 3).
2026-12-11 18h Pacific: taxi meter tick every 60 m with a rider aboard, pause screen toggle (B), readme. 3 commits (syntax-checked only; quota 3).
2026-12-11 19h Pacific: roof sign goes dark while a rider is aboard, average speed on the fare card, readme. 2 commits (syntax-checked only; quota 3, stopped short: remaining roadmap items need a real browser).
2026-12-11 20h Pacific: turn signals (comma, period): amber lamps on the cab, tick, dash arrows, auto-cancel after the turn, readme. 3 commits (syntax-checked only; quota 3).
2026-12-11 21h Pacific: hazard lights on slash, windshield wiper swish in rain and storms, readme. 2 commits (syntax-checked only; quota 2).
2026-12-11 22h Pacific: reverse beep while backing up, blue dash lamp for high beams, readme. 2 commits (syntax-checked only; quota 3, stopped short: remaining roadmap items need a real browser).
2026-12-11 23h Pacific: top speed career stat on the phone, two new badges (lead foot, gentle driver; 18 total), readme. 2 commits (syntax-checked only; quota 5, stopped short: remaining roadmap items need a real browser).
2026-12-12 08h Pacific: compass heading on the hud street line, dollars per hour on the fare card, shift pace card on the home screen, readme. 4 commits (syntax-checked only; quota 4).
2026-12-12 09h Pacific: per-day earnings log, last-7-days bar chart and best-day card on the phone career tab, readme. 4 commits (syntax-checked only; quota 4).
2026-12-12 10h Pacific: first-run driving tips (once each, saved, pause toggle G, garage hint), readme. 3 commits (syntax-checked only; quota 4, stopped short: remaining roadmap items need a real browser).
2026-12-12 11h Pacific: speed limit sign on the hud by road class, gentle speeding warning (amber/red speedo, soft chime), pause toggle L, readme. 4 commits (syntax-checked only; quota 4).
2026-12-12 12h Pacific: law-abiding daily challenge (fares with no speeding warning), photo mode (backtick hides the hud), controls page and readme. 4 commits (syntax-checked only; quota 4).
2026-12-12 13h Pacific: speeding tickets ($25, $40 far over, after ~7s), career ticket card, pause label, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 14h Pacific: drive key rebinding page (controls, then B), controls list no longer overlaps the buttons, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 15h Pacific: cab dirt (builds with distance, faster in rain), wash at the pumps, dirty label on hud, tip penalty up to 30%, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 16h Pacific: speed limiter toggle (semicolon) that holds the cab at the posted limit, hud tag, controls page, readme. 1 commit (syntax-checked only; quota 3, stopped short: other roadmap items need a real browser).
2026-12-12 17h Pacific: close calls (slip past traffic at speed for a small bonus, phone career card, cool nerves badge), readme. 4 commits (syntax-checked only; quota 4).
2026-12-12 18h Pacific: red light run warning, career red light card, spoils law-abiding fares, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 19h Pacific: clean record streak (resets on ticket, red light, pedestrian hit), phone career card, squeaky clean badge (19 total), readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 20h Pacific: two badges from the fare tally (jack of all trades, long haul hero; 21 total), phone career rider variety card, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 21h Pacific: five star run (consecutive five-star rides, badge, career card), night shift (fares after dark, badge, career card), readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 22h Pacific: four more badges (28 total), next badge card on the phone career tab, readme. 3 commits (syntax-checked only; quota 3).
2026-12-12 23h Pacific: longest ride career card, cross town badge (29 total), readme. 3 commits (syntax-checked only; quota 3).
2026-12-13 08h Pacific: fourth radio station (midnight run, night-drive synthwave), fuel economy tracking and mileage card on the phone career tab, readme. 4 commits (syntax-checked only; quota 6, stopped short: remaining roadmap items need a real browser).
2026-12-13 09h Pacific: phone save backup (copy save, load save from pasted text), wax and hose kit furniture (dirt 40% slower), readme. 3 commits (syntax-checked only; quota 6, stopped short: remaining roadmap items need a real browser).
2026-12-13 10h Pacific: tyre wear (grip loss, hud line, saved), new tyres at the pumps, bed refits tyres, tyre rack furniture, cab condition card on the phone, readme. 6 commits (syntax-checked only; quota 6).
2026-12-13 11h Pacific: rider patience on pickups (warning, rider gives up, rating -0.03), prompt pickup bonus, riders lost and prompt pickups career cards, readme. 4 commits (syntax-checked only; quota 6, stopped short: remaining roadmap items need a real browser).
2026-12-13 12h Pacific: photo mode saves a png (Enter) with zoom ([ ]), landmark photos pay $20 once and show in the city guide, shutterbug badge, photos card on career tab, five horn styles in the garage, readme. 6 commits (syntax-checked only; quota 6).
2026-12-13 13h Pacific: driver energy (drains while driving, hud bar, warnings, coffee at the pumps, sleep restores, tip penalty when worn out, phone card), java junkie badge and coffee career card, readme. 6 commits (syntax-checked only; quota 6).
2026-12-13 14h Pacific: per-station pump prices (toast on arrival, green/orange/red pins, prices on the big map, phone pump prices and fuel bought cards, penny pincher badge, cheaper-pump low fuel hint), readme. 6 commits (syntax-checked only; quota 6).
2026-12-13 15h Pacific: hot spots (a landmark with crowds, pickups there +20% for four minutes, rings on both maps, hud countdown, career card, badge, daily challenge, city guide tag), readme. 6 commits (syntax-checked only; quota 6).
2026-12-13 16h Pacific: kerb stops (stop within 3 m of the drop-off marker, +$4), phone career card, kerb crawler badge, kerb daily challenge, readme. 5 commits (syntax-checked only; quota 5).
2026-12-13 17h Pacific: weekly goal (Monday to Sunday cash target, once-a-week bonus, phone bank and home cards, weekly winner badge, career card), readme. 5 commits (syntax-checked only; quota 5).
2026-12-13 18h Pacific: weekly goal hud line, shift/week progress bars, saved weekly totals with a six-week history chart on the phone, almost-there nudge, readme. 6 commits (syntax-checked only; quota 6, stopped short: remaining roadmap items need a real browser).
2026-12-13 19h Pacific: business rider fares (radio off for +14% pay and a bigger tip, hud tag, rider guide, daily challenge), quiet company badge, readme. 7 commits (syntax-checked only; quota 7).
2026-12-13 20h Pacific: fullscreen toggle (backslash), ride rating star tally and average fare cards on the phone career tab, readme. 3 commits (syntax-checked only; quota 9, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-13 21h Pacific: pause screen volume label is clickable to mute (shares toggleMute with N). 1 commit (syntax-checked only; quota 11, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-13 22h Pacific: courier parcel runs (offered when idle, collect and drop at landmarks, hud line, minimap pins, career card, special delivery badge), readme. 4 commits (syntax-checked only; quota 12, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-13 23h Pacific: courier parcels pay a 25% fast delivery bonus (more than 40% of the clock left), career card counts fast deliveries, readme. 2 commits (syntax-checked only; quota 12, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-14 08h Pacific: fog weather: distant bay foghorn, fog pay (+8%), foggy fare tally, fog city local badge, career card, daily challenge, first-run tip, readme. 6 commits plus this log (syntax-checked only; quota 7, remaining roadmap items need a real browser).
2026-12-14 09h Pacific: courier follow-ups: badges now unlock right at delivery or item return, parcel daily challenge, express courier badge, I refuses an uncollected parcel, parcel earnings on the career card, readme. 6 commits plus this log (syntax-checked only; quota 7, remaining roadmap items need a real browser).
2026-12-14 10h Pacific: area names on the hud street line, first drive through an area pays $8 (city guide card, wanderer badge), cab insurance furniture (pump repairs 40% off), readme. 6 commits plus this log (syntax-checked only; quota 7, remaining roadmap items need a real browser).
2026-12-14 11h Pacific: dcAdd/dcBump refactor of daily challenge progress, explore daily challenge, driven areas glow on the big map, city guide nearest-new-area card, readme. 4 commits plus this log (syntax-checked only; quota 6, area exploring item done).
2026-12-14 12h Pacific: lumbar seat cushion and steel flask furniture, five more landmarks (ghirardelli, lands end, exploratorium, mount davidson, glen park), city cartographer badge, readme. 4 commits plus this log (syntax-checked only; quota 7, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-14 13h Pacific: holiday season (Dec 10 to Jan 2): +5% fares with hud tag, rider greetings, holiday fare tally, season's greetings badge, in-season daily challenge, radio DJ hot spot traffic report, readme. 5 commits plus this log (syntax-checked only; quota 7, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-14 14h Pacific: hills: metres climbed tracked, career card with highest point, hill climber badge, climb daily challenge, $2 per 10 m hill ride bonus, fare card climb line, first-run hill tip, readme. 8 commits plus this log (syntax-checked only; quota 7).
2026-12-14 15h Pacific: bridge crossings (golden gate, bay bridge) with toast, phone career card, both bridges badge, daily challenge, readme. 4 commits plus this log (syntax-checked only; quota 6, stopped short: remaining roadmap items need a real browser, no padding).
2026-12-14 16h Pacific: furniture: roadside club card (tow $25), radio scanner (hot spots 6 min), owned count, home sweet home badge, furniture first-run tip, readme. 6 commits plus this log (syntax-checked only; quota 7, stopped short: remaining roadmap items need a real browser, no padding).
