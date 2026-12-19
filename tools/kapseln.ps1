# Kapselbilder verschluesseln - fragt das Gruppen-Passwort verdeckt ab (wird nirgends gespeichert).
#   powershell -ExecutionPolicy Bypass -File tools\kapseln.ps1      -> Super Kapselautomat (design/capsules)
#   powershell -ExecutionPolicy Bypass -File tools\kapseln.ps1 2    -> Super Super Kapselautomat (design/capsules2)
param([string]$Automat = '1')
Set-Location (Split-Path $PSScriptRoot -Parent)
$sec = Read-Host 'Gruppen-Passwort' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try {
  $env:KORA_PASS = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  if ($Automat -eq '2') { node tools/capsules.mjs 2 } else { node tools/capsules.mjs }
} finally {
  Remove-Item Env:KORA_PASS -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
