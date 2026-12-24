/**
 * Demo content for the extras. Demo data only: the components never contain any of it. Names, dates and labels are
 * invented placeholders; the dates are cut out of the answer sentence with `dateFromText`, as a scene would do.
 */
import type {DeviceItem, PhotoTile, SilhouetteShape, TimelineNode} from '../../quiz/components/extras';
import {alligatorShape} from '../../quiz/components/extras';

export interface ExtrasContent {
  /** Answer sentences the dates are cut from. */
  answers: {release: string; period: string; year: string};
  timeline: TimelineNode[];
  leak: {label: string; date?: string};
  counter: {from: number; to: number};
  profiles: {a: string; b: string};
  slider: {value: number; horizontalValue: number};
  tiles: PhotoTile[];
  silhouette: SilhouetteShape;
  devices: DeviceItem[];
  pins: {single: string; labels: string[]; wrongIndex: number};
  /** Level (id or index) whose accent tints the extras. */
  level: number;
}

export const EXTRAS_CONTENT: ExtrasContent = {
  answers: {
    release: 'The demo trailer was released on March 14, 2025.',
    period: 'Production wrapped in September 2024.',
    year: 'The studio was founded in 1998.',
  },
  timeline: [{label: 'Announced', date: 'May 2023'}, {label: 'Trailer', date: 'Dec 2023'}, {label: 'Release', date: 'Oct 2025'}],
  leak: {label: 'Early footage'},
  counter: {from: 1, to: 5},
  profiles: {a: 'Ada Example', b: 'Sam Placeholder'},
  slider: {value: 0.72, horizontalValue: 0.45},
  tiles: ['one', 'two', 'three', 'four', 'five', 'six'].map((seed, i) => ({seed, label: i === 0 ? 'Sample' : undefined})),
  silhouette: alligatorShape,
  devices: [
    {kind: 'tower', label: 'Device A'},
    {kind: 'slab', label: 'Device B', greyed: true},
    {kind: 'compact', label: 'Device C', greyed: true},
    {kind: 'desktop', label: 'Device D'},
  ],
  pins: {single: 'Place one', labels: ['Place A', 'Place B', 'Place C', 'Place D'], wrongIndex: 2},
  level: 1,
};
