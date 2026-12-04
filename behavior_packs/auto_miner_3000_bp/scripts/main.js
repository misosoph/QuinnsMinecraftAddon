import { ItemStack, system, world } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";

const MINER_ID = "auto_miner_3000:auto_miner";
const MINING_INTERVAL_TICKS = 20;
const DIMENSION_IDS = ["overworld", "nether", "the_end"];
const warnedMinerIds = new Set();
const navigationModes = new Map();
const CARDINAL_DIRECTIONS = new Map([
  ["north", { x: 0, y: 0, z: -1 }],
  ["south", { x: 0, y: 0, z: 1 }],
  ["east", { x: 1, y: 0, z: 0 }],
  ["west", { x: -1, y: 0, z: 0 }],
]);
const UNBREAKABLE_BLOCKS = new Set([
  "minecraft:bedrock",
  "minecraft:barrier",
  "minecraft:end_portal",
  "minecraft:end_portal_frame",
  "minecraft:command_block",
  "minecraft:chain_command_block",
  "minecraft:repeating_command_block",
  "minecraft:structure_block",
  "minecraft:structure_void",
  "minecraft:jigsaw",
]);
const ORE_DROPS = new Map([
  ["minecraft:coal_ore", ["minecraft:coal", 1, 1]],
  ["minecraft:deepslate_coal_ore", ["minecraft:coal", 1, 1]],
  ["minecraft:copper_ore", ["minecraft:raw_copper", 2, 5]],
  ["minecraft:deepslate_copper_ore", ["minecraft:raw_copper", 2, 5]],
  ["minecraft:iron_ore", ["minecraft:raw_iron", 1, 1]],
  ["minecraft:deepslate_iron_ore", ["minecraft:raw_iron", 1, 1]],
  ["minecraft:gold_ore", ["minecraft:raw_gold", 1, 1]],
  ["minecraft:deepslate_gold_ore", ["minecraft:raw_gold", 1, 1]],
  ["minecraft:redstone_ore", ["minecraft:redstone", 4, 5]],
  ["minecraft:deepslate_redstone_ore", ["minecraft:redstone", 4, 5]],
  ["minecraft:lapis_ore", ["minecraft:lapis_lazuli", 4, 9]],
  ["minecraft:deepslate_lapis_ore", ["minecraft:lapis_lazuli", 4, 9]],
  ["minecraft:diamond_ore", ["minecraft:diamond", 1, 1]],
  ["minecraft:deepslate_diamond_ore", ["minecraft:diamond", 1, 1]],
  ["minecraft:emerald_ore", ["minecraft:emerald", 1, 1]],
  ["minecraft:deepslate_emerald_ore", ["minecraft:emerald", 1, 1]],
  ["minecraft:nether_quartz_ore", ["minecraft:quartz", 1, 1]],
  ["minecraft:nether_gold_ore", ["minecraft:gold_nugget", 2, 6]],
  ["minecraft:ancient_debris", ["minecraft:ancient_debris", 1, 1]],
]);

function getDrop(blockTypeId) {
  const definition = ORE_DROPS.get(blockTypeId);
  if (!definition) {
    return undefined;
  }

  const [typeId, minimum, maximum] = definition;
  const amount = minimum + Math.floor(Math.random() * (maximum - minimum + 1));
  return new ItemStack(typeId, amount);
}

function canStoreItem(container, item) {
  let remaining = item.amount;
  const sample = new ItemStack(item.typeId, 1);

  for (let slot = 0; slot < container.size; slot++) {
    const current = container.getItem(slot);
    if (!current) {
      remaining -= sample.maxAmount;
    } else if (current.typeId === item.typeId) {
      remaining -= current.maxAmount - current.amount;
    }

    if (remaining <= 0) {
      return true;
    }
  }

  return false;
}

function getForwardDirection(miner) {
  const direction = miner.getViewDirection();
  if (Math.abs(direction.x) > Math.abs(direction.z)) {
    return { x: Math.sign(direction.x), y: 0, z: 0 };
  }

  return { x: 0, y: 0, z: Math.sign(direction.z) || 1 };
}

