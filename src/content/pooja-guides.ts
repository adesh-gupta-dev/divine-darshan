import type {Deity} from '@/features/deities/domain/deities';
import type {Step} from '@/features/pooja/types';

export const sources=[{name:'Sri Kanchi Kamakoti Peetham — Shiva Purana: worship method of Shiva Lingas',url:'https://www.kamakoti.org/kamakoti/details/shivapuranam5.html'},{name:'Drik Panchang — Shodashopachara Shiva Puja Vidhi',url:'https://www.drikpanchang.com/hindu-gods/trimurti/lord-shiva/info/puja-vidhi/lord-shiva-puja-vidhi.html'}];

// A short educational selection of practices, not a prescribed liturgy. Mantra is a common devotional invocation, not a claim of step-specific textual prescription.
const invocation={mantra:'ॐ नमः शिवाय',pronunciation:'ओम् नमः शिवाय · Oṃ namaḥ śivāya',meaning:'भगवान शिव को नमन।',english:'Salutations to Lord Shiva.'};
export const steps:Step[]=[
{...invocation,title:'Prepare & remember Shiva',hindi:'शुद्धि एवं स्मरण',items:'A clean place, water (if available)',instruction:'Settle quietly. In a physical practice, preparation follows your family or temple tradition.'},
{...invocation,title:'Jal Abhishek',hindi:'जल अभिषेक',items:'Clean water, kalash',ritual:'water',instruction:'Hold the brass kalash and move it above the Shivling. Release or move away to stop; repeat at your own pace.'},
{...invocation,title:'Bilva Patra',hindi:'बिल्वपत्र अर्पण',items:'Bilva leaves',ritual:'bilva',instruction:'Offer the three-leaf cluster in remembrance of Shiva. Specific placement traditions vary.'},
{...invocation,title:'Chandan & flowers',hindi:'चन्दन एवं पुष्प',items:'Sandalwood paste, flowers',ritual:'chandan',optional:true,instruction:'Offer sandalwood, and use the flower control to add flowers where customary.'},
{...invocation,title:'Mantra remembrance',hindi:'मन्त्र जप',items:'None required for this digital guide',instruction:'Repeat the invocation at a comfortable pace, silently or aloud.'},
{...invocation,title:'Deepa & Aarti',hindi:'दीप एवं आरती',items:'Lamp, wick, aarti thali',ritual:'aarti',instruction:'Move the virtual lamp in a gentle circle, while holding the physical thali. Release it to return it to the platform. The invocation shown is not an Aarti song.'},
{...invocation,title:'Prasad & closing',hindi:'प्रसाद एवं प्रार्थना',items:'Suitable offering, if customary',ritual:'prasad',optional:true,instruction:'Offer the virtual prasad and conclude with a quiet prayer of gratitude.'}
];


export function shrineSteps(deity:Deity):Step[]{
  const remembrance={mantra:deity.greeting,pronunciation:deity.name,meaning:`${deity.hi} का स्मरण`,english:`A quiet remembrance of ${deity.name}.`};
  return [
    {...remembrance,title:`Remember ${deity.name}`,hindi:deity.hi,items:'A quiet moment',instruction:'Settle in and remember the deity. This is a simple digital reflection; follow your own tradition for a prescribed pooja.'},
    {...remembrance,title:'Offer flowers',hindi:'पुष्प अर्पण',items:'Flowers',ritual:'flower',instruction:'Drag flowers to the glowing offering area, or tap a flower and then its target. Each flower remains on the shrine platform.'},
    {...remembrance,title:'Light a diya',hindi:'दीप अर्पण',items:'A lamp',ritual:'diya',instruction:'Offer the light of a diya. In the digital shrine, drag Light Diya to its designated lamp.'},
    {...remembrance,title:'Aarti & remembrance',hindi:'आरती',items:'Aarti thali',ritual:'aarti',instruction:'Move the thali gently in the scene, while holding it; release to return it to its resting place. The remembrance shown here is not a timed Aarti song.'},
    {...remembrance,title:'Prasad & closing',hindi:'प्रसाद एवं समापन',items:'An offering, if customary',ritual:'prasad',optional:true,instruction:'Offer the virtual prasad on its separate stand and conclude with a moment of gratitude.'},
  ];
}
