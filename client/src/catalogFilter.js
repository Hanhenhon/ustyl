export function applyCatalogFilters({ components, categories, activeSidebar, activeRightNav, sidebarSections }) {
  let visibleComps = components;

  if (activeSidebar !== 'Overview') {
    const section = sidebarSections.find(s => s.items.includes(activeSidebar));
    if (section) {
      visibleComps = components.filter(c =>
        section.items.some(item =>
          c.name.toLowerCase().includes(item.toLowerCase()) ||
          c.slug.toLowerCase().includes(item.toLowerCase())
        )
      );
    }
  }

  if (activeRightNav !== 'All') {
    const cat = categories.find(c => c.name === activeRightNav);
    if (cat) {
      visibleComps = visibleComps.filter(c => c.categoryId === cat.id);
    }
  }

  return visibleComps;
}