function getNavigationDirection(miner, mode) {
  if (mode?.type === "direction") {
    return mode.direction;
  }
  if (mode?.type !== "destination") {
    return getForwardDirection(miner);
  }

  const delta = {
    x: mode.target.x - Math.floor(miner.location.x),
    y: mode.target.y - Math.floor(miner.location.y),
    z: mode.target.z - Math.floor(miner.location.z),
  };
  if (delta.x === 0 && delta.y === 0 && delta.z === 0) {
    navigationModes.set(miner.id, { type: "stopped" });
    return undefined;
  }

  const axis = ["x", "y", "z"].reduce((largest, current) =>
    Math.abs(delta[current]) > Math.abs(delta[largest]) ? current : largest,
  "x");
  return { x: 0, y: 0, z: 0, [axis]: Math.sign(delta[axis]) };
}

function parseNavigationCommand(value) {
  const command = value.trim().toLowerCase();
  if (!command) {
    return { type: "unchanged" };
  }
  if (command === "stop") {
    return { type: "stopped" };
  }
  if (CARDINAL_DIRECTIONS.has(command)) {
    return { type: "direction", direction: CARDINAL_DIRECTIONS.get(command) };
  }

  const coordinates = command.match(/^(-?\d+)[,\s]+(-?\d+)[,\s]+(-?\d+)$/);
  if (!coordinates) {
    return undefined;
  }

  const [x, y, z] = coordinates.slice(1).map(Number);
  if (Math.abs(x) > 29999984 || Math.abs(y) > 2048 || Math.abs(z) > 29999984) {
    return undefined;
  }

  return { type: "destination", target: { x, y, z } };
}

function orientMiner(miner, direction) {
  const horizontalDistance = Math.sqrt(direction.x ** 2 + direction.z ** 2);
  miner.setRotation({
    x: -Math.atan2(direction.y, horizontalDistance) * 180 / Math.PI,
    y: Math.atan2(-direction.x, direction.z) * 180 / Math.PI,
  });
}

function mineBlock(dimension, location, inventory) {
  const block = dimension.getBlock(location);
  if (!block) {
    return false;
  }

  if (block.isAir) {
    return true;
  }

  if (UNBREAKABLE_BLOCKS.has(block.typeId) || block.getComponent?.("minecraft:inventory")) {
    return false;
  }

  const drop = getDrop(block.typeId);
  if (drop && !canStoreItem(inventory, drop)) {
    return false;
  }

  block.setType("minecraft:air");
  if (drop) {
    const remainder = inventory.addItem(drop);
    if (remainder) {
      throw new Error(`Could not store ${drop.typeId} after mining ${block.typeId}.`);
    }
  }

  return true;
}

function mineTunnelStep(miner) {
  const inventory = miner.getComponent("minecraft:inventory")?.container;
  if (!inventory) {
    throw new Error("Super Duper Autominer3000 has no inventory container.");
  }

  const mode = navigationModes.get(miner.id);
  if (mode?.type === "stopped") {
    return false;
  }

  const forward = getNavigationDirection(miner, mode);
  if (!forward) {
    return false;
  }
  const base = {
    x: Math.floor(miner.location.x),
    y: Math.floor(miner.location.y),
    z: Math.floor(miner.location.z),
  };

  if (forward.y !== 0) {
    for (let offsetX = -1; offsetX <= 1; offsetX++) {
      for (let offsetZ = -1; offsetZ <= 1; offsetZ++) {
        const location = {
          x: base.x + offsetX,
          y: base.y + forward.y,
          z: base.z + offsetZ,
        };
        if (!mineBlock(miner.dimension, location, inventory)) {
          return false;
        }
      }
    }
  } else {
    for (let height = 0; height < 3; height++) {
      for (let width = -1; width <= 1; width++) {
        const location = forward.x !== 0
          ? {
            x: base.x + forward.x,
            y: base.y + height,
            z: base.z + width,
          }
          : {
            x: base.x + width,
            y: base.y + height,
            z: base.z + forward.z,
          };

        if (!mineBlock(miner.dimension, location, inventory)) {
          return false;
        }
      }
    }
  }

  orientMiner(miner, forward);
  miner.teleport(
    {
      x: base.x + forward.x + 0.5,
      y: forward.y === 0 ? miner.location.y : base.y + forward.y,
      z: base.z + forward.z + 0.5,
    },
    { rotation: miner.getRotation() },
  );
  return true;
}

