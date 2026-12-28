# Hyrule 5E v2.0.0

[Download Hyrule5E.exe for Windows x64](https://github.com/garmar1300/Hyrule-Character-Builder/releases/download/v2.0.0/Hyrule5E.exe) · [Release notes](https://github.com/garmar1300/Hyrule-Character-Builder/releases/tag/v2.0.0)

One Windows download includes the character builder, sheets, encounter tracker, Live Party, Atlas 4.4 and the NPC Index. Open a local map from a character card or jump from one of seven mapped regions to its residents. The index covers 205 NPCs and five player miniatures. The Atlas and guide contain DM material, including dungeon and encounter details.

## Windows

Save Hyrule5E.exe in a permanent folder and open it. This unsigned x64 launcher uses the Windows .NET Framework and opens the app in Edge, Chrome or the default browser. It keeps a verified local copy of the application in %LOCALAPPDATA%\Hyrule5E. Allow about 300 MB of free space in addition to the download. No separate map or NPC download is required. Live Party, links and update checks need a connection.

## Updating

Save your character first and export a backup from the menu. In an existing updater-enabled installation choose **Menu → Check for updates → Install and restart**. This updates the application inside the existing launcher. Open both reference tabs once online to download and cache the guide and maps, about 211 MB in total. If your browser clears its storage or cannot cache large files, use the new EXE for offline access.

To replace the launcher itself, close the old app and use the new EXE instead of your previous shortcut. Keep the same Windows account, browser and profile for saved data. Use **Menu → Import from file** if you change profiles or launch locations. An older standalone HTML file without an updater requires the new download.

## Building

Use Node.js 22 or newer on x64 Windows with the .NET Framework 4.x compiler. Run `node tests/ability-scores.cjs` and `node windows/build.cjs` from the repository root. The build verifies the compressed reference files, embeds them and the update-enabled app in `out/Hyrule5E.exe`, then runs a test extraction and compares the results. The launcher writes only to the test directory when invoked with `--test-extract`.

Hyrule.html is the versioned payload used by the existing update service. Preserve its exact bytes when publishing the SHA-256 release marker. The manifest in assets describes the ordered parts of each gzip stream. Each individual part is checked against a digest embedded in Hyrule.html before use. The original project credits and rules references remain in the application.
