// Grade 2 challenge builders. A two-option question can be passed by pressing
// both buttons, so Grade 2 uses:
//   entry()  — the child types the number (most answers that are a number);
//   choice() — three or four options, each wrong one a typical error;
// After a wrong answer the page shows generated versions with new numbers
// (variants/, the wizard "changes the numbers").
export { choice, entry } from '../lessonModel';
