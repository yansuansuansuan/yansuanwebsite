import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buildBook } from '../journal/model.js';
import { pageLayout, renderPage } from '../journal/pages.js';
import { stickers } from '../journal/art.js';
import { rotateCollage } from '../journal/elements.js';

const empty = { getRecord: () => null, getPageLayouts: () => [], getCover: () => ({ title: '年册' }) };
const forbiddenPath = /\/(bird|girl|rabbit|cat|dog|bear)\.[a-z]+$/i;
test('none of the default surfaces or legacy sticker names adds an archived animal or person', async () => {
  assert(!Object.hasOwn(stickers, 'bird') && !Object.hasOwn(stickers, 'girl'));
  for (const page of buildBook(2026, empty).pages) {
    const { elements } = pageLayout(page, empty);
    for (const el of elements) assert(!forbiddenPath.test(el.src ?? ''), page.id + ': ' + el.src);
  }
  const month = buildBook(2026, empty).pages.find(({ id }) => id === 'month:2026-12');
  const legacy = { calendar: { media: [{ sticker: 'bird' }, { sticker: 'girl' }, { sticker: 'stars' }] } };
  const { elements } = pageLayout(month, { ...empty, getRecord: (day) => day === '2026-12-04' ? legacy : null });
  assert.deepEqual(elements.find((element) => element.id === '2026-12-04').media.map(({src}) => src), [stickers.stars.src]);
  const room = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert(room.includes('class="bird" src="assets/scene/bird.webp"'));
  assert(room.includes('class="girl" src="assets/scene/girl.webp"'));
  assert(!/assets\/objects\/music-player\.png|assets\/scene\/journal\.webp/.test(room));
  assert(room.includes('assets/scene/journal-no-animals.webp'));
});

const node = (tag) => ({ tag, dataset: {}, children: [],
  style: { setProperty(name,value){this[name]=String(value);} },
  setAttribute(name,value){this[name]=String(value);},
  append(...children){this.children.push(...children);},
  prepend(...children){this.children.unshift(...children);},
});
test('free always keeps only authored elements; decimal stacking, background, and image fit survive', () => {
  const original = globalThis.document;
  globalThis.document = { createElement: node };
  try {
    const box = { x:41, y:220, width:499, height:290, rotation:-3.2 };
    const authored = {
      id:'day:2026-12-04',type:'day',title:'测试用',templateId:'free',theme:'ink',paper:'grain',
      pageNumber:false,background:'paper.svg',backgroundFit:'contain',
      elements:[
        { type:'decoration', id:'front', ...box, z:0.2 },
        { type:'photo', id:'back', src:'photo.webp', objectFit:'contain', objectPosition:'50% 46%', ...box, z:-2.5 },
        { type:'text', id:'tie',content:'正文', ...box, z:0.2 },
      ],
    };
    const provider = { ...empty, getTemplate: () => () => ({ elements:[{ id:'injected', type:'text' }] }) };
    const canvas=renderPage(authored, provider).children[0];
    assert.equal(canvas.dataset.templateId,'free');
    assert.deepEqual(canvas.children.map(e=>e.dataset.elementId),[undefined,'front','back','tie']);
    const [paper,front,back,tie]=canvas.children;
    assert.equal(paper.className,'dot-page-background');
    assert.equal(paper.style.objectFit,'contain');
    assert.equal(back.children[0].style.objectPosition,'50% 46%');
    assert.equal(back.children[0].style.objectFit,'contain');
    assert.equal(front.style['--rotation'],'-3.2deg');
    assert.equal(front.style['--w'],'499');
    assert(+front.style['--layer']>+back.style['--layer']);
    assert.equal(front.style['--layer'],tie.style['--layer']);
  } finally { globalThis.document=original; }
});

test('collage rotation preserves the text offset relative to its supporting paper', () => {
  const paper = { x: 0, y: 0, width: 100, height: 80, rotation: 0 };
  const note = { x: 10, y: 20, width: 60, height: 20, rotation: 0, content: '便签' };
  const [p, n] = rotateCollage([paper, note], 90, { x: 50, y: 40 });
  assert(Math.abs(p.x) < 1e-9 && Math.abs(p.y) < 1e-9);
  assert(Math.abs(n.x - 30) < 1e-9);
  assert(Math.abs(n.y - 20) < 1e-9);
  assert.equal(n.rotation, 90);
  assert.equal(note.rotation, 0);
  assert.equal(n.content, '便签');
});
