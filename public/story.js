import { generateDailyModules } from "./generator.js";

// Pure, deterministic story rules. No hidden rolls or per-player randomness.
export const HEROES = [
  { id: "warden", name: "The Warden", subtitle: "Stand between danger and your oath", symbol: "✦", stats: { resolve: 4, supplies: 1, insight: 0 } },
  { id: "scribe", name: "The Scribe", subtitle: "Read what the map leaves unsaid", symbol: "✧", stats: { resolve: 3, supplies: 1, insight: 1 } },
  { id: "tinker", name: "The Tinker", subtitle: "Carry one more thing than you should", symbol: "⌘", stats: { resolve: 3, supplies: 2, insight: 0 } },
];

const r = (name, claim, sound, danger, insight, oath, scene, evidence) =>
  ({ name, claim, sound, danger, insight, oath, scene, evidence });
const c = (label, detail, effects, result) => ({ label, detail, effects, result });
const quest = (id, title, place, icon, introduction, promise, witness, routes, encounter, encounterChoices, finale, finaleChoices) =>
  ({ id, title, place, icon, introduction, promise, witness, routes, encounter, encounterChoices, finale, finaleChoices });

export const QUESTS = [
  quest("bell-marsh", "The Bell Marsh", "A marsh of drowned roads", "♧",
    "The bell keeper has vanished. At dusk, every bell in the reeds rings once, even the ones beneath the water.",
    "Carry the sleeping moth to the north tower before the last bell.",
    "The ferryman says: 'The newest ink is not always the truest.'",
    [r("Raised Causeway", "Dry and quick", true, 1, 0, 1, "The stones are warm beneath your boots. Someone has laid a fresh bell clapper in the road.", "A row of dry white stones"),
     r("Whisper Reeds", "Quiet passage", true, 0, 1, 0, "A voice in the reeds repeats your last sentence a moment before you speak it.", "Reeds bowing against the current"),
     r("Old Boardwalk", "Shelter from the rain", false, 1, 1, 1, "The roof is intact, but the planks below it are threaded with black water.", "New moss covering an old gap")],
    "An exhausted keeper begs you to ring a small copper bell. The moth stirs in its box.",
    [c("Take the bell and promise silence", "Protect the keeper's dignity; risk your strength.", { resolve: -1, oath: 2 }, "You wrap the bell in cloth. The keeper gives you the tower key."),
     c("Ask why the bell must ring", "Uncover the price of an old ritual.", { insight: 2 }, "The keeper admits that the bells were meant to frighten travelers away from a nesting place.")],
    "At the tower, the missing keeper's name has been scratched from the door.",
    [c("Open the tower for everyone", "Spend your last strength on the promise.", { resolve: -1, oath: 2 }, "You throw the doors wide. Moonlight reaches the sleeping moth."),
     c("Seal the door and preserve the secret", "Keep the old place safe, but leave the tale untold.", { insight: 1, oath: 1 }, "You close the copper lock. One bell remains silent.")]),
  quest("glass-orchard", "The Glass Orchard", "An orchard in winter", "❖",
    "Every fruit in the orchard holds one forgotten memory. A child needs the right one before her father forgets her.",
    "Bring home the memory that belongs to Iona's family.",
    "Iona says: 'My father never liked the sweetest fruit.'",
    [r("Mirror Walk", "Fast, no broken glass", false, 1, 1, 0, "Your reflection steps around a crack you have not seen yet.", "A silver shard tucked in snow"),
     r("Root Passage", "Slow but untouched", true, 0, 1, 1, "The roots murmur names that are almost familiar.", "Roots curled around a wooden toy"),
     r("Gardener's Gate", "Watched and secure", true, 1, 0, 1, "The gatekeeper offers you three shining apples and refuses to say which is real.", "Old boot prints beside the gate")],
    "A tree offers you a memory in your own voice, though it knows nothing about the child.",
    [c("Trade a memory of your own", "Lose a little strength; keep faith with Iona.", { resolve: -1, oath: 2 }, "You give up a summer afternoon. In return, the roots whisper Iona's mother's name."),
     c("Compare the fruit with Iona's clue", "Trust evidence over a flattering voice.", { insight: 2 }, "The sour fruit carries a familiar lullaby.")],
    "At the orchard wall, Iona waits for an answer she is afraid to hear.",
    [c("Give her the uncertain memory", "Risk a mistake rather than abandon her.", { oath: 2, resolve: -1 }, "She holds the fruit to her ear. A father's laugh sounds from inside."),
     c("Bring the memory to the archivist first", "Choose certainty over speed.", { insight: 1, oath: 1 }, "The archivist verifies the name, but the winter deepens.")]),
  quest("ember-rail", "The Last Ember Train", "A railway above the ash", "✺",
    "The last night train is leaving a city with no sunrise. Its conductor is missing, and something still wants a ticket.",
    "Get the orphaned passengers through the mountain tunnel.",
    "A station hand says: 'A route without smoke may have no fire left.'",
    [r("Signal Bridge", "Shortest crossing", true, 2, 1, 1, "The signal lamps spell a warning in the old railway code.", "A fresh signal ribbon"),
     r("Coal Cut", "Protected from wind", false, 1, 0, 1, "The cut is cold. Beneath the black stones, something knocks twice.", "Ash that has not settled"),
     r("Switchback Trail", "Long but reliable", true, 0, 1, 0, "A rusted switch points toward an abandoned engine.", "Two sets of parallel tracks")],
    "An old conductor steps from the dark and offers to take the passengers, provided no one asks his name.",
    [c("Board first and test the train", "Take the risk upon yourself.", { resolve: -1, oath: 2 }, "The ghost conductor bows. A warm light spreads through the carriage."),
     c("Inspect the engine ledger", "Find out who is actually at the controls.", { insight: 2 }, "The final page records a rescue, not a derailment.")],
    "At the tunnel mouth, the line splits: one track leads to daylight, the other to a lost station.",
    [c("Follow the passengers' singing", "Trust them to show the way.", { oath: 2, resolve: -1 }, "Their voices guide the train through the smoke."),
     c("Follow the oldest track markings", "Find the safe way without trusting the ghost.", { insight: 1, oath: 1 }, "The sleepers hold, though some passengers never learn why.")]),
  quest("drowned-library", "The Drowned Library", "A library under the tide", "✒",
    "Each midnight, the tide uncovers one room of a library that should have burned a century ago.",
    "Recover the missing page before the sea erases its author's name.",
    "A diver says: 'The books that float are not the ones you want.'",
    [r("Upper Gallery", "High, dry shelves", false, 1, 1, 0, "Water drips upward from the ceiling onto a ledger that writes itself.", "Salt rings above the doorframe"),
     r("Archive Stairs", "Steady descent", true, 1, 1, 1, "A librarian's lantern illuminates a stair that is missing from the chart.", "A new chalk arrow"),
     r("Flooded Atrium", "Direct to the vault", true, 2, 2, 1, "A giant book drifts through the water with its pages closed tight.", "A chain pulled taut beneath the surface")],
    "A book opens to a page describing what you will do next. The last sentence has been torn out.",
    [c("Write a different ending", "Defy the page at a cost.", { resolve: -1, oath: 2 }, "The ink struggles, then yields. The missing author has a choice again."),
     c("Look for the ink's source", "Follow the evidence into the stacks.", { insight: 2 }, "You find the page caught under a glass weight.")],
    "The sea rises. You can take the recovered page, but the library's doors will close behind you.",
    [c("Save the author's page", "Honor the promise, even if the library is lost.", { oath: 2, resolve: -1 }, "You fold the page into a watertight case."),
     c("Copy the page before leaving", "Preserve more truth, but spend precious time.", { insight: 1, oath: 1 }, "You leave a copy beneath the lantern for whoever comes next.")]),
  quest("hollow-festival", "The Festival of Masks", "A town without faces", "◈",
    "A town holds a festival in which every visitor borrows a name. By morning, one name will belong to nobody.",
    "Find the musician whose true name was stolen.",
    "A masked baker says: 'Nobody lies while the clock is striking.'",
    [r("Lantern Street", "Bright and crowded", true, 1, 0, 1, "The parade halts whenever a violin plays a single low note.", "A tune scratched on a sign"),
     r("Backstage Alley", "Unseen entrance", false, 1, 2, 0, "A dressing-room mirror shows a fourth mask behind you.", "A discarded invitation"),
     r("Clock Square", "Safest crossing", true, 0, 1, 1, "A crowd stands utterly still beneath a clock with thirteen hands.", "Footsteps that stop at the hour")],
    "A masked dancer knows the lost song but will sing it only if you remove your own mask.",
    [c("Reveal your face", "Offer trust to someone who has none.", { oath: 2, resolve: -1 }, "The dancer sings the melody. Several masks turn toward the sound."),
     c("Wait for the clock to strike", "Use the baker's clue to learn who lies.", { insight: 2 }, "At the stroke, one silent guest speaks the musician's name.")],
    "The musician stands on stage with no face beneath their mask.",
    [c("Sing the name to the crowd", "Risk their anger to restore a person.", { oath: 2, resolve: -1 }, "The crowd sings along, and the stage lights warm."),
     c("Whisper the name to the musician", "Return what was stolen without exposing them.", { insight: 1, oath: 1 }, "A face reappears beneath the mask, unseen by the crowd.")]),
  quest("ghost-ridge", "Lanterns on Ghost Ridge", "A mountain under stars", "△",
    "Seven rescue lanterns burn on the ridge. There should be only six climbers.",
    "Find the seventh lantern before the storm reaches the pass.",
    "A climber says: 'The highest light is not always the farthest.'",
    [r("North Spine", "Direct climb", true, 2, 1, 1, "A line of lanterns flickers along the narrow cornice.", "Fresh rope tied to a cairn"),
     r("Pine Traverse", "Wind sheltered", false, 1, 1, 0, "Pines bow beneath a wind that blows from three directions.", "Snapped branches across the trail"),
     r("Old Cable Lift", "Quick ascent", true, 1, 0, 1, "An empty lift creaks upward, carrying a seventh pair of boots.", "A cable newly wound")],
    "A stranded climber asks you to carry an extra lantern, but its flame is blue and cold.",
    [c("Carry the blue lantern", "Take the weight so they can walk.", { resolve: -1, oath: 2 }, "The flame grows warm enough to reveal footprints in the snow."),
     c("Count the shadows before moving", "Look for the person the storm conceals.", { insight: 2 }, "You see seven lanterns but only six shadows.")],
    "A seventh voice calls from the pass, where the path vanishes into cloud.",
    [c("Answer and follow the voice", "Risk the last climb for a stranger.", { oath: 2, resolve: -1 }, "A gloved hand reaches back out of the white."),
     c("Light a beacon from the safe side", "Bring the missing climber to you.", { insight: 1, oath: 1 }, "A lantern answers your signal across the ravine.")]),
  quest("salt-basilica", "The Salt Basilica", "A cathedral in the sea", "✣",
    "At low tide, a cathedral rises from the salt flats. Inside, one bell rings for someone still alive.",
    "Take the warning to the person named by the bell.",
    "A salt worker says: 'The bells ring first where the water will return.'",
    [r("Tidal Steps", "Open and direct", false, 2, 0, 1, "The steps shine with a thin film of fast-moving water.", "Seaweed above the highest step"),
     r("Choir Tunnel", "Dry and echoing", true, 1, 2, 0, "Your own footsteps answer from farther inside the passage.", "An untouched salt lantern"),
     r("Pilgrim Causeway", "Safe while the tide sleeps", true, 0, 1, 1, "A row of names is carved into the stones, with one empty place.", "An empty carving at the end")],
    "The bell tolls a stranger's name. A nun insists the name belongs to a person who died years ago.",
    [c("Ask the nun to guide you", "Trust a stranger with the last hour.", { oath: 2, resolve: -1 }, "She leads you to a hidden stair and admits the records were altered."),
     c("Read the oldest memorial stones", "Search for the name in the tide-worn script.", { insight: 2 }, "The old engraving proves the name was passed to a living child.")],
    "The water returns as the named child approaches the cathedral door.",
    [c("Carry the child across", "Put your own footing at risk.", { oath: 2, resolve: -1 }, "You lift the child above the rising saltwater."),
     c("Ring the warning from the roof", "Give everyone the chance to escape.", { insight: 1, oath: 1 }, "The bell speaks once, and the flats empty.")]),
  quest("threadwood", "The Threadwood", "A forest stitched with silk", "❦",
    "Red thread ties the trees together. Every cut makes a path vanish somewhere else.",
    "Lead a lost tailor out without severing the forest's oldest knot.",
    "The tailor says: 'The path that offers a shortcut has already taken one.'",
    [r("Silk Arch", "Direct and untouched", false, 1, 1, 1, "A curtain of red thread parts before your hand reaches it.", "A loose knot on the arch"),
     r("Moss Hollow", "Long but quiet", true, 0, 1, 0, "Little bells sewn into the moss ring each time you change direction.", "Thread caught on a compass"),
     r("Needle Bridge", "Suspended above roots", true, 2, 2, 1, "Silver needles hold the bridge together in place of nails.", "A new stitch beside an old tear")],
    "A fox offers to cut the oldest knot for you. It claims it can do so without hurting the wood.",
    [c("Refuse and mend the knot", "Choose the slower path and keep your word.", { resolve: -1, oath: 2 }, "The fox watches as the tailor stitches the torn thread by hand."),
     c("Ask the fox to show the hidden seam", "Learn why the forest has so many knots.", { insight: 2 }, "The seam runs through the fox's own shadow.")],
    "At the forest edge, the tailor discovers the exit is tied shut from the outside.",
    [c("Pull the final thread yourself", "Bear the cost to free the tailor.", { oath: 2, resolve: -1 }, "The forest loosens around you, knot by knot."),
     c("Teach the tailor the hidden stitch", "Give them the means to open it safely.", { insight: 1, oath: 1 }, "The tailor opens the path without cutting a single strand.")]),
  quest("clock-ferry", "The Clockwork Ferry", "A canal between hours", "⌛",
    "A ferry can cross the canal only at the hour that has not happened yet.",
    "Deliver a medicine chest before the town clock strikes thirteen.",
    "The ferryman says: 'The clocks that agree are the ones to fear.'",
    [r("Iron Towpath", "Fast and level", true, 1, 0, 1, "The path runs beside a clock that ticks backward.", "Fresh chalk marks at noon"),
     r("Waterwheel Bridge", "Safe crossing", false, 1, 1, 0, "The wheel freezes each time you look directly at it.", "An unmoving hand on a dial"),
     r("Ferry Deck", "Moves before dawn", true, 0, 1, 1, "The boat shudders when a passenger names the wrong hour.", "A ticket stamped TOMORROW")],
    "The ferryman offers you a ticket dated tomorrow, but the sick are waiting tonight.",
    [c("Board with the medicine", "Risk crossing at the wrong hour.", { resolve: -1, oath: 2 }, "The boat slips between two strokes of the clock."),
     c("Recalculate the ferry's hour", "Use the gears to find a safer moment.", { insight: 2 }, "A missing tooth reveals why the clock keeps skipping thirteen.")],
    "On the opposite shore, a bell begins its thirteenth stroke.",
    [c("Run the medicine to the infirmary", "Keep your promise before the final stroke.", { oath: 2, resolve: -1 }, "The chest reaches the doctor as the bell falls silent."),
     c("Stop the clock mechanism", "Give the town a few more minutes.", { insight: 1, oath: 1 }, "The great hand hangs still above the square.")]),
  quest("starfall", "The Starfall Observatory", "A dome above the clouds", "✴",
    "A star has gone missing from the sky. At the observatory, an astronomer insists it is hiding indoors.",
    "Return the lost star to the sky before the horizon goes dark.",
    "The astronomer says: 'A bright light is often only a reflection.'",
    [r("Solar Stair", "Lit all night", false, 1, 1, 0, "The steps are lit by a star that is no longer overhead.", "A shadow pointing the wrong way"),
     r("Comet Walk", "Wind swept but true", true, 1, 2, 1, "White dust trails from the edge of the path.", "Fresh ash from the telescope"),
     r("Service Lift", "Fast to the dome", true, 2, 0, 1, "The lift hums with an engine that has never been built.", "A cold brass key")],
    "A second astronomer offers you a convincing painted star to hang in the empty place.",
    [c("Refuse the imitation", "Keep searching, even as darkness grows.", { oath: 2, resolve: -1 }, "The painted star cracks, revealing a real point of light trapped inside."),
     c("Measure the light's shadow", "Determine which glow is genuine.", { insight: 2 }, "The true star casts no shadow at all.")],
    "The dome opens. The trapped star pulses in your hands, asking whether you will keep it.",
    [c("Let the star go", "Complete the task at a personal cost.", { oath: 2, resolve: -1 }, "Light pours upward and repairs a gap in the heavens."),
     c("Return it with the astronomer's machine", "Preserve your strength and leave a record.", { insight: 1, oath: 1 }, "The machine releases the star, drawing a new constellation.")]),
  quest("ash-market", "The Ash Market", "A bazaar under the volcano", "♜",
    "At dawn, the market sells the last raincloud of the season. Two villages have both paid for it.",
    "Find a way to bring rain to the villages without starting a war.",
    "A vendor says: 'Clouds cannot be owned, but contracts can.'",
    [r("Cinder Arcade", "Quick route to the auction", true, 1, 1, 1, "A merchant is hiding a second deed beneath a brass scale.", "Ash disturbed beneath a desk"),
     r("Fountain Lane", "Sheltered in heat", false, 1, 1, 0, "The fountain is filled with hot dust, not water.", "A still-wet jug behind a shutter"),
     r("Roof Bazaar", "Clear sight of bidders", true, 2, 2, 1, "Two village banners hang from the same pole.", "Fresh thread on a shared knot")],
    "The auctioneer shows you two signed deeds to the same cloud. Both signatures are genuine.",
    [c("Offer to divide the rain", "Take responsibility for the impossible bargain.", { oath: 2, resolve: -1 }, "The two village elders agree to meet beneath the same awning."),
     c("Examine the auction's fine print", "Look for a loophole in the sale.", { insight: 2 }, "The deeds promise rain, but never ownership of the cloud.")],
    "The raincloud trembles in its glass jar. The villages wait for your decision.",
    [c("Break the jar between them", "Risk the market's anger to share the rain.", { oath: 2, resolve: -1 }, "Rain splashes across both banners, washing the ash away."),
     c("Return the jar to the mountain", "Restore a shared source of water.", { insight: 1, oath: 1 }, "The cloud rises to the summit, where it can reach both valleys.")]),
  quest("crown-road", "The Old Crown Road", "A kingdom without a throne", "♛",
    "A messenger carries a crown that nobody wants. Every village along the road claims the last king was someone else.",
    "Bring the crown to its rightful keeper without naming a new ruler.",
    "A shepherd says: 'The best guide remembers who walked here before.'",
    [r("Royal Road", "Straight and well marked", false, 1, 1, 0, "Fresh banners conceal holes beneath the cobbles.", "A banner tied over a warning"),
     r("Shepherd's Track", "Slow and unguarded", true, 0, 1, 1, "An old shepherd leads you past stones engraved with ordinary names.", "A weathered staff mark"),
     r("Ruined Aqueduct", "High above patrols", true, 2, 2, 1, "Broken statues point to a hall beneath the road.", "A new flower at an old statue")],
    "An armored stranger offers to take the crown and rule wisely. Their horse refuses to cross the threshold.",
    [c("Carry the crown yourself", "Accept the burden for one more mile.", { oath: 2, resolve: -1 }, "The stranger removes their helmet and lets you pass."),
     c("Ask the horse why it stopped", "Seek an older witness than the stranger.", { insight: 2 }, "The horse leads you toward a chapel with no royal crest.")],
    "At the empty throne, a plain wooden chair stands beside the gold one.",
    [c("Place the crown on the wooden chair", "Return power to the people who must live with it.", { oath: 2, resolve: -1 }, "The hall fills with voices instead of a royal command."),
     c("Leave the crown with the chapel keeper", "Keep it out of ambitious hands.", { insight: 1, oath: 1 }, "The keeper seals the crown beneath an ordinary stone.")]),
  quest("salt-library", "The Library Beneath the Salt", "a submerged reading room", "✵", "The tide has begun erasing the only record of a coastal town's land deeds.", "Recover the town ledger before the library floods.", "The librarian says: the lowest shelf was moved upstairs yesterday.",
    [r("Tide Stair", "Dry at low tide", false, 1, 1, 0, "Water stains reach the third landing", "A fresh tide mark"),
     r("Roof Walk", "Exposed but sound", true, 1, 2, 0, "A librarian signals from a skylight", "A rope tied to a chimney"),
     r("Book Lift", "Still operational", true, 0, 1, 1, "The counterweight hangs above a flooded shaft", "A recently greased pulley")],
    "A collector offers a waterproof case in exchange for a page from the ledger.", [c("Carry the ledger above the water", "Preserve the original record", {resolve:-1,oath:2}, "The ledger reaches a dry landing."), c("Compare the duplicate index", "Locate the missing pages", {insight:2}, "The index identifies the original folios.")],
    "The town clerk waits at the floodgate with a blank register.", [c("Deliver the complete ledger", "Restore the town's record", {resolve:-1,oath:2}, "The clerk seals the recovered ledger in a dry cabinet."), c("Reconstruct the register from the index", "Use the recovered evidence", {insight:1,oath:1}, "The clerk verifies each deed against the original index.")]),
  quest("winter-post", "The Winter Post", "a snowbound postal station", "✉", "A mail coach has vanished with letters needed to reunite families before the mountain closes.", "Deliver the stranded letters to the valley station.", "A driver says: the new snow hides the older wagon tracks.",
    [r("Pine Road", "Plowed this morning", false, 1, 1, 0, "Snow conceals a broken axle", "A wheel rut beneath fresh snow"),
     r("Telegraph Trail", "Narrow but marked", true, 1, 2, 0, "A wire sings in the wind", "An intact telegraph pole"),
     r("Shelter Road", "Long and sheltered", true, 0, 1, 1, "A shepherd tends a stove beside the road", "Smoke from a stone shelter")],
    "A stranded driver asks you to leave the letters and carry fuel instead.", [c("Help the stranded driver", "Spend strength to earn assistance", {resolve:-1,oath:2}, "The driver offers a sled for the mail."), c("Read the delivery marks", "Find the shortest remaining itinerary", {insight:2}, "The marks identify a sheltered station.")],
    "At the valley station a snowdrift blocks the doors.", [c("Clear the entrance and deliver the sacks", "Finish the delivery", {resolve:-1,oath:2}, "Families gather as the clerk sorts the letters."), c("Signal the clerk through the telegraph", "Coordinate an alternate delivery", {insight:1,oath:1}, "The clerk opens a side entrance and receives the mail.")]),
  quest("clock-garden", "The Garden of Borrowed Hours", "a clockmaker's greenhouse", "☼", "A greenhouse clock steals an hour from every visitor, leaving its gardeners unable to return home.", "Stop the clock without destroying the garden.", "The gardener says: the roses open only when the mechanism rests.",
    [r("Rose Walk", "Open until noon", true, 1, 1, 0, "The roses close as your watch ticks", "A motionless sundial"),
     r("Gear Tunnel", "Recently repaired", false, 1, 2, 0, "A toothed wheel turns backwards", "Fresh filings on the floor"),
     r("Glass Roof", "Clear access", true, 0, 1, 1, "A cracked pane reflects an unmoving sun", "A shaded latch")],
    "The apprentice insists the clock must remain wound to keep the seedlings alive.", [c("Help the apprentice move the seedlings", "Protect the garden", {resolve:-1,oath:2}, "The seedlings are moved into daylight."), c("Study the escapement", "Identify the clock's false rhythm", {insight:2}, "The escapement reveals a removable pin.")],
    "The main clock reaches its final hour.", [c("Release the winding mechanism", "End the theft of time", {resolve:-1,oath:2}, "The clock stops and the gardeners' watches resume."), c("Disengage the secondary gear", "Preserve the greenhouse mechanism", {insight:1,oath:1}, "The garden clock resumes ordinary time.")]),
  quest("harbor-lights", "The Harbor of False Lights", "a fogbound harbor", "⚓", "False beacons lure fishing boats onto a reef while the true lighthouse has gone dark.", "Restore a reliable navigation signal before the fleet returns.", "A pilot says: the true beacon flashes twice, never three times.",
    [r("Sea Wall", "Protected walkway", true, 1, 1, 0, "Waves strike the old stonework", "A repaired railing"),
     r("Reef Causeway", "Passable at dusk", false, 1, 2, 0, "A painted buoy lies on the rocks", "A submerged marker"),
     r("Keeper Lane", "Service access", true, 0, 1, 1, "A lantern hangs beside a locked gate", "A spare key under a tile")],
    "A merchant wants you to light a private beacon to guide only his boat.", [c("Refuse the private signal", "Protect the entire fleet", {resolve:-1,oath:2}, "The pilot joins your effort."), c("Compare the light sequences", "Identify the false signal", {insight:2}, "The pattern reveals the true lighthouse circuit.")],
    "The fleet appears on the horizon as the lighthouse shutter jams.", [c("Open the shutter by hand", "Restore the public signal", {resolve:-1,oath:2}, "Two flashes guide the fleet into harbor."), c("Repair the signal linkage", "Restore the correct sequence", {insight:1,oath:1}, "The true beacon shines and the false lights are extinguished.")]),
  quest("paper-city", "The City of Paper Doors", "a district of folding houses", "❖", "Every house has folded into a paper model, trapping residents behind doors that no longer lead outside.", "Restore the district's entrances before nightfall.", "A child says: the doors remember their original addresses.",
    [r("Market Square", "Stable paving", true, 1, 1, 0, "A folded stall bears a readable address", "An intact street sign"),
     r("Printer Alley", "Direct shortcut", false, 1, 2, 0, "Ink runs across the pavement", "A smudged house number"),
     r("Roof Terrace", "Open passage", true, 0, 1, 1, "A paper staircase unfolds underfoot", "A brass address plate")],
    "A printer offers to unfold one wealthy household before helping the others.", [c("Organize the residents", "Share the available help", {resolve:-1,oath:2}, "Neighbors agree to work together."), c("Compare the address plates", "Find the original street plan", {insight:2}, "The plates reveal the correct order of the doors.")],
    "At the central press the district's address book begins to tear.", [c("Restore the doors in their original order", "Reopen every home", {resolve:-1,oath:2}, "The residents step outside onto their restored street."), c("Reset the press using the address book", "Preserve the city's layout", {insight:1,oath:1}, "The houses unfold and their entrances reconnect.")]),
  quest("copper-reservoir", "The Copper Reservoir", "a mountain waterworks", "♒", "A valve has diverted the village water supply into an abandoned reservoir.", "Restore water to the village before its cistern empties.", "The engineer says: the old pressure gauge reads backwards.",
    [r("Dam Walk", "Inspected recently", true, 1, 1, 0, "Water vibrates beneath the walkway", "An intact inspection stamp"),
     r("Drain Tunnel", "Empty channel", false, 1, 2, 0, "A sudden trickle crosses the floor", "Wet copper bolts"),
     r("Service Road", "Long but dry", true, 0, 1, 1, "A maintenance cart stands abandoned", "A spare valve handle")],
    "A caretaker fears opening the wrong valve will flood the lower fields.", [c("Help protect the fields", "Prepare a safe diversion", {resolve:-1,oath:2}, "The caretaker closes the field gate."), c("Trace the pipe markings", "Locate the correct supply line", {insight:2}, "The markings identify the village branch.")],
    "At the junction, the main valve sticks under pressure.", [c("Open the village branch gradually", "Restore the water supply", {resolve:-1,oath:2}, "Water flows into the village cistern."), c("Balance the pressure before switching", "Protect the pipes and fields", {insight:1,oath:1}, "The gauge settles as the village supply returns.")]),
  quest("silent-theatre", "The Silent Theatre", "an abandoned opera house", "♫", "A theatre has swallowed the voices of its performers, and a final audience waits outside.", "Return the performers' voices before the curtain rises.", "The stagehand says: the echo comes from beneath the orchestra pit.",
    [r("Stage Door", "Clear access", true, 1, 1, 0, "A costume rustles without a voice", "A stage key"),
     r("Fly Gallery", "Recently reinforced", false, 1, 2, 0, "A counterweight swings above an empty platform", "A frayed rope"),
     r("Orchestra Passage", "Quiet route", true, 0, 1, 1, "An instrument plays a note by itself", "A marked score")],
    "A conductor asks you to preserve the recorded performance instead of releasing the voices.", [c("Stand with the performers", "Protect their right to speak", {resolve:-1,oath:2}, "The performers gather around you."), c("Read the marked score", "Find the missing acoustic cue", {insight:2}, "The score identifies the resonant chamber.")],
    "The curtain rises as the chamber begins to close.", [c("Open the chamber", "Return the voices", {resolve:-1,oath:2}, "The performers speak and sing in their own voices."), c("Interrupt the resonant mechanism", "Release the captured sound safely", {insight:1,oath:1}, "The chamber falls silent and every voice returns.")]),
  quest("seed-vault", "The Seed Vault at Dusk", "a hillside seed repository", "♧", "A hillside vault is warming unexpectedly, endangering seeds that farmers need for the next planting season.", "Preserve the village seed collection.", "The keeper says: the north ventilation shaft should feel cold.",
    [r("North Stair", "Cool and shaded", true, 1, 1, 0, "A cold draft reaches the landing", "Frost on the rail"),
     r("Loading Ramp", "Clear access", false, 1, 2, 0, "A heat shimmer rises from the floor", "A warped crate"),
     r("Ventilation Path", "Narrow service route", true, 0, 1, 1, "A fan turns slowly in the shaft", "A loose belt")],
    "A trader offers transport for the rarest seeds but refuses the common crops.", [c("Organize shared transport", "Protect the entire collection", {resolve:-1,oath:2}, "Farmers bring carts and insulated boxes."), c("Inspect the temperature records", "Locate the failing cooling path", {insight:2}, "The records identify a blocked vent.")],
    "The vault door opens on a room of warming seed trays.", [c("Move the collection to cold storage", "Protect the planting season", {resolve:-1,oath:2}, "Every labeled tray reaches the cold chamber."), c("Restore the ventilation path", "Stabilize the vault", {insight:1,oath:1}, "Cold air returns before the seeds overheat.")]),
  quest("moon-ferry", "The Ferry of the Missing Moon", "a tidal island", "☾", "The moon's reflection has vanished, and the ferries can no longer judge when to cross.", "Guide the island's last ferry safely home.", "The ferryman says: follow the tide stakes, not the reflection.",
    [r("Stone Pier", "Marked depth", true, 1, 1, 0, "A tide stake leans toward the channel", "A readable depth mark"),
     r("Sand Crossing", "Firm at low tide", false, 1, 2, 0, "Water flows beneath a thin crust", "A sinking footprint"),
     r("Pilot Channel", "Longer but sheltered", true, 0, 1, 1, "A pilot boat waits beside a buoy", "A fresh channel marker")],
    "A passenger urges the crew to cross immediately despite the uncertain tide.", [c("Calm the passengers", "Keep everyone together", {resolve:-1,oath:2}, "The crew agrees to wait for a safe signal."), c("Compare the tide stakes", "Establish the safe crossing window", {insight:2}, "The stakes reveal the true depth.")],
    "The ferry reaches the narrowest part of the channel.", [c("Guide the ferry by the shore markers", "Bring everyone home", {resolve:-1,oath:2}, "The ferry reaches the island pier safely."), c("Use the pilot's measured channel", "Avoid the hidden sandbank", {insight:1,oath:1}, "The pilot guides the ferry into harbor.")]),
  quest("mountain-press", "The Mountain Printing Press", "a remote printing workshop", "✦", "A mountain press prints tomorrow's notices with errors that could send rescue crews to the wrong places.", "Correct the emergency notices before distribution.", "The printer says: one type case was switched during the night.",
    [r("Courier Road", "Direct delivery", true, 1, 1, 0, "A courier waits beside a milepost", "A sealed dispatch"),
     r("Quarry Track", "Open to wagons", false, 1, 2, 0, "Loose stone covers a wheel rut", "A fallen marker"),
     r("Workshop Steps", "Steep but stable", true, 0, 1, 1, "The printer's apprentice waves from above", "A spare type block")],
    "An official asks you to distribute the notices without checking them.", [c("Hold the dispatches", "Prevent incorrect directions from spreading", {resolve:-1,oath:2}, "The couriers wait for a corrected edition."), c("Compare the type cases", "Find the source of the errors", {insight:2}, "The apprentice discovers the switched letters.")],
    "The press begins its final run as the couriers prepare to depart.", [c("Replace the incorrect notices", "Send accurate directions", {resolve:-1,oath:2}, "The rescue crews receive corrected routes."), c("Reset the type and verify a proof", "Prevent further errors", {insight:1,oath:1}, "The printer produces a verified edition.")]),
  quest("reed-hospital", "The Hospital in the Reeds", "a floating riverside infirmary", "✚", "A floating infirmary has drifted away from its landing, leaving medicine and patients separated.", "Reconnect the infirmary to its supply landing.", "A nurse says: the current changes when the mill gate opens.",
    [r("Mill Bank", "Firm footing", false, 1, 1, 0, "Water rises through the grass", "A wet flood marker"),
     r("Raised Towpath", "Stable embankment", true, 1, 2, 0, "A rope rests on a mooring post", "An intact bollard"),
     r("Ferry Slip", "Sheltered approach", true, 0, 1, 1, "A small boat waits beside the reeds", "A spare oar")],
    "A boat owner offers to carry only the most valuable medical supplies.", [c("Organize a shared delivery", "Prioritize the patients' needs", {resolve:-1,oath:2}, "The boat owner agrees to carry the full manifest."), c("Study the current records", "Choose a safe towing window", {insight:2}, "The mill schedule reveals a calm interval.")],
    "The infirmary swings toward the landing as the current slows.", [c("Secure the mooring lines", "Reconnect the infirmary", {resolve:-1,oath:2}, "The nurses receive their supplies at the landing."), c("Coordinate the tow with the mill keeper", "Bring the platform alongside safely", {insight:1,oath:1}, "The platform settles against the landing and the medicine arrives.")]),
  quest("brass-aviary", "The Brass Aviary", "a hilltop messenger station", "♜", "Mechanical messenger birds have forgotten their destinations, isolating villages after a storm.", "Restore the messenger routes so the villages can communicate.", "The keeper says: the oldest compass is the only one that still points north.",
    [r("Hill Track", "Clear after the storm", true, 1, 1, 0, "A brass feather glints on a stone", "An undamaged compass"),
     r("Wind Stair", "Sheltered passage", false, 1, 2, 0, "A loose step rattles in the gusts", "A bent railing"),
     r("Keeper Bridge", "Recently repaired", true, 0, 1, 1, "A messenger bird waits on a post", "A stamped destination tag")],
    "A collector offers a replacement bird but wants the villagers' original messages.", [c("Protect the private messages", "Keep the villagers' trust", {resolve:-1,oath:2}, "The keeper gives you the original route register."), c("Compare destination tags", "Identify the birds' navigation error", {insight:2}, "The tags reveal a reversed compass setting.")],
    "At the aviary the final flock prepares to depart.", [c("Reset the birds' destinations", "Restore communication", {resolve:-1,oath:2}, "The flock carries the correct messages to every village."), c("Verify the route register before release", "Prevent misdelivery", {insight:1,oath:1}, "The keeper confirms each bird's route before departure.")]),
];

