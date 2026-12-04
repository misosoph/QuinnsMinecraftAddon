# Quinn's Minecraft Add-ons

Minecraft Bedrock add-ons for Quinn's worlds.

## Add-ons

### Quinn's Enderstorm

A Minecraft Bedrock add-on built around Quinn's Enderstorm boss fight.
A companion resource pack adds the dark red battle sky during the Enderstorm fight.

- Starts Quinn's Treasure Hunt when a player joins.
- Picks a nearby altar target for each player.
- Flattens the altar into a bedrock battle arena and darkens the sky red when the fight begins.
- Spawns Quinn's Enderstorm when the altar is reached.
- Rewards the winner with an overpowered Iron-Gold Stormbreaker pickaxe.
- Adds test functions you can run with `/function hello`, `/function summon_enderstorm`, and `/function reset_hunt`.

### Quinn's Security Add-On

A starter Minecraft Bedrock add-on scaffold for security features.
It includes a behavior pack, resource pack, custom security devices, and scripts.
Run `/function security_kit` to get the complete test kit, or
`/function security_key` to get only the Huge Security Key:

- Security TV: a 2-block-wide, 3-block-high screen. Connect it by placing a security camera within 10 blocks, then interact with the TV for a 10-second live view through that camera.
- Security Camera: a blocky security camera model that detects moving mobs within 10 blocks, turns toward the closest moving target, and sends nearby alarms when it sees one.
- Security Alarm: required for cameras and laser emitters to trigger alerts.
- Laser Beam Emitter: a giant blocky iron-ingot-shaped emitter with trident-like prongs. It points in the direction the player faced when placing it. When an alarm is within 10 blocks, its forward beam damages mobs for 1 heart every second.
- Locked Security Door: a locked trapdoor-style block with a key shape in the face. It opens only when the player has the Huge Security Key.
- Huge Security Key: an oversized golden key item used to unlock security doors.

### Quinn's Cayman Islands Add-On

A standalone Minecraft Bedrock add-on that starts the player in a Cayman Islands
hotel room with a tamed dog inside the room and builds a large resort island around spawn.
It uses renamed vanilla entities so the pack works without any other mods:

- Custom green lizards everywhere, with a low lizard body, legs, tail, and green spotted texture.
- Chickens around the hotel grounds.
- Five villagers named as front-desk, restaurant, shop, cleaning, and beach-tour workers. They spawn once after the resort is built and are never automatically replaced.
- Many custom sting rays with broad flat bodies, wide fins, and long tails, plus rainbow fish in the shallow water around the island.
- A large hotel with a capacious five-storey atrium lobby, grand staircase, balconies, chandelier, eight-storey glass entrance tower with grand double doors, restaurant, and private spawn room.
- Twenty-four upper-floor guest rooms, each with its own door, exterior window, bed, desk, drawers, chairs, chest, and ceiling light.
- Densely illuminated hallways lead from every guest-room door to lit staircases connecting all five hotel floors, with additional torches throughout the lobby, restaurant, reception, entrance, and private spawn room.
- Peaceful difficulty and disabled natural mob spawning prevent hostile mobs and animals from spawning inside the hotel. Cayman wildlife is kept outdoors.
- A wide, stepped sandy beach with no trees on the sand, plus a dock, enclosed beach stand, shops, villager houses, paths, inland palm trees, and shallow water. Every surrounding building has a solid foundation and a working door.
- Run `/function cayman_start` to rebuild the hotel-room start for the current player.
- Run `/function cayman_reset_area` to clear the Cayman animals/staff and rebuild the start.

### Quinn's Minigun Add-On

A standalone rapid-fire weapon and automatic turret.
Run `/function minigun_kit` to get the Minigun:

- Hold the use button and release for a single arrow shot. The arrow is rendered as a short stick.
- Keep holding it to fire one shot every quarter second.
- Minigun projectiles use a metallic stick model, point along their travel direction, and explode on impact.
- Use it on a block to place an automatic turret that targets nearby mobs.
- The handheld icon and turret model use three parallel black barrels pointing in the same direction. The placed turret's barrel cluster spins continuously.

### Quinn's Craftable Gear Add-On

A standalone behavior/resource pack that adds shaped crafting recipes for:

- Trident: three quartz across the top row, blue dye in the center, and a stick in the bottom-center slot.
- Elytra: redstone dust in the center and sand in the bottom-center slot.

