import React from 'react';
import {Composition} from 'remotion';
import {ReelA, ReelB, ReelC, reelAEsc, reelBEsc, reelCEsc, dur} from './djlopo/Reels';

export const RootDjlopo: React.FC = () => (
  <>
    <Composition id="reelA" component={ReelA} durationInFrames={dur(reelAEsc.length)} fps={30} width={1080} height={1920} />
    <Composition id="reelB" component={ReelB} durationInFrames={dur(reelBEsc.length)} fps={30} width={1080} height={1920} />
    <Composition id="reelC" component={ReelC} durationInFrames={dur(reelCEsc.length)} fps={30} width={1080} height={1920} />
  </>
);
