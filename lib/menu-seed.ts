import type { ChoiceOption, MenuData, MenuItem } from "@/lib/types";

const mediumLargeSizes = [
  { id: "medium", label: { en: "Medium", zh: "中杯" }, price: 4.75 },
  { id: "large", label: { en: "Large", zh: "大杯" }, price: 5.5 }
];

const snackSize = [{ id: "item", label: { en: "Item", zh: "单点" }, price: 0 }];

const bubbleTeaItems: MenuItem[] = [
  featuredDrink("original", "Original", "原味"),
  featuredDrink("mango-milk-tea", "Mango", "芒果"),
  featuredDrink("honeydew-milk-tea", "Honeydew", "哈密瓜"),
  featuredDrink("matcha-milk-tea", "Matcha", "抹茶"),
  featuredDrink("lychee-milk-tea", "Lychee", "荔枝"),
  drink("cappuccino", "Cappuccino", "卡布奇诺"),
  drink("strawberry-milk-tea", "Strawberry", "草莓"),
  drink("taro-milk-tea", "Taro", "芋头"),
  drink("almond-milk-tea", "Almond", "杏仁"),
  drink("coconut-milk-tea", "Coconut", "椰子"),
  drink("mocha-milk-tea", "Mocha", "摩卡"),
  drink("papaya-milk-tea", "Papaya", "木瓜"),
  drink("vanilla-milk-tea", "Vanilla", "香草"),
  drink("thai-tea", "Thai Tea", "泰式茶"),
  drink("chai-tea", "Chai Tea", "印度香料茶"),
  drink("red-bean-milk-tea", "Red Bean", "红豆"),
  drink("jasmine-milk-tea", "Jasmine", "茉莉"),
  drink("watermelon-milk-tea", "Watermelon", "西瓜"),
  drink("banana-milk-tea", "Banana", "香蕉"),
  drink("avocado-milk-tea", "Avocado", "牛油果"),
  drink("blueberry-milk-tea", "Blueberry", "蓝莓"),
  drink("pineapple-milk-tea", "Pineapple", "菠萝"),
  drink("lavender-milk-tea", "Lavender", "薰衣草"),
  drink("sesame-milk-tea", "Sesame", "芝麻"),
  drink("ginger-milk-tea", "Ginger", "姜"),
  drink("lemon-milk-tea", "Lemon", "柠檬"),
  drink("cherry-milk-tea", "Cherry", "樱桃")
].map((item) => ({ ...item, categoryId: "bubble-tea" }));

const slushyItems: MenuItem[] = [
  drink("strawberry-slushy", "Strawberry", "草莓"),
  drink("mango-slushy", "Mango", "芒果"),
  drink("honeydew-slushy", "Honeydew", "哈密瓜"),
  drink("green-apple-slushy", "Green Apple", "青苹果"),
  drink("chocolate-slushy", "Chocolate", "巧克力"),
  drink("lychee-slushy", "Lychee", "荔枝"),
  drink("taro-slushy", "Taro", "芋头"),
  drink("lemonade-slushy", "Lemonade", "柠檬"),
  drink("passion-fruit-slushy", "Passion Fruit", "百香果"),
  drink("banana-slushy", "Banana", "香蕉"),
  drink("cherry-slushy", "Cherry", "樱桃"),
  drink("almond-slushy", "Almond", "杏仁"),
  drink("pineapple-slushy", "Pineapple", "菠萝"),
  drink("coconut-slushy", "Coconut", "椰子"),
  drink("vanilla-slushy", "Vanilla", "香草")
].map((item) => ({ ...item, categoryId: "slushy" }));

export const menuSeed: MenuData = {
  sugarLevels: [
    option("full", "100%", "全糖"),
    option("half", "50%", "半糖")
  ],
  iceLevels: [
    option("cold", "Cold", "冷"),
    option("hot", "Hot", "热")
  ],
  pickupTimes: [
    option("11am", "11:00 AM", "上午11:00"),
    option("12pm", "12:00 PM", "中午12:00"),
    option("1pm", "1:00 PM", "下午1:00"),
    option("2pm", "2:00 PM", "下午2:00"),
    option("3pm", "3:00 PM", "下午3:00"),
    option("4pm", "4:00 PM", "下午4:00"),
    option("5pm", "5:00 PM", "下午5:00"),
    option("6pm", "6:00 PM", "下午6:00"),
    option("7pm", "7:00 PM", "下午7:00")
  ],
  addons: [
    { id: "boba", name: { en: "Bubble", zh: "珍珠" }, price: 0.75 },
    { id: "jelly", name: { en: "Jelly", zh: "果冻" }, price: 0.75 },
    { id: "popping-boba", name: { en: "Popping Boba", zh: "爆爆珠" }, price: 0.75 }
  ],
  categories: [
    {
      id: "bubble-tea",
      name: { en: "Bubble Tea", zh: "珍珠奶茶" },
      items: bubbleTeaItems
    },
    {
      id: "slushy",
      name: { en: "Slushy", zh: "冰沙" },
      items: slushyItems
    },
    {
      id: "popular-snacks",
      name: { en: "Popular Snacks", zh: "人气小吃" },
      items: [
        food("pork-rougamo", "Pork Rougamo", "猪肉夹馍", 6),
        food("beef-rougamo", "Beef Rougamo", "牛肉夹馍", 7),
        food("pot-stickers", "Pot Stickers", "煎饺", 15)
      ]
    }
  ]
};

function option(id: string, en: string, zh: string): ChoiceOption {
  return { id, label: { en, zh } };
}

function drink(id: string, en: string, zh: string): MenuItem {
  return {
    id,
    categoryId: "",
    name: { en, zh },
    sizes: mediumLargeSizes,
    configurable: true
  };
}

function featuredDrink(id: string, en: string, zh: string): MenuItem {
  return {
    ...drink(id, en, zh),
    description: { en: "Hot Seller", zh: "热卖" }
  };
}

function food(id: string, en: string, zh: string, price: number): MenuItem {
  return {
    id,
    categoryId: "popular-snacks",
    name: { en, zh },
    sizes: snackSize.map((size) => ({ ...size, price })),
    configurable: false
  };
}
