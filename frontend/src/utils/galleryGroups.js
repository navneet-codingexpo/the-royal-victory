export function galleryGroups(items) {
  const groups = [];
  const byKey = new Map();

  for (const item of items) {
    const key = item.category || item.caption || item.id;
    let group = byKey.get(key);
    if (!group) {
      group = {
        id: key,
        caption: item.categoryLabel || item.caption || 'Gallery',
        photos: [],
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.photos.push(item);
  }

  for (const group of groups) group.photos.reverse();
  return groups;
}
