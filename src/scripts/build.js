import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '../..');
const sourceDirectory = path.join(projectRoot, 'src');
const outputDirectory = path.join(projectRoot, 'dist');

try {
    await rm(outputDirectory, { recursive: true, force: true });
    await mkdir(outputDirectory, { recursive: true });
    await cp(sourceDirectory, outputDirectory, { recursive: true });

    console.log(`Build complete: ${path.relative(projectRoot, outputDirectory)}`);
} catch (error) {
    console.error(`Build failed: ${error.message}`);
    process.exitCode = 1;
}