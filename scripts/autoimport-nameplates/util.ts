import 'dotenv/config';
import fs from "fs";
import path from "path";
import * as p from "@clack/prompts";
import sharp from "sharp";
import { HERO_LIST } from '../../app/assets/data/heroes';
import { type Nameplate } from '../parse-nameplates/util';

export const BASE = `./scripts/parse-nameplates`;
export const NAMEPLATES_FILE =          './app/assets/data/cosmetics/nameplates/nameplates.json';
export const NAMEPLATES_FILE_BACKUP =   './app/assets/data/cosmetics/nameplates/nameplates_%DATE%.backup.json';
export const NAMEPLATE_THEMES_DIR = './public/img/cosmetics/themes';

// Note: Nameplate Will of Galacta [Invisible Woman] (31052210) has the wrong id, it should be: 31050210
// I ain't writing an exception for that

/**
 * With FModel: `Path/to/FModel/Output/Exports/Marvel/Content/Marvel/UI/Textures`
 * 
 * PAK path: `Marvel/Content/Marvel/UI/Textures`
 */
const GAME_FILES_DIRECTORY = process.env.GAME_FILES_DIRECTORY!;
const NAMEPLATES_PATH = 'Show/Nameplate';

export function createDiff() {
    const files = fs.readdirSync(path.join(GAME_FILES_DIRECTORY, NAMEPLATES_PATH));
    const ids = files.map(f => f.substring('img_nameplate_'.length).substring(0, 8));

    // create a diff
    const existingNameplates = readNameplatesList();
    const existingIds = Object.fromEntries(existingNameplates.map(n => [n.id, true]));
    const newIds = ids.filter(id => !existingIds[id]);

    return newIds.map(id => ({
        automated: true,
        type: 'normal',
    
        id,
        name: 'Unknown',
        rarity: 'common',
    
        sourceFull: 'Automatically exported from the game assets (image only)'
    }));
}

function readNameplatesList(): Nameplate[] {
    return JSON.parse(fs.readFileSync(NAMEPLATES_FILE, { encoding: 'utf-8' }));
}