export const OMENS = [
  { id: "clear", title: "The Quiet Sky", description: "The morning was clear. Yesterday's charts are more trustworthy than usual.", staleRoute: -1 },
  { id: "flood", title: "The Sudden Flood", description: "The lowest crossing changed overnight. The first route has fresh damage.", staleRoute: 0 },
  { id: "mist", title: "The White Mist", description: "A traveler reports that the middle passage no longer matches its sign.", staleRoute: 1 },
  { id: "collapse", title: "The Broken Marker", description: "The final route has shifted since its last survey.", staleRoute: 2 },
  { id: "echo", title: "The Second Bell", description: "A witness heard a warning at the first route just before dawn.", staleRoute: 0 },
  { id: "drift", title: "The Turning Wind", description: "Fresh marks suggest the last crossing has become unreliable.", staleRoute: 2 },
  { id: "night", title: "The Lantern Watch", description: "Last night's patrol returned with doubts about the middle route.", staleRoute: 1 },
];

export function pacificDayKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const p = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return p.year + "-" + p.month + "-" + p.day;
}

// A public illustrated launch festival. Every player gets the same daily quest.
// Freeze the calendar before launch; do not change an already-played edition.
export const ILLUSTRATED_LAUNCH = Object.freeze({
  "2026-12-01": "glass-orchard",
  "2026-12-02": "bell-marsh",
  "2026-12-03": "ember-rail",
  "2026-12-04": "hollow-festival",
  "2026-12-05": "ghost-ridge",
  "2026-12-06": "salt-basilica",
  "2026-12-07": "threadwood",
  "2026-12-08": "drowned-library",
  "2026-12-09": "ember-rail",
  "2026-12-10": "glass-orchard",
  "2026-12-11": "bell-marsh",
  "2026-12-12": "drowned-library",
  "2026-12-13": "hollow-festival",
  "2026-12-14": "ghost-ridge",
  "2026-12-15": "salt-basilica",
  "2026-12-16": "threadwood"
});

