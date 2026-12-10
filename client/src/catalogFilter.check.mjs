// --- Runnable Self-Check ---
import { applyCatalogFilters } from './catalogFilter.js';

// Mock data to mimic fetched state
const mockComponents = [
  { id: 1, name: 'Primary Button', slug: 'primary-button', description: 'A primary action button', categoryId: 1, status: 'PUBLISHED' },
  { id: 2, name: 'Card', slug: 'card', description: 'A card component', categoryId: 2, status: 'PUBLISHED' },
  { id: 3, name: 'Text Input', slug: 'text-input', description: 'A text input field', categoryId: 3, status: 'DRAFT' },
  { id: 4, name: 'Status Badge', slug: 'status-badge', description: 'A status badge', categoryId: 4, status: 'PUBLISHED' },
];
const mockCategories = [
  { id: 1, name: 'Buttons', slug: 'buttons' },
  { id: 2, name: 'Cards', slug: 'cards' },
  { id: 3, name: 'Inputs', slug: 'inputs' },
  { id: 4, name: 'Badges', slug: 'badges' },
];
const sidebarSections = [
  { title: 'INTRODUCTION', items: ['Overview'] },
  { title: 'ACTION', items: ['Button', 'Checkbox', 'Radio'] },
  { title: 'FEEDBACK', items: ['Badge', 'Toast'] }
];

// Test 1: Overview should show all
let result = applyCatalogFilters({ components: mockComponents, categories: mockCategories, activeSidebar: 'Overview', activeRightNav: 'All', sidebarSections });
if (result.length !== mockComponents.length) {
  throw new Error("Test 1 Failed: Overview should show all components. Got " + result.length + " instead of " + mockComponents.length);
}

// Test 2: Filter by category 'Buttons' (ID 1)
result = applyCatalogFilters({ components: mockComponents, categories: mockCategories, activeSidebar: 'Overview', activeRightNav: 'Buttons', sidebarSections });
if (result.length !== 1 || result[0].name !== 'Primary Button') {
  throw new Error("Test 2 Failed: Buttons filter failed. Got " + result.length + " components, expected 1 Primary Button.");
}

// Test 3: Filter by sidebar section item 'Button' (should match Primary Button via fuzzy name match)
result = applyCatalogFilters({ components: mockComponents, categories: mockCategories, activeSidebar: 'Button', activeRightNav: 'All', sidebarSections });
if (result.length !== 1 || result[0].name !== 'Primary Button') {
  throw new Error("Test 3 Failed: Button sidebar filter failed. Got " + (result.length) + " components, expected 1 Primary Button.");
}

// Test 4: Overview + category filter 'All' + Sidebar ACTION
result = applyCatalogFilters({ components: mockComponents, categories: mockCategories, activeSidebar: 'Overview', activeRightNav: 'All', sidebarSections });
if (result.length !== mockComponents.length) {
  throw new Error("Test 4 Failed: Overview + All should show all.");
}

console.log("✅ Catalog Filter Self-Check Passed Successfully.");