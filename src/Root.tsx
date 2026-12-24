import React from 'react';
import {Still} from 'remotion';
import {PRESETS, THUMB, Thumbnail, type ThumbnailProps} from './thumbnail';

/**
 * Every `src/**\/register.tsx` default-exports a React component that renders
 * its own <Composition>/<Still> elements. Root discovers them at bundle time,
 * so adding a demo or format never means editing this file.
 */
type RequireContext = {
  keys(): string[];
  (id: string): {default?: React.ComponentType};
};
const registerContext = (
  require as unknown as {
    context(dir: string, deep: boolean, filter: RegExp): RequireContext;
  }
).context('.', true, /\/register\.tsx$/);

const registrations = registerContext
  .keys()
  .sort()
  .map((key) => ({key, Register: registerContext(key).default}))
  .filter(
    (r): r is {key: string; Register: React.ComponentType} =>
      typeof r.Register === 'function',
  );

export const Root: React.FC = () => (
  <>
    {Object.entries(PRESETS).map(([id, props]) => (
      <Still
        key={id}
        id={id}
        component={Thumbnail}
        width={THUMB.width}
        height={THUMB.height}
        defaultProps={props as ThumbnailProps}
      />
    ))}
    {registrations.map(({key, Register}) => (
      <Register key={key} />
    ))}
  </>
);
