import {classify} from '../apps/web/src/floodIntent.ts';
import assert from 'node:assert/strict';
for (const [query, expected] of Object.entries({
  'How should I prepare?':'guidance', 'Apa persediaan sebelum banjir?':'guidance',
  'What goes in my kit?':'bag', 'Perlu simpan dokumen?':'bag',
  'Are wires dangerous?':'electricity', 'Boleh sentuh suis?':'electricity',
  'Keep kids safe':'children', 'Anak saya':'children',
  'Should we evacuate?':'evacuate', 'Bila perlu berpindah?':'evacuate',
  'My child is trapped now':'emergency', 'Anak saya lemas':'emergency',
  'Where is the nearest shelter?':'unknown', 'PPS dibuka sekarang?':'unknown',
  'air conditioner':'unknown','kids and wires':'guidance'
})) assert.equal(classify(query), expected, query);
