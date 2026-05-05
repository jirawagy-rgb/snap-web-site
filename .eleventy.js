const fs = require('node:fs');
const path = require('node:path');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, filePath), 'utf8'));
}

module.exports = function (eleventyConfig) {
  eleventyConfig.ignores.add('node_modules/**');
  eleventyConfig.ignores.add('_site/**');
  eleventyConfig.addPassthroughCopy('css');
  eleventyConfig.addPassthroughCopy('js');
  eleventyConfig.addPassthroughCopy('og-image.png');

  eleventyConfig.addGlobalData('business', () => readJson('content/business.json'));
  eleventyConfig.addGlobalData('pricing', () => readJson('content/pricing.json'));
  eleventyConfig.addGlobalData('faq', () => readJson('content/faq.json'));
  eleventyConfig.addGlobalData('services', () => readJson('content/services.json'));

  return {
    dir: {
      input: '.',
      output: '_site',
      includes: 'partials'
    },
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
    templateFormats: ['njk']
  };
};
