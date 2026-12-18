import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as atoms from '../components/01-atoms';
import * as molecules from '../components/02-molecules';
import * as organisms from '../components/03-organisms';
import * as root from '../index';

function componentFolders(layerDir: string): string[] {
  const full = path.resolve(process.cwd(), 'src/components', layerDir);
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{2}\.\d{2}-/.test(d.name))
    .map((d) => path.join(full, d.name))
    .sort();
}

describe('catalog D1 / D2 / D3 completeness audit (#54, #55, #56)', () => {
  const layers = [
    {
      name: 'D1 atoms (#54)',
      dir: '01-atoms',
      exportsObj: atoms,
      required: [
        'Button',
        'Input',
        'Textarea',
        'PasswordInput',
        'NumberInput',
        'Select',
        'Checkbox',
        'RadioGroup',
        'Switch',
        'Slider',
        'Badge',
        'Chip',
        'Avatar',
        'Tooltip',
        'ScrollArea',
        'IconButton',
      ],
    },
    {
      name: 'D2 molecules (#55)',
      dir: '02-molecules',
      exportsObj: molecules,
      required: [
        'Field',
        'Tabs',
        'SegmentedControl',
        'Toaster',
        'Alert',
        'Breadcrumbs',
        'Card',
        'Pagination',
        'LoadMore',
        'Accordion',
        'Menu',
        'Popover',
        'SearchField',
        'Combobox',
        'DatePicker',
        'FileUpload',
      ],
    },
    {
      name: 'D3 organisms (#56)',
      dir: '03-organisms',
      exportsObj: organisms,
      required: [
        'Dialog',
        'Topbar',
        'Sidebar',
        'EmptyState',
        'Calendar',
        'Toolbar',
        'Sheet',
        'StateBoundary',
        'Table',
        'CommandPalette',
        'BottomNav',
        'DangerZone',
      ],
    },
  ] as const;

  for (const layer of layers) {
    it(`${layer.name}: every component folder has colocated tests`, () => {
      const missingTests: string[] = [];
      for (const folder of componentFolders(layer.dir)) {
        const files = fs.readdirSync(folder);
        const hasTest = files.some((f) => f.endsWith('.test.tsx'));
        if (!hasTest) {
          missingTests.push(path.relative(process.cwd(), folder));
        }
      }
      expect(missingTests).toEqual([]);
    });

    it(`${layer.name}: required catalog components are exported from layer barrel and root index`, () => {
      const missing: string[] = [];
      for (const symbol of layer.required) {
        if (!(symbol in layer.exportsObj)) missing.push(`${layer.dir} missing ${symbol}`);
        if (!(symbol in root)) missing.push(`root index missing ${symbol}`);
      }
      expect(missing).toEqual([]);
    });
  }
});
