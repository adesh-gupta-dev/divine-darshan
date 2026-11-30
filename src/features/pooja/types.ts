

export type Ritual = 'water'|'bilva'|'flower'|'chandan'|'diya'|'aarti'|'bell'|'prasad';
export type Step={title:string;hindi:string;mantra:string;pronunciation:string;meaning:string;english:string;items:string;instruction:string;ritual?:Ritual;optional?:boolean};
