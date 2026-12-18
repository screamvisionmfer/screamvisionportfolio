import dates from "./grid-dates.json";

const order = new Map(Object.keys(dates).map((path,index)=>[path,index]));
const added: Record<string, number> = dates;
export function newestFirst<T extends { image: string }>(items: T[]) {
  return items.map((item, index) => ({
    item, index, date: added[decodeURIComponent(item.image)] ?? Number.MAX_SAFE_INTEGER,
  })).sort((a,b) => b.date - a.date || (order.get(decodeURIComponent(a.item.image)) ?? 0) - (order.get(decodeURIComponent(b.item.image)) ?? 0));
}
