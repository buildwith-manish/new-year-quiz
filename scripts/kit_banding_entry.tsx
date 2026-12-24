// Fixture for kit_banding_check.mjs. From ios-motion-kit src/kit/demo/{bandingEntry,BandingDemo}.tsx (demos are not
// copied into src/), merged here and sized to this kit's 2560x1440 canvas.
import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Finish, type DitherSetting} from '../src/kit/finish';
import {withKitFonts} from '../src/kit/tokens/FontGate';
import {createTheme, ThemeProvider} from '../src/kit/tokens';

interface Props extends Record<string, unknown> {
  dither?: DitherSetting;
  kitRender?: {profile?: string; preset?: string};
}

const CANVAS = {width: 2560, height: 1440, fps: 60};

/** A smooth, very dark gradient under Finish's vignette: the worst case for 8-bit banding. */
const Gradient: React.FC<Props> = ({dither = 'off', kitRender}) => {
  const frame = useCurrentFrame();
  const theme = createTheme({canvas: CANVAS});
  return (
    <ThemeProvider theme={theme}>
      <Finish level="light" dither={dither} frame={frame} kitRender={kitRender}>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${theme.colors.background.deep}, ${theme.colors.background.base})`}} />
      </Finish>
    </ThemeProvider>
  );
};

const Compositions: React.FC = () => (
  <Composition id="Kit-Banding-Gradient" component={Gradient} durationInFrames={2} {...CANVAS} defaultProps={{dither: 'off' as DitherSetting}} />
);

registerRoot(withKitFonts(Compositions));
