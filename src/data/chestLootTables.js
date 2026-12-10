export const chestLootTables = {
  forest_chests: {
    minRewards: 2,
    maxRewards: 4,
    items: [
      {
        itemId: "wood",
        type: "resource",
        weight: 50,
        min: 5,
        max: 15,
      },
      {
        itemId: "stone",
        type: "resource",
        weight: 30,
        min: 3,
        max: 10,
      },
      {
        itemId: "spike_blueprint",
        type: "blueprint",
        weight: 4,
        min: 1,
        max: 1,
      },
      {
        itemId: "rusted_sword",
        type: "equipment",
        weight: 4,
        min: 1,
        max: 1,
      },
      {
        itemId: "worn_helmet",
        type: "equipment",
        weight: 4,
        min: 1,
        max: 1,
      },
      {
        itemId: "worn_armor",
        type: "equipment",
        weight: 4,
        min: 1,
        max: 1,
      },
      {
        itemId: "worn_boots",
        type: "equipment",
        weight: 4,
        min: 1,
        max: 1,
      },
    ],
  },

  mountain_chests: {
    minRewards: 2,
    maxRewards: 4,
    items: [
      {
        itemId: "stone",
        type: "resource",
        weight: 40,
        min: 5,
        max: 15,
      },
      {
        itemId: "steel_helmet",
        type: "equipment",
        weight: 20,
        min: 1,
        max: 1,
      },
      {
        itemId: "steel_armor",
        type: "equipment",
        weight: 15,
        min: 1,
        max: 1,
      },
      {
        itemId: "tower_blueprint",
        type: "blueprint",
        weight: 10,
        min: 1,
        max: 1,
      },
    ],
  },
};
