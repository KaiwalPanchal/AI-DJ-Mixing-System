# Optional offline speech diagnostic. No microphone or provider.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$folder = New-Item -ItemType Directory -Force -Path 'data/cache/probes'
foreach ($voice in 'David', 'Zira') {
    $reader = New-Object System.Speech.Synthesis.SpeechSynthesizer
    try {
        $reader.SelectVoice("Microsoft $voice Desktop")
        $reader.SetOutputToWaveFile((Join-Path $folder.FullName "$voice.wav"))
        if ($voice -eq 'David') {
            $reader.Speak('Outgoing channel. Listen for the end of this sentence.')
        } else {
            $reader.Speak('Incoming channel. Can you hear both voices at once?')
        }
    } finally {
        $reader.Dispose()
    }
}
