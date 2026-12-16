'use strict';

const path = require('path');
const sharp = require('sharp');

const src = path.join(__dirname, '../images/blog-default.png');
const dest = path.join(__dirname, '../images/blog-default.webp');

sharp(src)
  .webp({ quality: 82 })
  .toFile(dest)
  .then((info) => {
    console.log('Created', dest, info);
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