### A-Super Frenzy Miner 3000 (v2.5.5)

Activate **A-Super Frenzy Miner 3000 Resources** and **A-Super Frenzy Miner 3000** in a Bedrock 1.21.60+ world.

- Craft the Supermine 3000 with a netherite pickaxe in the center, diamonds in the surrounding top and middle slots, and a stick below.
- Its pickaxe tool breaks stone and pickaxe-diggable blocks much faster than a vanilla pickaxe, has 4096 durability, and supports pickaxe enchantments.
- Craft a **Big Iron Pickaxe** with any three iron pickaxes in a crafting table. Each block you break with it clears a 9×9 plane aligned to the face you mined, using ordinary iron-pickaxe mineable blocks and loot.
- Both custom pickaxes have illustrated inventory icons: a gold-and-cyan Supermine and a large iron Big Iron Pickaxe.
- Craft the **Obsidian Spear** by stacking two obsidian above one stick. Its hit script deals 1,000 damage and it has no durability component, so it never wears out. Hitting a mob or using the spear triggers its lunge, with a two-second cooldown.
- The Obsidian Spear has its own inventory icon and a 3D obsidian model when held.
- Use the spear to lunge forward with a very strong, capped impulse; it has a two-second cooldown.
- Spear hits apply ten harmful status effects to mobs for 30 seconds; players are not affected by the effect script.
- Craft the **Obsidian Armor** set from obsidian. It uses the standard iron-armor silhouette recolored dark obsidian with subtle violet highlights. The full set provides 1,000 armor points (helmet 150, chestplate 400, leggings 300, boots 150) and never wears out.
- The **Auto Miner** is also included: craft it with redstone in the top-center, an iron pickaxe in the middle-center, iron blocks on either side, and three obsidian along the bottom row.
- Place the Auto Miner to dig a 3×3 tunnel each second, collect ores in its 30-slot inventory, and pause at full inventory or unbreakable/container blocks. Interact with it to open the inventory and enter coordinates, a cardinal direction, or `stop` in its route field.
- Run `/function supermine_3000_kit` with cheats enabled to get the tools, Auto Miner, and full Obsidian Armor set.
- To get an item directly with cheats, use `/give @s supermine_3000:obsidian_spear`, `/give @s supermine_3000:obsidian_helmet`, `/give @s supermine_3000:obsidian_chestplate`, `/give @s supermine_3000:obsidian_leggings`, or `/give @s supermine_3000:obsidian_boots`.
- The original **Super Duper Autominer3000** add-on remains available as a separate pack.
- Run `/function summon_mob_mimic` with cheats enabled to summon the 100,000-HP Mob Mimic. Its visible mash-up has creeper, skeleton, zombie, and wither heads, spider legs, Warden horns, Blaze rods, and cycles through melee, arrows, terrain-safe explosions, teleporting, fireballs, and a sonic attack.
- Download **a-super-frenzy-miner-3000-addon** from GitHub Actions, extract the ZIP, and open `a-super-frenzy-miner-3000.mcaddon`. Separate BP/RP imports are included.

### Super Duper Autominer3000 (v1.3.0)

The standalone version remains available separately. Its Auto Miner is also included in **A-Super Frenzy Miner 3000**.

Activate **Super Duper Autominer3000 Resources** and **Super Duper Autominer3000** in a Bedrock 1.21.60+ world to use the standalone pack.

- Craft it with redstone dust in the top-center slot, an iron block on each side of an iron pickaxe in the middle row, and three obsidian across the bottom row.
- Place the redstone block miner in its obsidian-colored cart to automatically dig a 3×3 tunnel forward, one block deep per second.
- Its large illustrated inventory icon shows the redstone miner riding in its obsidian-colored cart.
- It stores drops from vanilla ore blocks in its 30-slot inventory. It discards non-ore drops and pauses when an ore stack will not fit.
- It stops at bedrock, other unbreakable blocks, or containers so it cannot destroy their contents.
- Tap/interact with the miner to open its inventory screen. Enter `x y z` (or comma-separated coordinates), `north`, `south`, `east`, `west`, or `stop` in the top field to set its route. Choose an inventory slot in the dropdown to transfer that ore stack into your inventory.
- Run `/function auto_miner_3000_kit` with cheats enabled to get one.
- Download **super-duper-autominer3000-addon** from GitHub Actions and open `super-duper-autominer3000.mcaddon`. Separate BP/RP imports are included.

