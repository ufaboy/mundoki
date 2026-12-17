// Which generator each mission question's "new numbers" use: data only, so the
// browser can tell which questions have a mastery bar (lib/mastery.ts) without
// loading the generators. generators.ts and gradeSix.ts re-export these.

import type { PracticeSkillId } from './generators';
import type { GradeSixSkillId } from './gradeSix';

/** Which question of a mission gets new numbers (the others are "why" questions with nothing to vary). Grade 1 varies both: see GRADE_ONE_MISSION_SKILLS. */
export const MISSION_PRACTICE_CHECK = 0;

/**
 * Grade 1: the generator of each mission's two challenges. After a wrong answer the
 * mission shows a version with new numbers (and its picture); "new numbers" too.
 */
export const GRADE_ONE_MISSION_SKILLS: Record<string, [PracticeSkillId, PracticeSkillId]> = {
  'G01-01-L01': ['g1-count-toys', 'g1-recount'],
  'G01-01-L02': ['g1-zero-pocket', 'g1-fill-pocket'],
  'G01-01-L03': ['g1-spread-molds', 'g1-spread-same'],
  'G01-02-L01': ['g1-label-numeral', 'g1-numeral-means'],
  'G01-02-L02': ['g1-teen-gift', 'g1-sheets-and-loose'],
  'G01-02-L03': ['g1-tens-label', 'g1-full-tens'],
  'G01-02-L04': ['g1-dictation', 'g1-teen-written'],
  'G01-03-L01': ['g1-compare-pairs', 'g1-enough-hats'],
  'G01-03-L02': ['g1-next-page', 'g1-page-before'],
  'G01-03-L03': ['g1-order-cards', 'g1-middle-card'],
  'G01-04-L01': ['g1-count-line', 'g1-line-change'],
  'G01-04-L02': ['g1-place-in-line', 'g1-ordinal-means'],
  'G01-04-L03': ['g1-die-glance', 'g1-two-dice'],
  'G01-05-L01': ['g1-birds-arrive', 'g1-which-sign'],
  'G01-05-L02': ['g1-join-signs', 'g1-count-from-other'],
  'G01-05-L03': ['g1-hop-forward', 'g1-count-hops'],
  'G01-05-L04': ['g1-double', 'g1-near-double'],
  'G01-05-L05': ['g1-coins-total', 'g1-exact-coins'],
  'G01-06-L01': ['g1-take-away', 'g1-minus-parts'],
  'G01-06-L02': ['g1-missing-stickers', 'g1-unpaired'],
  'G01-06-L03': ['g1-step-back', 'g1-check-difference'],
  'G01-07-L01': ['g1-two-baskets', 'g1-other-basket'],
  'G01-07-L02': ['g1-fill-ten', 'g1-swap-ten'],
  'G01-07-L03': ['g1-make-ten-add', 'g1-left-outside'],
  'G01-07-L04': ['g1-five-frame', 'g1-show-on-frame'],
  'G01-07-L05': ['g1-equal-groups', 'g1-share'],
  'G01-08-L01': ['g1-garland-next', 'g1-repeating-group'],
  'G01-08-L02': ['g1-skip-count', 'g1-name-rule'],
  'G01-08-L03': ['g1-dance-next', 'g1-follow-rule'],
  'G01-09-L01': ['g1-between', 'g1-left-of'],
  'G01-09-L02': ['g1-route', 'g1-route-other'],
  'G01-10-L01': ['g1-shape-for', 'g1-turned-shape'],
  'G01-10-L02': ['g1-solid-like', 'g1-solid-not-flat'],
  'G01-11-L01': ['g1-longer-ribbon', 'g1-moved-ribbon'],
  'G01-11-L02': ['g1-measure-blocks', 'g1-gaps'],
  'G01-11-L03': ['g1-heavier', 'g1-balance-bricks'],
  'G01-12-L01': ['g1-step-before', 'g1-order-word'],
  'G01-12-L02': ['g1-next-day', 'g1-day-changes'],
  'G01-12-L03': ['g1-clock-hour', 'g1-hour-order'],
  'G01-13-L01': ['g1-sort-box', 'g1-sort-size'],
  'G01-13-L02': ['g1-more-votes', 'g1-votes-count'],
  'G01-14-L01': ['g1-choose-operation', 'g1-answer-means'],
  'G01-14-L02': ['g1-check-sum', 'g1-who-is-right'],
};


export const G6_MISSION_PRACTICE: Record<string, GradeSixSkillId> = {
  'G06-01-L01': 'g6-chip-value', 'G06-01-L02': 'g6-roman-box', 'G06-01-L03': 'g6-power-ten',
  'G06-02-L01': 'g6-crews', 'G06-02-L02': 'g6-stint', 'G06-02-L03': 'g6-digit-sum-three',
  'G06-03-L01': 'g6-odd-composite', 'G06-03-L02': 'g6-kits-gcd', 'G06-03-L03': 'g6-coincide-lcm',
  'G06-04-L01': 'g6-share-packs', 'G06-04-L02': 'g6-share-coolant', 'G06-04-L03': 'g6-exact-decimal',
  'G06-05-L01': 'g6-fraction-of', 'G06-05-L02': 'g6-half-fraction', 'G06-05-L03': 'g6-decimal-product',
  'G06-06-L01': 'g6-unit-cost', 'G06-06-L02': 'g6-unit-value', 'G06-06-L03': 'g6-energy-km',
  'G06-07-L01': 'g6-workers', 'G06-07-L02': 'g6-energy-laps', 'G06-07-L03': 'g6-product-pairs',
  'G06-08-L01': 'g6-percent-decimal', 'G06-08-L02': 'g6-percent-speed', 'G06-08-L03': 'g6-discount',
  'G06-09-L02': 'g6-composite-area', 'G06-09-L03': 'g6-square-area',
  'G06-10-L01': 'g6-scale-unit', 'G06-10-L02': 'g6-map-distance', 'G06-10-L03': 'g6-plan-width',
  'G06-11-L02': 'g6-blocks',
  'G06-12-L01': 'g6-mean-three', 'G06-12-L02': 'g6-mean-zero', 'G06-12-L03': 'g6-mean-mode',
  'G06-13-L01': 'g6-percent-of-battery', 'G06-13-L02': 'g6-area-left', 'G06-13-L03': 'g6-mean-check',
};
