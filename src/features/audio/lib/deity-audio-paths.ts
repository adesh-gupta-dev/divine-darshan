import type {DeityId} from '@/features/deities/domain/deities';

export function deityAudioPaths(id:DeityId){return id==='shiva'
  ? {mantra:'/audio/om-namah-shivaya.mp3',aarti:'/audio/shiva-aarti.mp3',cues:'aarti-cues.json'}
  : {mantra:`/audio/${id}/mantra.mp3`,aarti:`/audio/${id}/aarti.mp3`,cues:`${id}/aarti-cues.json`};}
