import { system, world } from "@minecraft/server";
import "./auto_miner.js";

const BIG_IRON_PICKAXE_ID = "supermine_3000:big_iron_pickaxe";
const OBSIDIAN_SPEAR_ID = "supermine_3000:obsidian_spear";
const MOB_MIMIC_ID = "supermine_3000:mob_mimic";
const IRON_PICKAXE_TAGS = ["stone", "metal", "iron_pick_diggable"];
const NEGATIVE_EFFECTS = [
  ["slowness", 4],
  ["mining_fatigue", 4],
  ["nausea", 0],
  ["blindness", 0],
  ["hunger", 4],
  ["weakness", 4],
  ["poison", 4],
  ["wither", 4],
  ["levitation", 0],
  ["darkness", 0],
];
const DIMENSION_IDS = ["overworld", "nether", "the_end"];
const bossAttackIndices = new Map();
const warnedEffectFailures = new Set();
const warnedBossFailures = new Set();
const lungeReadyAt = new Map();
const LUNGE_COOLDOWN_TICKS = 40;
const LUNGE_HORIZONTAL_IMPULSE = 2.8;
const LUNGE_VERTICAL_IMPULSE = 1.1;

function lungePlayer(player) {
  const now = system.currentTick;
  if ((lungeReadyAt.get(player.id) ?? 0) > now) {
    return;
  }

  const view = player.getViewDirection();
  const horizontalLength = Math.sqrt(view.x ** 2 + view.z ** 2);
  if (horizontalLength === 0) {
    return;
  }

  player.applyImpulse({
    x: view.x / horizontalLength * LUNGE_HORIZONTAL_IMPULSE,
    y: LUNGE_VERTICAL_IMPULSE,
    z: view.z / horizontalLength * LUNGE_HORIZONTAL_IMPULSE,
  });
  lungeReadyAt.set(player.id, now + LUNGE_COOLDOWN_TICKS);
}

function getPlaneAxes(viewDirection) {
  const absolute = {
    x: Math.abs(viewDirection.x),
    y: Math.abs(viewDirection.y),
    z: Math.abs(viewDirection.z),
  };

  if (absolute.y >= absolute.x && absolute.y >= absolute.z) {
    return ["x", "z"];
  }
  if (absolute.x >= absolute.z) {
    return ["y", "z"];
  }
  return ["x", "y"];
}

function isIronPickaxeMineable(block) {
  return IRON_PICKAXE_TAGS.some(tag => block.hasTag(tag));
}

function commandPosition(location) {
  return `${location.x} ${location.y} ${location.z}`;
}

function mineArea(player, center, planeAxes, selectedSlot) {
  const inventory = player.getComponent("minecraft:inventory")?.container;
  const tool = inventory?.getItem(selectedSlot);
  if (tool?.typeId !== BIG_IRON_PICKAXE_ID) {
    return;
  }

  let mined = 0;
  for (let first = -4; first <= 4; first++) {
    for (let second = -4; second <= 4; second++) {
      if (first === 0 && second === 0) {
        continue;
      }

      const location = { ...center };
      location[planeAxes[0]] += first;
      location[planeAxes[1]] += second;

      const block = player.dimension.getBlock(location);
      if (
        !block ||
        block.isAir ||
        !isIronPickaxeMineable(block) ||
        block.getComponent("minecraft:inventory")
      ) {
        continue;
      }

      const target = commandPosition(location);
      const spawn = commandPosition({
        x: location.x + 0.5,
        y: location.y + 0.5,
        z: location.z + 0.5,
      });
      player.runCommand(`loot spawn ${spawn} mine ${target} mainhand`);
      block.setType("minecraft:air");
      mined++;
    }
  }

  if (mined > 0) {
    player.sendMessage(`Big Iron Pickaxe mined ${mined} extra block${mined === 1 ? "" : "s"}.`);
  }
}

