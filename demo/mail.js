// What the hand's Mac shows in the gestures section: an inbox, and one long letter to scroll.
const row = (c, who, when, title, text, on = '') => `<div class="row ${on}"><i style="background:${c}">${who[0]}</i><div><b>${who}</b><time>${when}</time><h4>${title}</h4><p>${text}</p></div></div>`;
export const inbox = `<h1>Inbox</h1>${[
  ['#c2571a', 'The Sunday Table', '09:12', 'Lemon and olive oil cake', 'One bowl, no butter, and better on the second day.', 'new'],
  ['#2f6fd6', 'Mira', '08:47', 'Keys for the weekend', 'Left them with the café downstairs. Ask for Jo.', 'new'],
  ['#3d8b5f', 'City Library', 'Yesterday', 'Your book is ready', 'We will hold it at the front desk until Friday.'],
  ['#7a4b2a', 'Oak & Pine', 'Yesterday', 'Your shelves are on their way', 'The van comes on Tuesday, between 9 and 12.'],
  ['#0b7a83', 'Daniel', 'Sunday', 'Photos from the lake', 'You were right about the light. Have a look.'],
  ['#9a3d5c', 'Choir', 'Saturday', 'Thursday, new time', 'We start at seven. Bring the green folder.'],
].map((r) => row(...r)).join('')}`;
export const letter = `<div class="band"><b>The Sunday Table</b><span>Number 48</span></div><h1>Lemon and olive oil cake</h1>
<p>This is the cake to make when you have no butter and no patience. It takes one bowl and a whisk, and it keeps for days.</p>
<h3>What you need</h3><ul><li>3 eggs</li><li>200 g sugar</li><li>2 lemons</li><li>180 ml olive oil</li><li>120 g yoghurt</li><li>220 g flour</li><li>2 tsp baking powder</li><li>A good pinch of salt</li></ul>
<h3>1. Start with the lemons</h3><p>Heat the oven to 170 degrees. Rub the zest into the sugar with your fingers until it smells like a holiday.</p>
<h3>2. Whisk</h3><p>Add the eggs and whisk for two minutes, until pale. Pour in the oil slowly, then the yoghurt and the juice of one lemon.</p>
<h3>3. Fold</h3><p>Sift in the flour, baking powder and salt. Fold until you can't see any flour, and then stop.</p>
<h3>4. Bake</h3><p>Forty-five minutes, in the middle of the oven. It is done when a skewer comes out clean and the kitchen fills with people.</p>
<h3>5. Wait</h3><p>Let it cool in the tin. Squeeze over the second lemon while it is still warm.</p>
<p>Next week: soup, and what to do with the end of the bread.</p>`;
