import React from 'react';
import {ControlCenterLook} from './ControlCenterLook';
import {MapsLook} from './MapsLook';
import {MessagesLook} from './MessagesLook';
import {PhotosLook} from './PhotosLook';
import {SafariLook} from './SafariLook';
import {resolveLookName, type LookName, type QuestionLookProps} from './types';

export const LOOK_COMPONENTS: Record<LookName, React.FC<QuestionLookProps>> = {
  messages: MessagesLook,
  maps: MapsLook,
  photos: PhotosLook,
  safari: SafariLook,
  'control-center': ControlCenterLook,
};

export const QuestionLook: React.FC<QuestionLookProps & {look?: LookName}> = ({look, ...props}) => {
  const resolved = look ?? resolveLookName(props.question) ?? 'messages';
  const Comp = LOOK_COMPONENTS[resolved];
  return <Comp {...props} />;
};
