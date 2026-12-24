import {AutocompleteBonus} from '../../bonus/autocomplete';
import {BordersBonus} from '../../bonus/borders';
import {ChainReactionBonus} from '../../bonus/chain-reaction';
import {CleanUpBonus} from '../../bonus/clean-up';
import {ControlCenterBonus} from '../../bonus/control-center';
import {CountBonus} from '../../bonus/count';
import {DoubleFeatureBonus} from '../../bonus/double-feature';
import {FinaleBonus} from '../../bonus/finale';
import {FocusBonus} from '../../bonus/focus';
import {MindReaderBonus} from '../../bonus/mind-reader';
import {MissingBonus} from '../../bonus/missing';
import {OddOneOutBonus} from '../../bonus/odd-one-out';
import {OppositeDayBonus} from '../../bonus/opposite-day';
import {PickFromClueBonus} from '../../bonus/pick-from-clue';
import {SpeedBonus} from '../../bonus/speed';
import {SpotlightBonus} from '../../bonus/spotlight';
import {TripleLockBonus} from '../../bonus/triple-lock';
import {VoiceOnlyBonus} from '../../bonus/voice-only';
import {WhoSearchedBonus} from '../../bonus/who-searched';
import type {BonusRoundComponent} from '../../bonus/shared';

/**
 * Every bonus round type and the component that draws it. The engine's registry knows the types (`bonus.json`), this
 * map knows the components: the shared player looks a round's type up here and throws when a type has no component,
 * so an episode never plays an empty round.
 */
export const BONUS_COMPONENTS: Readonly<Record<string, BonusRoundComponent>> = {
  autocomplete: AutocompleteBonus,
  borders: BordersBonus,
  'chain-reaction': ChainReactionBonus,
  'clean-up': CleanUpBonus,
  'control-center': ControlCenterBonus,
  count: CountBonus,
  'double-feature': DoubleFeatureBonus,
  finale: FinaleBonus,
  focus: FocusBonus,
  'mind-reader': MindReaderBonus,
  missing: MissingBonus,
  'odd-one-out': OddOneOutBonus,
  'opposite-day': OppositeDayBonus,
  'pick-from-clue': PickFromClueBonus,
  speed: SpeedBonus,
  spotlight: SpotlightBonus,
  'triple-lock': TripleLockBonus,
  'voice-only': VoiceOnlyBonus,
  'who-searched': WhoSearchedBonus,
};

/** The component of a bonus round type. Throws with the known types when the type has none. */
export const bonusComponent = (type: string): BonusRoundComponent => {
  const component = BONUS_COMPONENTS[type];
  if (!component) throw new Error(`shared player: no bonus component for type "${type}". Known types: ${Object.keys(BONUS_COMPONENTS).sort().join(', ')}`);
  return component;
};
