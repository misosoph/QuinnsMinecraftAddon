const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const behaviorPack = "behavior_packs/supermine_3000_bp";
const resourcePack = "resource_packs/supermine_3000_rp";
const bossId = "supermine_3000:mob_mimic";
const boss = JSON.parse(fs.readFileSync(`${behaviorPack}/entities/mob_mimic.json`))["minecraft:entity"];
const clientEntity = JSON.parse(fs.readFileSync(`${resourcePack}/entity/mob_mimic.entity.json`))["minecraft:client_entity"];
const geometry = JSON.parse(fs.readFileSync(`${resourcePack}/models/entity/mob_mimic.geo.json`))["minecraft:geometry"][0];
const controllers = JSON.parse(fs.readFileSync(`${resourcePack}/render_controllers/mob_mimic.render_controllers.json`)).render_controllers;
const behaviorManifest = JSON.parse(fs.readFileSync(`${behaviorPack}/manifest.json`));
const resourceManifest = JSON.parse(fs.readFileSync(`${resourcePack}/manifest.json`));
const summonFunction = fs.readFileSync(`${behaviorPack}/functions/summon_mob_mimic.mcfunction`, "utf8");
const mimicTexture = fs.readFileSync(`${resourcePack}/textures/entity/supermine_mob_mimic.png`);

assert.equal(boss.description.identifier, bossId);
assert.equal(boss.components["minecraft:health"].value, 100000);
assert.equal(boss.components["minecraft:health"].max, 100000);
assert.equal(clientEntity.description.identifier, bossId);
assert.equal(clientEntity.description.geometry.default, geometry.description.identifier);
const renderControllerId = clientEntity.description.render_controllers[0];
assert.ok(controllers[renderControllerId], "Mob Mimic uses a defined render controller");
assert.equal(controllers[renderControllerId].geometry, "Geometry.default");
assert.equal(controllers[renderControllerId].textures[0], "Texture.default");
assert.equal(mimicTexture.toString("hex", 0, 8), "89504e470d0a1a0a");
assert.equal(mimicTexture.readUInt32BE(16), geometry.description.texture_width);
assert.equal(mimicTexture.readUInt32BE(20), geometry.description.texture_height);
assert.ok(geometry.description.visible_bounds_width >= 8, "visible bounds include the wide composite model");
const boneNames = new Set(geometry.bones.map(bone => bone.name));
for (const part of ["creeper_head", "skeleton_head", "zombie_head", "wither_head", "warden_horn_left", "blaze_rod_left_front"]) {
  assert.ok(boneNames.has(part), `composite includes ${part}`);
}
assert.equal([...boneNames].filter(name => name.startsWith("spider_leg_")).length, 6);
assert.ok(summonFunction.includes(`summon ${bossId}`));
assert.deepEqual(behaviorManifest.dependencies.find(dep => dep.uuid).version, resourceManifest.header.version);

const callbacks = { hit: [], use: [] };
const intervals = [];
const effects = [];
const playerDamage = [];
const targetDamage = [];
const lunges = [];
const spawnedProjectiles = [];
const explosions = [];
let teleportCount = 0;
const player = {
  id: "player",
  typeId: "minecraft:player",
  dimension: { id: "overworld" },
  location: { x: 2, y: 0, z: 0 },
  selectedSlotIndex: 0,
  getViewDirection: () => ({ x: 0, y: 0, z: 1 }),
  getComponent(type) {
    if (type === "minecraft:inventory") {
      return { container: { getItem: () => ({ typeId: "supermine_3000:obsidian_spear" }) } };
    }
    return type === "minecraft:health" ? {} : undefined;
  },
  addEffect(effect, duration, options) { effects.push({ effect, duration, amplifier: options.amplifier }); },
  applyDamage(amount) { playerDamage.push(amount); },
  applyImpulse(impulse) { lunges.push(impulse); },
  sendMessage() {},
};
const target = {
  typeId: "minecraft:zombie",
  getComponent: type => type === "minecraft:health" ? {} : undefined,
  applyDamage(amount) { targetDamage.push(amount); },
  addEffect(effect, duration, options) { effects.push({ effect, duration, amplifier: options.amplifier }); },
};
const bossEntity = {
  id: "boss-1",
  typeId: bossId,
  dimension: undefined,
  location: { x: 0, y: 0, z: 0 },
  getComponent: () => undefined,
  teleport(location) { this.location = location; teleportCount++; },
};
const dimension = {
  id: "overworld",
  getEntities: query => query.type === bossId ? [bossEntity] : [],
  spawnEntity(typeId) {
    const projectile = {
      typeId,
      getComponent: componentId => componentId === "minecraft:projectile" ? {
        set owner(value) { this._owner = value; },
        shoot(velocity) { this.velocity = velocity; },
      } : undefined,
    };
    spawnedProjectiles.push(projectile);
    return projectile;
  },
  createExplosion(location, radius, options) {
    explosions.push({ location, radius, options });
  },
};
bossEntity.dimension = dimension;