export function getDispatch(dayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey) || !Number.isFinite(Date.parse(dayKey + "T00:00:00Z"))) {
    throw new Error("Invalid Pacific day key");
  }
  const number = Math.floor(Date.parse(dayKey + "T00:00:00Z") / 86400000);
  const scheduledQuest = ILLUSTRATED_LAUNCH[dayKey];
  const scheduledIndex = scheduledQuest ? QUESTS.findIndex(q => q.id === scheduledQuest) : -1;
  if (scheduledQuest && scheduledIndex < 0) throw new Error("Unknown scheduled quest");
  const chapterIndex = scheduledIndex >= 0 ? scheduledIndex : ((number % QUESTS.length) + QUESTS.length) % QUESTS.length;
  const omenIndex = ((Math.floor(number / QUESTS.length) % OMENS.length) + OMENS.length) % OMENS.length;
  const chapter = QUESTS[chapterIndex];
  const omen = OMENS[omenIndex];
  const modules = generateDailyModules(chapter, omen, number, QUESTS.length);
  const routes = chapter.routes.map((route, index) => ({
    ...route,
    id: String(index),
    reliable: route.sound && omen.staleRoute !== index,
    // The day's complication adds a known risk; it does not falsely relabel
    // a truthful map claim as an outright lie.
    danger: Math.min(2, route.danger + (index === modules.routePressureIndex ? 1 : 0)),
  }));
  return {
    ...chapter,
    ...modules,
    routes,
    omen,
    dayKey,
    number,
    chapterIndex,
    omenIndex,
    dispatchNumber: number - Math.floor(Date.UTC(2026, 10, 11) / 86400000) + 1,
  };
}