### Quinn's Redstone Fun (v2.0.1)

Activate **Quinn's Redstone Fun Resources** and **Quinn's Redstone Fun** in a
Minecraft Bedrock **1.21.120+** world. The newer minimum supports the native
[redstone producer block component](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/blockreference/examples/blockcomponents/minecraftblock_redstone_producer).
Both packs keep their v1 UUIDs and now use version `2.0.1` for replacement imports.

- Redstone helmet, chestplate, leggings, and boots each provide **5 armor points**
  and **9000 maximum durability**. The full set provides 20 armor points. Worn
  armor reuses diamond geometry/textures with a crimson tint; red inventory icons
  are included. Ordinary diamond gear keeps its original appearance.
- **Wear and see the armor (v2.0.1 fix):** the pack now bundles dedicated player
  armor models, alignment animations, and worn textures, with explicit player
  attachable mappings. Redstone armor can go in its matching inventory armor slot
  or be equipped using the item. A use-to-equip fallback swaps previous armor back
  into the held inventory slot without losing names, damage, or enchantments.
  With cheats enabled, `/function redstone_fun_wear` equips redstone armor already
  in your inventory; `/function redstone_armor_kit` gives and equips all four pieces.
  Check your character in the inventory preview or third-person view. Import
  **both** v2.0.1 packs and ensure the resource pack is active in the world.
- **Upgrade armor or sword:** hold the matching diamond armor piece or a diamond
  sword, carry a redstone comparator in your inventory, then sneak-use an anvil.
  Each upgrade consumes one diamond item and one comparator, including in
  Creative. No XP is required. Normal anvil interaction still opens its usual UI.
  Names, lore, and compatible enchantments are preserved. Armor keeps its
  proportion of durability used; the new sword is permanently unbreakable.
  Comparators can repair redstone armor by 2250 durability in the normal anvil UI.
- **Armor powers what it touches:** every five ticks (a quarter second), equipped
  redstone armor energizes redstone dust/devices in the wearer's feet/torso blocks,
  directly below their feet, or the four side-adjacent blocks at either height.
  This includes lamps, repeaters, comparators, pistons, rails, doors, and switches.
  Temporary invisible, pass-through sources supply vanilla signal strength 15
  through available adjacent air spaces. Dust beside touched devices is energized
  too, allowing directional devices to receive input. Signal still follows normal
  Minecraft attenuation and circuit rules; wearing more pieces does not stack it.
  Existing blocks are never replaced, so fully encased circuitry with no adjacent
  air space may need an open contact point. At most 128 temporary sources are
  active at once; shared contact points work for multiple players.
  Sources disappear after moving away, removing armor, or leaving the world;
  their locations are saved so reloads and unloaded chunks are cleaned up safely.
  Keep the pack enabled while using this feature so its cleanup script can run.
- **Speed:** any equipped piece grants **Speed II** (+40% movement speed) within
  a four-block sphere around the block containing the wearer's torso when nearby
  blocks report redstone power. The speed scan runs every half second, and the
  bonus expires within one second of leaving the powered area or removing armor.
  Stronger/longer Speed II effects are kept; Speed I becomes the short Speed II
  bonus. Armor's own contact power can activate this bonus.
- **Redstone Sword:** unbreakable (no durability component) and instantly kills
  living mobs struck in melee, using script rather than a numeric infinity damage
  value. Players are exempt from instant kills and receive ordinary diamond-sword
  damage. Armor stands and non-living entities are also exempt. Vanilla special
  boss/death rules still apply if the engine refuses a kill.
- **100-dust discharge:** strike or use the sword on redstone dust. At least
  **100 loaded, connected dust blocks** must be in that network; then **every mob
  standing on that network dies**, even at its far end. The dust is preserved.
  Animals, villagers, and pets count as mobs. Players, airborne mobs, mobs on
  separate networks, and mobs beside the wire are excluded. The dust need not
  already be powered. Horizontal and unobstructed one-block stair connections
  count; diagonal-only adjacency, repeaters, comparators, and gaps do not join
  two dust networks. Smaller networks show a count and do nothing. Traversal
  runs as a yielded job to avoid freezing large circuits. Networks larger than
  16,384 loaded dust are rejected without a partial blast; split them first.