const context = vm.createContext({
  console: { warn() {} },
  system: {
    currentTick: 1,
    run(callback) { callback(); },
    runInterval(callback, ticks) { intervals.push({ callback, ticks }); },
  },
  world: {
    afterEvents: {
      playerBreakBlock: { subscribe() {} },
      entityHitEntity: { subscribe(callback) { callbacks.hit.push(callback); } },
      itemUse: { subscribe(callback) { callbacks.use.push(callback); } },
    },
    getAllPlayers: () => [player],
    getDimension: id => id === "overworld" ? dimension : { getEntities: () => [] },
  },
});
const source = fs.readFileSync(`${behaviorPack}/scripts/main.js`, "utf8").replace(/^import .*;\r?\n/gm, "");
vm.runInContext(source, context);

for (const callback of callbacks.hit) callback({ damagingEntity: player, hitEntity: target });
assert.deepEqual(targetDamage, [1000], "spear hit directly applies 1,000 damage");
assert.equal(effects.length, 10, "spear applies all ten harmful status effects to a mob");
assert.ok(effects.every(effect => effect.duration === 600));
assert.equal(lunges.length, 1, "hitting with the spear triggers the lunge");

for (const callback of callbacks.hit) callback({ damagingEntity: player, hitEntity: player });
assert.equal(effects.length, 10, "spear effects do not apply to players");
assert.deepEqual(playerDamage, [1000], "spear damage applies to players as well");
assert.equal(lunges.length, 1, "hit-triggered lunge observes the shared cooldown");

for (const callback of callbacks.use) callback({ source: player, itemStack: { typeId: "minecraft:stick" } });
assert.equal(lunges.length, 1, "other items do not activate the spear lunge");
context.system.currentTick = 41;
for (const callback of callbacks.use) callback({
  source: player,
  itemStack: { typeId: "supermine_3000:obsidian_spear" },
});
assert.equal(lunges.length, 2, "using the Obsidian Spear launches the player");
assert.equal(Math.hypot(lunges[1].x, lunges[1].z), 2.8, "forward lunge has a bounded horizontal impulse");
assert.equal(lunges[1].y, 1.1, "lunge has a bounded upward boost");
for (const callback of callbacks.use) callback({
  source: player,
  itemStack: { typeId: "supermine_3000:obsidian_spear" },
});
assert.equal(lunges.length, 2, "lunge cooldown prevents repeated launch impulses");
context.system.currentTick = 81;
for (const callback of callbacks.use) callback({
  source: player,
  itemStack: { typeId: "supermine_3000:obsidian_spear" },
});
assert.equal(lunges.length, 3, "lunge becomes available after its cooldown");

const attackInterval = intervals.find(interval => interval.ticks === 40);
assert.ok(attackInterval, "boss attack cycle runs every two seconds");
for (let attack = 0; attack < 6; attack++) attackInterval.callback();
assert.ok(playerDamage.includes(24), "boss performs its melee attack");
assert.ok(spawnedProjectiles.some(projectile => projectile.typeId === "minecraft:arrow"), "boss fires skeleton arrows");
assert.ok(explosions.some(explosion => explosion.radius === 4 && !explosion.options.breaksBlocks), "boss uses a terrain-safe creeper blast");
assert.equal(teleportCount, 1, "boss performs an enderman-style warp");
assert.ok(spawnedProjectiles.some(projectile => projectile.typeId === "minecraft:small_fireball"), "boss fires blaze fireballs");
assert.ok(playerDamage.includes(35), "boss performs a warden-style sonic attack");

console.log("PASS: harmful spear effects, 100,000-HP Mob Mimic, and six hostile-mob attacks");