export function startRun(dispatch, heroId) {
  const hero = HEROES.find((item) => item.id === heroId);
  if (!hero) throw new Error("Unknown hero");
  return {
    dayKey: dispatch.dayKey,
    heroId,
    phase: "route",
    routeId: null,
    scoutedId: null,
    encounterChoice: null,
    finalChoice: null,
    branch: null,
    pendingRoll: null,
    lastRoll: null,
    rolls: [],
    finished: false,
    stats: { ...hero.stats, oath: 0 },
    history: [],
    ending: null,
  };
}

export function chooseRoute(dispatch, run, routeId) {
  if (run.phase !== "route" || !dispatch.routes.some((route) => route.id === routeId)) throw new Error("Route unavailable");
  return { ...run, routeId };
}

export function scout(dispatch, run) {
  if (run.phase !== "route" || run.scoutedId !== null || run.routeId === null) throw new Error("Scouting unavailable");
  return { ...run, scoutedId: run.routeId };
}

export function advanceToEncounter(dispatch, run) {
  if (run.phase !== "route" || run.routeId === null) throw new Error("Choose a route first");
  const route = dispatch.routes.find((item) => item.id === run.routeId);
  const hazard = Math.min(2, route.danger + (route.reliable ? 0 : 1));
  const stats = { ...run.stats, resolve: run.stats.resolve - hazard, insight: run.stats.insight + route.insight, oath: run.stats.oath + route.oath };
  return {
    ...run, phase: "encounter", stats,
    history: [...run.history, { title: "The path", text: route.scene, cost: hazard }],
  };
}

