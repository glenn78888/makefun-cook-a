// Hands the game in locally, the way the grader does: the program at the root of the repository copies
// game/ and screenshots/ to the output directory and writes dossier.json there.
//
//   node tools/handin.mjs out
//
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader's container.

process.env.MAKEFUN_OUTPUT_DIR = process.argv[2] ?? 'out';
await import('../main.ts');
