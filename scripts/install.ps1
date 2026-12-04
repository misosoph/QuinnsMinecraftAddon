[CmdletBinding()]
param(
  [string]$MinecraftComMojangPath = $env:MINECRAFT_COM_MOJANG_PATH
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$addons = @(
  @{
    BehaviorPackName = "quinns_enderstorm_bp"
    ResourcePackName = "quinns_enderstorm_rp"
    BehaviorDisplayName = "Quinn's Enderstorm"
    ResourceDisplayName = "Quinn's Enderstorm Resources"
  },
  @{
    BehaviorPackName = "quinns_security_bp"
    ResourcePackName = "quinns_security_rp"
    BehaviorDisplayName = "Quinn's Security Add-On"
    ResourceDisplayName = "Quinn's Security Add-On Resources"
  },
  @{
    BehaviorPackName = "quinns_cayman_bp"
    ResourcePackName = "quinns_cayman_rp"
    BehaviorDisplayName = "Quinn's Cayman Islands Add-On"
    ResourceDisplayName = "Quinn's Cayman Islands Resources"
  },
  @{
    BehaviorPackName = "quinns_minigun_bp"
    ResourcePackName = "quinns_minigun_rp"
    BehaviorDisplayName = "Quinn's Minigun Add-On"
    ResourceDisplayName = "Quinn's Minigun Add-On Resources"
  },
  @{
    BehaviorPackName = "quinns_craftable_gear_bp"
    ResourcePackName = "quinns_craftable_gear_rp"
    BehaviorDisplayName = "Quinn's Craftable Gear Add-On"
    ResourceDisplayName = "Quinn's Craftable Gear Add-On Resources"
  },
  @{
    BehaviorDisplayName = "A-Super Frenzy Miner 3000"
    ResourceDisplayName = "A-Super Frenzy Miner 3000 Resources"
    BehaviorPackName = "supermine_3000_bp"
    ResourcePackName = "supermine_3000_rp"
  },
  @{
    BehaviorDisplayName = "Super Duper Autominer3000"
    ResourceDisplayName = "Super Duper Autominer3000 Resources"
    BehaviorPackName = "auto_miner_3000_bp"
    ResourcePackName = "auto_miner_3000_rp"
  },
  @{
    BehaviorDisplayName = "Quinn's Redstone Fun"
    ResourceDisplayName = "Quinn's Redstone Fun Resources"
    BehaviorPackName = "quinns_redstone_fun_bp"
    ResourcePackName = "quinns_redstone_fun_rp"
  }
)

& (Join-Path $PSScriptRoot "build.ps1")

if ([string]::IsNullOrWhiteSpace($MinecraftComMojangPath)) {
  $candidates = @(
    (Join-Path $env:APPDATA "Minecraft Bedrock\users\shared\games\com.mojang"),
    (Join-Path $env:APPDATA "Minecraft Bedrock\Users\Shared\games\com.mojang"),
    (Join-Path $env:LOCALAPPDATA "Packages\Microsoft.MinecraftUWP_8wekyb3d8bbwe\LocalState\games\com.mojang")
  )

  $MinecraftComMojangPath = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1

  if ([string]::IsNullOrWhiteSpace($MinecraftComMojangPath)) {
    $MinecraftComMojangPath = $candidates[0]
    Write-Warning "No existing Minecraft Bedrock com.mojang folder was found. Creating the current default path."
  }
}

$developmentPacks = Join-Path $MinecraftComMojangPath "development_behavior_packs"
$developmentResources = Join-Path $MinecraftComMojangPath "development_resource_packs"

foreach ($addon in $addons) {
  $behaviorPackName = $addon.BehaviorPackName
  $resourcePackName = $addon.ResourcePackName
  $behaviorPackSource = Join-Path $projectRoot "behavior_packs\$behaviorPackName"
  $resourcePackSource = Join-Path $projectRoot "resource_packs\$resourcePackName"

  if (-not (Test-Path (Join-Path $behaviorPackSource "manifest.json"))) {
    throw "Behavior pack manifest not found: $behaviorPackSource"
  }

  if (-not (Test-Path (Join-Path $resourcePackSource "manifest.json"))) {
    throw "Resource pack manifest not found: $resourcePackSource"
  }

  $behaviorPackTarget = Join-Path $developmentPacks $behaviorPackName
  $resourcePackTarget = Join-Path $developmentResources $resourcePackName

  New-Item -ItemType Directory -Force -Path $behaviorPackTarget | Out-Null
  New-Item -ItemType Directory -Force -Path $resourcePackTarget | Out-Null
  Copy-Item -Path (Join-Path $behaviorPackSource "*") -Destination $behaviorPackTarget -Recurse -Force
  Copy-Item -Path (Join-Path $resourcePackSource "*") -Destination $resourcePackTarget -Recurse -Force

  Write-Host "Installed behavior pack:"
  Write-Host "  $behaviorPackTarget"
  Write-Host "Installed resource pack:"
  Write-Host "  $resourcePackTarget"
  Write-Host ""
  Write-Host "Activate '$($addon.ResourceDisplayName)' under Resource Packs and '$($addon.BehaviorDisplayName)' under Behavior Packs."
  Write-Host ""
}