- Run `/function redstone_fun_kit` with cheats enabled for diamond armor, a
  diamond sword, five comparators, an anvil, and 128 dust plus redstone test
  supplies. Upgrades, contact power, sword attacks, and discharges need no cheats.
- Download **quinns-redstone-fun-addon-v2.0.1** from GitHub Actions, extract the ZIP,
  and open `quinns-redstone-fun.mcaddon`. Standalone behavior/resource
  `.mcpack` imports are included. Import both newer packs before testing.

Bedrock's [documented recipe types](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/recipereference/examples/recipedefinitionlist)
do not include custom anvil transformation recipes. The implemented upgrade is
therefore a sneak-use interaction at the anvil rather than a recipe in its UI.

Validation: `node tests/redstone-fun.test.cjs` retains armor/upgrade/speed
checks; `node tests/redstone-fun-v2.test.cjs` checks sword upgrades, unbreakability,
contact-power cleanup/reloads, input changes, 99/100 dust thresholds, stairs,
disconnected networks, entity exclusions, and the large-network guard.
`node tests/redstone-armor-equipment.test.cjs` validates bundled player render
resources, wearable settings, actual inventory-to-equipment transfers, rollback,
and native-equip duplication guards.
`./scripts/package.ps1` builds the imports; GitHub Actions runs all three test suites
before uploading the v2.0.1 artifact. These are API-mock tests, not a Bedrock client.

In-game acceptance checks still required: import both packs, upgrade each item,
verify armor visuals/protection/durability and unbreakable sword attacks, touch
unpowered dust connected to a lamp/repeater/piston, then walk away and remove
armor. Test 99 and 100 connected dust with mobs near both ends, nearby off-wire
mobs, and a player on the wire. Reopen the world to check power-source cleanup.

## Files

```text
QuinnsMinecraftAddon
|-- behavior_packs
|   |-- quinns_enderstorm_bp
|   |   |-- manifest.json
|   |   |-- functions
|   |   |   `-- hello.mcfunction
|   |   `-- scripts
|   |       `-- main.js
|   `-- quinns_security_bp
|       |-- manifest.json
|       |-- blocks
|       |-- items
|       `-- functions
|           |-- hello_security.mcfunction
|           `-- security_kit.mcfunction
|   `-- quinns_cayman_bp
|       |-- manifest.json
|       |-- functions
|       |   |-- cayman_reset_area.mcfunction
|       |   `-- cayman_start.mcfunction
|       `-- scripts
|           `-- main.js
|   `-- quinns_minigun_bp
|       |-- manifest.json
|       |-- entities
|       |-- items
|       |-- functions
|       |   `-- minigun_kit.mcfunction
|       `-- scripts
|           `-- main.js
|-- resource_packs
|   |-- quinns_enderstorm_rp
|   |   |-- manifest.json
|   |   `-- fogs
|   |       `-- battle_sky.json
|   `-- quinns_security_rp
|       |-- manifest.json
|       `-- texts
|           `-- en_US.lang
|   `-- quinns_cayman_rp
|       |-- manifest.json
|       `-- texts
|           `-- en_US.lang
|   `-- quinns_minigun_rp
|       |-- manifest.json
|       |-- animations
|       |-- entity
|       |-- models
|       |-- textures
|       `-- texts
|           `-- en_US.lang
|-- scripts
|   |-- build.ps1
|   |-- install.ps1
|   `-- package.ps1
`-- src
    `-- main.ts
```

Minecraft loads JavaScript from `behavior_packs/quinns_enderstorm_bp/scripts/main.js`.
The red battle sky comes from `resource_packs/quinns_enderstorm_rp/fogs/battle_sky.json`.
The source file in `src/main.ts` is intentionally written as TypeScript-flavored
JavaScript so the beginner build step can copy it directly without installing npm
packages. Later, this project can be upgraded to a full TypeScript compiler setup.

## Build

```powershell
.\scripts\build.ps1
```

## Pack For Sharing (Web/iPad Friendly)

```powershell
.\scripts\package.ps1
```

This creates:

