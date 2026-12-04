const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const behaviorPack = "behavior_packs/auto_miner_3000_bp";
const resourcePack = "resource_packs/auto_miner_3000_rp";
const minerId = "auto_miner_3000:auto_miner";
const integratedBehaviorPack = "behavior_packs/supermine_3000_bp";
const integratedResourcePack = "resource_packs/supermine_3000_rp";
const integratedMinerId = "supermine_3000:auto_miner";
const recipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/auto_miner.json`))["minecraft:recipe_shaped"];
const entity = JSON.parse(fs.readFileSync(`${behaviorPack}/entities/auto_miner.json`))["minecraft:entity"];
const item = JSON.parse(fs.readFileSync(`${behaviorPack}/items/auto_miner.json`))["minecraft:item"];
const behaviorManifest = JSON.parse(fs.readFileSync(`${behaviorPack}/manifest.json`));
const resourceManifest = JSON.parse(fs.readFileSync(`${resourcePack}/manifest.json`));
const clientEntity = JSON.parse(fs.readFileSync(`${resourcePack}/entity/auto_miner.entity.json`))["minecraft:client_entity"];
const geometry = JSON.parse(fs.readFileSync(`${resourcePack}/models/entity/auto_miner.geo.json`))["minecraft:geometry"][0];
const itemAtlas = JSON.parse(fs.readFileSync(`${resourcePack}/textures/item_texture.json`));
const clientDescription = clientEntity.description;

assert.deepEqual(recipe.pattern, [" R ", "IPI", "OOO"]);
assert.equal(recipe.key.R.item, "minecraft:redstone");
assert.equal(recipe.key.P.item, "minecraft:iron_pickaxe");
assert.equal(recipe.key.I.item, "minecraft:iron_block");
assert.equal(recipe.key.O.item, "minecraft:obsidian");
assert.equal(recipe.result.item, minerId);
assert.equal(entity.description.identifier, minerId);
assert.equal(behaviorManifest.header.name, "Super Duper Autominer3000");
assert.equal(resourceManifest.header.name, "Super Duper Autominer3000 Resources");
assert.equal(entity.components["minecraft:inventory"].inventory_size, 30);
assert.equal(item.components["minecraft:entity_placer"].entity, minerId);
assert.equal(item.components["minecraft:display_name"].value, "Super Duper Autominer3000");
assert.ok(fs.existsSync(`${behaviorPack}/${entity.components["minecraft:loot"].table}`));
assert.equal(clientDescription.identifier, minerId);
assert.equal(clientDescription.geometry.default, geometry.description.identifier);
assert.ok(fs.existsSync(`${resourcePack}/${clientDescription.textures.default}.png`));
const faceNames = ["north", "east", "south", "west", "up", "down"];
for (const cube of geometry.bones.flatMap(bone => bone.cubes)) {
  for (const face of faceNames) {
    const uv = cube.uv[face];
    assert.ok(uv, `${face} face has an explicit texture mapping`);
    assert.ok(uv.uv[0] + uv.uv_size[0] <= geometry.description.texture_width);
    assert.ok(uv.uv[1] + uv.uv_size[1] <= geometry.description.texture_height);
  }
}
assert.equal(
  behaviorManifest.dependencies.find(dependency => dependency.uuid)?.uuid,
  resourceManifest.header.uuid,
);
assert.ok(behaviorManifest.dependencies.some(dependency => dependency.module_name === "@minecraft/server-ui"));
const minerIconPath = `${resourcePack}/${itemAtlas.texture_data.auto_miner_3000.textures}.png`;
assert.ok(fs.existsSync(minerIconPath), "miner icon image exists");
const minerIcon = fs.readFileSync(minerIconPath);
assert.equal(minerIcon.toString("hex", 0, 8), "89504e470d0a1a0a", "miner icon is a PNG image");
assert.ok(minerIcon.readUInt32BE(16) >= 32 && minerIcon.readUInt32BE(20) >= 32, "miner icon is detailed enough to read clearly in inventory");
assert.ok(minerIcon.length > 500, "miner icon contains a detailed illustration");

class ItemStack {
  constructor(typeId, amount = 1) {
    this.typeId = typeId;
    this.amount = amount;
    this.maxAmount = 64;
  }
  clone() { return new ItemStack(this.typeId, this.amount); }
}

class Container {
  constructor(size = 30) {
    this.size = size;
    this.slots = Array(size);
  }
  getItem(slot) { return this.slots[slot]; }
  setItem(slot, item) { this.slots[slot] = item; }
  addItem(item) {
    let remaining = item.amount;
    for (let slot = 0; slot < this.size && remaining > 0; slot++) {
      const current = this.slots[slot];
      if (current?.typeId === item.typeId && current.amount < current.maxAmount) {
        const moved = Math.min(remaining, current.maxAmount - current.amount);
        current.amount += moved;
        remaining -= moved;
      }
    }
    for (let slot = 0; slot < this.size && remaining > 0; slot++) {
      if (!this.slots[slot]) {
        const moved = Math.min(remaining, item.maxAmount);
        this.slots[slot] = new ItemStack(item.typeId, moved);
        remaining -= moved;
      }
    }
    return remaining ? new ItemStack(item.typeId, remaining) : undefined;
  }
}

function setup(initialBlocks = {}, scriptPath = `${behaviorPack}/scripts/main.js`, activeMinerId = minerId) {
  const blocks = new Map(Object.entries(initialBlocks));
  const minerInventory = new Container(30);
  const playerInventory = new Container(36);
  const ui = { fields: [], slotOptions: [], formValues: ["", 0], canceled: false };
  const miner = {
    id: "miner-1",
    typeId: activeMinerId,
    isValid: true,
    location: { x: 0.5, y: 1, z: 0.5 },
    dimension: undefined,
    getViewDirection: () => ({ x: 0, y: 0, z: 1 }),
    getRotation: () => ({ x: 0, y: 0 }),
    setRotation(rotation) { this.rotation = rotation; },
    getComponent: id => id === "minecraft:inventory" ? { container: minerInventory } : undefined,
    teleport(location) { this.location = location; },
  };
  const dimension = {
    getEntities: () => [miner],
    getBlock(location) {
      const key = `${location.x},${location.y},${location.z}`;
      return {
        get typeId() { return blocks.get(key) ?? "minecraft:air"; },
        get isAir() { return !blocks.has(key) || blocks.get(key) === "minecraft:air"; },
        getComponent: () => undefined,
        setType(typeId) { blocks.set(key, typeId); },
      };
    },
  };
  miner.dimension = dimension;
  const player = {
    isValid: true,
    messages: [],
    getComponent: id => id === "minecraft:inventory" ? { container: playerInventory } : undefined,
    sendMessage(message) { this.messages.push(message); },
  };
  const callbacks = [];
  let interval;
  const context = vm.createContext({
    ModalFormData: class {
      constructor() { this.fields = []; }
      title() { return this; }
      textField(label, placeholder, defaultValue) {
        this.fields.push({ type: "text", label, placeholder, defaultValue });
        return this;
      }
      dropdown(label, options, defaultValueIndex) {
        this.fields.push({ type: "dropdown", label, options, defaultValueIndex });
        return this;
      }
      async show() {
        ui.fields = this.fields;
        ui.slotOptions = this.fields.find(field => field.type === "dropdown").options;
        return { canceled: ui.canceled, formValues: ui.formValues };
      }
    },
    ItemStack,
    console: { warn() {} },
    system: { runInterval(callback) { interval = callback; } },
    world: {
      afterEvents: {
        playerInteractWithEntity: {
          subscribe(callback) { callbacks.push(callback); },
        },
      },
      getDimension: id => id === "overworld" ? dimension : { getEntities: () => [] },
    },
  });
  const script = fs.readFileSync(scriptPath, "utf8").replace(/^import .*;\r?\n/gm, "");
  vm.runInContext(script, context);

  return {
    blocks, dimension, miner, minerInventory, player, playerInventory, ui,
    interact: async () => {
      for (const callback of callbacks) callback({ player, target: miner });
      await new Promise(resolve => setImmediate(resolve));
    },
    tick: () => interval(),
  };
}

function verifyMiningAndMovement() {
  const state = setup({
    "0,1,1": "minecraft:coal_ore",
    "-1,1,1": "minecraft:dirt",
    "1,1,1": "minecraft:stone",
  });
  state.tick();
  assert.equal(state.miner.location.z, 1.5, "miner advances one block after clearing its tunnel section");
  assert.equal(state.blocks.get("0,1,1"), "minecraft:air");
  assert.equal(state.blocks.get("-1,1,1"), "minecraft:air");
  assert.equal(state.blocks.get("1,1,1"), "minecraft:air");
  assert.equal(state.minerInventory.getItem(0).typeId, "minecraft:coal");
  assert.equal(state.minerInventory.getItem(0).amount, 1);
}

async function verifyInventoryTransfer() {
  const state = setup({ "0,1,1": "minecraft:coal_ore" });
  state.tick();
  state.ui.formValues = ["", 1];
  await state.interact();
  assert.equal(state.ui.fields[0].type, "text", "destination chat box appears before inventory selection");
  assert.match(state.ui.fields[0].label, /x y z/);
  assert.equal(state.ui.slotOptions.length, 31, "form includes keep-inventory plus all 30 slots");
  assert.equal(state.playerInventory.getItem(0).typeId, "minecraft:coal");
  assert.equal(state.minerInventory.getItem(0), undefined);
}

async function submitCommand(state, command) {
  state.ui.formValues = [command, 0];
  await state.interact();
}

async function verifyNavigationCommands() {
  const coordinates = setup();
  await submitCommand(coordinates, "3 1 0");
  coordinates.tick();
  assert.equal(coordinates.miner.location.x, 1.5, "coordinates steer the miner toward the destination");
  coordinates.tick();
  coordinates.tick();
  assert.equal(coordinates.miner.location.x, 3.5, "miner stops at the requested block coordinates");
  coordinates.tick();
  assert.equal(coordinates.miner.location.x, 3.5, "reaching a destination does not resume automatic forward mining");

  const direction = setup();
  await submitCommand(direction, "west");
  direction.tick();
  assert.equal(direction.miner.location.x, -0.5, "compass direction steers continuously");
  await submitCommand(direction, "stop");
  direction.tick();
  assert.equal(direction.miner.location.x, -0.5, "stop command holds miner position");

  const invalid = setup();
  await submitCommand(invalid, "somewhere far away");
  invalid.tick();
  assert.equal(invalid.miner.location.z, 1.5, "invalid text leaves the existing automatic route unchanged");
  assert.ok(invalid.player.messages.some(message => /Enter x y z/.test(message)));

  const vertical = setup({ "0,2,0": "minecraft:stone" });
  await submitCommand(vertical, "0 3 0");
  vertical.tick();
  assert.equal(vertical.miner.location.y, 2, "y coordinates steer vertically");
  assert.equal(vertical.blocks.get("0,2,0"), "minecraft:air", "vertical routes clear a 3x3 cross-section");
}

async function verifyIntegratedMiner() {
  const item = JSON.parse(fs.readFileSync(`${integratedBehaviorPack}/items/auto_miner.json`))["minecraft:item"];
  const entity = JSON.parse(fs.readFileSync(`${integratedBehaviorPack}/entities/auto_miner.json`))["minecraft:entity"];
  const recipe = JSON.parse(fs.readFileSync(`${integratedBehaviorPack}/recipes/auto_miner.json`))["minecraft:recipe_shaped"];
  const client = JSON.parse(fs.readFileSync(`${integratedResourcePack}/entity/auto_miner.entity.json`))["minecraft:client_entity"];
  const resourceManifest = JSON.parse(fs.readFileSync(`${integratedResourcePack}/manifest.json`));
  const integratedManifest = JSON.parse(fs.readFileSync(`${integratedBehaviorPack}/manifest.json`));
  const integratedAtlas = JSON.parse(fs.readFileSync(`${integratedResourcePack}/textures/item_texture.json`));
  const integratedMain = fs.readFileSync(`${integratedBehaviorPack}/scripts/main.js`, "utf8");
  const integratedGeometry = JSON.parse(fs.readFileSync(`${integratedResourcePack}/models/entity/auto_miner.geo.json`))["minecraft:geometry"][0];

  assert.equal(item.description.identifier, integratedMinerId);
  assert.equal(item.components["minecraft:entity_placer"].entity, integratedMinerId);
  assert.equal(entity.description.identifier, integratedMinerId);
  assert.equal(entity.components["minecraft:inventory"].inventory_size, 30);
  assert.equal(recipe.result.item, integratedMinerId);
  assert.equal(client.description.identifier, integratedMinerId);
  assert.equal(client.description.geometry.default, integratedGeometry.description.identifier);
  assert.ok(fs.existsSync(`${integratedResourcePack}/${client.description.textures.default}.png`));
  assert.ok(fs.existsSync(`${integratedResourcePack}/${integratedAtlas.texture_data.supermine_3000_auto_miner.textures}.png`));
  assert.ok(fs.existsSync(`${integratedBehaviorPack}/${entity.components["minecraft:loot"].table}`));
  assert.ok(fs.existsSync(`${integratedBehaviorPack}/functions/auto_miner_3000_kit.mcfunction`));
  assert.ok(integratedMain.includes('import "./auto_miner.js";'), "A-Super Frenzy Miner 3000 loads the integrated miner runtime");
  assert.ok(integratedManifest.dependencies.some(dep => dep.module_name === "@minecraft/server-ui"));
  assert.equal(integratedManifest.dependencies.find(dep => dep.uuid)?.uuid, resourceManifest.header.uuid);

  const state = setup(
    { "0,1,1": "minecraft:coal_ore" },
    `${integratedBehaviorPack}/scripts/auto_miner.js`,
    integratedMinerId,
  );
  state.tick();
  assert.equal(state.miner.location.z, 1.5, "integrated miner advances after clearing a tunnel step");
  assert.equal(state.minerInventory.getItem(0).typeId, "minecraft:coal");
  state.ui.formValues = ["west", 0];
  await state.interact();
  state.tick();
  assert.equal(state.miner.location.x, -0.5, "integrated miner route controls work");
  state.ui.formValues = ["", 1];
  await state.interact();
  assert.equal(state.playerInventory.getItem(0).typeId, "minecraft:coal", "integrated miner inventory transfer works");
}

async function main() {
  verifyMiningAndMovement();
  await verifyInventoryTransfer();
  await verifyNavigationCommands();
  await verifyIntegratedMiner();

  const state = setup({ "0,1,1": "minecraft:coal_ore" });
  for (let slot = 0; slot < 30; slot++) {
    state.minerInventory.setItem(slot, new ItemStack("minecraft:cobblestone", 64));
  }
  state.tick();
  assert.equal(state.blocks.get("0,1,1"), "minecraft:coal_ore", "full inventory preserves the next ore block");
  assert.equal(state.miner.location.z, 0.5, "full inventory pauses forward progress");

  console.log("PASS: Super Duper Autominer3000 recipe, 30-slot command form, ore-only mining, tunnel navigation, and inventory transfer");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