function itemLabel(item) {
  if (!item) {
    return "Empty";
  }

  const name = item.typeId.slice(item.typeId.indexOf(":") + 1).replaceAll("_", " ");
  return `${item.amount} ${name}`;
}

async function showInventory(player, miner) {
  try {
    const inventory = miner.getComponent("minecraft:inventory")?.container;
    if (!inventory) {
      throw new Error("The miner's inventory is unavailable.");
    }

    const form = new ModalFormData()
      .title("Super Duper Autominer3000")
      .textField(
        "Tell the miner where to go (x y z, north/south/east/west, or stop)",
        "Example: 100 64 -30",
        "",
      );

    const slots = ["Keep all inventory"];
    for (let slot = 0; slot < inventory.size; slot++) {
      const number = String(slot + 1).padStart(2, "0");
      slots.push(`${number}: ${itemLabel(inventory.getItem(slot))}`);
    }
    form.dropdown("Take an inventory slot", slots, 0);

    const response = await form.show(player);
    if (response.canceled || !response.formValues) {
      return;
    }

    const [commandValue, selectedSlot] = response.formValues;
    if (typeof commandValue !== "string" || typeof selectedSlot !== "number") {
      throw new Error("The inventory form returned invalid values.");
    }

    const command = parseNavigationCommand(commandValue);
    if (!command) {
      player.sendMessage("Enter x y z, north, south, east, west, or stop. Miner route was not changed.");
    } else if (command.type === "stopped") {
      navigationModes.set(miner.id, command);
      player.sendMessage("Super Duper Autominer3000 stopped.");
    } else if (command.type === "direction") {
      navigationModes.set(miner.id, command);
      player.sendMessage(`Super Duper Autominer3000 is mining ${commandValue.trim().toLowerCase()}.`);
    } else if (command.type === "destination") {
      navigationModes.set(miner.id, command);
      player.sendMessage(`Super Duper Autominer3000 is heading to ${command.target.x} ${command.target.y} ${command.target.z}.`);
    }

    if (selectedSlot === 0) {
      return;
    }

    const slot = selectedSlot - 1;
    if (slot < 0 || slot >= inventory.size) {
      throw new Error("The inventory form selected an invalid slot.");
    }
    const item = inventory.getItem(slot);
    if (!item) {
      return;
    }

    const playerInventory = player.getComponent("minecraft:inventory")?.container;
    if (!playerInventory) {
      throw new Error("Your inventory is unavailable.");
    }

    const remainder = playerInventory.addItem(item.clone());
    if (remainder) {
      inventory.setItem(slot, remainder);
      player.sendMessage("Your inventory is full; the ore remains in the miner.");
      return;
    }

    inventory.setItem(slot, undefined);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[Super Duper Autominer3000] Could not show or transfer inventory: ${message}`);
    player.sendMessage("Super Duper Autominer3000 could not open or transfer its inventory. Check the content log.");
  }
}

world.afterEvents.playerInteractWithEntity.subscribe(event => {
  if (event.target.typeId === MINER_ID) {
    void showInventory(event.player, event.target);
  }
});

system.runInterval(() => {
  const activeMinerIds = new Set();
  for (const dimensionId of DIMENSION_IDS) {
    const dimension = world.getDimension(dimensionId);
    for (const miner of dimension.getEntities({ type: MINER_ID })) {
      activeMinerIds.add(miner.id);
      try {
        mineTunnelStep(miner);
        warnedMinerIds.delete(miner.id);
      } catch (error) {
        if (!warnedMinerIds.has(miner.id)) {
          const message = error instanceof Error ? error.message : String(error);
          console.warn(`[Super Duper Autominer3000] Miner ${miner.id} stopped: ${message}`);
          warnedMinerIds.add(miner.id);
        }
      }
    }
  }
  for (const minerId of warnedMinerIds) {
    if (!activeMinerIds.has(minerId)) {
      warnedMinerIds.delete(minerId);
    }
  }
}, MINING_INTERVAL_TICKS);
