const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const baseDir = 'c:/Users/LENOVO/Desktop/Devaffairs/ff/Fusion_Fitness/Website/public/sections/programs';

const mapping = {
  'cardio': 'cardio.webp',
  'crossfit': 'crossfit.webp',
  'diet-plan': 'diet_plan.webp',
  'weight-training': 'weight-training.webp',
  'zumba': 'zumba.webp'
};

async function convert() {
  for (const [dir, targetName] of Object.entries(mapping)) {
    const fullDirPath = path.join(baseDir, dir);
    if (!fs.existsSync(fullDirPath)) {
      console.log(`Directory not found: ${fullDirPath}`);
      continue;
    }

    const files = fs.readdirSync(fullDirPath);
    const pngFile = files.find(f => f.startsWith('Gemini_Generated_Image_') && f.endsWith('.png'));

    if (pngFile) {
        const inputPath = path.join(fullDirPath, pngFile);
        const outputPath = path.join(fullDirPath, targetName);
        
        console.log(`Converting ${inputPath} to ${outputPath}...`);
        
        try {
            await sharp(inputPath)
                .webp({ quality: 85 })
                .toFile(outputPath);
            
            console.log(`Success! Deleting original PNG: ${inputPath}`);
            fs.unlinkSync(inputPath);
        } catch (err) {
            console.error(`Error processing ${inputPath}:`, err);
        }
    } else {
        console.log(`No Gemini image found in ${fullDirPath}`);
    }
  }
}

convert();