export function canAfford(run, choice) {
  return Object.entries(choice.effects).every(([key, delta]) => delta >= 0 || key !== "supplies" || run.stats.supplies + delta >= 0);
}

export function getFinaleChoices(dispatch, run) {
  return run.branch === "detour" ? dispatch.recoveryChoices : dispatch.finaleChoices;
}

export function getFinaleScene(dispatch, run) {
  if (run.branch !== "detour") return dispatch.finale;
  const route = dispatch.routes.find((item) => item.id === run.routeId);
  return "Your attempt on the road failed, revealing a different way forward. " +
    "The " + route.name + " led you to " + route.evidence.toLowerCase() + ". " +
    dispatch.ally.name + " says the original plan is lost, but the promise can still be saved. " +
    "A new decision awaits at " + dispatch.place.toLowerCase() + ".";
}

export function getRollPreview(dispatch, run, stage, index) {
  const choices = stage === "encounter" ? dispatch.encounterChoices :
    stage === "finale" ? getFinaleChoices(dispatch, run) : null;
  const expected = stage === "encounter" ? "encounter" : "finale";
  if (!choices || run.phase !== expected || !Number.isInteger(index) || index < 0 || index >= choices.length) {
    throw new Error("That action cannot be attempted now");
  }
  const choice = choices[index];
  if (!canAfford(run, choice)) throw new Error("Not enough supplies");
  const attribute = index === 0 ? "resolve" : index === 1 ? "insight" : "supplies";
  const value = run.stats[attribute];
  const ability = Math.max(-1, Math.min(2, Math.floor((value - 1) / 2)));
  const specialist = (run.heroId === "warden" && index === 0) ||
    (run.heroId === "scribe" && index === 1) ||
    (run.heroId === "tinker" && index === 2) ? 2 : 0;
  const modifier = ability + specialist;
  const dc = (stage === "encounter" ? 11 : 12) + index +
    (stage === "finale" && run.branch === "detour" ? 1 : 0);
  return { stage, index, label: choice.label, dc, modifier, attribute };
}

