import React from 'react';
import {Composition} from 'remotion';
import {InocentesEdu, FIN_EDU} from './inocentes-edu/InocentesEdu';
export const RootInocentesEdu: React.FC = () => (
  <Composition id="inocentes-edu" component={InocentesEdu} durationInFrames={Math.round(FIN_EDU*30)} fps={30} width={1080} height={1920} />
);
