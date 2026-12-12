import type { FoodItem } from '../types';

/** Approximate values (kcal and grams of protein per 100 g). Good enough for daily estimates. */
const f = (id: string, name: string, nameEn: string, kcalPer100g: number, proteinPer100g: number, gramsPerPcs?: number, gramsPerCup?: number): FoodItem =>
  ({ id, name, nameEn, kcalPer100g, proteinPer100g, gramsPerPcs, gramsPerCup });

export const BASE_FOODS: FoodItem[] = [
  // Монгол хоол
  f('buuz', 'Бууз', 'Buuz (dumpling)', 230, 11, 50),
  f('khuushuur', 'Хуушуур', 'Khuushuur', 290, 12, 120),
  f('bansh', 'Банш', 'Bansh', 220, 11, 15),
  f('tsuivan', 'Цуйван', 'Tsuivan', 190, 8, undefined, 300),
  f('guriltai_shul', 'Гурилтай шөл', 'Noodle soup', 75, 4.5, undefined, 350),
  f('khorkhog', 'Хорхог', 'Khorkhog', 250, 20),
  f('budaatai_khuurga', 'Будаатай хуурга', 'Rice stir-fry', 180, 7, undefined, 300),
  f('niislel_salad', 'Нийслэл салат', 'Niislel salad', 200, 5, undefined, 150),
  f('suutei_tsai', 'Сүүтэй цай', 'Milk tea', 45, 1.5, undefined, 250),
  f('aaruul', 'Ааруул', 'Aaruul', 380, 30, 10),
  f('boortsog', 'Боорцог', 'Boortsog', 450, 8, 15),
  f('tarag', 'Тараг', 'Tarag (yogurt)', 65, 3.5, undefined, 250),
  // Мах, уураг
  f('beef', 'Үхрийн мах', 'Beef', 250, 26),
  f('mutton', 'Хонины мах', 'Mutton', 290, 25),
  f('chicken_breast', 'Тахианы цээж', 'Chicken breast', 165, 31, 150),
  f('pork', 'Гахайн мах', 'Pork', 260, 26),
  f('fish', 'Загас', 'Fish', 150, 22),
  f('sausage', 'Хиам', 'Sausage', 300, 12, 50),
  f('egg', 'Өндөг', 'Egg', 145, 12.5, 50),
  f('tuna', 'Туна (лаазтай)', 'Canned tuna', 130, 26, 150),
  f('protein_shake', 'Протейн (1 хэмжүүр)', 'Protein powder', 380, 75, 30),
  // Цардуул
  f('rice', 'Будаа (чанасан)', 'Rice (cooked)', 130, 2.7, undefined, 160),
  f('bread', 'Талх', 'Bread', 265, 9, 30),
  f('noodles', 'Гоймон (чанасан)', 'Pasta (cooked)', 155, 5.5, undefined, 140),
  f('potato', 'Төмс', 'Potato', 85, 2, 150),
  f('oatmeal', 'Овъёос (чанасан)', 'Oatmeal (cooked)', 70, 2.5, undefined, 240),
  f('instant_noodles', 'Бэлэн гоймон', 'Instant noodles', 450, 9, 85),
  // Сүү
  f('milk', 'Сүү', 'Milk', 60, 3.2, undefined, 250),
  f('cheese', 'Бяслаг', 'Cheese', 400, 25, 20),
  f('yogurt', 'Йогурт', 'Yogurt', 80, 4, 150),
  // Ногоо, жимс
  f('salad_veg', 'Ногооны салат', 'Vegetable salad', 40, 1.5, undefined, 150),
  f('carrot', 'Лууван', 'Carrot', 41, 0.9, 70),
  f('cabbage', 'Байцаа', 'Cabbage', 25, 1.3),
  f('tomato', 'Улаан лооль', 'Tomato', 18, 0.9, 120),
  f('cucumber', 'Өргөст хэмх', 'Cucumber', 15, 0.7, 150),
  f('apple', 'Алим', 'Apple', 52, 0.3, 180),
  f('banana', 'Гадил', 'Banana', 89, 1.1, 120),
  f('orange', 'Жүрж', 'Orange', 47, 0.9, 150),
  // Түргэн хоол, амттан
  f('pizza', 'Пицца (зүсэм)', 'Pizza (slice)', 270, 11, 110),
  f('burger', 'Бургер', 'Burger', 250, 13, 220),
  f('fries', 'Шарсан төмс', 'French fries', 310, 3.5, undefined, 120),
  f('kimbap', 'Кимбаб', 'Kimbap', 170, 5, 25),
  f('ramen', 'Рамен', 'Ramen', 110, 5, undefined, 500),
  f('chocolate', 'Шоколад', 'Chocolate', 540, 6, 10),
  f('cookie', 'Жигнэмэг', 'Cookie', 480, 6, 12),
  f('cake', 'Бялуу (зүсэм)', 'Cake (slice)', 350, 5, 100),
  f('nuts', 'Самар', 'Nuts', 600, 20, undefined, 140),
  // Ундаа
  f('coffee', 'Кофе (хар)', 'Coffee (black)', 2, 0.1, undefined, 250),
  f('latte', 'Латте', 'Latte', 55, 3, undefined, 350),
  f('cola', 'Кола', 'Cola', 42, 0, undefined, 330),
  f('juice', 'Жүүс', 'Juice', 45, 0.5, undefined, 250),
  f('beer', 'Шар айраг', 'Beer', 43, 0.5, undefined, 500),
  f('airag', 'Айраг', 'Airag', 40, 2, undefined, 250),
  f('energy_drink', 'Энерги ундаа', 'Energy drink', 45, 0, undefined, 250),
];
