using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Windows.Forms;
[assembly:AssemblyTitle("Hyrule 5E")]
[assembly:AssemblyProduct("Hyrule 5E")]
[assembly:AssemblyDescription("Hyrule 5E - Definitive Edition")]
[assembly:AssemblyVersion("2.0.0.0")]
[assembly:AssemblyFileVersion("2.0.0.0")]

internal static class Launcher
{
    static bool Matches(string file, string expected)
    {
        if (!File.Exists(file)) return false;
        using (var stream = File.OpenRead(file))
        using (var sha = SHA256.Create())
        {
            return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "")
                .Equals(expected, StringComparison.OrdinalIgnoreCase);
        }
    }

    static void Install(string root, string name, string expected)
    {
        string file = Path.Combine(root, name + ".html");
        if (Matches(file, expected)) return;
        string stage = file + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            using (var resource = Assembly.GetExecutingAssembly().GetManifestResourceStream(name + ".gz"))
            using (var unpacked = new GZipStream(resource, CompressionMode.Decompress))
            using (var output = new FileStream(stage, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                unpacked.CopyTo(output);
            }
            if (!Matches(stage, expected)) throw new InvalidDataException("Damaged download. Please download Hyrule 5E again.");
            if (File.Exists(file)) File.Replace(stage, file, null);
            else File.Move(stage, file);
        }
        finally { if (File.Exists(stage)) File.Delete(stage); }
    }

    static void OpenApp(string page)
    {
        var roots = new [] {Environment.SpecialFolder.ProgramFilesX86,
            Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.LocalApplicationData};
        string url = new Uri(page).AbsoluteUri;
        foreach (var browser in new [] {@"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe"})
        foreach (var location in roots)
        {
            string root = Environment.GetFolderPath(location);
            if (String.IsNullOrEmpty(root)) continue;
            string path = Path.Combine(root, browser);
            if (!File.Exists(path)) continue;
            Process.Start(new ProcessStartInfo(path, "--app=\"" + url + "\"") {
                UseShellExecute=false, WorkingDirectory=Path.GetDirectoryName(path)
            });
            return;
        }
        Process.Start(new ProcessStartInfo(url) {UseShellExecute=true});
    }

    [STAThread]
    static int Main(string[] args)
    {
        bool test = args.Length == 1 && args[0] == "--test-extract";
        try
        {
            string root = test ? Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"test-extract")
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Hyrule5E");
            string refs = Path.Combine(root, "v2.0.0");
            Directory.CreateDirectory(refs);
            Install(refs, "NPCs", Hashes.NPCs);
            Install(refs, "Atlas", Hashes.Atlas);
            Install(root, "CharacterBuilder", Hashes.CharacterBuilder);
            if (!test) OpenApp(Path.Combine(root, "CharacterBuilder.html"));
            return 0;
        }
        catch (Exception e)
        {
            if (!test) MessageBox.Show("Hyrule 5E could not open.\n\n" + e.Message,
                "Hyrule 5E v2.0.0", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
