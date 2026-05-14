const fs = require('node:fs');
const path = require('node:path');
const pathPrefix = process.env.ELEVENTY_PATH_PREFIX || '/';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, filePath), 'utf8'));
}

module.exports = function (eleventyConfig) {
  eleventyConfig.ignores.add('node_modules/**');
  eleventyConfig.ignores.add('_site/**');
  eleventyConfig.addPassthroughCopy({ 'css/site.css': 'css/site.css' });
  eleventyConfig.addPassthroughCopy('js');
  eleventyConfig.addPassthroughCopy('images');
  eleventyConfig.addPassthroughCopy('og-image.png');
  eleventyConfig.addFilter('json', (value) => JSON.stringify(value));
  eleventyConfig.addFilter('stripHtml', (value) => String(value).replace(/<[^>]*>/g, ''));

  eleventyConfig.addGlobalData('business', () => readJson('content/business.json'));
  eleventyConfig.addGlobalData('pricing', () => readJson('content/pricing.json'));
  eleventyConfig.addGlobalData('faq', () => readJson('content/faq.json'));
  eleventyConfig.addGlobalData('services', () => readJson('content/services.json'));

  return {
    pathPrefix,
    dir: {
      input: '.',
      output: '_site',
      includes: 'partials',
      layouts: 'layouts'
    },
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
    templateFormats: ['njk']
  };
};
