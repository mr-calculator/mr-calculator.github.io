import { BASE, createDiff, NAMEPLATES_FILE, NAMEPLATES_FILE_BACKUP } from "./util";
import * as p from '@clack/prompts'
import fs from "fs";
import { copyNameplateImages, fileNameFriendlyDate, type Nameplate } from "../parse-nameplates/util";
import path from "path";


async function main() {
    p.intro('Automatically imports missing nameplates from exported game files (leaves details blank)');

    let previousNameplates: Nameplate[] = [];
    if (fs.existsSync(NAMEPLATES_FILE)) {
        previousNameplates = JSON.parse(fs.readFileSync(NAMEPLATES_FILE, { encoding: 'utf-8' }));
    }

    p.log.info(`Creating nameplates diff...`);
    const nameplatesDiff = createDiff();
    
    if (nameplatesDiff.length) {
        if (fs.existsSync(NAMEPLATES_FILE)) {
            // make a backup in case things go south
            p.log.info(`Making a backup of the previous nameplates file...`);
            fs.copyFileSync(NAMEPLATES_FILE, NAMEPLATES_FILE_BACKUP.replace('%DATE%', fileNameFriendlyDate(new Date())));
        }

        // combine diff with previous
        const newNameplates: Nameplate[] = nameplatesDiff as Nameplate[];
        const combinedNameplates: Nameplate[] = [...previousNameplates, ...newNameplates];
        const json = JSON.stringify(combinedNameplates, undefined, 4);

        // write combined
        fs.writeFileSync(NAMEPLATES_FILE, json);
        fs.writeFileSync(path.join(BASE, 'output', 'nameplates.json'), json);
        p.log.info(`Wrote nameplate list to \`${NAMEPLATES_FILE}\``);

        p.log.info(`Copying new nameplate images from the game files`);
        await copyNameplateImages(nameplatesDiff as Nameplate[]);

        p.log.info(`Added ${nameplatesDiff.length} nameplates.`);
    }
    else
        p.log.warn(`Didn't have any new additions. Nothing was modified.`);

    p.outro('Parse finished');
}

try {
    await main();
}
catch(err) {
    p.log.error(err instanceof Error ? err.message : String(err));
    if (err instanceof Error && err.stack)
        p.log.error(err.stack);

    process.exit(1);
}