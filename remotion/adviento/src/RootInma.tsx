import React from 'react';
import {Composition} from 'remotion';
import {Inmaculada, FIN_INMA} from './inma/Inmaculada';
export const RootInma: React.FC = () => (
  <Composition id="inmaculada" component={Inmaculada} durationInFrames={Math.round(FIN_INMA*30)} fps={30} width={1080} height={1920} />
);
