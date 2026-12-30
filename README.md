# Hyrule 5E v2.1.0

[Download Hyrule5E.exe for Windows x64](https://github.com/garmar1300/Hyrule-Character-Builder/releases/download/v2.1.0/Hyrule5E.exe) · [Release notes](https://github.com/garmar1300/Hyrule-Character-Builder/releases/tag/v2.1.0)

The Windows app combines the character builder, character sheets, encounters, Live Party, the Atlas and the NPC Index.

**NPC Index** · Open the figure filter and choose **Campaign cast** to see the 85 additions. The guide now has 290 NPC entries and five player figures. The new entries include 65 with miniature portraits and 20 supporting characters with lettered crests. Click a portrait to enlarge it. Use the design buttons to switch poses, outfits and TaleSpire listings. The original character codes, pins and session note keys are unchanged.

**Atlas 4.5** · Open **Atlas → Local maps** and choose **Castle Town Festival** or **Arbiter’s Grounds**. Explore the Festival of Many Roads, its board and GM directory. Dungeon V includes the rebuilt D05 board with seven spiral stairs, all three keyed maps, the High Cell and 60 × 30 battle maps. Turn on the 5-foot grid or reveal the concealed routes on tiers I and III. The updated TaleSpire arena is larger than the illustrated map.

**DM material** · The NPC Index and Atlas contain campaign spoilers. Use the starting table maps when sharing an unexplored floor with players.

## Updating and installing

Save and export your characters, then choose **Menu → Check for updates → Install and restart**. Open the NPC Index and Atlas once online to cache the files. Previously cached, unchanged map parts are reused. A complete reference download is about 269 MB. Opening the Atlas can take a minute on a slower computer.

For a fresh installation or a fully offline copy of both reference sections, open the new unsigned Windows x64 executable. Allow 400 MB of free space in addition to the download. Use the same Windows account and browser profile for saved data. If you change profiles, choose **Menu → Import from file** to restore a character. Live Party, external links and update checks need a connection.

The launcher uses the Windows .NET Framework and opens Edge, Chrome or the default browser. It keeps a verified copy in `%LOCALAPPDATA%\Hyrule5E`.

## Building

Use Node.js 22 or newer on x64 Windows with the .NET Framework 4.x compiler. Run `node tests/ability-scores.cjs`, `node tests/campaign.cjs` and `node windows/build.cjs` from the repository root. The build verifies the compressed reference files, embeds them and the update-enabled app in `out/Hyrule5E.exe`, then runs a test extraction and compares the results. The launcher writes only to the test directory when invoked with `--test-extract`.

Hyrule.html is the versioned payload used by the existing update service. Preserve its exact bytes when publishing the SHA-256 release marker. The manifest in assets describes the ordered parts of each gzip stream. Each individual part is checked against a digest embedded in Hyrule.html before use. The original project credits and rules references remain in the application.

The miniature file in `assets/miniatures.json` records the source model name and SHA-256 for every rendered portrait, including alternate designs. The names and story cards are separate from players’ device-local saves. Release workflows are scoped to their designated revision. A normal commit does not publish a player update.
