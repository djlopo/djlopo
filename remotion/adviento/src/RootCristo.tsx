import React from 'react';
import {Composition} from 'remotion';
import {RitoCristo, FIN_CRISTO} from './cristo/RitoCristo';
export const RootCristo: React.FC = () => (
  <Composition id="cristo" component={RitoCristo} durationInFrames={Math.round((FIN_CRISTO+0.3)*30)} fps={30} width={1080} height={1920} />
);
