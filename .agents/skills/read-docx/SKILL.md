---
name: read-docx
description: Extract plain text from a .docx file when read_file fails on binary .docx files.
---

# Read DOCX

Use PowerShell to extract paragraph text from `word/document.xml` inside a `.docx` archive:

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead("PATH_TO_DOCX")
$entry = $zip.GetEntry("word/document.xml")
$reader = New-Object System.IO.StreamReader($entry.Open())
[xml]$xml = $reader.ReadToEnd()
$reader.Dispose()
$zip.Dispose()
$ns = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
$ns.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")
$xml.SelectNodes("//w:p", $ns) | ForEach-Object {
  ($_.SelectNodes(".//w:t", $ns) | ForEach-Object { $_.InnerText }) -join ""
}
```
