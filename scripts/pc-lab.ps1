param(
    [ValidateSet('install', 'dev', 'preview', 'build', 'typecheck', 'lint', 'test', 'validate', 'format')]
    [string]$Command = 'dev'
)

$ErrorActionPreference = 'Stop'
$pcLabRoot = Split-Path -Parent $PSScriptRoot
$pnpmCommand = Get-Command pnpm -ErrorAction SilentlyContinue

Push-Location -LiteralPath $pcLabRoot
try {
    if ($pnpmCommand) {
        & $pnpmCommand.Source $Command
    } else {
        # Codex's bundled runtime is a fallback, not a machine-wide installation.
        $runtimeRoot = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node'
        $runtimeNode = Join-Path $runtimeRoot 'bin\node.exe'
        $runtimePnpm = Join-Path $runtimeRoot 'node_modules\pnpm\bin\pnpm.cjs'
        if (!(Test-Path -LiteralPath $runtimeNode) -or !(Test-Path -LiteralPath $runtimePnpm)) {
            throw 'Install Node.js 22.12+ and pnpm 11.19.0, then run pnpm install and pnpm dev.'
        }
        $previousPath = $env:PATH
        try {
            $env:PATH = "$(Split-Path -Parent $runtimeNode);$previousPath"
            & $runtimeNode $runtimePnpm $Command
        } finally {
            $env:PATH = $previousPath
        }
    }
    if ($LASTEXITCODE -ne 0) { throw "PC LAB command failed with exit code $LASTEXITCODE." }
} finally {
    Pop-Location
}
