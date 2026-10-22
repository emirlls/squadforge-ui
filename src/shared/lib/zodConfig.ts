import { z } from 'zod';

/**
 * The production CSP has no 'unsafe-eval'. Zod otherwise probes `new Function` when the first object schema is
 * built, which the browser reports as a CSP violation even though zod catches it. Imported first in main.tsx.
 */
z.config({ jitless: true });
