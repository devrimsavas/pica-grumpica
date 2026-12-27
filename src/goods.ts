/** Things that are only there to be sold: no word in them, no secret, only a price, and people who say it is too high. */
export type GoodId = 'herbs' | 'honey' | 'pepper' | 'thimble' | 'saffron' | 'pearl';
export interface Good { name: string; worth: number; often: number; look: string }
export const GOODS: Record<GoodId, Good> = {
  herbs: { name: 'A bunch of herbs', worth: 2, often: 6, look: 'Good against everything, and not much good against anything.' },
  honey: { name: 'A pot of honey', worth: 3, often: 6, look: 'The bees have written their name on it.' },
  pepper: { name: 'A bag of pepper', worth: 4, often: 4, look: 'From the other end of the world. It still sneezes.' },
  thimble: { name: 'A silver thimble', worth: 5, often: 3, look: 'For a very small finger, or a very small drink.' },
  saffron: { name: 'A pinch of saffron', worth: 8, often: 2, look: 'It is worth more than the cake, the cook and the kitchen.' },
  pearl: { name: 'A pearl, slightly pecked', worth: 12, often: 1, look: 'She says that it was like that when she found it.' },
};
export const GOOD_IDS = Object.keys(GOODS) as GoodId[];

/** Whoever stops at the stall: how often he lets himself be asked for more, how much he adds, and what he says. `#` is the price. */
export interface Haggler { who: string; patience: [number, number]; step: number; open: string; more: string[]; last: string; off: string; glad: string }
export const HAGGLERS: Haggler[] = [
  { who: 'The baker', patience: [1, 3], step: 1, open: 'I will give you # for it. My hands are full of dough, so be quick.', more: ['#. I have children. I think I have.', '#, and a bun.'], last: '#. That is the bun as well.', off: 'Then eat it yourself!', glad: 'He pays, and leaves flour on everything.' },
  { who: 'A lady with a fan', patience: [0, 2], step: 3, open: 'How sweet. #. One does not haggle with me.', more: ['#. I am not used to this. I rather like it.'], last: '#! And do not tell my husband.', off: 'I have never been so insulted. Not since Tuesday.', glad: 'She pays without looking, and looks without paying attention.' },
  { who: 'A man with two purses', patience: [2, 4], step: 1, open: 'It is worth nothing. #.', more: ['It is worse from close by. #.', 'It has a scratch. I am the scratch man. #.', '#. I am crying. Look, I am crying.'], last: '#. That is the other purse.', off: 'I only wanted to be asked. Good night.', glad: 'He pays out of the second purse, and weeps out of the first.' },
  { who: 'Somebody’s uncle', patience: [0, 4], step: 2, open: 'Is it stolen? #.', more: ['Then it is dearer. #.', '#, and I have not seen you.'], last: '#, and you have not seen me.', off: 'I hear the watchman. Do you hear the watchman?', glad: 'He pays, puts it under his hat, and is somebody else.' },
];