export function prepareRoll(dispatch, run, stage, index) {
  const pendingRoll = getRollPreview(dispatch, run, stage, index);
  return { ...run, phase: "roll", pendingRoll, lastRoll: null };
}

function failureScene(dispatch, run, pending) {
  const route = dispatch.routes.find((item) => item.id === run.routeId);
  if (pending.stage === "encounter") {
    if (pending.index === 0) return "You attempt " + pending.label.toLowerCase() +
      ", but " + dispatch.twist.title.toLowerCase() + " disrupts the plan. " +
      "A broken marker near " + route.evidence.toLowerCase() + " forces you to seek a different route.";
    if (pending.index === 1) return "You try to uncover the truth, but the evidence leads you astray. " +
      "Only after the mistake does " + route.evidence.toLowerCase() +
      " reveal a forgotten clue. The direct plan is no longer possible.";
    return "You ask " + dispatch.ally.name + " for help, but the borrowed gear fails at the worst moment. " +
      "You lose the supplies and discover a hidden detour near " + route.evidence.toLowerCase() + ".";
  }
  if (pending.index === 0) return "You give everything to " + pending.label.toLowerCase() +
    ", but the attempt breaks under the pressure of " + dispatch.twist.title.toLowerCase() +
    ". You find a way to escape, though the promise cannot be completed this way.";
  if (pending.index === 1) return "The carefully chosen clues lead to the wrong conclusion. " +
    "You discover the mistake just in time to save yourself, but your intended solution is lost.";
  return "You place your trust in " + dispatch.ally.name +
    ", but the last tool breaks before the task is finished. You return with a warning for the next traveler.";
}

