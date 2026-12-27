export const AUTHOR = "Август Стриндберг";
export const BOOK = "Красная комната";
export const RUSSIAN_TEXT = "https://ru.wikisource.org/wiki/Красная_комната_(Стриндберг)";
export const SWEDISH_TEXT = "https://runeberg.org/strindbg/rodarum/";
export const PORTRAIT_SOURCE = "https://commons.wikimedia.org/wiki/File:Strindberg_1879.jpg";

const titles = [
  "Стокгольм с птичьего полёта",
  "Между братьями",
  "Новосёлы в Лилль-Янсе",
  "Господа и собаки",
  "У издателя",
  "Красная комната",
  "Подражание Христу",
  "Бедное отечество!",
  "Обязательства",
  "Газетное общество «Серый Колпачок»",
  "Счастливые люди",
  "Страховое общество «Тритон»",
  "Воля провидения",
  "Абсент",
  "Театральное общество «Феникс»",
  "В Белых горах",
  "Natura…",
  "Нигилизм",
  "От Нового кладбища до Норрбакки",
  "На алтаре",
  "Душа за бортом",
  "Тяжёлые времена",
  "Аудиенции",
  "О Швеции",
  "Последняя фишка",
  "Переписка",
  "Выздоровление",
  "С того света",
  "Смотр",
  "Эпилог",
];

function roman(number: number) {
  let label = "";
  for (const [unit, glyph] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]] as const) {
    while (number >= unit) {
      label += glyph;
      number -= unit;
    }
  }
  return label;
}

export const chapters = titles.map((title, index) => {
  const number = index + 1;
  const digits = String(number).padStart(2, "0");
  const epilogue = number === titles.length;
  return {
    title,
    number,
    digits,
    epilogue,
    label: epilogue ? "Эпилог" : `Глава ${roman(number)}`,
    slug: epilogue ? "epilog" : `glava-${digits}`,
  };
});

export type Chapter = (typeof chapters)[number];