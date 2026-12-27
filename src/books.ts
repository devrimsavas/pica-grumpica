import type { BookId } from './words';

/**
 * Real books, to be read for pleasure. Somewhere in each of them stands one sentence that is of use,
 * and several that are not, and nobody says which.
 */
export interface Entry { when?: string; text: string[]; pic?: string }
export interface Book { title: string; author: string; about: string; note: string; entries: Entry[] }
export const BOOKS: Record<BookId, Book> = {
  leonarda: { title: 'The Diaries of Leonarda Vincinni', author: 'volume nine, mostly about herself', about: 'trust the drawings, never the words', note: 'She writes from right to left. I read it in a spoon.',
    entries: [
      { when: 'Monday', pic: 'list', text: ['To do today: buy eels. Measure the sun. Ask the butcher how a goose keeps its feet warm. Paint a duchess. Buy more eels.', 'I bought the eels. The sun would not hold still. The duchess can wait. She has been waiting since April, and is getting better at it.'] },
      { when: 'Tuesday', pic: 'wings', text: ['Invented flying. It works in every respect but one.', 'My pupil Tommaso jumped from the shed with the wings on, and arrived at once. He says it lacks something. I said it lacks a better pupil. Note: hens have wings and do not fly. So it cannot be the wings.'] },
      { when: 'Wednesday', pic: 'onion', text: ['Looked into an onion, to see what is in the middle. There is another onion. I went on until there was none, and then I cried, but that was for science.', 'I put what was left on the stove, with a spoon. I no longer have a stove. I still have the spoon. It was in the neighbour.'] },
      { when: 'Thursday', pic: 'smile', text: ['The merchant’s wife came to be painted. She smiled the whole time, and would not tell me why. I have painted it exactly, so that others can wonder too.', 'When she had gone I found that somebody had pinned a paper fish to my back.'] },
      { when: 'Friday', pic: 'tooth', text: ['Invented the tooth. Until today the trolls had only gums, and were grateful to me.', 'A troll’s tooth is an ornament, and good for nothing. I put one under my wardrobe to stop it wobbling, and then could not find my wardrobe. Somebody must have carried it upstairs. We have no upstairs.'] },
      { when: 'Saturday', pic: 'pecker', text: ['Must describe the tongue of the woodpecker. I have written this on every list for eleven years, and I am beginning to think that I am afraid of it.', 'Went to see a woodpecker. It described mine.'] },
      { when: 'Sunday', pic: 'man', text: ['Proved that a perfect man fits into a circle, and also into a square. No perfect man was at home, so I used a magpie.', 'She fits into anything, if there is cheese in it. She has taken the compasses.'] },
      { when: 'Monday again', pic: 'horse', text: ['The Duke has ordered a horse of bronze, larger than any horse. I have made the feet. They are excellent feet. He asks where the rest is.', 'I told him that art is what one leaves out. He told me that money is, too.'] },
      { when: 'A letter to the Duke', text: ['Most illustrious Lord! I can build bridges that can be carried away, and I can carry away bridges that have been built. I can empty a moat, or a cellar.', 'I can make covered wagons that nobody can enter, and one that nobody can leave. In times of peace I can also paint a little, and cut cheese very evenly. I am cheaper than the other one.'] },
      { when: 'Tuesday', pic: 'water', text: ['Watched the river all day. It never comes back to say how it went.', 'Water wants to go down, smoke wants to go up, and Tommaso wants to go home. Everything in nature knows what it wants, except the soup, which only wants to go everywhere.'] },
      { when: 'Wednesday', text: ['Somebody has stolen my anise biscuits, a silver pen and a left shoe. Tommaso says it was a bird. Tommaso has crumbs on his chin, and one shoe too many.', 'Wrote down: liar, thief, glutton. Then I bought him a cloak, because it was raining.'] },
      { when: 'Thursday', pic: 'canary', text: ['Weighed a feather from a mine canary. It weighs less than nothing. I must have made a mistake with the scales, because they are on the ceiling now.', 'A pity. I had nearly finished thinking about flying. I shall go back to the wings.'] },
      { when: 'Friday', pic: 'mouse', text: ['Dissected a cheese. Found no organs, but a tenant.', 'Also learned that one must never give a mother a thing one has not tasted oneself. Mine has just sent back the soup of 1481.'] },
      { when: 'Saturday', pic: 'pecker', text: ['Found a stone with a hen on it, upside down. Or I was upside down; I had been looking into the well. It would not answer to anything. I tried it with all my aunts, from the oldest to the one with the goat.', 'At “%NAME%” it jumped out of my hand and into the soup. So that is what it is called. It is not what the aunt is called any more. She has not forgiven me. Bought more eels.'] },
      { when: 'The last page', text: ['Everything I began is unfinished. Everything I finished has begun to flake.', 'I also invented Saturday, but it has been taken. Tell the merchant’s wife that I know about the fish.'] },
    ] },
  reteto: { title: 'On the Fondness of Magpies for Poetry', author: 'by Reteto, in the sixth century', about: 'right about birds, wrong about people', note: 'All miners are merry? He has never met one. But the birds he knows.',
    entries: [
      { when: 'Chapter one', pic: 'ear', text: ['There are three kinds of bird: those that sing because they are happy, those that sing because it is morning, and the magpie, who sings because she has got something of yours.', 'She sings of what she has stolen, but never says so. Listen for the word she seems to be proud of.'] },
      { when: 'Chapter two', text: ['In Thrace I knew a magpie who recited at an abbot until his candle died. The abbot was never found. His supper was.', 'I have heard it said that the poem was too long. I have read it. It was the abbot who was too short.'] },
      { when: 'Chapter three', pic: 'canary', text: ['The canary of the mines does not sing because it is merry, as I am told all miners are. It has seen the way out, and it has a feather ready for the occasion.', 'The hen has also seen the way out. She has forgotten it again.'] },
      { when: 'Chapter four', text: ['Of the things a magpie brings home, the half is of no use whatever, and she will not tell you which half. My colleague Aristo boiled all of it, to find out.', 'His colleagues remember him with affection, and with a bucket.'] },
      { when: 'Chapter five', text: ['The crow counts to four. The owl counts to one, and stops, because it is she. The magpie counts what is on your table, and then she counts you.', 'Never thank her. It hurts her feelings to have been seen.'] },
    ] },
  anura: { title: 'Mirror for Amphibious Princes', author: 'by a tutor who was later eaten', about: 'he knew the King, and briefly from the inside', note: 'Larger than a kiss. How does one make a small thing go the other way?',
    entries: [
      { when: 'On sitting', pic: 'crown', text: ['A prince sits. He sits in council, he sits in judgement, and he sits on whatever was there before. If it moves, he has sat on a minister.', 'He does not hop in front of ambassadors. He may hop behind them.'] },
      { when: 'On kissing', text: ['The King of the Frogs was offered a kiss, a castle and a human nose. He has been afraid of guests ever since.', 'He will not be kissed, he will not be looked at from above, and he will not be sung to in one voice, which he calls lonely.'] },
      { when: 'On table manners', text: ['The tongue is kept in the mouth until the grace has been said. A fly that thanks its host may go home. No fly has ever known this, and it is not our duty to tell them.'] },
      { when: 'On moving a king', pic: 'ear', text: ['Force is no use, for he is slippery. Gold is no use, for he sits on it. Tears are no use, for he lives in them.', 'To move him, be larger than a kiss, or give him the one thing no king has: somebody to sing with who does not stop.'] },
      { when: 'On tutors', text: ['A good tutor is firm, patient, and wears dark colours, so as not to look like a dragonfly. I have ordered a grey coat. Until it comes, I shall wear the green one with the gauze'] },
    ] },
  halvard: { title: 'A Treatise on Halves, Volume Two', author: 'by Halvard the Half', about: 'volume one was sold separately, to somebody else', note: 'It stops there. All at once, what? I suppose that is in volume three.',
    entries: [
      { when: 'Page one hundred and', pic: 'half', text: ['and therefore the lower half of a ladder is worth more on Mondays. The upper half is worth more to those who are already up.', 'Of a pair of scissors both halves are knives. Of a pair of trousers neither half is'] },
      { when: 'On prices', text: ['Half of a secret costs more than the whole of it, for the whole of it is usually disappointing.', 'I once sold a man half a horse. He came back for the other half. He was riding on the first one, and it was the better'] },
      { when: 'On my wife', text: ['My better half has left me. She took half of everything, and was scrupulous about it. I now have one chair with two legs, and lean on the'] },
      { when: 'On the tower', pic: 'half', text: ['Beware of the Collector in the tower. He buys names, and pays in jars. Mine used to be longer.', 'He keeps the names of whole villages, each in its own glass, and he never forgets where one stands. If he ever did, and they did, all at once'] },
    ] },
  ottoline: { title: 'On Hiccups in Large Objects', author: 'by Dame Ottoline Quill', about: 'she never raised her voice, not even about lava', note: 'This is the first book I have read in years that is simply right.',
    entries: [
      { when: 'My first case', pic: 'bell', text: ['I have treated a bell, two bishops and a windmill. The bell was the most sensible of them.', 'The complaint is always the same: something has been startled, and has not been able to finish its breath.'] },
      { when: 'What does not help', text: ['The young doctors shout Boo. I shouted Boo at a volcano once. I used to have eyebrows.', 'Nor does it help to drink from the wrong side of the glass, to hang the patient by the feet, or to send for his mother. She will only make it sit up straight.'] },
      { when: 'The second bishop', text: ['He hiccuped in the middle of a wedding, and by the law of that country the couple was married twice, and to each other’s cousins.', 'I gave him a pretzel to unknot. It took him until Lent. He was cured, but he had become fond of the pretzel.'] },
      { when: 'What helps', pic: 'ear', text: ['Do not frighten it further. Sit down beside it. Show it how it is done, and do not hurry; or let it hold on to one breath until the hiccup has gone by.', 'Then have tea. The patient seldom wants any. The tea is for you.'] },
    ] },
};
