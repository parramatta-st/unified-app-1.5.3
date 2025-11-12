export type CatalogItem = {
  id:number; subject:string; topic:string; year:string;
  type?:string; item_type?:string; name?:string; path?:string;
  page_count?:number; file_bytes?:number; active?:number;
};

export type Group = { year:string; subject:string; topic:string; items: CatalogItem[] };

export function groupCatalog(items:CatalogItem[]): Group[]{
  const map = new Map<string, Group>();
  for (const it of items||[]){
    const year = it.year;
    const subject = it.subject;
    const topic = it.topic;
    const key = `${year}||${subject}||${topic}`;
    const g = map.get(key) || { year, subject, topic, items: [] };
    const type = it.type || it.item_type || 'Lesson';
    const name = it.name || type;
    g.items.push({ ...it, type, name });
    map.set(key, g);
  }
  return Array.from(map.values()).sort((a,b)=> (a.year+a.subject+a.topic).localeCompare(b.year+b.subject+b.topic));
}
