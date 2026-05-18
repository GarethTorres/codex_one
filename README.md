# Tiny Kingdom — Extended

A minimalist seasonal strategy game. Survive eight winters by balancing food, people, and trade.

## New features
- Knights: stronger defenders (each knight = 2 defense).
- Doctors: prevent farmer losses during raids.
- Princess: passive bonus that reduces Winter raid threat by 1 (only one).
- Coins & Store: sell grain and spend coins to recruit specialists.

## Game rules
- Farmers: produce food each non-Winter season (+2 food per farmer).
- Soldiers: defend the realm and consume food.
- Knights: defend (count as 2 defense each) and consume rations like soldiers.
- Doctors: each doctor can prevent one farmer loss in a raid.
- Princess: reduces Winter raid threat by 1 when present.
- Food consumption: soldiers + knights consume rations; in Winter each consumes double.
- Raid threat (Winter): equals current year minus princess (if present). If defense ≥ threat, raid is repelled and may yield coins; otherwise farmers and food are lost (doctors can save farmers).

## Store rules & costs
- Sell grain: 2 food → 1 coin (button or `S` key).
- Buy knight: 5 coins → +1 knight.
- Hire doctor: 3 coins → +1 doctor.
- Invite princess: 10 coins → princess arrives (only one).

## Controls
- Train soldier (button or `T`): move one farmer → soldier (1 reassignment per season).
- Return to farm (button or `F`): move one soldier → farmer (1 reassignment per season).
- Advance season (button or `Space` / `Enter`): resolve harvest, rations, and raids.
- Sell grain (button or `S`): convert 2 food → 1 coin.
- Store buttons: click to buy/hire/invite when you have enough coins.
- Restart (button or `R`): restart after game over.

## Win / Lose
- Win: survive through eight winters.
- Lose: food goes negative or all farmers are lost.

## Quick start
Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
# then open http://127.0.0.1:8000