export function resolvePendingRoll(dispatch, run, die) {
  if (run.phase !== "roll" || !run.pendingRoll) throw new Error("No action awaits a roll");
  // Only trusted server code (or local crypto in the standalone demo) passes die.
  if (!Number.isInteger(die) || die < 1 || die > 20) throw new Error("A real D20 roll is required");
  const pending = run.pendingRoll;
  const choices = pending.stage === "encounter" ? dispatch.encounterChoices : getFinaleChoices(dispatch, run);
  const choice = choices[pending.index];
  if (!choice || choice.label !== pending.label || !canAfford(run, choice)) {
    throw new Error("The pending action is no longer valid");
  }
  const total = die + pending.modifier;
  const success = die === 20 || (die !== 1 && total >= pending.dc);
  const stats = { ...run.stats };
  if (success) {
    for (const [key, delta] of Object.entries(choice.effects)) stats[key] += delta;
  } else {
    // On failure, a traded supply is still spent. Other rewards do not apply.
    for (const [key, delta] of Object.entries(choice.effects)) {
      if (key === "supplies" && delta < 0) stats[key] += delta;
    }
    if (pending.index === 0) stats.resolve -= 1;
    if (pending.index === 1) stats.insight += 1; // Fail forward: learn from a wrong deduction.
  }
  const scene = success ? choice.result : failureScene(dispatch, run, pending);
  const roll = {
    stage: pending.stage, choice: choice.label, index: pending.index,
    die, modifier: pending.modifier, dc: pending.dc, total,
    success, scene,
  };
  const label = success ? "SUCCESS" : "SETBACK";
  const history = [...run.history, {
    title: (pending.stage === "encounter" ? "Encounter" : "Final decision") + " · " + label +
      " (D20 " + die + " " + (pending.modifier < 0 ? "− " : "+ ") + Math.abs(pending.modifier) +
      " vs " + pending.dc + ")",
    text: scene,
  }];
  const next = {
    ...run,
    phase: "result",
    pendingRoll: null,
    lastRoll: roll,
    rolls: [...(run.rolls || []), roll],
    branch: pending.stage === "encounter" ? (success ? "clear" : "detour") : run.branch,
    encounterChoice: pending.stage === "encounter" ? choice.label : run.encounterChoice,
    finalChoice: pending.stage === "finale" ? choice.label : run.finalChoice,
    stats, history,
  };
  return pending.stage === "finale" ? {
    ...next, finished: true, ending: buildEnding(dispatch, next),
  } : next;
}

