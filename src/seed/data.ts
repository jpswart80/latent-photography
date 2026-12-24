// The content of the design canvas, as the site's starting data.
// Photo files are in seed/photos, named by their canvas asset id.

export const PHOTOS: Record<string, { alt: string; pos: [number, number] }> = {
  '3aa50ebaa77a682ab62c21a2f8a5f37b': { alt: 'Black and white portrait of a man laughing', pos: [50, 25] },
  d26797687b5c3a7c57c1a07c695f816b: { alt: 'Black and white close-up of a man smoking', pos: [50, 15] },
  a9167e65b0327a9df54196bebc754f93: { alt: 'Black and white portrait of a man in a white vest, half in shadow', pos: [50, 0] },
  '82cd5887367d75c0f03c8074662c29bc': { alt: 'Black and white close-up of a man looking down, cigarette in his mouth', pos: [50, 12] },
  '1d23f7339d3054c9fece1be259f9fcdd': { alt: 'Black and white portrait of a man looking down, hand on his neck', pos: [50, 50] },
  cff2b30582fb051614d3eb38d4ce658a: { alt: 'Black and white portrait of a smiling man', pos: [50, 6] },
  ec98b900bb057bb67bb600b3444df61a: { alt: 'Person in a purple gown under a sweep of red fabric', pos: [50, 45] },
  d985745004c3898ed1cb7de2d0798cb0: { alt: 'Person in a purple gown on a cliff, red fabric flying behind', pos: [50, 45] },
  '55500adddda119d6f8fab02102344f37': { alt: 'Woman half hidden by white fabric blowing in the wind', pos: [50, 60] },
  '76e7fb0a4c5b8eb9974b75bb34a3c0df': { alt: 'Woman in a blush dress in front of a bare tree', pos: [50, 35] },
  a81391b09e3a276309c3b16baff64f3b: { alt: 'Woman in a blush dress at golden hour', pos: [50, 35] },
  '65a83df0ef0a31106fdbed9a5bcb46be': { alt: 'Woman in a blush dress, hands behind her head, a bare tree behind', pos: [50, 66] },
  ea5fd0bdf1e27dfea5856311fb7c71d7: { alt: 'Woman in a blush dress standing in a dry field', pos: [50, 50] },
  '471714d3a18c5ad4963917a3192abaaa': { alt: 'Close-up of a woman in sunglasses behind a tennis net', pos: [50, 75] },
  '0c1d48ac1579bd7a5bea193b40422853': { alt: 'Woman in a headscarf adjusting her sunglasses', pos: [50, 35] },
  '01eef6c3ee01d217c97217f126b243ff': { alt: 'Woman leaning on a tennis net, holding her sunglasses', pos: [50, 35] },
  '75c93846a8fdf6e7dee5dfec8530823f': { alt: 'Woman in sunglasses looking over a tennis net', pos: [50, 35] },
  '0cb90bef431454080ecebf987552fbfd': { alt: 'Woman crouching behind a tennis net', pos: [50, 50] },
  '3a70aa4407828edb0cc2796ecf47ee78': { alt: 'Smiling woman holding a tennis net', pos: [50, 60] },
  '5a85aaa68b29fe5195e02bad03441d07': { alt: 'Woman in sunglasses seen through a tennis net', pos: [50, 35] },
  '89b55588875ed169b91214096743dc8d': { alt: 'Woman in a headscarf and black top on a tennis court', pos: [50, 45] },
  bf9c29e117212a1685c3a4b0d48ae5ee: { alt: 'Woman in sunglasses leaning on a tennis net', pos: [50, 50] },
  '2b814bd17ddc5b657e00825e403bebfc': { alt: 'Man propped among orange rocks in black fabric, looking up', pos: [50, 20] },
  '363fe2273f673dc7a38fc708991bf02a': { alt: 'Man lying on dark ground among orange rocks, one hand at his face', pos: [50, 38] },
  '90907074c2c410c29c74c71b8e36fc47': { alt: 'Man with his eyes closed, lying among orange rocks', pos: [50, 20] },
  '6d7b45ed5833981b5fe68349d29810c7': {
    alt: 'Black and white portrait of a young man in long grass, looking down at a stem he holds',
    pos: [50, 45],
  },
}

type Shot = [id: string, shape: string]

