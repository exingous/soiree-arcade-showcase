// Assemble le moteur 3D en un seul script classique : la galerie marche en double-clic, hors ligne.   node build.mjs
import { build } from 'esbuild'; await build({ entryPoints: ['src/w3/index.js'], bundle: true, format: 'iife', minify: true, outfile: 'build/w3.js', legalComments: 'inline', logLevel: 'warning', target: 'es2022' }); console.log('build/w3.js ok');