world.afterEvents.playerBreakBlock.subscribe(event => {
  if (event.itemStackBeforeBreak?.typeId !== BIG_IRON_PICKAXE_ID) {
    return;
  }

  const center = {
    x: event.block.location.x,
    y: event.block.location.y,
    z: event.block.location.z,
  };
  const planeAxes = getPlaneAxes(event.player.getViewDirection());
  const selectedSlot = event.player.selectedSlotIndex;

  system.run(() => {
    try {
      mineArea(event.player, center, planeAxes, selectedSlot);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[A-Super Frenzy Miner 3000] Big Iron Pickaxe area mining stopped: ${message}`);
      event.player.sendMessage("Big Iron Pickaxe area mining stopped before all blocks were cleared. Check the content log.");
    }
  });
});

world.afterEvents.entityHitEntity.subscribe(event => {
  const attacker = event.damagingEntity;
  const target = event.hitEntity;
  if (attacker.typeId !== "minecraft:player") {
    return;
  }

  const inventory = attacker.getComponent("minecraft:inventory")?.container;
  if (inventory?.getItem(attacker.selectedSlotIndex)?.typeId !== OBSIDIAN_SPEAR_ID) {
    return;
  }
  if (!target.getComponent("minecraft:health")) {
    return;
  }

  try {
    target.applyDamage(1000);
    lungePlayer(attacker);
  } catch (error) {
    console.warn(`[A-Super Frenzy Miner 3000] Obsidian Spear hit failed: ${error}`);
    attacker.sendMessage("The Obsidian Spear hit effect failed. Check the content log.");
  }

  if (target.typeId === "minecraft:player") {
    return;
  }

  for (const [effect, amplifier] of NEGATIVE_EFFECTS) {
    try {
      target.addEffect(effect, 600, { amplifier, showParticles: true });
    } catch (error) {
      if (!warnedEffectFailures.has(effect)) {
        console.warn(`[A-Super Frenzy Miner 3000] Could not apply ${effect} to ${target.typeId}: ${error}`);
        warnedEffectFailures.add(effect);
      }
    }
  }
});

world.afterEvents.itemUse.subscribe(event => {
  const player = event.source;
  if (
    event.itemStack?.typeId !== OBSIDIAN_SPEAR_ID ||
    player.typeId !== "minecraft:player"
  ) {
    return;
  }

  try {
    lungePlayer(player);
  } catch (error) {
    console.warn(`[A-Super Frenzy Miner 3000] Obsidian Spear lunge failed: ${error}`);
    player.sendMessage("The Obsidian Spear lunge failed. Check the content log.");
  }
});

function distanceSquared(from, to) {
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  const dz = from.z - to.z;
  return dx * dx + dy * dy + dz * dz;
}

function nearestBossTarget(boss) {
  let nearest;
  let nearestDistance = 32 * 32;

  for (const player of world.getAllPlayers()) {
    if (player.dimension.id !== boss.dimension.id) {
      continue;
    }

    const distance = distanceSquared(boss.location, player.location);
    if (distance < nearestDistance) {
      nearest = player;
      nearestDistance = distance;
    }
  }

  return nearest;
}

function shootBossProjectile(boss, target, typeId, speed) {
  const origin = {
    x: boss.location.x,
    y: boss.location.y + 2.2,
    z: boss.location.z,
  };
  const targetPoint = {
    x: target.location.x,
    y: target.location.y + 1,
    z: target.location.z,
  };
  const delta = {
    x: targetPoint.x - origin.x,
    y: targetPoint.y - origin.y,
    z: targetPoint.z - origin.z,
  };
  const length = Math.sqrt(delta.x ** 2 + delta.y ** 2 + delta.z ** 2) || 1;
  const projectile = boss.dimension.spawnEntity(typeId, origin);
  const component = projectile.getComponent("minecraft:projectile");
  if (!component) {
    throw new Error(`${typeId} does not expose a projectile component.`);
  }

  component.owner = boss;
  component.shoot({
    x: delta.x / length * speed,
    y: delta.y / length * speed,
    z: delta.z / length * speed,
  });
}

function performBossAttack(boss, target, attackIndex) {
  const distance = distanceSquared(boss.location, target.location);
  switch (attackIndex) {
    case 0:
      boss.nameTag = "Mob Mimic - Zombie Slam";
      if (distance <= 5 * 5) target.applyDamage(24);
      break;
    case 1:
      boss.nameTag = "Mob Mimic - Skeleton Volley";
      shootBossProjectile(boss, target, "minecraft:arrow", 2.4);
      break;
    case 2:
      boss.nameTag = "Mob Mimic - Creeper Blast";
      boss.dimension.createExplosion(target.location, 4, {
        breaksBlocks: false,
        causesFire: false,
        source: boss,
      });
      break;
    case 3: {
      boss.nameTag = "Mob Mimic - Enderman Warp";
      const angle = Math.atan2(
        target.location.z - boss.location.z,
        target.location.x - boss.location.x,
      ) + Math.PI;
      boss.teleport({
        x: target.location.x + Math.cos(angle) * 3,
        y: target.location.y,
        z: target.location.z + Math.sin(angle) * 3,
      });
      if (distance <= 7 * 7) target.applyDamage(18);
      break;
    }
    case 4:
      boss.nameTag = "Mob Mimic - Blaze Fireball";
      shootBossProjectile(boss, target, "minecraft:small_fireball", 1.4);
      break;
    default:
      boss.nameTag = "Mob Mimic - Warden Sonic Boom";
      if (distance <= 24 * 24) target.applyDamage(35);
      break;
  }
}

system.runInterval(() => {
  const activeBossIds = new Set();

  for (const dimensionId of DIMENSION_IDS) {
    const dimension = world.getDimension(dimensionId);
    for (const boss of dimension.getEntities({ type: MOB_MIMIC_ID })) {
      activeBossIds.add(boss.id);
      const target = nearestBossTarget(boss);
      if (!target) {
        continue;
      }

      const attackIndex = bossAttackIndices.get(boss.id) ?? 0;
      try {
        performBossAttack(boss, target, attackIndex);
        bossAttackIndices.set(boss.id, (attackIndex + 1) % 6);
        warnedBossFailures.delete(boss.id);
      } catch (error) {
        if (!warnedBossFailures.has(boss.id)) {
          console.warn(`[A-Super Frenzy Miner 3000] Mob Mimic ${boss.id} attack failed: ${error}`);
          warnedBossFailures.add(boss.id);
        }
      }
    }
  }

  for (const bossId of bossAttackIndices.keys()) {
    if (!activeBossIds.has(bossId)) {
      bossAttackIndices.delete(bossId);
      warnedBossFailures.delete(bossId);
    }
  }
}, 40);
