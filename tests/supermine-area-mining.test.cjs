const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const behaviorPack = "behavior_packs/supermine_3000_bp";
const resourcePack = "resource_packs/supermine_3000_rp";
const pickaxeId = "supermine_3000:big_iron_pickaxe";
const recipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/big_iron_pickaxe.json`))["minecraft:recipe_shapeless"];
const item = JSON.parse(fs.readFileSync(`${behaviorPack}/items/big_iron_pickaxe.json`))["minecraft:item"];
const components = item.components;
const behaviorManifest = JSON.parse(fs.readFileSync(`${behaviorPack}/manifest.json`));
const resourceManifest = JSON.parse(fs.readFileSync(`${resourcePack}/manifest.json`));
const atlas = JSON.parse(fs.readFileSync(`${resourcePack}/textures/item_texture.json`));

assert.equal(recipe.result.item, pickaxeId);
assert.equal(recipe.ingredients.length, 3);
assert.ok(recipe.ingredients.every(ingredient => ingredient.item === "minecraft:iron_pickaxe"));
assert.ok(components["minecraft:tags"].tags.includes("minecraft:is_pickaxe"));
assert.ok(fs.existsSync(`${resourcePack}/${atlas.texture_data.supermine_3000_big_iron_pickaxe.textures}.png`));
assert.ok(behaviorManifest.modules.some(module => module.type === "script"));
assert.ok(behaviorManifest.dependencies.some(dependency => dependency.module_name === "@minecraft/server"));
assert.deepEqual(behaviorManifest.dependencies.find(dependency => dependency.uuid).version, resourceManifest.header.version);

function setup(blocks) {
  const callbacks = [];
  const jobs = [];
  const commands = [];
  const messages = [];
  const inventory = {
    size: 9,
    getItem: slot => slot === 2 ? { typeId: pickaxeId } : undefined,
  };
  const dimension = {
    getBlock(location) {
      const key = `${location.x},${location.y},${location.z}`;
      const data = blocks.get(key) ?? { typeId: "minecraft:air", tags: [] };
      return {
        location: { ...location },
        get typeId() { return data.typeId; },
        get isAir() { return data.typeId === "minecraft:air"; },
        hasTag(tag) { return data.tags.includes(tag); },
        getComponent(id) {
          return id === "minecraft:inventory" && data.container ? {} : undefined;
        },
        setType(typeId) { data.typeId = typeId; },
      };
    },
  };
  const player = {
    dimension,
    selectedSlotIndex: 2,
    getComponent: id => id === "minecraft:inventory" ? { container: inventory } : undefined,
    getViewDirection: () => ({ x: 0, y: 0, z: 1 }),
    runCommand(command) { commands.push(command); return { successCount: 1 }; },
    sendMessage(message) { messages.push(message); },
  };
  const context = vm.createContext({
    console: { warn() {} },
    system: { run: callback => jobs.push(callback), runInterval() {} },
    world: {
      afterEvents: {
        playerBreakBlock: {
          subscribe: callback => callbacks.push(callback),
        },
        entityHitEntity: {
          subscribe() {},
        },
        itemUse: {
          subscribe() {},
        },
      },
    },
  });
  const source = fs.readFileSync(`${behaviorPack}/scripts/main.js`, "utf8").replace(/^import .*;\r?\n/gm, "");
  vm.runInContext(source, context);

  return {
    blocks, callbacks, commands, dimension, jobs, messages, player,
    breakBlock(itemStackBeforeBreak, location = { x: 0, y: 64, z: 10 }) {
      for (const callback of callbacks) callback({
        block: { location },
        itemStackBeforeBreak: { typeId: itemStackBeforeBreak },
        player,
      });
    },
    flush() { while (jobs.length) jobs.shift()(); },
  };
}

function key(x, y, z) {
  return `${x},${y},${z}`;
}

{
  const blocks = new Map();
  for (let x = -4; x <= 4; x++) {
    for (let y = 60; y <= 68; y++) {
      if (x === 0 && y === 64) continue;
      blocks.set(key(x, y, 10), { typeId: "minecraft:stone", tags: ["stone"] });
    }
  }
  blocks.set(key(4, 68, 10), { typeId: "minecraft:dirt", tags: [] });
  blocks.set(key(-4, 60, 10), { typeId: "minecraft:chest", tags: ["stone"], container: true });

  const state = setup(blocks);
  state.breakBlock(pickaxeId);
  assert.equal(state.jobs.length, 1, "area mining is deferred out of the after-event callback");
  state.flush();
  assert.equal(state.commands.length, 78, "all and only iron-pickaxe-mineable blocks produce normal loot");
  assert.ok(state.commands.every(command => command.startsWith("loot spawn ") && command.endsWith(" mainhand")));
  assert.equal(blocks.get(key(4, 68, 10)).typeId, "minecraft:dirt", "non-pickaxe blocks remain");
  assert.equal(blocks.get(key(-4, 60, 10)).typeId, "minecraft:chest", "containers remain untouched");
  assert.ok(state.messages.some(message => /78 extra blocks/.test(message)));
}

{
  const blocks = new Map([[key(0, 64, 11), { typeId: "minecraft:stone", tags: ["stone"] }]]);
  const state = setup(blocks);
  state.breakBlock("minecraft:diamond_pickaxe");
  assert.equal(state.jobs.length, 0, "ordinary pickaxes do not trigger the area effect");
}

{
  const blocks = new Map();
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      if (x === 0 && z === 0) continue;
      blocks.set(key(x, 64, z), { typeId: "minecraft:stone", tags: ["stone"] });
    }
  }
  const state = setup(blocks);
  state.player.getViewDirection = () => ({ x: 0, y: 1, z: 0 });
  state.breakBlock(pickaxeId, { x: 0, y: 64, z: 0 });
  state.flush();
  assert.equal(state.commands.length, 80, "looking upward mines the horizontal plane");
  assert.equal(blocks.get(key(4, 64, 4)).typeId, "minecraft:air");
}

console.log("PASS: Big Iron Pickaxe shapeless recipe, 9x9 face planes, harvest filtering, containers, and normal loot");
