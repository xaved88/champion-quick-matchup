# Champion Quick Matchup

League of Legends matchups at a glance. Pick your champion and up to five enemies to see every ability as icons: crowd control, dashes, damage, cooldown and range. Hover for details, or click an ability for everything.

It covers every champion. The bottom of the page shows which patch the numbers are from.

## Use it

Use it at <https://xaved88.github.io/champion-quick-matchup/>, or open `index.html` in a browser. There is nothing to install or build.

## Files

| File | Holds |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The page |
| `data.js` | Every champion's card, one champion per line, plus the patch number and the Data Dragon version used for portraits |
| `fonts/` | Inter |
| `.claude/skills/update-patch/` | Instructions and scripts for updating the data |

Champion portraits load from Riot's Data Dragon and ability icons from CommunityDragon, so the pictures need an internet connection. Your picks are saved only in your own browser.

## Update the data

Pull requests for new patches and corrections are welcome. With [Claude Code](https://claude.com/claude-code), open this repo and ask it to update to the newest patch. It uses the [update-patch skill](.claude/skills/update-patch/SKILL.md), which also explains the data format if you'd rather edit `data.js` by hand.

Before opening or merging a pull request, check the data. This needs Node 18 or later:

```
node .claude/skills/update-patch/scripts/check.mjs
```

## Licenses

- **Code** (everything not listed below): [MIT](LICENSE).
- **Champion data** (`data.js`): adapted from the [League of Legends Wiki](https://wiki.leagueoflegends.com), [CC BY-SA 3.0](LICENSE-DATA).
- **Font**: Inter, [SIL Open Font License 1.1](fonts/OFL.txt).
- **Game content**: champion and ability names and images belong to Riot Games and aren't covered by the licenses above.

Champion Quick Matchup was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

Champion Quick Matchup isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
