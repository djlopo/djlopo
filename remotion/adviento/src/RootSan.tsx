import React from 'react';
import {Composition} from 'remotion';
import {SanAndres, FIN_SA} from './sanrand/SanAndres';
export const RootSan: React.FC = () => (
  <Composition id="sanandres" component={SanAndres} durationInFrames={Math.round(FIN_SA*30)} fps={30} width={1080} height={1920} />
);
