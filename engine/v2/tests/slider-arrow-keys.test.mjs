// Which way an arrow key moves a slider's value (5.11): Left and Right follow the handle on screen, so a slider drawn
// backwards (its travel runs right to left) still moves right on Right; Up and Down keep meaning more and less.
// No browser.
import { keyStep } from '../web/drag-web.mjs';
import { eq } from './helpers.mjs';

const keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
const steps = (travel) => keys.map(k => keyStep(k, travel));

export const tests = {
  'a slider drawn forwards: Right and Up give more'() {
    eq(steps({ x: 224, y: 0 }), [1, -1, 1, -1, -1, 1, 1, -1]);
    eq(steps(null), [1, -1, 1, -1, -1, 1, 1, -1], 'travel not known');
  },
  'a slider drawn backwards: Right moves the handle right, which is less'() {
    eq(steps({ x: -224, y: 0 }), [-1, 1, 1, -1, -1, 1, 1, -1]);
  },
  'an upright slider keeps Left and Right as less and more, whichever way it runs'() {
    eq(steps({ x: 0, y: -200 }), [1, -1, 1, -1, -1, 1, 1, -1]);
    eq(steps({ x: 0, y: 200 }), [1, -1, 1, -1, -1, 1, 1, -1]);
    eq(steps({ x: -1, y: 200 }), [1, -1, 1, -1, -1, 1, 1, -1], 'mostly upright');
  },
};
