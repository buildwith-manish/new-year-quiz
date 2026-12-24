import type {Question} from '../../engine';
import statesGeoJson from './states-geo.json';

export type RevealMode = 'shape' | 'pixel' | 'crop';

export type StateGeoEntry = {
  fips: string;
  name: string;
  shape: string;
  mini?: string;
  cells?: Record<string, string>;
};

type StatesGeoFile = {
  shapeBox: number;
  miniBox: [number, number];
  states: StateGeoEntry[];
};

const GEO = statesGeoJson as unknown as StatesGeoFile;

export const STATES_GEO = GEO;

export const getStateGeo = (nameOrFips: string): StateGeoEntry | undefined => {
  const key = nameOrFips.trim().toLowerCase();
  return GEO.states.find((s) => s.name.toLowerCase() === key || s.fips === key);
};

export type RevealQuestionData = {
  mode: RevealMode;
  /** State name/FIPS (from states-geo.json), or omit when using `svgPath` or `imageSrc`. */
  state?: string;
  /** Custom SVG path in 0..1000 viewBox for non-state shapes. */
  svgPath?: string;
  /** Image URL/path for `pixel` or `crop` modes on arbitrary pictures. */
  imageSrc?: string;
  /** Optional emoji pattern fill inside the shape. */
  emojiFill?: string;
  /** Crop focal point (0..1) and initial zoom for `crop` mode. */
  cropFocus?: {x: number; y: number; zoom: number};
  /** Show US mini-map highlight on reveal (when `state` is set). */
  showMiniMap: boolean;
  /** Optional subtitle under the revealed answer. */
  subtitle?: string;
};

export const parseRevealData = (q: Question): RevealQuestionData => {
  const raw = (q.data ?? {}) as Record<string, unknown>;
  const mode: RevealMode = raw.mode === 'pixel' || raw.mode === 'crop' ? raw.mode : 'shape';
  const focus = raw.cropFocus as {x?: number; y?: number; zoom?: number} | undefined;
  return {
    mode,
    state: typeof raw.state === 'string' ? raw.state : undefined,
    svgPath: typeof raw.svgPath === 'string' ? raw.svgPath : undefined,
    imageSrc: typeof raw.imageSrc === 'string' ? raw.imageSrc : undefined,
    emojiFill: typeof raw.emojiFill === 'string' ? raw.emojiFill : undefined,
    cropFocus: focus
      ? {
          x: typeof focus.x === 'number' ? focus.x : 0.5,
          y: typeof focus.y === 'number' ? focus.y : 0.5,
          zoom: typeof focus.zoom === 'number' ? focus.zoom : 2.6,
        }
      : {x: 0.5, y: 0.5, zoom: 2.6},
    showMiniMap: raw.showMiniMap !== false,
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : undefined,
  };
};
