const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const behaviorPack = "behavior_packs/supermine_3000_bp";
const resourcePack = "resource_packs/supermine_3000_rp";
const item = JSON.parse(fs.readFileSync(`${behaviorPack}/items/super_pickaxe.json`))["minecraft:item"];
const components = item.components;
const recipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/super_pickaxe.json`))["minecraft:recipe_shaped"];
const kit = fs.readFileSync(`${behaviorPack}/functions/supermine_3000_kit.mcfunction`, "utf8");
const behaviorManifest = JSON.parse(fs.readFileSync(`${behaviorPack}/manifest.json`));
const resourceManifest = JSON.parse(fs.readFileSync(`${resourcePack}/manifest.json`));
const atlas = JSON.parse(fs.readFileSync(`${resourcePack}/textures/item_texture.json`));
const bigIronItem = JSON.parse(fs.readFileSync(`${behaviorPack}/items/big_iron_pickaxe.json`))["minecraft:item"];
const spear = JSON.parse(fs.readFileSync(`${behaviorPack}/items/obsidian_spear.json`))["minecraft:item"];
const spearRecipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/obsidian_spear.json`))["minecraft:recipe_shaped"];
const spearAttachable = JSON.parse(fs.readFileSync(`${resourcePack}/attachables/obsidian_spear.attachable.json`))["minecraft:attachable"];
const spearGeometry = JSON.parse(fs.readFileSync(`${resourcePack}/models/entity/obsidian_spear.geo.json`))["minecraft:geometry"][0];
const spearRenderController = JSON.parse(fs.readFileSync(`${resourcePack}/render_controllers/obsidian_spear.render_controllers.json`)).render_controllers;
const miner = JSON.parse(fs.readFileSync(`${behaviorPack}/items/auto_miner.json`))["minecraft:item"];
const minerRecipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/auto_miner.json`))["minecraft:recipe_shaped"];
const armorPieces = [
  ["helmet", 150, "armor.head", "armor_head", ["OOO", "O O", "   "]],
  ["chestplate", 400, "armor.chest", "armor_torso", ["O O", "OOO", "OOO"]],
  ["leggings", 300, "armor.legs", "armor_legs", ["OOO", "O O", "O O"]],
  ["boots", 150, "armor.feet", "armor_feet", ["O O", "O O"]],
];
const armorRenderController = JSON.parse(fs.readFileSync(`${resourcePack}/render_controllers/obsidian_armor.render_controllers.json`)).render_controllers;

assert.equal(item.description.identifier, "supermine_3000:super_pickaxe");
assert.ok(components["minecraft:tags"].tags.includes("minecraft:is_pickaxe"));
assert.equal(components["minecraft:durability"].max_durability, 4096);
assert.ok(
  components["minecraft:digger"].destroy_speeds.some(speed => speed.speed >= 30),
  "Supermine should dig faster than vanilla pickaxes",
);
assert.equal(recipe.result.item, item.description.identifier);
assert.equal(recipe.key.P.item, "minecraft:netherite_pickaxe");
assert.ok(kit.includes(`give @s ${item.description.identifier} 1`));
assert.equal(spear.description.identifier, "supermine_3000:obsidian_spear");
assert.equal(spear.components["minecraft:damage"], undefined, "spear damage is applied by the hit script");
assert.equal(spear.description.menu_category.category, "equipment", "the spear appears in the creative equipment category");
assert.equal(spear.components["minecraft:durability"], undefined, "spear has infinite durability");
assert.deepEqual(spearRecipe.pattern, ["O", "O", "S"]);
assert.equal(spearRecipe.result.item, spear.description.identifier);
assert.equal(spearAttachable.description.identifier, spear.description.identifier);
assert.equal(spearAttachable.description.geometry.default, spearGeometry.description.identifier);
assert.ok(spearRenderController[spearAttachable.description.render_controllers[0]], "spear uses a defined held-item renderer");
assert.ok(spearGeometry.bones.some(bone => bone.name === "rightItem"), "held model attaches to the player's hand");
assert.ok(fs.existsSync(`${resourcePack}/${spearAttachable.description.textures.default}.png`), "held spear texture exists");
assert.ok(kit.includes(`give @s ${spear.description.identifier} 1`));
assert.deepEqual(spear.components["minecraft:use_modifiers"], {
  use_duration: 0.1,
  movement_modifier: 1,
});
assert.deepEqual(minerRecipe.pattern, [" R ", "IPI", "OOO"]);
assert.equal(minerRecipe.result.item, "supermine_3000:auto_miner");
assert.equal(miner.components["minecraft:entity_placer"].entity, "supermine_3000:auto_miner");
assert.ok(kit.includes("give @s supermine_3000:auto_miner 1"));
let totalArmorProtection = 0;
for (const [piece, protection, slot, enchantSlot, pattern] of armorPieces) {
  const armor = JSON.parse(fs.readFileSync(`${behaviorPack}/items/obsidian_${piece}.json`))["minecraft:item"];
  const armorRecipe = JSON.parse(fs.readFileSync(`${behaviorPack}/recipes/obsidian_${piece}.json`))["minecraft:recipe_shaped"];
  totalArmorProtection += armor.components["minecraft:wearable"].protection;
  assert.equal(armor.components["minecraft:wearable"].slot, `slot.${slot}`);
  assert.equal(armor.components["minecraft:wearable"].protection, protection);
  assert.equal(armor.description.menu_category.category, "equipment", `${piece} appears in the creative equipment category`);
  assert.equal(armor.components["minecraft:durability"], undefined, `${piece} cannot wear out`);
  assert.equal(armor.components["minecraft:enchantable"].slot, enchantSlot);
  assert.deepEqual(armorRecipe.pattern, pattern);
  assert.equal(armorRecipe.result.item, armor.description.identifier);
  assert.ok(kit.includes(`give @s ${armor.description.identifier} 1`));
  const atlasKey = armor.components["minecraft:icon"].textures.default;
  const iconPath = path.join(resourcePack, `${atlas.texture_data[atlasKey].textures}.png`);
  assert.ok(fs.existsSync(iconPath), `${piece} inventory icon exists`);
  const icon = fs.readFileSync(iconPath);
  assert.equal(icon.toString("hex", 0, 8), "89504e470d0a1a0a");
  assert.equal(icon.readUInt32BE(16), 128, `${piece} icon has detailed resolution`);
  assert.equal(icon.readUInt32BE(20), 128, `${piece} icon has detailed resolution`);
  assert.ok(icon.length > 800, `${piece} icon contains detailed artwork`);
  for (const suffix of ["", ".player"]) {
    const attachable = JSON.parse(fs.readFileSync(`${resourcePack}/attachables/obsidian_${piece}${suffix}.json`))["minecraft:attachable"].description;
    assert.ok(armorRenderController[attachable.render_controllers[0]], `${piece}${suffix} render controller exists`);
    assert.ok(fs.existsSync(`${resourcePack}/${attachable.textures.default}.png`), `${piece}${suffix} armor texture exists`);
    assert.equal(attachable.geometry.default, `geometry.humanoid.armor.${piece === "chestplate" ? "chestplate" : piece}`);
    assert.equal(attachable.item?.[`supermine_3000:obsidian_${piece}`] !== undefined || suffix === ".player", true);
  }
}
assert.equal(totalArmorProtection, 1000, "full Obsidian Armor provides 1,000 protection points");
for (const layer of [1, 2]) {
  const texture = fs.readFileSync(`${resourcePack}/textures/models/armor/supermine_obsidian_base_${layer}.png`);
  assert.equal(texture.readUInt32BE(16), 64);
  assert.equal(texture.readUInt32BE(20), 32);
}
const resourceDependency = behaviorManifest.dependencies.find(dependency => dependency.uuid);
assert.equal(resourceDependency.uuid, resourceManifest.header.uuid);
assert.deepEqual(resourceDependency.version, resourceManifest.header.version);
assert.equal(behaviorManifest.header.name, "A-Super Frenzy Miner 3000");
assert.equal(resourceManifest.header.name, "A-Super Frenzy Miner 3000 Resources");
assert.deepEqual(behaviorManifest.header.version, [2, 5, 5]);
assert.deepEqual(resourceManifest.header.version, behaviorManifest.header.version);
const textureKey = components["minecraft:icon"].textures.default;
const texturePath = atlas.texture_data[textureKey].textures;
assert.ok(fs.existsSync(path.join(resourcePack, `${texturePath}.png`)), "item icon texture exists");
for (const tool of [item, bigIronItem, spear]) {
  const key = tool.components["minecraft:icon"].textures.default;
  const imagePath = path.join(resourcePack, `${atlas.texture_data[key].textures}.png`);
  assert.ok(fs.existsSync(imagePath), `${tool.components["minecraft:display_name"].value} icon exists`);
  const image = fs.readFileSync(imagePath);
  assert.equal(image.toString("hex", 0, 8), "89504e470d0a1a0a");
  assert.ok(image.readUInt32BE(16) >= 64 && image.readUInt32BE(20) >= 64, "Supermine tool inventory icon is high resolution");
}

console.log("PASS: Supermine items, spear damage/durability/recipe, manifests, and icons");