- `dist/quinns-enderstorm.mcaddon`
- `dist/quinns-enderstorm-bp.mcpack`
- `dist/quinns-enderstorm-rp.mcpack`
- `dist/quinns-security-addon.mcaddon`
- `dist/quinns-security-addon-bp.mcpack`
- `dist/quinns-security-addon-rp.mcpack`
- `dist/quinns-cayman-islands.mcaddon`
- `dist/quinns-cayman-islands-bp.mcpack`
- `dist/quinns-cayman-islands-rp.mcpack`
- `dist/quinns-minigun.mcaddon`
- `dist/quinns-minigun-bp.mcpack`
- `dist/quinns-minigun-rp.mcpack`
- `dist/quinns-craftable-gear.mcaddon`
- `dist/quinns-craftable-gear-bp.mcpack`
- `dist/quinns-craftable-gear-rp.mcpack`
- `dist/a-super-frenzy-miner-3000.mcaddon`
- `dist/a-super-frenzy-miner-3000-bp.mcpack`
- `dist/a-super-frenzy-miner-3000-rp.mcpack`
- `dist/super-duper-autominer3000.mcaddon`
- `dist/super-duper-autominer3000-bp.mcpack`
- `dist/super-duper-autominer3000-rp.mcpack`
- `dist/quinns-redstone-fun.mcaddon`
- `dist/quinns-redstone-fun-bp.mcpack`
- `dist/quinns-redstone-fun-rp.mcpack`

> Note: do not commit packaged binaries to pull requests if your PR workflow
> rejects binary files. This repo ignores `dist/*.mcaddon` and publishes the
> package as a GitHub Actions artifact instead.

### Get the package without running PowerShell (web/iPad)

1. Open the **Actions** tab in GitHub.
2. Run **Package Minecraft Add-on** (or open any recent run on your branch/PR).
3. Download the **quinns-craftable-gear-addon** artifact for the Craftable Gear add-on, or download one of the other add-on artifacts.
4. Extract the downloaded GitHub artifact ZIP.
5. Open the matching `.mcaddon` file from the extracted folder in Minecraft.
6. If the combined file does not install both packs, open
   the matching `-bp.mcpack` and `-rp.mcpack` files separately.

## Install For Local Testing

```powershell
.\scripts\install.ps1
```

The installer looks for the usual Minecraft Bedrock Windows folders. If Minecraft
uses a custom location, pass it explicitly:

```powershell
.\scripts\install.ps1 -MinecraftComMojangPath "C:\Path\To\com.mojang"
```

## Test In Minecraft

1. Open Minecraft Bedrock.
2. Create or edit a test world.
3. Enable cheats for the world.
4. Activate `Quinn's Enderstorm Resources` under Resource Packs.
5. Activate `Quinn's Enderstorm` under Behavior Packs.
6. Enter the world.
7. You should see Quinn's treasure hunt messages and action bar clues.
8. Reach the altar or run `/function summon_enderstorm` to start the boss.
9. The arena will flatten into bedrock and the sky will turn dark red for the fight.
10. Defeat Quinn's Enderstorm to earn the Stormbreaker pickaxe.
11. Run `/function reset_hunt` to reset the boss, battle sky, and reward tags for another test.

For Quinn's Security Add-On, activate `Quinn's Security Add-On Resources`
under Resource Packs and `Quinn's Security Add-On` under Behavior Packs, then
run `/function security_kit`.

For Quinn's Cayman Islands Add-On, activate `Quinn's Cayman Islands Resources`
under Resource Packs and `Quinn's Cayman Islands Add-On` under Behavior Packs.
When you enter the world, the script moves you into a hotel room, gives you a
tamed dog, builds the Cayman resort area, and keeps the animals and workers
populated near spawn.

For Quinn's Minigun Add-On, activate `Quinn's Minigun Add-On Resources` under
Resource Packs and `Quinn's Minigun Add-On` under Behavior Packs. Run
`/function minigun_kit`, hold the Minigun's use button, and use it on a block to
place the automatic turret.

### Updating Quinn's Security Add-On

The current security pack version is `1.2.0`. Before importing an older build
again, remove both `Quinn's Security Add-On` and
`Quinn's Security Add-On Resources` from Minecraft storage. Minecraft uses the
manifest UUID and version to decide whether an imported pack replaces the
installed copy.

The generated `.mcaddon` contains the behavior and resource pack folders at its
top level. The GitHub artifact also includes standalone behavior and resource
`.mcpack` files for Bedrock clients that do not import both packs from the
combined `.mcaddon`.

If the pack does not load, enable the Content Log in `Settings > Creator`.
