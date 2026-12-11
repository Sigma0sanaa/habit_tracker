import type { FoodItem } from '../types';

/** Approximate values (kcal per 100 g). Good enough for daily estimates. */
const f = (id: string, name: string, nameEn: string, kcalPer100g: number, gramsPerPcs?: number, gramsPerCup?: number): FoodItem =>
  ({ id, name, nameEn, kcalPer100g, gramsPerPcs, gramsPerCup });

export const BASE_FOODS: FoodItem[] = [
  // Монгол хоол
  f('buuz', 'Бууз', 'Buuz (dumpling)', 230, 50),
  f('khuushuur', 'Хуушуур', 'Khuushuur', 290, 120),
  f('bansh', 'Банш', 'Bansh', 220, 15),
  f('tsuivan', 'Цуйван', 'Tsuivan', 190, undefined, 300),
  f('guriltai_shul', 'Гурилтай шөл', 'Noodle soup', 75, undefined, 350),
  f('khorkhog', 'Хорхог', 'Khorkhog', 250),
  f('budaatai_khuurga', 'Будаатай хуурга', 'Rice stir-fry', 180, undefined, 300),
  f('niislel_salad', 'Нийслэл салат', 'Niislel salad', 200, undefined, 150),
  f('suutei_tsai', 'Сүүтэй цай', 'Milk tea', 45, undefined, 250),
  f('aaruul', 'Ааруул', 'Aaruul', 380, 10),
  f('boortsog', 'Боорцог', 'Boortsog', 450, 15),
  f('tarag', 'Тараг', 'Tarag (yogurt)', 65, undefined, 250),
  // Мах, уураг
  f('beef', 'Үхрийн мах', 'Beef', 250),
  f('mutton', 'Хонины мах', 'Mutton', 290),
  f('chicken_breast', 'Тахианы цээж', 'Chicken breast', 165, 150),
  f('pork', 'Гахайн мах', 'Pork', 260),
  f('fish', 'Загас', 'Fish', 150),
  f('sausage', 'Хиам', 'Sausage', 300, 50),
  f('egg', 'Өндөг', 'Egg', 145, 50),
  f('tuna', 'Туна (лаазтай)', 'Canned tuna', 130, 150),
  f('protein_shake', 'Протейн (1 хэмжүүр)', 'Protein powder', 380, 30),
  // Цардуул
  f('rice', 'Будаа (чанасан)', 'Rice (cooked)', 130, undefined, 160),
  f('bread', 'Талх', 'Bread', 265, 30),
  f('noodles', 'Гоймон (чанасан)', 'Pasta (cooked)', 155, undefined, 140),
  f('potato', 'Төмс', 'Potato', 85, 150),
  f('oatmeal', 'Овъёос (чанасан)', 'Oatmeal (cooked)', 70, undefined, 240),
  f('instant_noodles', 'Бэлэн гоймон', 'Instant noodles', 450, 85),
  // Сүү
  f('milk', 'Сүү', 'Milk', 60, undefined, 250),
  f('cheese', 'Бяслаг', 'Cheese', 400, 20),
  f('yogurt', 'Йогурт', 'Yogurt', 80, 150),
  // Ногоо, жимс
  f('salad_veg', 'Ногооны салат', 'Vegetable salad', 40, undefined, 150),
  f('carrot', 'Лууван', 'Carrot', 41, 70),
  f('cabbage', 'Байцаа', 'Cabbage', 25),
  f('tomato', 'Улаан лооль', 'Tomato', 18, 120),
  f('cucumber', 'Өргөст хэмх', 'Cucumber', 15, 150),
  f('apple', 'Алим', 'Apple', 52, 180),
  f('banana', 'Гадил', 'Banana', 89, 120),
  f('orange', 'Жүрж', 'Orange', 47, 150),
  // Түргэн хоол, амттан
  f('pizza', 'Пицца (зүсэм)', 'Pizza (slice)', 270, 110),
  f('burger', 'Бургер', 'Burger', 250, 220),
  f('fries', 'Шарсан төмс', 'French fries', 310, undefined, 120),
  f('kimbap', 'Кимбаб', 'Kimbap', 170, 25),
  f('ramen', 'Рамен', 'Ramen', 110, undefined, 500),
  f('chocolate', 'Шоколад', 'Chocolate', 540, 10),
  f('cookie', 'Жигнэмэг', 'Cookie', 480, 12),
  f('cake', 'Бялуу (зүсэм)', 'Cake (slice)', 350, 100),
  f('nuts', 'Самар', 'Nuts', 600, undefined, 140),
  // Ундаа
  f('coffee', 'Кофе (хар)', 'Coffee (black)', 2, undefined, 250),
  f('latte', 'Латте', 'Latte', 55, undefined, 350),
  f('cola', 'Кола', 'Cola', 42, undefined, 330),
  f('juice', 'Жүүс', 'Juice', 45, undefined, 250),
  f('beer', 'Шар айраг', 'Beer', 43, undefined, 500),
  f('airag', 'Айраг', 'Airag', 40, undefined, 250),
  f('energy_drink', 'Энерги ундаа', 'Energy drink', 45, undefined, 250),
];