function buildEnding(dispatch, run) {
  const finaleRoll = run.lastRoll;
  const route = dispatch.routes.find((item) => item.id === run.routeId);
  const arrived = run.stats.resolve > 0;
  // A failed final check is a genuinely different ending even if the player's
  // previous stats would otherwise have satisfied the promise threshold.
  const keptPromise = arrived && finaleRoll.success && run.stats.oath >= 3;
  const discovered = arrived && run.stats.insight >= 3;
  const rank = keptPromise ? "oathkeeper" : arrived ? "survivor" : "lost";
  return {
    rank, arrived, keptPromise, discovered,
    title: keptPromise ? "The oath was kept" : arrived ?
      finaleRoll.success ? "The road demanded a price" : "The promise slipped away" :
      "The road turned you back",
    description: keptPromise
      ? "Against the changing chart and the roll of the dice, you kept your oath: " + dispatch.promise
      : arrived
        ? finaleRoll.success
          ? "You found a way through " + dispatch.place.toLowerCase() +
            ", but your choices did not fully settle the promise."
          : "You survived " + dispatch.place.toLowerCase() +
            ", but your final attempt failed. The unfinished promise will trouble the next traveler."
        : "Your strength ran out before the last mile. You turned back alive with a story that did not end as planned.",
    detail: finaleRoll.scene,
    routeName: route.name,
    path: run.history.map((entry) => entry.title + ": " + entry.text),
    score: Math.max(0, run.stats.oath * 2 + run.stats.insight + Math.max(0, run.stats.resolve) +
      (run.rolls || []).filter((roll) => roll.success).length * 2),
    detour: run.branch === "detour",
    rolls: run.rolls.map((entry) => ({
      stage: entry.stage, die: entry.die, total: entry.total, dc: entry.dc, success: entry.success,
    })),
  };
}

export function continueAfterRoll(run) {
  if (run.phase !== "result" || !run.lastRoll) throw new Error("No dice outcome to continue from");
  return { ...run, phase: run.lastRoll.stage === "encounter" ? "finale" : "report" };
}
