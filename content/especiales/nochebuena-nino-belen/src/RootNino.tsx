import React from 'react';
import {Composition} from 'remotion';
import {RitoNino, FIN_NINO} from './nino/RitoNino';
export const RootNino: React.FC = () => (
  <Composition id="nino" component={RitoNino} durationInFrames={Math.round((FIN_NINO+0.3)*30)} fps={30} width={1080} height={1920} />
);