export const GALLERIES: {
  title: string
  slug: string
  category: string
  date: string
  photos: Shot[]
  cover: string
  preview: [string, string]
}[] = [
  {
    title: 'Gallery 01', slug: '01', category: 'Portrait', date: '2022-11-01',
    photos: [
      ['3aa50ebaa77a682ab62c21a2f8a5f37b', '1.5'], ['d26797687b5c3a7c57c1a07c695f816b', '1.25'],
      ['a9167e65b0327a9df54196bebc754f93', '1.5'], ['82cd5887367d75c0f03c8074662c29bc', '1.25'],
      ['1d23f7339d3054c9fece1be259f9fcdd', '1.5'], ['cff2b30582fb051614d3eb38d4ce658a', '1.25'],
    ],
    cover: 'a9167e65b0327a9df54196bebc754f93',
    preview: ['d26797687b5c3a7c57c1a07c695f816b', '3aa50ebaa77a682ab62c21a2f8a5f37b'],
  },
  {
    title: 'Gallery 02', slug: '02', category: 'Editorial', date: '2021-08-01',
    photos: [['ec98b900bb057bb67bb600b3444df61a', '1.5'], ['d985745004c3898ed1cb7de2d0798cb0', '1.5']],
    cover: 'ec98b900bb057bb67bb600b3444df61a',
    preview: ['ec98b900bb057bb67bb600b3444df61a', 'd985745004c3898ed1cb7de2d0798cb0'],
  },
  {
    title: 'Gallery 03', slug: '03', category: 'Fashion', date: '2021-07-01',
    photos: [
      ['55500adddda119d6f8fab02102344f37', '1.5'], ['76e7fb0a4c5b8eb9974b75bb34a3c0df', '1.25'],
      ['a81391b09e3a276309c3b16baff64f3b', '1.5'], ['65a83df0ef0a31106fdbed9a5bcb46be', '1.25'],
      ['ea5fd0bdf1e27dfea5856311fb7c71d7', '1.5'],
    ],
    cover: 'a81391b09e3a276309c3b16baff64f3b',
    preview: ['a81391b09e3a276309c3b16baff64f3b', '76e7fb0a4c5b8eb9974b75bb34a3c0df'],
  },
  {
    title: 'Gallery 04', slug: '04', category: 'Fashion', date: '2021-07-01',
    photos: [
      ['471714d3a18c5ad4963917a3192abaaa', '1.5'], ['0c1d48ac1579bd7a5bea193b40422853', '1.25'],
      ['01eef6c3ee01d217c97217f126b243ff', '1.5'], ['75c93846a8fdf6e7dee5dfec8530823f', '1.2'],
      ['0cb90bef431454080ecebf987552fbfd', '1.5'], ['3a70aa4407828edb0cc2796ecf47ee78', '1.25'],
      ['5a85aaa68b29fe5195e02bad03441d07', '1.5'], ['89b55588875ed169b91214096743dc8d', '1.25'],
      ['bf9c29e117212a1685c3a4b0d48ae5ee', '1.5'],
    ],
    cover: '01eef6c3ee01d217c97217f126b243ff',
    preview: ['0c1d48ac1579bd7a5bea193b40422853', '471714d3a18c5ad4963917a3192abaaa'],
  },
  {
    title: 'Gallery 05', slug: '05', category: 'Editorial', date: '2021-03-01',
    photos: [
      ['2b814bd17ddc5b657e00825e403bebfc', '1.5'], ['363fe2273f673dc7a38fc708991bf02a', '1.5'],
      ['90907074c2c410c29c74c71b8e36fc47', '1.5'],
    ],
    cover: '2b814bd17ddc5b657e00825e403bebfc',
    preview: ['90907074c2c410c29c74c71b8e36fc47', '363fe2273f673dc7a38fc708991bf02a'],
  },
]

// The tunnel's prints, in the canvas order.
export const HERO = [
  'ec98b900bb057bb67bb600b3444df61a', 'a9167e65b0327a9df54196bebc754f93', '471714d3a18c5ad4963917a3192abaaa',
  '55500adddda119d6f8fab02102344f37', '2b814bd17ddc5b657e00825e403bebfc', '5a85aaa68b29fe5195e02bad03441d07',
  'cff2b30582fb051614d3eb38d4ce658a', 'a81391b09e3a276309c3b16baff64f3b', 'd985745004c3898ed1cb7de2d0798cb0',
  '0c1d48ac1579bd7a5bea193b40422853', 'd26797687b5c3a7c57c1a07c695f816b', '90907074c2c410c29c74c71b8e36fc47',
  '76e7fb0a4c5b8eb9974b75bb34a3c0df', '01eef6c3ee01d217c97217f126b243ff', '3aa50ebaa77a682ab62c21a2f8a5f37b',
  '363fe2273f673dc7a38fc708991bf02a', '3a70aa4407828edb0cc2796ecf47ee78', '82cd5887367d75c0f03c8074662c29bc',
  'ea5fd0bdf1e27dfea5856311fb7c71d7', '89b55588875ed169b91214096743dc8d', '1d23f7339d3054c9fece1be259f9fcdd',
  '65a83df0ef0a31106fdbed9a5bcb46be', 'bf9c29e117212a1685c3a4b0d48ae5ee',
]

export const STUDIO_PHOTO = '6d7b45ed5833981b5fe68349d29810c7'
